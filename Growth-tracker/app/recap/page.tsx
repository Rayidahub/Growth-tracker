// app/recap/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import { RecapPageClient } from '@/components/recap/RecapPageClient'
import { getCurrentWeekStart, getCurrentWeekEnd } from '@/lib/recap/types'

export const metadata: Metadata = {
  title: 'AI Weekly Retrospective — GrowthOS',
}

export default async function RecapPage() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const weekStart = getCurrentWeekStart()
  const weekEnd   = getCurrentWeekEnd()

  const [profileResult, currentRecapResult, historyResult] = await Promise.all([
    supabase.from('profiles').select('full_name, current_phase, email').eq('id', user.id).single(),
    supabase.from('weekly_recaps').select('*').eq('user_id', user.id).eq('week_start', weekStart).maybeSingle(),
    supabase.from('weekly_recaps')
      .select('id, week_start, week_end, recap_data, generated_at, tokens_used')
      .eq('user_id', user.id)
      .order('week_start', { ascending: false })
      .limit(12),
  ])

  const profile      = profileResult.data
  const currentRecap = currentRecapResult.data
  const history      = historyResult.data ?? []

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page header */}
          <div className="pb-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
              AI Weekly Retrospective
            </h1>
            <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
              Automated intelligence synthesis analyzing your weekly output and habits
            </p>
          </div>

          {/* Client Interactive Body */}
          <RecapPageClient
            currentRecap={currentRecap as any}
            history={history as any}
            weekStart={weekStart}
            weekEnd={weekEnd}
          />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
