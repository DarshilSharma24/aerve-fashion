import { prisma } from '../lib/prisma.js'
import { extractTokenFromRequest, verifyToken } from '../utils/jwt.js'
import { formatSafeUser } from '../utils/userMapper.js'
import { AppError } from './errorHandler.js'

/**
 * Verifies JWT from HTTP-only cookie or Authorization Bearer header
 * and attaches the sanitized user profile to req.user.
 */
export async function protect(req, _res, next) {
  try {
    const token = extractTokenFromRequest(req)
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401))
    }

    let decoded
    try {
      decoded = verifyToken(token)
    } catch {
      return next(new AppError('Invalid or expired session token.', 401))
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { _count: { select: { addresses: true } } },
    })

    if (!user) {
      return next(new AppError('User account no longer exists.', 401))
    }

    req.user = formatSafeUser(user, { addressesCount: user._count.addresses })
    next()
  } catch (error) {
    next(error)
  }
}
