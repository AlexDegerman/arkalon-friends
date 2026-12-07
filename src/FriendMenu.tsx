'use client'

import { useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import { REPORT_REASONS } from './types'
import type { Friend, ReportReason, ReportResult } from './types'

const REASON_LABELS: Record<ReportReason, string> = {
  harassment: 'Harassment',
  spam: 'Spam',
  inappropriate_name: 'Inappropriate name',
  cheating: 'Cheating',
  other: 'Other'
}

type ActiveDialog = 'remove' | 'block' | 'report' | 'reported' | null

type FriendMenuProps = {
  friend: Friend
  onRemove?: (coreId: string) => Promise<void>
  onBlock: (coreId: string) => Promise<void>
  onReport: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ReportResult>
}

const MENU_ITEM_CLASS =
  'w-full rounded-md px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-surface-card focus-visible:outline'

export function FriendMenu({
  friend,
  onRemove,
  onBlock,
  onReport
}: FriendMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialog, setDialog] = useState<ActiveDialog>(null)
  const [reason, setReason] = useState<ReportReason>('harassment')
  const [details, setDetails] = useState('')
  const [reportError, setReportError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const handlePointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  const openDialog = (next: ActiveDialog) => {
    setMenuOpen(false)
    setReportError(null)
    setDialog(next)
  }

  const closeDialog = () => setDialog(null)

  const submitReport = async () => {
    setReportError(null)
    try {
      const result = await onReport(friend.coreId, reason, details)
      if (result.success) {
        setDetails('')
        setDialog('reported')
      } else {
        setReportError(result.error ?? 'Could not send report')
      }
    } catch {
      setReportError('Could not send report')
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Options for ${friend.nickname}`}
        onClick={() => setMenuOpen((open) => !open)}
        className="rounded-md px-2 py-1 text-text-muted transition-colors hover:text-text-primary focus-visible:outline"
      >
        ...
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-1 w-40 rounded-md border border-border-default bg-bg-elevated p-1"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => openDialog('report')}
            className={MENU_ITEM_CLASS}
          >
            Report
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => openDialog('block')}
            className={MENU_ITEM_CLASS}
          >
            Block
          </button>
          {onRemove && (
            <button
              type="button"
              role="menuitem"
              onClick={() => openDialog('remove')}
              className={MENU_ITEM_CLASS}
            >
              Remove friend
            </button>
          )}
        </div>
      )}

      {dialog === 'remove' && onRemove && (
        <ConfirmDialog
          title="Remove friend"
          message={`Remove ${friend.nickname} from your friends?`}
          confirmLabel="Remove"
          destructive
          onConfirm={async () => {
            await onRemove(friend.coreId)
            closeDialog()
          }}
          onCancel={closeDialog}
        />
      )}

      {dialog === 'block' && (
        <ConfirmDialog
          title="Block player"
          message={`Block ${friend.nickname}? They will be removed from your friends and cannot send you requests.`}
          confirmLabel="Block"
          destructive
          onConfirm={async () => {
            await onBlock(friend.coreId)
            closeDialog()
          }}
          onCancel={closeDialog}
        />
      )}

      {dialog === 'report' && (
        <ConfirmDialog
          title={`Report ${friend.nickname}`}
          message="Tell us what is wrong. Reports are reviewed manually."
          confirmLabel="Send report"
          onConfirm={submitReport}
          onCancel={closeDialog}
        >
          <div className="mt-3 flex flex-col gap-2">
            <label className="flex flex-col gap-1 text-xs text-text-muted">
              Reason
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="rounded-md border border-border-default bg-bg-elevated px-2 py-2 text-sm text-text-primary"
              >
                {REPORT_REASONS.map((value) => (
                  <option key={value} value={value}>
                    {REASON_LABELS[value]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-text-muted">
              Details (optional)
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={500}
                rows={3}
                className="resize-none rounded-md border border-border-default bg-bg-elevated px-2 py-2 text-sm text-text-primary"
              />
            </label>
            {reportError && (
              <span role="alert" className="text-xs text-status-fail">
                {reportError}
              </span>
            )}
          </div>
        </ConfirmDialog>
      )}

      {dialog === 'reported' && (
        <ConfirmDialog
          title="Report sent"
          message="Thanks, we will review it."
          confirmLabel="Close"
          hideCancel
          onConfirm={async () => closeDialog()}
          onCancel={closeDialog}
        />
      )}
    </div>
  )
}
