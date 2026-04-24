'use client'

interface BeliefChainVisualProps {
  turnCount: number
  revealTriggered: boolean
}

const CHAIN_STEPS = [
  { label: 'Feeling', description: 'What you\'re experiencing', activeAt: 0 },
  { label: 'Thought', description: 'The story your mind tells', activeAt: 2 },
  { label: 'Belief', description: 'The rule underneath', activeAt: 5 },
  { label: 'Core', description: 'The root pattern', activeAt: 8 },
]

export function BeliefChainVisual({ turnCount, revealTriggered }: BeliefChainVisualProps) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
      <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-medium">Tracing your belief</p>
      <div className="flex items-center gap-1">
        {CHAIN_STEPS.map((step, i) => {
          const isActive = turnCount >= step.activeAt || (revealTriggered && i === 3)
          const isLast = i === CHAIN_STEPS.length - 1

          return (
            <div key={step.label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-full rounded-lg py-2 px-1 text-center transition-all duration-500 ${
                    isActive
                      ? 'bg-indigo-50 border-2 border-indigo-300'
                      : 'bg-gray-50 border-2 border-gray-200'
                  }`}
                >
                  <p className={`text-xs font-semibold ${isActive ? 'text-indigo-700' : 'text-gray-400'}`}>
                    {step.label}
                  </p>
                </div>
              </div>
              {!isLast && (
                <div className={`mx-1 text-lg transition-colors duration-500 ${isActive ? 'text-indigo-400' : 'text-gray-200'}`}>
                  →
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
