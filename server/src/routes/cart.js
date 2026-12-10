import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { formatProduct } from '../utils/productMapper.js'

const router = Router()

router.use(protect)

async function buildCartResponse(userId) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!cart) {
    return { items: [], subtotal: 0, totalCount: 0 }
  }

  const items = cart.items.map((row) => {
    const product = formatProduct(row.product)
    return {
      id: row.id,
      productId: row.productId,
      name: product.name,
      title: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image,
      sizes: product.sizes,
      colors: product.colors,
      stock: product.stock,
      selectedSize: row.selectedSize,
      selectedColor: row.selectedColor,
      quantity: row.quantity,
      lineTotal: product.price * row.quantity,
    }
  })

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, subtotal, totalCount }
}

/**
 * GET /api/cart
 * Returns logged-in user's cart populated with product title, price (INR), image, size, color, and subtotal.
 */
router.get('/', async (req, res, next) => {
  try {
    const cart = await buildCartResponse(req.user.id)
    res.json(cart)
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/cart/add
 * Validates size/color & stock availability, then adds or increments item in DB cart.
 */
router.post('/add', async (req, res, next) => {
  try {
    const { productId, selectedSize, selectedColor, quantity = 1 } = req.body || {}

    if (!productId || typeof productId !== 'string') {
      throw new AppError('productId is required.', 400)
    }

    const parsedQty = Number(quantity)
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      throw new AppError('Quantity must be a positive integer.', 400)
    }

    const row = await prisma.product.findUnique({ where: { id: productId } })
    if (!row) {
      throw new AppError('Product not found.', 404)
    }

    const product = formatProduct(row)
    if (!product.inStock || product.stock < 1) {
      throw new AppError('This product is currently out of stock.', 400)
    }

    const size = typeof selectedSize === 'string' ? selectedSize.trim() : ''
    if (!size) {
      throw new AppError('selectedSize is required.', 400)
    }

    if (!product.sizes.includes(size)) {
      throw new AppError(
        `Invalid size "${size}". Available sizes: ${product.sizes.join(', ')}.`,
        400
      )
    }

    const color =
      typeof selectedColor === 'string' && selectedColor.trim()
        ? selectedColor.trim()
        : product.colors[0] || 'Obsidian Black'

    if (product.colors.length > 0 && !product.colors.includes(color)) {
      throw new AppError(
        `Invalid color "${color}". Available colors: ${product.colors.join(', ')}.`,
        400
      )
    }

    await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId: req.user.id },
        update: {},
        create: { userId: req.user.id },
      })

      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_productId_selectedSize_selectedColor: {
            cartId: cart.id,
            productId: product.id,
            selectedSize: size,
            selectedColor: color,
          },
        },
      })

      const nextQty = (existingItem ? existingItem.quantity : 0) + parsedQty
      if (nextQty > product.stock) {
        throw new AppError(
          `Only ${product.stock} unit(s) available in stock for ${product.name}.`,
          400
        )
      }

      if (existingItem) {
        await tx.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: nextQty },
        })
      } else {
        await tx.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            selectedSize: size,
            selectedColor: color,
            quantity: parsedQty,
          },
        })
      }
    })

    const cart = await buildCartResponse(req.user.id)
    res.status(200).json({
      message: `${product.name} (${size}) added to cart.`,
      ...cart,
    })
  } catch (error) {
    next(error)
  }
})

/**
 * PATCH /api/cart/update/:itemId
 * Update quantity (deletes item if quantity <= 0) or change selectedSize.
 */
router.patch('/update/:itemId', async (req, res, next) => {
  try {
    const { itemId } = req.params
    const { quantity, selectedSize } = req.body || {}

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true, product: true },
    })

    if (!item || item.cart.userId !== req.user.id) {
      throw new AppError('Cart item not found.', 404)
    }

    const product = formatProduct(item.product)

    if (quantity !== undefined) {
      const parsedQty = Number(quantity)
      if (!Number.isInteger(parsedQty)) {
        throw new AppError('Quantity must be an integer.', 400)
      }

      if (parsedQty <= 0) {
        await prisma.cartItem.delete({ where: { id: item.id } })
        const cart = await buildCartResponse(req.user.id)
        return res.json(cart)
      }

      if (parsedQty > product.stock) {
        throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400)
      }
    }

    const targetSize =
      typeof selectedSize === 'string' && selectedSize.trim()
        ? selectedSize.trim()
        : item.selectedSize

    if (!product.sizes.includes(targetSize)) {
      throw new AppError(
        `Invalid size "${targetSize}". Available sizes: ${product.sizes.join(', ')}.`,
        400
      )
    }

    const nextQuantity = quantity !== undefined ? Number(quantity) : item.quantity

    await prisma.$transaction(async (tx) => {
      if (targetSize !== item.selectedSize) {
        const collision = await tx.cartItem.findUnique({
          where: {
            cartId_productId_selectedSize_selectedColor: {
              cartId: item.cartId,
              productId: item.productId,
              selectedSize: targetSize,
              selectedColor: item.selectedColor,
            },
          },
        })

        if (collision) {
          const mergedQty = collision.quantity + nextQuantity
          if (mergedQty > product.stock) {
            throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400)
          }
          await tx.cartItem.update({
            where: { id: collision.id },
            data: { quantity: mergedQty },
          })
          await tx.cartItem.delete({ where: { id: item.id } })
          return
        }
      }

      await tx.cartItem.update({
        where: { id: item.id },
        data: {
          quantity: nextQuantity,
          selectedSize: targetSize,
        },
      })
    })

    const cart = await buildCartResponse(req.user.id)
    res.json(cart)
  } catch (error) {
    next(error)
  }
})

/**
 * DELETE /api/cart/remove/:itemId
 * Remove an item from the logged-in user's cart.
 */
router.delete('/remove/:itemId', async (req, res, next) => {
  try {
    const { itemId } = req.params

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    })

    if (!item || item.cart.userId !== req.user.id) {
      throw new AppError('Cart item not found.', 404)
    }

    await prisma.cartItem.delete({ where: { id: item.id } })
    const cart = await buildCartResponse(req.user.id)
    res.json(cart)
  } catch (error) {
    next(error)
  }
})

export default router
