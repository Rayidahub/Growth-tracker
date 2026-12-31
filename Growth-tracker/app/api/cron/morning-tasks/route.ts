// app/api/cron/morning-tasks/route.ts
// Called every hour by Vercel Cron (and pg_cron as fallback).
// Finds all users whose morning email should fire this hour,
// sends their task digest, and updates last_morning_sent_at.

import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendMorningTasksEmail, shouldSendMorningEmail } from '@/lib/email/service'

export const maxDuration = 300 // 5 min for batch sends

// Validates the request came from Vercel or pg_cron (not the public)
function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) return false

  // Vercel sets this header automatically for cron jobs
  const authHeader = request.headers.get('authorization')
  if (authHeader === `Bearer ${cronSecret}`) return true

  // pg_cron passes it as a custom header
  const customHeader = request.headers.get('x-cron-secret')
  if (customHeader === cronSecret) return true

  return false
}

export async function GET(request: NextRequest) {
  return handler(request)
}
export async function POST(request: NextRequest) {
  return handler(request)
}

async function handler(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()

  // Get all users with morning emails enabled
  const { data: prefs, error } = await supabase
    .from('email_preferences')
    .select(`
      user_id,
      morning_send_hour,
      morning_send_minute,
      timezone,
      unsubscribe_token,
      last_morning_sent_at,
      profiles (
        id,
        email,
        full_name,
        current_phase,
        start_date
      )
    `)
    .eq('morning_tasks_enabled', true)

  if (error) {
    console.error('[Cron/MorningTasks] DB error:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results = { sent: 0, skipped: 0, failed: 0, errors: [] as string[] }

  for (const pref of prefs ?? []) {
    const profile = Array.isArray(pref.profiles) ? pref.profiles[0] : pref.profiles
    if (!profile?.email || !profile?.start_date) {
      results.skipped++
      continue
    }

    // Check if this user's email should send now
    const shouldSend = shouldSendMorningEmail({
      timezone:      pref.timezone,
      morningHour:   pref.morning_send_hour,
      morningMinute: pref.morning_send_minute,
      lastSentAt:    pref.last_morning_sent_at,
    })

    if (!shouldSend) {
      results.skipped++
      continue
    }

    // Compute streak for this user
    const { data: recentLogs } = await supabase
      .from('daily_logs')
      .select('log_date')
      .eq('user_id', pref.user_id)
      .order('log_date', { ascending: false })
      .limit(30)

    let streak = 0
    const today = new Date().toISOString().slice(0, 10)
    const logDates = new Set((recentLogs ?? []).map((l: any) => l.log_date))
    for (let i = 0; i < 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const ds = d.toISOString().slice(0, 10)
      if (logDates.has(ds) || (i === 0 && !logDates.has(ds))) {
        if (i === 0 && !logDates.has(ds)) break
        streak++
      } else break
    }

    const { success, error: sendError } = await sendMorningTasksEmail({
      email:            profile.email,
      userName:         profile.full_name || profile.email,
      phase:            profile.current_phase ?? 'Phase 1',
      startDate:        profile.start_date,
      unsubscribeToken: pref.unsubscribe_token,
      currentStreak:    streak,
    })

    if (success) {
      // Update last sent timestamp
      await supabase
        .from('email_preferences')
        .update({ last_morning_sent_at: new Date().toISOString() })
        .eq('user_id', pref.user_id)
      results.sent++
    } else {
      results.failed++
      results.errors.push(`${profile.email}: ${sendError}`)
    }
  }

  console.log('[Cron/MorningTasks] Done:', results)
  return NextResponse.json({ ok: true, ...results })
}
