import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, ShoppingBag, User, X } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Originals', to: '/originals' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function MobileMenu({ isOpen, onClose }) {
  const { totalCount } = useCart()
  const { wishlistCount } = useWishlist()
  const { user, isAuthenticated, openAuthModal } = useAuth()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 left-0 bottom-0 z-50 w-[84%] max-w-sm bg-[#080808] border-r border-white/[0.12] flex flex-col justify-between p-6 lg:hidden"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/[0.12]">
                <Link to="/" onClick={onClose} aria-label="AERVÈ Home">
                  <BrandLogo className="h-4 text-white" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#A5A5A5] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile Navigation">
                {navLinks.map((item, idx) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className="group flex items-center justify-between py-3.5 border-b border-white/[0.06] text-lg font-light tracking-wide text-white/90 hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-[#A5A5A5]">0{idx + 1}</span>
                      {item.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#A5A5A5] group-hover:translate-x-1 group-hover:text-white transition-all" />
                  </Link>
                ))}
              </nav>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <Link
                  to="/wishlist"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-[#141414] border border-white/[0.12] text-xs uppercase tracking-[0.16em] text-white hover:bg-[#1d1d1d] transition-colors"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-white text-[#050505] text-xs font-medium uppercase tracking-[0.16em] hover:bg-white/90 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Bag ({totalCount})</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose()
                  openAuthModal('login')
                }}
                className="mt-3 w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#101010] border border-white/[0.14] text-xs uppercase tracking-[0.16em] text-white hover:bg-[#1a1a1a] transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>{isAuthenticated ? `${user.fullName} · Profile` : 'Sign In / Register'}</span>
              </button>
            </div>

            <div className="pt-6 border-t border-white/[0.12]">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#A5A5A5]">
                WEAR BETTER. LIVE BOLDER.
              </p>
              <p className="mt-2 text-xs text-white/40">
                {isAuthenticated ? `Signed in as ${user.email}` : 'AERVÈ Member Account & Catalog'}
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
