import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'

export function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      {/* Editorial Hero */}
      <section className="border-b border-white/[0.12] bg-[#0a0a0a] py-16 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#A5A5A5]">
              Brand Manifesto
            </p>
            <div className="mt-5">
              <BrandLogo className="h-9 sm:h-12 text-white" />
            </div>
            <h1 className="mt-6 text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-white leading-[1.12]">
              Built for the next generation of minimal, confident menswear.
            </h1>
            <p className="mt-6 text-sm sm:text-base text-[#A5A5A5] leading-relaxed max-w-xl">
              AERVÈ was conceived around a simple frustration: finding heavyweight, well-proportioned streetwear alongside clean everyday staples shouldn&apos;t feel cluttered, loud, or disposable. We pair our own original studio silhouettes with curated pieces from iconic global labels in one quiet, monochrome destination.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/5] bg-[#171717] border border-white/[0.12] overflow-hidden">
              <img
                src="https://images.pexels.com/photos/6626361/pexels-photo-6626361.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="AERVÈ editorial menswear lookbook"
                className="w-full h-full object-cover grayscale-[35%] contrast-[1.08]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20 border-b border-white/[0.1]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-[#101010] border border-white/[0.12] p-7">
            <span className="text-xs font-mono text-[#A5A5A5]">01</span>
            <h2 className="mt-4 text-lg font-medium text-white uppercase tracking-wide">
              Proportion First
            </h2>
            <p className="mt-3 text-sm text-[#A5A5A5] leading-relaxed">
              Every AERVÈ Originals piece starts with silhouette—dropped shoulders, boxy torsos, clean necklines, and wide-leg drapes engineered for modern frames.
            </p>
          </div>

          <div className="bg-[#101010] border border-white/[0.12] p-7">
            <span className="text-xs font-mono text-[#A5A5A5]">02</span>
            <h2 className="mt-4 text-lg font-medium text-white uppercase tracking-wide">
              Material Honesty
            </h2>
            <p className="mt-3 text-sm text-[#A5A5A5] leading-relaxed">
              From 260 GSM combed cotton tees to 420 GSM French terry hoodies and rigid 13 oz denim, we prioritize weight, structure, and longevity over fleeting hype.
            </p>
          </div>

          <div className="bg-[#101010] border border-white/[0.12] p-7">
            <span className="text-xs font-mono text-[#A5A5A5]">03</span>
            <h2 className="mt-4 text-lg font-medium text-white uppercase tracking-wide">
              Curated Curation
            </h2>
            <p className="mt-3 text-sm text-[#A5A5A5] leading-relaxed">
              Alongside our original printed capsules, we edit the strongest monochrome essentials from iconic labels so building a cohesive rotation takes minutes.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#A5A5A5]">
          WEAR BETTER. LIVE BOLDER.
        </p>
        <h2 className="mt-3 text-2xl sm:text-3xl font-semibold text-white uppercase">
          Explore the Collection
        </h2>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-white/90 transition-colors"
          >
            <span>Shop Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/[0.2] text-white text-xs font-medium uppercase tracking-[0.18em] hover:bg-white/10 transition-colors"
          >
            <span>Get in Touch</span>
          </Link>
        </div>
      </section>
    </motion.div>
  )
}
