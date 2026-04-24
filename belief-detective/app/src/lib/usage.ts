import { createServiceSupabaseClient } from './supabase/server'
import { FREE_SESSIONS_PER_MONTH } from './constants'
import type { User } from '@/types/session'

export async function checkSessionAllowed(clerkUserId: string): Promise<{
  allowed: boolean
  reason?: 'monthly_limit_reached' | 'user_not_found'
  sessionsRemaining?: number
}> {
  const supabase = createServiceSupabaseClient()

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single()

  if (error || !user) {
    return { allowed: false, reason: 'user_not_found' }
  }

  // Reset monthly counter if month has rolled over
  if (new Date(user.month_reset_at) <= new Date()) {
    await supabase
      .from('users')
      .update({
        sessions_this_month: 0,
        month_reset_at: getNextMonthReset(),
      })
      .eq('id', user.id)
    user.sessions_this_month = 0
  }

  if (user.subscription_tier === 'free') {
    const remaining = FREE_SESSIONS_PER_MONTH - user.sessions_this_month
    if (remaining <= 0) {
      return { allowed: false, reason: 'monthly_limit_reached' }
    }
    return { allowed: true, sessionsRemaining: remaining }
  }

  return { allowed: true }
}

export async function incrementSessionCount(clerkUserId: string) {
  const supabase = createServiceSupabaseClient()
  await supabase.rpc('increment_session_count', { p_clerk_user_id: clerkUserId })
}

export async function ensureUserExists(clerkUserId: string, email: string): Promise<User> {
  const supabase = createServiceSupabaseClient()

  const { data: existing } = await supabase
    .from('users')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single()

  if (existing) return existing as User

  const { data: created, error } = await supabase
    .from('users')
    .insert({ clerk_user_id: clerkUserId, email })
    .select()
    .single()

  if (error) throw new Error(`Failed to create user: ${error.message}`)
  return created as User
}

function getNextMonthReset(): string {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString()
}
