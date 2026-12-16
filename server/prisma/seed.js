import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const legacySampleProductIds = [
  'essential-oversized-black-tee',
  'urban-graphic-t-shirt',
  'minimal-everyday-shirt',
  'premium-relaxed-fit-hoodie',
  'classic-wide-leg-denim',
  'streetwear-statement-tee',
  'moto-cropped-leather-jacket',
  'architectural-boxy-denim-jacket',
  'noir-heavyweight-graphic-hoodie',
  'tailored-pleated-wool-trousers',
  'studio-poplin-oversized-shirt',
  'monolith-drop-shoulder-tee',
]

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

const COLOR_CODES = {
  'Obsidian Black': 'OBSBLA',
  'Sky Blue': 'SKYBLU',
  'Midnight Navy': 'MDTNVY',
}

const SIZE_STOCK_MAP = {
  S: 8,
  M: 12,
  L: 10,
  XL: 6,
}

const seedProducts = [
  {
    id: 'aerve-karma-heavyweight-hoodie',
    skuPrefix: 'ARV-KRMH',
    name: 'AERVÈ Karma Heavyweight Hoodie',
    category: 'Hoodies',
    brand: 'AERVÈ Originals',
    price: 2999,
    originalPrice: 3699,
    badge: 'DROP 01',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Obsidian Black', 'Sky Blue', 'Midnight Navy'],
    image: '/products/aerve-hoodie-01/front-black.jpg',
    gallery: [
      '/products/aerve-hoodie-01/front-black.jpg',
      '/products/aerve-hoodie-01/back-black.jpg',
      '/products/aerve-hoodie-01/default.jpg',
      '/products/aerve-hoodie-01/back-sky.jpg',
      '/products/aerve-hoodie-01/front-navy.jpg',
      '/products/aerve-hoodie-01/back-navy.jpg',
    ],
    description:
      'Engineered from 460 GSM heavyweight brushed French terry cotton with a boxy drop-shoulder silhouette. Features the signature AERVÈ "कर्म KARO कांड NAHI!" chest emblem and bold back typographic print, finished with a double-lined hood and structured rib-knit cuffs.',
    fabric: '460 GSM 100% Combed Ring-Spun French Terry Cotton',
    fit: 'Boxy Oversized Drop-Shoulder Fit',
    care: 'Cold gentle machine wash inside-out. Do not iron directly on print. Line dry in shade.',
  },
]

async function seed() {
  console.log('Cleaning stale legacy cart items...')

  const deletedLegacyCartItems = await prisma.cartItem.deleteMany({
    where: {
      OR: [{ variantId: null }, { unitTitle: '' }, { unitPrice: { lte: 0 } }],
    },
  })

  const deletedEmptyCarts = await prisma.cart.deleteMany({
    where: {
      items: { none: {} },
      appliedCouponId: null,
    },
  })

  console.log(
    `Cleared ${deletedLegacyCartItems.count} stale cart item(s) and ${deletedEmptyCarts.count} empty cart(s).`
  )

  console.log('Cleaning legacy sample and third-party brand products...')

  const deleted = await prisma.product.deleteMany({
    where: {
      AND: [
        {
          OR: [
            { id: { in: legacySampleProductIds } },
            { brand: { notIn: ['AERVÈ', 'AERVÈ Originals'] } },
          ],
        },
        { orderItems: { none: {} } },
      ],
    },
  })

  console.log(`Removed ${deleted.count} sample/third-party product(s). Seeding AERVÈ Originals catalog...`)

  for (const item of seedProducts) {
    const { skuPrefix, sizes, colors, gallery, ...productFields } = item
    const totalInitialStock = colors.length * sizes.reduce((sum, s) => sum + (SIZE_STOCK_MAP[s] ?? 8), 0)

    const productData = {
      ...productFields,
      sizes: JSON.stringify(sizes),
      colors: JSON.stringify(colors),
      gallery: JSON.stringify(gallery),
      stock: totalInitialStock,
      inStock: totalInitialStock > 0,
    }

    await prisma.product.upsert({
      where: { id: item.id },
      update: productData,
      create: productData,
    })

    for (const color of colors) {
      const colorCode = COLOR_CODES[color] || color.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase()
      for (const size of sizes) {
        const sku = `${skuPrefix}-${colorCode}-${size}`
        const stock = SIZE_STOCK_MAP[size] ?? 8
        await prisma.productVariant.upsert({
          where: { sku },
          update: {
            productId: item.id,
            size,
            color,
            stock,
            priceOverride: null,
            isActive: true,
          },
          create: {
            productId: item.id,
            sku,
            size,
            color,
            stock,
            priceOverride: null,
            isActive: true,
          },
        })
      }
    }

    const activeVariants = await prisma.productVariant.findMany({
      where: { productId: item.id, isActive: true },
      select: { stock: true },
    })
    const syncedStock = activeVariants.reduce((sum, v) => sum + Math.max(0, v.stock), 0)

    await prisma.product.update({
      where: { id: item.id },
      data: { stock: syncedStock, inStock: syncedStock > 0 },
    })

    console.log(`Upserted product "${item.name}" with ${activeVariants.length} variants (total stock: ${syncedStock}).`)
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

  console.log('Seed completed cleanly (AERVÈ-only mode).')
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
