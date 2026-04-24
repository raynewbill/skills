'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { PricingModal } from '@/components/shared/PricingModal'

export default function SettingsPage() {
  const { user } = useUser()
  const [showPricing, setShowPricing] = useState(false)

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Account</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Email</span>
            <span className="text-gray-800">{user?.emailAddresses[0]?.emailAddress}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Member since</span>
            <span className="text-gray-800">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Subscription</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-800 font-medium">Free Plan</p>
            <p className="text-xs text-gray-400 mt-0.5">3 sessions per month</p>
          </div>
          <button
            onClick={() => setShowPricing(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Upgrade
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-2">About InnerArrow</h2>
        <p className="text-sm text-gray-500">
          InnerArrow uses CBT-inspired techniques to help you discover the core beliefs
          underlying your emotions. It is a self-reflection tool and is not a substitute
          for professional mental health care.
        </p>
        <p className="text-sm text-gray-400 mt-3">
          If you are in crisis, call or text <strong>988</strong> (Suicide & Crisis Lifeline).
        </p>
      </div>

      {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
    </div>
  )
}
