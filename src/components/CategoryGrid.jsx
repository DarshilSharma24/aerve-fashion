import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { categories } from '../data/categories'

export function CategoryGrid() {
  return (
    <section className="w-full bg-[#050505] py-12 sm:py-16 lg:py-20 border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <h2 className="text-xl sm:text-3xl font-semibold tracking-tight text-white">
              Shop by <span className="font-light text-[#A5A5A5]">Category</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A5A5]">
              Find your next favourite fit.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#E5E5E5] hover:text-white transition-colors group shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* 2-col mobile / 3-col tablet / 5-col desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
          {categories.map((category, idx) => {
            const isFifthMobile = idx === 4
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className={isFifthMobile ? 'col-span-2 sm:col-span-1' : ''}
              >
                <Link
                  to={`/shop?category=${encodeURIComponent(category.slug)}`}
                  className={`group relative block overflow-hidden bg-[#171717] border border-white/[0.12] rounded-sm ${
                    isFifthMobile
                      ? 'aspect-[16/9] sm:aspect-[4/4.3]'
                      : 'aspect-[4/4.5] sm:aspect-[4/4.3]'
                  }`}
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="w-full h-full object-cover grayscale-[25%] contrast-[1.06] brightness-[0.84] group-hover:scale-105 group-hover:brightness-95 transition-all duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/95 via-[#050505]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2">
                    <div>
                      {isFifthMobile && (
                        <span className="sm:hidden block text-[9px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-0.5">
                          Wide-Leg &amp; Pleated
                        </span>
                      )}
                      <h3 className="text-sm sm:text-[15px] font-medium text-white tracking-wide">
                        {category.name}
                      </h3>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
