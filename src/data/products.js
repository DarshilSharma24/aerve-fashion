const baseProducts = [
  {
    id: 'essential-oversized-black-tee',
    name: 'Essential Oversized Black Tee',
    category: 'T-Shirts',
    brand: 'AERVÈ Originals',
    price: 1499,
    originalPrice: 1999,
    badge: '25% OFF',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Obsidian Black'],
    image: 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&w=900',
    gallery: [
      'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&w=1000',
      'https://images.pexels.com/photos/30415871/pexels-photo-30415871.jpeg?auto=compress&cs=tinysrgb&w=1000',
      'https://images.pexels.com/photos/35625406/pexels-photo-35625406.jpeg?auto=compress&cs=tinysrgb&w=1000',
    ],
    description:
      'Our signature drop-shoulder silhouette cut from dense 260 GSM combed cotton jersey. Engineered with a slightly structured ribbed collar and clean raw-minimal drape for an effortless architectural profile.',
    fabric: '100% Super-Combed Ring-Spun Cotton (260 GSM Heavyweight)',
    fit: 'Boxy Oversized Fit — Model is 6\'1" wearing size L',
    care: 'Cold gentle machine wash inside out. Do not tumble dry.',
  },
  {
    id: 'urban-graphic-t-shirt',
    name: 'Urban Graphic T-Shirt',
    category: 'T-Shirts',
    brand: 'AERVÈ Originals',
    price: 1799,
    originalPrice: 2199,
    badge: 'DROP 04',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Washed Charcoal', 'Obsidian Black'],
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1560941001-7fb591fb3d5a?auto=format&fit=crop&w=1000',
    ],
    description:
      'An original AERVÈ studio print executed in high-density tonal puff ink over washed charcoal-black cotton. Designed to pair seamlessly with wide-leg trousers or layered under cropped outerwear.',
    fabric: '100% Bio-Washed Heavy Cotton (250 GSM)',
    fit: 'Relaxed Streetwear Fit with Extended Sleeves',
    care: 'Machine wash cold. Iron on reverse away from print.',
  },
  {
    id: 'minimal-everyday-shirt',
    name: 'Minimal Everyday Shirt',
    category: 'Shirts',
    brand: 'H&M',
    price: 2299,
    originalPrice: 2799,
    badge: 'CURATED',
    isNew: true,
    isOriginal: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Slate Blue', 'Matte Black'],
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000',
    ],
    description:
      'A crisp contemporary button-down cut with a relaxed boxy torso, matte tonal buttons, and subtle chest tailoring. Works equally well buttoned up or styled open over a heavyweight black tee.',
    fabric: '100% Crisp Cotton Twill (185 GSM)',
    fit: 'Relaxed Tailored Fit',
    care: 'Machine wash cold, hang dry, warm steam.',
  },
  {
    id: 'premium-relaxed-fit-hoodie',
    name: 'Premium Relaxed Fit Hoodie',
    category: 'Hoodies',
    brand: 'AERVÈ Originals',
    price: 3299,
    originalPrice: 3999,
    badge: '18% OFF',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Jet Black', 'Ash Charcoal'],
    image: 'https://images.unsplash.com/photo-1573156555591-189ac70df8fb?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1573156555591-189ac70df8fb?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1570570134010-818fa41ebfeb?auto=format&fit=crop&w=1000',
    ],
    description:
      'Double-lined hood without drawstrings for a clean brutalist neckline. Crafted from 420 GSM loopback French terry with dropped shoulders and structured rib cuffs.',
    fabric: '100% Organic Cotton French Terry (420 GSM)',
    fit: 'Boxy Cropped-Waist Oversized Fit',
    care: 'Cold wash gentle cycle. Dry flat to preserve structure.',
  },
  {
    id: 'classic-wide-leg-denim',
    name: 'Classic Wide-Leg Denim',
    category: 'Trousers',
    brand: "Levi's",
    price: 3999,
    originalPrice: null,
    badge: 'ICONIC',
    isNew: false,
    isOriginal: false,
    sizes: ['30', '32', '34', '36'],
    colors: ['Washed Indigo', 'Charcoal'],
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000',
    ],
    description:
      'Relaxed through the hip and thigh with a clean full-length wide leg stack. Enzyme-washed rigid 13 oz denim for an authentic vintage patina from day one.',
    fabric: '100% Non-Stretch 13 oz Cotton Denim',
    fit: 'Mid-Rise Wide Leg',
    care: 'Wash sparingly in cold water inside out.',
  },
  {
    id: 'streetwear-statement-tee',
    name: 'Streetwear Statement Tee',
    category: 'T-Shirts',
    brand: 'AERVÈ Originals',
    price: 1699,
    originalPrice: 1999,
    badge: 'ORIGINAL',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Bone White'],
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000',
    ],
    description:
      'Contrast bone-white oversized canvas featuring bold editorial print placement and reinforced double-needle shoulder seams.',
    fabric: '100% Heavyweight Jersey Cotton (260 GSM)',
    fit: 'Oversized Boxy Fit',
    care: 'Cold wash with similar tones.',
  },
  {
    id: 'moto-cropped-leather-jacket',
    name: 'Moto Cropped Leather Jacket',
    category: 'Jackets',
    brand: 'Zara',
    price: 6499,
    originalPrice: 7999,
    badge: 'LIMITED',
    isNew: true,
    isOriginal: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Matte Black'],
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000',
      'https://images.pexels.com/photos/31874395/pexels-photo-31874395.jpeg?auto=compress&cs=tinysrgb&w=1000',
    ],
    description:
      'Matte-grain asymmetrical jacket finished with brushed gunmetal hardware, zippered cuffs, and a cropped boxy hem engineered for layering over oversized tees.',
    fabric: 'Supple Matte Faux-Leather Shell / Satin Viscose Lining',
    fit: 'Boxy Cropped Outerwear Fit',
    care: 'Wipe clean with a damp cloth; do not machine wash.',
  },
  {
    id: 'architectural-boxy-denim-jacket',
    name: 'Architectural Boxy Denim Jacket',
    category: 'Jackets',
    brand: "Levi's",
    price: 4799,
    originalPrice: null,
    badge: 'CURATED',
    isNew: false,
    isOriginal: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Vintage Indigo'],
    image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000',
    ],
    description:
      'Classic Type-III inspired silhouette re-proportioned with wider sleeves and deep welt pockets for modern layering.',
    fabric: '100% Rigid Cotton Denim (14 oz)',
    fit: 'Relaxed Boxy Fit',
    care: 'Spot clean or cold gentle wash.',
  },
  {
    id: 'noir-heavyweight-graphic-hoodie',
    name: 'Noir Heavyweight Graphic Hoodie',
    category: 'Hoodies',
    brand: 'AERVÈ Originals',
    price: 3499,
    originalPrice: null,
    badge: 'ORIGINAL',
    isNew: true,
    isOriginal: true,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Obsidian Black'],
    image: 'https://images.unsplash.com/photo-1548958070-784df64f9c99?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1548958070-784df64f9c99?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1573156555591-189ac70df8fb?auto=format&fit=crop&w=1000',
    ],
    description:
      'Deep obsidian pullover hoodie featuring minimalist chest emblem embroidery, oversized kangaroo pocket, and heavyweight fleece interior.',
    fabric: '85% Organic Cotton / 15% Recycled Poly Fleece (440 GSM)',
    fit: 'Relaxed Drop-Shoulder Fit',
    care: 'Machine wash cold inside out.',
  },
  {
    id: 'tailored-pleated-wool-trousers',
    name: 'Tailored Pleated Trousers',
    category: 'Trousers',
    brand: 'M&S',
    price: 3599,
    originalPrice: 4299,
    badge: '16% OFF',
    isNew: false,
    isOriginal: false,
    sizes: ['30', '32', '34', '36'],
    colors: ['Charcoal Black', 'Espresso'],
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1660150912355-83e1298d0115?auto=format&fit=crop&w=1000',
    ],
    description:
      'Fluid wide-tapered trousers with crisp front double pleats, concealed hook-and-bar closure, and a clean drape over minimalist sneakers or boots.',
    fabric: '68% Recycled Polyester / 29% Viscose / 3% Elastane',
    fit: 'Relaxed Pleated Straight Fit',
    care: 'Gentle cold wash or dry clean.',
  },
  {
    id: 'studio-poplin-oversized-shirt',
    name: 'Studio Poplin Oversized Shirt',
    category: 'Shirts',
    brand: 'M&S',
    price: 2699,
    originalPrice: null,
    badge: 'ESSENTIAL',
    isNew: false,
    isOriginal: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Slate Grey', 'White'],
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000',
    ],
    description:
      'High-twist cotton poplin overshirt with dropped shoulders, clean concealed placket, and refined matte finish for smart-casual styling.',
    fabric: '100% Long-Staple Mercerized Cotton',
    fit: 'Oversized Architectural Cut',
    care: 'Machine wash cold, steam lightly.',
  },
  {
    id: 'monolith-drop-shoulder-tee',
    name: 'Monolith Drop-Shoulder Tee',
    category: 'T-Shirts',
    brand: 'H&M',
    price: 1299,
    originalPrice: 1599,
    badge: '19% OFF',
    isNew: true,
    isOriginal: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Pitch Black'],
    image: 'https://images.pexels.com/photos/30415871/pexels-photo-30415871.jpeg?auto=compress&cs=tinysrgb&w=900',
    gallery: [
      'https://images.pexels.com/photos/30415871/pexels-photo-30415871.jpeg?auto=compress&cs=tinysrgb&w=1000',
      'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&w=1000',
    ],
    description:
      'Everyday minimal black crewneck tee featuring generous sleeve length, thick collar binding, and soft peached cotton hand-feel.',
    fabric: '100% Combed Cotton (230 GSM)',
    fit: 'Relaxed Fit',
    care: 'Machine wash cold.',
  },
]

