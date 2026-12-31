// app/api/cron/weekly-recap/route.ts
// Runs every Monday at 8:00 UTC.
// Sends last week's AI recap to all users who have one generated.
// If no recap exists for last week, skips the user gracefully.

import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { sendWeeklyRecapEmail } from '@/lib/email/service'
import type { RecapData } from '@/lib/recap/types'
import { getPrevWeekStart } from '@/lib/recap/types'

type WeeklyRecapSummary = {
  recap_data: RecapData
  week_start: string
  week_end: string
}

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
  const prevWeekStart = getPrevWeekStart()

  // Get all users with weekly recap emails enabled
  const { data: prefs, error } = await supabase
    .from('email_preferences')
    .select(`
      user_id,
      unsubscribe_token,
      last_recap_sent_at,
      profiles (
        id, email, full_name
      )
    `)
    .eq('weekly_recap_enabled', true)

  if (error) {
    console.error('[Cron/WeeklyRecap] DB error:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results = { sent: 0, skipped: 0, failed: 0 }

  for (const pref of prefs ?? []) {
    const profile = Array.isArray(pref.profiles) ? pref.profiles[0] : pref.profiles
    if (!profile?.email) { results.skipped++; continue }

    // Don't send if already sent this week
    if (pref.last_recap_sent_at) {
      const lastSent = new Date(pref.last_recap_sent_at)
      const monday   = new Date(prevWeekStart + 'T00:00:00')
      if (lastSent >= monday) { results.skipped++; continue }
    }

    // Look up the recap for last week
    const { data: recap } = await supabase
      .from('weekly_recaps')
      .select('recap_data, week_start, week_end')
      .eq('user_id', pref.user_id)
      .eq('week_start', prevWeekStart)
      .maybeSingle() as { data: WeeklyRecapSummary | null }

    if (!recap?.recap_data) { results.skipped++; continue }

    // Compute streak
    const { data: recentLogs } = await supabase
      .from('daily_logs')
      .select('log_date')
      .eq('user_id', pref.user_id)
      .order('log_date', { ascending: false })
      .limit(30)

    let streak = 0
    const logDates = new Set((recentLogs ?? []).map((l: { log_date: string }) => l.log_date))
    for (let i = 0; i < 30; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const ds = d.toISOString().slice(0, 10)
      if (logDates.has(ds)) streak++
      else if (i === 0) break
      else break
    }

    const { success } = await sendWeeklyRecapEmail({
      email:            profile.email,
      userName:         profile.full_name || profile.email,
      weekStart:        recap.week_start,
      weekEnd:          recap.week_end,
      recap:            recap.recap_data,
      currentStreak:    streak,
      unsubscribeToken: pref.unsubscribe_token,
    })

    if (success) {
      await supabase
        .from('email_preferences')
        .update({ last_recap_sent_at: new Date().toISOString() })
        .eq('user_id', pref.user_id)
      results.sent++
    } else {
      results.failed++
    }
  }

  console.log('[Cron/WeeklyRecap] Done:', results)
  return NextResponse.json({ ok: true, ...results })
}
