import { COLOR_BY_NAME, getColorHex } from './colorPalette.js'

function parseJsonArray(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function formatVariant(variant, basePrice) {
  if (!variant) return null
  return {
    id: variant.id,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
    priceOverride: variant.priceOverride ?? null,
    effectivePrice: variant.priceOverride ?? basePrice,
    isActive: variant.isActive,
  }
}

/**
 * Formats a Prisma Product row (with optional variants relation) into the exact JSX shape.
 */
export function formatProduct(row) {
  if (!row) return null
  const variants = Array.isArray(row.variants)
    ? row.variants
        .filter((v) => v.isActive !== false)
        .map((v) => formatVariant(v, row.price))
    : []

  const computedStock =
    variants.length > 0
      ? variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0)
      : typeof row.stock === 'number'
      ? row.stock
      : 0

  const colors = parseJsonArray(row.colors, [])
  const gallery = parseJsonArray(row.gallery, [row.image])

  const hasPairedGallery = colors.length > 0 && gallery.length === colors.length * 2

  const colorOptions = colors.map((colorName, idx) => {
    const paletteEntry = COLOR_BY_NAME[String(colorName || '').trim().toLowerCase()]
    let pairImages = [row.image]
    if (hasPairedGallery) {
      pairImages = [gallery[idx * 2], gallery[idx * 2 + 1]].filter(Boolean)
    } else if (row.id === 'aerve-karma-heavyweight-hoodie' && paletteEntry) {
      pairImages = [paletteEntry.front, paletteEntry.back]
    }
    return {
      name: colorName,
      hex: paletteEntry?.hex || getColorHex(colorName),
      images: pairImages.length > 0 ? pairImages : [row.image],
    }
  })

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    brand: row.brand,
    price: row.price,
    originalPrice: row.originalPrice,
    badge: row.badge,
    isNew: row.isNew,
    isOriginal: row.isOriginal,
    sizes: parseJsonArray(row.sizes, []),
    colors,
    colorOptions,
    stock: computedStock,
    inStock: computedStock > 0 && row.inStock !== false,
    variants,
    image: row.image,
    gallery,
    description: row.description,
    fabric: row.fabric,
    fit: row.fit,
    care: row.care,
  }
}
