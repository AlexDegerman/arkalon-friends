'use client'

import { useEffect } from 'react'
import type { FriendActions } from './types'

const HEARTBEAT_MS = 30000
const INTERACTION_DEBOUNCE_MS = 10000
const INTERACTION_EVENTS = ['click', 'keydown', 'touchstart'] as const

// Shared by all consumers so a layout and FriendList send one heartbeat
let consumers = 0
let stopHeartbeat: (() => void) | null = null

function startHeartbeat(reportPresence: FriendActions['reportPresence']) {
  let lastInteraction = Date.now()
  reportPresence(true)

  const timer = setInterval(() => {
    reportPresence(false)
  }, HEARTBEAT_MS)

  const handleInteraction = () => {
    const now = Date.now()
    if (now - lastInteraction < INTERACTION_DEBOUNCE_MS) return
    lastInteraction = now
    reportPresence(true)
  }

  for (const type of INTERACTION_EVENTS) {
    document.addEventListener(type, handleInteraction, { passive: true })
  }

  return () => {
    clearInterval(timer)
    for (const type of INTERACTION_EVENTS) {
      document.removeEventListener(type, handleInteraction)
    }
  }
}

export function usePresenceHeartbeat(
  reportPresence: FriendActions['reportPresence']
) {
  useEffect(() => {
    consumers += 1
    if (!stopHeartbeat) stopHeartbeat = startHeartbeat(reportPresence)

    return () => {
      consumers -= 1
      if (consumers > 0) return
      stopHeartbeat?.()
      stopHeartbeat = null
    }
  }, [reportPresence])
}