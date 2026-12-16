import { prisma } from '../lib/prisma.js'
import {
  clearAuthCookie,
  extractTokenFromRequest,
  isSessionIdleExpired,
  refreshRollingAuth,
  verifyToken,
} from '../utils/jwt.js'
import { formatSafeUser } from '../utils/userMapper.js'
import { AppError } from './errorHandler.js'

const ACTIVITY_TOUCH_INTERVAL_MS = 60 * 1000

/**
 * Verifies JWT from HTTP-only cookie or Authorization Bearer header,
 * enforces the 15-day inactivity window via User.lastActiveAt,
 * slides active sessions forward, and attaches req.user.
 */
export async function protect(req, res, next) {
  try {
    const token = extractTokenFromRequest(req)
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401))
    }

    let decoded
    try {
      decoded = verifyToken(token)
    } catch {
      clearAuthCookie(res)
      return next(new AppError('Your session expired. Please sign in again.', 401))
    }

    let user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { _count: { select: { addresses: true } } },
    })

    if (!user) {
      clearAuthCookie(res)
      return next(new AppError('User account no longer exists.', 401))
    }

    if (isSessionIdleExpired(user.lastActiveAt)) {
      clearAuthCookie(res)
      return next(
        new AppError(
          'Your 15-day AERVÈ session expired due to inactivity. Please sign in again.',
          401
        )
      )
    }

    const now = new Date()
    if (!user.lastActiveAt || now.getTime() - new Date(user.lastActiveAt).getTime() >= ACTIVITY_TOUCH_INTERVAL_MS) {
      await prisma.user.update({
        where: { id: user.id },
        data: { lastActiveAt: now },
      })
      user = { ...user, lastActiveAt: now }
    }

    const refreshedToken = refreshRollingAuth(res, user, {
      tokenIssuedAtSec: decoded.iat,
    })

    req.refreshedToken = refreshedToken
    req.user = formatSafeUser(user, { addressesCount: user._count.addresses })
    next()
  } catch (error) {
    next(error)
  }
}
