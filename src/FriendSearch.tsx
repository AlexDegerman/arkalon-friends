'use client'

import { useState } from 'react'
import type { FriendActions } from './types'

type FriendSearchProps = Pick<FriendActions, 'sendRequest'> & {
  onSent?: () => void
  className?: string
}

type Feedback = { kind: 'success' | 'error'; text: string } | null

export function FriendSearch({
  sendRequest,
  onSent,
  className = ''
}: FriendSearchProps) {
  const [shortId, setShortId] = useState('')
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = shortId.trim()
    if (!trimmed || busy) return

    setBusy(true)
    setFeedback(null)
    try {
      const result = await sendRequest(trimmed)
      if (result.success) {
        setFeedback({ kind: 'success', text: 'Request sent.' })
        setShortId('')
        onSent?.()
      } else {
        setFeedback({
          kind: 'error',
          text: result.error ?? 'Could not send request.'
        })
      }
    } catch {
      setFeedback({ kind: 'error', text: 'Could not send request.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-2 ${className}`}
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={shortId}
          onChange={(e) => setShortId(e.target.value)}
          maxLength={40}
          placeholder="Short ID or nickname"
          aria-label="Friend Short ID or nickname"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline"
        />
        <button
          type="submit"
          disabled={busy || shortId.trim().length === 0}
          className="rounded-md bg-surface-card px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-elevated disabled:opacity-50"
        >
          Add
        </button>
      </div>
      {feedback && (
        <span
          role="status"
          className={`text-xs ${feedback.kind === 'success' ? 'text-status-success' : 'text-status-fail'}`}
        >
          {feedback.text}
        </span>
      )}
    </form>
  )
}
