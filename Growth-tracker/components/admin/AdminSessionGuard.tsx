'use client'

// components/admin/AdminSessionGuard.tsx — High-security Admin Inactivity & Session Timeout Guard
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldAlert, Clock, RefreshCw, Lock, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// 15 minutes idle timeout (900,000 ms)
const IDLE_TIMEOUT_MS = 15 * 60 * 1000
// 2 minutes warning threshold (120,000 ms)
const WARNING_THRESHOLD_MS = 2 * 60 * 1000
// Minimum interval between server heartbeat pings (45 seconds)
const HEARTBEAT_INTERVAL_MS = 45 * 1000

const LOCAL_STORAGE_KEY = 'growthos_admin_last_activity'

export function AdminSessionGuard() {
  const router = useRouter()
  const [remainingMs, setRemainingMs] = useState<number>(IDLE_TIMEOUT_MS)
  const [showWarning, setShowWarning] = useState<boolean>(false)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const [isLocked, setIsLocked] = useState<boolean>(false)

  const lastActivityRef = useRef<number>(Date.now())
  const lastHeartbeatRef = useRef<number>(Date.now())

  // Send heartbeat to server to slide the HTTP-only admin session cookie
  const sendHeartbeat = useCallback(async () => {
    try {
      setIsRefreshing(true)
      const res = await fetch('/api/admin/session/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        if (data.code === 'ADMIN_SESSION_TIMEOUT' || res.status === 401) {
          handleForceLock()
          return
        }
      }

      // Reset activity timers
      const now = Date.now()
      lastActivityRef.current = now
      lastHeartbeatRef.current = now
      localStorage.setItem(LOCAL_STORAGE_KEY, now.toString())
      setRemainingMs(IDLE_TIMEOUT_MS)
      setShowWarning(false)
    } catch (err) {
      console.warn('[AdminSessionGuard] Heartbeat failed:', err)
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  // Explicitly lock out admin session
  const handleForceLock = useCallback(async () => {
    setIsLocked(true)
    setShowWarning(false)
    try {
      await fetch('/api/admin/session/lock', { method: 'POST' }).catch(() => {})
    } finally {
      localStorage.removeItem(LOCAL_STORAGE_KEY)
      window.location.href = '/login?timeout=admin&redirectTo=/admin'
    }
  }, [])

  // Record user interaction (mouse, key, touch)
  const recordActivity = useCallback(() => {
    const now = Date.now()
    lastActivityRef.current = now
    localStorage.setItem(LOCAL_STORAGE_KEY, now.toString())

    // If warning was showing and user moves mouse / types, keep remaining time updated
    if (showWarning) {
      // Prompt user or let them click Stay Active
    }

    // Ping server heartbeat if enough time has passed
    if (now - lastHeartbeatRef.current > HEARTBEAT_INTERVAL_MS) {
      sendHeartbeat()
    }
  }, [sendHeartbeat, showWarning])

  // Set up DOM activity listeners and interval ticker
  useEffect(() => {
    // Initial activity baseline
    const now = Date.now()
    lastActivityRef.current = now
    localStorage.setItem(LOCAL_STORAGE_KEY, now.toString())

    // Initial heartbeat ping to make sure session cookie is alive
    sendHeartbeat()

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll']
    const handler = () => recordActivity()

    events.forEach((evt) => window.addEventListener(evt, handler, { passive: true }))

    // Sync across tabs via storage event
    const storageHandler = (e: StorageEvent) => {
      if (e.key === LOCAL_STORAGE_KEY && e.newValue) {
        const remoteActivity = parseInt(e.newValue, 10)
        if (!isNaN(remoteActivity) && remoteActivity > lastActivityRef.current) {
          lastActivityRef.current = remoteActivity
          setRemainingMs(IDLE_TIMEOUT_MS - (Date.now() - remoteActivity))
          setShowWarning(false)
        }
      }
    }
    window.addEventListener('storage', storageHandler)

    // Countdown check every 1 second
    const interval = setInterval(() => {
      const currentNow = Date.now()
      // Check if another tab recorded activity
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (stored) {
        const storedTs = parseInt(stored, 10)
        if (!isNaN(storedTs) && storedTs > lastActivityRef.current) {
          lastActivityRef.current = storedTs
        }
      }

      const idleDuration = currentNow - lastActivityRef.current
      const left = Math.max(0, IDLE_TIMEOUT_MS - idleDuration)
      setRemainingMs(left)

      // Check if warning threshold reached (<= 2 minutes)
      if (left <= WARNING_THRESHOLD_MS && left > 0) {
        setShowWarning(true)
      } else if (left > WARNING_THRESHOLD_MS) {
        setShowWarning(false)
      }

      // Check if timed out completely (0 ms)
      if (left <= 0 && !isLocked) {
        clearInterval(interval)
        handleForceLock()
      }
    }, 1000)

    return () => {
      clearInterval(interval)
      events.forEach((evt) => window.removeEventListener(evt, handler))
      window.removeEventListener('storage', storageHandler)
    }
  }, [recordActivity, sendHeartbeat, handleForceLock, isLocked])

  const secondsLeft = Math.floor(remainingMs / 1000)
  const displayMinutes = Math.floor(secondsLeft / 60)
  const displaySeconds = (secondsLeft % 60).toString().padStart(2, '0')

  return (
    <>
      {/* Subtle Fixed Admin Security Status Badge in Header */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-2 rounded-full border border-[#0A373C]/20 bg-white/95 px-3 py-1.5 shadow-md backdrop-blur-xs text-[11px] font-semibold text-[#0A4144]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#2CCB78]" />
        <span>Admin Security: 15m Auto-Lock</span>
        <span className="text-[#7B8985] font-mono">({displayMinutes}:{displaySeconds})</span>
      </div>

      {/* Inactivity Warning Modal (Appears 2 minutes before timeout) */}
      {showWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#E8794B] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8794B]/15 text-[#E8794B] flex-shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#172827]">
                  Admin Inactivity Warning
                </h3>
                <p className="text-xs text-[#7B8985] mt-1 font-medium leading-relaxed">
                  You have been inactive for over 13 minutes. For platform security, your administrative session will automatically lock in:
                </p>
              </div>
            </div>

            {/* Countdown Badge */}
            <div className="rounded-xl bg-[#F8FAF9] border border-[#E6EEEA] p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-black font-mono text-[#E8794B]">
                <Clock className="h-6 w-6 animate-pulse" />
                <span>{displayMinutes}:{displaySeconds}</span>
              </div>
              <p className="text-[11px] text-[#7B8985] mt-1 font-semibold">
                Unsaved modifications may be locked if this timer expires.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E6EEEA]">
              <Button
                variant="outline"
                size="sm"
                onClick={handleForceLock}
                className="rounded-xl border-[#E6EEEA] text-xs font-bold text-[#B96B70] hover:bg-[#B96B70]/10"
              >
                <Lock className="h-3.5 w-3.5 mr-1.5" />
                Lock Session Now
              </Button>
              <Button
                size="sm"
                disabled={isRefreshing}
                onClick={sendHeartbeat}
                className="rounded-xl bg-[#2CCB78] text-xs font-extrabold text-[#0A373C] hover:bg-[#28b86d] shadow-sm"
              >
                <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', isRefreshing && 'animate-spin')} />
                {isRefreshing ? 'Extending...' : 'Stay Active'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
