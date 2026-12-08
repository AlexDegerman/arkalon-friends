'use client'

import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { runAction } from './runAction'
import { ACCENT_BUTTON, FOCUS_RING } from './theme'
import type { ActionResult } from './types'

type AddFriendFormProps = {
  onSend: (shortId: string) => Promise<ActionResult>
}

export function AddFriendForm({ onSend }: AddFriendFormProps) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || busy) return

    setBusy(true)
    setError(null)
    setSent(false)

    const result = await runAction(() => onSend(trimmed))
    if (result.success) {
      setValue('')
      setSent(true)
    } else {
      setError(result.error ?? 'Could not send the request.')
    }
    setBusy(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setSent(false)
          }}
          aria-label="Short ID or nickname"
          placeholder="Add by Short ID or nickname"
          className={`min-w-0 flex-1 rounded-md border border-border-default bg-surface-card px-3 py-2 text-sm text-text-primary placeholder:text-text-muted ${FOCUS_RING}`}
        />
        <button
          type="submit"
          disabled={busy || !value.trim()}
          className={`${ACCENT_BUTTON} ${FOCUS_RING}`}
        >
          {busy ? 'Sending' : 'Add'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-status-fail">
          {error}
        </p>
      )}
      {sent && (
        <p role="status" className="text-xs text-status-success">
          Request sent
        </p>
      )}
    </form>
  )
}
