// app/tasks/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import { TasksPageTabs } from '@/components/tasks/TasksPageTabs'
import { Calendar } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Daily Tasks — GrowthOS',
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>
}) {
  const { date: rawDate } = await searchParams
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, current_phase, email')
    .eq('id', user.id)
    .single()

  const date = rawDate || new Date().toISOString().split('T')[0]

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                  Tasks & Milestones
                </h1>
                <span className="rounded-full bg-[#E5F4EB] text-[#0A4144] px-3 py-0.5 text-xs font-bold border border-[#2CCB78]/30">
                  {profile?.current_phase ?? 'Phase 1'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                Phase-aligned curriculum execution & peer squad assignments
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#0A4144] bg-white border border-[#E6EEEA] px-3 py-2 rounded-xl shadow-card-subtle">
              <Calendar className="h-3.5 w-3.5 text-[#2CCB78]" />
              <span>{date}</span>
            </div>
          </div>

          <TasksPageTabs date={date} />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
