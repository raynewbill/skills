'use client'

import type { BeliefPattern } from '@/types/session'

interface BeliefPatternChartProps {
  patterns: BeliefPattern[]
  isPremium: boolean
}

const CATEGORY_COLORS: Record<string, string> = {
  Unlovability: 'bg-rose-400',
  Helplessness: 'bg-amber-400',
  Worthlessness: 'bg-orange-400',
  Abandonment: 'bg-purple-400',
  Danger: 'bg-blue-400',
}

export function BeliefPatternChart({ patterns, isPremium }: BeliefPatternChartProps) {
  const maxCount = patterns.length > 0 ? Math.max(...patterns.map((p) => p.occurrence_count)) : 1

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm relative">
      <h3 className="font-semibold text-gray-900 mb-1">Belief Patterns</h3>
      <p className="text-sm text-gray-400 mb-5">Your most common core beliefs over time</p>

      {!isPremium && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-10">
          <div className="text-3xl mb-3">🔒</div>
          <p className="font-semibold text-gray-800 mb-1">Premium feature</p>
          <p className="text-sm text-gray-500 mb-4 text-center px-6">Upgrade to see your belief pattern history</p>
          <a
            href="/settings"
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Upgrade →
          </a>
        </div>
      )}

      {patterns.length === 0 && isPremium && (
        <p className="text-sm text-gray-400 py-8 text-center">Complete more sessions to see your patterns.</p>
      )}

      <div className="space-y-3">
        {patterns.map((pattern) => (
          <div key={pattern.belief_category}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-700 font-medium">{pattern.belief_category}</span>
              <span className="text-xs text-gray-400">{pattern.occurrence_count}×</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${CATEGORY_COLORS[pattern.belief_category] ?? 'bg-indigo-400'}`}
                style={{ width: `${(pattern.occurrence_count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
