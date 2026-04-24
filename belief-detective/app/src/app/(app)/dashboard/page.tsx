import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createServiceSupabaseClient } from '@/lib/supabase/server'
import { SessionCard } from '@/components/dashboard/SessionCard'
import { BeliefPatternChart } from '@/components/dashboard/BeliefPatternChart'
import { UsageGate } from '@/components/dashboard/UsageGate'
import type { Session, BeliefPattern } from '@/types/session'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id, subscription_tier, sessions_this_month')
    .eq('clerk_user_id', userId)
    .single()

  const sessions: Session[] = []
  const patterns: BeliefPattern[] = []
  const isPremium = dbUser?.subscription_tier !== 'free'

  if (dbUser) {
    const { data: s } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', dbUser.id)
      .order('created_at', { ascending: false })
      .limit(20)
    sessions.push(...(s ?? []))

    if (isPremium) {
      const { data: p } = await supabase
        .from('belief_patterns')
        .select('*')
        .eq('user_id', dbUser.id)
        .order('occurrence_count', { ascending: false })
      patterns.push(...(p ?? []))
    }
  }

  const sessionsUsed = dbUser?.sessions_this_month ?? 0

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Sessions</h1>
        <Link
          href="/session"
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Session
        </Link>
      </div>

      <div className="mb-6">
        <UsageGate sessionsUsed={sessionsUsed} isPremium={isPremium} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {sessions.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
              <div className="text-4xl mb-3">✦</div>
              <p className="text-gray-500 text-sm">No sessions yet.</p>
              <Link href="/session" className="text-indigo-600 text-sm font-medium hover:underline mt-2 inline-block">
                Start your first session →
              </Link>
            </div>
          ) : (
            sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))
          )}
        </div>

        <div className="lg:col-span-1">
          <BeliefPatternChart patterns={patterns} isPremium={isPremium} />
        </div>
      </div>
    </div>
  )
}
