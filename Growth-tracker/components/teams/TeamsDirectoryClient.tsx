'use client'

// components/teams/TeamsDirectoryClient.tsx — AeuxGlobal Design System
import { useState } from 'react'
import Link from 'next/link'
import {
  Users, Plus, KeyRound, Search, CheckCircle2,
  Copy, Check, ArrowRight, Shield, Award, UserPlus, X, Sparkles
} from 'lucide-react'
import type { TeamWithStats } from '@/lib/teams/service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface TeamsDirectoryClientProps {
  initialTeams: TeamWithStats[]
  currentUserId: string
  currentUserEmail: string
  currentUserName: string
  isAdmin: boolean
}

export function TeamsDirectoryClient({
  initialTeams,
  currentUserId,
  currentUserEmail,
  currentUserName,
  isAdmin,
}: TeamsDirectoryClientProps) {
  const [teams, setTeams] = useState<TeamWithStats[]>(initialTeams)
  const [search, setSearch] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false)

  // Form states
  const [teamName, setTeamName] = useState('')
  const [teamDescription, setTeamDescription] = useState('')
  const [joinCodeInput, setJoinCodeInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const filteredTeams = teams.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    (t.description && t.description.toLowerCase().includes(search.toLowerCase())) ||
    t.leadName.toLowerCase().includes(search.toLowerCase())
  )

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) return

    setIsSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: teamName.trim(), description: teamDescription.trim() }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create team')

      // Refresh teams
      const newTeam: TeamWithStats = {
        ...data.team,
        leadName: currentUserName,
        leadEmail: currentUserEmail,
        membersCount: 1,
        tasksCount: 0,
        completionRate: 0,
        userRole: 'lead',
      }
      setTeams([newTeam, ...teams])
      setIsCreateModalOpen(false)
      setTeamName('')
      setTeamDescription('')
    } catch (err: any) {
      setErrorMsg(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!joinCodeInput.trim()) return

    setIsSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await fetch('/api/teams/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode: joinCodeInput.trim().toUpperCase() }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to join team')

      // Reload window to fetch updated membership
      window.location.reload()
    } catch (err: any) {
      setErrorMsg(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const ledCount = teams.filter((t) => t.lead_id === currentUserId).length

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-xs font-bold text-[#0A4144]">
              <Users className="h-3.5 w-3.5 text-[#2CCB78]" />
              Peer Accountability Squads
            </span>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0A4144] px-2.5 py-0.5 text-xs font-bold text-[#2CCB78]">
                <Shield className="h-3 w-3" />
                Admin All-Access
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
            Teams & Collaborative Groups
          </h1>
          <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
            Form engineering squads, assign daily/weekly/monthly goals to each other, and see who is making progress in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            onClick={() => { setErrorMsg(null); setIsJoinModalOpen(true); }}
            className="rounded-xl border-[#E6EEEA] bg-white text-xs font-bold text-[#0A4144] hover:border-[#2CCB78] hover:bg-[#F8FAF9] shadow-xs"
          >
            <KeyRound className="h-4 w-4 mr-1.5 text-[#2CCB78]" />
            Join with Code
          </Button>
          <Button
            onClick={() => { setErrorMsg(null); setIsCreateModalOpen(true); }}
            className="rounded-xl bg-[#2CCB78] text-xs font-bold text-[#0A373C] hover:bg-[#28b86d] shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Create Squad
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#7B8985] uppercase tracking-wider">Your Squads</p>
            <p className="text-3xl font-black text-[#172827] mt-1">{teams.length}</p>
            <p className="text-[11px] text-[#7B8985] mt-0.5">Active engineering teams</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5F4EB] text-[#0A4144]">
            <Users className="h-6 w-6 text-[#2CCB78]" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#7B8985] uppercase tracking-wider">Teams You Lead</p>
            <p className="text-3xl font-black text-[#0A4144] mt-1">{ledCount}</p>
            <p className="text-[11px] text-[#7B8985] mt-0.5">Team Lead authority</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A4144] text-[#2CCB78]">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#7B8985] uppercase tracking-wider">Accountability Mode</p>
            <p className="text-sm font-black text-[#172827] mt-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#2CCB78]" />
              Daily • Weekly • Monthly
            </p>
            <p className="text-[11px] text-[#7B8985] mt-0.5">Assigned collaborative tasks</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8FAF9] text-[#0A4144] border border-[#E6EEEA]">
            <Sparkles className="h-6 w-6 text-[#2CCB78]" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams by name, description, or lead..."
            className="pl-10 h-10 rounded-xl border-[#E6EEEA] bg-white text-xs font-medium focus:ring-1 focus:ring-[#2CCB78]"
          />
        </div>
      </div>

      {/* Teams Grid */}
      {filteredTeams.length === 0 ? (
        <div className="rounded-2xl border border-[#E6EEEA] bg-white p-12 text-center shadow-card-subtle">
          <Users className="h-12 w-12 mx-auto text-[#A5B3AF] mb-3" />
          <h3 className="text-base font-bold text-[#172827]">No teams found</h3>
          <p className="text-xs text-[#7B8985] max-w-md mx-auto mt-1">
            {teams.length === 0
              ? 'You are not a member of any squads yet. Create your first team or enter a join code from your team lead.'
              : 'No teams match your current search query.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="rounded-xl bg-[#2CCB78] text-xs font-bold text-[#0A373C] hover:bg-[#28b86d]"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Create Team
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsJoinModalOpen(true)}
              className="rounded-xl border-[#E6EEEA] text-xs font-bold text-[#0A4144]"
            >
              <KeyRound className="h-4 w-4 mr-1.5 text-[#2CCB78]" />
              Join with Code
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTeams.map((team) => {
            const isLead = team.lead_id === currentUserId
            const hasCopied = copiedCode === team.join_code

            return (
              <div
                key={team.id}
                className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle flex flex-col justify-between hover:border-[#2CCB78]/60 transition-all group"
              >
                <div>
                  {/* Top Bar: Role badge & Join code */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={cn(
                        'text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider',
                        isLead
                          ? 'bg-[#0A4144] text-[#2CCB78]'
                          : 'bg-[#E5F4EB] text-[#0A4144]'
                      )}
                    >
                      {isLead ? 'Team Lead' : 'Member'}
                    </span>

                    {/* Join Code Click to Copy */}
                    <button
                      onClick={() => handleCopyCode(team.join_code)}
                      title="Click to copy join code"
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#7B8985] hover:text-[#0A4144] bg-[#F8FAF9] px-2 py-0.5 rounded-lg border border-[#E6EEEA] transition-colors"
                    >
                      <span>Code: {team.join_code}</span>
                      {hasCopied ? (
                        <Check className="h-3 w-3 text-[#2CCB78]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  {/* Team Name & Description */}
                  <h3 className="text-base font-bold text-[#172827] group-hover:text-[#0A4144] transition-colors">
                    {team.name}
                  </h3>
                  <p className="text-xs text-[#7B8985] mt-1 line-clamp-2 min-h-[32px]">
                    {team.description || 'Dedicated engineering collaboration squad.'}
                  </p>

                  {/* Lead Info */}
                  <div className="mt-4 pt-3 border-t border-[#E6EEEA] flex items-center justify-between text-xs text-[#7B8985]">
                    <span>Team Lead:</span>
                    <span className="font-bold text-[#172827] truncate max-w-[140px]">
                      {team.leadName}
                    </span>
                  </div>

                  {/* Velocity Progress Bar */}
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#7B8985]">Progress Velocity</span>
                      <span className="text-[#0A4144] font-bold">{team.completionRate}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F3F7F6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2CCB78] transition-all duration-500"
                        style={{ width: `${team.completionRate}%` }}
                      />
                    </div>
                  </div>

                  {/* Counts */}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#7B8985]">
                    <span>{team.membersCount} Engineers</span>
                    <span>{team.tasksCount} Active Tasks</span>
                  </div>
                </div>

                {/* Enter Workspace Link */}
                <div className="mt-5 pt-3 border-t border-[#E6EEEA]">
                  <Link
                    href={`/teams/${team.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#F8FAF9] hover:bg-[#0A4144] text-[#0A4144] hover:text-[#2CCB78] text-xs font-bold transition-all"
                  >
                    Enter Squad Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal: Create Team */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
                  <Users className="h-5 w-5 text-[#2CCB78]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172827]">Create Engineering Squad</h3>
                  <p className="text-[11px] text-[#7B8985]">You will become the Team Lead</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-[#7B8985] hover:bg-[#F8FAF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#B96B70]/10 border border-[#B96B70]/30 text-xs font-semibold text-[#B96B70]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateTeam} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#172827] mb-1">Squad Name</label>
                <Input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Frontend Titans, Backend Core, CloudOps"
                  className="rounded-xl border-[#E6EEEA]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#172827] mb-1">Focus / Mission Description</label>
                <textarea
                  rows={3}
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="What is this squad collaborating on? e.g. Mastering Next.js, DSA daily drills, shipping MVP."
                  className="w-full rounded-xl border border-[#E6EEEA] p-2.5 text-xs text-[#172827] focus:outline-none focus:ring-1 focus:ring-[#2CCB78]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E6EEEA]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl border-[#E6EEEA]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !teamName.trim()}
                  className="rounded-xl bg-[#2CCB78] text-[#0A373C] font-bold hover:bg-[#28b86d]"
                >
                  {isSubmitting ? 'Creating...' : 'Create Squad'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Join Team by Code */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6EEEA]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
                  <KeyRound className="h-5 w-5 text-[#2CCB78]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172827]">Join an Existing Squad</h3>
                  <p className="text-[11px] text-[#7B8985]">Enter the unique squad join code</p>
                </div>
              </div>
              <button
                onClick={() => setIsJoinModalOpen(false)}
                className="p-1 rounded-lg text-[#7B8985] hover:bg-[#F8FAF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#B96B70]/10 border border-[#B96B70]/30 text-xs font-semibold text-[#B96B70]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleJoinTeam} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#172827] mb-1">Squad Join Code</label>
                <Input
                  required
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. AB12CD34"
                  className="rounded-xl border-[#E6EEEA] font-mono uppercase tracking-wider text-sm font-bold"
                />
                <p className="text-[11px] text-[#7B8985] mt-1.5">
                  Ask your Team Lead to copy and provide you with their squad&apos;s 8-character join code.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E6EEEA]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsJoinModalOpen(false)}
                  className="rounded-xl border-[#E6EEEA]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !joinCodeInput.trim()}
                  className="rounded-xl bg-[#0A4144] text-[#2CCB78] font-bold hover:bg-[#0A373C]"
                >
                  {isSubmitting ? 'Joining...' : 'Join Squad'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
