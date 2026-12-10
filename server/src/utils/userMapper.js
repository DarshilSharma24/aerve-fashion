/**
 * Strips sensitive fields (like passwordHash) before returning user objects in JSON.
 */
export function formatSafeUser(user, extra = {}) {
  if (!user) return null
  const addressesCount =
    typeof extra.addressesCount === 'number'
      ? extra.addressesCount
      : Array.isArray(user.addresses)
      ? user.addresses.length
      : undefined

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone ?? null,
    preferredSize: user.preferredSize ?? null,
    role: user.role,
    hasAddress: typeof addressesCount === 'number' ? addressesCount > 0 : false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
