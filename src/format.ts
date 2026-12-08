import { getAppDisplayName } from './appNames'
import type { PresenceInfo } from './types'

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })
}

export function formatDayLabel(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS)

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' })
  })
}

export function formatLastSeen(iso: string): string {
  const ageMs = Date.now() - new Date(iso).getTime()

  if (ageMs < MINUTE_MS) return 'just now'
  if (ageMs < HOUR_MS) return `${Math.floor(ageMs / MINUTE_MS)}m ago`
  if (ageMs < DAY_MS) return `${Math.floor(ageMs / HOUR_MS)}h ago`
  if (ageMs < 7 * DAY_MS) return `${Math.floor(ageMs / DAY_MS)}d ago`

  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short'
  })
}

export function formatPresenceLine(presence: PresenceInfo | null): string {
  if (!presence) return ''
  if (presence.status === 'offline') {
    return `Last seen ${formatLastSeen(presence.lastSeen)}`
  }

  const app = getAppDisplayName(presence.app)
  return presence.status === 'away' ? `Away in ${app}` : `In ${app}`
}
