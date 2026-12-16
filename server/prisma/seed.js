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

async function seed() {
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

  console.log(`Removed ${deleted.count} sample/third-party product(s). Catalog ready for AERVÈ Originals.`)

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
