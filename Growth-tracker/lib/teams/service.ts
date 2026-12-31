// lib/teams/service.ts
// Handles Team creation, member recruitment, task assignments & progress velocity tracking

import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { Team, TeamMember, TeamTask, TeamTaskCompletion, Profile } from '@/types/database'

export interface TeamWithStats extends Team {
  leadName: string
  leadEmail: string
  membersCount: number
  tasksCount: number
  completionRate: number
  userRole: 'lead' | 'member'
}

export interface TeamMemberDetail {
  id: string
  userId: string
  fullName: string
  email: string
  role: 'lead' | 'member'
  status: string
  joinedAt: string
  githubUsername: string | null
  currentPhase: string
  totalAssignedTasks: number
  completedTasksCount: number
  completionRate: number
  lastLogDate: string | null
}

export interface TeamTaskWithAssignee extends TeamTask {
  assignedToName: string | null
  assignedToEmail: string | null
  isCompletedByCurrentUser: boolean
  totalCompletions: number
}

// ─────────────────────────────────────────────────────────────
// Get all teams for a user (or all teams for admin)
// ─────────────────────────────────────────────────────────────
export async function getUserTeams(userId: string, isAdmin = false): Promise<TeamWithStats[]> {
  const supabase = createAdminClient()

  let teamsQuery = supabase.from('teams').select('*')
  if (!isAdmin) {
    const { data: memberRows } = await supabase
      .from('team_members')
      .select('team_id')
      .eq('user_id', userId)
      .eq('status', 'active')

    const teamIds = (memberRows ?? []).map((m) => m.team_id)
    if (teamIds.length === 0) return []
    teamsQuery = teamsQuery.in('id', teamIds)
  }

  const { data: teams, error: teamsError } = await teamsQuery
  if (teamsError || !teams) {
    console.error('[getUserTeams]', teamsError?.message)
    return []
  }

  // Fetch all leads
  const leadIds = Array.from(new Set(teams.map((t) => t.lead_id)))
  const { data: leads } = await supabase.from('profiles').select('id, full_name, email').in('id', leadIds)
  const leadsMap = new Map((leads ?? []).map((l) => [l.id, l]))

  // Fetch all memberships for these teams
  const teamIds = teams.map((t) => t.id)
  const { data: allMembers } = await supabase.from('team_members').select('*').in('team_id', teamIds)

  // Fetch all tasks for these teams
  const { data: allTasks } = await supabase.from('team_tasks').select('*').in('team_id', teamIds)
  const { data: allComps } = await supabase.from('team_task_completions').select('*')

  const tasksMap = new Map<string, TeamTask[]>()
  for (const task of allTasks ?? []) {
    const existing = tasksMap.get(task.team_id) || []
    existing.push(task)
    tasksMap.set(task.team_id, existing)
  }

  const compsSet = new Set((allComps ?? []).map((c) => `${c.task_id}:${c.user_id}`))

  return teams.map((team) => {
    const lead = leadsMap.get(team.lead_id)
    const teamMembersList = (allMembers ?? []).filter((m) => m.team_id === team.id && m.status === 'active')
    const teamTasksList = tasksMap.get(team.id) || []

    const userMembership = (allMembers ?? []).find((m) => m.team_id === team.id && m.user_id === userId)
    const userRole: 'lead' | 'member' = team.lead_id === userId || userMembership?.role === 'lead' ? 'lead' : 'member'

    let totalPossibleCompletions = 0
    let actualCompletions = 0

    for (const task of teamTasksList) {
      if (task.assigned_to) {
        totalPossibleCompletions += 1
        if (compsSet.has(`${task.id}:${task.assigned_to}`)) actualCompletions += 1
      } else {
        totalPossibleCompletions += Math.max(1, teamMembersList.length)
        for (const m of teamMembersList) {
          if (compsSet.has(`${task.id}:${m.user_id}`)) actualCompletions += 1
        }
      }
    }

    const completionRate = totalPossibleCompletions > 0 ? Math.round((actualCompletions / totalPossibleCompletions) * 100) : 0

    return {
      ...team,
      leadName: lead?.full_name || 'Team Lead',
      leadEmail: lead?.email || '',
      membersCount: teamMembersList.length,
      tasksCount: teamTasksList.length,
      completionRate,
      userRole,
    }
  })
}

