export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/
export const INDIAN_PINCODE_REGEX = /^[1-9]\d{5}$/
export const VALID_PREFERRED_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
export const VALID_ADDRESS_TYPES = ['HOME', 'WORK']

export function normalizeIndianPhone(rawPhone) {
  if (rawPhone === undefined || rawPhone === null) return null
  const trimmed = String(rawPhone).trim()
  if (!trimmed) return null
  return trimmed.replace(/[\s-]/g, '')
}
