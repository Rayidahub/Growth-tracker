// app/teams/[id]/page.tsx — GrowthOS Team Workspace (AeuxGlobal Design System)
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getTeamDetails } from '@/lib/teams/service'
import { isUserAdmin } from '@/lib/auth/admin'
import { AppShell } from '@/components/layout/AppShell'
import { TeamWorkspaceClient } from '@/components/teams/TeamWorkspaceClient'

export const metadata: Metadata = {
  title: 'Team Workspace — GrowthOS',
  description: 'Collaborative team goals, task assignments, and progress velocity tracking.',
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: teamId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const isAdmin = isUserAdmin(user.email, user.app_metadata)
  const { team, members, tasks, error } = await getTeamDetails(teamId, user.id, isAdmin)

  if (error || !team) {
    notFound()
  }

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
      <TeamWorkspaceClient
        team={team}
        initialMembers={members}
        initialTasks={tasks}
        currentUserId={user.id}
        currentUserEmail={user.email || ''}
        currentUserName={profile?.full_name || 'Engineer'}
        isAdmin={isAdmin}
      />
    </AppShell>
  )
}
