'use client'

import { useState } from 'react'
import type { CoreBeliefRevealData } from '@/types/session'
import { BELIEF_CATEGORY_DESCRIPTIONS } from '@/lib/constants'
import { JournalModal } from './JournalModal'

interface CoreBeliefRevealProps {
  revealData: CoreBeliefRevealData
  sessionId: string
  onNewSession: () => void
}

const CATEGORY_COLORS: Record<string, string> = {
  Unlovability: 'bg-rose-100 text-rose-700 border-rose-200',
  Helplessness: 'bg-amber-100 text-amber-700 border-amber-200',
  Worthlessness: 'bg-orange-100 text-orange-700 border-orange-200',
  Abandonment: 'bg-purple-100 text-purple-700 border-purple-200',
  Danger: 'bg-blue-100 text-blue-700 border-blue-200',
}

export function CoreBeliefReveal({ revealData, sessionId, onNewSession }: CoreBeliefRevealProps) {
  const [showJournal, setShowJournal] = useState(false)
  const [journalSaved, setJournalSaved] = useState(false)

  const colorClass = CATEGORY_COLORS[revealData.belief_category] ?? 'bg-indigo-100 text-indigo-700 border-indigo-200'

  return (
    <>
      <div className="bg-gradient-to-b from-indigo-50 to-white border border-indigo-100 rounded-3xl p-8 text-center shadow-lg animate-fade-in">
        <div className="mb-6">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Core Belief Found</h2>
          <p className="text-gray-500 text-sm">Your InnerArrow session is complete</p>
        </div>

        <div className="mb-6">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${colorClass} mb-4`}>
            {revealData.belief_category}
          </span>
          <blockquote className="text-xl font-semibold text-gray-800 italic px-4 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            "{revealData.belief_statement}"
          </blockquote>
          <p className="text-sm text-gray-500 mt-3">
            {BELIEF_CATEGORY_DESCRIPTIONS[revealData.belief_category]}
          </p>
        </div>

        <div className="bg-indigo-50 rounded-2xl px-6 py-4 text-sm text-indigo-800 mb-6 text-left">
          <p className="font-medium mb-1">Remember:</p>
          <p>This belief was likely formed to protect you. It made sense once. But beliefs like this are learned — which means they can be unlearned, with time and awareness.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {!journalSaved && (
            <button
              onClick={() => setShowJournal(true)}
              className="flex-1 sm:flex-none px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Save to Journal
            </button>
          )}
          {journalSaved && (
            <div className="flex-1 sm:flex-none px-6 py-3 bg-green-50 text-green-700 rounded-xl font-medium border border-green-200 text-center">
              ✓ Journal saved
            </div>
          )}
          <button
            onClick={onNewSession}
            className="flex-1 sm:flex-none px-6 py-3 bg-white text-gray-700 rounded-xl font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            New Session
          </button>
        </div>
      </div>

      {showJournal && (
        <JournalModal
          sessionId={sessionId}
          onClose={() => setShowJournal(false)}
          onSaved={() => {
            setJournalSaved(true)
            setShowJournal(false)
          }}
        />
      )}
    </>
  )
}
