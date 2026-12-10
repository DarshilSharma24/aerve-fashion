import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Info, MapPin, ShoppingBag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'

export function Checkout() {
  const { user, addresses, openAuthModal } = useAuth()
  const { items, subtotal } = useCart()

  const primaryAddress = addresses.find((a) => a.isDefault) || addresses[0]
  const estimatedShipping = subtotal > 0 && subtotal < 2999 ? 149 : 0
  const estimatedTotal = subtotal + estimatedShipping

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs text-[#A5A5A5] hover:text-white mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Bag</span>
          </Link>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
            Phase 3 Preview · Ready for Phase 4
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white uppercase">
            Checkout Overview
          </h1>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer & Saved Delivery Address */}
          <div className="bg-[#101010] border border-white/[0.12] p-6">
            <div className="flex items-center gap-2 pb-4 border-b border-white/[0.1]">
              <MapPin className="w-4 h-4 text-white" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Delivery Destination
              </h2>
            </div>

            {!user ? (
              <div className="mt-4">
                <p className="text-sm text-[#A5A5A5]">
                  Sign in to view your saved delivery address and bag items.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="mt-4 px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Sign In
                </button>
              </div>
            ) : primaryAddress ? (
              <div className="mt-4 space-y-1.5 text-sm text-[#E5E5E5]">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white">{primaryAddress.fullName}</span>
                  <span className="px-2 py-0.5 border border-white/[0.16] text-[10px] font-mono uppercase text-[#A5A5A5]">
                    {primaryAddress.addressType}
                  </span>
                </div>
                <p className="text-[#A5A5A5]">
                  {primaryAddress.houseNo}, {primaryAddress.street}
                  {primaryAddress.landmark ? `, Near ${primaryAddress.landmark}` : ''}
                </p>
                <p className="text-[#A5A5A5]">
                  {primaryAddress.city}, {primaryAddress.state} — {primaryAddress.pincode}
                </p>
                <p className="text-xs text-[#A5A5A5] pt-1 font-mono">
                  Mobile: +91 {primaryAddress.phone}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#A5A5A5]">
                No delivery address saved yet.
              </p>
            )}
          </div>

          {/* Phase 4 Notice */}
          <div className="bg-[#101010] border border-white/[0.14] p-6 flex gap-3.5">
            <Info className="w-5 h-5 text-white shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                Payment &amp; Order Placement — Phase 4
              </h3>
              <p className="mt-1.5 text-sm text-[#A5A5A5] leading-relaxed">
                Your delivery address and persistent cart are verified and saved in the database. Order creation and Razorpay payment processing will be added next in Phase 4.
              </p>
            </div>
          </div>
        </div>

        {/* Bag Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#101010] border border-white/[0.12] p-6">
            <div className="flex items-center gap-2 pb-4 border-b border-white/[0.1]">
              <ShoppingBag className="w-4 h-4 text-white" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Order Items ({items.length})
              </h2>
            </div>

            <div className="mt-4 divide-y divide-white/[0.08]">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-16 object-cover bg-[#171717] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{item.name}</p>
                    <p className="text-xs text-[#A5A5A5]">
                      {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-white shrink-0">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/[0.12] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#A5A5A5]">
                <span>Subtotal</span>
                <span className="text-white font-mono">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#A5A5A5]">
                <span>Estimated Shipping</span>
                <span className="text-white font-mono">
                  {estimatedShipping === 0 ? 'Complimentary' : formatINR(estimatedShipping)}
                </span>
              </div>
              <div className="pt-3 border-t border-white/[0.12] flex justify-between font-semibold text-white">
                <span className="text-xs uppercase tracking-[0.18em]">Estimated Total</span>
                <span className="font-mono text-base">{formatINR(estimatedTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
