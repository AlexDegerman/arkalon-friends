'use client'

import { FOCUS_RING } from './theme'

type RequestsBannerProps = {
  count: number
  onOpen: () => void
}

export function RequestsBanner({ count, onOpen }: RequestsBannerProps) {
  if (count <= 0) return null

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex w-full items-center justify-between rounded-lg bg-status-fail px-3 py-2 text-left text-sm font-medium text-text-inverted transition-opacity hover:opacity-90 ${FOCUS_RING}`}
    >
      <span>
        {count === 1 ? '1 friend request' : `${count} friend requests`}
      </span>
      <span>View</span>
    </button>
  )
}
