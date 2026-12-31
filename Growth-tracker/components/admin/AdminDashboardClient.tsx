'use client'

// components/admin/AdminDashboardClient.tsx — AeuxGlobal Design System Admin Portal
import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Users, UserCheck, Flame, BarChart2, Search,
  Filter, MoreVertical, Trash2, ArrowUpDown, Download,
  ExternalLink, CheckCircle2, AlertCircle, RefreshCw,
  Shield, Code2, Award, Calendar, ChevronRight, X
} from 'lucide-react'
import type { AdminUserItem, AdminStats } from '@/lib/admin/service'
import { SemiCircularGauge, MetricBarIndicator } from '@/components/ui/VisualMeters'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

interface AdminDashboardClientProps {
  initialUsers: AdminUserItem[]
  stats: AdminStats
  currentUserEmail: string
}

const PHASES = ['All', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as const

export function AdminDashboardClient({
  initialUsers,
  stats,
  currentUserEmail,
}: AdminDashboardClientProps) {
  const { toast } = useToast()
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPhase, setSelectedPhase] = useState<string>('All')
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
  const [selectedUserDetail, setSelectedUserDetail] = useState<AdminUserItem | null>(null)

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.githubUsername && u.githubUsername.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesPhase = selectedPhase === 'All' || u.currentPhase === selectedPhase

      return matchesSearch && matchesPhase
    })
  }, [users, searchQuery, selectedPhase])

  // Handle phase change
  const handlePhaseChange = async (userId: string, newPhase: string) => {
    setUpdatingUserId(userId)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, currentPhase: newPhase }),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Failed to update phase')

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, currentPhase: newPhase } : u))
      )
      if (selectedUserDetail?.id === userId) {
        setSelectedUserDetail((prev) => (prev ? { ...prev, currentPhase: newPhase } : null))
      }

      toast({
        variant: 'success',
        title: 'Phase updated',
        description: `Engineer moved to ${newPhase}.`,
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Update failed',
        description: err.message,
      })
    } finally {
      setUpdatingUserId(null)
    }
  }

  // Handle delete user
  const handleDeleteUser = async (userToDelete: AdminUserItem) => {
    if (userToDelete.email.toLowerCase() === currentUserEmail.toLowerCase()) {
      toast({
        variant: 'error',
        title: 'Action prohibited',
        description: 'You cannot delete your own admin account.',
      })
      return
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete engineer "${userToDelete.fullName}" (${userToDelete.email})? This action cannot be undone.`
    )
    if (!confirmDelete) return

    setDeletingUserId(userToDelete.id)
    try {
      const res = await fetch(`/api/admin/users?userId=${userToDelete.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Failed to delete user')

      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id))
      if (selectedUserDetail?.id === userToDelete.id) {
        setSelectedUserDetail(null)
      }

      toast({
        variant: 'success',
        title: 'User deleted',
        description: `Account for ${userToDelete.email} removed from platform.`,
      })
    } catch (err: any) {
      toast({
        variant: 'error',
        title: 'Deletion failed',
        description: err.message,
      })
    } finally {
      setDeletingUserId(null)
    }
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Full Name', 'Email', 'Current Phase', 'GitHub Username', 'Logs Count', 'Average Score', 'Joined Date', 'Last Sign In']
    const rows = filteredUsers.map((u) => [
      `"${u.fullName.replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${u.currentPhase}"`,
      `"${u.githubUsername || 'N/A'}"`,
      u.logsCount,
      u.avgScore,
      `"${u.createdAt.slice(0, 10)}"`,
      `"${u.lastSignInAt ? u.lastSignInAt.slice(0, 10) : 'Never'}"`,
    ])

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `growthos_users_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Platform KPI Metric Grid (AeuxGlobal Dashboard Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#7B8985] font-semibold mb-2">
            <span>Total Engineers</span>
            <Users className="h-4 w-4 text-[#0A4144]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#172827] tracking-tight">{stats.totalUsers}</span>
            <span className="text-xs font-bold text-[#2CCB78] bg-[#E5F4EB] px-2 py-0.5 rounded-full">
              Registered
            </span>
          </div>
          <p className="text-[11px] text-[#7B8985] mt-2">Active platform members</p>
        </div>

        {/* Active This Week */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#7B8985] font-semibold mb-2">
            <span>Active This Week</span>
            <UserCheck className="h-4 w-4 text-[#2CCB78]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#0A4144] tracking-tight">{stats.activeLoggersWeek}</span>
            <MetricBarIndicator heights={[35, 55, 40, 75, 60, 85, 95]} />
          </div>
          <p className="text-[11px] text-[#7B8985] mt-2">Logged in last 7 days</p>
        </div>

        {/* Platform Avg Productivity */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#7B8985] font-semibold mb-2">
            <span>Platform Velocity</span>
            <BarChart2 className="h-4 w-4 text-[#0A4144]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#172827] tracking-tight">
              {stats.platformAvgScore}
              <span className="text-sm font-semibold text-[#7B8985]">/100</span>
            </span>
            <span className="text-xs font-bold text-[#2CCB78] bg-[#E5F4EB] px-2 py-0.5 rounded-full">
              System Avg
            </span>
          </div>
          <p className="text-[11px] text-[#7B8985] mt-2">Average score across logs</p>
        </div>

        {/* Total Logs & Commits */}
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#7B8985] font-semibold mb-2">
            <span>Total Engineering Logs</span>
            <Flame className="h-4 w-4 text-[#E8794B]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#172827] tracking-tight">{stats.totalLogsFiled}</span>
            <span className="text-xs font-bold text-[#E8794B] bg-[#E8794B]/10 px-2 py-0.5 rounded-full">
              {stats.totalCommits} Commits
            </span>
          </div>
          <p className="text-[11px] text-[#7B8985] mt-2">Documented deep work days</p>
        </div>
      </div>

      {/* Directory Filter & Search Header Card */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8985]" />
            <Input
              type="text"
              placeholder="Search by name, email, or GitHub username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 pl-10 pr-4 text-xs rounded-xl border-[#E6EEEA] bg-[#F8FAF9] focus:bg-white focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="rounded-xl border-[#E6EEEA] bg-white text-[#172827] hover:bg-[#F8FAF9] text-xs font-semibold gap-1.5 h-10 px-3.5"
            >
              <Download className="h-3.5 w-3.5 text-[#0A4144]" />
              <span>Export CSV</span>
            </Button>
          </div>
        </div>

        {/* Phase Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-[#E6EEEA]/60">
          <span className="text-xs font-bold text-[#7B8985] mr-2 flex items-center gap-1 flex-shrink-0">
            <Filter className="h-3.5 w-3.5" />
            Phase:
          </span>
          {PHASES.map((phase) => (
            <button
              key={phase}
              onClick={() => setSelectedPhase(phase)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap',
                selectedPhase === phase
                  ? 'bg-[#0A4144] text-white shadow-xs'
                  : 'bg-[#F8FAF9] text-[#7B8985] hover:bg-[#E5F4EB] hover:text-[#0A4144]'
              )}
            >
              {phase}
            </button>
          ))}
          <span className="text-xs text-[#7B8985] ml-auto font-medium pl-2">
            Showing {filteredUsers.length} of {users.length} engineers
          </span>
        </div>
      </div>

      {/* User Directory Table Card */}
      <div className="rounded-2xl border border-[#E6EEEA] bg-white shadow-card-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6EEEA] bg-[#F8FAF9]/80 text-[11px] font-bold text-[#7B8985] uppercase tracking-wider">
                <th className="py-3.5 px-5">Engineer</th>
                <th className="py-3.5 px-4">Current Phase</th>
                <th className="py-3.5 px-4">GitHub</th>
                <th className="py-3.5 px-4 text-center">Logs</th>
                <th className="py-3.5 px-4 text-center">Avg Score</th>
                <th className="py-3.5 px-4">Last Active</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EEEA] text-xs font-medium text-[#172827]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[#7B8985]">
                    No engineers found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isUpdating = updatingUserId === user.id
                  const isDeleting = deletingUserId === user.id
                  const isSelf = user.email.toLowerCase() === currentUserEmail.toLowerCase()

                  const initials = user.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase() || 'EN'

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-[#F8FAF9] transition-colors group cursor-pointer"
                      onClick={() => setSelectedUserDetail(user)}
                    >
                      {/* Engineer Info */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A4144] text-[#2CCB78] text-xs font-bold flex-shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-[#172827] truncate group-hover:text-[#0A4144] transition-colors">
                                {user.fullName}
                              </p>
                              {isSelf && (
                                <span className="text-[10px] bg-[#E5F4EB] text-[#0A4144] font-extrabold px-1.5 py-0.2 rounded-md">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#7B8985] truncate">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Current Phase Dropdown */}
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          disabled={isUpdating}
                          value={user.currentPhase}
                          onChange={(e) => handlePhaseChange(user.id, e.target.value)}
                          className="h-8 rounded-lg border border-[#E6EEEA] bg-white px-2.5 text-xs font-semibold text-[#0A4144] hover:border-[#2CCB78] focus:outline-none focus:ring-1 focus:ring-[#2CCB78] transition-all cursor-pointer disabled:opacity-50"
                        >
                          <option value="Phase 1">Phase 1</option>
                          <option value="Phase 2">Phase 2</option>
                          <option value="Phase 3">Phase 3</option>
                          <option value="Phase 4">Phase 4</option>
                        </select>
                      </td>

                      {/* GitHub Connection */}
                      <td className="py-3.5 px-4">
                        {user.githubConnected ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#E5F4EB] px-2 py-0.5 text-[11px] font-bold text-[#0A4144]">
                            <Code2 className="h-3 w-3 text-[#2CCB78]" />
                            {user.githubUsername ? `@${user.githubUsername}` : 'Connected'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#A5B3AF]">Not linked</span>
                        )}
                      </td>

                      {/* Logs count */}
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        <span className="font-bold text-[#172827]">{user.logsCount}</span>
                      </td>

                      {/* Average score */}
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        {user.logsCount > 0 ? (
                          <span
                            className={cn(
                              'font-bold px-2 py-0.5 rounded-full text-[11px]',
                              user.avgScore >= 70
                                ? 'bg-[#E5F4EB] text-[#2CCB78]'
                                : user.avgScore >= 50
                                ? 'bg-[#F8FAF9] text-[#0A4144]'
                                : 'bg-[#B96B70]/10 text-[#B96B70]'
                            )}
                          >
                            {user.avgScore}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#A5B3AF]">—</span>
                        )}
                      </td>

                      {/* Last Active */}
                      <td className="py-3.5 px-4 text-[#7B8985] text-[11px] whitespace-nowrap">
                        {user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleDateString() : 'Never'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/users/${user.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#0A4144] bg-[#E5F4EB] hover:bg-[#2CCB78] hover:text-white transition-colors"
                            title="Inspect Full 360° Activity"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Inspect 360°</span>
                          </Link>
                          {!isSelf && (
                            <button
                              disabled={isDeleting}
                              onClick={() => handleDeleteUser(user)}
                              className="p-1.5 rounded-lg text-[#7B8985] hover:text-[#B96B70] hover:bg-[#B96B70]/10 transition-colors disabled:opacity-50"
                              title="Delete Engineer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Slide-over Modal */}
      {selectedUserDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-[#E6EEEA]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A4144] text-[#2CCB78] text-sm font-bold">
                  {selectedUserDetail.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172827]">{selectedUserDetail.fullName}</h3>
                  <p className="text-xs text-[#7B8985]">{selectedUserDetail.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserDetail(null)}
                className="p-1.5 rounded-lg text-[#7B8985] hover:bg-[#F8FAF9] hover:text-[#172827]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Profile Statistics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
                <p className="text-[11px] font-semibold text-[#7B8985]">Curriculum Phase</p>
                <p className="text-sm font-extrabold text-[#0A4144] mt-0.5">{selectedUserDetail.currentPhase}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
                <p className="text-[11px] font-semibold text-[#7B8985]">Logs Filed</p>
                <p className="text-sm font-extrabold text-[#172827] mt-0.5">{selectedUserDetail.logsCount} sessions</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
                <p className="text-[11px] font-semibold text-[#7B8985]">Average Score</p>
                <p className="text-sm font-extrabold text-[#2CCB78] mt-0.5">
                  {selectedUserDetail.avgScore > 0 ? `${selectedUserDetail.avgScore} / 100` : 'No data yet'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E6EEEA]">
                <p className="text-[11px] font-semibold text-[#7B8985]">Joined</p>
                <p className="text-sm font-semibold text-[#172827] mt-0.5">
                  {new Date(selectedUserDetail.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Phase Advancement Controls */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-[#172827]">Promote / Set Curriculum Phase</label>
              <div className="grid grid-cols-4 gap-2">
                {['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'].map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePhaseChange(selectedUserDetail.id, p)}
                    className={cn(
                      'py-2 px-2.5 rounded-xl text-xs font-bold border transition-all',
                      selectedUserDetail.currentPhase === p
                        ? 'border-[#2CCB78] bg-[#E5F4EB] text-[#0A4144]'
                        : 'border-[#E6EEEA] bg-white text-[#7B8985] hover:bg-[#F8FAF9]'
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E6EEEA]">
              <Link
                href={`/admin/users/${selectedUserDetail.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#0A4144] hover:bg-[#0A373C] transition-colors"
              >
                <Shield className="h-3.5 w-3.5 text-[#2CCB78]" />
                Inspect Full 360° Dossier
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedUserDetail(null)}
                className="rounded-xl border-[#E6EEEA]"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
