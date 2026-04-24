'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const FEELING_EXAMPLES = [
  'I feel anxious about a conversation I need to have',
  "I feel like I'm not good enough at my job",
  "I feel hurt when people don't reach out to me",
  'I feel overwhelmed and like giving up',
  'I feel scared of being judged',
]

export function SessionStarter() {
  const [feeling, setFeeling] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleStart() {
    if (!feeling.trim()) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initial_feeling: feeling.trim() }),
      })

      if (res.status === 402) {
        setError('You have used your 3 free sessions this month. Upgrade to continue.')
        return
      }

      if (!res.ok) {
        setError('Something went wrong. Please try again.')
        return
      }

      const { session } = await res.json()
      router.push(`/session/${session.id}`)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-8">
        <div className="text-5xl mb-4">✦</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">What are you feeling?</h1>
        <p className="text-gray-500">
          Describe the emotion you're experiencing right now. InnerArrow will trace it to its source.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        <textarea
          value={feeling}
          onChange={(e) => setFeeling(e.target.value)}
          placeholder="I feel..."
          rows={4}
          className="w-full border border-gray-200 rounded-2xl p-4 text-gray-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 mb-4"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.metaKey) handleStart()
          }}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={!feeling.trim() || loading}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Starting session…' : 'Begin Detective Session →'}
        </button>
      </div>

      <div className="mt-6">
        <p className="text-xs text-gray-400 text-center mb-3">Not sure where to start? Try one of these:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {FEELING_EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => setFeeling(example)}
              className="text-xs px-3 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-full hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
