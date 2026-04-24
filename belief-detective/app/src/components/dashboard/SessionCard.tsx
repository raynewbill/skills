'use client'

import Link from 'next/link'
import type { Session } from '@/types/session'

const CATEGORY_BADGES: Record<string, string> = {
  Unlovability: 'bg-rose-100 text-rose-700',
  Helplessness: 'bg-amber-100 text-amber-700',
  Worthlessness: 'bg-orange-100 text-orange-700',
  Abandonment: 'bg-purple-100 text-purple-700',
  Danger: 'bg-blue-100 text-blue-700',
}

export function SessionCard({ session }: { session: Session }) {
  const date = new Date(session.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Link href={`/session/${session.id}`}>
      <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-800 font-medium truncate">{session.initial_feeling}</p>
            {session.core_belief_statement && (
              <p className="text-xs text-gray-500 mt-1 italic">"{session.core_belief_statement}"</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            {session.core_belief_category && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BADGES[session.core_belief_category] ?? 'bg-gray-100 text-gray-600'}`}>
                {session.core_belief_category}
              </span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full ${session.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {session.status}
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">{date}</p>
      </div>
    </Link>
  )
}
