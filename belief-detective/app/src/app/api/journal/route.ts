import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId, journal_entry } = await req.json()
  if (!sessionId || !journal_entry?.trim()) {
    return NextResponse.json({ error: 'sessionId and journal_entry are required' }, { status: 400 })
  }

  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { data, error } = await supabase
    .from('sessions')
    .update({ journal_entry: journal_entry.trim() })
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ session: data })
}
