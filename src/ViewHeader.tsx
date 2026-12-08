'use client'

import { FOCUS_RING } from './theme'

type ViewHeaderProps = {
  title: string
  onBack: () => void
}

export function ViewHeader({ title, onBack }: ViewHeaderProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onBack}
        className={`rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary ${FOCUS_RING}`}
      >
        Back
      </button>
      <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
    </div>
  )
}
