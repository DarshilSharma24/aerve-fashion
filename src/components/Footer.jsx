import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { BrandLogo } from './BrandLogo'

const infoModalContent = {
  faqs: {
    title: 'Frequently Asked Questions',
    body: [
      'What is AERVÈ? AERVÈ is a contemporary Gen-Z menswear destination bringing together original in-house streetwear silhouettes and curated iconic labels.',
      'How do oversized fits run? Our AERVÈ Originals tees and hoodies are engineered with an intentional boxy drop-shoulder drape. Take your usual size for the intended relaxed fit, or size down once for a closer profile.',
      'Is this a live checkout store? This current release is a frontend showcase preview with local cart and wishlist persistence.',
    ],
  },
  shipping: {
    title: 'Shipping Information',
    body: [
      'Standard pan-India dispatch takes 3–5 business days from confirmation.',
      'All garments undergo a quality inspection and are packed in minimal recyclable matte black garment sleeves.',
      'Tracking details are provided upon dispatch once backend order processing is connected.',
    ],
  },
  returns: {
    title: 'Returns & Exchanges',
    body: [
      'Unused items with original tags intact are eligible for size exchange or return within 14 days of receipt.',
      'Pieces must remain unworn, unwashed, and free of fragrance or alterations.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'This frontend preview stores cart items and wishlist selections exclusively inside your browser localStorage.',
      'No personal data, payment credentials, or analytics profiles are transmitted to external servers.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All product names, pricing in INR, and editorial collections displayed on AERVÈ are curated demonstration catalog entries.',
      'Curated third-party labels shown reflect editorial styling categories without implying formal brand sponsorship.',
    ],
  },
}

function InstagramIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

function PinterestIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.5 19l1.8-6.8m0 0c-.5-.8-.7-2.2.2-3.4.9-1.1 2.7-1 3.3.3.6 1.2-.2 3.5-1.4 3.7-.7.1-1.3-.3-1.4-.9" strokeLinecap="round" />
    </svg>
  )
}

export function Footer() {
  const [activeInfoKey, setActiveInfoKey] = useState(null)
  const activeModal = activeInfoKey ? infoModalContent[activeInfoKey] : null

  return (
    <>
      <footer className="w-full bg-[#050505] text-white pt-12 sm:pt-18 pb-8 sm:pb-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-12 pb-10 sm:pb-14 border-b border-white/[0.12]">
            {/* Brand Column */}
            <div className="col-span-2 md:col-span-5">
              <Link to="/" aria-label="AERVÈ Home" className="inline-block">
                <BrandLogo className="h-5 sm:h-6 text-white" />
              </Link>
              <p className="mt-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#A5A5A5]">
                WEAR BETTER. LIVE BOLDER.
              </p>
              <p className="mt-3 text-xs sm:text-sm text-[#7e7e7e] max-w-sm leading-relaxed">
                Contemporary menswear, heavyweight streetwear essentials, and curated global labels presented through a restrained monochrome lens.
              </p>
            </div>

            {/* Column 1 — SHOP */}
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
                <li>
                  <Link to="/shop?sort=newest" className="hover:text-white transition-colors">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=T-Shirts" className="hover:text-white transition-colors">
                    T-Shirts
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Shirts" className="hover:text-white transition-colors">
                    Shirts
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Hoodies" className="hover:text-white transition-colors">
                    Hoodies
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Jackets" className="hover:text-white transition-colors">
                    Jackets
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2 — INFORMATION */}
            <div className="col-span-1 md:col-span-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
                Information
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoKey('faqs')}
                    className="hover:text-white transition-colors text-left"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoKey('shipping')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Shipping Information
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfoKey('returns')}
                    className="hover:text-white transition-colors text-left"
                  >
                    Returns &amp; Exchanges
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3 — FOLLOW US */}
            <div className="col-span-2 md:col-span-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
                Follow Us
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#A5A5A5]">
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <InstagramIcon className="w-4 h-4" />
                    <span>Instagram</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://pinterest.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <PinterestIcon className="w-4 h-4" />
                    <span>Pinterest</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7e7e7e]">
            <p>Copyright © 2026 AERVÈ. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveInfoKey('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveInfoKey('terms')}
                className="hover:text-white transition-colors"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Clean Informational Modal for FAQs, Policies, Shipping */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveInfoKey(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#101010] border border-white/[0.14] p-6 sm:p-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.12]">
                <h3 className="text-base font-semibold uppercase tracking-[0.12em] text-white">
                  {activeModal.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveInfoKey(null)}
                  aria-label="Close modal"
                  className="text-[#A5A5A5] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-5 space-y-3.5 text-sm text-[#A5A5A5] leading-relaxed">
                {activeModal.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
