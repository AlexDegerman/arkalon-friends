'use client'

import { useEffect, useState } from 'react'
import { PresenceDot, PresenceLine } from './Presence'
import { FOCUS_RING } from './theme'
import type { Friend, PresenceInfo } from './types'

const COPIED_MS = 1500

type SelfHeaderProps = {
  me: Friend
  app: string
}

export function SelfHeader({ me, app }: SelfHeaderProps) {
  const [copied, setCopied] = useState(false)
  // The player is always online in the app that renders the list
  const presence: PresenceInfo = {
    status: 'online',
    app,
    lastSeen: new Date().toISOString()
  }

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copyShortId = async () => {
    try {
      await navigator.clipboard.writeText(me.shortId)
      setCopied(true)
    } catch {}
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface-card p-3">
      <div className="flex min-w-0 flex-col">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-text-primary">
          <PresenceDot presence={presence} />
          <span className="truncate">{me.nickname}</span>
        </span>
        <span className="text-xs text-text-muted">{me.shortId}</span>
        <PresenceLine presence={presence} />
      </div>
      <button
        type="button"
        onClick={copyShortId}
        aria-label={`Copy your Short ID ${me.shortId}`}
        className={`shrink-0 rounded-md border border-border-default px-2 py-1 text-xs text-text-muted transition-colors hover:text-text-primary ${FOCUS_RING}`}
      >
        <span role="status">{copied ? 'Copied' : 'Copy ID'}</span>
      </button>
    </div>
  )
}
