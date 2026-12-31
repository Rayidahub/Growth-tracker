'use client'

// components/github/GitHubConnectionCard.tsx — AeuxGlobal Design System Redesign
import { useState, useEffect } from 'react'
import { Github, CheckCircle2, Loader2, RefreshCw, Unlink } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

interface GitHubConnectionCardProps {
  isConnected: boolean
  githubUsername: string | null
  lastSynced: string | null
  githubClientId: string
}

export function GitHubConnectionCard({
  isConnected: initialConnected,
  githubUsername: initialUsername,
  lastSynced,
  githubClientId,
}: GitHubConnectionCardProps) {
  const { toast } = useToast()
  const [isConnected, setIsConnected] = useState(initialConnected)
  const [githubUsername, setGithubUsername] = useState(initialUsername)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [connectUrl, setConnectUrl] = useState('#')

  useEffect(() => {
    if (githubClientId) {
      const url = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&scope=read:user,repo&redirect_uri=${encodeURIComponent(window.location.origin + '/api/github/callback')}`
      setConnectUrl(url)
    }
  }, [githubClientId])

  const handleDisconnect = async () => {
    if (!confirm('Disconnect GitHub? Your existing activity data will be kept.')) return
    setIsDisconnecting(true)

    try {
      const res = await fetch('/api/github/disconnect', { method: 'DELETE' })
      if (res.ok) {
        setIsConnected(false)
        setGithubUsername(null)
        toast({ variant: 'success', title: 'GitHub disconnected' })
      } else {
        const d = await res.json()
        toast({ variant: 'error', title: 'Disconnect failed', description: d.error })
      }
    } catch {
      toast({ variant: 'error', title: 'Disconnect failed' })
    } finally {
      setIsDisconnecting(false)
    }
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    try {
      const res = await fetch('/api/github/sync', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        toast({
          variant: 'success',
          title: data.alreadySynced ? 'Already up to date' : `Synced ✓`,
          description: data.alreadySynced
            ? 'Synced within the last 15 minutes'
            : `${data.totalCommits} commits across ${data.repoCount} repos`,
        })
      } else {
        toast({ variant: 'error', title: 'Sync failed', description: data.error })
      }
    } catch {
      toast({ variant: 'error', title: 'Sync failed' })
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className={cn(
      'rounded-2xl border p-5 transition-all shadow-card-subtle bg-white',
      isConnected ? 'border-[#2CCB78]/40 bg-[#E5F4EB]/20' : 'border-[#E6EEEA]'
    )}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A4144] text-white">
            <Github className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#172827]">GitHub Integration</p>
            {isConnected && githubUsername ? (
              <p className="text-xs text-[#0A4144] font-semibold flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="h-3 w-3 text-[#2CCB78]" /> Connected as @{githubUsername}
              </p>
            ) : (
              <p className="text-xs text-[#7B8985] mt-0.5 font-medium">Not connected</p>
            )}
          </div>
        </div>

        {isConnected && (
          <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-xs font-bold text-[#0A4144] border border-[#2CCB78]/30">
            Active
          </span>
        )}
      </div>

      {isConnected ? (
        <div className="space-y-3.5">
          <div className="rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] px-4 py-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#7B8985] font-medium">Last synced</span>
              <span className="text-[#172827] font-semibold">{lastSynced ? new Date(lastSynced).toLocaleString() : 'Never'}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#7B8985] font-medium">Permissions</span>
              <span className="text-[#172827] font-semibold">read:user, repo</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#7B8985] font-medium">Auto-sync</span>
              <span className="text-[#0A4144] font-bold">On page load + manual</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E6EEEA] bg-white py-2.5 text-xs font-bold text-[#172827] hover:bg-[#F3F7F6] transition-all disabled:opacity-50 shadow-xs"
            >
              {isSyncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 text-[#0A4144]" />}
              {isSyncing ? 'Syncing…' : 'Sync now'}
            </button>
            <button
              onClick={handleDisconnect}
              disabled={isDisconnecting}
              className="flex items-center gap-2 rounded-xl border border-[#B96B70]/30 bg-white px-3.5 py-2.5 text-xs font-bold text-[#B96B70] hover:bg-[#B96B70]/10 transition-all disabled:opacity-50"
            >
              {isDisconnecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Unlink className="h-3.5 w-3.5" />}
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-[#7B8985] font-medium leading-relaxed">
            Connect your GitHub account to automatically pull commit counts, repositories, languages, and pull requests into your daily growth statistics.
          </p>
          <a
            href={connectUrl}
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#0A4144] hover:bg-[#0A373C] py-2.5 text-xs sm:text-sm font-bold text-white transition-all shadow-sm"
          >
            <Github className="h-4 w-4" />
            Connect GitHub Account
          </a>
        </div>
      )}
    </div>
  )
}
