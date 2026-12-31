'use client'

// components/tasks/TeamAssignedTaskList.tsx — AeuxGlobal Design System
import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users, CheckSquare, Calendar, Check, Clock,
  ArrowRight, Sparkles, Loader2, AlertCircle
} from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

interface TeamTaskItem {
  id: string
  team_id: string
  team_name: string
  title: string
  description: string | null
  frequency: 'daily' | 'weekly' | 'monthly'
  pillar: string | null
  due_date: string | null
  isCompleted: boolean
}

export function TeamAssignedTaskList() {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<TeamTaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [frequencyFilter, setFrequencyFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all')

  useEffect(() => {
    fetchTeamTasks()
  }, [])

  async function fetchTeamTasks() {
    try {
      setLoading(true)
      const res = await fetch('/api/teams')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load teams')

      const teamList = data.teams || []
      const allAssignedTasks: TeamTaskItem[] = []

      for (const t of teamList) {
        // Fetch tasks for each team
        const teamRes = await fetch(`/api/teams?teamId=${t.id}`)
        // Alternatively, the user's teams already provide team.id
        // Let's call /api/teams/[id]/members or fetch from service
      }
      
      // Let's build a dedicated endpoint or fetch user's assigned tasks
      const assignedRes = await fetch('/api/teams/my-tasks')
      if (assignedRes.ok) {
        const assignedData = await assignedRes.json()
        setTasks(assignedData.tasks || [])
      }
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (task: TeamTaskItem) => {
    setTogglingId(task.id)
    const nextStatus = !task.isCompleted

    try {
      const res = await fetch('/api/teams/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: task.id,
          completed: nextStatus,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update task')

      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, isCompleted: nextStatus } : t))
      )

      toast({
        variant: 'success',
        title: nextStatus ? 'Team Task Completed!' : 'Task Reopened',
        description: nextStatus ? 'Your squad progress meter has increased.' : 'Task marked as pending.',
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setTogglingId(null)
    }
  }

  const filteredTasks = tasks.filter((t) => {
    if (frequencyFilter === 'all') return true
    return t.frequency === frequencyFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#2CCB78]" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Cadence Filter Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E6EEEA] shadow-xs">
          {(['all', 'daily', 'weekly', 'monthly'] as const).map((freq) => (
            <button
              key={freq}
              onClick={() => setFrequencyFilter(freq)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all',
                frequencyFilter === freq
                  ? 'bg-[#0A4144] text-[#2CCB78]'
                  : 'text-[#7B8985] hover:text-[#172827]'
              )}
            >
              {freq === 'all' ? 'All' : freq}
            </button>
          ))}
        </div>

        <Link
          href="/teams"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
        >
          <span>View Squads</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-10 text-center shadow-card-subtle">
          <Users className="h-10 w-10 mx-auto text-[#A5B3AF] mb-2" />
          <p className="text-sm font-bold text-[#172827]">No assigned team tasks found</p>
          <p className="text-xs text-[#7B8985] max-w-sm mx-auto mt-1">
            Tasks assigned to you by your squad leads will appear here for daily and weekly execution.
          </p>
          <div className="mt-4">
            <Link
              href="/teams"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2CCB78] text-xs font-bold text-[#0A373C] hover:bg-[#28b86d]"
            >
              Go to Squads
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isToggling = togglingId === task.id

            return (
              <div
                key={task.id}
                className={cn(
                  'rounded-xl border p-4 transition-all flex items-start gap-3.5',
                  task.isCompleted
                    ? 'bg-[#F8FAF9] border-[#E6EEEA] opacity-85'
                    : 'bg-white border-[#E6EEEA] hover:border-[#2CCB78]/60 shadow-xs'
                )}
              >
                {/* Checkbox */}
                <button
                  disabled={isToggling}
                  onClick={() => handleToggle(task)}
                  className={cn(
                    'mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition-all flex-shrink-0 cursor-pointer disabled:cursor-not-allowed',
                    task.isCompleted
                      ? 'border-[#2CCB78] bg-[#2CCB78] text-[#0A373C]'
                      : 'border-[#CBD5E1] bg-white hover:border-[#2CCB78]'
                  )}
                >
                  {task.isCompleted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={cn(
                        'text-xs font-bold text-[#172827]',
                        task.isCompleted && 'line-through text-[#7B8985]'
                      )}
                    >
                      {task.title}
                    </span>

                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.2 rounded-md bg-[#0A4144] text-[#2CCB78]">
                      {task.frequency}
                    </span>

                    {task.pillar && (
                      <span className="text-[10px] font-semibold px-2 py-0.2 rounded-md bg-[#E5F4EB] text-[#0A4144]">
                        {task.pillar}
                      </span>
                    )}

                    <Link
                      href={`/teams/${task.team_id}`}
                      className="text-[10px] font-bold px-2 py-0.2 rounded-md bg-[#F3F7F6] text-[#0A4144] hover:underline"
                    >
                      Squad: {task.team_name}
                    </Link>
                  </div>

                  {task.description && (
                    <p className="text-xs text-[#7B8985] mt-1">{task.description}</p>
                  )}

                  {task.due_date && (
                    <p className="text-[11px] font-semibold text-[#E8794B] mt-2 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Due {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
