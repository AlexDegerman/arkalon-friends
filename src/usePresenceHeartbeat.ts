'use client'

import { useEffect } from 'react'
import type { FriendActions } from './types'

const HEARTBEAT_MS = 30000
const INTERACTION_DEBOUNCE_MS = 10000
const INTERACTION_EVENTS = ['click', 'keydown', 'touchstart'] as const

export function usePresenceHeartbeat(
  reportPresence: FriendActions['reportPresence']
) {
  useEffect(() => {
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
  }, [reportPresence])
}
