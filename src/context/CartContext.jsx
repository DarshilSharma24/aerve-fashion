import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  discountAmount: 0,
  shippingFee: 0,
  gstIncludedAmount: 0,
  payableTotal: 0,
  totalCount: 0,
  appliedCoupon: null,
  couponWarning: null,
}

export function CartProvider({ children }) {
  const { isAuthenticated, hasCompletedCustomerInfo, ensureActiveSession, authFetch } = useAuth()
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [subtotal, setSubtotal] = useState(0)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [shippingFee, setShippingFee] = useState(0)
  const [gstIncludedAmount, setGstIncludedAmount] = useState(0)
  const [payableTotal, setPayableTotal] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponWarning, setCouponWarning] = useState(null)

  const [cartLoading, setCartLoading] = useState(false)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Customer Info Gate state for interrupted Add to Cart / Buy Now actions
  const [pendingAction, setPendingAction] = useState(null)
  const [gateModalOpen, setGateModalOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const triggerToast = useCallback((message) => {
    setToast({ id: Date.now(), message })
    setTimeout(() => {
      setToast(null)
    }, 3000)
  }, [])

  const applyCartPayload = useCallback((data) => {
    const safe = data || EMPTY_CART
    setItems(Array.isArray(safe.items) ? safe.items : [])
    setSubtotal(typeof safe.subtotal === 'number' ? safe.subtotal : 0)
    setDiscountAmount(typeof safe.discountAmount === 'number' ? safe.discountAmount : 0)
    setShippingFee(typeof safe.shippingFee === 'number' ? safe.shippingFee : 0)
    setGstIncludedAmount(typeof safe.gstIncludedAmount === 'number' ? safe.gstIncludedAmount : 0)
    setPayableTotal(typeof safe.payableTotal === 'number' ? safe.payableTotal : 0)
    setTotalCount(typeof safe.totalCount === 'number' ? safe.totalCount : 0)
    setAppliedCoupon(safe.appliedCoupon || null)
    setCouponWarning(safe.couponWarning || null)
  }, [])

  const fetchCart = useCallback(
    async (overrideToken) => {
      setCartLoading(true)
      try {
        const res = await authFetch('/api/cart', { method: 'GET' }, overrideToken)
        if (res.ok) {
          const data = await res.json()
          applyCartPayload(data)
        }
      } catch {
        // graceful offline resilience — keep current client state
      } finally {
        setCartLoading(false)
      }
    },
    [authFetch, applyCartPayload]
  )

  useEffect(() => {
    fetchCart()
  }, [isAuthenticated, fetchCart])

  const executeAddToCart = useCallback(
    async (
      { product, variant, selectedSize, selectedColor, quantity = 1, intent = 'ADD_TO_CART' },
      overrideToken
    ) => {
      const size = variant?.size || selectedSize || product.sizes?.[1] || product.sizes?.[0] || 'L'
      const color = variant?.color || selectedColor || product.colors?.[0] || 'Obsidian Black'
      const matchedVariant =
        variant ||
        product.variants?.find((v) => v.size === size && v.color === color) ||
        null

      if (matchedVariant && matchedVariant.stock < quantity) {
        throw new Error(
          matchedVariant.stock === 0
            ? `${product.name} (${color} / ${size}) is currently out of stock.`
            : `Only ${matchedVariant.stock} unit(s) left for ${size} / ${color}.`
        )
      }

      const payload = {
        productId: product.id,
        selectedSize: size,
        selectedColor: color,
        quantity,
      }
      // Only attach real DB variantIds (CUID/UUID), letting backend lookup by (productId, size, color) if fallback
      if (matchedVariant?.id && !matchedVariant.id.startsWith(`${product.id}-`)) {
        payload.variantId = matchedVariant.id
      }

      const res = await authFetch(
        '/api/cart/add',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        overrideToken
      )

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Could not add item to bag.')
      }

      applyCartPayload(data)
      setCouponError('')
      triggerToast(`${product.name} (${size} · ${color}) added to bag`)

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
    async ({
      product,
      variant,
      selectedSize,
      selectedColor,
      quantity = 1,
      intent = 'ADD_TO_CART',
    }) => {
      const size = variant?.size || selectedSize || product.sizes?.[1] || product.sizes?.[0] || 'L'
      const color = variant?.color || selectedColor || product.colors?.[0] || 'Obsidian Black'
      const matchedVariant =
        variant ||
        product.variants?.find((v) => v.size === size && v.color === color) ||
        null

      if (matchedVariant && matchedVariant.stock < 1) {
        const msg = `${product.name} (${color} / ${size}) is currently out of stock.`
        triggerToast(msg)
        return { gated: false, outOfStock: true }
      }

      const actionPayload = {
        product,
        variant: matchedVariant,
        selectedSize: size,
        selectedColor: color,
        quantity,
        intent,
      }

      if (!ensureActiveSession() || !hasCompletedCustomerInfo) {
        setPendingAction(actionPayload)
        setGateModalOpen(true)
        return { gated: true }
      }

      try {
        await executeAddToCart(actionPayload)
        return { gated: false }
      } catch (err) {
        if (/session|sign in|authentication/i.test(err.message || '')) {
          setPendingAction(actionPayload)
          setGateModalOpen(true)
          return { gated: true }
        }
        triggerToast(err.message)
        return { gated: false, error: err.message }
      }
    },
    [ensureActiveSession, hasCompletedCustomerInfo, executeAddToCart, triggerToast]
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
      try {
        await executeAddToCart(actionToRun, overrideToken)
      } catch (err) {
        triggerToast(err.message)
      }
    },
    [pendingAction, executeAddToCart, triggerToast]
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
    applyCartPayload(EMPTY_CART)
  }, [items, authFetch, applyCartPayload])

  const applyCoupon = useCallback(
    async (code) => {
      const trimmed = typeof code === 'string' ? code.trim().toUpperCase() : ''
      if (!trimmed) {
        setCouponError('Please enter a coupon code.')
        return false
      }
      setCouponLoading(true)
      setCouponError('')
      try {
        const res = await authFetch('/api/cart/apply-coupon', {
          method: 'POST',
          body: JSON.stringify({ code: trimmed }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          setCouponError(data.error || 'Unable to apply coupon.')
          return false
        }
        applyCartPayload(data)
        triggerToast(`Coupon ${trimmed} applied`)
        return true
      } catch {
        setCouponError('Network error while validating coupon.')
        return false
      } finally {
        setCouponLoading(false)
      }
    },
    [authFetch, applyCartPayload, triggerToast]
  )

  const removeCoupon = useCallback(async () => {
    setCouponLoading(true)
    setCouponError('')
    try {
      const res = await authFetch('/api/cart/coupon', { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        applyCartPayload(data)
      }
    } finally {
      setCouponLoading(false)
    }
  }, [authFetch, applyCartPayload])

  const placeOrder = useCallback(
    async (addressId) => {
      const res = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ addressId }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        await fetchCart()
        throw new Error(data.error || 'Unable to place order.')
      }
      applyCartPayload(EMPTY_CART)
      return data.order
    },
    [authFetch, applyCartPayload, fetchCart]
  )

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        discountAmount,
        shippingFee,
        gstIncludedAmount,
        payableTotal,
        totalCount,
        appliedCoupon,
        couponWarning,
        couponLoading,
        couponError,
        setCouponError,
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
        applyCoupon,
        removeCoupon,
        placeOrder,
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
