'use client'

import { useEffect, useRef } from 'react'
import type { ComponentProps } from 'react'
import { FriendList } from './FriendList'

type FriendsDrawerProps = Omit<
  ComponentProps<typeof FriendList>,
  'variant' | 'className' | 'onClose'
> & {
  open: boolean
  onClose: () => void
}

export function FriendsDrawer({
  open,
  onClose,
  ...listProps
}: FriendsDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label="Friends"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="my-0 ml-auto mr-0 h-full max-h-none w-[min(100%,26rem)] max-w-none translate-x-0 border-l border-border-subtle bg-surface-panel p-0 text-text-primary transition-transform duration-200 backdrop:bg-black/60 starting:translate-x-full"
    >
      {open && <FriendList {...listProps} variant="drawer" onClose={onClose} />}
    </dialog>
  )
}
