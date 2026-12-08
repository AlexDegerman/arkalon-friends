'use client'

import { memo, useRef, useState } from 'react'
import { FriendMenu } from './FriendMenu'
import { runAction } from './runAction'
import { ACCENT_BUTTON, FOCUS_RING } from './theme'
import type { ActionResult, FriendRequest, ReportReason } from './types'

type FriendRequestCardProps = {
  request: FriendRequest
  direction: 'incoming' | 'outgoing'
  onRespond?: (requestId: string, accept: boolean) => Promise<ActionResult>
  onCancel?: (requestId: string) => Promise<ActionResult>
  onBlock?: (coreId: string) => Promise<ActionResult>
  onReport?: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
}

function FriendRequestCardBase({
  request,
  direction,
  onRespond,
  onCancel,
  onBlock,
  onReport
}: FriendRequestCardProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)
  const person = direction === 'incoming' ? request.from : request.to

  // The ref blocks a second click before the busy state re-renders
  const run = async (action: () => Promise<ActionResult>) => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError(null)

    const result = await runAction(action)
    if (!result.success) {
      setError(result.error ?? 'Something went wrong. Try again.')
    }

    busyRef.current = false
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-text-primary">
            {person.nickname}
          </span>
          <span className="text-xs text-text-muted">{person.shortId}</span>
        </div>
        {direction === 'incoming' ? (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(
                  () =>
                    onRespond?.(request.id, true) ??
                    Promise.resolve({ success: false })
                )
              }
              className={`${ACCENT_BUTTON} ${FOCUS_RING}`}
            >
              Accept
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(
                  () =>
                    onRespond?.(request.id, false) ??
                    Promise.resolve({ success: false })
                )
              }
              className={`px-2 py-1 text-xs text-text-muted transition-colors hover:text-status-fail disabled:opacity-50 ${FOCUS_RING}`}
            >
              Decline
            </button>
            {onBlock && onReport && (
              <FriendMenu
                friend={person}
                onBlock={onBlock}
                onReport={onReport}
              />
            )}
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs text-text-muted">Waiting</span>
            {onCancel && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => onCancel(request.id))}
                className={`px-2 py-1 text-xs text-text-muted transition-colors hover:text-status-fail disabled:opacity-50 ${FOCUS_RING}`}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-status-fail">
          {error}
        </p>
      )}
    </div>
  )
}

export const FriendRequestCard = memo(FriendRequestCardBase)
