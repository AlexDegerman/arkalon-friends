'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Friend, FriendRequest, FriendActions } from './types'
import { FriendSearch } from './FriendSearch'
import { FriendRequestCard } from './FriendRequestCard'
import { FriendMenu } from './FriendMenu'
import { BlockedList } from './BlockedList'

type Tab = 'friends' | 'pending' | 'blocked'

type FriendListProps = FriendActions & {
  className?: string
}

export function FriendList({
  getFriends,
  getPending,
  sendRequest,
  respondToRequest,
  removeFriend,
  cancelRequest,
  blockUser,
  reportUser,
  unblockUser,
  getBlocked,
  className = ''
}: FriendListProps) {
  const [tab, setTab] = useState<Tab>('friends')
  const [friends, setFriends] = useState<Friend[]>([])
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [blocked, setBlocked] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [friendList, pending, blockedList] = await Promise.all([
        getFriends(),
        getPending(),
        getBlocked()
      ])
      setFriends(friendList)
      setIncoming(pending.incoming)
      setOutgoing(pending.outgoing)
      setBlocked(blockedList)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [getFriends, getPending, getBlocked])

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

  const handleBlock = async (coreId: string) => {
    await blockUser(coreId)
    await refresh()
  }

  const handleCancel = async (requestId: string) => {
    await cancelRequest(requestId)
    await refresh()
  }

  const handleUnblock = async (coreId: string) => {
    await unblockUser(coreId)
    await refresh()
  }

  const handleRetry = async () => {
    setLoading(true)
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
        <button
          onClick={() => setTab('blocked')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            tab === 'blocked'
              ? 'bg-surface-card text-text-primary'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          Blocked
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-text-muted text-sm text-center py-8">
          Loading...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-2 py-8 text-center"
        >
          <span className="text-sm text-status-fail">
            Could not load your friends.
          </span>
          <button
            onClick={handleRetry}
            className="text-xs font-medium text-text-primary hover:underline px-2 py-1"
          >
            Retry
          </button>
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
                <FriendMenu
                  friend={friend}
                  onRemove={handleRemove}
                  onBlock={handleBlock}
                  onReport={reportUser}
                />
              </div>
            ))
          )}
        </div>
      ) : tab === 'blocked' ? (
        <BlockedList blocked={blocked} onUnblock={handleUnblock} />
      ) : (
        <div className="flex flex-col gap-4">
          {/* Incoming */}
          {incoming.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wide">
                Incoming
              </span>
              {incoming.map((req) => (
                <FriendRequestCard
                  key={req.id}
                  request={req}
                  direction="incoming"
                  onRespond={handleRespond}
                  onBlock={handleBlock}
                  onReport={reportUser}
                />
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
                <FriendRequestCard
                  key={req.id}
                  request={req}
                  direction="outgoing"
                  onCancel={handleCancel}
                />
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
