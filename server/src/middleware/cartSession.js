import crypto from 'crypto'
import { prisma } from '../lib/prisma.js'
import {
  clearAuthCookie,
  extractTokenFromRequest,
  isSessionIdleExpired,
  refreshRollingAuth,
  verifyToken,
} from '../utils/jwt.js'
import { formatSafeUser } from '../utils/userMapper.js'

const CART_COOKIE_NAME = process.env.CART_COOKIE_NAME || 'aerve_cart_sid'
const CART_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

function getCartCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: CART_COOKIE_MAX_AGE_MS,
    path: '/',
  }
}

export function getGuestSessionId(req) {
  const headerSid = req.headers['x-session-id']
  if (typeof headerSid === 'string' && headerSid.trim().length >= 8) {
    return headerSid.trim()
  }
  const cookieSid = req.cookies?.[CART_COOKIE_NAME]
  if (typeof cookieSid === 'string' && cookieSid.trim().length >= 8) {
    return cookieSid.trim()
  }
  return null
}

/**
 * Resolves either the authenticated user (req.user) OR a persistent guest cart sessionId
 * (via HTTP-only cookie or x-session-id header) for /api/cart/* routes.
 */
export async function resolveCartOwner(req, res, next) {
  try {
    const token = extractTokenFromRequest(req)
    if (token) {
      try {
        const decoded = verifyToken(token)
        let user = await prisma.user.findUnique({
          where: { id: decoded.sub },
          include: { _count: { select: { addresses: true } } },
        })
        if (user) {
          if (isSessionIdleExpired(user.lastActiveAt)) {
            clearAuthCookie(res)
          } else {
            const now = new Date()
            if (!user.lastActiveAt || now.getTime() - new Date(user.lastActiveAt).getTime() >= 5 * 60 * 1000) {
              await prisma.user.update({
                where: { id: user.id },
                data: { lastActiveAt: now },
              })
              user = { ...user, lastActiveAt: now }
            }
            refreshRollingAuth(res, user, { tokenIssuedAtSec: decoded.iat })
            req.user = formatSafeUser(user, { addressesCount: user._count.addresses })
            req.guestSessionId = getGuestSessionId(req)
            return next()
          }
        }
      } catch {
        clearAuthCookie(res)
      }
    }

    let guestSid = getGuestSessionId(req)
    if (!guestSid) {
      guestSid = `guest_${crypto.randomUUID()}`
      res.cookie(CART_COOKIE_NAME, guestSid, getCartCookieOptions())
    }

    req.user = null
    req.guestSessionId = guestSid
    next()
  } catch (error) {
    next(error)
  }
}

/**
 * Merges any existing guest session cart items into the newly authenticated user's cart.
 */
export async function mergeGuestCartIntoUser(req, res, userId) {
  const guestSid = getGuestSessionId(req)
  if (!guestSid || !userId) return

  const guestCart = await prisma.cart.findUnique({
    where: { sessionId: guestSid },
    include: { items: { include: { variant: true } } },
  })

  if (!guestCart) return

  await prisma.$transaction(async (tx) => {
    if (guestCart.items.length > 0) {
      const userCart = await tx.cart.upsert({
        where: { userId },
        update: {},
        create: {
          userId,
          appliedCouponId: guestCart.appliedCouponId || null,
        },
      })

      for (const item of guestCart.items) {
        if (!item.variant || !item.variant.isActive || item.variant.stock < 1) continue

        const existing = await tx.cartItem.findUnique({
          where: {
            cartId_variantId: {
              cartId: userCart.id,
              variantId: item.variantId,
            },
          },
        })

        const mergedQty = Math.min(
          item.variant.stock,
          (existing ? existing.quantity : 0) + item.quantity
        )

        if (existing) {
          await tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: mergedQty },
          })
        } else {
          await tx.cartItem.create({
            data: {
              cartId: userCart.id,
              productId: item.productId,
              variantId: item.variantId,
              selectedSize: item.selectedSize,
              selectedColor: item.selectedColor,
              unitPrice: item.unitPrice,
              unitTitle: item.unitTitle,
              unitImage: item.unitImage,
              quantity: mergedQty,
            },
          })
        }
      }

      if (!userCart.appliedCouponId && guestCart.appliedCouponId) {
        await tx.cart.update({
          where: { id: userCart.id },
          data: { appliedCouponId: guestCart.appliedCouponId },
        })
      }
    }

    await tx.cart.delete({ where: { id: guestCart.id } })
  })

  const { maxAge: _ignored, ...clearOpts } = getCartCookieOptions()
  res.clearCookie(CART_COOKIE_NAME, clearOpts)
}
