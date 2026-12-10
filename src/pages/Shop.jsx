import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { formatINR } from '../data/products'
import { apiFetch } from '../lib/api'
import { categories } from '../data/categories'
import { allFilterBrands } from '../data/brands'
import { ProductCard } from '../components/ProductCard'
import tshirtsHeroImg from '../assets/tshirts-hero.jpg'
import shirtsHeroImg from '../assets/shirts-hero.jpg'
import hoodiesHeroImg from '../assets/hoodies-hero.jpg'
import trousersHeroImg from '../assets/trousers-hero.webp'
import jacketsHeroImg from '../assets/jackets-hero.webp'

const categoryHeroMap = {
  't-shirts': {
    image: tshirtsHeroImg,
    alt: 'T-Shirts collection outdoor clothesline editorial',
    objectPos: 'object-[85%_center] sm:object-center',
  },
  shirts: {
    image: shirtsHeroImg,
    alt: 'Shirts collection coastal linen shirt editorial',
    objectPos: 'object-[85%_center] sm:object-center',
  },
  hoodies: {
    image: hoodiesHeroImg,
    alt: 'Hoodies collection streetwear hoodie editorial',
    objectPos: 'object-[58%_top] sm:object-[center_18%]',
  },
  jackets: {
    image: jacketsHeroImg,
    alt: 'Jackets collection boxy structured outerwear studio editorial',
    objectPos: 'object-[82%_top] sm:object-top',
  },
  trousers: {
    image: trousersHeroImg,
    alt: 'Trousers collection tailored wool trousers studio editorial',
    objectPos: 'object-[82%_bottom] sm:object-center',
  },
}

const MAX_PRICE = 8000

