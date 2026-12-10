import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { isAuthenticated, authFetch, openAuthModal } = useAuth()
  const [wishlistIds, setWishlistIds] = useState([])
  const [wishlistProducts, setWishlistProducts] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds([])
      setWishlistProducts([])
      return
    }
    setLoading(true)
    try {
      const res = await authFetch('/api/wishlist', { method: 'GET' })
      if (res.ok) {
        const data = await res.json()
        setWishlistIds(Array.isArray(data.wishlistIds) ? data.wishlistIds : [])
        setWishlistProducts(Array.isArray(data.products) ? data.products : [])
      }
    } catch {
      // ignore background fetch error
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, authFetch])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      openAuthModal('login')
      return
    }

    const res = await authFetch('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    })

    if (res.ok) {
      const data = await res.json()
      setWishlistIds(Array.isArray(data.wishlistIds) ? data.wishlistIds : [])
      fetchWishlist()
    }
  }

  const isWishlisted = (productId) => wishlistIds.includes(productId)

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistProducts,
        wishlistCount: wishlistIds.length,
        loading,
        toggleWishlist,
        isWishlisted,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
