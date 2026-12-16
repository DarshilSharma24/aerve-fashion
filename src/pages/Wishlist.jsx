import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { ProductCard } from '../components/ProductCard'

export function Wishlist() {
  const { wishlistProducts, loading } = useWishlist()
  const { isAuthenticated, openAuthModal } = useAuth()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              Saved Edit
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white uppercase">
              Your Wishlist
            </h1>
          </div>
          <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#A5A5A5]">
            {wishlistProducts.length} {wishlistProducts.length === 1 ? 'Piece' : 'Pieces'}
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10">
        {!isAuthenticated ? (
          <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
            <Heart className="w-8 h-8 text-[#A5A5A5] mx-auto mb-4 stroke-[1.4]" />
            <h2 className="text-xl font-medium text-white">Sign in to view your wishlist</h2>
            <p className="mt-2 text-sm text-[#A5A5A5] max-w-md mx-auto">
              Save your favourite AERVÈ Originals tees, hoodies, jackets, and trousers to your account.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="mt-7 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Sign In
            </button>
          </div>
        ) : loading && wishlistProducts.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 animate-pulse">
            <div className="aspect-[3/4] bg-[#141414]" />
            <div className="aspect-[3/4] bg-[#141414]" />
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
            <Heart className="w-8 h-8 text-[#A5A5A5] mx-auto mb-4 stroke-[1.4]" />
            <h2 className="text-xl font-medium text-white">Your wishlist is empty</h2>
            <p className="mt-2 text-sm text-[#A5A5A5] max-w-md mx-auto">
              Save your favourite AERVÈ Originals tees, hoodies, jackets, and trousers here while you browse.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em]"
            >
              <span>Explore Shop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {wishlistProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
