import { Router } from 'express'
import crypto from 'crypto'
import { prisma } from '../lib/prisma.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import {
  calculateOrderTotals,
  getEffectiveUnitPrice,
  validateAndCalculateCoupon,
} from '../services/pricingService.js'
import {
  createQikinkOrder,
  ensurePendingFulfillment,
  getQikinkOrderStatus,
} from '../services/qikinkService.js'
import { sendOrderNotificationEmails } from '../services/emailService.js'

const router = Router()

router.use(protect)

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `ARV-${datePart}-${randPart}`
}

/**
 * GET /api/orders
 * Lists authenticated user's orders with SKU line items.
 */
router.get('/', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: true,
        fulfillment: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      orders: orders.map((order) => ({
        ...order,
        shippingAddress: (() => {
          try {
            return JSON.parse(order.shippingSnapshot)
          } catch {
            return null
          }
        })(),
      })),
    })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/orders
 * Concurrency-safe order creation inside a single Prisma transaction:
 * 1. Validates cart non-empty & delivery address ownership
 * 2. Atomically decrements ProductVariant.stock with stock >= quantity guard (409 on race condition)
 * 3. Syncs parent Product.stock & inStock
 * 4. Re-validates coupon & atomically increments usedCount + records CouponRedemption
 * 5. Creates Order + OrderItems with variantId & SKU and clears user's Cart
 */
