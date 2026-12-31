// lib/auth/admin.ts
// Helper to determine administrator privileges across the platform

export function isUserAdmin(email?: string | null, appMetadata?: any): boolean {
  if (!email) return false

  const configuredAdminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

  const defaultAdminEmails = [
    'rayidaweb@gmail.com',
    'proxzysubscription01@gmail.com',
    'rayidatech@gmail.com',
  ]

  const allAdminEmails = new Set([...defaultAdminEmails, ...configuredAdminEmails])

  if (allAdminEmails.has(email.toLowerCase())) {
    return true
  }

  if (appMetadata?.role === 'admin') {
    return true
  }

  return false
}

export const isAdminEmail = isUserAdmin

