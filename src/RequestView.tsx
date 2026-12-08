'use client'

import { FriendRequestCard } from './FriendRequestCard'
import { FriendSection } from './FriendSection'
import type { ActionResult, FriendRequest, ReportReason } from './types'
import { ViewHeader } from './ViewHeader'

type RequestsViewProps = {
  incoming: FriendRequest[]
  outgoing: FriendRequest[]
  onBack: () => void
  onRespond: (requestId: string, accept: boolean) => Promise<ActionResult>
  onCancel: (requestId: string) => Promise<ActionResult>
  onBlock: (coreId: string) => Promise<ActionResult>
  onReport: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
}

export function RequestsView({
  incoming,
  outgoing,
  onBack,
  onRespond,
  onCancel,
  onBlock,
  onReport
}: RequestsViewProps) {
  return (
    <div className="flex flex-col gap-3">
      <ViewHeader title="Requests" onBack={onBack} />
      {incoming.length > 0 && (
        <FriendSection label="Incoming" count={incoming.length}>
          {incoming.map((request) => (
            <FriendRequestCard
              key={request.id}
              request={request}
              direction="incoming"
              onRespond={onRespond}
              onBlock={onBlock}
              onReport={onReport}
            />
          ))}
        </FriendSection>
      )}
      {outgoing.length > 0 && (
        <FriendSection label="Outgoing" count={outgoing.length}>
          {outgoing.map((request) => (
            <FriendRequestCard
              key={request.id}
              request={request}
              direction="outgoing"
              onCancel={onCancel}
            />
          ))}
        </FriendSection>
      )}
      {incoming.length === 0 && outgoing.length === 0 && (
        <div className="py-8 text-center text-sm text-text-muted">
          No pending requests.
        </div>
      )}
    </div>
  )
}
