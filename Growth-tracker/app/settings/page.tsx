// app/settings/page.tsx — AeuxGlobal Design System Redesign
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import { SettingsForm } from '@/components/settings/SettingsForm'
import { GitHubConnectionCard } from '@/components/github/GitHubConnectionCard'
import { EmailPreferencesForm } from '@/components/settings/EmailPreferencesForm'

export const metadata: Metadata = { title: 'Settings — GrowthOS' }

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: { github_connected?: string; github_error?: string }
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const [profileResult, emailPrefsResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('email_preferences').select('*').eq('user_id', user.id).maybeSingle(),
  ])

  const profile    = profileResult.data
  const emailPrefs = emailPrefsResult.data
  const githubClientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID ?? ''

  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Engineer'
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="pb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
              Settings & Account
            </h1>
            <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
              Profile details, curriculum progression, integrations, and email schedules
            </p>
          </div>

          {/* GitHub callback banners */}
          {searchParams.github_connected === 'true' && (
            <div className="rounded-xl border border-[#2CCB78]/40 bg-[#E5F4EB] px-4 py-3 text-xs sm:text-sm font-bold text-[#0A4144]">
              ✓ GitHub connected successfully. Commits will synchronize automatically.
            </div>
          )}
          {searchParams.github_error && (
            <div className="rounded-xl border border-[#B96B70]/30 bg-[#B96B70]/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#B96B70]">
              GitHub error: {decodeURIComponent(searchParams.github_error)}
            </div>
          )}

          {/* Account profile overview card */}
          <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A4144] text-[#2CCB78] text-lg font-black flex-shrink-0 shadow-sm border border-[#0A373C]">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-[#172827] truncate">{displayName}</h2>
              <p className="text-xs text-[#7B8985] truncate font-medium">{user.email}</p>
              <span className="inline-block mt-1.5 rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-[11px] font-bold text-[#0A4144] border border-[#2CCB78]/30">
                {profile?.current_phase ?? 'Phase 1'}
              </span>
            </div>
          </div>

          {/* Profile form */}
          <SettingsForm userId={user.id} profile={profile} />

          {/* Integrations */}
          <GitHubConnectionCard
            isConnected={profile?.github_connected ?? false}
            githubUsername={profile?.github_username ?? null}
            lastSynced={profile?.github_last_synced ?? null}
            githubClientId={githubClientId}
          />

          {/* Email notifications */}
          <EmailPreferencesForm userEmail={user.email ?? ''} />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
