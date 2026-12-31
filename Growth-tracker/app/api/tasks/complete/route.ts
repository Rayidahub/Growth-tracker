// app/api/tasks/complete/route.ts
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const taskId = body.taskId || body.task_id
    const completed = body.completed
    const taskDate = body.date || body.task_date || new Date().toISOString().split('T')[0]
    
    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }
    
    if (completed === true) {
      // Insert or update completion
      const { error: completionError } = await supabase
        .from('task_completions')
        .upsert({
          task_id: taskId,
          user_id: user.id,
          completed_date: taskDate,
          completed: true,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'task_id,user_id,completed_date'  // This matches the unique constraint
        })
      
      if (completionError) {
        console.error('Database error:', completionError)
        return NextResponse.json({ error: completionError.message }, { status: 500 })
      }
    } else {
      // Delete completion
      const { error: deleteError } = await supabase
        .from('task_completions')
        .delete()
        .eq('task_id', taskId)
        .eq('user_id', user.id)
        .eq('completed_date', taskDate)
      
      if (deleteError) {
        console.error('Database error:', deleteError)
        return NextResponse.json({ error: deleteError.message }, { status: 500 })
      }
    }
    
    return NextResponse.json({ success: true })
    
  } catch (err) {
    console.error('API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}