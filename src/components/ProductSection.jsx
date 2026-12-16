import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from './ProductCard'
import { EmptyCollectionState } from './EmptyCollectionState'

export function ProductSection({
  title = 'THE LATEST DROP',
  subtitle = 'Fresh fits. New energy.',
  products = [],
  loading = false,
  viewAllTo = '/shop?sort=newest',
  viewAllLabel = 'VIEW ALL',
}) {
  return (
    <section className="w-full bg-[#050505] py-12 sm:py-18 lg:py-24 border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              Season Edit · 2026
            </p>
            <h2 className="mt-1.5 sm:mt-2 text-xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white uppercase">
              {title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A5A5]">{subtitle}</p>
          </div>

          <Link
            to={viewAllTo}
            className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 border border-white/[0.2] text-[10px] sm:text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-white hover:text-[#050505] transition-all shrink-0 group"
          >
            <span>{viewAllLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#101010] border border-white/[0.08] animate-pulse"
              >
                <div className="aspect-[3/4] bg-[#171717]" />
                <div className="p-3.5 sm:p-4 space-y-2.5">
                  <div className="h-2.5 w-20 bg-[#1f1f1f]" />
                  <div className="h-4 w-3/4 bg-[#1f1f1f]" />
                  <div className="h-3.5 w-16 bg-[#1f1f1f] mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyCollectionState
            eyebrow="AERVÈ ORIGINALS · DROP 04"
            title="NEW DROP INCOMING"
            description="Our latest AERVÈ pieces are currently being prepared. Check back soon for the official release."
            actionLabel="Explore Our Story"
            actionTo="/about"
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
