'use client'

import Link from 'next/link'
import { FREE_SESSIONS_PER_MONTH } from '@/lib/constants'

interface UsageGateProps {
  sessionsUsed: number
  isPremium: boolean
}

export function UsageGate({ sessionsUsed, isPremium }: UsageGateProps) {
  if (isPremium) return null

  const remaining = FREE_SESSIONS_PER_MONTH - sessionsUsed
  const atLimit = remaining <= 0

  return (
    <div className={`rounded-2xl px-5 py-4 border ${atLimit ? 'bg-amber-50 border-amber-200' : 'bg-indigo-50 border-indigo-100'}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className={`text-sm font-medium ${atLimit ? 'text-amber-800' : 'text-indigo-800'}`}>
            {atLimit ? 'Monthly limit reached' : `${remaining} of ${FREE_SESSIONS_PER_MONTH} free sessions remaining`}
          </p>
          <p className={`text-xs mt-0.5 ${atLimit ? 'text-amber-600' : 'text-indigo-500'}`}>
            {atLimit
              ? 'Upgrade for unlimited sessions + belief pattern tracking'
              : 'Upgrade to Premium for unlimited sessions'}
          </p>
        </div>
        <Link
          href="/settings"
          className={`flex-shrink-0 text-xs px-4 py-2 rounded-xl font-medium ${atLimit ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'} transition-colors`}
        >
          Upgrade
        </Link>
      </div>
    </div>
  )
}
