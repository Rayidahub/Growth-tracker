// app/api/admin/session/heartbeat/route.ts
// Extends active admin session on user interaction, returns remaining idle time

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { isUserAdmin } from '@/lib/auth/admin'
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  ADMIN_IDLE_TIMEOUT_MS,
  createAdminSessionToken,
  validateAdminSessionToken,
} from '@/lib/auth/adminSession'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user || !isUserAdmin(user.email, user.app_metadata)) {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 })
    }

    const cookieStore = await cookies()
    const currentCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value

    // If cookie existed, validate it's not already expired beyond timeout
    if (currentCookie) {
      const validation = validateAdminSessionToken(currentCookie)
      if (!validation.valid && validation.reason === 'expired') {
        // Already expired
        cookieStore.delete(ADMIN_SESSION_COOKIE)
        return NextResponse.json(
          { error: 'Admin session timed out. Please re-authenticate.', code: 'ADMIN_SESSION_TIMEOUT' },
          { status: 401 }
        )
      }
    }

    // Refresh token with new lastActivity = now
    const updatedToken = createAdminSessionToken(user.id, user.email || '', Date.now())

    cookieStore.set(ADMIN_COOKIE_OPTIONS.name, updatedToken, {
      httpOnly: ADMIN_COOKIE_OPTIONS.httpOnly,
      secure: ADMIN_COOKIE_OPTIONS.secure,
      sameSite: ADMIN_COOKIE_OPTIONS.sameSite,
      path: ADMIN_COOKIE_OPTIONS.path,
      maxAge: ADMIN_COOKIE_OPTIONS.maxAge,
    })

    return NextResponse.json({
      success: true,
      remainingIdleMs: ADMIN_IDLE_TIMEOUT_MS,
      timeoutMinutes: ADMIN_IDLE_TIMEOUT_MS / 60000,
    })
  } catch (err: any) {
    console.error('[POST /api/admin/session/heartbeat]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
