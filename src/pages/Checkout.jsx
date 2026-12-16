import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Loader2, MapPin, ShieldCheck, ShoppingBag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'
import { CouponBox } from '../components/CouponBox'

export function Checkout() {
  const { user, addresses, openAuthModal } = useAuth()
  const {
    items,
    subtotal,
    discountAmount,
    shippingFee,
    gstIncludedAmount,
    payableTotal,
    appliedCoupon,
    placeOrder,
  } = useCart()

  const [placingOrder, setPlacingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const primaryAddress = addresses.find((a) => a.isDefault) || addresses[0]

  const handlePlaceOrder = async () => {
    if (!primaryAddress) {
      setOrderError('Please add a delivery address before placing your order.')
      return
    }
    setPlacingOrder(true)
    setOrderError('')
    try {
      const order = await placeOrder(primaryAddress.id)
      setConfirmedOrder(order)
    } catch (err) {
      setOrderError(err.message || 'Unable to place order.')
    } finally {
      setPlacingOrder(false)
    }
  }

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
            AERVÈ Order Confirmation
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white uppercase">
            Checkout
          </h1>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10">
        {confirmedOrder ? (
          <div className="max-w-2xl mx-auto bg-[#101010] border border-white/[0.14] p-7 sm:p-10 text-center">
            <CheckCircle2 className="w-10 h-10 text-white mx-auto mb-4 stroke-[1.5]" />
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#A5A5A5]">
              Order {confirmedOrder.orderNumber}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-white">
              Order Placed Successfully
            </h2>
            <p className="mt-2 text-sm text-[#A5A5A5]">
              SKU inventory has been reserved atomically. Total paid:{' '}
              <span className="text-white font-mono font-semibold">
                {formatINR(confirmedOrder.finalTotal)}
              </span>
              {confirmedOrder.couponCode ? ` (Coupon ${confirmedOrder.couponCode} applied)` : ''}.
            </p>

            <div className="mt-6 text-left bg-[#050505] border border-white/[0.1] divide-y divide-white/[0.08]">
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{item.title}</p>
                    <p className="text-[#A5A5A5] font-mono mt-0.5">
                      {item.selectedSize} · {item.selectedColor} · Qty {item.quantity} · {item.sku}
                    </p>
                  </div>
                  <span className="text-white font-mono shrink-0">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            {confirmedOrder.fulfillment && (
              <div className="mt-4 p-3.5 bg-[#050505] border border-white/[0.1] flex flex-wrap items-center justify-between gap-2 text-left text-xs">
                <span className="uppercase tracking-[0.16em] text-[#A5A5A5]">
                  Fulfillment ({confirmedOrder.fulfillment.provider || 'QIKINK'})
                </span>
                <span className="font-mono text-white">
                  {confirmedOrder.fulfillment.syncStatus === 'SYNCED'
                    ? `Synced${confirmedOrder.fulfillment.awbNumber ? ` · AWB ${confirmedOrder.fulfillment.awbNumber}` : ''}`
                    : 'Queued for Production Sync'}
                </span>
              </div>
            )}

            <Link
              to="/shop"
              className="mt-7 inline-block px-8 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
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
                      Sign in with your AERVÈ Member account to use your saved delivery address and place your order.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="mt-4 px-5 py-2.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                    >
                      Member Sign In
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
                    No delivery address saved yet. Add an item from the catalog to complete delivery details.
                  </p>
                )}
              </div>

              {/* Coupon Section */}
              <div className="bg-[#101010] border border-white/[0.12] p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white pb-4 border-b border-white/[0.1] mb-4">
                  Promo / Coupon Code
                </h2>
                <CouponBox />
              </div>

              <div className="bg-[#101010] border border-white/[0.14] p-6 flex gap-3.5">
                <ShieldCheck className="w-5 h-5 text-white shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                    Atomic Inventory &amp; Server-Verified Totals
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A5A5A5] leading-relaxed">
                    Prices, coupon discounts, and per-SKU stock deductions are verified inside a single database transaction when you place your order.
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

                {items.length === 0 ? (
                  <p className="py-8 text-sm text-[#A5A5A5] text-center">
                    Your cart is empty.
                  </p>
                ) : (
                  <>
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
                            {item.sku && (
                              <p className="text-[10px] font-mono text-[#7e7e7e]">{item.sku}</p>
                            )}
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
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Discount ({appliedCoupon?.code})</span>
                          <span className="font-mono">-{formatINR(discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#A5A5A5]">
                        <span>Shipping</span>
                        <span className="text-white font-mono">
                          {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-[#7e7e7e]">
                        <span>Incl. 12% GST</span>
                        <span className="font-mono">{formatINR(gstIncludedAmount)}</span>
                      </div>
                      <div className="pt-3 border-t border-white/[0.12] flex justify-between font-semibold text-white">
                        <span className="text-xs uppercase tracking-[0.18em]">Payable Total</span>
                        <span className="font-mono text-base">{formatINR(payableTotal)}</span>
                      </div>
                    </div>

                    {orderError && (
                      <div className="mt-4 p-3 bg-red-500/10 border border-red-400/30 text-xs text-red-300">
                        {orderError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={placingOrder || !user || !primaryAddress}
                      onClick={handlePlaceOrder}
                      className="mt-6 w-full py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {placingOrder && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>
                        {placingOrder ? 'Confirming Inventory...' : 'Place Order'}
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
