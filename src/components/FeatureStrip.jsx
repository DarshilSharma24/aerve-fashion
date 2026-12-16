import React from 'react'
import { Gem, Sparkles, ShieldCheck, Headphones } from 'lucide-react'

const features = [
  {
    icon: Gem,
    title: 'Premium Quality',
    subtitle: 'Heavyweight studio fabrics',
  },
  {
    icon: Sparkles,
    title: 'Original Designs',
    subtitle: 'In-house AERVÈ silhouettes',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Shopping',
    subtitle: 'A smooth shopping experience',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    subtitle: "We're here to help",
  },
]

export function FeatureStrip() {
  return (
    <section className="w-full bg-[#0a0a0a] border-b border-white/[0.12]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-x border-white/[0.06] lg:border-x-0">
          {features.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div
                key={feat.title}
                className={`p-4 sm:p-5 lg:py-6 lg:px-6 lg:first:pl-0 lg:last:pr-0 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 border-white/[0.08] ${
                  idx % 2 === 0 ? 'border-r lg:border-r' : 'lg:border-r lg:last:border-r-0'
                } ${idx < 2 ? 'border-b lg:border-b-0' : ''}`}
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center border border-white/[0.12] bg-[#121212] shrink-0">
                  <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white/85 stroke-[1.5]" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-[13px] font-medium tracking-wide text-white">
                    {feat.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#A5A5A5] mt-0.5 leading-snug">
                    {feat.subtitle}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
