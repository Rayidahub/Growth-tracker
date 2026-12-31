// lib/auth/adminSession.ts
// Enterprise-grade strict session timeout management for administrative portals

import crypto from 'crypto'
import type { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'

// NIST SP 800-63B & OWASP ASVS recommendation: 15 minutes idle timeout for privileged admin sessions
export const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000 // 15 minutes
export const ADMIN_WARNING_THRESHOLD_MS = 2 * 60 * 1000 // 2 minutes countdown warning before lockout
export const ADMIN_MAX_LIFETIME_MS = 4 * 60 * 60 * 1000 // 4 hours maximum absolute session duration

export const ADMIN_SESSION_COOKIE = 'growthos_admin_session'

const SECRET =
  process.env.CRON_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'growthos-secure-admin-session-signing-key-2026'

export interface AdminSessionPayload {
  userId: string
  email: string
  issuedAt: number
  lastActivity: number
}

function sign(data: string): string {
  return crypto.createHmac('sha256', SECRET).update(data).digest('hex')
}

/**
 * Creates a cryptographically signed admin session token with timestamp tracking
 */
export function createAdminSessionToken(
  userId: string,
  email: string,
  lastActivity?: number
): string {
  const now = Date.now()
  const payload: AdminSessionPayload = {
    userId,
    email,
    issuedAt: now,
    lastActivity: lastActivity || now,
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = sign(payloadB64)
  return `${payloadB64}.${signature}`
}

/**
 * Validates token signature, idle inactivity, and absolute session lifetime
 */
export function validateAdminSessionToken(token: string): {
  valid: boolean
  payload?: AdminSessionPayload
  reason?: 'expired' | 'max_lifetime' | 'tampered' | 'invalid'
  remainingIdleMs?: number
} {
  if (!token || !token.includes('.')) {
    return { valid: false, reason: 'invalid' }
  }

  const [payloadB64, signature] = token.split('.')
  const expectedSignature = sign(payloadB64)

  const sigBuffer = Buffer.from(signature)
  const expBuffer = Buffer.from(expectedSignature)

  if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
    return { valid: false, reason: 'tampered' }
  }

  try {
    const payload: AdminSessionPayload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    )
    const now = Date.now()
    const idleElapsed = now - payload.lastActivity
    const lifetimeElapsed = now - payload.issuedAt

    // Check idle inactivity timeout (15 mins)
    if (idleElapsed > ADMIN_IDLE_TIMEOUT_MS) {
      return { valid: false, payload, reason: 'expired' }
    }

    // Check absolute lifetime (4 hours)
    if (lifetimeElapsed > ADMIN_MAX_LIFETIME_MS) {
      return { valid: false, payload, reason: 'max_lifetime' }
    }

    const remainingIdleMs = Math.max(0, ADMIN_IDLE_TIMEOUT_MS - idleElapsed)

    return { valid: true, payload, remainingIdleMs }
  } catch (err) {
    return { valid: false, reason: 'invalid' }
  }
}

/**
 * Cookie options for the secure admin session cookie
 */
export const ADMIN_COOKIE_OPTIONS = {
  name: ADMIN_SESSION_COOKIE,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: Math.floor(ADMIN_MAX_LIFETIME_MS / 1000),
}
