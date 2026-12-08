'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { FOCUS_RING } from './theme'

type FriendSectionProps = {
  label: string
  count: number
  collapsible?: boolean
  defaultCollapsed?: boolean
  children: ReactNode
}

export function FriendSection({
  label,
  count,
  collapsible = false,
  defaultCollapsed = false,
  children
}: FriendSectionProps) {
  const [collapsed, setCollapsed] = useState(collapsible && defaultCollapsed)

  const heading = (
    <>
      {label} <span className="font-normal">{count}</span>
    </>
  )

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wide text-text-muted">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-expanded={!collapsed}
            className={`flex items-center gap-1 uppercase ${FOCUS_RING}`}
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className={`h-3 w-3 transition-transform ${collapsed ? '' : 'rotate-90'}`}
            >
              <path d="M5 3l6 5-6 5z" fill="currentColor" />
            </svg>
            {heading}
          </button>
        ) : (
          heading
        )}
      </h3>
      {!collapsed && <div className="flex flex-col gap-2">{children}</div>}
    </section>
  )
}
