export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message)
    this.statusCode = statusCode
    this.name = 'AppError'
  }
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Route not found' })
}

export function centralErrorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message })
  }

  // Prisma unique constraint violation (e.g. duplicate email)
  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'A record with this value already exists.' })
  }

  // Malformed JSON request payload
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON request body.' })
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' })
  }

  console.error('[AERVÈ API Error]', err)
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err?.message || 'Internal server error'

  res.status(500).json({ error: message })
}
