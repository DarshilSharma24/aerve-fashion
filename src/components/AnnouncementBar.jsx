import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function AnnouncementBar() {
  return (
    <div className="w-full bg-[#050505] border-b border-white/[0.12] px-3 py-2 text-center">
      <Link
        to="/shop?sort=newest"
        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[9.5px] sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.22em] uppercase text-[#E5E5E5] hover:text-white transition-colors whitespace-nowrap"
      >
        <span>NEW COLLECTION — EXPLORE THE LATEST DROP</span>
        <ArrowRight className="w-3 h-3 text-[#A5A5A5] shrink-0" />
      </Link>
    </div>
  )
}
