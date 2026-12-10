import hmLogo from '../assets/logos/hm.png'
import levisLogo from '../assets/logos/levis.png'
import msLogo from '../assets/logos/ms.png'
import zaraLogo from '../assets/logos/zara.png'

export const brandLogos = {
  'H&M': hmLogo,
  "Levi's": levisLogo,
  'M&S': msLogo,
  Zara: zaraLogo,
}

export const stripBrands = [
  { name: 'H&M', query: 'H&M', logo: hmLogo, sizeClass: 'h-6 sm:h-7' },
  { name: "LEVI'S", query: "Levi's", logo: levisLogo, sizeClass: 'h-6 sm:h-7' },
  { name: 'M&S', query: 'M&S', logo: msLogo, sizeClass: 'h-5 sm:h-6' },
  { name: 'ZARA', query: 'Zara', logo: zaraLogo, sizeClass: 'h-5 sm:h-6' },
  { name: 'MORE', query: 'All', logo: null, styleClass: 'text-xs tracking-[0.28em] text-[#A5A5A5]' },
]

export const curatedBrands = [
  {
    id: 'hm',
    name: 'H&M',
    displayLabel: 'H&M',
    logo: hmLogo,
    logoClass: 'h-7 sm:h-8',
    subtitle: 'Minimalist Scandinavian Utility',
    description:
      'Clean architectural basics, boxy poplin shirts, and everyday monochrome staples curated for effortless daily layering.',
    image: 'https://images.pexels.com/photos/31874395/pexels-photo-31874395.jpeg?auto=compress&cs=tinysrgb&w=1000',
    filterValue: 'H&M',
    pieceCount: '18 Curated Pieces',
  },
  {
    id: 'levis',
    name: "Levi's",
    displayLabel: "LEVI'S",
    logo: levisLogo,
    logoClass: 'h-7 sm:h-8',
    subtitle: 'Heritage Indigo & Wide Denim',
    description:
      'Iconic heavyweight denim silhouettes, vintage-washed trucker outerwear, and relaxed carpenter cuts built to age with character.',
    image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1000&q=80',
    filterValue: "Levi's",
    pieceCount: '14 Curated Pieces',
  },
  {
    id: 'ms',
    name: 'M&S',
    displayLabel: 'M&S',
    logo: msLogo,
    logoClass: 'h-6 sm:h-7',
    subtitle: 'Modern Tailoring & Refined Essentials',
    description:
      'Sharp pleated trousers, fine-gauge knits, and elevated smart-casual layers selected for studio-to-evening versatility.',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80',
    filterValue: 'M&S',
    pieceCount: '12 Curated Pieces',
  },
]

export const allFilterBrands = ['AERVÈ Originals', 'H&M', "Levi's", 'M&S', 'Zara']
