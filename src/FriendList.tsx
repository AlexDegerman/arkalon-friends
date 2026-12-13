'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type {
  Friend,
  FriendRequest,
  FriendActions,
  ChatActions,
  EnrichedFriend,
  FriendsMeta
} from './types'
import { AddFriendForm } from './AddFriendForm'
import { FriendRow } from './FriendRow'
import { FriendSection } from './FriendSection'
import { FriendFilter } from './FriendFilter'
import { BlockedList } from './BlockedList'
import { ListHeader } from './ListHeader'
import { RequestsBanner } from './RequestsBanner'
import { RequestsView } from './RequestsView'
import { SelfHeader } from './SelfHeader'
import { ChatWindow } from './ChatWindow'
import { usePresenceHeartbeat } from './usePresenceHeartbeat'
import { refreshFriendsSummary, useFriendsSummary } from './useFriendsSummary'
import { runAction } from './runAction'
import { getAppDisplayName } from './appNames'
import { groupFriends } from './groupFriends'
import { FILTER_MIN_FRIENDS, filterFriends } from './filterFriends'

const LIST_POLL_MS = 30000

type View = 'friends' | 'requests' | 'blocked'

// Full literal strings so Tailwind finds them in the built package
const LAYOUT_CLASSES = {
  page: {
    root: '@container',
    grid: 'grid gap-3 @2xl:grid-cols-[18rem_minmax(0,1fr)]',
    list: '',
    listOpen: 'hidden @2xl:flex',
    detail: 'h-[32rem]',
    detailIdle: 'hidden @2xl:flex'
  },
  drawer: {
    root: '@container flex h-full flex-col p-3',
    grid: 'grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3',
    list: 'overflow-y-auto',
    listOpen: 'hidden',
    detail: 'h-full min-h-0',
    detailIdle: 'hidden'
  }
}

type FriendListProps = FriendActions &
  Partial<ChatActions> & {
    app: string
    variant?: 'page' | 'drawer'
    className?: string
    onClose?: () => void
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
  getSummary,
  app,
  variant = 'page',
  className = '',
  onClose
}: FriendListProps) {
  const [view, setView] = useState<View>('friends')
  const [adding, setAdding] = useState(false)
  const [friends, setFriends] = useState<EnrichedFriend[]>([])
  const [meta, setMeta] = useState<FriendsMeta | null>(null)
  const [incoming, setIncoming] = useState<FriendRequest[]>([])
  const [outgoing, setOutgoing] = useState<FriendRequest[]>([])
  const [blocked, setBlocked] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [me, setMe] = useState<Friend | null>(null)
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
        setMe(friendResult.me ?? null)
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
  useFriendsSummary(getSummary)

  useEffect(() => {
    const poll = () => {
      if (!document.hidden) refresh(true)
    }
    const timer = setInterval(poll, LIST_POLL_MS)
    document.addEventListener('visibilitychange', poll)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [refresh])

  const showFilter = friends.length >= FILTER_MIN_FRIENDS
  const visibleFriends = showFilter ? filterFriends(friends, filter) : friends
  const groups = groupFriends(visibleFriends, app)
  const chatEnabled = Boolean(getMessages && sendMessage)
  const styles = LAYOUT_CLASSES[variant]
  const selectedFriend = friends.find((f) => f.coreId === selectedId) ?? null

  const handleOpen = (friend: EnrichedFriend) => setSelectedId(friend.coreId)

  const renderRow = (friend: (typeof friends)[number]) => (
    <FriendRow
      key={friend.coreId}
      friend={friend}
      selected={selectedId === friend.coreId}
      chatEnabled={chatEnabled}
      onOpen={handleOpen}
      onSetNote={handleSetNote}
      onRemove={handleRemove}
      onBlock={handleBlock}
      onReport={reportUser}
    />
  )

  const settle = async () => {
    await refresh()
    void refreshFriendsSummary()
  }

  const handleRespond = async (requestId: string, accept: boolean) => {
    const result = await runAction(() => respondToRequest(requestId, accept))
    await settle()
    return result
  }

  const handleRemove = async (coreId: string) => {
    const result = await runAction(() => removeFriend(coreId))
    await settle()
    return result
  }

  const handleBlock = async (coreId: string) => {
    const result = await runAction(() => blockUser(coreId))
    await settle()
    return result
  }

  const handleCancel = async (requestId: string) => {
    const result = await runAction(() => cancelRequest(requestId))
    await settle()
    return result
  }

  const handleUnblock = async (coreId: string) => {
    const result = await runAction(() => unblockUser(coreId))
    await settle()
    return result
  }

  const handleSend = async (query: string) => {
    const result = await sendRequest(query)
    if (result.success) await settle()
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
    setSelectedId(null)
    // Wait for the read marker so the refreshed unread count includes it
    await markReadRef.current
    await refresh()
  }

  const requestCount = incoming.length + outgoing.length

  return (
    <div className={`${styles.root} ${className}`}>
      <div className={styles.grid}>
        <div
          className={`min-w-0 flex-col gap-3 ${styles.list} ${
            selectedFriend ? styles.listOpen : 'flex'
          }`}
        >
          {view === 'requests' ? (
            <RequestsView
              incoming={incoming}
              outgoing={outgoing}
              onBack={() => setView('friends')}
              onRespond={handleRespond}
              onCancel={handleCancel}
              onBlock={handleBlock}
              onReport={reportUser}
            />
          ) : view === 'blocked' ? (
            <BlockedList
              blocked={blocked}
              onUnblock={handleUnblock}
              onBack={() => setView('friends')}
            />
          ) : (
            <>
              {me && <SelfHeader me={me} app={app} />}
              <RequestsBanner
                count={incoming.length}
                onOpen={() => setView('requests')}
              />
              <ListHeader
                count={meta?.count ?? friends.length}
                limit={meta?.limit ?? 0}
                adding={adding}
                requestCount={requestCount}
                blockedCount={blocked.length}
                error={error}
                onToggleAdd={() => setAdding((value) => !value)}
                onOpenRequests={() => setView('requests')}
                onOpenBlocked={() => setView('blocked')}
                onRetry={handleRetry}
                onClose={onClose}
              />
              {adding && <AddFriendForm onSend={handleSend} />}
              {loading ? (
                <div className="py-8 text-center text-sm text-text-muted">
                  Loading...
                </div>
              ) : friends.length === 0 ? (
                !error && (
                  <div className="py-8 text-center text-sm text-text-muted">
                    No friends yet. Add someone by Short ID or nickname.
                  </div>
                )
              ) : (
                <div className="flex flex-col gap-2">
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
                </div>
              )}
            </>
          )}
        </div>

        {chatEnabled && (
          <div
            className={`min-w-0 flex-col ${styles.detail} ${
              selectedFriend ? 'flex' : styles.detailIdle
            }`}
          >
            {selectedFriend && getMessages && sendMessage ? (
              <ChatWindow
                key={selectedFriend.coreId}
                friend={selectedFriend}
                stacked={variant === 'drawer'}
                getMessages={getMessages}
                sendMessage={sendMessage}
                markRead={handleMarkRead}
                onClose={handleCloseChat}
                onSetNote={handleSetNote}
                onRemove={handleRemove}
                onBlock={handleBlock}
                onReport={reportUser}
              />
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-border-subtle p-6 text-sm text-text-muted">
                Select a friend to chat
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}