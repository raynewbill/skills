'use client'

import { useState } from 'react'

interface JournalModalProps {
  sessionId: string
  onClose: () => void
  onSaved: () => void
}

export function JournalModal({ sessionId, onClose, onSaved }: JournalModalProps) {
  const [entry, setEntry] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!entry.trim()) return
    setSaving(true)
    try {
      await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, journal_entry: entry }),
      })
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-lg font-bold text-gray-900 mb-1">Save your insight</h3>
        <p className="text-sm text-gray-500 mb-4">Write what this discovery means for you.</p>
        <textarea
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
          placeholder="What does this belief mean to you? How has it shown up in your life? What would you like to do differently?"
          className="w-full h-36 border border-gray-200 rounded-xl p-3 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
          autoFocus
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={handleSave}
            disabled={!entry.trim() || saving}
            className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-medium disabled:opacity-50 hover:bg-indigo-700 transition-colors"
          >
            {saving ? 'Saving…' : 'Save Journal'}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
