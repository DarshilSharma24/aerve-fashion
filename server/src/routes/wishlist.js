import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { formatProduct } from '../utils/productMapper.js'

const router = Router()

router.use(protect)

/**
 * GET /api/wishlist
 * Fetch logged-in user's wishlist product IDs and populated products.
 */
router.get('/', async (req, res, next) => {
  try {
    const rows = await prisma.wishlist.findMany({
      where: { userId: req.user.id },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      wishlistIds: rows.map((r) => r.productId),
      products: rows.map((r) => formatProduct(r.product)),
    })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/wishlist/toggle
 * Add or remove a product from the logged-in user's wishlist.
 */
router.post('/toggle', async (req, res, next) => {
  try {
    const { productId } = req.body || {}
    if (!productId || typeof productId !== 'string') {
      throw new AppError('productId is required.', 400)
    }

    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) {
      throw new AppError('Product not found.', 404)
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    })

    let wishlisted
    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } })
      wishlisted = false
    } else {
      await prisma.wishlist.create({
        data: {
          userId: req.user.id,
          productId,
        },
      })
      wishlisted = true
    }

    const updatedRows = await prisma.wishlist.findMany({
      where: { userId: req.user.id },
      select: { productId: true },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      wishlisted,
      productId,
      wishlistIds: updatedRows.map((r) => r.productId),
    })
  } catch (error) {
    next(error)
  }
})

export default router
