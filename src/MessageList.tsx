'use client'

import { Fragment, useLayoutEffect, useRef } from 'react'
import { formatDayLabel, formatTime } from './format'
import { FOCUS_RING, OWN_BUBBLE, THEIR_BUBBLE } from './theme'
import type { ChatMessage } from './types'

const STICK_THRESHOLD_PX = 80
const GROUP_GAP_MS = 5 * 60 * 1000

type MessageListProps = {
  messages: ChatMessage[]
  friendId: string
  nickname: string
  loading: boolean
  hasMore: boolean
  loadingOlder: boolean
  olderError: boolean
  onLoadOlder: () => Promise<boolean>
}

function dayKey(iso: string): string {
  const date = new Date(iso)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function isSameGroup(a: ChatMessage, b: ChatMessage): boolean {
  return (
    a.senderId === b.senderId &&
    dayKey(a.createdAt) === dayKey(b.createdAt) &&
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() <=
      GROUP_GAP_MS
  )
}

export function MessageList({
  messages,
  friendId,
  nickname,
  loading,
  hasMore,
  loadingOlder,
  olderError,
  onLoadOlder
}: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef(true)
  const anchorRef = useRef<{ offset: number; firstId?: string } | null>(null)

  useLayoutEffect(() => {
    const el = listRef.current
    if (!el) return

    // Keep the same message in view after older ones are prepended
    const anchor = anchorRef.current
    if (anchor && messages[0]?.id !== anchor.firstId) {
      el.scrollTop = el.scrollHeight - anchor.offset
      anchorRef.current = null
      return
    }

    const last = messages[messages.length - 1]
    if (stickRef.current || last?.senderId !== friendId) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages, friendId])

  const handleLoadOlder = async () => {
    const el = listRef.current
    if (!el) return

    anchorRef.current = {
      offset: el.scrollHeight - el.scrollTop,
      firstId: messages[0]?.id
    }
    stickRef.current = false

    const added = await onLoadOlder()
    if (!added) anchorRef.current = null
  }

  const handleScroll = () => {
    const el = listRef.current
    if (!el) return
    stickRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD_PX
  }

  return (
    <div
      ref={listRef}
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-3"
    >
      {!loading && hasMore && messages.length > 0 && (
        <div className="flex flex-col items-center gap-1 pb-2">
          <button
            type="button"
            onClick={handleLoadOlder}
            disabled={loadingOlder}
            className={`px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary disabled:opacity-50 ${FOCUS_RING}`}
          >
            {loadingOlder ? 'Loading' : 'Load older'}
          </button>
          {olderError && (
            <p role="alert" className="text-xs text-status-fail">
              Could not load older messages.
            </p>
          )}
        </div>
      )}
      {loading ? (
        <div className="py-8 text-center text-sm text-text-muted">
          Loading...
        </div>
      ) : messages.length === 0 ? (
        <div className="py-8 text-center text-sm text-text-muted">
          Say hello to {nickname}
        </div>
      ) : (
        messages.map((message, index) => {
          const previous = messages[index - 1]
          const next = messages[index + 1]
          const theirs = message.senderId === friendId
          const newDay =
            !previous ||
            dayKey(previous.createdAt) !== dayKey(message.createdAt)
          const startsGroup = !previous || !isSameGroup(previous, message)
          const endsGroup = !next || !isSameGroup(message, next)

          return (
            <Fragment key={message.id}>
              {newDay && (
                <div className="my-2 text-center text-xs text-text-muted">
                  {formatDayLabel(message.createdAt)}
                </div>
              )}
              <div
                className={`flex max-w-5/6 flex-col rounded-lg px-3 py-2 ${
                  theirs ? THEIR_BUBBLE : OWN_BUBBLE
                } ${startsGroup && !newDay ? 'mt-2' : ''}`}
              >
                {startsGroup && (
                  <span className="sr-only">{theirs ? nickname : 'You'}:</span>
                )}
                <span className="whitespace-pre-wrap wrap-break-word text-sm">
                  {message.body}
                </span>
                {endsGroup && (
                  <span className="mt-1 text-xs opacity-70">
                    {formatTime(message.createdAt)}
                  </span>
                )}
              </div>
            </Fragment>
          )
        })
      )}
    </div>
  )
}
