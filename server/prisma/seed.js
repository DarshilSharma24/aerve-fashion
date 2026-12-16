import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { products } from '../../src/data/products.js'

const prisma = new PrismaClient()

const productSkuPrefixMap = {
  'essential-oversized-black-tee': 'EOBT',
  'urban-graphic-t-shirt': 'UGTS',
  'minimal-everyday-shirt': 'MESS',
  'premium-relaxed-fit-hoodie': 'PRFH',
  'classic-wide-leg-denim': 'CWLD',
  'streetwear-statement-tee': 'SSWT',
  'moto-cropped-leather-jacket': 'MCLJ',
  'architectural-boxy-denim-jacket': 'ABDJ',
  'noir-heavyweight-graphic-hoodie': 'NHGH',
  'tailored-pleated-wool-trousers': 'TPWT',
  'studio-poplin-oversized-shirt': 'SPOS',
  'monolith-drop-shoulder-tee': 'MDST',
}

function colorToCode(color) {
  return color
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.slice(0, 3))
    .join('')
    .slice(0, 6)
}

function getDeterministicStock(productIndex, colorIndex, sizeIndex) {
  // Deterministic realistic retail stock distribution including low-stock and rare 0-stock variants
  if (productIndex === 0 && sizeIndex === 3) return 2 // Essential Oversized Black Tee XL: Only 2 left
  if (productIndex === 3 && colorIndex === 1 && sizeIndex === 0) return 0 // Hoodie Ash Charcoal S: Out of stock
  if (productIndex === 6 && sizeIndex === 0) return 3 // Moto Leather Jacket S: Only 3 left
  const base = [9, 14, 11, 6][sizeIndex % 4]
  return Math.max(1, base - colorIndex * 2)
}

const seedCoupons = [
  {
    code: 'AERVE10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minCartValue: 1500,
    maxDiscount: 600,
    usageLimit: 500,
    perUserLimit: 3,
    expiresAt: new Date('2028-12-31T23:59:59.000Z'),
    isActive: true,
  },
  {
    code: 'FIRST500',
    discountType: 'FIXED',
    discountValue: 500,
    minCartValue: 2999,
    maxDiscount: null,
    usageLimit: 200,
    perUserLimit: 1,
    expiresAt: new Date('2028-12-31T23:59:59.000Z'),
    isActive: true,
  },
  {
    code: 'DROP20',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minCartValue: 4999,
    maxDiscount: 1200,
    usageLimit: 100,
    perUserLimit: 2,
    expiresAt: new Date('2028-12-31T23:59:59.000Z'),
    isActive: true,
  },
]

async function seed() {
  console.log(`Seeding ${products.length} AERVÈ products with size/color SKUs...`)

  for (let pIdx = 0; pIdx < products.length; pIdx++) {
    const item = products[pIdx]
    const colors = item.colors?.length ? item.colors : ['Obsidian Black']
    const prefix = productSkuPrefixMap[item.id] || `PRD${pIdx + 1}`

    await prisma.product.upsert({
      where: { id: item.id },
      update: {
        name: item.name,
        category: item.category,
        brand: item.brand,
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        badge: item.badge ?? null,
        isNew: Boolean(item.isNew),
        isOriginal: Boolean(item.isOriginal),
        sizes: JSON.stringify(item.sizes),
        colors: JSON.stringify(colors),
        image: item.image,
        gallery: JSON.stringify(item.gallery || [item.image]),
        description: item.description,
        fabric: item.fabric,
        fit: item.fit,
        care: item.care,
      },
      create: {
        id: item.id,
        name: item.name,
        category: item.category,
        brand: item.brand,
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        badge: item.badge ?? null,
        isNew: Boolean(item.isNew),
        isOriginal: Boolean(item.isOriginal),
        sizes: JSON.stringify(item.sizes),
        colors: JSON.stringify(colors),
        stock: 0,
        inStock: true,
        image: item.image,
        gallery: JSON.stringify(item.gallery || [item.image]),
        description: item.description,
        fabric: item.fabric,
        fit: item.fit,
        care: item.care,
      },
    })

    let productTotalStock = 0

    for (let cIdx = 0; cIdx < colors.length; cIdx++) {
      const color = colors[cIdx]
      const cCode = colorToCode(color)

      for (let sIdx = 0; sIdx < item.sizes.length; sIdx++) {
        const size = item.sizes[sIdx]
        const sku = `ARV-${prefix}-${cCode}-${size.toUpperCase()}`
        const variantStock = getDeterministicStock(pIdx, cIdx, sIdx)
        productTotalStock += variantStock

        await prisma.productVariant.upsert({
          where: { sku },
          update: {
            productId: item.id,
            size,
            color,
            stock: variantStock,
            isActive: true,
          },
          create: {
            productId: item.id,
            sku,
            size,
            color,
            stock: variantStock,
            isActive: true,
          },
        })
      }
    }

    await prisma.product.update({
      where: { id: item.id },
      data: {
        stock: productTotalStock,
        inStock: productTotalStock > 0,
      },
    })
  }

  console.log(`Seeding ${seedCoupons.length} AERVÈ coupons...`)
  for (const coupon of seedCoupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minCartValue: coupon.minCartValue,
        maxDiscount: coupon.maxDiscount,
        usageLimit: coupon.usageLimit,
        perUserLimit: coupon.perUserLimit,
        expiresAt: coupon.expiresAt,
        isActive: coupon.isActive,
      },
      create: coupon,
    })
  }

  console.log('Database seeded successfully (products, SKU variants, coupons).')
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
