import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { products } from '../../src/data/products.js'

const prisma = new PrismaClient()

const productColorsMap = {
  'essential-oversized-black-tee': ['Obsidian Black'],
  'urban-graphic-t-shirt': ['Washed Charcoal', 'Obsidian Black'],
  'minimal-everyday-shirt': ['Slate Blue', 'Matte Black'],
  'premium-relaxed-fit-hoodie': ['Jet Black', 'Ash Charcoal'],
  'classic-wide-leg-denim': ['Washed Indigo', 'Charcoal'],
  'streetwear-statement-tee': ['Bone White'],
  'moto-cropped-leather-jacket': ['Matte Black'],
  'architectural-boxy-denim-jacket': ['Vintage Indigo'],
  'noir-heavyweight-graphic-hoodie': ['Obsidian Black'],
  'tailored-pleated-wool-trousers': ['Charcoal Black', 'Espresso'],
  'studio-poplin-oversized-shirt': ['Slate Grey', 'White'],
  'monolith-drop-shoulder-tee': ['Pitch Black'],
}

async function seed() {
  console.log(`Seeding ${products.length} AERVÈ products...`)

  for (const item of products) {
    const colors = productColorsMap[item.id] || ['Black']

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
        stock: item.stock ?? 25,
        inStock: item.inStock ?? true,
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
        stock: item.stock ?? 25,
        inStock: item.inStock ?? true,
        image: item.image,
        gallery: JSON.stringify(item.gallery || [item.image]),
        description: item.description,
        fabric: item.fabric,
        fit: item.fit,
        care: item.care,
      },
    })
  }

  console.log('Database seeded successfully.')
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
