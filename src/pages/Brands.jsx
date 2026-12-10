import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { brandLogos, curatedBrands } from '../data/brands'
import { products } from '../data/products'
import { BrandLogo } from '../components/BrandLogo'

const additionalLabels = [
  {
    name: 'AERVÈ Originals',
    displayLabel: 'AERVÈ ORIGINALS',
    isAerve: true,
    subtitle: 'In-House Heavyweight Streetwear & Graphic Drops',
    description:
      'Designed in our studio around 260–440 GSM cotton jerseys, drop-shoulder proportions, and architectural monochrome prints.',
    image:
      'https://images.unsplash.com/photo-1560941001-7fb591fb3d5a?auto=format&fit=crop&w=1000&q=80',
    filterValue: 'AERVÈ Originals',
  },
  ...curatedBrands,
  {
    name: 'Zara',
    displayLabel: 'ZARA',
    logo: brandLogos.Zara,
    logoClass: 'h-6 sm:h-7',
    subtitle: 'Sharp Contemporary Outerwear & Editorial Cuts',
    description:
      'Structured cropped jackets, matte leather silhouettes, and clean tonal layering pieces selected for modern urban styling.',
    image:
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
    filterValue: 'Zara',
  },
]

export function Brands() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      {/* Header */}
      <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#A5A5A5]">
            Label Directory
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white uppercase">
            Curated Labels
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A5A5A5] max-w-2xl leading-relaxed">
            Every brand featured on AERVÈ is independently curated for fabric density, silhouette proportion, and monochrome versatility — unified in one editorial wardrobe destination.
          </p>
        </div>
      </div>

      {/* Brand Cards */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {additionalLabels.map((brand, idx) => {
            const count = products.filter(
              (p) => p.brand.toLowerCase() === brand.filterValue.toLowerCase()
            ).length

            return (
              <motion.div
                key={brand.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group bg-[#101010] border border-white/[0.12] hover:border-white/[0.28] transition-colors flex flex-col"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-[#171717]">
                  <img
                    src={brand.image}
                    alt={brand.name}
                    loading="lazy"
                    className="w-full h-full object-cover grayscale-[30%] contrast-[1.06] brightness-[0.8] group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-2.5 py-1 bg-[#050505]/85 border border-white/[0.14] text-[10px] font-mono uppercase tracking-[0.18em] text-white">
                    {count} {count === 1 ? 'Piece' : 'Pieces'}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="min-h-[32px] flex items-center">
                      {brand.isAerve ? (
                        <div className="flex items-center gap-2.5">
                          <BrandLogo className="h-5 text-white" ariaLabel="AERVÈ Originals" />
                          <span className="text-[10px] uppercase tracking-[0.22em] text-[#A5A5A5] border border-white/[0.14] px-2 py-0.5">
                            Originals
                          </span>
                        </div>
                      ) : brand.logo ? (
                        <img
                          src={brand.logo}
                          alt={brand.displayLabel}
                          className={`${brand.logoClass} w-auto object-contain mix-blend-screen`}
                        />
                      ) : (
                        <h2 className="text-2xl font-semibold tracking-[0.14em] text-white uppercase">
                          {brand.displayLabel}
                        </h2>
                      )}
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[#A5A5A5]">
                      {brand.subtitle}
                    </p>
                    <p className="mt-3 text-sm text-[#A5A5A5] leading-relaxed">
                      {brand.description}
                    </p>
                  </div>

                  <Link
                    to={`/shop?brand=${encodeURIComponent(brand.filterValue)}`}
                    className="mt-6 pt-4 border-t border-white/[0.08] inline-flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-white hover:text-[#A5A5A5] transition-colors"
                  >
                    <span>Shop {brand.name}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
