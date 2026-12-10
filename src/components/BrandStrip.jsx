import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { stripBrands } from '../data/brands'

export function BrandStrip() {
  const logoBrands = stripBrands.filter((b) => b.logo)

  return (
    <section
      aria-label="Featured Curated Brands"
      className="w-full bg-[#050505] border-b border-white/[0.12]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center">
          {/* Header Row on Mobile / Left Column on Desktop */}
          <Link
            to="/brands"
            className="py-3.5 md:py-5 md:pr-8 md:border-r border-white/[0.12] flex items-center justify-between md:block group shrink-0"
          >
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-white">
              SHOP TOP BRANDS
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#A5A5A5] group-hover:text-white transition-colors md:mt-0.5">
              <span>VIEW ALL</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          {/* Mobile: Clean symmetrical 4-column logo row; Desktop: 5-column with MORE */}
          <div className="flex-1 grid grid-cols-4 md:grid-cols-5 divide-x divide-white/[0.12] border-t md:border-t-0 border-white/[0.12]">
            {logoBrands.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?brand=${encodeURIComponent(brand.query)}`}
                aria-label={`Explore ${brand.name}`}
                className="py-4 sm:py-5 px-2.5 sm:px-4 flex items-center justify-center opacity-85 hover:opacity-100 hover:bg-white/[0.03] transition-all"
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-4 sm:h-6 w-auto max-w-full object-contain mix-blend-screen select-none"
                />
              </Link>
            ))}

            <Link
              to="/brands"
              aria-label="Explore more brands"
              className="hidden md:flex py-5 px-4 items-center justify-center opacity-85 hover:opacity-100 hover:bg-white/[0.03] transition-all"
            >
              <span className="text-xs tracking-[0.28em] text-[#A5A5A5] uppercase">MORE</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
