'use client'

import { useState, useCallback, useRef } from 'react'
import type { Message, CoreBeliefRevealData } from '@/types/session'

interface StreamMessage {
  role: 'user' | 'assistant'
  content: string
}

interface UseStreamingChatResult {
  messages: StreamMessage[]
  isStreaming: boolean
  revealData: CoreBeliefRevealData | null
  sendMessage: (sessionId: string, userMessage: string) => Promise<void>
  setInitialMessages: (msgs: StreamMessage[]) => void
  error: string | null
}

export function useStreamingChat(): UseStreamingChatResult {
  const [messages, setMessages] = useState<StreamMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [revealData, setRevealData] = useState<CoreBeliefRevealData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const setInitialMessages = useCallback((msgs: StreamMessage[]) => {
    setMessages(msgs)
  }, [])

  const sendMessage = useCallback(async (sessionId: string, userMessage: string) => {
    setError(null)
    setIsStreaming(true)

    // Optimistically add user message
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])

    // Placeholder for streaming assistant response
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, userMessage }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to send message')
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // Check for reveal signal at end
        const revealMatch = buffer.match(/\[REVEAL_COMPLETE\](\{.+\})/)
        if (revealMatch) {
          try {
            const data = JSON.parse(revealMatch[1]) as CoreBeliefRevealData
            setRevealData(data)
          } catch {}
          buffer = buffer.replace(/\n?\n?\[REVEAL_COMPLETE\]\{.+\}/, '')
        }

        // Check for error signal
        if (buffer.includes('[ERROR]')) {
          const errMsg = buffer.replace('[ERROR]', '').trim()
          setError(errMsg)
          buffer = errMsg
        }

        const displayContent = buffer
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: displayContent }
          return updated
        })
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      const msg = err instanceof Error ? err.message : 'An error occurred'
      setError(msg)
      setMessages((prev) => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Something went wrong. Please try again.',
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
    }
  }, [])

  return { messages, isStreaming, revealData, sendMessage, setInitialMessages, error }
}
