// app/api/tasks/today/route.ts
// GET — returns today's tasks for the authenticated user,
// merged with their completion status from task_completions.

import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getTodaysTasks, getTasksForDate } from '@/lib/roadmap/data'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const dateParam = searchParams.get('date')

  // Get user's start date and current phase
  const { data: profile } = await supabase
    .from('profiles')
    .select('start_date, current_phase')
    .eq('id', user.id)
    .single()

  if (!profile?.start_date) {
    return NextResponse.json({ error: 'Profile start_date not set' }, { status: 400 })
  }

  const targetDate = dateParam ?? new Date().toISOString().slice(0, 10)
  const { tasks, weekFocus, weekNumber, dayName } = getTasksForDate(profile.start_date, targetDate)

  // Fetch completions for this date
  const { data: completions } = await supabase
    .from('task_completions')
    .select('task_id, completed_at')
    .eq('user_id', user.id)
    .eq('task_date', targetDate)

  const completionMap = new Map(
    (completions ?? []).map((c) => [c.task_id, c.completed_at])
  )

  const tasksWithStatus = tasks.map((task) => ({
    ...task,
    completed: completionMap.has(task.id),
    completed_at: completionMap.get(task.id) ?? null,
  }))

  const completedCount = tasksWithStatus.filter((t) => t.completed).length

  return NextResponse.json({
    date: targetDate,
    dayName,
    weekNumber,
    phase: weekFocus.phase,
    theme: weekFocus.theme,
    focusAreas: weekFocus.focusAreas,
    tasks: tasksWithStatus,
    completedCount,
    totalCount: tasks.length,
    completionPct: tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0,
  })
}
