import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { resolveCartOwner } from '../middleware/cartSession.js'
import { AppError } from '../middleware/errorHandler.js'
import {
  computeCartPricing,
  getEffectiveUnitPrice,
  validateAndCalculateCoupon,
} from '../services/pricingService.js'

const router = Router()

router.use(resolveCartOwner)

function getOwnerWhere(req) {
  if (req.user?.id) return { userId: req.user.id }
  return { sessionId: req.guestSessionId }
}

async function fetchPopulatedCart(req, tx = prisma) {
  const where = getOwnerWhere(req)
  const cart = await tx.cart.findUnique({
    where,
    include: {
      appliedCoupon: true,
      items: {
        include: {
          product: true,
          variant: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (cart && cart.items.some((row) => !row.variantId || !row.variant)) {
    const legacyIds = cart.items
      .filter((row) => !row.variantId || !row.variant)
      .map((row) => row.id)

    await tx.cartItem.deleteMany({
      where: { id: { in: legacyIds } },
    })

    cart.items = cart.items.filter((row) => row.variantId && row.variant)
  }

  return cart
}

async function getOrCreateCart(req, tx = prisma) {
  const where = getOwnerWhere(req)
  if (where.userId) {
    return tx.cart.upsert({
      where: { userId: where.userId },
      update: {},
      create: { userId: where.userId },
    })
  }
  return tx.cart.upsert({
    where: { sessionId: where.sessionId },
    update: {},
    create: { sessionId: where.sessionId },
  })
}

async function resolveVariantForAdd({ productId, variantId, selectedSize, selectedColor }, tx = prisma) {
  if (variantId && typeof variantId === 'string') {
    const variant = await tx.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    })
    if (!variant) {
      throw new AppError('Selected product variant was not found.', 404)
    }
    if (productId && variant.productId !== productId) {
      throw new AppError('Variant does not belong to the requested product.', 400)
    }
    return variant
  }

  if (!productId || typeof productId !== 'string') {
    throw new AppError('productId or variantId is required.', 400)
  }

  const product = await tx.product.findUnique({ where: { id: productId } })
  if (!product) {
    throw new AppError('Product not found.', 404)
  }

  const size = typeof selectedSize === 'string' ? selectedSize.trim() : ''
  if (!size) {
    throw new AppError('selectedSize is required.', 400)
  }

  let defaultColor = 'Obsidian Black'
  try {
    const colors = JSON.parse(product.colors || '[]')
    if (Array.isArray(colors) && colors.length > 0) defaultColor = colors[0]
  } catch {
    // ignore parse error
  }

  const color =
    typeof selectedColor === 'string' && selectedColor.trim()
      ? selectedColor.trim()
      : defaultColor

  const variant = await tx.productVariant.findUnique({
    where: {
      productId_size_color: {
        productId,
        size,
        color,
      },
    },
    include: { product: true },
  })

  if (!variant) {
    throw new AppError(
      `No active SKU variant found for ${product.name} (${color} / ${size}).`,
      400
    )
  }

  return variant
}

function assertCartOwnership(cart, req) {
  if (!cart) return false
  if (req.user?.id && cart.userId === req.user.id) return true
  if (req.guestSessionId && cart.sessionId === req.guestSessionId) return true
  return false
}

/**
 * GET /api/cart
 * Returns server-populated cart items and pricing breakdown.
 */
router.get('/', async (req, res, next) => {
  try {
    const cart = await fetchPopulatedCart(req)
    const payload = await computeCartPricing({
      cart,
      userId: req.user?.id || null,
    })
    res.json(payload)
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/cart/add
 * Validates variantId / SKU stock and adds or increments item in DB cart.
 */
router.post('/add', async (req, res, next) => {
  try {
    const { productId, variantId, selectedSize, selectedColor, quantity = 1 } = req.body || {}

    const parsedQty = Number(quantity)
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      throw new AppError('Quantity must be a positive integer.', 400)
    }

    const addedVariant = await prisma.$transaction(async (tx) => {
      const variant = await resolveVariantForAdd(
        { productId, variantId, selectedSize, selectedColor },
        tx
      )

      if (!variant.isActive) {
        throw new AppError(
          `${variant.product.name} (${variant.color} / ${variant.size}) is currently unavailable.`,
          400
        )
      }

      if (variant.stock < 1) {
        throw new AppError(
          `${variant.product.name} (${variant.color} / ${variant.size}, SKU: ${variant.sku}) is out of stock.`,
          409
        )
      }

      const cart = await getOrCreateCart(req, tx)
      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_variantId: {
            cartId: cart.id,
            variantId: variant.id,
          },
        },
      })

      const nextQty = (existingItem ? existingItem.quantity : 0) + parsedQty
      if (nextQty > variant.stock) {
        throw new AppError(
          `Only ${variant.stock} unit(s) left in stock for ${variant.product.name} (${variant.color} / ${variant.size}).`,
          409
        )
      }

      const unitPrice = getEffectiveUnitPrice(variant.product, variant)

      if (existingItem) {
        await tx.cartItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: nextQty,
            unitPrice,
            unitTitle: variant.product.name,
            unitImage: variant.product.image,
          },
        })
      } else {
        await tx.cartItem.create({
          data: {
            cartId: cart.id,
            productId: variant.productId,
            variantId: variant.id,
            selectedSize: variant.size,
            selectedColor: variant.color,
            unitPrice,
            unitTitle: variant.product.name,
            unitImage: variant.product.image,
            quantity: parsedQty,
          },
        })
      }

      return variant
    })

    const cart = await fetchPopulatedCart(req)
    const pricing = await computeCartPricing({
      cart,
      userId: req.user?.id || null,
    })

    res.status(200).json({
      message: `${addedVariant.product.name} (${addedVariant.size}) added to cart.`,
      ...pricing,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * PATCH /api/cart/update/:itemId
 * Update quantity (deletes if <= 0) or switch variantId / selectedSize / selectedColor.
 */
router.patch('/update/:itemId', async (req, res, next) => {
  try {
    const { itemId } = req.params
    const { quantity, variantId: newVariantId, selectedSize, selectedColor } = req.body || {}

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true, product: true, variant: true },
    })

    if (!item || !assertCartOwnership(item.cart, req)) {
      throw new AppError('Cart item not found.', 404)
    }

    if (quantity !== undefined) {
      const parsedQty = Number(quantity)
      if (!Number.isInteger(parsedQty)) {
        throw new AppError('Quantity must be an integer.', 400)
      }

      if (parsedQty <= 0) {
        await prisma.cartItem.delete({ where: { id: item.id } })
        const updatedCart = await fetchPopulatedCart(req)
        const pricing = await computeCartPricing({
          cart: updatedCart,
          userId: req.user?.id || null,
        })
        return res.json(pricing)
      }
    }

    const nextQuantity = quantity !== undefined ? Number(quantity) : item.quantity

    await prisma.$transaction(async (tx) => {
      let targetVariant = item.variant
      const wantsVariantChange =
        (newVariantId && newVariantId !== item.variantId) ||
        (selectedSize && selectedSize.trim() !== item.selectedSize) ||
        (selectedColor && selectedColor.trim() !== item.selectedColor)

      if (wantsVariantChange) {
        targetVariant = await resolveVariantForAdd(
          {
            productId: item.productId,
            variantId: newVariantId,
            selectedSize: selectedSize || item.selectedSize,
            selectedColor: selectedColor || item.selectedColor,
          },
          tx
        )
      }

      if (!targetVariant || !targetVariant.isActive || targetVariant.stock < 1) {
        throw new AppError(
          `${item.product.name} (${targetVariant?.color || item.selectedColor} / ${targetVariant?.size || item.selectedSize}) is out of stock.`,
          409
        )
      }

      if (targetVariant.id !== item.variantId) {
        const collision = await tx.cartItem.findUnique({
          where: {
            cartId_variantId: {
              cartId: item.cartId,
              variantId: targetVariant.id,
            },
          },
        })

        const mergedQty = (collision ? collision.quantity : 0) + nextQuantity
        if (mergedQty > targetVariant.stock) {
          throw new AppError(
            `Only ${targetVariant.stock} unit(s) available for ${targetVariant.size} / ${targetVariant.color}.`,
            409
          )
        }

        if (collision) {
          await tx.cartItem.update({
            where: { id: collision.id },
            data: {
              quantity: mergedQty,
              unitPrice: getEffectiveUnitPrice(item.product, targetVariant),
            },
          })
          await tx.cartItem.delete({ where: { id: item.id } })
          return
        }
      } else if (nextQuantity > targetVariant.stock) {
        throw new AppError(
          `Only ${targetVariant.stock} unit(s) available in stock for ${targetVariant.sku}.`,
          409
        )
      }

      await tx.cartItem.update({
        where: { id: item.id },
        data: {
          variantId: targetVariant.id,
          selectedSize: targetVariant.size,
          selectedColor: targetVariant.color,
          unitPrice: getEffectiveUnitPrice(item.product, targetVariant),
          quantity: nextQuantity,
        },
      })
    })

    const updatedCart = await fetchPopulatedCart(req)
    const pricing = await computeCartPricing({
      cart: updatedCart,
      userId: req.user?.id || null,
    })
    res.json(pricing)
  } catch (error) {
    next(error)
  }
})

/**
 * DELETE /api/cart/remove/:itemId
 * Remove an item from the cart.
 */
router.delete('/remove/:itemId', async (req, res, next) => {
  try {
    const { itemId } = req.params

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    })

    if (!item || !assertCartOwnership(item.cart, req)) {
      throw new AppError('Cart item not found.', 404)
    }

    await prisma.cartItem.delete({ where: { id: item.id } })
    const updatedCart = await fetchPopulatedCart(req)
    const pricing = await computeCartPricing({
      cart: updatedCart,
      userId: req.user?.id || null,
    })
    res.json(pricing)
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/cart/apply-coupon
 * Validates coupon rules on the server against current DB subtotal and attaches it to cart.
 */
router.post('/apply-coupon', async (req, res, next) => {
  try {
    const rawCode = req.body?.code
    const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : ''
    if (!code) {
      throw new AppError('Please enter a coupon code.', 400)
    }

    const cart = await fetchPopulatedCart(req)
    if (!cart || cart.items.length === 0) {
      throw new AppError('Add at least one item to your bag before applying a coupon.', 400)
    }

    const subtotal = cart.items.reduce(
      (sum, row) => sum + getEffectiveUnitPrice(row.product, row.variant) * row.quantity,
      0
    )

    const coupon = await prisma.coupon.findUnique({ where: { code } })
    if (!coupon) {
      throw new AppError(`Coupon code "${code}" does not exist.`, 404)
    }

    await validateAndCalculateCoupon({
      coupon,
      subtotal,
      userId: req.user?.id || null,
    })

    await prisma.cart.update({
      where: { id: cart.id },
      data: { appliedCouponId: coupon.id },
    })

    const refreshedCart = await fetchPopulatedCart(req)
    const pricing = await computeCartPricing({
      cart: refreshedCart,
      userId: req.user?.id || null,
    })

    res.json({
      message: `Coupon ${coupon.code} applied.`,
      ...pricing,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * DELETE /api/cart/coupon
 * Removes any currently applied coupon from the cart.
 */
router.delete('/coupon', async (req, res, next) => {
  try {
    const cart = await fetchPopulatedCart(req)
    if (cart && cart.appliedCouponId) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { appliedCouponId: null },
      })
    }

    const refreshedCart = await fetchPopulatedCart(req)
    const pricing = await computeCartPricing({
      cart: refreshedCart,
      userId: req.user?.id || null,
    })

    res.json({
      message: 'Coupon removed.',
      ...pricing,
    })
  } catch (error) {
    next(error)
  }
})

export default router
