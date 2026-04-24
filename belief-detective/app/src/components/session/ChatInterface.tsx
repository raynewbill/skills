'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import { MessageBubble } from './MessageBubble'
import { BeliefChainVisual } from './BeliefChainVisual'
import { CoreBeliefReveal } from './CoreBeliefReveal'
import type { Session, Message } from '@/types/session'

interface ChatInterfaceProps {
  session: Session
  initialMessages: Message[]
}

export function ChatInterface({ session, initialMessages }: ChatInterfaceProps) {
  const router = useRouter()
  const [inputValue, setInputValue] = useState('')
  const [turnCount, setTurnCount] = useState(session.turn_count)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const hasAutoStarted = useRef(false)

  const { messages, isStreaming, revealData, sendMessage, setInitialMessages, error } =
    useStreamingChat()

  // Load existing messages or auto-start the session
  useEffect(() => {
    if (initialMessages.length > 0) {
      setInitialMessages(
        initialMessages.map((m) => ({ role: m.role, content: m.content }))
      )
    } else if (!hasAutoStarted.current) {
      hasAutoStarted.current = true
      sendMessage(session.id, session.initial_feeling)
      setTurnCount((t) => t + 2)
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    if (!inputValue.trim() || isStreaming || revealData) return
    const msg = inputValue.trim()
    setInputValue('')
    setTurnCount((t) => t + 2)
    await sendMessage(session.id, msg)
  }

  const isCompleted = session.reveal_triggered || !!revealData

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto">
      {/* Belief chain progress */}
      <div className="px-4 pt-4 pb-2">
        <BeliefChainVisual turnCount={turnCount} revealTriggered={isCompleted} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            role={msg.role}
            content={msg.content}
            isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
          />
        ))}

        {/* Reveal card */}
        {revealData && (
          <div className="mt-6">
            <CoreBeliefReveal
              revealData={revealData}
              sessionId={session.id}
              onNewSession={() => router.push('/session')}
            />
          </div>
        )}

        {error && (
          <div className="text-center text-sm text-red-500 py-2">{error}</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      {!isCompleted && (
        <div className="px-4 pb-6 pt-2">
          <div className="flex gap-3 bg-white border border-gray-200 rounded-2xl p-3 shadow-sm">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Share what comes up for you…"
              disabled={isStreaming}
              className="flex-1 text-sm text-gray-800 outline-none placeholder-gray-400 disabled:opacity-60"
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isStreaming}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-indigo-700 transition-colors"
            >
              {isStreaming ? '…' : 'Send'}
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">
            This is not therapy. InnerArrow is a self-reflection tool.
          </p>
        </div>
      )}
    </div>
  )
}
