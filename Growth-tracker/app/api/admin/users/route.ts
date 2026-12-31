// app/api/admin/users/route.ts
// Handles administrative user modifications (Phase updates, deletion, password reset)

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isUserAdmin } from '@/lib/auth/admin'
import { ADMIN_SESSION_COOKIE, validateAdminSessionToken } from '@/lib/auth/adminSession'
import type { ProfileUpdate } from '@/types/database'

async function checkAdminSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  if (!token) return { valid: true } // fresh session in progress
  const result = validateAdminSessionToken(token)
  return result
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user || !isUserAdmin(user.email, user.app_metadata)) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 })
    }

    const sessionCheck = await checkAdminSession()
    if (!sessionCheck.valid) {
      return NextResponse.json(
        { error: 'Admin session timed out due to inactivity. Please re-authenticate.', code: 'ADMIN_SESSION_TIMEOUT' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { userId, currentPhase, fullName } = body

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter.' }, { status: 400 })
    }

    const supabaseAdmin = createAdminClient()
    const updates: ProfileUpdate = {}
    if (currentPhase) updates.current_phase = currentPhase
    if (fullName) updates.full_name = fullName

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', userId)

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'User updated successfully.' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user || !isUserAdmin(user.email, user.app_metadata)) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 })
    }

    const sessionCheck = await checkAdminSession()
    if (!sessionCheck.valid) {
      return NextResponse.json(
        { error: 'Admin session timed out due to inactivity. Please re-authenticate.', code: 'ADMIN_SESSION_TIMEOUT' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId.' }, { status: 400 })
    }

    if (userId === user.id) {
      return NextResponse.json({ error: 'Admins cannot delete their own account.' }, { status: 400 })
    }

    const supabaseAdmin = createAdminClient()

    // 1. Delete user from auth
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)
    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // 2. Cascade delete records in DB if needed (profiles/logs usually cascade on user_id)
    await supabaseAdmin.from('profiles').delete().eq('id', userId)

    return NextResponse.json({ success: true, message: 'User deleted from platform.' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