// ─────────────────────────────────────────────────────────────
// Get Detailed Team View with Members & Tasks
// ─────────────────────────────────────────────────────────────
export async function getTeamDetails(teamId: string, currentUserId: string, isAdmin = false): Promise<{
  team: TeamWithStats | null
  members: TeamMemberDetail[]
  tasks: TeamTaskWithAssignee[]
  error: string | null
}> {
  const supabase = createAdminClient()

  const { data: team, error: teamError } = await supabase
    .from('teams')
    .select('*')
    .eq('id', teamId)
    .single()

  if (teamError || !team) {
    return { team: null, members: [], tasks: [], error: teamError?.message || 'Team not found' }
  }

  // 1. Get Members
  const { data: memberRows } = await supabase
    .from('team_members')
    .select('*')
    .eq('team_id', teamId)

  const userIds = Array.from(new Set([team.lead_id, ...(memberRows ?? []).map((m) => m.user_id)]))
  const { data: profiles } = await supabase.from('profiles').select('*').in('id', userIds)
  const profilesMap = new Map((profiles ?? []).map((p) => [p.id, p]))

  // 2. Get Tasks & Completions
  const { data: taskRows } = await supabase
    .from('team_tasks')
    .select('*')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false })

  const taskIds = (taskRows ?? []).map((t) => t.id)
  const { data: compRows } = taskIds.length > 0
    ? await supabase.from('team_task_completions').select('*').in('task_id', taskIds)
    : { data: [] }

  const compsByUser = new Map<string, number>()
  const userCompsSet = new Set<string>()

  for (const c of compRows ?? []) {
    compsByUser.set(c.user_id, (compsByUser.get(c.user_id) || 0) + 1)
    userCompsSet.add(`${c.task_id}:${c.user_id}`)
  }

  // Get recent daily logs date for members
  const { data: recentLogs } = await supabase
    .from('daily_logs')
    .select('user_id, log_date')
    .in('user_id', userIds)
    .order('log_date', { ascending: false })

  const memberLastLog = new Map<string, string>()
  for (const log of recentLogs ?? []) {
    if (!memberLastLog.has(log.user_id)) {
      memberLastLog.set(log.user_id, log.log_date)
    }
  }

  // Build Members Detail
  const members: TeamMemberDetail[] = (memberRows ?? []).map((m) => {
    const profile = profilesMap.get(m.user_id)
    const completedCount = compsByUser.get(m.user_id) || 0
    
    // Count assigned tasks for this member
    const assignedTasks = (taskRows ?? []).filter((t) => !t.assigned_to || t.assigned_to === m.user_id)
    const totalAssigned = assignedTasks.length
    const rate = totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0

    return {
      id: m.id,
      userId: m.user_id,
      fullName: profile?.full_name || 'Member',
      email: profile?.email || '',
      role: m.role,
      status: m.status,
      joinedAt: m.joined_at,
      githubUsername: profile?.github_username || null,
      currentPhase: profile?.current_phase || 'Phase 1',
      totalAssignedTasks: totalAssigned,
      completedTasksCount: completedCount,
      completionRate: Math.min(100, rate),
      lastLogDate: memberLastLog.get(m.user_id) || null,
    }
  })

  // Format Tasks
  const tasks: TeamTaskWithAssignee[] = (taskRows ?? []).map((t) => {
    const assignee = t.assigned_to ? profilesMap.get(t.assigned_to) : null
    const completionsForTask = (compRows ?? []).filter((c) => c.task_id === t.id).length
    const isCompleted = userCompsSet.has(`${t.id}:${currentUserId}`)

    return {
      ...t,
      assignedToName: assignee ? assignee.full_name : 'Entire Team',
      assignedToEmail: assignee ? assignee.email : null,
      isCompletedByCurrentUser: isCompleted,
      totalCompletions: completionsForTask,
    }
  })

  const leadProfile = profilesMap.get(team.lead_id)
  const isLead = team.lead_id === currentUserId
  const teamStats: TeamWithStats = {
    ...team,
    leadName: leadProfile?.full_name || 'Team Lead',
    leadEmail: leadProfile?.email || '',
    membersCount: members.length,
    tasksCount: tasks.length,
    completionRate:
      members.length > 0
        ? Math.round(members.reduce((acc, m) => acc + m.completionRate, 0) / members.length)
        : 0,
    userRole: isLead ? 'lead' : 'member',
  }

  return { team: teamStats, members, tasks, error: null }
}

