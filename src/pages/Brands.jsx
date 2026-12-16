import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { brandLines } from '../data/brands'
import { EmptyCollectionState } from '../components/EmptyCollectionState'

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
            House Line · Exclusively In-House
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white uppercase">
            AERVÈ Originals
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A5A5A5] max-w-2xl leading-relaxed">
            Every silhouette released under AERVÈ is designed exclusively in our studio for fabric density, drop-shoulder proportion, and monochrome versatility.
          </p>
        </div>
      </div>

      {/* House Line Feature + Upcoming Release Card */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#101010] border border-white/[0.12] overflow-hidden">
          {brandLines.map((line) => (
            <React.Fragment key={line.id}>
              <div className="lg:col-span-6 aspect-[16/11] bg-[#171717] overflow-hidden">
                <img
                  src={line.image}
                  alt={line.name}
                  className="w-full h-full object-cover grayscale-[30%] contrast-[1.06] brightness-[0.85]"
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10">
                <div className="flex items-center gap-2.5">
                  <BrandLogo className="h-5 text-white" ariaLabel="AERVÈ Originals" />
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#A5A5A5] border border-white/[0.14] px-2 py-0.5">
                    Originals
                  </span>
                </div>
                <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#A5A5A5]">
                  {line.subtitle}
                </p>
                <p className="mt-3 text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
                  {line.description}
                </p>
                <Link
                  to="/shop"
                  className="mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-white/90 transition-colors"
                >
                  <span>Visit Shop</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </React.Fragment>
          ))}
        </div>

        <EmptyCollectionState
          eyebrow="NEXT CAPSULE · DROP 04"
          title="NEW DROP INCOMING"
          description="Our latest AERVÈ pieces are currently being prepared. Check back soon for the official release."
          actionLabel="Explore Our Ethos"
          actionTo="/about"
        />
      </div>
    </motion.div>
  )
}
