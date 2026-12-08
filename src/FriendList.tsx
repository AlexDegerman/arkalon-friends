'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { Friend, FriendRequest, FriendActions, ChatActions, EnrichedFriend, FriendsMeta } from './types'
import { FriendSearch } from './FriendSearch'
import { FriendRequestCard } from './FriendRequestCard'
import { FriendRow } from './FriendRow'
import { FriendSection } from './FriendSection'
import { FriendFilter } from './FriendFilter'
import { BlockedList } from './BlockedList'
import { ChatWindow } from './ChatWindow'
import { usePresenceHeartbeat } from './usePresenceHeartbeat'
import { runAction } from './runAction'
import { getAppDisplayName } from './appNames'
import { groupFriends } from './groupFriends'
import { FILTER_MIN_FRIENDS, filterFriends } from './filterFriends'

const LIST_POLL_MS = 30000

type Tab = 'friends' | 'pending' | 'blocked'

type FriendListProps = FriendActions &
  Partial<ChatActions> & {
    app: string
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
  getMessages,
  sendMessage,
  markRead,
  setNote,
  reportPresence,
  app,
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
  const [filter, setFilter] = useState('')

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
      } catch {
        if (!silent) setError(true)
      } finally {
        setLoading(false)
      }
    },
    [getFriends, getPending, getBlocked]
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

  const showFilter = friends.length >= FILTER_MIN_FRIENDS
  const visibleFriends = showFilter ? filterFriends(friends, filter) : friends
  const groups = groupFriends(visibleFriends, app)

  const renderRow = (friend: (typeof friends)[number]) => (
    <FriendRow
      key={friend.coreId}
      friend={friend}
      selected={chatWith?.coreId === friend.coreId}
      chatEnabled={Boolean(getMessages && sendMessage)}
      onOpen={setChatWith}
      onSetNote={handleSetNote}
      onRemove={handleRemove}
      onBlock={handleBlock}
      onReport={reportUser}
    />
  )

  const handleRespond = async (requestId: string, accept: boolean) => {
    const result = await runAction(() => respondToRequest(requestId, accept))
    await refresh()
    return result
  }

  const handleRemove = async (coreId: string) => {
    const result = await runAction(() => removeFriend(coreId))
    await refresh()
    return result
  }

  const handleBlock = async (coreId: string) => {
    const result = await runAction(() => blockUser(coreId))
    await refresh()
    return result
  }

  const handleCancel = async (requestId: string) => {
    const result = await runAction(() => cancelRequest(requestId))
    await refresh()
    return result
  }

  const handleUnblock = async (coreId: string) => {
    const result = await runAction(() => unblockUser(coreId))
    await refresh()
    return result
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
            <>
              {showFilter && (
                <FriendFilter value={filter} onChange={setFilter} />
              )}
              {showFilter && visibleFriends.length === 0 && (
                <p className="py-4 text-center text-sm text-text-muted">
                  No matches
                </p>
              )}
              {groups.inApp.length > 0 && (
                <FriendSection
                  label={`Online in ${getAppDisplayName(app)}`}
                  count={groups.inApp.length}
                >
                  {groups.inApp.map(renderRow)}
                </FriendSection>
              )}
              {groups.elsewhere.length > 0 && (
                <FriendSection
                  label="Online elsewhere"
                  count={groups.elsewhere.length}
                >
                  {groups.elsewhere.map(renderRow)}
                </FriendSection>
              )}
              {groups.offline.length > 0 && (
                <FriendSection
                  label="Offline"
                  count={groups.offline.length}
                  collapsible
                  defaultCollapsed={groups.offline.length > 5}
                >
                  {groups.offline.map(renderRow)}
                </FriendSection>
              )}
            </>
          )}
        </div>
      ) : tab === 'blocked' ? (
        <BlockedList
          blocked={blocked}
          onUnblock={handleUnblock}
          onBack={() => setTab('friends')}
        />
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