router.post('/', async (req, res, next) => {
  try {
    const { addressId, couponCode } = req.body || {}
    const normalizedPaymentMethod =
      typeof req.body?.paymentMethod === 'string' && req.body.paymentMethod.trim()
        ? req.body.paymentMethod.trim()
        : 'COD_PREVIEW'

    const createdOrder = await prisma.$transaction(
      async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { userId: req.user.id },
          include: {
            appliedCoupon: true,
            items: {
              include: {
                product: true,
                variant: true,
              },
            },
          },
        })

        if (!cart || cart.items.length === 0) {
          throw new AppError('Your cart is empty.', 400)
        }

        const address = addressId
          ? await tx.address.findFirst({
              where: { id: addressId, userId: req.user.id },
            })
          : await tx.address.findFirst({
              where: { userId: req.user.id },
              orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            })

        if (!address) {
          throw new AppError('Please save a delivery address before placing an order.', 400)
        }

        // 1. Atomic conditional stock deduction per SKU variant
        const touchedProductIds = new Set()
        for (const item of cart.items) {
          if (!item.variantId || !item.variant || !item.product) {
            throw new AppError(
              `Outdated cart item (${item.product?.name || 'Item'}). Please remove and re-add it to your bag.`,
              400
            )
          }

          const deducted = await tx.productVariant.updateMany({
            where: {
              id: item.variantId,
              isActive: true,
              stock: { gte: item.quantity },
            },
            data: {
              stock: { decrement: item.quantity },
            },
          })

          if (deducted.count === 0) {
            const latestVariant = await tx.productVariant.findUnique({
              where: { id: item.variantId },
            })
            const available = latestVariant?.isActive ? latestVariant.stock : 0
            throw new AppError(
              `Insufficient stock for ${item.product.name} (${item.selectedColor || item.variant.color} / ${item.selectedSize || item.variant.size}, SKU: ${item.variant?.sku || 'N/A'}). Only ${available} available.`,
              409
            )
          }

          touchedProductIds.add(item.productId)
        }

        // 2. Sync parent Product.stock & inStock from active variants
        for (const productId of touchedProductIds) {
          const variants = await tx.productVariant.findMany({
            where: { productId, isActive: true },
            select: { stock: true },
          })
          const totalStock = variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0)
          await tx.product.update({
            where: { id: productId },
            data: {
              stock: totalStock,
              inStock: totalStock > 0,
            },
          })
        }

        // 3. Recompute server-side pricing & validate coupon inside transaction
        let activeCoupon = cart.appliedCoupon
        if (typeof couponCode === 'string' && couponCode.trim()) {
          const normalizedCode = couponCode.trim().toUpperCase()
          activeCoupon = await tx.coupon.findUnique({ where: { code: normalizedCode } })
          if (!activeCoupon) {
            throw new AppError(`Coupon code "${normalizedCode}" does not exist.`, 404)
          }
        }

        const subtotal = cart.items.reduce(
          (sum, row) => sum + getEffectiveUnitPrice(row.product, row.variant) * row.quantity,
          0
        )

        let discountAmount = 0
        if (activeCoupon) {
          const validated = await validateAndCalculateCoupon({
            coupon: activeCoupon,
            subtotal,
            userId: req.user.id,
            tx,
          })
          discountAmount = validated.discountAmount

          const couponIncrement = await tx.coupon.updateMany({
            where: {
              id: activeCoupon.id,
              isActive: true,
              ...(activeCoupon.usageLimit !== null
                ? { usedCount: { lt: activeCoupon.usageLimit } }
                : {}),
            },
            data: { usedCount: { increment: 1 } },
          })

          if (couponIncrement.count === 0) {
            throw new AppError(
              `Coupon ${activeCoupon.code} just reached its maximum redemption limit.`,
              409
            )
          }
        }

        const pricing = calculateOrderTotals({ subtotal, discountAmount })

        const orderItemsData = cart.items.map((row) => {
          const unitPrice = getEffectiveUnitPrice(row.product, row.variant)
          return {
            productId: row.productId,
            variantId: row.variantId,
            sku: row.variant.sku,
            title: row.product.name,
            image: row.product.image,
            selectedSize: row.selectedSize || row.variant.size,
            selectedColor: row.selectedColor || row.variant.color,
            unitPrice,
            quantity: row.quantity,
            lineTotal: unitPrice * row.quantity,
          }
        })

        const shippingSnapshot = JSON.stringify({
          fullName: address.fullName,
          phone: address.phone,
          houseNo: address.houseNo,
          street: address.street,
          landmark: address.landmark || null,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          addressType: address.addressType,
        })

        // 4. Create Order + OrderItems
        const order = await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            userId: req.user.id,
            addressId: address.id,
            shippingSnapshot,
            couponId: activeCoupon?.id || null,
            couponCode: activeCoupon?.code || null,
            subtotal: pricing.subtotal,
            discountAmount: pricing.discountAmount,
            shippingFee: pricing.shippingFee,
            finalTotal: pricing.payableTotal,
            status: 'PLACED',
            paymentMethod: normalizedPaymentMethod,
            items: {
              create: orderItemsData,
            },
          },
          include: {
            items: true,
          },
        })

        if (activeCoupon) {
          await tx.couponRedemption.create({
            data: {
              couponId: activeCoupon.id,
              userId: req.user.id,
              orderId: order.id,
            },
          })
        }

        // 5. Clear cart items and coupon
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
        await tx.cart.update({
          where: { id: cart.id },
          data: { appliedCouponId: null },
        })

        return order
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    )

    // 6. Safely initialize and trigger Qikink fulfillment after transaction commit.
    // Isolated in try/catch so fulfillment or external API errors never break checkout.
    let syncedFulfillment = null
    try {
      const initialFulfillment = await ensurePendingFulfillment(createdOrder.id)
      const qikinkPushPromise = createQikinkOrder(createdOrder.id).catch((err) => {
        console.error('[Qikink] Background order push error:', err?.message || err)
        return initialFulfillment
      })

      syncedFulfillment = await Promise.race([
        qikinkPushPromise,
        new Promise((resolve) => setTimeout(() => resolve(initialFulfillment), 2000)),
      ])
    } catch (fulfillmentErr) {
      console.error(
        `[Orders] Non-fatal Qikink fulfillment init error for ${createdOrder.orderNumber}:`,
        fulfillmentErr?.message || fulfillmentErr
      )
      syncedFulfillment = {
        provider: 'QIKINK',
        syncStatus: 'PENDING_SYNC',
        fulfillmentStatus: 'PENDING',
      }
    }

    let parsedShippingAddress = null
    try {
      parsedShippingAddress = JSON.parse(createdOrder.shippingSnapshot)
    } catch {
      parsedShippingAddress = null
    }

    // 7. Trigger non-blocking AERVÈ Order Alert Emails to admin recipients.
    // Bounded wait logs delivery quickly without ever delaying or failing checkout.
    const emailNoticePromise = sendOrderNotificationEmails({
      order: createdOrder,
      customer: req.user,
      shippingAddress: parsedShippingAddress,
      fulfillment: syncedFulfillment,
    }).catch((err) => {
      console.error('[Email] Unhandled alert promise error:', err?.message || err)
      return { sent: false, skipped: false, error: err?.message || 'Email error' }
    })

    const emailAlertResult = await Promise.race([
      emailNoticePromise,
      new Promise((resolve) =>
        setTimeout(() => resolve({ sent: false, queued: true }), 1500)
      ),
    ])

    res.status(201).json({
      message: `Order ${createdOrder.orderNumber} placed successfully.`,
      order: {
        ...createdOrder,
        fulfillment: syncedFulfillment,
        shippingAddress: parsedShippingAddress,
      },
      notifications: {
        adminEmailAlert: emailAlertResult,
      },
    })
  } catch (error) {
    console.error('[Orders] POST /api/orders failed:', {
      userId: req.user?.id,
      code: error?.code,
      message: error?.message,
    })
    next(error)
  }
})

/**
 * GET /api/orders/:id/tracking
 * Returns fulfillment & AWB tracking status for an authenticated user's order.
 * Pass ?refresh=true to poll live status from Qikink.
 */
router.get('/:id/tracking', async (req, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      include: {
        fulfillment: true,
      },
    })

    if (!order) {
      throw new AppError('Order not found.', 404)
    }

    const fulfillment =
      req.query.refresh === 'true'
        ? await getQikinkOrderStatus(order.id)
        : order.fulfillment || (await ensurePendingFulfillment(order.id))

    res.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      fulfillment,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/orders/:id/fulfill-retry
 * Manually retries pushing a PENDING_SYNC or SYNC_FAILED order to Qikink.
 */
router.post('/:id/fulfill-retry', async (req, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    })

    if (!order) {
      throw new AppError('Order not found.', 404)
    }

    const fulfillment = await createQikinkOrder(order.id)
    res.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      fulfillment,
    })
  } catch (error) {
    next(error)
  }
})

export default router
