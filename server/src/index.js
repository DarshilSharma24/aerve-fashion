import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import productsRouter from './routes/products.js'
import authRouter from './routes/auth.js'
import addressesRouter from './routes/addresses.js'
import cartRouter from './routes/cart.js'
import wishlistRouter from './routes/wishlist.js'
import ordersRouter from './routes/orders.js'
import webhooksRouter from './routes/webhooks.js'
import { centralErrorHandler, notFoundHandler } from './middleware/errorHandler.js'

const app = express()
const PORT = process.env.PORT || 5000

// Required behind Render / Railway reverse proxies so Secure cookies work over HTTPS
app.set('trust proxy', 1)

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '')

const allowedOrigins = Array.from(
  new Set(
    [
      'http://localhost:5173',
      'https://aerve-fashion.vercel.app',
      ...(process.env.FRONTEND_URL || '').split(','),
      ...(process.env.CLIENT_ORIGIN || '').split(','),
    ]
      .map(normalizeOrigin)
      .filter(Boolean)
  )
)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true)
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`))
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id'],
    exposedHeaders: ['x-aerve-token'],
  })
)

app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf
    },
  })
)
app.use(cookieParser())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aerve-server' })
})

app.use('/api/products', productsRouter)
app.use('/api/auth', authRouter)
app.use('/api/addresses', addressesRouter)
app.use('/api/cart', cartRouter)
app.use('/api/wishlist', wishlistRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/webhooks', webhooksRouter)

app.use(notFoundHandler)
app.use(centralErrorHandler)

app.listen(PORT, () => {
  console.log(`AERVÈ API server running on http://localhost:${PORT}`)
})
