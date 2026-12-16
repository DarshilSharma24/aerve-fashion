const rawApiUrl = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '')
  : ''

export const API_BASE = rawApiUrl || (import.meta.env.DEV ? 'http://localhost:5000' : '')

const GUEST_SID_KEY = 'aerve_guest_sid_v1'

export function getOrCreateGuestSessionId() {
  try {
    let sid = localStorage.getItem(GUEST_SID_KEY)
    if (!sid) {
      sid =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? `guest_${crypto.randomUUID()}`
          : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(GUEST_SID_KEY, sid)
    }
    return sid
  } catch {
    return null
  }
}

export function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) }
  const guestSid = getOrCreateGuestSessionId()
  if (guestSid && !headers['x-session-id']) {
    headers['x-session-id'] = guestSid
  }

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })
}