// ─────────────────────────────────────────────────────────────
// Create New Team
// ─────────────────────────────────────────────────────────────
export async function createTeam(name: string, description: string, leadId: string): Promise<{ team: Team | null; error: string | null }> {
  const supabase = createAdminClient()

  const joinCode = Math.random().toString(36).substring(2, 10).toUpperCase()

  const { data: team, error: teamError } = await supabase
    .from('teams')
    .insert({
      name,
      description,
      lead_id: leadId,
      join_code: joinCode,
    })
    .select()
    .single()

  if (teamError || !team) {
    return { team: null, error: teamError?.message || 'Failed to create team' }
  }

  // Automatically add the creator as lead member
  await supabase.from('team_members').insert({
    team_id: team.id,
    user_id: leadId,
    role: 'lead',
    status: 'active',
  })

  return { team, error: null }
}

// ─────────────────────────────────────────────────────────────
// Add Member by Username or Email
// ─────────────────────────────────────────────────────────────
export async function addMemberToTeam(
  teamId: string,
  identifier: string // username or email
): Promise<{ success: boolean; memberName?: string; error: string | null }> {
  const supabase = createAdminClient()
  const clean = identifier.trim().toLowerCase().replace(/^@/, '')

  // Look up user in profiles by github_username, email, or full_name
  const { data: profile, error: searchError } = await supabase
    .from('profiles')
    .select('id, full_name, email, github_username')
    .or(`email.ilike.%${clean}%,github_username.ilike.%${clean}%,full_name.ilike.%${clean}%`)
    .limit(1)
    .maybeSingle()

  if (searchError || !profile) {
    return { success: false, error: `No engineer found matching "${identifier}". Ensure they have created an account.` }
  }

  // Check if already in team
  const { data: existing } = await supabase
    .from('team_members')
    .select('id')
    .eq('team_id', teamId)
    .eq('user_id', profile.id)
    .maybeSingle()

  if (existing) {
    return { success: false, error: `${profile.full_name} is already a member of this team.` }
  }

  const { error: insertError } = await supabase.from('team_members').insert({
    team_id: teamId,
    user_id: profile.id,
    role: 'member',
    status: 'active',
  })

  if (insertError) {
    return { success: false, error: insertError.message }
  }

  return { success: true, memberName: profile.full_name, error: null }
}

// ─────────────────────────────────────────────────────────────
// Join Team by Join Code
// ─────────────────────────────────────────────────────────────
export async function joinTeamByJoinCode(
  joinCode: string,
  userId: string
): Promise<{ success: boolean; teamName?: string; error: string | null }> {
  const supabase = createAdminClient()
  const code = joinCode.trim().toUpperCase()

  const { data: team, error: teamError } = await supabase
    .from('teams')
    .select('id, name')
    .eq('join_code', code)
    .maybeSingle()

  if (teamError || !team) {
    return { success: false, error: 'Invalid join code. Please ask your Team Lead for the correct code.' }
  }

  const { data: existing } = await supabase
    .from('team_members')
    .select('id')
    .eq('team_id', team.id)
    .eq('user_id', userId)
    .maybeSingle()

  if (existing) {
    return { success: false, error: `You are already a member of ${team.name}.` }
  }

  const { error: insertError } = await supabase.from('team_members').insert({
    team_id: team.id,
    user_id: userId,
    role: 'member',
    status: 'active',
  })

  if (insertError) {
    return { success: false, error: insertError.message }
  }

  return { success: true, teamName: team.name, error: null }
}

