'use client'

import { getAppDisplayName } from './appNames'
import type { PresenceInfo, PresenceStatus } from './types'

const STATUS_LABELS: Record<PresenceStatus, string> = {
  online: 'Online',
  away: 'Away',
  offline: 'Offline'
}

const STATUS_CLASSES: Record<PresenceStatus, string> = {
  online: 'bg-status-success',
  away: 'bg-[var(--color-status-away,var(--status-away,#f59e0b))]',
  offline: 'border border-border-default'
}

type PresenceProps = {
  presence: PresenceInfo | null
}

export function PresenceDot({ presence }: PresenceProps) {
  if (!presence) return null

  return (
    <span
      role="img"
      aria-label={STATUS_LABELS[presence.status]}
      className={`h-2 w-2 shrink-0 rounded-full ${STATUS_CLASSES[presence.status]}`}
    />
  )
}

export function PresenceLabel({ presence }: PresenceProps) {
  if (!presence || presence.status === 'offline') return null

  return (
    <span className="text-xs text-text-muted">
      in {getAppDisplayName(presence.app)}
    </span>
  )
}
