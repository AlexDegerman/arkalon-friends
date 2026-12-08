'use client'

type UnreadBadgeProps = {
  count: number
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  if (count <= 0) return null

  return (
    <span
      role="img"
      aria-label={count === 1 ? '1 unread message' : `${count} unread messages`}
      className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-status-fail px-1 text-[10px] font-medium text-text-inverted"
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