// ─────────────────────────────────────────────────────────────
// Create Team Task
// ─────────────────────────────────────────────────────────────
export async function createTeamTask(params: {
  teamId: string
  title: string
  description?: string
  frequency: 'daily' | 'weekly' | 'monthly'
  pillar?: string
  assignedTo?: string | null
  dueDate?: string | null
  createdBy: string
}): Promise<{ task: TeamTask | null; error: string | null }> {
  const supabase = createAdminClient()

  const { data: task, error } = await supabase
    .from('team_tasks')
    .insert({
      team_id: params.teamId,
      title: params.title.trim(),
      description: params.description?.trim() || null,
      frequency: params.frequency,
      pillar: params.pillar || 'General',
      estimated_minutes: 30,
      assigned_to: params.assignedTo || null,
      due_date: params.dueDate || null,
      created_by: params.createdBy,
    })
    .select()
    .single()

  if (error || !task) {
    return { task: null, error: error?.message || 'Failed to create team task' }
  }

  return { task, error: null }
}

// ─────────────────────────────────────────────────────────────
// Delete Team Task
// ─────────────────────────────────────────────────────────────
export async function deleteTeamTask(
  taskId: string,
  teamId: string,
  userId: string,
  isAdmin = false
): Promise<{ success: boolean; error: string | null }> {
  const supabase = createAdminClient()

  if (!isAdmin) {
    // Verify requester is lead or task creator
    const { data: team } = await supabase
      .from('teams')
      .select('lead_id')
      .eq('id', teamId)
      .maybeSingle()

    const { data: task } = await supabase
      .from('team_tasks')
      .select('created_by')
      .eq('id', taskId)
      .maybeSingle()

    if (team?.lead_id !== userId && task?.created_by !== userId) {
      return { success: false, error: 'Only the Team Lead or task creator can remove this task.' }
    }
  }

  const { error } = await supabase.from('team_tasks').delete().eq('id', taskId)
  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, error: null }
}

// ─────────────────────────────────────────────────────────────
// Toggle Team Task Completion
// ─────────────────────────────────────────────────────────────
export async function toggleTeamTaskCompletion(params: {
  taskId: string
  userId: string
  date?: string
  completed: boolean
}): Promise<{ success: boolean; error: string | null }> {
  const supabase = createAdminClient()
  const completionDate = params.date || new Date().toISOString().split('T')[0]

  if (params.completed) {
    // Insert completion
    const { error } = await supabase.from('team_task_completions').upsert(
      {
        task_id: params.taskId,
        user_id: params.userId,
        completion_date: completionDate,
        completed_at: new Date().toISOString(),
        notes: null,
      },
      { onConflict: 'task_id,user_id,completion_date' }
    )

    if (error) {
      return { success: false, error: error.message }
    }
  } else {
    // Delete completion
    const { error } = await supabase
      .from('team_task_completions')
      .delete()
      .eq('task_id', params.taskId)
      .eq('user_id', params.userId)

    if (error) {
      return { success: false, error: error.message }
    }
  }

  return { success: true, error: null }
}

// ─────────────────────────────────────────────────────────────
// Remove Member from Team
// ─────────────────────────────────────────────────────────────
export async function removeTeamMember(
  teamId: string,
  memberUserId: string,
  requesterId: string,
  isAdmin = false
): Promise<{ success: boolean; error: string | null }> {
  const supabase = createAdminClient()

  if (!isAdmin) {
    const { data: team } = await supabase.from('teams').select('lead_id').eq('id', teamId).maybeSingle()
    if (team?.lead_id !== requesterId && requesterId !== memberUserId) {
      return { success: false, error: 'Only team leads can remove members.' }
    }
    if (team?.lead_id === memberUserId) {
      return { success: false, error: 'Team lead cannot be removed. Transfer leadership or delete the team.' }
    }
  }

  const { error } = await supabase
    .from('team_members')
    .delete()
    .eq('team_id', teamId)
    .eq('user_id', memberUserId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, error: null }
}

