import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id, subscription_tier')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ patterns: [], isPremium: false })

  const isPremium = dbUser.subscription_tier !== 'free'

  if (!isPremium) {
    return NextResponse.json({ patterns: [], isPremium: false })
  }

  const { data: patterns } = await supabase
    .from('belief_patterns')
    .select('*')
    .eq('user_id', dbUser.id)
    .order('occurrence_count', { ascending: false })

  return NextResponse.json({ patterns: patterns ?? [], isPremium: true })
}
