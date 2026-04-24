import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'

async function getSessionOwnedByUser(sessionId: string, clerkUserId: string) {
  const supabase = createServiceSupabaseClient()
  const { data: dbUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .single()

  if (!dbUser) return null

  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .single()

  return session
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await params
  const supabase = createServiceSupabaseClient()
  const session = await getSessionOwnedByUser(sessionId, userId)
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('turn_index', { ascending: true })

  return NextResponse.json({ session, messages: messages ?? [] })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId } = await params
  const session = await getSessionOwnedByUser(sessionId, userId)
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const allowedFields = ['journal_entry', 'status', 'automatic_thought', 'intermediate_belief']
  const updates: Record<string, unknown> = {}
  for (const field of allowedFields) {
    if (field in body) updates[field] = body[field]
  }

  const supabase = createServiceSupabaseClient()
  const { data: updated, error } = await supabase
    .from('sessions')
    .update(updates)
    .eq('id', sessionId)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ session: updated })
}
