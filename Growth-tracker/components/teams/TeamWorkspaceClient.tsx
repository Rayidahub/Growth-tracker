'use client'

// components/teams/TeamWorkspaceClient.tsx — AeuxGlobal Design System
import { useState } from 'react'
import Link from 'next/link'
import {
  Users, UserPlus, Plus, ArrowLeft, Copy, Check,
  CheckCircle2, Clock, Calendar, AlertCircle, Shield,
  Trash2, Award, ChevronRight, X, Sparkles, Filter,
  Code2, CheckSquare, Target, BookOpen, Layers
} from 'lucide-react'
import type { TeamWithStats, TeamMemberDetail, TeamTaskWithAssignee } from '@/lib/teams/service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

interface TeamWorkspaceClientProps {
  team: TeamWithStats
  initialMembers: TeamMemberDetail[]
  initialTasks: TeamTaskWithAssignee[]
  currentUserId: string
  currentUserEmail: string
  currentUserName: string
  isAdmin: boolean
}

const PILLARS = [
  'General',
  'Deep Work',
  'GitHub Velocity',
  'Problem Solving & DSA',
  'System Architecture',
  'Technical Documentation',
  'Curriculum Mastery',
]

export function TeamWorkspaceClient({
  team,
  initialMembers,
  initialTasks,
  currentUserId,
  currentUserEmail,
  currentUserName,
  isAdmin,
}: TeamWorkspaceClientProps) {
  const { toast } = useToast()
  const [members, setMembers] = useState<TeamMemberDetail[]>(initialMembers)
  const [tasks, setTasks] = useState<TeamTaskWithAssignee[]>(initialTasks)

  const isLead = team.lead_id === currentUserId || isAdmin

  // Task filter tab: 'all' | 'daily' | 'weekly' | 'monthly'
  const [frequencyFilter, setFrequencyFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all')

  // Modals
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false)
  const [isAssignTaskOpen, setIsAssignTaskOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  // Add member form
  const [memberIdentifier, setMemberIdentifier] = useState('')
  const [isAddingMember, setIsAddingMember] = useState(false)
  const [addMemberError, setAddMemberError] = useState<string | null>(null)

  // Assign task form
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDescription, setTaskDescription] = useState('')
  const [taskFrequency, setTaskFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [taskPillar, setTaskPillar] = useState('Deep Work')
  const [taskAssignee, setTaskAssignee] = useState<string>('') // empty = entire team
  const [taskDueDate, setTaskDueDate] = useState<string>('')
  const [isCreatingTask, setIsCreatingTask] = useState(false)
  const [assignTaskError, setAssignTaskError] = useState<string | null>(null)

  // Action states
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null)
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null)

  const handleCopyCode = () => {
    navigator.clipboard.writeText(team.join_code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
    toast({
      variant: 'success',
      title: 'Join Code Copied',
      description: `Share code "${team.join_code}" with your teammates to let them join.`,
    })
  }

  // Add Member
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!memberIdentifier.trim()) return

    setIsAddingMember(true)
    setAddMemberError(null)

    try {
      const res = await fetch(`/api/teams/${team.id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: memberIdentifier.trim() }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add member')

      toast({
        variant: 'success',
        title: 'Teammate Added',
        description: `${data.memberName || 'Engineer'} has been added to ${team.name}.`,
      })

      setIsAddMemberOpen(false)
      setMemberIdentifier('')
      window.location.reload()
    } catch (err: any) {
      setAddMemberError(err.message)
    } finally {
      setIsAddingMember(false)
    }
  }

  // Remove Member
  const handleRemoveMember = async (memberUserId: string, memberName: string) => {
    if (!window.confirm(`Are you sure you want to remove ${memberName} from this squad?`)) return

    try {
      const res = await fetch(`/api/teams/${team.id}/members?userId=${memberUserId}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to remove member')

      setMembers((prev) => prev.filter((m) => m.userId !== memberUserId))
      toast({
        variant: 'success',
        title: 'Member Removed',
        description: `${memberName} was removed from the squad.`,
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Failed to Remove',
        description: err.message,
      })
    }
  }

  // Assign Task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskTitle.trim()) return

    setIsCreatingTask(true)
    setAssignTaskError(null)

    try {
      const res = await fetch(`/api/teams/${team.id}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskTitle.trim(),
          description: taskDescription.trim() || undefined,
          frequency: taskFrequency,
          pillar: taskPillar,
          assignedTo: taskAssignee || null,
          dueDate: taskDueDate || null,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to assign task')

      const assigneeMember = members.find((m) => m.userId === taskAssignee)
      const newTaskWithAssignee: TeamTaskWithAssignee = {
        ...data.task,
        assignedToName: assigneeMember ? assigneeMember.fullName : 'Entire Team',
        assignedToEmail: assigneeMember ? assigneeMember.email : null,
        isCompletedByCurrentUser: false,
        totalCompletions: 0,
      }

      setTasks([newTaskWithAssignee, ...tasks])
      setIsAssignTaskOpen(false)
      setTaskTitle('')
      setTaskDescription('')
      setTaskDueDate('')

      toast({
        variant: 'success',
        title: 'Task Assigned',
        description: `New ${taskFrequency} task successfully assigned to ${newTaskWithAssignee.assignedToName}.`,
      })
    } catch (err: any) {
      setAssignTaskError(err.message)
    } finally {
      setIsCreatingTask(false)
    }
  }

  // Toggle Task Completion
  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    setTogglingTaskId(taskId)
    const nextStatus = !currentCompleted

    try {
      const res = await fetch('/api/teams/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          completed: nextStatus,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update task')

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                isCompletedByCurrentUser: nextStatus,
                totalCompletions: nextStatus ? t.totalCompletions + 1 : Math.max(0, t.totalCompletions - 1),
              }
            : t
        )
      )

      // Update current user's completion in members leaderboard
      setMembers((prev) =>
        prev.map((m) => {
          if (m.userId === currentUserId) {
            const nextCompleted = nextStatus ? m.completedTasksCount + 1 : Math.max(0, m.completedTasksCount - 1)
            const rate = m.totalAssignedTasks > 0 ? Math.round((nextCompleted / m.totalAssignedTasks) * 100) : 0
            return {
              ...m,
              completedTasksCount: nextCompleted,
              completionRate: Math.min(100, rate),
            }
          }
          return m
        })
      )

      toast({
        variant: 'success',
        title: nextStatus ? 'Task Completed' : 'Task Marked Incomplete',
        description: nextStatus ? 'Great job! Your progress meter is updated.' : 'Task reopened.',
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setTogglingTaskId(null)
    }
  }

  // Delete Task
  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to delete this assigned task?')) return

    setDeletingTaskId(taskId)
    try {
      const res = await fetch(`/api/teams/${team.id}/tasks?taskId=${taskId}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to delete task')

      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      toast({
        variant: 'success',
        title: 'Task Deleted',
        description: 'Assigned task removed from squad schedule.',
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Error',
        description: err.message,
      })
    } finally {
      setDeletingTaskId(null)
    }
  }

  // Filtered tasks
  const filteredTasks = tasks.filter((t) => {
    if (frequencyFilter === 'all') return true
    return t.frequency === frequencyFilter
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/teams"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0A4144] hover:text-[#2CCB78] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Squads
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EB] px-3 py-1 text-xs font-bold text-[#0A4144]">
          <Users className="h-3.5 w-3.5 text-[#2CCB78]" />
          Active Workspace
        </span>
      </div>

      {/* Team Header Card */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E6EEEA]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider',
                  isLead ? 'bg-[#0A4144] text-[#2CCB78]' : 'bg-[#E5F4EB] text-[#0A4144]'
                )}
              >
                {isLead ? 'Team Lead Workspace' : 'Squad Member'}
              </span>
              {isAdmin && (
                <span className="rounded-full bg-[#E8794B]/10 text-[#E8794B] px-2.5 py-0.5 text-xs font-bold">
                  Admin Oversight
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827]">{team.name}</h1>
            <p className="text-xs sm:text-sm text-[#7B8985] mt-1 max-w-2xl font-medium">
              {team.description || 'Collaborative engineering squad tracking daily, weekly, and monthly goals.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Join Code button */}
            <button
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-3.5 py-2 text-xs font-bold text-[#0A4144] hover:border-[#2CCB78] transition-all"
            >
              <span className="font-mono text-xs">Code: <strong>{team.join_code}</strong></span>
              {copiedCode ? <Check className="h-3.5 w-3.5 text-[#2CCB78]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>

            {/* Team Lead Actions */}
            {isLead && (
              <>
                <Button
                  variant="outline"
                  onClick={() => { setAddMemberError(null); setIsAddMemberOpen(true); }}
                  className="rounded-xl border-[#E6EEEA] text-xs font-bold text-[#0A4144] hover:bg-[#F8FAF9]"
                >
                  <UserPlus className="h-4 w-4 mr-1.5 text-[#2CCB78]" />
                  Add Teammate
                </Button>
                <Button
                  onClick={() => { setAssignTaskError(null); setIsAssignTaskOpen(true); }}
                  className="rounded-xl bg-[#2CCB78] text-[#0A373C] text-xs font-bold hover:bg-[#28b86d]"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Assign Task
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <span className="text-[#7B8985] font-semibold">Team Lead</span>
            <p className="font-extrabold text-[#172827] mt-0.5 truncate">{team.leadName}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <span className="text-[#7B8985] font-semibold">Engineers</span>
            <p className="font-extrabold text-[#0A4144] mt-0.5">{members.length} members</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <span className="text-[#7B8985] font-semibold">Assigned Tasks</span>
            <p className="font-extrabold text-[#172827] mt-0.5">{tasks.length} total tasks</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
            <span className="text-[#7B8985] font-semibold">Squad Velocity</span>
            <p className="font-extrabold text-[#2CCB78] mt-0.5">{team.completionRate}% completion</p>
          </div>
        </div>
      </div>

      {/* SECTION 1: ACCOUNTABILITY & PROGRESS LEADERBOARD ("Who is making progress vs who is not") */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E6EEEA] gap-2">
          <div>
            <h2 className="text-base font-bold text-[#172827]">
              Squad Accountability & Progress Velocity
            </h2>
            <p className="text-xs text-[#7B8985]">
              Real-time accountability tracking who is pushing forward vs who is lagging on assigned tasks
            </p>
          </div>
          <span className="text-xs font-bold text-[#0A4144] bg-[#E5F4EB] px-3 py-1 rounded-full w-fit">
            {members.length} Members Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6EEEA] bg-[#F8FAF9]/80 text-[11px] font-bold text-[#7B8985] uppercase tracking-wider">
                <th className="py-3 px-4">Teammate</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Curriculum</th>
                <th className="py-3 px-4 text-center">Tasks Done</th>
                <th className="py-3 px-4">Progress Meter</th>
                <th className="py-3 px-4 text-center">Momentum</th>
                <th className="py-3 px-3 text-right">Last Log</th>
                {isLead && <th className="py-3 px-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EEEA] text-xs font-medium text-[#172827]">
              {members.map((member) => {
                const isMemberSelf = member.userId === currentUserId
                const isMemberLead = member.role === 'lead'

                // Status classification
                let statusLabel = 'High Momentum'
                let statusClass = 'bg-[#E5F4EB] text-[#2CCB78]'
                if (member.completionRate < 30) {
                  statusLabel = 'Needs Push'
                  statusClass = 'bg-[#B96B70]/10 text-[#B96B70]'
                } else if (member.completionRate < 70) {
                  statusLabel = 'Progressing'
                  statusClass = 'bg-[#F8FAF9] text-[#0A4144]'
                }

                const initials = member.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase() || 'EN'

                return (
                  <tr key={member.id} className="hover:bg-[#F8FAF9] transition-colors">
                    {/* Teammate Identity */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A4144] text-[#2CCB78] text-xs font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-[#172827] truncate">{member.fullName}</span>
                            {isMemberSelf && (
                              <span className="text-[10px] bg-[#E5F4EB] text-[#0A4144] font-extrabold px-1.5 py-0.2 rounded-md">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#7B8985] truncate block">{member.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-3">
                      <span
                        className={cn(
                          'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase',
                          isMemberLead ? 'bg-[#0A4144] text-[#2CCB78]' : 'bg-[#F3F7F6] text-[#7B8985]'
                        )}
                      >
                        {member.role}
                      </span>
                    </td>

                    {/* Phase */}
                    <td className="py-3 px-3">
                      <span className="rounded-md bg-[#F8FAF9] border border-[#E6EEEA] px-2 py-0.5 text-[11px] font-semibold text-[#0A4144]">
                        {member.currentPhase}
                      </span>
                    </td>

                    {/* Tasks Completed / Assigned */}
                    <td className="py-3 px-4 text-center tabular-nums">
                      <span className="font-bold text-[#172827]">
                        {member.completedTasksCount}
                      </span>
                      <span className="text-[#7B8985] text-[11px]"> / {member.totalAssignedTasks}</span>
                    </td>

                    {/* Progress Bar */}
                    <td className="py-3 px-4 min-w-[130px]">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#0A4144]">{member.completionRate}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F3F7F6] overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500',
                              member.completionRate >= 70
                                ? 'bg-[#2CCB78]'
                                : member.completionRate >= 30
                                ? 'bg-[#0A4144]'
                                : 'bg-[#B96B70]'
                            )}
                            style={{ width: `${member.completionRate}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', statusClass)}>
                        {statusLabel}
                      </span>
                    </td>

                    {/* Last Active */}
                    <td className="py-3 px-3 text-right text-[11px] text-[#7B8985] whitespace-nowrap">
                      {member.lastLogDate ? new Date(member.lastLogDate).toLocaleDateString() : 'No log yet'}
                    </td>

                    {/* Actions (Team Lead only) */}
                    {isLead && (
                      <td className="py-3 px-3 text-right">
                        {!isMemberLead && (
                          <button
                            onClick={() => handleRemoveMember(member.userId, member.fullName)}
                            className="p-1 rounded-lg text-[#7B8985] hover:text-[#B96B70] hover:bg-[#B96B70]/10 transition-colors"
                            title="Remove member from squad"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: ASSIGNED TASKS (Daily, Weekly, Monthly) */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E6EEEA] gap-3">
          <div>
            <h2 className="text-base font-bold text-[#172827]">
              Assigned Squad Tasks
            </h2>
            <p className="text-xs text-[#7B8985]">
              Collaborative milestones assigned to you and your peers across the 7 growth pillars
            </p>
          </div>

          {/* Frequency Filters */}
          <div className="flex items-center gap-1.5 bg-[#F8FAF9] p-1 rounded-xl border border-[#E6EEEA]">
            {(['all', 'daily', 'weekly', 'monthly'] as const).map((freq) => (
              <button
                key={freq}
                onClick={() => setFrequencyFilter(freq)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all',
                  frequencyFilter === freq
                    ? 'bg-[#0A4144] text-[#2CCB78] shadow-xs'
                    : 'text-[#7B8985] hover:text-[#172827]'
                )}
              >
                {freq === 'all' ? 'All Tasks' : `${freq} Tasks`}
              </button>
            ))}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 text-[#7B8985] text-xs">
            <CheckSquare className="h-10 w-10 mx-auto text-[#A5B3AF] mb-2" />
            <p className="font-bold text-[#172827]">No {frequencyFilter !== 'all' ? frequencyFilter : ''} tasks assigned yet</p>
            <p className="text-[11px] text-[#7B8985] mt-1">
              {isLead
                ? 'Click "Assign Task" at the top to give daily, weekly, or monthly tasks to your squad.'
                : 'Your Team Lead has not posted tasks in this category yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => {
              const isAssignedToCurrent = !task.assigned_to || task.assigned_to === currentUserId
              const isToggling = togglingTaskId === task.id
              const isDeleting = deletingTaskId === task.id
              const canDelete = isLead || task.created_by === currentUserId

              return (
                <div
                  key={task.id}
                  className={cn(
                    'p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3',
                    task.isCompletedByCurrentUser
                      ? 'bg-[#F8FAF9] border-[#E6EEEA] opacity-85'
                      : 'bg-white border-[#E6EEEA] hover:border-[#2CCB78]/70 shadow-xs'
                  )}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Checkbox for current user */}
                    <button
                      disabled={!isAssignedToCurrent || isToggling}
                      onClick={() => handleToggleTask(task.id, task.isCompletedByCurrentUser)}
                      className={cn(
                        'mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition-all flex-shrink-0 cursor-pointer disabled:cursor-not-allowed',
                        task.isCompletedByCurrentUser
                          ? 'border-[#2CCB78] bg-[#2CCB78] text-[#0A373C]'
                          : 'border-[#CBD5E1] bg-white hover:border-[#2CCB78]',
                        !isAssignedToCurrent && 'opacity-40'
                      )}
                      title={isAssignedToCurrent ? 'Click to toggle completion' : 'Assigned to another member'}
                    >
                      {task.isCompletedByCurrentUser && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={cn(
                            'text-xs font-bold text-[#172827]',
                            task.isCompletedByCurrentUser && 'line-through text-[#7B8985]'
                          )}
                        >
                          {task.title}
                        </span>

                        {/* Frequency Badge */}
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.2 rounded-md bg-[#0A4144] text-[#2CCB78]">
                          {task.frequency}
                        </span>

                        {/* Pillar Badge */}
                        {task.pillar && (
                          <span className="text-[10px] font-semibold px-2 py-0.2 rounded-md bg-[#E5F4EB] text-[#0A4144]">
                            {task.pillar}
                          </span>
                        )}

                        {/* Assignee Badge */}
                        <span className="text-[10px] font-medium px-2 py-0.2 rounded-md bg-[#F3F7F6] text-[#7B8985] border border-[#E6EEEA]">
                          Assigned: {task.assignedToName}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-[#7B8985] mt-1 line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex items-center gap-3 mt-2 text-[11px] text-[#7B8985]">
                        {task.due_date && (
                          <span className="flex items-center gap-1 font-semibold text-[#E8794B]">
                            <Calendar className="h-3 w-3" /> Due {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        )}
                        <span>
                          {task.totalCompletions} teammate{task.totalCompletions === 1 ? '' : 's'} completed
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {canDelete && (
                    <button
                      disabled={isDeleting}
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 rounded-lg text-[#7B8985] hover:text-[#B96B70] hover:bg-[#B96B70]/10 transition-colors self-end sm:self-center"
                      title="Delete assigned task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal: Add Teammate by Username or Email */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
                  <UserPlus className="h-5 w-5 text-[#2CCB78]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172827]">Recruit Teammate</h3>
                  <p className="text-[11px] text-[#7B8985]">Add engineer to {team.name}</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddMemberOpen(false)}
                className="p-1 rounded-lg text-[#7B8985] hover:bg-[#F8FAF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {addMemberError && (
              <div className="p-3 rounded-xl bg-[#B96B70]/10 border border-[#B96B70]/30 text-xs font-semibold text-[#B96B70]">
                {addMemberError}
              </div>
            )}

            <form onSubmit={handleAddMember} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#172827] mb-1">
                  Engineer Username or Email
                </label>
                <Input
                  required
                  value={memberIdentifier}
                  onChange={(e) => setMemberIdentifier(e.target.value)}
                  placeholder="e.g. @alex, alex@example.com, or GitHub handle"
                  className="rounded-xl border-[#E6EEEA]"
                />
                <p className="text-[11px] text-[#7B8985] mt-1.5">
                  Your teammate can provide you their username or registered email.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E6EEEA]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="rounded-xl border-[#E6EEEA]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isAddingMember || !memberIdentifier.trim()}
                  className="rounded-xl bg-[#2CCB78] text-[#0A373C] font-bold hover:bg-[#28b86d]"
                >
                  {isAddingMember ? 'Adding...' : 'Add to Squad'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Assign Task */}
      {isAssignTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A4144] text-[#2CCB78]">
                  <CheckSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172827]">Assign Squad Task</h3>
                  <p className="text-[11px] text-[#7B8985]">Set milestone for teammates in {team.name}</p>
                </div>
              </div>
              <button
                onClick={() => setIsAssignTaskOpen(false)}
                className="p-1 rounded-lg text-[#7B8985] hover:bg-[#F8FAF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {assignTaskError && (
              <div className="p-3 rounded-xl bg-[#B96B70]/10 border border-[#B96B70]/30 text-xs font-semibold text-[#B96B70]">
                {assignTaskError}
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#172827] mb-1">Task Title</label>
                <Input
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Ship Auth Refactor PR, Solve 2 Medium Trees, 4h Deep Work"
                  className="rounded-xl border-[#E6EEEA]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#172827] mb-1">Description / Definition of Done</label>
                <textarea
                  rows={2}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Optional details or criteria for completing this task..."
                  className="w-full rounded-xl border border-[#E6EEEA] p-2.5 text-xs text-[#172827] focus:outline-none focus:ring-1 focus:ring-[#2CCB78]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Cadence / Frequency */}
                <div>
                  <label className="block font-bold text-[#172827] mb-1">Frequency</label>
                  <select
                    value={taskFrequency}
                    onChange={(e) => setTaskFrequency(e.target.value as any)}
                    className="w-full h-9 rounded-xl border border-[#E6EEEA] bg-white px-3 text-xs font-semibold text-[#0A4144] focus:outline-none focus:ring-1 focus:ring-[#2CCB78]"
                  >
                    <option value="daily">Daily Task</option>
                    <option value="weekly">Weekly Task</option>
                    <option value="monthly">Monthly Task</option>
                  </select>
                </div>

                {/* Pillar */}
                <div>
                  <label className="block font-bold text-[#172827] mb-1">Growth Pillar</label>
                  <select
                    value={taskPillar}
                    onChange={(e) => setTaskPillar(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#E6EEEA] bg-white px-3 text-xs font-semibold text-[#0A4144] focus:outline-none focus:ring-1 focus:ring-[#2CCB78]"
                  >
                    {PILLARS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Assignee */}
                <div>
                  <label className="block font-bold text-[#172827] mb-1">Assign To</label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="w-full h-9 rounded-xl border border-[#E6EEEA] bg-white px-3 text-xs font-semibold text-[#0A4144] focus:outline-none focus:ring-1 focus:ring-[#2CCB78]"
                  >
                    <option value="">Entire Team (All Members)</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.fullName} {m.userId === currentUserId ? '(You)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block font-bold text-[#172827] mb-1">Due Date (Optional)</label>
                  <Input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="h-9 rounded-xl border-[#E6EEEA]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E6EEEA]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAssignTaskOpen(false)}
                  className="rounded-xl border-[#E6EEEA]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isCreatingTask || !taskTitle.trim()}
                  className="rounded-xl bg-[#2CCB78] text-[#0A373C] font-bold hover:bg-[#28b86d]"
                >
                  {isCreatingTask ? 'Assigning...' : 'Assign Task'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
