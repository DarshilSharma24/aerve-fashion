import React, { useState } from 'react'
import { Loader2, Tag, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'

export function CouponBox({ compact = false }) {
  const {
    appliedCoupon,
    discountAmount,
    couponLoading,
    couponError,
    couponWarning,
    setCouponError,
    applyCoupon,
    removeCoupon,
  } = useCart()

  const [codeInput, setCodeInput] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await applyCoupon(codeInput)
    if (ok) {
      setCodeInput('')
    }
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {appliedCoupon ? (
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#161616] border border-white/25">
          <div className="flex items-center gap-2 min-w-0">
            <Tag className="w-3.5 h-3.5 text-white shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-mono font-semibold text-white tracking-wider truncate">
                {appliedCoupon.code}
              </p>
              <p className="text-[11px] text-[#A5A5A5]">
                Saving {formatINR(discountAmount)}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={couponLoading}
            onClick={removeCoupon}
            aria-label={`Remove coupon ${appliedCoupon.code}`}
            className="p-1 text-[#A5A5A5] hover:text-white transition-colors disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase())
              if (couponError) setCouponError('')
            }}
            placeholder="Promo code (e.g. AERVE10)"
            aria-label="Coupon code"
            className="flex-1 min-w-0 px-3 py-2 bg-[#050505] border border-white/[0.16] text-xs font-mono uppercase tracking-wider text-white placeholder-[#666] focus:outline-none focus:border-white"
          />
          <button
            type="submit"
            disabled={couponLoading}
            className="px-4 py-2 bg-white text-[#050505] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-white/90 transition-colors disabled:opacity-60 inline-flex items-center gap-1.5 shrink-0"
          >
            {couponLoading && <Loader2 className="w-3 h-3 animate-spin" />}
            <span>Apply</span>
          </button>
        </form>
      )}

      {(couponError || couponWarning) && (
        <p className="text-[11px] text-red-400 leading-snug">
          {couponError || couponWarning}
        </p>
      )}

      {!appliedCoupon && !compact && (
        <p className="text-[10px] text-[#7e7e7e] font-mono">
          Try <button type="button" onClick={() => setCodeInput('AERVE10')} className="underline text-[#A5A5A5] hover:text-white">AERVE10</button> (10% off ₹1,500+) or{' '}
          <button type="button" onClick={() => setCodeInput('FIRST500')} className="underline text-[#A5A5A5] hover:text-white">FIRST500</button> (₹500 off ₹2,999+)
        </p>
      )}
    </div>
  )
}
