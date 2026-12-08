'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { ChatActions, ChatMessage, Friend, FriendActions } from './types'

const POLL_MS = 4000
const MAX_MESSAGES = 200
const MAX_LENGTH = 500
const STICK_THRESHOLD_PX = 80

type ChatWindowProps = ChatActions & {
  friend: Friend
  markRead?: FriendActions['markRead']
  onClose: () => void
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function ChatWindow({
  friend,
  getMessages,
  sendMessage,
  markRead,
  onClose
}: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [allowed, setAllowed] = useState(true)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef(true)
  // Cursor comes only from fetched results so own sends never skip a reply
  const cursorRef = useRef<string | undefined>(undefined)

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
      timer = setTimeout(() => tick(false), POLL_MS)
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
        const last = result.messages[result.messages.length - 1]
        if (last) {
          cursorRef.current = last.id
          markRead?.(friend.coreId, last.id).catch(() => {})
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

  useEffect(() => {
    const el = listRef.current
    if (el && stickRef.current) el.scrollTop = el.scrollHeight
  }, [messages])

  const handleScroll = () => {
    const el = listRef.current
    if (!el) return
    stickRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD_PX
  }

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || sending || !allowed) return

    setSending(true)
    setSendError(null)
    try {
      const result = await sendMessage(friend.coreId, text)
      if (result.success && result.message) {
        mergeMessages([result.message])
        setDraft('')
        stickRef.current = true
      } else {
        setSendError(result.error ?? 'Could not send message')
      }
    } catch {
      setSendError('Could not send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-96 flex-col rounded-lg border border-border-subtle bg-surface-panel">
      <div className="flex items-center gap-2 border-b border-border-subtle p-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary focus-visible:outline"
        >
          Back
        </button>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-text-primary">
            {friend.nickname}
          </span>
          <span className="text-xs text-text-muted">{friend.shortId}</span>
        </div>
      </div>

      <div
        ref={listRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3"
      >
        {loading ? (
          <div className="py-8 text-center text-sm text-text-muted">
            Loading...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-8 text-center text-sm text-text-muted">
            No messages yet. Say hello.
          </div>
        ) : (
          messages.map((message) => {
            const theirs = message.senderId === friend.coreId
            return (
              <div
                key={message.id}
                className={`flex max-w-5/6 flex-col rounded-lg px-3 py-2 ${
                  theirs
                    ? 'self-start bg-bg-elevated'
                    : 'self-end bg-surface-card'
                }`}
              >
                <span className="sr-only">
                  {theirs ? friend.nickname : 'You'}:
                </span>
                <span className="whitespace-pre-wrap wrap-break-word text-sm text-text-primary">
                  {message.body}
                </span>
                <span className="mt-1 text-xs text-text-muted">
                  {formatTime(message.createdAt)}
                </span>
              </div>
            )
          })
        )}
      </div>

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
      {sendError && (
        <div role="alert" className="px-3 pb-1 text-xs text-status-fail">
          {sendError}
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t border-border-subtle p-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_LENGTH}
          disabled={!allowed}
          placeholder="Write a message"
          aria-label={`Message ${friend.nickname}`}
          autoComplete="off"
          className="min-w-0 flex-1 rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={sending || !allowed || draft.trim().length === 0}
          className="rounded-md bg-surface-card px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-elevated disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}
