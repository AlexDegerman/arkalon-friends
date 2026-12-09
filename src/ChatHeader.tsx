'use client'

import { FriendMenu } from './FriendMenu'
import { MutualAppBadges } from './MutualAppBadges'
import { PresenceDot, PresenceLine } from './Presence'
import { FOCUS_RING } from './theme'
import type { ActionResult, EnrichedFriend, ReportReason } from './types'

type ChatHeaderProps = {
  friend: EnrichedFriend
  stacked: boolean
  onBack: () => void
  onSetNote: (coreId: string, note: string) => Promise<ActionResult>
  onRemove: (coreId: string) => Promise<ActionResult>
  onBlock: (coreId: string) => Promise<ActionResult>
  onReport: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
}

export function ChatHeader({
  friend,
  stacked,
  onBack,
  onSetNote,
  onRemove,
  onBlock,
  onReport
}: ChatHeaderProps) {
  return (
    <div className="flex items-center gap-2 border-b border-border-subtle p-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to friends"
        className={`rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary ${FOCUS_RING} ${
          stacked ? '' : '@2xl:hidden'
        }`}
      >
        Back
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
          <PresenceDot presence={friend.presence} />
          <span className="truncate">{friend.nickname}</span>
        </span>
        {friend.note && (
          <span className="truncate text-xs text-text-muted">
            {friend.note}
          </span>
        )}
        <PresenceLine presence={friend.presence} />
        <MutualAppBadges apps={friend.mutualApps} />
      </div>
      <FriendMenu
        friend={friend}
        note={friend.note}
        onSetNote={onSetNote}
        onRemove={onRemove}
        onBlock={onBlock}
        onReport={onReport}
      />
    </div>
  )
}
