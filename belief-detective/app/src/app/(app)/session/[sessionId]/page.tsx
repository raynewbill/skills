import { notFound } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'
import { ChatInterface } from '@/components/session/ChatInterface'

export default async function SessionPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { userId } = await auth()
  if (!userId) return notFound()

  const { sessionId } = await params
  const supabase = createServiceSupabaseClient()

  const { data: dbUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return notFound()

  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .single()

  if (!session) return notFound()

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('turn_index', { ascending: true })

  return (
    <div className="h-[calc(100vh-65px)] flex flex-col">
      <ChatInterface session={session} initialMessages={messages ?? []} />
    </div>
  )
}
