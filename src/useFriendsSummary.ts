'use client'

import { useEffect, useSyncExternalStore } from 'react'
import type { FriendActions, FriendsSummary } from './types'

const POLL_MS = 15000

type SummarySnapshot = FriendsSummary & { total: number }

const EMPTY: SummarySnapshot = {
  incomingRequests: 0,
  unreadMessages: 0,
  total: 0
}

// Shared by all consumers so a layout badge and FriendList run one poller
let snapshot: SummarySnapshot = EMPTY
let consumers = 0
let activeGetter: FriendActions['getSummary'] | null = null
let stopPolling: (() => void) | null = null
const listeners = new Set<() => void>()

function update(summary: FriendsSummary) {
  if (
    summary.incomingRequests === snapshot.incomingRequests &&
    summary.unreadMessages === snapshot.unreadMessages
  ) {
    return
  }

  snapshot = {
    incomingRequests: summary.incomingRequests,
    unreadMessages: summary.unreadMessages,
    total: summary.incomingRequests + summary.unreadMessages
  }
  for (const listener of listeners) listener()
}

async function poll(): Promise<void> {
  const getSummary = activeGetter
  if (!getSummary) return

  try {
    update(await getSummary())
  } catch {}
}

function startPolling() {
  void poll()

  const timer = setInterval(() => {
    if (!document.hidden) void poll()
  }, POLL_MS)

  const handleVisibility = () => {
    if (!document.hidden) void poll()
  }
  document.addEventListener('visibilitychange', handleVisibility)

  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', handleVisibility)
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return snapshot
}

function getServerSnapshot() {
  return EMPTY
}

export function refreshFriendsSummary(): Promise<void> {
  return poll()
}

export function useFriendsSummary(getSummary: FriendActions['getSummary']) {
  useEffect(() => {
    activeGetter = getSummary
    consumers += 1
    if (!stopPolling) stopPolling = startPolling()

    return () => {
      consumers -= 1
      if (consumers > 0) return
      stopPolling?.()
      stopPolling = null
      activeGetter = null
    }
  }, [getSummary])

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
