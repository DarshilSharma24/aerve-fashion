import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'
import { CouponBox } from './CouponBox'

export function CartDrawer() {
  const {
    items,
    subtotal,
    discountAmount,
    shippingFee,
    payableTotal,
    totalCount,
    drawerOpen,
    closeDrawer,
    updateCartItem,
    removeCartItem,
  } = useCart()

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#080808] border-l border-white/[0.14] flex flex-col"
            aria-label="Shopping Bag Drawer"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/[0.12] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-white" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
                  Your Bag ({totalCount})
                </span>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag drawer"
                className="p-1.5 text-[#A5A5A5] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="py-20 text-center">
                  <ShoppingBag className="w-8 h-8 text-[#A5A5A5] mx-auto mb-3 stroke-[1.4]" />
                  <p className="text-sm text-white">Your shopping bag is empty</p>
                  <Link
                    to="/shop"
                    onClick={closeDrawer}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    <span>Explore Drop 04</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3 bg-[#101010] border border-white/[0.1]"
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={closeDrawer}
                      className="w-18 aspect-[3/4] bg-[#171717] overflow-hidden shrink-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                            {item.brand}
                          </p>
                          <Link
                            to={`/product/${item.productId}`}
                            onClick={closeDrawer}
                            className="text-sm font-medium text-white truncate block hover:underline"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[11px] text-[#A5A5A5] mt-0.5">
                            Size <span className="text-white font-mono">{item.selectedSize}</span>
                            {' · '}
                            {item.selectedColor}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeCartItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#A5A5A5] hover:text-white p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-white/[0.16] bg-[#050505]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartItem(item.id, { quantity: item.quantity - 1 })
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#A5A5A5] hover:text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.stock > 0 && item.quantity >= item.stock}
                            onClick={() =>
                              updateCartItem(item.id, { quantity: item.quantity + 1 })
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#A5A5A5] hover:text-white disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-white">
                          {formatINR(item.lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-white/[0.12] bg-[#0a0a0a] space-y-3.5">
                <CouponBox compact />

                <div className="space-y-1.5 text-xs pt-2 border-t border-white/[0.08]">
                  <div className="flex items-center justify-between text-[#A5A5A5]">
                    <span>Subtotal</span>
                    <span className="text-white font-mono">{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>Coupon Discount</span>
                      <span className="font-mono">-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#A5A5A5]">
                    <span>Shipping</span>
                    <span className="text-white font-mono">
                      {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-1.5 border-t border-white/[0.08]">
                    <span className="text-white uppercase text-xs tracking-[0.18em] font-semibold">
                      Payable Total
                    </span>
                    <span className="text-base font-semibold text-white font-mono">
                      {formatINR(payableTotal)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="py-3 border border-white/[0.2] text-center text-xs uppercase tracking-[0.16em] text-white hover:bg-white/[0.08] transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="py-3 bg-white text-[#050505] text-center text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/90 transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
