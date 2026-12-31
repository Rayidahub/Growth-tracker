// components/tasks/DailyTaskList.tsx — AeuxGlobal Design System Redesign
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DailyTaskCard } from './DailyTaskCard'
import { CheckCircle2, Trophy, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface TaskItem {
  id: string
  task_id: string
  category: string
  task: string
  estimated_minutes: number
  pillar: string
  phase_name: string
  order_index: number
}

interface DailyTaskListProps {
  date?: string
  compact?: boolean
}

export function DailyTaskList({ date, compact = false }: DailyTaskListProps) {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [completions, setCompletions] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [phaseName, setPhaseName] = useState<string>('')
  const router = useRouter()
  
  const supabase = createClient()
  const today = date || new Date().toISOString().split('T')[0]

  useEffect(() => {
    fetchTasksAndCompletions()
  }, [today])

  async function fetchTasksAndCompletions() {
    try {
      setLoading(true)
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      
      // Get user's current phase
      const { data: profile } = await supabase
        .from('profiles')
        .select('current_phase')
        .eq('id', user.id)
        .single()
      
      if (profile?.current_phase) {
        setPhaseName(profile.current_phase)
        
        // Fetch tasks for this phase from phase_tasks
        const { data: tasksData } = await supabase
          .from('phase_tasks')
          .select('*')
          .eq('phase_name', profile.current_phase)
          .order('order_index', { ascending: true })
        
        if (tasksData && tasksData.length > 0) {
          const formattedTasks = tasksData.map((task: any) => ({
            id: task.id,
            task_id: task.id,
            category: mapPillarToCategory(task.pillar),
            task: task.title,
            estimated_minutes: task.estimated_minutes || 15,
            pillar: task.pillar,
            phase_name: task.phase_name,
            order_index: task.order_index
          }))
          setTasks(formattedTasks)
        } else {
          setTasks(getDefaultTasks(profile.current_phase))
        }
      }
      
      // Fetch today's completions
      const { data: completionsData } = await supabase
        .from('task_completions')
        .select('task_id')
        .eq('user_id', user.id)
        .eq('completed_date', today)
        .eq('completed', true)
      
      if (completionsData) {
        const completedSet = new Set(completionsData.map((c: any) => c.task_id))
        setCompletions(completedSet)
      }
      
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  function mapPillarToCategory(pillar: string): string {
    const mapping: Record<string, string> = {
      'Frontend': 'frontend',
      'Backend': 'engineering',
      'AI/ML': 'ai',
      'Design': 'design',
      'Documentation': 'documentation',
      'Portfolio': 'portfolio',
      'Branding': 'branding',
      'Health': 'health',
      'Learning': 'learning'
    }
    return mapping[pillar] || 'learning'
  }

  function getDefaultTasks(phase: string): TaskItem[] {
    return [
      {
        id: '1',
        task_id: '1',
        category: 'engineering',
        task: 'Complete daily core focus session',
        estimated_minutes: 60,
        pillar: 'Engineering',
        phase_name: phase,
        order_index: 1
      },
      {
        id: '2',
        task_id: '2',
        category: 'frontend',
        task: 'Refactor UI components & review accessibility',
        estimated_minutes: 45,
        pillar: 'Frontend',
        phase_name: phase,
        order_index: 2
      },
      {
        id: '3',
        task_id: '3',
        category: 'documentation',
        task: 'Document engineering learnings & commits',
        estimated_minutes: 20,
        pillar: 'Documentation',
        phase_name: phase,
        order_index: 3
      }
    ]
  }

  const handleTaskToggle = (taskId: string, completed: boolean) => {
    if (completed) {
      setCompletions(prev => new Set([...prev, taskId]))
    } else {
      const newSet = new Set(completions)
      newSet.delete(taskId)
      setCompletions(newSet)
    }
  }

  const completedCount = tasks.filter(task => completions.has(task.task_id)).length
  const totalTasks = tasks.length
  const allTasksCompleted = totalTasks > 0 && completedCount === totalTasks

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin h-7 w-7 text-[#0A4144]" />
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F4EB] text-[#0A4144] mb-3">
          <Trophy className="h-7 w-7 text-[#2CCB78]" />
        </div>
        <h3 className="text-base font-bold text-[#172827] mb-1">No tasks scheduled</h3>
        <p className="text-sm text-[#7B8985]">
          Phase "{phaseName || 'Current'}" has no tasks defined yet.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Progress Summary Card */}
      <div className={cn(
        "rounded-2xl border border-[#E6EEEA] bg-white p-4 shadow-card-subtle transition-all",
        allTasksCompleted && "border-[#2CCB78]/40 bg-[#E5F4EB]/30"
      )}>
        <div className="flex justify-between items-center mb-2.5">
          <span className="text-sm font-semibold text-[#172827]">Today's Progress</span>
          <span className="text-xs font-bold text-[#0A4144] bg-[#E5F4EB] px-2.5 py-0.5 rounded-full">
            {completedCount} / {totalTasks} tasks ({totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0}%)
          </span>
        </div>
        <div className="h-2 bg-[#E6EEEA] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#2CCB78] transition-all duration-500 rounded-full"
            style={{ width: `${totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0}%` }}
          />
        </div>
        {allTasksCompleted && (
          <div className="mt-2.5 flex items-center gap-1.5 text-[#0A4144] font-semibold text-xs">
            <CheckCircle2 className="h-4 w-4 text-[#2CCB78]" />
            <span>All tasks completed! Ready to log your daily progress.</span>
          </div>
        )}
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {tasks.map((task) => (
          <DailyTaskCard
            key={task.id}
            taskId={task.task_id}
            category={task.category as any}
            task={task.task}
            estimatedMinutes={task.estimated_minutes}
            pillar={task.pillar}
            completed={completions.has(task.task_id)}
            taskDate={today}
            onToggle={handleTaskToggle}
          />
        ))}
      </div>

      {/* Celebration Banner when completed */}
      {allTasksCompleted && (
        <div className="rounded-2xl bg-[#0A4144] p-5 text-white shadow-card-hover mt-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#2CCB78] text-[#0A373C] flex items-center justify-center flex-shrink-0 font-bold">
                <Trophy className="h-6 w-6 fill-[#0A373C]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">All Daily Tasks Complete! 🎉</h4>
                <p className="text-xs text-[#CBDAD6]">Great work staying consistent today.</p>
              </div>
            </div>
            <Button
              onClick={() => router.push(`/log?date=${today}`)}
              className="bg-[#2CCB78] hover:bg-[#25b56a] text-[#0A373C] font-bold shadow-btn-accent rounded-xl"
            >
              <CheckCircle2 className="h-4 w-4 mr-2 stroke-[2.5]" />
              Log Daily Progress
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
