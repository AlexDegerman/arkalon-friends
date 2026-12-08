'use client'

import { formatPresenceLine } from './format'
import { AWAY_BORDER } from './theme'
import type { PresenceInfo, PresenceStatus } from './types'

const STATUS_LABELS: Record<PresenceStatus, string> = {
  online: 'Online',
  away: 'Away',
  offline: 'Offline'
}

const STATUS_CLASSES: Record<PresenceStatus, string> = {
  online: 'bg-status-success',
  away: `border-2 ${AWAY_BORDER}`,
  offline: 'border border-border-default'
}

type PresenceProps = {
  presence: PresenceInfo | null
}

export function PresenceDot({ presence }: PresenceProps) {
  const status = presence?.status ?? 'offline'

  return (
    <span
      role="img"
      aria-label={STATUS_LABELS[status]}
      className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_CLASSES[status]}`}
    />
  )
}

export function PresenceLine({ presence }: PresenceProps) {
  const text = formatPresenceLine(presence)
  if (!text) return null

  return <span className="text-xs text-text-muted">{text}</span>
}