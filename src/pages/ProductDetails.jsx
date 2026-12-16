import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { formatINR } from '../data/products'
import { apiFetch } from '../lib/api'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { ProductCard } from '../components/ProductCard'
import { resolveProductColorOptions } from '../utils/colorPalette'

export function ProductDetails() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [viewIndex, setViewIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)

  const { handleCartIntent } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  useEffect(() => {
    const controller = new AbortController()
    window.scrollTo({ top: 0, behavior: 'smooth' })

    async function fetchProduct() {
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch(`/api/products/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        })
        if (res.status === 404) {
          throw new Error('Product not found.')
        }
        if (!res.ok) {
          throw new Error(`Failed to load product (${res.status})`)
        }
        const data = await res.json()
        const loaded = data.product
        setProduct(loaded)
        setRelated(Array.isArray(data.related) ? data.related : [])

        const options = resolveProductColorOptions(loaded)
        const defaultColor = options[0]?.name || loaded.colors?.[0] || 'Obsidian Black'
        const firstInStockVariant = loaded.variants?.find(
          (v) => v.color === defaultColor && v.stock > 0
        )
        setSelectedColor(defaultColor)
        setViewIndex(0)
        setSelectedSize(
          loaded.sizes?.[1] || firstInStockVariant?.size || loaded.sizes?.[0] || 'L'
        )
        setQuantity(1)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load product details.')
          setProduct(null)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProduct()
    return () => controller.abort()
  }, [id])

  const colorOptions = useMemo(() => resolveProductColorOptions(product), [product])

  const activeColorOption = useMemo(() => {
    if (!colorOptions.length) return null
    return colorOptions.find((c) => c.name === selectedColor) || colorOptions[0]
  }, [colorOptions, selectedColor])

  const colorLockedImages = useMemo(() => {
    const imgs = activeColorOption?.images?.filter(Boolean) || []
    if (imgs.length > 0) return imgs.slice(0, 2)
    return product?.image ? [product.image] : []
  }, [activeColorOption, product])

  const safeViewIndex = viewIndex < colorLockedImages.length ? viewIndex : 0
  const displayedImage = colorLockedImages[safeViewIndex] || product?.image || ''
  const viewLabels = ['Front', 'Back']

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName)
    setViewIndex(0)
  }

  const handlePrevView = () => {
    if (colorLockedImages.length <= 1) return
    setViewIndex((prev) => (prev - 1 + colorLockedImages.length) % colorLockedImages.length)
  }

  const handleNextView = () => {
    if (colorLockedImages.length <= 1) return
    setViewIndex((prev) => (prev + 1) % colorLockedImages.length)
  }

  const activeVariant = useMemo(() => {
    if (!product?.variants?.length) return null
    return (
      product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      ) ||
      product.variants.find((v) => v.size === selectedSize) ||
      null
    )
  }, [product, selectedSize, selectedColor])

  const variantStock = activeVariant ? activeVariant.stock : product?.stock ?? 25
  const isOutOfStock = variantStock < 1
  const isLowStock = variantStock > 0 && variantStock <= 3
  const effectivePrice = activeVariant?.effectivePrice ?? product?.price ?? 0

  useEffect(() => {
    if (variantStock > 0 && quantity > variantStock) {
      setQuantity(variantStock)
    }
  }, [variantStock, quantity])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] pb-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 animate-pulse">
          <div className="h-3 w-48 bg-[#171717] mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            <div className="lg:col-span-7 aspect-[3/4] bg-[#141414] border border-white/[0.08]" />
            <div className="lg:col-span-5 space-y-5">
              <div className="h-3 w-28 bg-[#171717]" />
              <div className="h-9 w-3/4 bg-[#171717]" />
              <div className="h-7 w-32 bg-[#171717]" />
              <div className="h-24 w-full bg-[#171717] mt-6" />
              <div className="grid grid-cols-4 gap-2.5 mt-6">
                <div className="h-11 bg-[#171717]" />
                <div className="h-11 bg-[#171717]" />
                <div className="h-11 bg-[#171717]" />
                <div className="h-11 bg-[#171717]" />
              </div>
              <div className="h-12 w-full bg-[#1f1f1f] mt-4" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
        <div className="max-w-md w-full border border-white/[0.12] bg-[#0a0a0a] p-8 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A5A5A5]">AERVÈ Archive</p>
          <h1 className="mt-3 text-xl font-medium text-white">
            {error || 'Product could not be loaded'}
          </h1>
          <p className="mt-2 text-sm text-[#A5A5A5]">
            Return to the catalog or verify that the API server is running.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </div>
    )
  }

  const wishlisted = isWishlisted(product.id)

  const handleAdd = async () => {
    if (isOutOfStock) return
    const res = await handleCartIntent({
      product,
      variant: activeVariant,
      selectedSize,
      selectedColor,
      quantity,
      intent: 'ADD_TO_CART',
    })
    if (!res?.gated && !res?.outOfStock && !res?.error) {
      setAddedFeedback(true)
      setTimeout(() => setAddedFeedback(false), 1500)
    }
  }

  const handleBuyNow = async () => {
    if (isOutOfStock) return
    await handleCartIntent({
      product,
      variant: activeVariant,
      selectedSize,
      selectedColor,
      quantity,
      intent: 'BUY_NOW',
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#050505] pb-28 lg:pb-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#A5A5A5] mb-8">
          <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shop</span>
          </Link>
          <span>/</span>
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-white transition-colors"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-white truncate">{product.name}</span>
        </div>

        {/* Main 2-Col Product Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          {/* Left: Color-Locked Front/Back Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0">
              {colorLockedImages.map((imgUrl, idx) => (
                <button
                  key={`${selectedColor}-${idx}`}
                  type="button"
                  onClick={() => setViewIndex(idx)}
                  className={`relative w-20 sm:w-full aspect-[3/4] bg-[#171717] border transition-colors overflow-hidden shrink-0 ${
                    safeViewIndex === idx
                      ? 'border-white opacity-100'
                      : 'border-white/[0.12] opacity-55 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} ${selectedColor} ${viewLabels[idx] || `View ${idx + 1}`}`}
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute inset-x-0 bottom-0 py-0.5 bg-[#050505]/80 text-[9px] font-mono uppercase tracking-[0.16em] text-white text-center">
                    {viewLabels[idx] || `View ${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative flex-1 aspect-[3/4] bg-[#171717] border border-white/[0.12] overflow-hidden group">
              <motion.img
                key={`${selectedColor}-${safeViewIndex}-${displayedImage}`}
                initial={{ opacity: 0.55, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                src={displayedImage}
                alt={`${product.name} — ${selectedColor} (${viewLabels[safeViewIndex] || 'Front'})`}
                className="w-full h-full object-cover object-top select-none"
              />

              {colorLockedImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevView}
                    aria-label="Previous angle (Front / Back)"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#050505]/75 backdrop-blur-sm border border-white/[0.2] text-white hover:bg-white hover:text-[#050505] transition-colors shadow-lg"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextView}
                    aria-label="Next angle (Front / Back)"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#050505]/75 backdrop-blur-sm border border-white/[0.2] text-white hover:bg-white hover:text-[#050505] transition-colors shadow-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="absolute inset-x-0 bottom-3.5 flex items-center justify-center pointer-events-none">
                    <div className="pointer-events-auto inline-flex items-center gap-3 px-3.5 py-1.5 bg-[#050505]/80 backdrop-blur-sm border border-white/[0.16]">
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white">
                        {viewLabels[safeViewIndex] || `View ${safeViewIndex + 1}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {colorLockedImages.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setViewIndex(idx)}
                            aria-label={`Show ${viewLabels[idx] || `view ${idx + 1}`}`}
                            className={`h-1.5 transition-all ${
                              safeViewIndex === idx
                                ? 'w-4 bg-white'
                                : 'w-1.5 bg-white/35 hover:bg-white/65'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right: Details & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-start">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A5A5A5]">
                {product.brand}
              </span>
              {product.badge && (
                <span className="px-2.5 py-0.5 bg-[#171717] border border-white/[0.15] text-[10px] uppercase tracking-[0.16em] text-white">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-white">{formatINR(effectivePrice)}</span>
              {product.originalPrice && (
                <span className="text-base text-[#A5A5A5] line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              <span className="text-xs text-[#7e7e7e]">Incl. of all taxes</span>
            </div>

            <p className="mt-6 text-sm sm:text-[15px] text-[#A5A5A5] leading-relaxed border-t border-white/[0.1] pt-6">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white font-medium">
                  <span>Color —</span>
                  <span className="text-[#A5A5A5]">{selectedColor}</span>
                </span>
                <span className="text-[11px] font-mono text-[#7e7e7e]">
                  {colorOptions.length} {colorOptions.length === 1 ? 'Shade' : 'Shades'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Select hoodie color">
                {colorOptions.map((option) => {
                  const isSelected = selectedColor === option.name
                  return (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() => handleSelectColor(option.name)}
                      title={option.name}
                      aria-label={`Color: ${option.name}`}
                      aria-pressed={isSelected}
                      className={`group relative w-8 h-8 rounded-full p-0.5 border transition-all ${
                        isSelected
                          ? 'border-white scale-110 ring-1 ring-white/40'
                          : 'border-white/25 hover:border-white/70'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-white/15"
                        style={{ backgroundColor: option.hex }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Size Selector with Per-Variant Availability */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-[0.18em] text-white font-medium">
                  Select Size — <span className="text-[#A5A5A5]">{selectedSize}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A5A5A5]">
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Relaxed / Oversized Cut</span>
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {product.sizes.map((size) => {
                  const v = product.variants?.find(
                    (item) => item.size === size && item.color === selectedColor
                  )
                  const sizeOut = v ? v.stock < 1 : false
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 text-xs font-mono uppercase tracking-wider border transition-all relative ${
                        selectedSize === size
                          ? 'bg-white text-[#050505] border-white font-semibold'
                          : 'bg-[#101010] text-white border-white/[0.14] hover:border-white/50'
                      } ${sizeOut ? 'opacity-45 line-through' : ''}`}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>

              {/* Live Variant Stock + SKU Readout */}
              <div className="mt-3 flex items-center justify-between text-xs font-mono">
                <span
                  className={
                    isOutOfStock
                      ? 'text-red-400'
                      : isLowStock
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }
                >
                  {isOutOfStock
                    ? `Out of Stock (${selectedColor} / ${selectedSize})`
                    : isLowStock
                    ? `Only ${variantStock} left in ${selectedSize}`
                    : `In Stock (${variantStock} available)`}
                </span>
                {activeVariant?.sku && (
                  <span className="text-[11px] text-[#7e7e7e]">SKU: {activeVariant.sku}</span>
                )}
              </div>
            </div>

            {/* Quantity + Add to Cart + Wishlist + Buy Now */}
            <div className="mt-6 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between border border-white/[0.16] bg-[#101010] px-2 h-12 sm:w-32">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2 text-[#A5A5A5] hover:text-white transition-colors disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-mono text-white">{isOutOfStock ? 0 : quantity}</span>
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= variantStock}
                    onClick={() => setQuantity((q) => Math.min(variantStock, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2 text-[#A5A5A5] hover:text-white transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAdd}
                  className="flex-1 h-12 px-6 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:bg-[#222] disabled:text-[#777] disabled:cursor-not-allowed"
                >
                  {isOutOfStock ? (
                    <span>Out of Stock</span>
                  ) : addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <span>Add to Cart</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`h-12 px-4 border flex items-center justify-center gap-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                    wishlisted
                      ? 'bg-[#171717] border-white text-white'
                      : 'bg-transparent border-white/[0.16] text-white hover:border-white/50'
                  }`}
                >
                  <Heart className="w-4 h-4" style={wishlisted ? { fill: 'currentColor' } : undefined} />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="w-full h-12 px-6 bg-[#101010] border border-white/30 text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white hover:text-[#050505] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isOutOfStock ? 'Unavailable in Selected Variant' : 'Buy Now'}</span>
              </button>
            </div>

            {/* Fabric & Fit Specs */}
            <div className="mt-8 border-t border-white/[0.12] divide-y divide-white/[0.08]">
              <div className="py-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                  Fabric &amp; Construction
                </h3>
                <p className="mt-1.5 text-sm text-[#A5A5A5]">{product.fabric}</p>
              </div>
              <div className="py-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                  Fit &amp; Silhouette
                </h3>
                <p className="mt-1.5 text-sm text-[#A5A5A5]">{product.fit}</p>
              </div>
              <div className="py-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                  Garment Care
                </h3>
                <p className="mt-1.5 text-sm text-[#A5A5A5]">{product.care}</p>
              </div>
              <div className="py-4 flex items-center gap-2.5 text-xs text-[#A5A5A5]">
                <ShieldCheck className="w-4 h-4 text-white/80 shrink-0" />
                <span>
                  {isOutOfStock
                    ? 'Select another size or color above.'
                    : `Live SKU inventory synced (${variantStock} left in ${selectedSize}).`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 sm:mt-20 pt-12 sm:pt-14 border-t border-white/[0.12]">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white uppercase mb-7 sm:mb-8">
              Complete the Silhouette
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#080808]/95 backdrop-blur-md border-t border-white/[0.14] px-4 py-3 flex items-center justify-between gap-2">
        <div className="min-w-0 mr-1">
          <p className="text-[11px] text-[#A5A5A5] truncate">{product.name}</p>
          <p className="text-sm font-semibold text-white">
            {formatINR(effectivePrice)}{' '}
            <span className="text-[11px] font-mono text-[#A5A5A5]">· {selectedSize}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyNow}
            className="px-3.5 py-2.5 border border-white/30 text-white text-[10.5px] font-semibold uppercase tracking-[0.14em] disabled:opacity-40"
          >
            Buy Now
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className="px-4 py-2.5 bg-white text-[#050505] text-[10.5px] font-semibold uppercase tracking-[0.14em] disabled:bg-[#222] disabled:text-[#777]"
          >
            {isOutOfStock ? 'Sold Out' : addedFeedback ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
