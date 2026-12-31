'use client'

// components/settings/SettingsForm.tsx — AeuxGlobal Design System Redesign
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Github, Globe, Linkedin, User, Loader2, Save } from 'lucide-react'
import type { Profile } from '@/types/database'
import { cn } from '@/lib/utils'

const PHASES = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'] as const

const settingsSchema = z.object({
  full_name:       z.string().min(1, 'Name is required').max(80),
  current_phase:   z.enum(['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4']),
  github_username: z.string().max(39).nullable().optional(),
  portfolio_url:   z.string().url('Enter a valid URL').or(z.literal('')).nullable().optional(),
  linkedin_url:    z.string().url('Enter a valid URL').or(z.literal('')).nullable().optional(),
})

type SettingsFormValues = z.infer<typeof settingsSchema>

interface SettingsFormProps {
  userId: string
  profile: Profile | null
}

export function SettingsForm({ userId, profile }: SettingsFormProps) {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      full_name:       profile?.full_name ?? '',
      current_phase:   (profile?.current_phase as SettingsFormValues['current_phase']) ?? 'Phase 1',
      github_username: profile?.github_username ?? '',
      portfolio_url:   profile?.portfolio_url ?? '',
      linkedin_url:    profile?.linkedin_url ?? '',
    },
  })

  const selectedPhase = watch('current_phase')

  const onSubmit = async (values: SettingsFormValues) => {
    setIsSaving(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name:       values.full_name,
        current_phase:   values.current_phase,
        github_username: values.github_username || null,
        portfolio_url:   values.portfolio_url || null,
        linkedin_url:    values.linkedin_url || null,
      })
      .eq('id', userId)

    setIsSaving(false)

    if (error) {
      toast({ variant: 'error', title: 'Save failed', description: error.message })
    } else {
      toast({ variant: 'success', title: 'Profile updated ✓' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-[#E6EEEA] bg-white p-6 shadow-card-subtle space-y-5">
      <div className="pb-2 border-b border-[#E6EEEA]">
        <h3 className="text-sm font-bold text-[#172827]">Engineer Profile</h3>
        <p className="text-xs text-[#7B8985]">Personal details and career curriculum phase</p>
      </div>

      {/* Name */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-[#172827]">Full Name</Label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
          <Input
            {...register('full_name')}
            className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
            placeholder="Your name"
          />
        </div>
        {errors.full_name && <p className="text-xs text-[#B96B70]">{errors.full_name.message}</p>}
      </div>

      {/* Phase selector */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-[#172827]">Current Career Phase</Label>
        <div className="flex gap-2 flex-wrap">
          {PHASES.map((phase) => {
            const isSelected = selectedPhase === phase
            return (
              <button
                type="button"
                key={phase}
                onClick={() => setValue('current_phase', phase, { shouldDirty: true })}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all',
                  isSelected
                    ? 'border border-[#2CCB78] bg-[#E5F4EB] text-[#0A4144] shadow-xs'
                    : 'border border-[#E6EEEA] bg-[#F8FAF9] text-[#7B8985] hover:text-[#172827] hover:bg-white'
                )}
              >
                {phase}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* GitHub */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#172827]">GitHub Username</Label>
          <div className="relative">
            <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
            <Input
              {...register('github_username')}
              className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
              placeholder="github_username"
            />
          </div>
          {errors.github_username && <p className="text-xs text-[#B96B70]">{errors.github_username.message}</p>}
        </div>

        {/* LinkedIn */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-[#172827]">LinkedIn URL</Label>
          <div className="relative">
            <Linkedin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
            <Input
              {...register('linkedin_url')}
              className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
              placeholder="https://linkedin.com/in/..."
            />
          </div>
          {errors.linkedin_url && <p className="text-xs text-[#B96B70]">{errors.linkedin_url.message}</p>}
        </div>
      </div>

      {/* Portfolio */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-[#172827]">Portfolio URL</Label>
        <div className="relative">
          <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B8985]" />
          <Input
            {...register('portfolio_url')}
            className="h-11 rounded-xl border-[#E6EEEA] bg-[#F8FAF9] pl-10 text-sm text-[#172827] focus:border-[#2CCB78] focus:ring-2 focus:ring-[#2CCB78]/20"
            placeholder="https://yourportfolio.com"
          />
        </div>
        {errors.portfolio_url && <p className="text-xs text-[#B96B70]">{errors.portfolio_url.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={isSaving || !isDirty}
        className="h-11 w-full rounded-xl bg-[#2CCB78] hover:bg-[#25b56a] font-bold text-[#0A373C] shadow-btn-accent transition-all disabled:opacity-50 text-sm"
      >
        {isSaving ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
        ) : (
          <><Save className="mr-2 h-4 w-4 fill-[#0A373C]" /> Save Profile Changes</>
        )}
      </Button>
    </form>
  )
}
