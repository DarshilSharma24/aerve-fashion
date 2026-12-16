import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'

export function EmptyCollectionState({
  eyebrow = 'AERVÈ · UPCOMING RELEASE',
  title = 'NEW DROP INCOMING',
  description = 'Our latest AERVÈ pieces are currently being prepared. Check back soon for the official release.',
  actionLabel = 'Explore Our Story',
  actionTo = '/about',
}) {
  return (
    <div className="w-full border border-white/[0.12] bg-[#0a0a0a] px-6 py-16 sm:py-24 text-center">
      <div className="max-w-lg mx-auto flex flex-col items-center">
        <div className="w-10 h-10 flex items-center justify-center border border-white/[0.14] bg-[#121212] mb-5">
          <Sparkles className="w-4 h-4 text-white/85 stroke-[1.5]" />
        </div>

        <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#A5A5A5]">
          {eyebrow}
        </p>

        <h3 className="mt-3 text-xl sm:text-3xl font-semibold tracking-tight text-white uppercase">
          {title}
        </h3>

        <p className="mt-3 text-xs sm:text-sm text-[#A5A5A5] leading-relaxed max-w-md">
          {description}
        </p>

        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 border border-white/[0.2] text-xs font-medium uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#050505] transition-all group"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </div>
  )
}
