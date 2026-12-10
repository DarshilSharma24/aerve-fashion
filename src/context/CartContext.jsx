import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isAuthenticated, hasCompletedCustomerInfo, authFetch } = useAuth()
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [subtotal, setSubtotal] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [cartLoading, setCartLoading] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Customer Info Gate state for interrupted Add to Cart / Buy Now actions
  const [pendingAction, setPendingAction] = useState(null)
  const [gateModalOpen, setGateModalOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const triggerToast = useCallback((message) => {
    setToast({ id: Date.now(), message })
    setTimeout(() => {
      setToast(null)
    }, 2800)
  }, [])

  const applyCartPayload = useCallback((data) => {
    setItems(Array.isArray(data?.items) ? data.items : [])
    setSubtotal(typeof data?.subtotal === 'number' ? data.subtotal : 0)
    setTotalCount(typeof data?.totalCount === 'number' ? data.totalCount : 0)
  }, [])

  const fetchCart = useCallback(
    async (overrideToken) => {
      if (!isAuthenticated && !overrideToken) {
        applyCartPayload({ items: [], subtotal: 0, totalCount: 0 })
        return
      }
      setCartLoading(true)
      try {
        const res = await authFetch('/api/cart', { method: 'GET' }, overrideToken)
        if (res.ok) {
          const data = await res.json()
          applyCartPayload(data)
        }
      } catch {
        // ignore network hiccups on background sync
      } finally {
        setCartLoading(false)
      }
    },
    [isAuthenticated, authFetch, applyCartPayload]
  )

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart()
    } else {
      applyCartPayload({ items: [], subtotal: 0, totalCount: 0 })
    }
  }, [isAuthenticated, fetchCart, applyCartPayload])

  const executeAddToCart = useCallback(
    async (
      { product, selectedSize, selectedColor, quantity = 1, intent = 'ADD_TO_CART' },
      overrideToken
    ) => {
      const size = selectedSize || product.sizes?.[1] || product.sizes?.[0] || 'L'
      const color = selectedColor || product.colors?.[0] || 'Obsidian Black'

      const res = await authFetch(
        '/api/cart/add',
        {
          method: 'POST',
          body: JSON.stringify({
            productId: product.id,
            selectedSize: size,
            selectedColor: color,
            quantity,
          }),
        },
        overrideToken
      )

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Could not add item to bag.')
      }

      applyCartPayload(data)
      triggerToast(`${product.name} (${size}) added to bag`)

      if (intent === 'BUY_NOW') {
        setDrawerOpen(false)
        navigate('/checkout')
      } else {
        setDrawerOpen(true)
      }

      return data
    },
    [authFetch, applyCartPayload, triggerToast, navigate]
  )

  /**
   * Customer Info Gate entry point for all Add to Cart / Buy Now actions.
   */
  const handleCartIntent = useCallback(
    async ({ product, selectedSize, selectedColor, quantity = 1, intent = 'ADD_TO_CART' }) => {
      const size = selectedSize || product.sizes?.[1] || product.sizes?.[0] || 'L'
      const color = selectedColor || product.colors?.[0] || 'Obsidian Black'
      const actionPayload = {
        product,
        selectedSize: size,
        selectedColor: color,
        quantity,
        intent,
      }

      if (!hasCompletedCustomerInfo) {
        setPendingAction(actionPayload)
        setGateModalOpen(true)
        return { gated: true }
      }

      try {
        await executeAddToCart(actionPayload)
        return { gated: false }
      } catch (err) {
        triggerToast(err.message)
        throw err
      }
    },
    [hasCompletedCustomerInfo, executeAddToCart, triggerToast]
  )

  const resumePendingAction = useCallback(
    async (overrideToken) => {
      if (!pendingAction) {
        setGateModalOpen(false)
        return
      }
      const actionToRun = pendingAction
      setPendingAction(null)
      setGateModalOpen(false)
      await executeAddToCart(actionToRun, overrideToken)
    },
    [pendingAction, executeAddToCart]
  )

  const closeGateModal = useCallback(() => {
    setGateModalOpen(false)
    setPendingAction(null)
  }, [])

  const updateCartItem = useCallback(
    async (itemId, updates) => {
      const res = await authFetch(`/api/cart/update/${encodeURIComponent(itemId)}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        triggerToast(data.error || 'Unable to update cart item.')
        return
      }
      applyCartPayload(data)
    },
    [authFetch, applyCartPayload, triggerToast]
  )

  const removeCartItem = useCallback(
    async (itemId) => {
      const res = await authFetch(`/api/cart/remove/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        triggerToast(data.error || 'Unable to remove cart item.')
        return
      }
      applyCartPayload(data)
    },
    [authFetch, applyCartPayload, triggerToast]
  )

  const clearCart = useCallback(async () => {
    await Promise.all(
      items.map((item) =>
        authFetch(`/api/cart/remove/${encodeURIComponent(item.id)}`, { method: 'DELETE' })
      )
    )
    applyCartPayload({ items: [], subtotal: 0, totalCount: 0 })
  }, [items, authFetch, applyCartPayload])

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        cartLoading,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        pendingAction,
        gateModalOpen,
        closeGateModal,
        handleCartIntent,
        resumePendingAction,
        updateCartItem,
        removeCartItem,
        clearCart,
        refreshCart: fetchCart,
        toast,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
