'use client'

import type { ActionResult, Friend } from './types'

type BlockedListProps = {
  blocked: Friend[]
  onUnblock: (coreId: string) => Promise<ActionResult>
}

export function BlockedList({ blocked, onUnblock }: BlockedListProps) {
  if (blocked.length === 0) {
    return (
      <div className="text-text-muted text-sm text-center py-8">
        You have not blocked anyone.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {blocked.map((player) => (
        <div
          key={player.coreId}
          className="flex items-center justify-between p-3 rounded-lg bg-surface-card"
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-text-primary">
              {player.nickname}
            </span>
            <span className="text-xs text-text-muted">{player.shortId}</span>
          </div>
          <button
            onClick={() => onUnblock(player.coreId)}
            className="text-xs font-medium text-text-primary hover:underline px-2 py-1"
          >
            Unblock
          </button>
        </div>
      ))}
    </div>
  )
}
