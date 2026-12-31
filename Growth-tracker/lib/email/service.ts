// lib/email/service.ts
// High-level email service — combines templates + Resend client.
// Used by cron routes and the test-email API endpoint.

import { sendEmail, getTodayInTz, getCurrentHourInTz, getCurrentMinuteInTz } from '@/lib/email/client'
import { buildMorningTasksEmail } from '@/emails/morning-tasks'
import { buildWeeklyRecapEmail } from '@/emails/weekly-recap'
import { buildStreakReminderEmail } from '@/emails/streak-reminder'
import { getTasksForDate } from '@/lib/roadmap/data'
import type { RecapData } from '@/lib/recap/types'

const APP_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://productivityos.app'

// ─────────────────────────────────────────────────────────────
// Unsubscribe URL builder
// ─────────────────────────────────────────────────────────────

export function buildUnsubscribeUrl(token: string, type: 'morning' | 'recap' | 'reminder'): string {
  return `${APP_URL}/api/email/unsubscribe?token=${token}&type=${type}`
}

// ─────────────────────────────────────────────────────────────
// Send morning task email for one user
// ─────────────────────────────────────────────────────────────

export async function sendMorningTasksEmail(params: {
  email: string
  userName: string
  phase: string
  startDate: string
  unsubscribeToken: string
  currentStreak: number
}): Promise<{ success: boolean; error: string | null }> {
  const today = new Date().toISOString().slice(0, 10)
  const { tasks, weekFocus, weekNumber, dayName } = getTasksForDate(params.startDate, today)

  if (tasks.length === 0) {
    return { success: false, error: 'No tasks found for today' }
  }

  const displayDate = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  const { html, text, subject } = buildMorningTasksEmail({
    userName:        params.userName,
    phase:           params.phase,
    weekNumber,
    theme:           weekFocus.theme,
    focusAreas:      weekFocus.focusAreas,
    tasks,
    dayName:         dayName.charAt(0).toUpperCase() + dayName.slice(1),
    date:            displayDate,
    currentStreak:   params.currentStreak,
    unsubscribeUrl:  buildUnsubscribeUrl(params.unsubscribeToken, 'morning'),
    appUrl:          APP_URL,
  })

  return sendEmail({ to: params.email, subject, html, text, tags: [{ name: 'type', value: 'morning-tasks' }] })
}

// ─────────────────────────────────────────────────────────────
// Send weekly recap email for one user
// ─────────────────────────────────────────────────────────────

export async function sendWeeklyRecapEmail(params: {
  email: string
  userName: string
  weekStart: string
  weekEnd: string
  recap: RecapData
  currentStreak: number
  unsubscribeToken: string
}): Promise<{ success: boolean; error: string | null }> {
  const { html, text, subject } = buildWeeklyRecapEmail({
    userName:       params.userName,
    weekStart:      params.weekStart,
    weekEnd:        params.weekEnd,
    recap:          params.recap,
    currentStreak:  params.currentStreak,
    unsubscribeUrl: buildUnsubscribeUrl(params.unsubscribeToken, 'recap'),
    appUrl:         APP_URL,
  })

  return sendEmail({ to: params.email, subject, html, text, tags: [{ name: 'type', value: 'weekly-recap' }] })
}

// ─────────────────────────────────────────────────────────────
// Send streak reminder email for one user
// ─────────────────────────────────────────────────────────────

export async function sendStreakReminderEmail(params: {
  email: string
  userName: string
  currentStreak: number
  lastLogDate: string | null
  avgScore: number
  unsubscribeToken: string
}): Promise<{ success: boolean; error: string | null }> {
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  const { html, text, subject } = buildStreakReminderEmail({
    userName:       params.userName,
    currentStreak:  params.currentStreak,
    lastLogDate:    params.lastLogDate,
    todayDate:      today,
    avgScore:       params.avgScore,
    unsubscribeUrl: buildUnsubscribeUrl(params.unsubscribeToken, 'reminder'),
    appUrl:         APP_URL,
  })

  return sendEmail({ to: params.email, subject, html, text, tags: [{ name: 'type', value: 'streak-reminder' }] })
}

// ─────────────────────────────────────────────────────────────
// Check if a user's morning email should send now
// (matches their preferred hour in their timezone)
// ─────────────────────────────────────────────────────────────

export function shouldSendMorningEmail(params: {
  timezone: string
  morningHour: number
  morningMinute: number
  lastSentAt: string | null
}): boolean {
  const currentHour   = getCurrentHourInTz(params.timezone)
  const currentMinute = getCurrentMinuteInTz(params.timezone)
  const today         = getTodayInTz(params.timezone)

  // Must match the configured hour
  if (currentHour !== params.morningHour) return false

  // Must be within the right 15-min window
  if (Math.abs(currentMinute - params.morningMinute) > 14) return false

  // Must not have been sent today already
  if (params.lastSentAt) {
    const lastSentDate = params.lastSentAt.slice(0, 10)
    if (lastSentDate === today) return false
  }

  return true
}
