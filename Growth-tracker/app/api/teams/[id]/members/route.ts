// app/api/teams/[id]/members/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { addMemberToTeam, removeTeamMember } from '@/lib/teams/service'
import { isAdminEmail } from '@/lib/auth/admin'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: teamId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { identifier } = await req.json()
    if (!identifier || typeof identifier !== 'string') {
      return NextResponse.json({ error: 'Username or email is required.' }, { status: 400 })
    }

    const result = await addMemberToTeam(teamId, identifier)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to add member' }, { status: 400 })
    }

    return NextResponse.json({ success: true, memberName: result.memberName })
  } catch (err: any) {
    console.error('[POST /api/teams/[id]/members]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: teamId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const memberUserId = searchParams.get('userId')

    if (!memberUserId) {
      return NextResponse.json({ error: 'Member userId is required.' }, { status: 400 })
    }

    const isAdmin = isAdminEmail(user.email)
    const result = await removeTeamMember(teamId, memberUserId, user.id, isAdmin)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to remove member' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[DELETE /api/teams/[id]/members]', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
