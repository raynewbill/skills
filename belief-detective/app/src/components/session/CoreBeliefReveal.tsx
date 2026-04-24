'use client'

import { useState } from 'react'
import type { CoreBeliefRevealData } from '@/types/session'
import { SCHEMA_INFO, DOMAIN_COLORS } from '@/lib/constants'
import { JournalModal } from './JournalModal'

interface CoreBeliefRevealProps {
  revealData: CoreBeliefRevealData
  sessionId: string
  onNewSession: () => void
}

export function CoreBeliefReveal({ revealData, sessionId, onNewSession }: CoreBeliefRevealProps) {
  const [showJournal, setShowJournal] = useState(false)
  const [journalSaved, setJournalSaved] = useState(false)

  const domainColors = DOMAIN_COLORS[revealData.schema_domain] ?? {
    badge: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    bar: 'bg-indigo-400',
  }
  const schemaInfo = SCHEMA_INFO[revealData.belief_category]

  return (
    <>
      <div className="bg-gradient-to-b from-indigo-50 to-white border border-indigo-100 rounded-3xl p-8 text-center shadow-lg">
        <div className="mb-6">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">A belief pattern found</h2>
          <p className="text-gray-400 text-xs">InnerArrow session complete</p>
        </div>

        {/* Schema name + domain badge */}
        <div className="mb-5">
          <div className="flex items-center justify-center gap-2 mb-3 flex-wrap">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${domainColors.badge}`}>
              {revealData.schema_domain}
            </span>
            <span className="text-gray-400 text-xs">→</span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
              {revealData.belief_category}
            </span>
          </div>

          <blockquote className="text-lg font-semibold text-gray-800 italic px-4 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            "{revealData.belief_statement}"
          </blockquote>

          {schemaInfo && (
            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
              {schemaInfo.description}
            </p>
          )}
        </div>

        {/* Origin note */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 text-sm text-amber-900 mb-4 text-left">
          <p className="font-medium mb-1 text-amber-800">Where this often comes from:</p>
          <p className="leading-relaxed">{revealData.origin_note || schemaInfo?.typicalOrigin}</p>
        </div>

        {/* Possibility note */}
        <div className="bg-indigo-50 rounded-2xl px-5 py-4 text-sm text-indigo-800 mb-5 text-left">
          <p className="font-medium mb-1">What this means:</p>
          <p className="leading-relaxed">
            Schemas like this are learned patterns formed early in life as a way to make sense of
            your world. They feel like truth, but they are not fixed — with awareness, and often
            with the support of a therapist, they can be challenged and changed.
          </p>
        </div>

        {/* Clinical disclaimer */}
        <p className="text-xs text-gray-400 mb-5 px-2 leading-relaxed">
          InnerArrow is a self-reflection tool inspired by Schema Therapy concepts
          (Young, Klosko &amp; Weishaar, 2003). It is not a clinical diagnosis and is
          not a substitute for professional mental health care. If this resonates
          strongly, consider speaking with a therapist.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {!journalSaved ? (
            <button
              onClick={() => setShowJournal(true)}
              className="flex-1 sm:flex-none px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Save to Journal
            </button>
          ) : (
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
