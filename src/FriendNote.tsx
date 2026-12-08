'use client'

import { useEffect, useRef, useState } from 'react'

const MAX_NOTE_LENGTH = 200

type FriendNoteProps = {
  note: string
  error: string | null
  onSave: (note: string) => Promise<boolean>
}

export function FriendNote({ note, error, onSave }: FriendNoteProps) {
  const [value, setValue] = useState(note)
  const [focused, setFocused] = useState(false)
  const valueRef = useRef(note)
  const savedRef = useRef(note)

  const commit = async () => {
    const next = valueRef.current
    const previous = savedRef.current
    if (next === previous) return
    savedRef.current = next
    const saved = await onSave(next)
    if (!saved) savedRef.current = previous
  }

  // React skips onBlur when the menu closes around a focused input
  const commitRef = useRef(commit)
  useEffect(() => {
    commitRef.current = commit
  })
  useEffect(
    () => () => {
      commitRef.current()
    },
    []
  )

  return (
    <div className="flex flex-col gap-1 px-2 py-1">
      <label className="flex flex-col gap-1 text-xs text-text-muted">
        Note
        <input
          type="text"
          value={value}
          onChange={(e) => {
            valueRef.current = e.target.value
            setValue(e.target.value)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            commit()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit()
          }}
          maxLength={MAX_NOTE_LENGTH}
          placeholder="Add a private note..."
          autoComplete="off"
          className="w-full rounded-md border border-border-default bg-surface-panel px-2 py-1 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline"
        />
      </label>
      {(focused || value.length > 0) && (
        <span className="self-end text-[10px] text-text-muted">
          {value.length} / {MAX_NOTE_LENGTH}
        </span>
      )}
      {error && (
        <span role="alert" className="text-xs text-status-fail">
          {error}
        </span>
      )}
    </div>
  )
}
