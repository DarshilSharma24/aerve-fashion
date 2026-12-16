import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock, LogOut, Mail, MapPin, Phone, Shield, X, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

export function AuthModal() {
  const {
    user,
    addresses,
    loading,
    sessionExpiredNotice,
    login,
    register,
    logout,
    modalOpen,
    modalTab,
    setModalTab,
    closeAuthModal,
  } = useAuth()
  const { totalCount } = useCart()
  const { wishlistCount } = useWishlist()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
  }, [modalTab, modalOpen])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (error) setError('')
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await login({ email: form.email, password: form.password })
      setForm({ fullName: '', email: '', phone: '', password: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    if (form.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.trim().replace(/[\s-]/g, ''))) {
      setError('Phone must be a 10-digit Indian mobile number starting with 6–9.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      setForm({ fullName: '', email: '', phone: '', password: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    setSubmitting(true)
    try {
      await logout()
      closeAuthModal()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#101010] border border-white/[0.14] p-6 sm:p-7"
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.12]">
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#A5A5A5]">
                {user ? 'Member Profile' : 'AERVÈ Member Access'}
              </span>
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close account modal"
                className="text-[#A5A5A5] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs uppercase tracking-[0.18em] text-[#A5A5A5]">
                <Loader2 className="w-5 h-5 animate-spin text-white" />
                <span>Verifying session...</span>
              </div>
            ) : user ? (
              /* Authenticated Member Profile View */
              <div className="mt-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 bg-[#171717] border border-white/[0.2] flex items-center justify-center text-sm font-semibold uppercase tracking-wider text-white">
                    {user.fullName
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-medium text-white truncate">{user.fullName}</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5]">
                      <Shield className="w-3 h-3" />
                      {user.role}
                    </span>
                  </div>
                </div>

                <div className="mt-5 bg-[#0a0a0a] border border-white/[0.1] divide-y divide-white/[0.08] text-xs">
                  <div className="px-4 py-3 flex items-center gap-3 text-[#E5E5E5]">
                    <Mail className="w-3.5 h-3.5 text-[#A5A5A5] shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center gap-3 text-[#E5E5E5]">
                    <Phone className="w-3.5 h-3.5 text-[#A5A5A5] shrink-0" />
                    <span>{user.phone ? `+91 ${user.phone}` : 'No mobile added'}</span>
                  </div>
                  {addresses.length > 0 && (
                    <div className="px-4 py-3 flex items-start gap-3 text-[#E5E5E5]">
                      <MapPin className="w-3.5 h-3.5 text-[#A5A5A5] shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        {addresses[0].houseNo}, {addresses[0].street}, {addresses[0].city} —{' '}
                        {addresses[0].pincode}
                      </span>
                    </div>
                  )}
                  <div className="px-4 py-3 flex items-center gap-3 text-[#A5A5A5]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>15-day rolling member session active</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <Link
                    to="/wishlist"
                    onClick={closeAuthModal}
                    className="py-2.5 px-4 border border-white/[0.18] text-center text-xs uppercase tracking-[0.16em] text-white hover:bg-white/10 transition-colors"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    to="/cart"
                    onClick={closeAuthModal}
                    className="py-2.5 px-4 border border-white/[0.18] text-center text-xs uppercase tracking-[0.16em] text-white hover:bg-white/10 transition-colors"
                  >
                    Bag ({totalCount})
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={submitting}
                  className="mt-3 w-full py-3 px-4 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <LogOut className="w-3.5 h-3.5" />
                  )}
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              /* Login / Register Tabs */
              <div className="mt-5">
                {sessionExpiredNotice && (
                  <div className="mb-4 px-3.5 py-2.5 bg-[#151515] border border-white/[0.16] text-xs text-[#D4D4D4]">
                    Your 15-day AERVÈ session expired after inactivity. Sign in again to continue.
                  </div>
                )}

                <div className="grid grid-cols-2 border border-white/[0.14] bg-[#050505] p-1">
                  <button
                    type="button"
                    onClick={() => setModalTab('login')}
                    className={`py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      modalTab === 'login'
                        ? 'bg-white text-[#050505] font-semibold'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('register')}
                    className={`py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      modalTab === 'register'
                        ? 'bg-white text-[#050505] font-semibold'
                        : 'text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {error && (
                  <div className="mt-4 px-3.5 py-2.5 bg-red-500/10 border border-red-400/30 text-xs text-red-300">
                    {error}
                  </div>
                )}

                {modalTab === 'login' ? (
                  <form onSubmit={handleLoginSubmit} noValidate className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="auth-login-email"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="auth-login-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange('email')}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-login-password"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Password
                      </label>
                      <input
                        id="auth-login-password"
                        type="password"
                        autoComplete="current-password"
                        value={form.password}
                        onChange={handleChange('password')}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} noValidate className="mt-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="auth-reg-name"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-reg-name"
                        type="text"
                        autoComplete="name"
                        value={form.fullName}
                        onChange={handleChange('fullName')}
                        placeholder="Aarav Mehta"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-email"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="auth-reg-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange('email')}
                        placeholder="aarav@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-phone"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Mobile (Optional, 10-digit IN)
                      </label>
                      <input
                        id="auth-reg-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange('phone')}
                        placeholder="9876543210"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-password"
                        className="block text-[10px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-1.5"
                      >
                        Password
                      </label>
                      <input
                        id="auth-reg-password"
                        type="password"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={handleChange('password')}
                        placeholder="Minimum 6 characters"
                        className="w-full px-3.5 py-2.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
