export const HOODIE_COLOR_CATALOG = [
  {
    code: 'c_2',
    name: 'Obsidian Black',
    hex: '#212121',
    skuCode: 'OBSBLA',
    front: '/products/aerve-hoodie-01/Front_1_c_2.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_2.jpg',
  },
  {
    code: 'c_3',
    name: 'Midnight Navy',
    hex: '#2C333D',
    skuCode: 'MDTNVY',
    front: '/products/aerve-hoodie-01/Front_1_c_3.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_3.jpg',
  },
  {
    code: 'c_25',
    name: 'Oxblood Maroon',
    hex: '#3C2126',
    skuCode: 'OXBMRN',
    front: '/products/aerve-hoodie-01/Front_1_c_25.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_25.jpg',
  },
  {
    code: 'c_41',
    name: 'Olive Drab',
    hex: '#404131',
    skuCode: 'OLVDRB',
    front: '/products/aerve-hoodie-01/Front_1_c_41.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_41.jpg',
  },
  {
    code: 'c_8',
    name: 'Forest Pine',
    hex: '#233326',
    skuCode: 'FRSTPN',
    front: '/products/aerve-hoodie-01/Front_1_c_8.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_8.jpg',
  },
  {
    code: 'c_9',
    name: 'Cobalt Ink',
    hex: '#394074',
    skuCode: 'CBLINK',
    front: '/products/aerve-hoodie-01/Front_1_c_9.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_9.jpg',
  },
  {
    code: 'c_10',
    name: 'Crimson Red',
    hex: '#9F2323',
    skuCode: 'CRMRED',
    front: '/products/aerve-hoodie-01/Front_1_c_10.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_10.jpg',
  },
  {
    code: 'c_43',
    name: 'Ochre Mustard',
    hex: '#AE872A',
    skuCode: 'OCHMST',
    front: '/products/aerve-hoodie-01/Front_1_c_43.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_43.jpg',
  },
  {
    code: 'c_52',
    name: 'Terracotta Coral',
    hex: '#D37B79',
    skuCode: 'TRACRL',
    front: '/products/aerve-hoodie-01/Front_1_c_52.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_52.jpg',
  },
  {
    code: 'c_54',
    name: 'Sky Blue',
    hex: '#9CBED9',
    skuCode: 'SKYBLU',
    front: '/products/aerve-hoodie-01/Front_1_c_54.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_54.jpg',
  },
  {
    code: 'c_53',
    name: 'Mint Sage',
    hex: '#B7E6D4',
    skuCode: 'MNTSGE',
    front: '/products/aerve-hoodie-01/Front_1_c_53.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_53.jpg',
  },
  {
    code: 'c_49',
    name: 'Soft Lavender',
    hex: '#D7CDE6',
    skuCode: 'SFTLAV',
    front: '/products/aerve-hoodie-01/Front_1_c_49.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_49.jpg',
  },
  {
    code: 'c_45',
    name: 'Blush Rose',
    hex: '#E6C6D5',
    skuCode: 'BLSHRS',
    front: '/products/aerve-hoodie-01/Front_1_c_45.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_45.jpg',
  },
  {
    code: 'c_4',
    name: 'Ash Heather',
    hex: '#BCBDBF',
    skuCode: 'ASHHTR',
    front: '/products/aerve-hoodie-01/Front_1_c_4.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_4.jpg',
  },
  {
    code: 'c_1',
    name: 'Chalk White',
    hex: '#F6F6F8',
    skuCode: 'CHKWHT',
    front: '/products/aerve-hoodie-01/Front_1_c_1.jpg',
    back: '/products/aerve-hoodie-01/Back_2_c_1.jpg',
  },
]

export const COLOR_BY_NAME = Object.fromEntries(
  HOODIE_COLOR_CATALOG.map((item) => [item.name.toLowerCase(), item])
)

export function getColorHex(colorName) {
  const key = String(colorName || '').trim().toLowerCase()
  return COLOR_BY_NAME[key]?.hex || '#2A2A2A'
}
