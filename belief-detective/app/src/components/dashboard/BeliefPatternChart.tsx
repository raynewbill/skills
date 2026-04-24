'use client'

import type { BeliefPattern } from '@/types/session'
import { SCHEMA_TO_DOMAIN, DOMAIN_COLORS } from '@/lib/constants'

interface BeliefPatternChartProps {
  patterns: BeliefPattern[]
  isPremium: boolean
}

export function BeliefPatternChart({ patterns, isPremium }: BeliefPatternChartProps) {
  const maxCount = patterns.length > 0 ? Math.max(...patterns.map((p) => p.occurrence_count)) : 1

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm relative">
      <h3 className="font-semibold text-gray-900 mb-0.5">Belief Patterns</h3>
      <p className="text-xs text-gray-400 mb-1">Your most recurring schema themes</p>
      <p className="text-xs text-gray-300 mb-5 italic">
        Based on Young's Schema Therapy framework (2003)
      </p>

      {!isPremium && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center z-10">
          <div className="text-3xl mb-3">🔒</div>
          <p className="font-semibold text-gray-800 mb-1">Premium feature</p>
          <p className="text-sm text-gray-500 mb-4 text-center px-6">
            Upgrade to track your belief patterns over time
          </p>
          <a
            href="/settings"
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Upgrade →
          </a>
        </div>
      )}

      {patterns.length === 0 && isPremium && (
        <p className="text-sm text-gray-400 py-8 text-center">
          Complete more sessions to see your patterns.
        </p>
      )}

      <div className="space-y-3">
        {patterns.map((pattern) => {
          const domain = SCHEMA_TO_DOMAIN[pattern.belief_category]
          const barColor = domain
            ? DOMAIN_COLORS[domain]?.bar ?? 'bg-indigo-400'
            : 'bg-indigo-400'

          return (
            <div key={pattern.belief_category}>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className="text-sm text-gray-700 font-medium">{pattern.belief_category}</span>
                  {domain && (
                    <span className="ml-2 text-xs text-gray-400">{domain}</span>
                  )}
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                  {pattern.occurrence_count}×
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                  style={{ width: `${(pattern.occurrence_count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
