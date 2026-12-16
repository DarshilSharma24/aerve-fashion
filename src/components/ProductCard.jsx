import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Plus, Check, Zap, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatINR } from '../data/products'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { resolveProductColorOptions } from '../utils/colorPalette'

export function ProductCard({ product, index = 0 }) {
  const { handleCartIntent } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const colorOptions = useMemo(() => resolveProductColorOptions(product), [product])
  const colorList = colorOptions.map((c) => c.name)
  const [selectedColor, setSelectedColor] = useState(colorList[0] || 'Obsidian Black')
  const [cardViewIndex, setCardViewIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[1] || product.sizes?.[0] || 'L'
  )
  const [justAdded, setJustAdded] = useState(false)

  const activeColorOption = useMemo(
    () => colorOptions.find((c) => c.name === selectedColor) || colorOptions[0] || null,
    [colorOptions, selectedColor]
  )

  const cardImages = activeColorOption?.images?.length ? activeColorOption.images : [product.image]
  const safeCardViewIndex = cardViewIndex < cardImages.length ? cardViewIndex : 0
  const displayedImage = cardImages[safeCardViewIndex] || product.image

  const activeVariant = useMemo(() => {
    if (!product.variants?.length) return null
    return (
      product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      ) ||
      product.variants.find((v) => v.size === selectedSize) ||
      null
    )
  }, [product.variants, selectedSize, selectedColor])

  const variantStock = activeVariant ? activeVariant.stock : product.stock ?? 25
  const isOutOfStock = variantStock < 1
  const isLowStock = variantStock > 0 && variantStock <= 3
  const effectivePrice = activeVariant?.effectivePrice ?? product.price
  const wishlisted = isWishlisted(product.id)

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    const res = await handleCartIntent({
      product,
      variant: activeVariant,
      selectedSize,
      selectedColor,
      quantity: 1,
      intent: 'ADD_TO_CART',
    })
    if (!res?.gated && !res?.outOfStock && !res?.error) {
      setJustAdded(true)
      setTimeout(() => setJustAdded(false), 1200)
    }
  }

  const handleBuyNow = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (isOutOfStock) return
    await handleCartIntent({
      product,
      variant: activeVariant,
      selectedSize,
      selectedColor,
      quantity: 1,
      intent: 'BUY_NOW',
    })
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product.id)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.05 }}
      className="group flex flex-col bg-[#101010] border border-white/[0.1] hover:border-white/[0.24] transition-colors"
    >
      {/* Image Stage */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#171717]">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={displayedImage}
            alt={`${product.name} — ${selectedColor}`}
            loading="lazy"
            className="w-full h-full object-cover object-top grayscale-[12%] contrast-[1.04] group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        </Link>

        {cardImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setCardViewIndex((prev) => (prev - 1 + cardImages.length) % cardImages.length)
              }}
              aria-label={`Previous view for ${product.name}`}
              className="hidden sm:flex opacity-0 group-hover:opacity-100 absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 items-center justify-center bg-[#050505]/75 backdrop-blur-sm border border-white/[0.18] text-white hover:bg-white hover:text-[#050505] transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setCardViewIndex((prev) => (prev + 1) % cardImages.length)
              }}
              aria-label={`Next view for ${product.name}`}
              className="hidden sm:flex opacity-0 group-hover:opacity-100 absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 items-center justify-center bg-[#050505]/75 backdrop-blur-sm border border-white/[0.18] text-white hover:bg-white hover:text-[#050505] transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Top Badges & Wishlist */}
        <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between pointer-events-none">
          <div className="flex flex-col gap-1">
            {product.badge && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#050505]/85 backdrop-blur-sm border border-white/[0.14] text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                {product.badge}
              </span>
            )}
            {isOutOfStock ? (
              <span className="px-2 py-0.5 bg-red-950/90 border border-red-400/40 text-[9px] font-mono uppercase tracking-wider text-red-200">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="px-2 py-0.5 bg-[#050505]/90 border border-amber-300/35 text-[9px] font-mono uppercase tracking-wider text-amber-200">
                Only {variantStock} left
              </span>
            ) : null}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            onClick={handleWishlist}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className="pointer-events-auto w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#050505]/80 backdrop-blur-sm border border-white/[0.14] text-white hover:bg-white hover:text-[#050505] transition-colors"
          >
            <Heart
              className="w-3.5 h-3.5 transition-all"
              style={wishlisted ? { fill: 'currentColor' } : undefined}
            />
          </motion.button>
        </div>

        {/* Mobile: Compact bottom-right Add pill; Desktop: Full hover Add + Buy Now bar */}
        <div className="absolute right-2.5 bottom-2.5 lg:inset-x-3 lg:bottom-3 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300 flex gap-1.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} size ${selectedSize} to cart`}
            className="h-8 px-2.5 lg:flex-1 lg:h-auto lg:py-2.5 lg:px-2.5 bg-white text-[#050505] text-[10px] lg:text-[10.5px] font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-1 hover:bg-white/90 transition-colors shadow-lg disabled:bg-[#2a2a2a] disabled:text-[#888] disabled:cursor-not-allowed"
          >
            {isOutOfStock ? (
              <span>Sold Out</span>
            ) : justAdded ? (
              <>
                <Check className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                <span className="hidden lg:inline">Added ({selectedSize})</span>
                <span className="lg:hidden">Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                <span className="hidden lg:inline">Add · {selectedSize}</span>
                <span className="lg:hidden">Add</span>
              </>
            )}
          </button>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleBuyNow}
              aria-label={`Buy ${product.name} now`}
              className="hidden lg:flex py-2.5 px-2.5 bg-[#050505]/90 backdrop-blur-sm border border-white/30 text-white text-[10.5px] font-semibold uppercase tracking-[0.12em] items-center justify-center gap-1 hover:bg-white hover:text-[#050505] transition-colors shadow-lg"
            >
              <Zap className="w-3 h-3" />
              <span>Buy</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <span className="block text-[9.5px] sm:text-[10px] uppercase tracking-[0.15em] text-[#A5A5A5] truncate">
            {product.category} · {product.brand}
          </span>

          <Link to={`/product/${product.id}`} className="block mt-1">
            <h3 className="text-[13px] sm:text-[15px] font-medium text-white group-hover:text-white/85 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {colorOptions.length > 1 && (
            <div className="mt-2.5 space-y-1.5" role="group" aria-label="Select color">
              <div className="flex items-center justify-between text-[10px] text-[#A5A5A5]">
                <span className="truncate">{selectedColor}</span>
                <span className="font-mono text-[#777] shrink-0">{colorOptions.length} colors</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {colorOptions.map((option) => {
                  const isSelected = selectedColor === option.name
                  return (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(option.name)
                        setCardViewIndex(0)
                      }}
                      title={option.name}
                      aria-label={`Select color ${option.name}`}
                      className={`w-4 h-4 rounded-full p-[1.5px] border transition-all ${
                        isSelected
                          ? 'border-white scale-110'
                          : 'border-white/25 hover:border-white/70'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-white/10"
                        style={{ backgroundColor: option.hex }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <div className="pt-2.5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-[13px] sm:text-[15px] font-semibold text-white">
              {formatINR(effectivePrice)}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] sm:text-xs text-[#A5A5A5] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Interactive Size Indicators */}
          <div className="flex items-center gap-1" role="group" aria-label="Quick select size">
            {product.sizes.map((size) => {
              const vForSize = product.variants?.find(
                (v) => v.size === size && v.color === selectedColor
              )
              const sizeOut = vForSize ? vForSize.stock < 1 : false
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  title={sizeOut ? `${size}: Out of Stock` : `${size}: In Stock`}
                  className={`px-1.5 py-0.5 text-[9.5px] sm:text-[10px] font-mono transition-colors border ${
                    selectedSize === size
                      ? 'border-white text-white bg-white/10'
                      : 'border-white/[0.1] text-[#A5A5A5] hover:text-white'
                  } ${sizeOut ? 'line-through opacity-45' : ''}`}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
