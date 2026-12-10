function parseJsonArray(raw, fallback = []) {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

/**
 * Formats a Prisma Product row into the exact shape expected by React JSX components.
 */
export function formatProduct(row) {
  if (!row) return null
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
    stock: typeof row.stock === 'number' ? row.stock : 25,
    inStock: typeof row.inStock === 'boolean' ? row.inStock : true,
    image: row.image,
    gallery: parseJsonArray(row.gallery, [row.image]),
    description: row.description,
    fabric: row.fabric,
    fit: row.fit,
    care: row.care,
  }
}
