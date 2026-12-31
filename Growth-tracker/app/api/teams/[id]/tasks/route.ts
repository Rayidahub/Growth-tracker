// app/api/teams/[id]/tasks/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createTeamTask, deleteTeamTask } from '@/lib/teams/service'
import { isAdminEmail } from '@/lib/auth/admin'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: teamId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { title, description, frequency, pillar, assignedTo, dueDate } = body

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json({ error: 'Task title is required.' }, { status: 400 })
    }

    if (!['daily', 'weekly', 'monthly'].includes(frequency)) {
      return NextResponse.json({ error: 'Frequency must be daily, weekly, or monthly.' }, { status: 400 })
    }

    const result = await createTeamTask({
      teamId,
      title: title.trim(),
      description,
      frequency,
      pillar,
      assignedTo: assignedTo || null,
      dueDate: dueDate || null,
      createdBy: user.id,
    })

    if (result.error || !result.task) {
      return NextResponse.json({ error: result.error || 'Failed to create task.' }, { status: 400 })
    }

    return NextResponse.json({ task: result.task })
  } catch (err: any) {
    console.error('[POST /api/teams/[id]/tasks]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: teamId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const taskId = searchParams.get('taskId')

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required.' }, { status: 400 })
    }

    const isAdmin = isAdminEmail(user.email)
    const result = await deleteTeamTask(taskId, teamId, user.id, isAdmin)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to delete task.' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[DELETE /api/teams/[id]/tasks]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