export function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [filteredProducts, setFilteredProducts] = useState([])
  const [totalCatalogCount, setTotalCatalogCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  const activeCategory = searchParams.get('category') || 'All'
  const activeBrand = searchParams.get('brand') || 'All'
  const activeSort = searchParams.get('sort') || 'newest'
  const searchQuery = searchParams.get('q') || ''

  const [maxPrice, setMaxPrice] = useState(() => {
    const p = Number(searchParams.get('maxPrice'))
    return p && p >= 1000 ? p : MAX_PRICE
  })

  useEffect(() => {
    if (mobileFiltersOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileFiltersOpen])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchProducts() {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (activeCategory !== 'All') params.set('category', activeCategory)
      if (activeBrand !== 'All') params.set('brand', activeBrand)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      if (maxPrice < MAX_PRICE) params.set('maxPrice', String(maxPrice))
      if (activeSort) params.set('sort', activeSort)

      try {
        const res = await apiFetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        })
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`)
        }
        const data = await res.json()
        setFilteredProducts(Array.isArray(data.products) ? data.products : [])
        setTotalCatalogCount(typeof data.total === 'number' ? data.total : (data.products?.length || 0))
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load products from the API server.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProducts()
    return () => controller.abort()
  }, [activeCategory, activeBrand, activeSort, searchQuery, maxPrice, reloadTick])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'All') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next, { replace: true })
  }

  const clearAllFilters = () => {
    setMaxPrice(MAX_PRICE)
    setSearchParams({}, { replace: true })
  }

  const FilterControls = ({ onSelect }) => (
    <div className="space-y-8">
      {/* Search inside Shop */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white mb-3">
          Search
        </h3>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#A5A5A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Filter by name..."
            className="w-full pl-9 pr-3 py-2.5 bg-[#101010] border border-white/[0.14] text-xs text-white placeholder-[#666] focus:outline-none focus:border-white"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          {['All', ...categories.map((c) => c.slug)].map((cat) => {
            const isSelected = activeCategory.toLowerCase() === cat.toLowerCase()
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  updateParam('category', cat)
                  onSelect?.()
                }}
                className={`text-left px-3 py-2 text-xs tracking-wide transition-colors border ${
                  isSelected
                    ? 'bg-white text-[#050505] border-white font-medium'
                    : 'bg-transparent text-[#A5A5A5] border-transparent hover:border-white/[0.12] hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Brand Filter */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white mb-3">
          Label / Brand
        </h3>
        <div className="flex flex-col gap-1.5">
          {['All', ...allFilterBrands].map((brand) => {
            const isSelected = activeBrand.toLowerCase() === brand.toLowerCase()
            return (
              <button
                key={brand}
                type="button"
                onClick={() => {
                  updateParam('brand', brand)
                  onSelect?.()
                }}
                className={`text-left px-3 py-2 text-xs tracking-wide transition-colors border ${
                  isSelected
                    ? 'bg-white text-[#050505] border-white font-medium'
                    : 'bg-transparent text-[#A5A5A5] border-transparent hover:border-white/[0.12] hover:text-white'
                }`}
              >
                {brand}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
            Max Price
          </h3>
          <span className="text-xs font-mono text-white">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={MAX_PRICE}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price filter"
          className="w-full accent-white bg-[#171717] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-[#A5A5A5] mt-1.5">
          <span>{formatINR(1000)}</span>
          <span>{formatINR(MAX_PRICE)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          clearAllFilters()
          onSelect?.()
        }}
        className="w-full py-2.5 border border-white/[0.16] text-[11px] uppercase tracking-[0.18em] text-[#A5A5A5] hover:text-white hover:border-white transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  )

  const categoryHero = categoryHeroMap[activeCategory.toLowerCase()]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      {/* Page Header */}
      {categoryHero ? (
        <div className="relative w-full aspect-[16/9] min-h-[260px] max-h-[760px] overflow-hidden border-b border-white/[0.12] bg-[#0a0a0a] flex items-end">
          <img
            src={categoryHero.image}
            alt={categoryHero.alt}
            className={`absolute inset-0 w-full h-full object-cover ${categoryHero.objectPos}`}
          />
          {/* Left & bottom dark editorial scrim over open sky for crisp legibility while preserving subject on the right */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/45 via-45% to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 sm:h-44 bg-gradient-to-t from-[#050505]/95 via-[#050505]/50 to-transparent" />

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-16">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#D4D4D4]">
              AERVÈ Archive &amp; Drop 04
            </p>
            <div className="mt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white uppercase">
                {activeCategory}
              </h1>
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.16em] text-[#D4D4D4]">
                {loading
                  ? 'Loading pieces...'
                  : `Showing ${filteredProducts.length} of ${totalCatalogCount} pieces`}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-12 sm:py-16">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#A5A5A5]">
              AERVÈ Archive &amp; Drop 04
            </p>
            <div className="mt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white uppercase">
                {activeCategory !== 'All'
                  ? activeCategory
                  : activeBrand !== 'All'
                  ? activeBrand
                  : 'Shop All Pieces'}
              </h1>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#A5A5A5]">
                {loading
                  ? 'Loading pieces...'
                  : `Showing ${filteredProducts.length} of ${totalCatalogCount} pieces`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10">
        {/* Top Control Bar (Mobile Filter Button + Sort Dropdown) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.1] mb-8">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-[#101010] border border-white/[0.16] text-xs uppercase tracking-[0.16em] text-white"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          {/* Active filter pills */}
          <div className="hidden lg:flex items-center gap-2 flex-wrap">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#A5A5A5] mr-1">
              Active:
            </span>
            {activeCategory === 'All' &&
            activeBrand === 'All' &&
            !searchQuery &&
            maxPrice === MAX_PRICE ? (
              <span className="text-xs text-[#7e7e7e]">All Collections</span>
            ) : (
              <>
                {activeCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => updateParam('category', 'All')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#171717] border border-white/[0.15] text-[11px] text-white"
                  >
                    {activeCategory} <X className="w-3 h-3" />
                  </button>
                )}
                {activeBrand !== 'All' && (
                  <button
                    type="button"
                    onClick={() => updateParam('brand', 'All')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#171717] border border-white/[0.15] text-[11px] text-white"
                  >
                    {activeBrand} <X className="w-3 h-3" />
                  </button>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => updateParam('q', '')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#171717] border border-white/[0.15] text-[11px] text-white"
                  >
                    &ldquo;{searchQuery}&rdquo; <X className="w-3 h-3" />
                  </button>
                )}
                {maxPrice < MAX_PRICE && (
                  <button
                    type="button"
                    onClick={() => setMaxPrice(MAX_PRICE)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#171717] border border-white/[0.15] text-[11px] text-white"
                  >
                    Under {formatINR(maxPrice)} <X className="w-3 h-3" />
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <label
              htmlFor="shop-sort"
              className="text-[11px] uppercase tracking-[0.18em] text-[#A5A5A5]"
            >
              Sort
            </label>
            <select
              id="shop-sort"
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-[#101010] border border-white/[0.16] text-xs text-white px-3 py-2 focus:outline-none focus:border-white cursor-pointer"
            >
              <option value="newest">Newest Drop</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Desktop Layout: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 bg-[#0a0a0a] border border-white/[0.12] p-6">
              <FilterControls />
            </div>
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5" aria-busy="true">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-[#101010] border border-white/[0.08] animate-pulse"
                  >
                    <div className="aspect-[3/4] bg-[#171717]" />
                    <div className="p-3.5 sm:p-4 space-y-2.5">
                      <div className="h-2.5 w-20 bg-[#1f1f1f]" />
                      <div className="h-4 w-3/4 bg-[#1f1f1f]" />
                      <div className="h-3.5 w-16 bg-[#1f1f1f] mt-3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
                <p className="text-lg font-medium text-white">{error}</p>
                <p className="mt-2 text-sm text-[#A5A5A5]">
                  Make sure the AERVÈ Express server is running on port 5000.
                </p>
                <button
                  type="button"
                  onClick={() => setReloadTick((t) => t + 1)}
                  className="mt-6 px-6 py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Retry
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-20 text-center border border-white/[0.12] bg-[#0a0a0a] px-4">
                <p className="text-lg font-medium text-white">No matching pieces found</p>
                <p className="mt-2 text-sm text-[#A5A5A5]">
                  Adjust your category, label, or price filters to view more items.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 px-6 py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
                {filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Responsive Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-[85%] max-w-sm bg-[#080808] border-r border-white/[0.14] p-6 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.12] mb-6">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white">
                  Filter Pieces
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="text-[#A5A5A5] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterControls onSelect={() => setMobileFiltersOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
