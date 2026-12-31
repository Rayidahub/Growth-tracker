// app/log/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { DailyLogForm } from '@/components/daily-log/DailyLogForm'
import { ToastProvider } from '@/components/ui/Toast'
import { AppShell } from '@/components/layout/AppShell'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Daily Log — GrowthOS',
  description: 'Log your daily progress, scores, and reflections.',
}

export default async function LogPage({
  searchParams,
}: {
  searchParams: { date?: string }
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, current_phase, email')
    .eq('id', user.id)
    .single()

  const requestedDate = searchParams.date
  let existingLog = null

  if (requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    const { data } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('log_date', requestedDate)
      .maybeSingle()
    existingLog = data
  }

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
            <div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B8985] hover:text-[#0A4144] transition-colors mb-2"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Link>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                Daily Log
              </h1>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                Record your focus hours, architecture practice, and daily scoring
              </p>
            </div>
          </div>

          {/* Form */}
          <DailyLogForm
            userId={user.id}
            existingLog={existingLog as any}
            initialDate={requestedDate}
          />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
