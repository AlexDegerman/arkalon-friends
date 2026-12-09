'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatComposer } from './ChatComposer'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { refreshFriendsSummary } from './useFriendsSummary'
import type {
  ActionResult,
  ChatActions,
  ChatMessage,
  EnrichedFriend,
  FriendActions
} from './types'

const POLL_MS = 4000
const FAST_POLL_MS = 2000
const ACTIVE_MS = 2 * 60 * 1000
const MAX_MESSAGES = 200
const PAGE_SIZE = 50

type ChatWindowProps = ChatActions & {
  friend: EnrichedFriend
  stacked: boolean
  markRead?: FriendActions['markRead']
  onClose: () => void
  onSetNote: FriendActions['setNote']
  onRemove: FriendActions['removeFriend']
  onBlock: FriendActions['blockUser']
  onReport: FriendActions['reportUser']
}

export function ChatWindow({
  friend,
  stacked,
  getMessages,
  sendMessage,
  markRead,
  onClose,
  onSetNote,
  onRemove,
  onBlock,
  onReport
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [allowed, setAllowed] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [olderError, setOlderError] = useState(false)
  const messagesRef = useRef<ChatMessage[]>([])
  const loadingOlderRef = useRef(false)
  // Cursor comes only from fetched results so own sends never skip a reply
  const cursorRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const mergeMessages = useCallback((incoming: ChatMessage[]) => {
    if (incoming.length === 0) return
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id))
      const fresh = incoming.filter((m) => !known.has(m.id))
      if (fresh.length === 0) return prev
      const next = [...prev, ...fresh]
      return next.length > MAX_MESSAGES
        ? next.slice(next.length - MAX_MESSAGES)
        : next
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const schedule = () => {
      if (cancelled || stopped) return
      const last = messagesRef.current[messagesRef.current.length - 1]
      const active =
        last && Date.now() - new Date(last.createdAt).getTime() < ACTIVE_MS
      timer = setTimeout(() => tick(false), active ? FAST_POLL_MS : POLL_MS)
    }

    const tick = async (initial: boolean) => {
      if (!initial && document.hidden) {
        schedule()
        return
      }
      try {
        const result = await getMessages(
          friend.coreId,
          initial ? undefined : cursorRef.current
        )
        if (cancelled) return
        setAllowed(result.allowed)
        if (!result.allowed) stopped = true
        if (initial) setHasMore(result.messages.length >= PAGE_SIZE)
        const last = result.messages[result.messages.length - 1]
        if (last) {
          cursorRef.current = last.id
          markRead?.(friend.coreId, last.id)
            .then(() => refreshFriendsSummary())
            .catch(() => {})
        }
        mergeMessages(result.messages)
        setError(false)
      } catch {
        if (cancelled) return
        setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
      schedule()
    }

    tick(true)

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [friend.coreId, getMessages, markRead, mergeMessages])

  const loadOlder = useCallback(async (): Promise<boolean> => {
    const first = messagesRef.current[0]
    if (!first || loadingOlderRef.current) return false

    loadingOlderRef.current = true
    setLoadingOlder(true)
    setOlderError(false)

    try {
      const result = await getMessages(friend.coreId, undefined, first.id)
      const known = new Set(messagesRef.current.map((m) => m.id))
      const older = result.messages.filter((m) => !known.has(m.id))
      setHasMore(result.messages.length >= PAGE_SIZE)
      if (older.length === 0) return false

      const merged = [...older, ...messagesRef.current]
      const capped =
        merged.length > MAX_MESSAGES ? merged.slice(0, MAX_MESSAGES) : merged
      // Trimmed newest messages are fetched again by the next poll
      if (capped.length < merged.length) {
        cursorRef.current = capped[capped.length - 1].id
      }
      setMessages(capped)
      return true
    } catch {
      setOlderError(true)
      return false
    } finally {
      loadingOlderRef.current = false
      setLoadingOlder(false)
    }
  }, [friend.coreId, getMessages])

  const handleSend = async (body: string): Promise<ActionResult> => {
    const result = await sendMessage(friend.coreId, body)
    if (!result.success) return { success: false, error: result.error }
    if (result.message) mergeMessages([result.message])
    return { success: true }
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-border-subtle bg-surface-panel">
      <ChatHeader
        friend={friend}
        stacked={stacked}
        onBack={onClose}
        onSetNote={onSetNote}
        onRemove={onRemove}
        onBlock={onBlock}
        onReport={onReport}
      />

      <MessageList
        messages={messages}
        friendId={friend.coreId}
        nickname={friend.nickname}
        loading={loading}
        hasMore={hasMore}
        loadingOlder={loadingOlder}
        olderError={olderError}
        onLoadOlder={loadOlder}
      />

      {error && (
        <div role="status" className="px-3 pb-1 text-xs text-status-fail">
          Connection problem, retrying...
        </div>
      )}
      {!allowed && (
        <div role="status" className="px-3 pb-1 text-xs text-text-muted">
          You can no longer chat with this player.
        </div>
      )}

      <ChatComposer
        nickname={friend.nickname}
        disabled={!allowed}
        onSend={handleSend}
      />
    </div>
  )
}
