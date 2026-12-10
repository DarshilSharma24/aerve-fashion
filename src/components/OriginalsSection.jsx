import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export function OriginalsSection() {
  return (
    <section className="w-full bg-[#101010] border-b border-white/[0.12] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-18 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 order-2 lg:order-1"
          >
            <span className="inline-block px-3 py-1 border border-white/[0.16] text-[10px] font-medium uppercase tracking-[0.26em] text-[#E5E5E5]">
              AERVÈ Originals
            </span>

            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white uppercase leading-[1.06]">
              MADE TO
              <br />
              STAND OUT.
            </h2>

            <p className="mt-5 text-sm sm:text-base text-[#A5A5A5] leading-relaxed max-w-md">
              Discover original designs made for those who don&apos;t follow the crowd. Heavyweight 260 GSM silhouettes, custom puff-ink graphics, and unapologetic cuts built in-house.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop?brand=AERV%C3%88%20Originals"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-white/90 transition-all group"
              >
                <span>Explore Originals</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="text-xs uppercase tracking-[0.18em] text-[#A5A5A5] hover:text-white underline underline-offset-4 transition-colors"
              >
                Read Our Ethos
              </Link>
            </div>
          </motion.div>

          {/* Large Cinematic Editorial Photograph */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 order-1 lg:order-2"
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-[#171717] border border-white/[0.12] overflow-hidden group">
              <img
                src="https://images.unsplash.com/photo-1560941001-7fb591fb3d5a?auto=format&fit=crop&w=1400&q=85"
                alt="Male model wearing an original oversized streetwear tee in architectural urban studio"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale-[30%] contrast-[1.08] brightness-[0.88] group-hover:scale-103 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/80">
                <span>Capsule 04 · Heavyweight Jersey</span>
                <span className="font-mono text-[#A5A5A5]">260 GSM</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
