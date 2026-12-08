'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, SyntheticEvent } from 'react'
import { runAction } from './runAction'
import { ACCENT_BUTTON, FOCUS_RING } from './theme'
import type { ActionResult } from './types'

const MAX_LENGTH = 500
const COUNTER_FROM = 400

type ChatComposerProps = {
  nickname: string
  disabled: boolean
  onSend: (body: string) => Promise<ActionResult>
}

export function ChatComposer({
  nickname,
  disabled,
  onSend
}: ChatComposerProps) {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const sendingRef = useRef(false)

  // Grows with the content, the max-h class caps it at five rows
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [draft])

  const submit = async () => {
    const text = draft.trim()
    if (!text || sendingRef.current || disabled) return

    sendingRef.current = true
    setSending(true)
    setError(null)

    const result = await runAction(() => onSend(text))
    if (result.success) setDraft('')
    else setError(result.error ?? 'Could not send message')

    sendingRef.current = false
    setSending(false)
    inputRef.current?.focus()
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      void submit()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-1 border-t border-border-subtle p-3"
    >
      <div className="flex items-end gap-2">
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          placeholder="Write a message"
          aria-label={`Message ${nickname}`}
          autoComplete="off"
          className={`max-h-30 min-w-0 flex-1 resize-none overflow-y-auto rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-sm text-text-primary placeholder:text-text-muted disabled:opacity-50 ${FOCUS_RING}`}
        />
        <button
          type="submit"
          disabled={sending || disabled || draft.trim().length === 0}
          className={`${ACCENT_BUTTON} ${FOCUS_RING}`}
        >
          Send
        </button>
      </div>
      {draft.length >= COUNTER_FROM && (
        <span className="self-end text-xs text-text-muted">
          {draft.length}/{MAX_LENGTH}
        </span>
      )}
      {error && (
        <p role="alert" className="text-xs text-status-fail">
          {error}
        </p>
      )}
    </form>
  )
}
