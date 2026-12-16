import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Loader2, Lock, MapPin, ShieldCheck, ShoppingBag, User, X, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatINR } from '../data/products'

const PREFERRED_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export function CustomerInfoGateModal() {
  const {
    user,
    isAuthenticated,
    sessionExpiredNotice,
    clearSessionExpiredNotice,
    login,
    register,
    saveAddress,
  } = useAuth()
  const { pendingAction, gateModalOpen, closeGateModal, resumePendingAction } = useCart()

  // 'register' | 'login' | 'address_only'
  const [mode, setMode] = useState('register')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    houseNo: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'HOME',
    preferredSize: '',
  })

  useEffect(() => {
    if (!gateModalOpen) return
    setError('')
    if (isAuthenticated) {
      setMode('address_only')
      setForm((prev) => ({
        ...prev,
        fullName: user?.fullName || prev.fullName,
        email: user?.email || prev.email,
        phone: user?.phone || prev.phone,
        preferredSize: user?.preferredSize || prev.preferredSize,
      }))
    } else {
      setMode(sessionExpiredNotice ? 'login' : 'register')
    }
  }, [gateModalOpen, isAuthenticated, sessionExpiredNotice, user])

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (error) setError('')
  }

  const validateAddressFields = () => {
    if (form.fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.'
    }
    const cleanPhone = form.phone.trim().replace(/[\s-]/g, '')
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return 'Please enter a valid 10-digit Indian mobile number starting with 6–9.'
    }
    if (!form.houseNo.trim()) return 'House / Flat No. is required.'
    if (!form.street.trim()) return 'Street / Area is required.'
    if (!form.city.trim()) return 'City is required.'
    if (!form.state.trim()) return 'State is required.'
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) {
      return 'Please enter a valid 6-digit Indian PIN code.'
    }
    return null
  }

  const handleQuickSignupAndResume = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    const addrError = validateAddressFields()
    if (addrError) {
      setError(addrError)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const regResult = await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        preferredSize: form.preferredSize || undefined,
      })

      await saveAddress(
        {
          fullName: form.fullName,
          phone: form.phone,
          houseNo: form.houseNo,
          street: form.street,
          landmark: form.landmark,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          addressType: form.addressType,
          preferredSize: form.preferredSize || undefined,
          isDefault: true,
        },
        regResult.token
      )

      await resumePendingAction(regResult.token)
    } catch (err) {
      setError(err.message || 'Could not complete your details.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExistingLogin = async (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const loginResult = await login({ email: form.email, password: form.password })
      const loggedUser = loginResult.user
      const hasAddress = Boolean(
        loggedUser?.hasAddress || (loginResult.addresses && loginResult.addresses.length > 0)
      )

      if (loggedUser?.fullName && loggedUser?.phone && hasAddress) {
        await resumePendingAction(loginResult.token)
      } else {
        setForm((prev) => ({
          ...prev,
          fullName: loggedUser?.fullName || prev.fullName,
          phone: loggedUser?.phone || prev.phone,
          preferredSize: loggedUser?.preferredSize || prev.preferredSize,
        }))
        setMode('address_only')
      }
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveAddressAndResume = async (e) => {
    e.preventDefault()
    const addrError = validateAddressFields()
    if (addrError) {
      setError(addrError)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await saveAddress({
        fullName: form.fullName,
        phone: form.phone,
        houseNo: form.houseNo,
        street: form.street,
        landmark: form.landmark,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        addressType: form.addressType,
        preferredSize: form.preferredSize || undefined,
        isDefault: true,
      })

      await resumePendingAction()
    } catch (err) {
      setError(err.message || 'Could not save delivery address.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {gateModalOpen && pendingAction && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
          onClick={closeGateModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl bg-[#0d0d0d] border border-white/[0.14] max-h-[92vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-[#0d0d0d]/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-white/[0.12] flex items-center justify-between">
              <div className="flex items-center gap-2">
                {pendingAction.intent === 'BUY_NOW' ? (
                  <Zap className="w-3.5 h-3.5 text-white" />
                ) : (
                  <ShoppingBag className="w-3.5 h-3.5 text-white" />
                )}
                <span className="text-[11px] uppercase tracking-[0.22em] text-white font-medium">
                  {mode === 'address_only'
                    ? 'AERVÈ Delivery Profile'
                    : 'AERVÈ Member Access'}
                </span>
              </div>
              <button
                type="button"
                onClick={closeGateModal}
                aria-label="Close customer details modal"
                className="text-[#A5A5A5] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {sessionExpiredNotice && !isAuthenticated && (
                <div className="mb-4 px-3.5 py-2.5 bg-[#151515] border border-white/[0.16] flex items-start gap-2.5 text-xs text-[#D4D4D4]">
                  <Clock className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <span>
                    Your 15-day AERVÈ session expired after inactivity. Sign in again to confirm your delivery details and resume your selection.
                  </span>
                </div>
              )}

              {!isAuthenticated && (
                <p className="mb-4 text-xs text-[#A5A5A5] leading-relaxed">
                  {pendingAction.intent === 'BUY_NOW'
                    ? 'Sign in or create an AERVÈ Member account to continue straight to checkout with your selected piece.'
                    : 'Sign in or create an AERVÈ Member account to reserve this piece in your bag.'}
                </p>
              )}
              {/* Pending Garment Preview Strip */}
              <div className="flex items-center gap-3.5 p-3 bg-[#151515] border border-white/[0.1]">
                <img
                  src={pendingAction.product.image}
                  alt={pendingAction.product.name}
                  className="w-12 h-16 object-cover bg-[#050505] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#A5A5A5]">
                    {pendingAction.intent === 'BUY_NOW'
                      ? 'Queued for Express Buy Now'
                      : 'Queued for Shopping Bag'}
                  </p>
                  <p className="text-sm font-medium text-white truncate mt-0.5">
                    {pendingAction.product.name}
                  </p>
                  <p className="text-xs text-[#A5A5A5] mt-0.5">
                    Size: <span className="text-white font-mono">{pendingAction.selectedSize}</span>
                    {' · '}
                    Color: <span className="text-white">{pendingAction.selectedColor}</span>
                    {' · '}
                    Qty: <span className="text-white font-mono">{pendingAction.quantity}</span>
                  </p>
                </div>
                <span className="text-sm font-semibold text-white shrink-0">
                  {formatINR(pendingAction.product.price * pendingAction.quantity)}
                </span>
              </div>

              {/* Mode Switch for Guest Users */}
              {mode !== 'address_only' && (
                <div className="mt-5 grid grid-cols-2 border border-white/[0.14] bg-[#050505] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register')
                      setError('')
                    }}
                    className={`py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      mode === 'register'
                        ? 'bg-white text-[#050505] font-semibold'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login')
                      setError('')
                      clearSessionExpiredNotice()
                    }}
                    className={`py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      mode === 'login'
                        ? 'bg-white text-[#050505] font-semibold'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Member Sign In
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 px-3.5 py-2.5 bg-red-500/10 border border-red-400/30 text-xs text-red-300">
                  {error}
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleExistingLogin} noValidate className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={updateField('email')}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={updateField('password')}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {submitting
                        ? 'Signing In...'
                        : pendingAction.intent === 'BUY_NOW'
                        ? 'Sign In & Continue to Checkout'
                        : 'Sign In & Add to Bag'}
                    </span>
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-[10px] text-[#7e7e7e]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Your session &amp; saved address remain active for 15 days of activity.</span>
                  </p>
                </form>
              ) : (
                <form
                  onSubmit={
                    mode === 'address_only'
                      ? handleSaveAddressAndResume
                      : handleQuickSignupAndResume
                  }
                  noValidate
                  className="mt-5 space-y-5"
                >
                  {/* Section 1: Personal Info */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <User className="w-3.5 h-3.5 text-[#A5A5A5]" />
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                        1. Personal Info
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={updateField('fullName')}
                          placeholder="Full Name *"
                          className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                        />
                      </div>
                      <div>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={updateField('phone')}
                          placeholder="10-Digit Mobile (e.g. 9876543210) *"
                          className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                        />
                      </div>

                      {mode === 'register' && (
                        <>
                          <div>
                            <input
                              type="email"
                              value={form.email}
                              onChange={updateField('email')}
                              placeholder="Email Address *"
                              className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <input
                              type="password"
                              value={form.password}
                              onChange={updateField('password')}
                              placeholder="Create Password (min 6 chars) *"
                              className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Section 2: Delivery Address */}
                  <div className="pt-4 border-t border-white/[0.08]">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#A5A5A5]" />
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                          2. Delivery Address
                        </h3>
                      </div>

                      <div className="inline-flex border border-white/[0.16] bg-[#050505]">
                        {['HOME', 'WORK'].map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, addressType: type }))}
                            className={`px-2.5 py-1 text-[10px] font-mono uppercase transition-colors ${
                              form.addressType === type
                                ? 'bg-white text-[#050505] font-semibold'
                                : 'text-[#A5A5A5] hover:text-white'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={form.houseNo}
                        onChange={updateField('houseNo')}
                        placeholder="House / Flat No. *"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                      <input
                        type="text"
                        value={form.street}
                        onChange={updateField('street')}
                        placeholder="Street / Area *"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                      <input
                        type="text"
                        value={form.landmark}
                        onChange={updateField('landmark')}
                        placeholder="Landmark (Optional)"
                        className="w-full sm:col-span-2 px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                      <input
                        type="text"
                        value={form.city}
                        onChange={updateField('city')}
                        placeholder="City *"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={form.state}
                          onChange={updateField('state')}
                          placeholder="State *"
                          className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                        />
                        <input
                          type="text"
                          maxLength={6}
                          value={form.pincode}
                          onChange={updateField('pincode')}
                          placeholder="PIN Code *"
                          className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Fashion Preference (Optional) */}
                  <div className="pt-4 border-t border-white/[0.08]">
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                        3. Preferred Size <span className="text-[#A5A5A5] font-normal">(Optional)</span>
                      </h3>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {PREFERRED_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              preferredSize: p.preferredSize === sz ? '' : sz,
                            }))
                          }
                          className={`py-2 text-xs font-mono border transition-colors ${
                            form.preferredSize === sz
                              ? 'bg-white text-[#050505] border-white font-semibold'
                              : 'bg-[#050505] text-[#A5A5A5] border-white/[0.14] hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {submitting
                        ? 'Saving & Adding...'
                        : pendingAction.intent === 'BUY_NOW'
                        ? 'Save Details & Proceed to Checkout'
                        : 'Save Details & Add to Bag'}
                    </span>
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[10px] text-[#7e7e7e]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Saved securely to your AERVÈ Member profile for 15 days of uninterrupted shopping.</span>
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
