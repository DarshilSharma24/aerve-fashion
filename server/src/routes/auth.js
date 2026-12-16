import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { clearAuthCookie, refreshRollingAuth, setAuthCookie, signToken } from '../utils/jwt.js'
import { formatSafeUser } from '../utils/userMapper.js'
import { protect } from '../middleware/auth.js'
import { mergeGuestCartIntoUser } from '../middleware/cartSession.js'
import { AppError } from '../middleware/errorHandler.js'
import {
  EMAIL_REGEX,
  INDIAN_MOBILE_REGEX,
  VALID_PREFERRED_SIZES,
  normalizeIndianPhone,
} from '../utils/validators.js'

const router = Router()

/**
 * POST /api/auth/register
 * Validates user input, checks duplicate email, hashes password, and issues JWT.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, phone, password, preferredSize } = req.body || {}

    const trimmedName = typeof fullName === 'string' ? fullName.trim() : ''
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const normalizedPhone = normalizeIndianPhone(phone)
    const rawPassword = typeof password === 'string' ? password : ''
    const normalizedPreferredSize =
      typeof preferredSize === 'string' && preferredSize.trim()
        ? preferredSize.trim().toUpperCase()
        : null

    if (trimmedName.length < 2) {
      throw new AppError('Full name must be at least 2 characters.', 400)
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      throw new AppError('Please provide a valid email address.', 400)
    }

    if (normalizedPhone !== null && !INDIAN_MOBILE_REGEX.test(normalizedPhone)) {
      throw new AppError(
        'Phone must be a valid 10-digit Indian mobile number starting with 6–9.',
        400
      )
    }

    if (
      normalizedPreferredSize !== null &&
      !VALID_PREFERRED_SIZES.includes(normalizedPreferredSize)
    ) {
      throw new AppError(
        `Preferred size must be one of: ${VALID_PREFERRED_SIZES.join(', ')}.`,
        400
      )
    }

    if (rawPassword.length < 6) {
      throw new AppError('Password must be at least 6 characters long.', 400)
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409)
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12)

    const user = await prisma.user.create({
      data: {
        fullName: trimmedName,
        email: normalizedEmail,
        phone: normalizedPhone,
        preferredSize: normalizedPreferredSize,
        passwordHash,
        role: 'USER',
        lastActiveAt: new Date(),
      },
    })

    const token = signToken(user)
    setAuthCookie(res, token)
    await mergeGuestCartIntoUser(req, res, user.id)

    res.status(201).json({
      user: formatSafeUser(user, { addressesCount: 0 }),
      token,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/auth/login
 * Verifies email + password and issues JWT via HTTP-only cookie + JSON response.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {}

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const rawPassword = typeof password === 'string' ? password : ''

    if (!normalizedEmail || !rawPassword) {
      throw new AppError('Email and password are required.', 400)
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { _count: { select: { addresses: true } } },
    })

    if (!user) {
      throw new AppError('Invalid email or password.', 401)
    }

    const isMatch = await bcrypt.compare(rawPassword, user.passwordHash)
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401)
    }

    const refreshedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
      include: { _count: { select: { addresses: true } } },
    })

    const token = signToken(refreshedUser)
    setAuthCookie(res, token)
    await mergeGuestCartIntoUser(req, res, refreshedUser.id)

    res.json({
      user: formatSafeUser(refreshedUser, { addressesCount: refreshedUser._count.addresses }),
      token,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/auth/logout
 * Clears the HTTP-only auth cookie.
 */
router.post('/logout', (_req, res) => {
  clearAuthCookie(res)
  res.json({ message: 'Logged out successfully.' })
})

/**
 * GET /api/auth/me
 * Protected route returning the authenticated user's profile (and sliding token).
 */
router.get('/me', protect, (req, res) => {
  const token =
    req.refreshedToken ||
    refreshRollingAuth(res, req.user, { forceToken: true })
  res.json({
    user: req.user,
    token,
    sessionExpiresAt: req.user.sessionExpiresAt,
  })
})

/**
 * POST /api/auth/heartbeat
 * Slides the user's 15-day inactivity window while actively browsing.
 */
router.post('/heartbeat', protect, (req, res) => {
  const token = req.refreshedToken || null
  res.json({
    active: true,
    lastActiveAt: req.user.lastActiveAt,
    sessionExpiresAt: req.user.sessionExpiresAt,
    ...(token ? { token } : {}),
  })
})

export default router
