// lib/email/client.ts
// Resend client singleton + core send utility.
// All email sending goes through sendEmail() — never call Resend directly.

import { Resend } from 'resend'

// ─────────────────────────────────────────────────────────────
// Client singleton
// ─────────────────────────────────────────────────────────────

let _resend: Resend | null = null

function getResend(): Resend {
  if (!_resend) {
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error('RESEND_API_KEY is not set in environment variables')
    _resend = new Resend(key)
  }
  return _resend
}

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface SendEmailOptions {
  to: string
  subject: string
  html: string
  text?: string       // plain-text fallback
  replyTo?: string
  tags?: Array<{ name: string; value: string }>
}

export interface SendEmailResult {
  success: boolean
  messageId: string | null
  error: string | null
}

// ─────────────────────────────────────────────────────────────
// Core send function
// ─────────────────────────────────────────────────────────────

const FROM_ADDRESS = process.env.EMAIL_FROM_ADDRESS ?? 'ProductivityOS <noreply@updates.productivityos.app>'
const FROM_DOMAIN  = process.env.EMAIL_FROM_DOMAIN  ?? 'updates.productivityos.app'

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
  try {
    const resend = getResend()
    const { data, error } = await resend.emails.send({
      from:     FROM_ADDRESS,
      to:       opts.to,
      subject:  opts.subject,
      html:     opts.html,
      text:     opts.text,
      replyTo:  opts.replyTo,
      tags:     opts.tags,
    })

    if (error) {
      console.error('[Email] Resend error:', error)
      return { success: false, messageId: null, error: error.message }
    }

    return { success: true, messageId: data?.id ?? null, error: null }
  } catch (err: any) {
    console.error('[Email] Unexpected error:', err.message)
    return { success: false, messageId: null, error: err.message }
  }
}

// ─────────────────────────────────────────────────────────────
// Timezone helpers
// ─────────────────────────────────────────────────────────────

/** Returns the current hour (0-23) in a given IANA timezone */
export function getCurrentHourInTz(timezone: string): number {
  try {
    const now = new Date()
    const formatted = now.toLocaleString('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      hour12: false,
    })
    return parseInt(formatted, 10)
  } catch {
    return new Date().getUTCHours()
  }
}

/** Returns today's date in YYYY-MM-DD format for a given timezone */
export function getTodayInTz(timezone: string): string {
  try {
    const now = new Date()
    const parts = now.toLocaleDateString('en-CA', { timeZone: timezone }).split('/')
    // en-CA gives YYYY-MM-DD format
    return now.toLocaleDateString('en-CA', { timeZone: timezone })
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

/** Returns the current minute (0-59) in a given IANA timezone */
export function getCurrentMinuteInTz(timezone: string): number {
  try {
    const now = new Date()
    const formatted = now.toLocaleString('en-US', {
      timeZone: timezone,
      minute: 'numeric',
    })
    return parseInt(formatted, 10)
  } catch {
    return new Date().getUTCMinutes()
  }
}

export { FROM_DOMAIN }
