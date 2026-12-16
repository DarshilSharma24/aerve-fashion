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

export function centralErrorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message })
  }

  // Prisma unique constraint violation (e.g. duplicate email or orderNumber)
  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'A record with this value already exists.' })
  }

  // Prisma foreign key / missing relation reference
  if (err?.code === 'P2003') {
    return res.status(400).json({
      error: 'A selected item or address reference is outdated. Please refresh your bag and try again.',
    })
  }

  // Prisma record not found
  if (err?.code === 'P2025') {
    return res.status(404).json({
      error: 'Required record was not found. Please refresh and try again.',
    })
  }

  // Prisma interactive transaction timeout
  if (err?.code === 'P2028') {
    return res.status(503).json({
      error: 'Checkout took longer than expected. Please try placing your order again.',
    })
  }

  // Prisma missing table/column (schema out of sync)
  if (err?.code === 'P2021' || err?.code === 'P2022') {
    console.error('[AERVÈ API Schema Error]', {
      path: req?.originalUrl,
      code: err.code,
      meta: err.meta,
      message: err.message,
    })
    return res.status(500).json({
      error: 'Server database schema is updating. Please wait a moment and try again.',
    })
  }

  // Malformed JSON request payload
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON request body.' })
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' })
  }

  console.error('[AERVÈ API Error]', {
    method: req?.method,
    path: req?.originalUrl,
    code: err?.code,
    name: err?.name,
    message: err?.message,
    stack: err?.stack,
  })
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err?.message || 'Internal server error'

  res.status(500).json({ error: message })
}
