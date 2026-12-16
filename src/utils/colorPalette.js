const FALLBACK_COLOR_MAP = {
  'obsidian black': {
    hex: '#212121',
    front: '/products/aerve-hoodie-01/Front_1_c_2.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_2.jpg',
  },
  'midnight navy': {
    hex: '#2C333D',
    front: '/products/aerve-hoodie-01/Front_1_c_3.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_3.jpg',
  },
  'oxblood maroon': {
    hex: '#3C2126',
    front: '/products/aerve-hoodie-01/Front_1_c_25.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_25.jpg',
  },
  'olive drab': {
    hex: '#404131',
    front: '/products/aerve-hoodie-01/Front_1_c_41.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_41.jpg',
  },
  'forest pine': {
    hex: '#233326',
    front: '/products/aerve-hoodie-01/Front_1_c_8.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_8.jpg',
  },
  'cobalt ink': {
    hex: '#394074',
    front: '/products/aerve-hoodie-01/Front_1_c_9.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_9.jpg',
  },
  'crimson red': {
    hex: '#9F2323',
    front: '/products/aerve-hoodie-01/Front_1_c_10.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_10.jpg',
  },
  'ochre mustard': {
    hex: '#AE872A',
    front: '/products/aerve-hoodie-01/Front_1_c_43.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_43.jpg',
  },
  'terracotta coral': {
    hex: '#D37B79',
    front: '/products/aerve-hoodie-01/Front_1_c_52.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_52.jpg',
  },
  'sky blue': {
    hex: '#9CBED9',
    front: '/products/aerve-hoodie-01/Front_1_c_54.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_54.jpg',
  },
  'mint sage': {
    hex: '#B7E6D4',
    front: '/products/aerve-hoodie-01/Front_1_c_53.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_53.jpg',
  },
  'soft lavender': {
    hex: '#D7CDE6',
    front: '/products/aerve-hoodie-01/Front_1_c_49.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_49.jpg',
  },
  'blush rose': {
    hex: '#E6C6D5',
    front: '/products/aerve-hoodie-01/Front_1_c_45.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_45.jpg',
  },
  'ash heather': {
    hex: '#BCBDBF',
    front: '/products/aerve-hoodie-01/Front_1_c_4.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_4.jpg',
  },
  'chalk white': {
    hex: '#F6F6F8',
    front: '/products/aerve-hoodie-01/Front_1_c_1.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_1.jpg',
  },
}

/**
 * Resolves [{ name, hex, images: [front, back] }] for any product.
 * Prefers server-supplied product.colorOptions and cleanly pairs fallback gallery arrays.
 */
export function resolveProductColorOptions(product) {
  if (!product) return []

  if (Array.isArray(product.colorOptions) && product.colorOptions.length > 0) {
    return product.colorOptions.map((opt) => ({
      name: opt.name,
      hex: opt.hex || FALLBACK_COLOR_MAP[String(opt.name || '').toLowerCase()]?.hex || '#2A2A2A',
      images:
        Array.isArray(opt.images) && opt.images.length > 0
          ? opt.images.slice(0, 2)
          : [product.image].filter(Boolean),
    }))
  }

  const colors = Array.isArray(product.colors) && product.colors.length > 0
    ? product.colors
    : ['Obsidian Black']
  const gallery = Array.isArray(product.gallery) && product.gallery.length > 0
    ? product.gallery
    : [product.image].filter(Boolean)

  const hasPairedGallery = gallery.length === colors.length * 2

  return colors.map((name, idx) => {
    const fallbackEntry = FALLBACK_COLOR_MAP[String(name || '').trim().toLowerCase()]
    let pair = [product.image].filter(Boolean)
    if (hasPairedGallery) {
      pair = [gallery[idx * 2], gallery[idx * 2 + 1]].filter(Boolean)
    } else if (fallbackEntry) {
      pair = [fallbackEntry.front, fallbackEntry.back]
    }
    return {
      name,
      hex: fallbackEntry?.hex || '#2A2A2A',
      images: pair,
    }
  })
}
