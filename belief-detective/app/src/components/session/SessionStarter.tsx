'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SCREENER_ITEMS, SCREENER_LABELS } from '@/lib/constants'
import type { ScreenerAnswers } from '@/types/session'

type Step = 'feeling' | 'screener'

const FEELING_EXAMPLES = [
  'I feel anxious about a conversation I need to have',
  "I feel like I'm not good enough at my job",
  "I feel hurt when people don't reach out to me",
  'I feel overwhelmed and like giving up',
  'I feel scared of being judged',
]

export function SessionStarter() {
  const [step, setStep] = useState<Step>('feeling')
  const [feeling, setFeeling] = useState('')
  const [answers, setAnswers] = useState<ScreenerAnswers>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const allAnswered = SCREENER_ITEMS.every((item) => answers[item.id] != null)

  async function handleStart() {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initial_feeling: feeling.trim(),
          screener_answers: answers,
        }),
      })

      if (res.status === 402) {
        setError('You have used your 3 free sessions this month. Upgrade to continue.')
        setStep('feeling')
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

  if (step === 'feeling') {
    return (
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✦</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">What are you feeling?</h1>
          <p className="text-gray-500 text-sm">
            Describe the emotion you&apos;re experiencing. InnerArrow will trace it to its source.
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
              if (e.key === 'Enter' && e.metaKey && feeling.trim()) setStep('screener')
            }}
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <button
            onClick={() => setStep('screener')}
            disabled={!feeling.trim()}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            Continue →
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

  // Step 2: Screener
  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">✦</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">A quick check-in</h1>
        <p className="text-gray-500 text-sm max-w-sm mx-auto">
          Rate how much each statement feels like you right now. This helps InnerArrow focus on what matters most.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-6">
        {SCREENER_ITEMS.map((item, i) => (
          <div key={item.id}>
            <p className="text-sm text-gray-800 font-medium mb-3">
              <span className="text-gray-400 text-xs mr-1">{i + 1}.</span> {item.statement}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((val) => (
                <button
                  key={val}
                  onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: val }))}
                  className={`py-2.5 rounded-xl text-xs font-medium border transition-colors ${
                    answers[item.id] === val
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700'
                  }`}
                >
                  {SCREENER_LABELS[val]}
                </button>
              ))}
            </div>
          </div>
        ))}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="pt-2 space-y-3">
          <button
            onClick={handleStart}
            disabled={!allAnswered || loading}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Starting session…' : 'Begin Session →'}
          </button>
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full py-2 text-gray-400 text-xs hover:text-gray-600 transition-colors"
          >
            Skip check-in and start
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center leading-relaxed">
          These items are inspired by Young&apos;s Schema Questionnaire concepts (Young, 2005).
          Responses are used only to guide this session and are not a clinical assessment.
        </p>
      </div>

      <button
        onClick={() => setStep('feeling')}
        className="mt-4 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 mx-auto"
      >
        ← Back
      </button>
    </div>
  )
}
