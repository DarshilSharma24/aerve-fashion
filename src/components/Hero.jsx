import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import hero1 from '../assets/hero-1.jpg'
import hero2 from '../assets/hero-2.jpg'
import hero3 from '../assets/hero-3.jpg'

const heroSlides = [
  {
    id: '01',
    eyebrow: 'WEAR BETTER. LIVE BOLDER.',
    subheading: 'Premium Fashion for the Next Gen',
    description:
      "Explore original printed pieces and iconic brands like H&M, Levi's, M&S and more — all in one place.",
    image: hero1,
    imageAlt: 'Male model wearing an AERVÈ white tee and tailored trousers with dark sunglasses',
    mobileObjectPos: 'object-[84%_top]',
  },
  {
    id: '02',
    eyebrow: 'DROP 04 — RIVIERA EDIT',
    subheading: 'Effortless Next-Gen Tailoring',
    description:
      'Breathable washed linen shirts, relaxed tailored trousers, and timeless silhouettes built for golden hour.',
    image: hero2,
    imageAlt: 'Male model in blue linen shirt and black trousers on coastal terrace with AERVÈ logo at top right',
    mobileObjectPos: 'object-[90%_top]',
  },
  {
    id: '03',
    eyebrow: 'CURATED LABELS & ORIGINALS',
    subheading: 'Architectural Monochrome Tailoring',
    description:
      'Heavyweight knits, clean tailored trousers, and iconic labels unified in one contemporary destination.',
    image: hero3,
    imageAlt: 'Male model wearing a black AERVÈ crewneck knit and dark tailored trousers',
    mobileObjectPos: 'object-[86%_top]',
  },
]

export function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [])

  const slide = heroSlides[activeSlide]

  return (
    <section className="relative w-full bg-[#050505] overflow-hidden border-b border-white/[0.12] lg:aspect-[16/9] lg:max-h-[calc(100vh-96px)] lg:min-h-[580px]">
      {/* Mobile & Tablet (< lg): Editorial stage focused tightly on right-half model + top-right logo */}
      <div className="lg:hidden relative w-full h-[380px] sm:h-[480px] bg-[#050505] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={`mobile-${slide.id}`}
            src={slide.image}
            alt={slide.imageAlt}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className={`w-full h-full object-cover ${slide.mobileObjectPos}`}
          />
        </AnimatePresence>
        {/* Subtle top-left badge + lush bottom dissolve into #050505 */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#050505]/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] via-[#050505]/75 to-transparent" />
      </div>

      {/* Desktop (lg+): Full-height uncropped right-aligned photo with seamless left gradient */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none bg-[#050505]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`desktop-${slide.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full flex justify-end"
          >
            <div className="relative h-full max-w-full flex justify-end">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="h-full w-auto max-w-full object-contain object-right"
              />
              {/* Soft left-edge feather so the photo always blends seamlessly into #050505 */}
              <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#050505] to-transparent" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/65 via-38% to-transparent to-62%" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hero Editorial Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 -mt-14 sm:-mt-16 lg:mt-0 pb-7 sm:pb-10 lg:py-12 lg:h-full flex flex-col justify-between">
        <div className="lg:my-auto max-w-xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-[10px] sm:text-xs font-medium tracking-[0.24em] sm:tracking-[0.28em] uppercase text-[#A5A5A5]"
          >
            {slide.eyebrow}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-2.5 sm:mt-4"
          >
            <h1 className="sr-only">AERVÈ — {slide.subheading}</h1>
            <BrandLogo className="h-7 sm:h-10 md:h-14 text-white" ariaLabel="AERVÈ" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mt-2.5 sm:mt-4 text-lg sm:text-2xl md:text-[32px] font-normal tracking-tight text-white/95"
          >
            {slide.subheading}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-2 sm:mt-4 text-xs sm:text-[15px] text-[#B5B5B5] leading-relaxed max-w-sm sm:max-w-md"
          >
            {slide.description}
          </motion.p>

          {/* Compact 2-column CTAs on mobile, inline on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3.5"
          >
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3 sm:py-3.5 bg-white text-[#050505] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] hover:bg-white/90 transition-all group"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/brands"
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3 sm:py-3.5 bg-[#050505]/70 backdrop-blur-sm border border-white/25 text-white text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] hover:border-white/60 hover:bg-white/[0.08] transition-all"
            >
              <span>Explore Brands</span>
            </Link>
          </motion.div>
        </div>

        {/* Minimal Bottom Slide Indicator visible above the fold on both mobile and desktop */}
        <div className="mt-6 lg:mt-4 flex items-center justify-between sm:justify-start gap-4">
          <div className="flex items-center gap-3.5">
            <span className="text-[11px] sm:text-xs font-mono tracking-widest text-white">
              {slide.id} <span className="text-[#A5A5A5]">/ 03</span>
            </span>
            <div className="flex items-center gap-2">
              {heroSlides.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View editorial slide ${idx + 1}`}
                  className="py-1.5 group focus:outline-none"
                >
                  <span
                    className={`block h-[2px] transition-all duration-300 ${
                      idx === activeSlide
                        ? 'w-9 sm:w-10 bg-white'
                        : 'w-5 sm:w-6 bg-white/25 group-hover:bg-white/50'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
