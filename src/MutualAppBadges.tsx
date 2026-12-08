'use client'

import { getAppDisplayName } from './appNames'

type MutualAppBadgesProps = {
  apps: string[]
}

export function MutualAppBadges({ apps }: MutualAppBadgesProps) {
  if (apps.length === 0) return null

  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {apps.map((slug) => (
        <span
          key={slug}
          className="rounded-full border border-border-default px-1.5 py-0.5 text-[10px] text-text-muted"
        >
          {getAppDisplayName(slug)}
        </span>
      ))}
    </div>
  )
}
