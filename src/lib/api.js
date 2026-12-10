const rawApiUrl = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '')
  : ''

export const API_BASE = rawApiUrl || (import.meta.env.DEV ? 'http://localhost:5000' : '')

export function apiFetch(path, options = {}) {
  return fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
  })
}
