import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { apiFetch } from '../lib/api'

const AuthContext = createContext(null)
const TOKEN_STORAGE_KEY = 'aerve_auth_token_v1'
const LAST_ACTIVE_STORAGE_KEY = 'aerve_last_active_v1'
const PROFILE_SNAPSHOT_KEY = 'aerve_member_snapshot_v1'

export const SESSION_INACTIVITY_DAYS = 15
export const SESSION_INACTIVITY_MS = SESSION_INACTIVITY_DAYS * 24 * 60 * 60 * 1000
const HEARTBEAT_THROTTLE_MS = 10 * 60 * 1000
const LOCAL_TOUCH_THROTTLE_MS = 60 * 1000

function readStoredLastActive() {
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_STORAGE_KEY)
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  } catch {
    return null
  }
}

function isStoredSessionIdleExpired() {
  const lastActive = readStoredLastActive()
  if (!lastActive) return false
  return Date.now() - lastActive > SESSION_INACTIVITY_MS
}

function readCachedSnapshot() {
  try {
    if (isStoredSessionIdleExpired()) return { user: null, addresses: [] }
    const raw = localStorage.getItem(PROFILE_SNAPSHOT_KEY)
    if (!raw) return { user: null, addresses: [] }
    const parsed = JSON.parse(raw)
    return {
      user: parsed?.user || null,
      addresses: Array.isArray(parsed?.addresses) ? parsed.addresses : [],
    }
  } catch {
    return { user: null, addresses: [] }
  }
}

