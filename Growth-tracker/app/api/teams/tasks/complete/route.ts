// app/api/teams/tasks/complete/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { toggleTeamTaskCompletion } from '@/lib/teams/service'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { taskId, date, completed } = await req.json()

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required.' }, { status: 400 })
    }

    const result = await toggleTeamTaskCompletion({
      taskId,
      userId: user.id,
      date,
      completed: Boolean(completed),
    })

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to update task completion.' }, { status: 400 })
    }

    return NextResponse.json({ success: true, completed: Boolean(completed) })
  } catch (err: any) {
    console.error('[POST /api/teams/tasks/complete]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
