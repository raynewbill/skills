'use client'

import { useState } from 'react'

interface PricingModalProps {
  onClose: () => void
}

export function PricingModal({ onClose }: PricingModalProps) {
  const [loading, setLoading] = useState<string | null>(null)

  async function handleCheckout(tier: 'premium' | 'lifetime') {
    setLoading(tier)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })
      const { url } = await res.json()
      if (url) window.location.href = url
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Upgrade InnerArrow</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            {
              tier: 'premium' as const,
              name: 'Premium',
              price: '$9.99',
              period: '/month',
              features: ['Unlimited sessions', 'Belief pattern tracking', 'Full history', 'Cancel anytime'],
              highlight: true,
            },
            {
              tier: 'lifetime' as const,
              name: 'Lifetime',
              price: '$49.99',
              period: ' one-time',
              features: ['Everything in Premium', 'Pay once, use forever', 'All future features'],
              highlight: false,
            },
          ].map((plan) => (
            <div
              key={plan.tier}
              className={`rounded-2xl p-5 border ${plan.highlight ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200 bg-white'}`}
            >
              <h3 className="font-bold text-lg text-gray-900 mb-1">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                <span className="text-gray-500 text-sm">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-indigo-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleCheckout(plan.tier)}
                disabled={!!loading}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 ${plan.highlight ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-900 text-white hover:bg-gray-800'}`}
              >
                {loading === plan.tier ? 'Redirecting…' : `Get ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
