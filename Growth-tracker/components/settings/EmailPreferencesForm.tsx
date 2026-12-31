'use client'

// components/settings/EmailPreferencesForm.tsx — AeuxGlobal Design System Redesign
import { useEffect, useState } from 'react'
import { Bell, Mail, Save, Send, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmailPreferences {
  daily_summary: boolean
  weekly_report: boolean
  milestone_alerts: boolean
  marketing_emails: boolean
  notification_frequency: string
}

export function EmailPreferencesForm({ userEmail }: { userEmail: string }) {
  const supabase = createClient()
  const [preferences, setPreferences] = useState<EmailPreferences>({
    daily_summary: true,
    weekly_report: true,
    milestone_alerts: true,
    marketing_emails: false,
    notification_frequency: 'daily',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    setIsLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setIsLoading(false)
      return
    }
    
    const { data, error } = await supabase
      .from('email_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single()
    
    if (!error && data) {
      setPreferences({
        daily_summary: data.daily_summary ?? true,
        weekly_report: data.weekly_report ?? true,
        milestone_alerts: data.milestone_alerts ?? true,
        marketing_emails: data.marketing_emails ?? false,
        notification_frequency: data.notification_frequency ?? 'daily',
      })
    }
    setIsLoading(false)
  }

  const savePreferences = async () => {
    setIsSaving(true)
    setMessage(null)
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setMessage({ type: 'error', text: 'Not authenticated' })
      setIsSaving(false)
      return
    }
    
    if (!userEmail) {
      setMessage({ type: 'error', text: 'User email is missing' })
      setIsSaving(false)
      return
    }
    
    const { error } = await supabase
      .from('email_preferences')
      .upsert({
        user_id: user.id,
        email_address: userEmail,
        daily_summary: preferences.daily_summary,
        weekly_report: preferences.weekly_report,
        milestone_alerts: preferences.milestone_alerts,
        marketing_emails: preferences.marketing_emails,
        notification_frequency: preferences.notification_frequency,
      })
    
    if (error) {
      setMessage({ type: 'error', text: 'Save failed: ' + error.message })
    } else {
      setMessage({ type: 'success', text: 'Notification preferences saved!' })
    }
    
    setIsSaving(false)
  }

  const sendTestEmail = async () => {
    setIsSending(true)
    setMessage(null)
    
    try {
      const response = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage({ type: 'success', text: 'Test email sent! Check your inbox.' })
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to send test email' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to send test email' })
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#E6EEEA] bg-white p-5 shadow-card-subtle animate-pulse">
        <div className="h-4 w-36 rounded bg-[#E6EEEA] mb-3" />
        <div className="h-10 rounded-xl bg-[#F8FAF9]" />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-5">
      <div className="flex items-center gap-3 pb-2 border-b border-[#E6EEEA]">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F4EB] text-[#0A4144]">
          <Bell className="h-4 w-4 text-[#2CCB78]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#172827]">Notification Schedules</h3>
          <p className="text-xs text-[#7B8985]">Automated summaries and streak reminders</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Toggle 1: Daily Summary */}
        <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] hover:bg-white transition-colors">
          <div>
            <p className="text-xs font-bold text-[#172827]">Daily Morning Tasks</p>
            <p className="text-[11px] text-[#7B8985]">Send today's curriculum tasks at your preferred morning hour</p>
          </div>
          <button
            type="button"
            onClick={() => setPreferences({ ...preferences, daily_summary: !preferences.daily_summary })}
            className={cn(
              'relative h-6 w-11 rounded-full transition-colors flex-shrink-0',
              preferences.daily_summary ? 'bg-[#2CCB78]' : 'bg-[#CBDAD6]'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                preferences.daily_summary ? 'translate-x-5' : 'translate-x-0.5'
              )}
            />
          </button>
        </label>
        
        {/* Toggle 2: Weekly Report */}
        <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] hover:bg-white transition-colors">
          <div>
            <p className="text-xs font-bold text-[#172827]">Weekly AI Retrospective</p>
            <p className="text-[11px] text-[#7B8985]">Receive your synthesized weekly review and coaching points</p>
          </div>
          <button
            type="button"
            onClick={() => setPreferences({ ...preferences, weekly_report: !preferences.weekly_report })}
            className={cn(
              'relative h-6 w-11 rounded-full transition-colors flex-shrink-0',
              preferences.weekly_report ? 'bg-[#2CCB78]' : 'bg-[#CBDAD6]'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                preferences.weekly_report ? 'translate-x-5' : 'translate-x-0.5'
              )}
            />
          </button>
        </label>

        {/* Toggle 3: Milestone / Streak Alerts */}
        <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl border border-[#E6EEEA] bg-[#F8FAF9] hover:bg-white transition-colors">
          <div>
            <p className="text-xs font-bold text-[#172827]">Streak Saver Reminder</p>
            <p className="text-[11px] text-[#7B8985]">Evening alert if today's log hasn't been submitted yet</p>
          </div>
          <button
            type="button"
            onClick={() => setPreferences({ ...preferences, milestone_alerts: !preferences.milestone_alerts })}
            className={cn(
              'relative h-6 w-11 rounded-full transition-colors flex-shrink-0',
              preferences.milestone_alerts ? 'bg-[#2CCB78]' : 'bg-[#CBDAD6]'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform',
                preferences.milestone_alerts ? 'translate-x-5' : 'translate-x-0.5'
              )}
            />
          </button>
        </label>
      </div>

      {message && (
        <div className={cn(
          'p-3 rounded-xl text-xs font-bold border',
          message.type === 'success'
            ? 'bg-[#E5F4EB] text-[#0A4144] border-[#2CCB78]/40'
            : 'bg-[#B96B70]/10 text-[#B96B70] border-[#B96B70]/30'
        )}>
          {message.text}
        </div>
      )}

      <div className="flex gap-2.5 pt-2">
        <Button
          type="button"
          onClick={savePreferences}
          disabled={isSaving}
          className="flex-1 h-11 rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] font-bold text-[#0A373C] shadow-btn-accent text-xs sm:text-sm"
        >
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4 fill-[#0A373C]" />}
          Save Notification Settings
        </Button>
        <Button
          type="button"
          onClick={sendTestEmail}
          disabled={isSending}
          variant="outline"
          className="h-11 rounded-xl border-[#E6EEEA] bg-white text-[#172827] hover:bg-[#F3F7F6] font-semibold text-xs sm:text-sm"
        >
          {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4 text-[#7B8985]" />}
          Send Test
        </Button>
      </div>
    </div>
  )
}
