import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

const AuthContext = createContext(null)
const TOKEN_STORAGE_KEY = 'aerve_auth_token_v1'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState('login')

  const persistToken = useCallback((nextToken) => {
    setToken(nextToken)
    try {
      if (nextToken) {
        localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const authFetch = useCallback(
    async (path, options = {}, overrideToken) => {
      const activeToken = overrideToken ?? token
      const headers = {
        ...(options.headers || {}),
      }
      if (activeToken && !headers.Authorization) {
        headers.Authorization = `Bearer ${activeToken}`
      }
      if (options.body && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json'
      }

      return apiFetch(path, {
        ...options,
        headers,
      })
    },
    [token]
  )

  const fetchAddresses = useCallback(
    async (overrideToken) => {
      const activeToken = overrideToken ?? token
      if (!activeToken && !user) {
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
        return list
      } catch {
        setAddresses([])
        return []
      }
    },
    [authFetch, token, user]
  )

  const fetchCurrentUser = useCallback(
    async (overrideToken) => {
      try {
        const res = await authFetch('/api/auth/me', { method: 'GET' }, overrideToken)
        if (!res.ok) {
          setUser(null)
          setAddresses([])
          if (res.status === 401 && (overrideToken ?? token)) {
            persistToken(null)
          }
          return null
        }

        const data = await res.json()
        const nextUser = data.user || null
        setUser(nextUser)
        if (nextUser) {
          await fetchAddresses(overrideToken)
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
    [authFetch, fetchAddresses, persistToken, token]
  )

  useEffect(() => {
    fetchCurrentUser()
  }, [fetchCurrentUser])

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
    setUser(data.user)
    const nextAddresses = await fetchAddresses(data.token)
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
    setUser(data.user)
    setAddresses([])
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

    if (data.user) {
      setUser(data.user)
    }
    const nextAddresses = await fetchAddresses(overrideToken)
    return { address: data.address, user: data.user, addresses: nextAddresses }
  }

  const logout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      persistToken(null)
      setUser(null)
      setAddresses([])
    }
  }

  const openAuthModal = (tab = 'login') => {
    setModalTab(tab)
    setModalOpen(true)
  }

  const closeAuthModal = () => setModalOpen(false)

  const hasCompletedCustomerInfo = Boolean(
    user && user.fullName && user.phone && (user.hasAddress || addresses.length > 0)
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        addresses,
        loading,
        isAuthenticated: Boolean(user),
        hasCompletedCustomerInfo,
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
