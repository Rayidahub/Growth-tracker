// app/api/cron/streak-reminder/route.ts
// Runs daily at 19:00 UTC.
// Checks every user who hasn't logged today and sends a streak reminder.

import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendStreakReminderEmail } from '@/lib/email/service'

export const maxDuration = 300

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret) return false
  const auth   = request.headers.get('authorization')
  const custom = request.headers.get('x-cron-secret')
  return auth === `Bearer ${cronSecret}` || custom === cronSecret
}

export async function GET(request: NextRequest) { return handler(request) }
export async function POST(request: NextRequest) { return handler(request) }

async function handler(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const today    = new Date().toISOString().slice(0, 10)

  // Get all users with streak reminders enabled
  const { data: prefs, error } = await supabase
    .from('email_preferences')
    .select(`
      user_id,
      unsubscribe_token,
      last_reminder_sent_at,
      profiles (
        id, email, full_name
      )
    `)
    .eq('streak_reminder_enabled', true)

  if (error) {
    console.error('[Cron/StreakReminder] DB error:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results = { sent: 0, skipped: 0, failed: 0 }

  for (const pref of prefs ?? []) {
    const profile = Array.isArray(pref.profiles) ? pref.profiles[0] : pref.profiles
    if (!profile?.email) { results.skipped++; continue }

    // Don't remind if already reminded today
    if (pref.last_reminder_sent_at?.slice(0, 10) === today) {
      results.skipped++; continue
    }

    // Check if user already logged today — if so, skip
    const { data: todayLog } = await supabase
      .from('daily_logs')
      .select('id')
      .eq('user_id', pref.user_id)
      .eq('log_date', today)
      .maybeSingle()

    if (todayLog) { results.skipped++; continue }

    // Compute streak and stats
    const { data: recentLogs } = await supabase
      .from('daily_logs')
      .select('log_date, total_score')
      .eq('user_id', pref.user_id)
      .order('log_date', { ascending: false })
      .limit(30)

    let streak    = 0
    let avgScore  = 0
    const logs    = recentLogs ?? []
    const logDates = new Set(logs.map((l: any) => l.log_date))

    // Calculate streak (excluding today since they haven't logged)
    for (let i = 1; i <= 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const ds = d.toISOString().slice(0, 10)
      if (logDates.has(ds)) streak++
      else break
    }

    if (logs.length > 0) {
      avgScore = Math.round(
        logs.reduce((s: number, l: any) => s + l.total_score, 0) / logs.length
      )
    }

    const lastLogDate = logs[0]?.log_date ?? null

    const { success } = await sendStreakReminderEmail({
      email:            profile.email,
      userName:         profile.full_name || profile.email,
      currentStreak:    streak,
      lastLogDate,
      avgScore,
      unsubscribeToken: pref.unsubscribe_token,
    })

    if (success) {
      await supabase
        .from('email_preferences')
        .update({ last_reminder_sent_at: new Date().toISOString() })
        .eq('user_id', pref.user_id)
      results.sent++
    } else {
      results.failed++
    }
  }

  console.log('[Cron/StreakReminder] Done:', results)
  return NextResponse.json({ ok: true, ...results })
}
