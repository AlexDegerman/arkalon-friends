'use client'

import { useRef, useState } from 'react'
import { runAction } from './runAction'
import { FOCUS_RING } from './theme'
import type { ActionResult, Friend } from './types'
import { ViewHeader } from './ViewHeader'

type BlockedListProps = {
  blocked: Friend[]
  onUnblock: (coreId: string) => Promise<ActionResult>
  onBack: () => void
}

type BlockedRowProps = {
  player: Friend
  onUnblock: (coreId: string) => Promise<ActionResult>
}

function BlockedRow({ player, onUnblock }: BlockedRowProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)

  const handleUnblock = async () => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError(null)

    const result = await runAction(() => onUnblock(player.coreId))
    if (!result.success) setError(result.error ?? 'Could not unblock.')

    busyRef.current = false
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-text-primary">
            {player.nickname}
          </span>
          <span className="text-xs text-text-muted">{player.shortId}</span>
        </div>
        <button
          type="button"
          onClick={handleUnblock}
          disabled={busy}
          className={`px-2 py-1 text-xs font-medium text-text-primary hover:underline disabled:opacity-50 ${FOCUS_RING}`}
        >
          {busy ? 'Unblocking' : 'Unblock'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-status-fail">
          {error}
        </p>
      )}
    </div>
  )
}

export function BlockedList({ blocked, onUnblock, onBack }: BlockedListProps) {
  return (
    <div className="flex flex-col gap-3">
      <ViewHeader title="Blocked" onBack={onBack} />
      {blocked.length === 0 ? (
        <div className="py-8 text-center text-sm text-text-muted">
          You have not blocked anyone.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {blocked.map((player) => (
            <BlockedRow
              key={player.coreId}
              player={player}
              onUnblock={onUnblock}
            />
          ))}
        </div>
      )}
    </div>
  )
}
