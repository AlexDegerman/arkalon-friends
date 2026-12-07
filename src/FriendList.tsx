'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Friend, FriendRequest, FriendActions } from './types'
import { FriendSearch } from './FriendSearch'

type Tab = 'friends' | 'pending'

type FriendListProps = FriendActions & {
  className?: string
}

export function FriendList({
  getFriends,
  getPending,
  sendRequest,
  respondToRequest,
  removeFriend,
  className = ''
}: FriendListProps) {
  const [tab, setTab] = useState<Tab>('friends')
  const [friends, setFriends] = useState<Friend[]>([])
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [friendList, pending] = await Promise.all([
        getFriends(),
        getPending()
      ])
      setFriends(friendList)
      setIncoming(pending.incoming)
      setOutgoing(pending.outgoing)
    } finally {
      setLoading(false)
    }
  }, [getFriends, getPending])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleRespond = async (requestId: string, accept: boolean) => {
    await respondToRequest(requestId, accept)
    await refresh()
  }

  const handleRemove = async (coreId: string) => {
    await removeFriend(coreId)
    await refresh()
  }

  const pendingCount = incoming.length + outgoing.length

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <FriendSearch sendRequest={sendRequest} onSent={refresh} />

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-bg-elevated">
        <button
          onClick={() => setTab('friends')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            tab === 'friends'
              ? 'bg-surface-card text-text-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Friends ({friends.length})
        </button>
        <button
          onClick={() => setTab('pending')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            tab === 'pending'
              ? 'bg-surface-card text-text-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Pending{pendingCount > 0 ? ` (${pendingCount})` : ''}
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-text-muted text-sm text-center py-8">
          Loading...
        </div>
      ) : tab === 'friends' ? (
        <div className="flex flex-col gap-2">
          {friends.length === 0 ? (
            <div className="text-text-muted text-sm text-center py-8">
              No friends yet. Search by Short ID to add someone.
            </div>
          ) : (
            friends.map((friend) => (
              <div
                key={friend.coreId}
                className="flex items-center justify-between p-3 rounded-lg bg-surface-card"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-text-primary">
                    {friend.nickname}
                  </span>
                  <span className="text-xs text-text-muted">
                    {friend.shortId}
                  </span>
                </div>
                <button
                  onClick={() => handleRemove(friend.coreId)}
                  className="text-xs text-text-muted hover:text-status-fail transition-colors px-2 py-1"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Incoming */}
          {incoming.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wide">
                Incoming
              </span>
              {incoming.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-card"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-text-primary">
                      {req.from.nickname}
                    </span>
                    <span className="text-xs text-text-muted">
                      {req.from.shortId}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRespond(req.id, true)}
                      className="text-xs font-medium text-status-success hover:underline px-2 py-1"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleRespond(req.id, false)}
                      className="text-xs text-text-muted hover:text-status-fail transition-colors px-2 py-1"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Outgoing */}
          {outgoing.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wide">
                Outgoing
              </span>
              {outgoing.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-card"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-text-primary">
                      {req.to.nickname}
                    </span>
                    <span className="text-xs text-text-muted">
                      {req.to.shortId}
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">Waiting...</span>
                </div>
              ))}
            </div>
          )}

          {incoming.length === 0 && outgoing.length === 0 && (
            <div className="text-text-muted text-sm text-center py-8">
              No pending requests.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
