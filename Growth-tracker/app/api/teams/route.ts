// app/api/teams/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserTeams, createTeam } from '@/lib/teams/service'
import { isAdminEmail } from '@/lib/auth/admin'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = isAdminEmail(user.email)
    const teams = await getUserTeams(user.id, isAdmin)

    return NextResponse.json({ teams })
  } catch (err: any) {
    console.error('[GET /api/teams]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, description } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Team name is required.' }, { status: 400 })
    }

    const result = await createTeam(name.trim(), (description || '').trim(), user.id)

    if (result.error || !result.team) {
      return NextResponse.json({ error: result.error || 'Failed to create team' }, { status: 400 })
    }

    return NextResponse.json({ team: result.team })
  } catch (err: any) {
    console.error('[POST /api/teams]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
