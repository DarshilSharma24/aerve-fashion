import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatINR } from '../data/products'

export function Cart() {
  const { items, subtotal, cartLoading, updateCartItem, removeCartItem, clearCart } = useCart()
  const { isAuthenticated, openAuthModal } = useAuth()

  const estimatedShipping = subtotal > 0 && subtotal < 2999 ? 149 : 0
  const estimatedTotal = subtotal + estimatedShipping

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              Shopping Bag
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white uppercase">
              Your Selection
            </h1>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-[#A5A5A5] hover:text-white underline underline-offset-4 transition-colors self-start sm:self-auto"
          >
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10">
        {!isAuthenticated ? (
          <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
            <ShoppingBag className="w-8 h-8 text-[#A5A5A5] mx-auto mb-4 stroke-[1.4]" />
            <h2 className="text-xl font-medium text-white">Sign in to view your saved bag</h2>
            <p className="mt-2 text-sm text-[#A5A5A5] max-w-md mx-auto">
              Your shopping bag syncs automatically across sessions once you sign in or add an item.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Sign In
              </button>
              <Link
                to="/shop"
                className="px-7 py-3.5 border border-white/[0.2] text-white text-xs font-medium uppercase tracking-[0.18em]"
              >
                Browse Drop 04
              </Link>
            </div>
          </div>
        ) : cartLoading && items.length === 0 ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-32 bg-[#101010] border border-white/[0.08]" />
            <div className="h-32 bg-[#101010] border border-white/[0.08]" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
            <ShoppingBag className="w-8 h-8 text-[#A5A5A5] mx-auto mb-4 stroke-[1.4]" />
            <h2 className="text-xl font-medium text-white">Your shopping bag is empty</h2>
            <p className="mt-2 text-sm text-[#A5A5A5] max-w-md mx-auto">
              Discover AERVÈ Originals and curated essentials from H&amp;M, Levi&apos;s, and M&amp;S.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em]"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#101010] border border-white/[0.12] p-4 sm:p-5 flex gap-4 sm:gap-6"
                >
                  <Link
                    to={`/product/${item.productId}`}
                    className="w-24 sm:w-28 aspect-[3/4] bg-[#171717] border border-white/[0.08] overflow-hidden shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                          {item.brand} · {item.category}
                        </p>
                        <Link
                          to={`/product/${item.productId}`}
                          className="mt-1 block text-sm sm:text-base font-medium text-white hover:underline truncate"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#A5A5A5]">
                          <label className="inline-flex items-center gap-1.5">
                            <span>Size:</span>
                            <select
                              value={item.selectedSize}
                              onChange={(e) =>
                                updateCartItem(item.id, { selectedSize: e.target.value })
                              }
                              aria-label={`Change size for ${item.name}`}
                              className="bg-[#050505] border border-white/[0.18] text-white font-mono text-xs px-2 py-0.5 focus:outline-none focus:border-white"
                            >
                              {(item.sizes?.length ? item.sizes : ['S', 'M', 'L', 'XL']).map(
                                (sz) => (
                                  <option key={sz} value={sz}>
                                    {sz}
                                  </option>
                                )
                              )}
                            </select>
                          </label>
                          <span>
                            Color: <span className="text-white">{item.selectedColor}</span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1.5 text-[#A5A5A5] hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-white/[0.16] bg-[#050505]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.id, { quantity: item.quantity - 1 })
                          }
                          aria-label="Decrease quantity"
                          className="p-2 text-[#A5A5A5] hover:text-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-mono text-white">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.id, { quantity: item.quantity + 1 })
                          }
                          aria-label="Increase quantity"
                          className="p-2 text-[#A5A5A5] hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm sm:text-base font-semibold text-white">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-between">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A5A5A5] hover:text-white transition-colors"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs uppercase tracking-[0.16em] text-[#7e7e7e] hover:text-white transition-colors"
                >
                  Clear Bag
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 bg-[#101010] border border-white/[0.12] p-6 sm:p-7">
                <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-white pb-4 border-b border-white/[0.12]">
                  Bag Summary
                </h2>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-[#A5A5A5]">
                    <span>Subtotal</span>
                    <span className="text-white font-mono">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#A5A5A5]">
                    <span>Estimated Shipping</span>
                    <span className="text-white font-mono">
                      {estimatedShipping === 0 ? 'Complimentary' : formatINR(estimatedShipping)}
                    </span>
                  </div>
                  <div className="pt-4 border-t border-white/[0.12] flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.18em] text-white font-semibold">
                      Estimated Total
                    </span>
                    <span className="text-lg font-semibold text-white font-mono">
                      {formatINR(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="mt-6 block w-full py-3.5 bg-white text-[#050505] text-center text-xs font-semibold uppercase tracking-[0.18em] hover:bg-white/90 transition-colors"
                >
                  Proceed to Checkout
                </Link>

                <Link
                  to="/shop"
                  className="mt-3 block w-full py-3 border border-white/[0.16] text-center text-xs uppercase tracking-[0.16em] text-white hover:bg-white/[0.06] transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
