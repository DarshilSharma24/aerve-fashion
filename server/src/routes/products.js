import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { formatProduct } from '../utils/productMapper.js'

const router = Router()

const variantInclude = {
  variants: {
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  },
}

/**
 * GET /api/products
 * Supports optional query filters: category, brand, search (or q), maxPrice, sort.
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      category = '',
      brand = '',
      search = '',
      q = '',
      maxPrice,
      sort = 'newest',
    } = req.query

    const rows = await prisma.product.findMany({
      include: variantInclude,
    })
    let list = rows.map(formatProduct)

    if (category && category.toLowerCase() !== 'all') {
      const catLower = category.toLowerCase()
      list = list.filter((p) => p.category.toLowerCase() === catLower)
    }

    if (brand && brand.toLowerCase() !== 'all') {
      const brandLower = brand.toLowerCase()
      list = list.filter((p) => p.brand.toLowerCase() === brandLower)
    }

    const searchTerm = (search || q).trim().toLowerCase()
    if (searchTerm) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm) ||
          p.category.toLowerCase().includes(searchTerm) ||
          p.brand.toLowerCase().includes(searchTerm) ||
          p.description.toLowerCase().includes(searchTerm)
      )
    }

    const numericMax = Number(maxPrice)
    if (!Number.isNaN(numericMax) && numericMax > 0) {
      list = list.filter((p) => p.price <= numericMax)
    }

    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price)
    } else {
      list.sort((a, b) => Number(b.isNew) - Number(a.isNew))
    }

    res.json({
      products: list,
      total: rows.length,
      count: list.length,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * GET /api/products/:id
 * Returns a single product by slug id with active variants plus up to 4 related products.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    const row = await prisma.product.findUnique({
      where: { id },
      include: variantInclude,
    })

    if (!row) {
      return res.status(404).json({ error: 'Product not found' })
    }

    const product = formatProduct(row)

    const relatedRows = await prisma.product.findMany({
      where: {
        id: { not: id },
        OR: [{ category: product.category }, { brand: product.brand }],
      },
      include: variantInclude,
      take: 4,
    })

    res.json({
      product,
      related: relatedRows.map(formatProduct),
    })
  } catch (error) {
    next(error)
  }
})

export default router
