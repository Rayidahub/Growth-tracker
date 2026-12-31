// app/teams/page.tsx — GrowthOS Teams Directory & Creation (AeuxGlobal Design System)
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getUserTeams } from '@/lib/teams/service'
import { isUserAdmin } from '@/lib/auth/admin'
import { AppShell } from '@/components/layout/AppShell'
import { TeamsDirectoryClient } from '@/components/teams/TeamsDirectoryClient'

export const metadata: Metadata = {
  title: 'Teams & Groups — GrowthOS',
  description: 'Form peer groups, assign daily, weekly, and monthly tasks, and track team progress velocity.',
}

export default async function TeamsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const isAdmin = isUserAdmin(user.email, user.app_metadata)
  const teams = await getUserTeams(user.id, isAdmin)

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, current_phase, github_username')
    .eq('id', user.id)
    .single()

  return (
    <AppShell
      userEmail={user.email}
      userName={profile?.full_name}
      currentPhase={profile?.current_phase}
      isAdmin={isAdmin}
    >
      <TeamsDirectoryClient
        initialTeams={teams}
        currentUserId={user.id}
        currentUserEmail={user.email || ''}
        currentUserName={profile?.full_name || 'Engineer'}
        isAdmin={isAdmin}
      />
    </AppShell>
  )
}
