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
    colors: parseJsonArray(row.colors, []),
    stock: computedStock,
    inStock: computedStock > 0 && row.inStock !== false,
    variants,
    image: row.image,
    gallery: parseJsonArray(row.gallery, [row.image]),
    description: row.description,
    fabric: row.fabric,
    fit: row.fit,
    care: row.care,
  }
}