export function AuthProvider({ children }) {
  const initialSnapshot = readCachedSnapshot()

  const [token, setToken] = useState(() => {
    try {
      if (isStoredSessionIdleExpired()) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(LAST_ACTIVE_STORAGE_KEY)
        localStorage.removeItem(PROFILE_SNAPSHOT_KEY)
        return null
      }
      return localStorage.getItem(TOKEN_STORAGE_KEY) || null
    } catch {
      return null
    }
  })

  const [user, setUser] = useState(() => (token ? initialSnapshot.user : null))
  const [addresses, setAddresses] = useState(() => (token ? initialSnapshot.addresses : []))
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState('login')
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(() => {
    try {
      const hadToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
      return hadToken && isStoredSessionIdleExpired()
    } catch {
      return false
    }
  })

  const lastLocalTouchRef = useRef(0)
  const lastHeartbeatRef = useRef(0)

  const persistSnapshot = useCallback((nextUser, nextAddresses) => {
    try {
      if (nextUser) {
        localStorage.setItem(
          PROFILE_SNAPSHOT_KEY,
          JSON.stringify({
            user: nextUser,
            addresses: Array.isArray(nextAddresses) ? nextAddresses : [],
          })
        )
      } else {
        localStorage.removeItem(PROFILE_SNAPSHOT_KEY)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const touchLastActive = useCallback((timestampMs = Date.now()) => {
    lastLocalTouchRef.current = timestampMs
    try {
      localStorage.setItem(LAST_ACTIVE_STORAGE_KEY, String(timestampMs))
    } catch {
      // ignore storage errors
    }
  }, [])

  const persistToken = useCallback(
    (nextToken) => {
      setToken(nextToken)
      try {
        if (nextToken) {
          localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
          touchLastActive(Date.now())
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          localStorage.removeItem(LAST_ACTIVE_STORAGE_KEY)
          localStorage.removeItem(PROFILE_SNAPSHOT_KEY)
        }
      } catch {
        // ignore storage errors
      }
    },
    [touchLastActive]
  )

  const expireSessionLocally = useCallback(
    ({ showNotice = true } = {}) => {
      persistToken(null)
      setUser(null)
      setAddresses([])
      if (showNotice) {
        setSessionExpiredNotice(true)
      }
    },
    [persistToken]
  )

  const ensureActiveSession = useCallback(() => {
    if (isStoredSessionIdleExpired()) {
      expireSessionLocally({ showNotice: true })
      return false
    }
    return Boolean(user || token)
  }, [expireSessionLocally, token, user])

  const authFetch = useCallback(
    async (path, options = {}, overrideToken) => {
      if (!overrideToken && isStoredSessionIdleExpired()) {
        expireSessionLocally({ showNotice: true })
      }

      const activeToken =
        overrideToken ??
        (isStoredSessionIdleExpired() ? null : token)

      const headers = {
        ...(options.headers || {}),
      }
      if (activeToken && !headers.Authorization) {
        headers.Authorization = `Bearer ${activeToken}`
      }
      if (options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json'
      }

      const response = await apiFetch(path, {
        ...options,
        headers,
      })

      const refreshedHeaderToken = response.headers?.get?.('x-aerve-token')
      if (refreshedHeaderToken) {
        persistToken(refreshedHeaderToken)
      } else if (activeToken && response.ok) {
        touchLastActive(Date.now())
      }

      if (response.status === 401 && activeToken && path !== '/api/auth/login' && path !== '/api/auth/register') {
        expireSessionLocally({ showNotice: true })
      }

      return response
    },
    [expireSessionLocally, persistToken, token, touchLastActive]
  )

  const fetchAddresses = useCallback(
    async (overrideToken, userSnapshot = null) => {
      const activeToken = overrideToken ?? token
      if (!activeToken && !user && !userSnapshot) {
        setAddresses([])
        return []
      }
      try {
        const res = await authFetch('/api/addresses', { method: 'GET' }, overrideToken)
        if (!res.ok) {
          setAddresses([])
          return []
        }
        const data = await res.json()
        const list = Array.isArray(data.addresses) ? data.addresses : []
        setAddresses(list)
        if (userSnapshot || user) {
          persistSnapshot(userSnapshot || user, list)
        }
        return list
      } catch {
        setAddresses([])
        return []
      }
    },
    [authFetch, persistSnapshot, token, user]
  )

  const fetchCurrentUser = useCallback(
    async (overrideToken) => {
      if (!overrideToken && isStoredSessionIdleExpired()) {
        expireSessionLocally({ showNotice: true })
        setLoading(false)
        return null
      }

      try {
        const res = await authFetch('/api/auth/me', { method: 'GET' }, overrideToken)
        if (!res.ok) {
          const hadToken = Boolean(overrideToken ?? token)
          setUser(null)
          setAddresses([])
          if (res.status === 401 && hadToken) {
            expireSessionLocally({ showNotice: true })
          }
          return null
        }

        const data = await res.json()
        const nextUser = data.user || null
        if (data.token) {
          persistToken(data.token)
        } else if (nextUser) {
          touchLastActive(Date.now())
        }
        setUser(nextUser)
        setSessionExpiredNotice(false)
        if (nextUser) {
          await fetchAddresses(data.token || overrideToken, nextUser)
        }
        return nextUser
      } catch {
        setUser(null)
        setAddresses([])
        return null
      } finally {
        setLoading(false)
      }
    },
    [authFetch, expireSessionLocally, fetchAddresses, persistToken, token, touchLastActive]
  )

  useEffect(() => {
    fetchCurrentUser()
    // Run on initial mount and whenever token resets externally
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the 15-day rolling activity window fresh on real browsing activity
  useEffect(() => {
    if (!user && !token) return undefined

    const handleActivity = () => {
      if (isStoredSessionIdleExpired()) {
        expireSessionLocally({ showNotice: true })
        return
      }

      const now = Date.now()
      if (now - lastLocalTouchRef.current >= LOCAL_TOUCH_THROTTLE_MS) {
        touchLastActive(now)
      }

      if (now - lastHeartbeatRef.current >= HEARTBEAT_THROTTLE_MS) {
        lastHeartbeatRef.current = now
        authFetch('/api/auth/heartbeat', { method: 'POST' })
          .then(async (res) => {
            if (!res.ok) return
            const data = await res.json().catch(() => ({}))
            if (data.token) {
              persistToken(data.token)
            }
          })
          .catch(() => {})
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleActivity()
      }
    }

    window.addEventListener('pointerdown', handleActivity, { passive: true })
    window.addEventListener('keydown', handleActivity, { passive: true })
    window.addEventListener('focus', handleActivity)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.removeEventListener('pointerdown', handleActivity)
      window.removeEventListener('keydown', handleActivity)
      window.removeEventListener('focus', handleActivity)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [authFetch, expireSessionLocally, persistToken, token, touchLastActive, user])

  const login = async ({ email, password }) => {
    const res = await authFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'Unable to sign in.')
    }

    if (data.token) persistToken(data.token)
    setSessionExpiredNotice(false)
    setUser(data.user)
    const nextAddresses = await fetchAddresses(data.token, data.user)
    return { user: data.user, token: data.token, addresses: nextAddresses }
  }

  const register = async ({ fullName, email, phone, password, preferredSize }) => {
    const res = await authFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, phone, password, preferredSize }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'Unable to create account.')
    }

    if (data.token) persistToken(data.token)
    setSessionExpiredNotice(false)
    setUser(data.user)
    setAddresses([])
    persistSnapshot(data.user, [])
    return { user: data.user, token: data.token, addresses: [] }
  }

  const saveAddress = async (addressPayload, overrideToken) => {
    const res = await authFetch(
      '/api/addresses',
      {
        method: 'POST',
        body: JSON.stringify(addressPayload),
      },
      overrideToken
    )

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save delivery address.')
    }

    const updatedUser = data.user || user
    if (data.user) {
      setUser(data.user)
    }
    const nextAddresses = await fetchAddresses(overrideToken, updatedUser)
    return { address: data.address, user: updatedUser, addresses: nextAddresses }
  }

  const logout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      expireSessionLocally({ showNotice: false })
      setSessionExpiredNotice(false)
    }
  }

  const openAuthModal = (tab = 'login') => {
    setModalTab(tab)
    setModalOpen(true)
  }

  const closeAuthModal = () => setModalOpen(false)

  const hasCompletedCustomerInfo = Boolean(
    user &&
      !isStoredSessionIdleExpired() &&
      user.fullName &&
      user.phone &&
      (user.hasAddress || addresses.length > 0)
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        addresses,
        loading,
        isAuthenticated: Boolean(user && !isStoredSessionIdleExpired()),
        hasCompletedCustomerInfo,
        sessionExpiredNotice,
        clearSessionExpiredNotice: () => setSessionExpiredNotice(false),
        ensureActiveSession,
        authFetch,
        login,
        register,
        saveAddress,
        logout,
        refreshProfile: fetchCurrentUser,
        refreshAddresses: fetchAddresses,
        modalOpen,
        modalTab,
        setModalTab,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
