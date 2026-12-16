import { prisma as defaultPrisma } from '../lib/prisma.js'
import { AppError } from '../middleware/errorHandler.js'

const FREE_SHIPPING_THRESHOLD = 2999
const STANDARD_SHIPPING_FEE = 149

export function getEffectiveUnitPrice(product, variant) {
  return variant?.priceOverride ?? product.price
}

export function calculateOrderTotals({ subtotal, discountAmount = 0 }) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0))
  const safeDiscount = Math.max(0, Math.min(Math.round(Number(discountAmount) || 0), safeSubtotal))
  const discountedSubtotal = Math.max(0, safeSubtotal - safeDiscount)
  const shippingFee =
    discountedSubtotal > 0 && discountedSubtotal < FREE_SHIPPING_THRESHOLD
      ? STANDARD_SHIPPING_FEE
      : 0
  const payableTotal = discountedSubtotal + shippingFee
  const gstIncludedAmount = Math.round(payableTotal - payableTotal / 1.12)

  return {
    subtotal: safeSubtotal,
    discountAmount: safeDiscount,
    shippingFee,
    gstIncludedAmount,
    payableTotal,
  }
}

/**
 * Validates a Coupon against current server-calculated subtotal, expiration,
 * global usageLimit, and perUserLimit, and returns the exact discountAmount.
 */
export async function validateAndCalculateCoupon({
  coupon,
  subtotal,
  userId = null,
  tx = defaultPrisma,
}) {
  if (!coupon) {
    throw new AppError('Invalid coupon code.', 400)
  }

  if (!coupon.isActive) {
    throw new AppError(`Coupon ${coupon.code} is currently inactive.`, 400)
  }

  if (new Date(coupon.expiresAt).getTime() <= Date.now()) {
    throw new AppError(`Coupon ${coupon.code} has expired.`, 400)
  }

  if (subtotal <= 0) {
    throw new AppError('Your cart is empty.', 400)
  }

  if (subtotal < coupon.minCartValue) {
    throw new AppError(
      `Minimum cart subtotal of ₹${coupon.minCartValue.toLocaleString('en-IN')} is required for ${coupon.code}.`,
      400
    )
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError(`Coupon ${coupon.code} has reached its maximum redemption limit.`, 400)
  }

  if (coupon.perUserLimit !== null && userId) {
    const userRedemptions = await tx.couponRedemption.count({
      where: {
        couponId: coupon.id,
        userId,
      },
    })
    if (userRedemptions >= coupon.perUserLimit) {
      throw new AppError(
        `You have already used coupon ${coupon.code} the maximum (${coupon.perUserLimit}) time(s).`,
        400
      )
    }
  }

  let discountAmount = 0
  if (coupon.discountType === 'PERCENTAGE') {
    discountAmount = Math.floor((subtotal * coupon.discountValue) / 100)
    if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount)
    }
  } else {
    discountAmount = coupon.discountValue
  }

  discountAmount = Math.max(0, Math.min(discountAmount, subtotal))

  return {
    discountAmount,
    couponSummary: {
      id: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minCartValue: coupon.minCartValue,
      maxDiscount: coupon.maxDiscount,
      discountAmount,
    },
  }
}

/**
 * Computes authoritative cart pricing strictly from DB product/variant records.
 */
export async function computeCartPricing({
  cart,
  userId = null,
  tx = defaultPrisma,
}) {
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return {
      items: [],
      subtotal: 0,
      discountAmount: 0,
      shippingFee: 0,
      gstIncludedAmount: 0,
      payableTotal: 0,
      totalCount: 0,
      appliedCoupon: null,
      couponWarning: null,
    }
  }

  const items = cart.items.map((row) => {
    const unitPrice = getEffectiveUnitPrice(row.product, row.variant)
    const lineTotal = unitPrice * row.quantity
    let parsedSizes = []
    let parsedColors = []
    try {
      parsedSizes = JSON.parse(row.product.sizes || '[]')
    } catch {
      parsedSizes = []
    }
    try {
      parsedColors = JSON.parse(row.product.colors || '[]')
    } catch {
      parsedColors = []
    }

    return {
      id: row.id,
      productId: row.productId,
      variantId: row.variantId,
      sku: row.variant?.sku || '',
      name: row.product.name,
      title: row.product.name,
      brand: row.product.brand,
      category: row.product.category,
      price: unitPrice,
      originalPrice: row.product.originalPrice,
      image: row.product.image,
      sizes: parsedSizes,
      colors: parsedColors,
      stock: row.variant?.stock ?? 0,
      isVariantActive: row.variant?.isActive ?? false,
      selectedSize: row.selectedSize,
      selectedColor: row.selectedColor,
      quantity: row.quantity,
      lineTotal,
    }
  })

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0)
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  let discountAmount = 0
  let appliedCoupon = null
  let couponWarning = null

  if (cart.appliedCoupon) {
    try {
      const validated = await validateAndCalculateCoupon({
        coupon: cart.appliedCoupon,
        subtotal,
        userId,
        tx,
      })
      discountAmount = validated.discountAmount
      appliedCoupon = validated.couponSummary
    } catch (err) {
      couponWarning = err.message
      // Detach invalid coupon so server totals never preserve an invalid discount
      await tx.cart.update({
        where: { id: cart.id },
        data: { appliedCouponId: null },
      })
    }
  }

  const totals = calculateOrderTotals({ subtotal, discountAmount })

  return {
    items,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    shippingFee: totals.shippingFee,
    gstIncludedAmount: totals.gstIncludedAmount,
    payableTotal: totals.payableTotal,
    totalCount,
    appliedCoupon,
    couponWarning,
  }
}
