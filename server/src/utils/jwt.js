import jwt from 'jsonwebtoken'

const COOKIE_NAME = process.env.COOKIE_NAME || 'aerve_token'

const parsedDays = Number(process.env.SESSION_INACTIVITY_DAYS || 15)
export const SESSION_INACTIVITY_DAYS =
  Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : 15
export const SESSION_INACTIVITY_MS = SESSION_INACTIVITY_DAYS * 24 * 60 * 60 * 1000

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.')
  }
  return secret
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || `${SESSION_INACTIVITY_DAYS}d`,
    }
  )
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret())
}

export function isSessionIdleExpired(lastActiveAt, nowMs = Date.now()) {
  if (!lastActiveAt) return false
  const ts = new Date(lastActiveAt).getTime()
  if (!Number.isFinite(ts)) return false
  return nowMs - ts > SESSION_INACTIVITY_MS
}

export function computeSessionExpiryDate(lastActiveAt = new Date()) {
  const baseMs = new Date(lastActiveAt).getTime()
  const safeBaseMs = Number.isFinite(baseMs) ? baseMs : Date.now()
  return new Date(safeBaseMs + SESSION_INACTIVITY_MS).toISOString()
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: SESSION_INACTIVITY_MS,
    path: '/',
  }
}

export function setAuthCookie(res, token) {
  if (!res || typeof res.cookie !== 'function') return
  res.cookie(COOKIE_NAME, token, getCookieOptions())
}

export function clearAuthCookie(res) {
  if (!res || typeof res.clearCookie !== 'function') return
  const { maxAge: _ignored, ...clearOptions } = getCookieOptions()
  res.clearCookie(COOKIE_NAME, clearOptions)
}

export function refreshRollingAuth(res, user, { forceToken = false, tokenIssuedAtSec } = {}) {
  const nowSec = Math.floor(Date.now() / 1000)
  const ageSec = typeof tokenIssuedAtSec === 'number' ? nowSec - tokenIssuedAtSec : Infinity
  if (!forceToken && ageSec < 3600) {
    return null
  }
  const freshToken = signToken(user)
  setAuthCookie(res, freshToken)
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('x-aerve-token', freshToken)
  }
  return freshToken
}

export function extractTokenFromRequest(req) {
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim()
    if (bearer) return bearer
  }

  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME]
  }

  return null
}
