'use client'

import { memo } from 'react'
import { FriendMenu } from './FriendMenu'
import type { ActionResult, FriendRequest, ReportReason } from './types'

type FriendRequestCardProps = {
  request: FriendRequest
  direction: 'incoming' | 'outgoing'
  onRespond?: (requestId: string, accept: boolean) => void
  onCancel?: (requestId: string) => void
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
  const person = direction === 'incoming' ? request.from : request.to

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-surface-card">
      <div className="flex flex-col">
        <span className="text-sm font-medium text-text-primary">
          {person.nickname}
        </span>
        <span className="text-xs text-text-muted">{person.shortId}</span>
      </div>
      {direction === 'incoming' ? (
        <div className="flex gap-2">
          <button
            onClick={() => onRespond?.(request.id, true)}
            className="text-xs font-medium text-status-success hover:underline px-2 py-1"
          >
            Accept
          </button>
          <button
            onClick={() => onRespond?.(request.id, false)}
            className="text-xs text-text-muted hover:text-status-fail transition-colors px-2 py-1"
          >
            Decline
          </button>
          {onBlock && onReport && (
            <FriendMenu friend={person} onBlock={onBlock} onReport={onReport} />
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">Waiting</span>
          {onCancel && (
            <button
              onClick={() => onCancel(request.id)}
              className="text-xs text-text-muted hover:text-status-fail transition-colors px-2 py-1"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export const FriendRequestCard = memo(FriendRequestCardBase)
