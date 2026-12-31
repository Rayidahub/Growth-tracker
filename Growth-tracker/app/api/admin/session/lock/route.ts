// app/api/admin/session/lock/route.ts
// Instantly revokes admin session cookie and logs out to prevent unauthorized physical access

import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_SESSION_COOKIE } from '@/lib/auth/adminSession'

export async function POST() {
  try {
    const cookieStore = await cookies()
    cookieStore.delete(ADMIN_SESSION_COOKIE)

    const supabase = await createClient()
    await supabase.auth.signOut()

    return NextResponse.json({ success: true, locked: true })
  } catch (err: any) {
    console.error('[POST /api/admin/session/lock]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
