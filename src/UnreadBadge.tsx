'use client'

type UnreadBadgeProps = {
  count: number
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  if (count <= 0) return null

  if (count === 1) {
    return (
      <span
        role="img"
        aria-label="1 unread message"
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-status-fail"
      />
    )
  }

  return (
    <span
      role="img"
      aria-label={`${count} unread messages`}
      className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-status-fail px-1 text-[10px] font-medium text-text-inverted"
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
