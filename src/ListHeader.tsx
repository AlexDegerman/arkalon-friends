'use client'

import { useEffect, useRef, useState } from 'react'
import { ACCENT_BUTTON, FOCUS_RING, ROW_HOVER } from './theme'

type ListHeaderProps = {
  count: number
  limit: number
  adding: boolean
  requestCount: number
  blockedCount: number
  error: boolean
  onToggleAdd: () => void
  onOpenRequests: () => void
  onOpenBlocked: () => void
  onRetry: () => void
  onClose?: () => void
}

export function ListHeader({
  count,
  limit,
  adding,
  requestCount,
  blockedCount,
  error,
  onToggleAdd,
  onOpenRequests,
  onOpenBlocked,
  onRetry,
  onClose
}: ListHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const handlePointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-text-primary">
          Friends
          {limit > 0 && (
            <span className="ml-1 font-normal text-text-muted">
              {count}/{limit}
            </span>
          )}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleAdd}
            aria-expanded={adding}
            className={`${ACCENT_BUTTON} ${FOCUS_RING}`}
          >
            Add friend
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className={`rounded-md px-2 py-2 text-sm font-medium text-text-muted ${ROW_HOVER} ${FOCUS_RING}`}
            >
              ...
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-20 mt-1 min-w-40 rounded-md border border-border-default bg-surface-card py-1 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenRequests()
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm text-text-primary ${ROW_HOVER} ${FOCUS_RING}`}
                >
                  Requests ({requestCount})
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenBlocked()
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm text-text-primary ${ROW_HOVER} ${FOCUS_RING}`}
                >
                  Blocked ({blockedCount})
                </button>
              </div>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close friends"
              className={`rounded-md px-2 py-2 text-text-muted ${ROW_HOVER} ${FOCUS_RING}`}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
                <path
                  d="M3 3l10 10M13 3L3 13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 text-xs text-status-fail"
        >
          Could not load friends.
          <button
            type="button"
            onClick={onRetry}
            className={`font-medium underline ${FOCUS_RING}`}
          >
            Retry
          </button>
        </p>
      )}
    </div>
  )
}
