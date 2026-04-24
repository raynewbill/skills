import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createServiceSupabaseClient } from '@/lib/supabase/server'
import { anthropic, buildSystemPrompt, buildMessages, parseRevealToken, stripRevealToken } from '@/lib/anthropic'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { sessionId, userMessage } = await req.json()
  if (!sessionId || !userMessage?.trim()) {
    return NextResponse.json({ error: 'sessionId and userMessage are required' }, { status: 400 })
  }

  const supabase = createServiceSupabaseClient()

  // Verify session belongs to user
  const { data: dbUser } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', dbUser.id)
    .single()

  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  if (session.reveal_triggered) {
    return NextResponse.json({ error: 'Session already completed' }, { status: 400 })
  }

  // Fetch existing messages
  const { data: existingMessages } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('turn_index', { ascending: true })

  const messageCount = (existingMessages ?? []).length
  const nextTurnIndex = messageCount

  // Save the user's message
  await supabase.from('messages').insert({
    session_id: sessionId,
    role: 'user',
    content: userMessage.trim(),
    turn_index: nextTurnIndex,
  })

  // Build full history for Claude
  const allUserMessages = [
    ...(existingMessages ?? []),
    { role: 'user', content: userMessage.trim(), turn_index: nextTurnIndex },
  ]

  const stream = new ReadableStream({
    async start(controller) {
      let fullText = ''

      try {
        const response = anthropic.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 1024,
          system: buildSystemPrompt(session, messageCount + 1),
          messages: buildMessages(allUserMessages as Parameters<typeof buildMessages>[0]),
        })

        for await (const chunk of response) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            const text = chunk.delta.text
            fullText += text
            // Strip the reveal token prefix before sending to client
            const displayText = fullText.includes('[CORE_BELIEF_REVEAL]')
              ? ''
              : text
            if (displayText) {
              controller.enqueue(new TextEncoder().encode(displayText))
            }
          }
        }

        // Post-stream: if reveal token present, stream the clean message
        const revealData = parseRevealToken(fullText)
        const cleanContent = stripRevealToken(fullText)

        if (revealData) {
          controller.enqueue(new TextEncoder().encode(cleanContent))
        }

        // Save assistant message
        await supabase.from('messages').insert({
          session_id: sessionId,
          role: 'assistant',
          content: cleanContent,
          turn_index: nextTurnIndex + 1,
        })

        // Update session turn count
        await supabase
          .from('sessions')
          .update({ turn_count: messageCount + 2 })
          .eq('id', sessionId)

        // Process the reveal if triggered
        if (revealData) {
          await supabase
            .from('sessions')
            .update({
              core_belief_category: revealData.belief_category,
              schema_domain: revealData.schema_domain,
              core_belief_statement: revealData.belief_statement,
              belief_confidence: revealData.confidence,
              reveal_triggered: true,
              status: 'completed',
              completed_at: new Date().toISOString(),
            })
            .eq('id', sessionId)

          // Upsert belief pattern
          await supabase.from('belief_patterns').upsert(
            {
              user_id: dbUser.id,
              belief_category: revealData.belief_category,
              occurrence_count: 1,
              last_seen_at: new Date().toISOString(),
              first_seen_at: new Date().toISOString(),
            },
            {
              onConflict: 'user_id,belief_category',
              ignoreDuplicates: false,
            }
          )

          // Signal the reveal to the client via a special end-of-stream marker
          const revealSignal = `\n\n[REVEAL_COMPLETE]${JSON.stringify(revealData)}`
          controller.enqueue(new TextEncoder().encode(revealSignal))
        }
      } catch (error) {
        controller.enqueue(
          new TextEncoder().encode('\n\n[ERROR]Something went wrong. Please try again.')
        )
      }

      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  })
}