const skuPrefixMap = {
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

function getFallbackStock(pIdx, cIdx, sIdx) {
  if (pIdx === 0 && sIdx === 3) return 2
  if (pIdx === 3 && cIdx === 1 && sIdx === 0) return 0
  if (pIdx === 6 && sIdx === 0) return 3
  const base = [9, 14, 11, 6][sIdx % 4]
  return Math.max(1, base - cIdx * 2)
}

export const products = baseProducts.map((item, pIdx) => {
  const prefix = skuPrefixMap[item.id] || `PRD${pIdx + 1}`
  const variants = []
  item.colors.forEach((color, cIdx) => {
    const cCode = color
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.slice(0, 3))
      .join('')
      .slice(0, 6)
    item.sizes.forEach((size, sIdx) => {
      const stock = getFallbackStock(pIdx, cIdx, sIdx)
      variants.push({
        id: `${item.id}-${cCode}-${size}`.toLowerCase(),
        sku: `ARV-${prefix}-${cCode}-${size.toUpperCase()}`,
        size,
        color,
        stock,
        priceOverride: null,
        effectivePrice: item.price,
        isActive: true,
      })
    })
  })
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0)
  return {
    ...item,
    stock: totalStock,
    inStock: totalStock > 0,
    variants,
  }
})

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
