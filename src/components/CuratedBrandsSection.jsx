import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { curatedBrands } from '../data/brands'

export function CuratedBrandsSection() {
  return (
    <section className="w-full bg-[#050505] py-12 sm:py-18 lg:py-24 border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              Curated Edit
            </p>
            <h2 className="mt-1.5 sm:mt-2 text-xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white uppercase">
              ICONIC LABELS. ONE DESTINATION.
            </h2>
          </div>
          <Link
            to="/brands"
            className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#E5E5E5] hover:text-white transition-colors group shrink-0"
          >
            <span>All Labels</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile: Sleek horizontal swipe peek deck; Desktop: 3-col editorial grid */}
        <div className="flex md:grid md:grid-cols-3 gap-3.5 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {curatedBrands.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="w-[78vw] sm:w-[52vw] md:w-auto shrink-0 snap-start"
            >
              <Link
                to={`/shop?brand=${encodeURIComponent(brand.filterValue)}`}
                className="group relative block aspect-[4/5] bg-[#171717] border border-white/[0.12] overflow-hidden"
              >
                <img
                  src={brand.image}
                  alt={`${brand.name} curated collection`}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale-[35%] contrast-[1.08] brightness-[0.75] group-hover:scale-105 group-hover:brightness-[0.88] transition-all duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#A5A5A5]">
                    Curated Selection
                  </span>
                  <div className="mt-2.5">
                    <img
                      src={brand.logo}
                      alt={brand.displayLabel}
                      className={`${brand.logoClass} w-auto object-contain mix-blend-screen`}
                    />
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#A5A5A5] line-clamp-2">
                    {brand.subtitle}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium uppercase tracking-[0.18em] text-white border-b border-white/40 pb-1 group-hover:border-white transition-colors">
                    <span>Explore Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="mt-5 sm:mt-6 text-[11px] text-[#6e6e6e]">
          Featured labels represent independently curated archival and contemporary selections on AERVÈ.
        </p>
      </div>
    </section>
  )
}
