'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { Friend, FriendRequest, FriendActions, ChatActions, EnrichedFriend, FriendsMeta } from './types'
import { FriendSearch } from './FriendSearch'
import { FriendRequestCard } from './FriendRequestCard'
import { FriendMenu } from './FriendMenu'
import { BlockedList } from './BlockedList'
import { ChatWindow } from './ChatWindow'
import { PresenceDot, PresenceLabel } from './Presence'
import { MutualAppBadges } from './MutualAppBadges'
import { UnreadBadge } from './UnreadBadge'
import { usePresenceHeartbeat } from './usePresenceHeartbeat'

const LIST_POLL_MS = 30000

type Tab = 'friends' | 'pending' | 'blocked'

type FriendListProps = FriendActions &
  Partial<ChatActions> & {
    className?: string
    onPendingCount?: (count: number) => void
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
  getMessages,
  sendMessage,
  markRead,
  setNote,
  reportPresence,
  getPendingCount,
  onPendingCount,
  className = ''
}: FriendListProps) {
  const [tab, setTab] = useState<Tab>('friends')
  const [friends, setFriends] = useState<EnrichedFriend[]>([])
  const [meta, setMeta] = useState<FriendsMeta | null>(null)
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [blocked, setBlocked] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [chatWith, setChatWith] = useState<Friend | null>(null)
  const markReadRef = useRef<Promise<void>>(Promise.resolve())
  // Held in a ref so an inline callback does not retrigger refresh
  const onPendingCountRef = useRef(onPendingCount)

  useEffect(() => {
    onPendingCountRef.current = onPendingCount
  }, [onPendingCount])

  const refresh = useCallback(
    async (silent = false) => {
      try {
        const [friendResult, pending, blockedList] = await Promise.all([
          getFriends(),
          getPending(),
          getBlocked()
        ])
        setFriends(friendResult.friends)
        setMeta(friendResult.meta)
        setIncoming(pending.incoming)
        setOutgoing(pending.outgoing)
        setBlocked(blockedList)
        setError(false)
        if (onPendingCountRef.current) {
          getPendingCount()
            .catch(() => pending.incoming.length)
            .then((count) => onPendingCountRef.current?.(count))
        }
      } catch {
        if (!silent) setError(true)
      } finally {
        setLoading(false)
      }
    },
    [getFriends, getPending, getBlocked, getPendingCount]
  )

  useEffect(() => {
    refresh()
  }, [refresh])

  usePresenceHeartbeat(reportPresence)

  useEffect(() => {
    if (chatWith) return

    const poll = () => {
      if (!document.hidden) refresh(true)
    }
    const timer = setInterval(poll, LIST_POLL_MS)
    document.addEventListener('visibilitychange', poll)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [chatWith, refresh])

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

  const handleSetNote = async (coreId: string, note: string) => {
    const result = await setNote(coreId, note)
    if (result.success) {
      setFriends((prev) =>
        prev.map((f) => (f.coreId === coreId ? { ...f, note } : f))
      )
    }
    return result
  }

  const handleRetry = async () => {
    setLoading(true)
    await refresh()
  }

  const handleMarkRead = useCallback(
    (friendCoreId: string, messageId: string) => {
      setFriends((prev) =>
        prev.map((f) =>
          f.coreId === friendCoreId ? { ...f, unreadCount: 0 } : f
        )
      )
      const request = markRead(friendCoreId, messageId)
      markReadRef.current = request.catch(() => {})
      return request
    },
    [markRead]
  )

  const handleCloseChat = async () => {
    setChatWith(null)
    // Wait for the read marker so the refreshed unread count includes it
    await markReadRef.current
    await refresh()
  }

  const pendingCount = incoming.length + outgoing.length

  if (chatWith && getMessages && sendMessage) {
    return (
      <div className={className}>
        <ChatWindow
          friend={chatWith}
          getMessages={getMessages}
          sendMessage={sendMessage}
          markRead={handleMarkRead}
          onClose={handleCloseChat}
        />
      </div>
    )
  }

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
          {meta && meta.count > 0 && (
            <span className="text-xs text-text-muted">
              {meta.count} / {meta.limit} friends
            </span>
          )}
          {friends.length === 0 ? (
            <div className="text-text-muted text-sm text-center py-8">
              No friends yet. Add someone by Short ID or nickname.
            </div>
          ) : (
            friends.map((friend) => (
              <div
                key={friend.coreId}
                className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface-card"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
                    <PresenceDot presence={friend.presence} />
                    <span className="truncate">{friend.nickname}</span>
                  </span>
                  <span className="text-xs text-text-muted">
                    {friend.shortId}
                  </span>
                  <PresenceLabel presence={friend.presence} />
                  <MutualAppBadges apps={friend.mutualApps} />
                  {friend.note && (
                    <span className="truncate text-xs text-text-muted">
                      {friend.note}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <UnreadBadge count={friend.unreadCount} />
                  {getMessages && sendMessage && (
                    <button
                      onClick={() => setChatWith(friend)}
                      className="text-xs font-medium text-text-primary hover:underline px-2 py-1"
                    >
                      Chat
                    </button>
                  )}
                  <FriendMenu
                    friend={friend}
                    note={friend.note}
                    onSetNote={handleSetNote}
                    onRemove={handleRemove}
                    onBlock={handleBlock}
                    onReport={reportUser}
                  />
                </div>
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
