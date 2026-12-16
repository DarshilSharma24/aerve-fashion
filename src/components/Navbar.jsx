import React, { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Menu, Search, ShoppingBag, User, X, ArrowRight } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { MobileMenu } from './MobileMenu'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { formatINR } from '../data/products'
import { apiFetch } from '../lib/api'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Originals', to: '/originals' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [catalogProducts, setCatalogProducts] = useState([])

  const { totalCount } = useCart()
  const { wishlistCount } = useWishlist()
  const { user, isAuthenticated, openAuthModal } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setSearchOpen(false)
    setMobileOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!searchOpen) return
    let active = true
    apiFetch('/api/products')
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data) => {
        if (active) {
          setCatalogProducts(Array.isArray(data.products) ? data.products : [])
        }
      })
      .catch(() => {
        if (active) setCatalogProducts([])
      })
    return () => {
      active = false
    }
  }, [searchOpen])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return catalogProducts.slice(0, 4)
    return catalogProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      )
      .slice(0, 6)
  }, [query, catalogProducts])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearchOpen(false)
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 border-b border-white/[0.12] ${
          scrolled ? 'bg-[#050505]/92 backdrop-blur-md' : 'bg-[#050505]/80 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 -ml-1.5 text-white/90 hover:text-white transition-colors"
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
            </button>
            <Link to="/" aria-label="AERVÈ Home" className="flex items-center">
              <BrandLogo className="h-[14px] sm:h-[18px] text-white" />
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-9" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-link-underline text-[13px] tracking-[0.04em] transition-colors ${
                    isActive ? 'text-white font-medium' : 'text-[#A5A5A5] hover:text-white'
                  }`
                }
                data-active={
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to)
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Account, Wishlist, Bag */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-1.5 text-[#E5E5E5] hover:text-white transition-colors"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('login')}
              aria-label={isAuthenticated ? `Account: ${user.fullName}` : 'Sign in or register'}
              className="inline-flex items-center gap-1.5 p-1.5 text-[#E5E5E5] hover:text-white transition-colors"
            >
              <User className="w-[18px] h-[18px] stroke-[1.6]" />
              {isAuthenticated && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                  <span className="hidden xl:inline text-xs tracking-wide text-white/90 max-w-[96px] truncate">
                    {user.fullName.split(' ')[0]}
                  </span>
                </>
              )}
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-[#E5E5E5] hover:text-white transition-colors"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-white/15 border border-white/25 text-white text-[9px] font-medium flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping bag"
              className="relative p-1.5 text-[#E5E5E5] hover:text-white transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-white text-[#050505] text-[9px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#101010] border border-white/[0.14] p-5 sm:p-7"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.12]">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#A5A5A5]">
                  Search AERVÈ Catalog
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="text-[#A5A5A5] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mt-4 flex items-center gap-3">
                <Search className="w-4 h-4 text-[#A5A5A5] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search oversized tees, shirts, hoodies, jackets, trousers..."
                  className="w-full bg-transparent text-white placeholder-[#666] text-base focus:outline-none py-2"
                />
                {query && (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-white text-[#050505] text-xs font-medium uppercase tracking-[0.14em] shrink-0 hover:bg-white/90 transition-colors"
                  >
                    Search
                  </button>
                )}
              </form>

              <div className="mt-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-3">
                  {query.trim() ? 'Matching Pieces' : 'AERVÈ Originals'}
                </p>
                {catalogProducts.length === 0 ? (
                  <div className="py-8 text-center border border-white/[0.08] bg-[#0a0a0a] px-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
                      NEW DROP INCOMING
                    </p>
                    <p className="mt-1.5 text-xs text-[#A5A5A5]">
                      Our latest AERVÈ pieces are currently being prepared. Check back soon for the official release.
                    </p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="text-sm text-[#A5A5A5] py-6 text-center">
                    No pieces matched &ldquo;{query}&rdquo;. Try &ldquo;Tee&rdquo;, &ldquo;Hoodie&rdquo;, or &ldquo;Jacket&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3.5 p-2.5 bg-[#171717] border border-white/[0.08] hover:border-white/25 transition-colors group"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 object-cover bg-[#0a0a0a] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                            {item.brand}
                          </p>
                          <p className="text-sm text-white truncate group-hover:underline">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#E5E5E5] mt-0.5">{formatINR(item.price)}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#A5A5A5] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
