'use client'

import { FOCUS_RING } from './theme'

type FriendFilterProps = {
  value: string
  onChange: (value: string) => void
}

export function FriendFilter({ value, onChange }: FriendFilterProps) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Filter friends"
      placeholder="Filter friends"
      className={`w-full rounded-md border border-border-default bg-surface-card px-3 py-2 text-sm text-text-primary placeholder:text-text-muted ${FOCUS_RING}`}
    />
  )
}
