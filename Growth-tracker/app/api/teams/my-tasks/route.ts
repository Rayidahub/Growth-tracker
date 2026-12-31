// app/api/teams/my-tasks/route.ts
import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = createAdminClient()

    // 1. Get user's teams
    const { data: memberships } = await adminClient
      .from('team_members')
      .select('team_id, teams(id, name)')
      .eq('user_id', user.id)
      .eq('status', 'active')

    const teamList = memberships ?? []
    if (teamList.length === 0) {
      return NextResponse.json({ tasks: [] })
    }

    const teamIds = teamList.map((m: any) => m.team_id)
    const teamNameMap = new Map<string, string>()
    for (const m of teamList) {
      teamNameMap.set(m.team_id, (m as any).teams?.name || 'Squad')
    }

    // 2. Fetch tasks assigned to user or entire team
    const { data: tasks, error: taskErr } = await adminClient
      .from('team_tasks')
      .select('*')
      .in('team_id', teamIds)
      .or(`assigned_to.is.null,assigned_to.eq.${user.id}`)
      .order('created_at', { ascending: false })

    if (taskErr) {
      return NextResponse.json({ error: taskErr.message }, { status: 500 })
    }

    const taskIds = (tasks ?? []).map((t) => t.id)

    // 3. Fetch completions by current user
    const { data: comps } = await adminClient
      .from('team_task_completions')
      .select('task_id')
      .eq('user_id', user.id)
      .in('task_id', taskIds)

    const completedSet = new Set((comps ?? []).map((c) => c.task_id))

    const formatted = (tasks ?? []).map((t) => ({
      id: t.id,
      team_id: t.team_id,
      team_name: teamNameMap.get(t.team_id) || 'Squad',
      title: t.title,
      description: t.description,
      frequency: t.frequency,
      pillar: t.pillar,
      due_date: t.due_date,
      isCompleted: completedSet.has(t.id),
    }))

    return NextResponse.json({ tasks: formatted })
  } catch (err: any) {
    console.error('[GET /api/teams/my-tasks]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
