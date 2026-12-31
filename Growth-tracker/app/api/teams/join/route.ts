// app/api/teams/join/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { joinTeamByJoinCode } from '@/lib/teams/service'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { joinCode } = await req.json()
    if (!joinCode || typeof joinCode !== 'string') {
      return NextResponse.json({ error: 'Join code is required.' }, { status: 400 })
    }

    const result = await joinTeamByJoinCode(joinCode, user.id)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to join team.' }, { status: 400 })
    }

    return NextResponse.json({ success: true, teamName: result.teamName })
  } catch (err: any) {
    console.error('[POST /api/teams/join]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
