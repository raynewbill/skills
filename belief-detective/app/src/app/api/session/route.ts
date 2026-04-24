import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'
import { checkSessionAllowed, ensureUserExists } from '@/lib/usage'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { initial_feeling, screener_answers } = await req.json()
  if (!initial_feeling?.trim()) {
    return NextResponse.json({ error: 'initial_feeling is required' }, { status: 400 })
  }

  const clerkUser = await currentUser()
  await ensureUserExists(userId, clerkUser?.emailAddresses[0]?.emailAddress ?? '')

  const allowed = await checkSessionAllowed(userId)
  if (!allowed.allowed) {
    return NextResponse.json(
      { error: 'monthly_limit_reached', sessionsRemaining: 0 },
      { status: 402 }
    )
  }

  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { data: session, error } = await supabase
    .from('sessions')
    .insert({
      user_id: dbUser.id,
      initial_feeling: initial_feeling.trim(),
      screener_answers: screener_answers ?? null,
      status: 'active',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Increment the monthly session counter
  const { data: userRow } = await supabase
    .from('users')
    .select('sessions_this_month')
    .eq('id', dbUser.id)
    .single()

  await supabase
    .from('users')
    .update({ sessions_this_month: (userRow?.sessions_this_month ?? 0) + 1 })
    .eq('id', dbUser.id)

  return NextResponse.json({ session, sessionsRemaining: allowed.sessionsRemaining })
}

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id, subscription_tier, sessions_this_month')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ sessions: [], user: null })

  const { data: sessions } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', dbUser.id)
    .order('created_at', { ascending: false })
    .limit(20)

  return NextResponse.json({ sessions: sessions ?? [], user: dbUser })
}
