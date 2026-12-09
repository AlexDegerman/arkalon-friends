'use client'

import { FriendMenu } from './FriendMenu'
import { PresenceDot, PresenceLine } from './Presence'
import { FOCUS_RING, ROW_HOVER, ROW_SELECTED } from './theme'
import { UnreadBadge } from './UnreadBadge'
import type { ActionResult, EnrichedFriend, ReportReason } from './types'

type FriendRowProps = {
  friend: EnrichedFriend
  selected: boolean
  chatEnabled: boolean
  onOpen: (friend: EnrichedFriend) => void
  onSetNote: (coreId: string, note: string) => Promise<ActionResult>
  onRemove: (coreId: string) => Promise<ActionResult>
  onBlock: (coreId: string) => Promise<ActionResult>
  onReport: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
}

export function FriendRow({
  friend,
  selected,
  chatEnabled,
  onOpen,
  onSetNote,
  onRemove,
  onBlock,
  onReport
}: FriendRowProps) {
  const label =
    friend.unreadCount > 0
      ? `Chat with ${friend.nickname}, ${friend.unreadCount} unread`
      : `Chat with ${friend.nickname}`

  const nameContent = (
    <>
      <PresenceDot presence={friend.presence} />
      <span className="truncate">{friend.nickname}</span>
    </>
  )

  return (
    <div
      className={`relative flex items-center justify-between gap-2 rounded-lg p-3 transition-colors ${
        selected ? ROW_SELECTED : `bg-surface-card ${ROW_HOVER}`
      }`}
    >
      <div className="flex min-w-0 flex-col">
        {chatEnabled ? (
          // The pseudo-element stretches the hit area over the whole row
          <button
            type="button"
            onClick={() => onOpen(friend)}
            aria-label={label}
            aria-current={selected ? 'true' : undefined}
            className={`flex items-center gap-1.5 text-left text-sm font-medium text-text-primary after:absolute after:inset-0 after:content-[''] ${FOCUS_RING}`}
          >
            {nameContent}
          </button>
        ) : (
          <span className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
            {nameContent}
          </span>
        )}
        {friend.note && (
          <span className="truncate text-xs text-text-muted">
            {friend.note}
          </span>
        )}
        <PresenceLine presence={friend.presence} />
      </div>
      <div className="relative flex shrink-0 items-center gap-1">
        <UnreadBadge count={friend.unreadCount} />
        <FriendMenu
          friend={friend}
          note={friend.note}
          onSetNote={onSetNote}
          onRemove={onRemove}
          onBlock={onBlock}
          onReport={onReport}
        />
      </div>
    </div>
  )
}
