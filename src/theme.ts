// Accent falls back to Network indigo when the host defines no accent token
export const ACCENT_BUTTON =
  'rounded-md bg-[var(--color-accent,var(--accent,#6366f1))] px-3 py-2 text-sm font-medium text-[color:var(--color-text-on-accent,var(--text-on-accent,#ffffff))] transition-colors hover:opacity-90 disabled:opacity-50'

export const OWN_BUBBLE =
  'self-end bg-[var(--color-accent,var(--accent,#6366f1))] text-[color:var(--color-text-on-accent,var(--text-on-accent,#ffffff))]'

export const THEIR_BUBBLE = 'self-start bg-bg-elevated text-text-primary'

export const ROW_HOVER = 'hover:bg-bg-elevated'

export const ROW_SELECTED = 'bg-bg-elevated'

export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-accent,var(--accent,#6366f1))]'

export const AWAY_BORDER =
  'border-[color:var(--color-status-away,var(--status-away,#f59e0b))]'
