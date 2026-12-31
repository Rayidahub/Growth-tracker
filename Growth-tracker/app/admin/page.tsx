// app/admin/page.tsx — GrowthOS Admin Portal (AeuxGlobal Design System)
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { isUserAdmin } from '@/lib/auth/admin'
import { getAdminPlatformData } from '@/lib/admin/service'
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  createAdminSessionToken,
  validateAdminSessionToken,
} from '@/lib/auth/adminSession'
import { AppShell } from '@/components/layout/AppShell'
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient'
import { AdminSessionGuard } from '@/components/admin/AdminSessionGuard'
import { ToastProvider } from '@/components/ui/Toast'
import { ShieldCheck, Sparkles } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Admin Portal — GrowthOS',
  description: 'Manage platform engineers, inspect learning phases, and view systemic activity metrics.',
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  // Check admin authorization
  const isAdmin = isUserAdmin(user.email, user.app_metadata)
  if (!isAdmin) {
    redirect('/dashboard')
  }

  // Validate or initialize secure admin session timeout tracking
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value

  if (sessionToken) {
    const validation = validateAdminSessionToken(sessionToken)
    if (!validation.valid && validation.reason === 'expired') {
      cookieStore.delete(ADMIN_SESSION_COOKIE)
      redirect('/login?timeout=admin&redirectTo=/admin')
    }
  } else {
    // Fresh session start: set signed admin cookie
    const token = createAdminSessionToken(user.id, user.email || '')
    cookieStore.set(ADMIN_COOKIE_OPTIONS.name, token, {
      httpOnly: ADMIN_COOKIE_OPTIONS.httpOnly,
      secure: ADMIN_COOKIE_OPTIONS.secure,
      sameSite: ADMIN_COOKIE_OPTIONS.sameSite,
      path: ADMIN_COOKIE_OPTIONS.path,
      maxAge: ADMIN_COOKIE_OPTIONS.maxAge,
    })
  }

  // Fetch admin platform data
  const { users, stats, error: adminDataError } = await getAdminPlatformData()

  // Fetch current user's profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, current_phase')
    .eq('id', user.id)
    .single()

  return (
    <ToastProvider>
      <AppShell
        userEmail={user.email}
        userName={profile?.full_name}
        currentPhase={profile?.current_phase}
        isAdmin={true}
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-xs font-bold text-[#0A4144]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2CCB78]" />
                  Executive Administration
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172827] tracking-tight">
                User Management
              </h1>
              <p className="text-xs sm:text-sm text-[#7B8985] mt-1 font-medium">
                Manage registered engineers, oversee curriculum progression, and inspect system velocity.
              </p>
            </div>
          </div>

          {adminDataError && (
            <div className="rounded-xl border border-[#B96B70]/30 bg-[#B96B70]/10 p-4 text-xs font-semibold text-[#B96B70]">
              Warning: Encountered issues loading administrative records: {adminDataError}
            </div>
          )}

          {/* Active Admin Session Inactivity Guard (15m Auto-Lock) */}
          <AdminSessionGuard />

          {/* Admin Dashboard Client (Filters, KPIs, Directory Table, Modals) */}
          <AdminDashboardClient
            initialUsers={users}
            stats={stats}
            currentUserEmail={user.email || ''}
          />
        </div>
      </AppShell>
    </ToastProvider>
  )
}
