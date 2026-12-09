'use client'

import { useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import { REPORT_REASONS } from './types'
import type { ActionResult, Friend, ReportReason } from './types'
import { FriendNote } from './FriendNote'
import { runAction } from './runAction'

const REASON_LABELS: Record<ReportReason, string> = {
  harassment: 'Harassment',
  spam: 'Spam',
  inappropriate_name: 'Inappropriate name',
  cheating: 'Cheating',
  other: 'Other'
}

type ActiveDialog = 'remove' | 'block' | 'report' | 'reported' | null

const NOTE_ERROR_MS = 3000

type FriendMenuProps = {
  friend: Friend
  note?: string
  onSetNote?: (coreId: string, note: string) => Promise<ActionResult>
  onRemove?: (coreId: string) => Promise<ActionResult>
  onBlock: (coreId: string) => Promise<ActionResult>
  onReport: (
    coreId: string,
    reason: ReportReason,
    details: string
  ) => Promise<ActionResult>
}

const MENU_ITEM_CLASS =
  'w-full rounded-md px-3 py-2 text-left text-sm text-text-primary transition-colors hover:bg-surface-card focus-visible:outline'

export function FriendMenu({
  friend,
  note = '',
  onSetNote,
  onRemove,
  onBlock,
  onReport
}: FriendMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialog, setDialog] = useState<ActiveDialog>(null)
  const [reason, setReason] = useState<ReportReason>('harassment')
  const [details, setDetails] = useState('')
  const [reportError, setReportError] = useState<string | null>(null)
  const [noteError, setNoteError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!noteError) return
    const timer = setTimeout(() => setNoteError(null), NOTE_ERROR_MS)
    return () => clearTimeout(timer)
  }, [noteError])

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

  const saveNote = async (value: string) => {
    if (!onSetNote) return false
    setNoteError(null)
    try {
      const result = await onSetNote(friend.coreId, value)
      if (result.success) return true
      setNoteError(result.error ?? 'Could not save note')
    } catch {
      setNoteError('Could not save note')
    }
    return false
  }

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
          className={`absolute right-0 z-10 mt-1 rounded-md border border-border-default bg-bg-elevated p-1 ${
            onSetNote ? 'w-56' : 'w-40'
          }`}
        >
          {onSetNote && (
            <>
              <p className="px-2 py-1 text-xs text-text-muted">
                ID {friend.shortId}
              </p>
              <FriendNote note={note} error={noteError} onSave={saveNote} />
            </>
          )}
          <div role="menu">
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
        </div>
      )}

      {!menuOpen && noteError && (
        <div
          role="alert"
          className="absolute right-0 z-10 mt-1 w-56 rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-xs text-status-fail"
        >
          {noteError}
        </div>
      )}

      {dialog === 'remove' && onRemove && (
        <ConfirmDialog
          title="Remove friend"
          message={`Remove ${friend.nickname} from your friends?`}
          confirmLabel="Remove"
          destructive
          onConfirm={async () => {
            const result = await runAction(() => onRemove(friend.coreId))
            if (result.success) closeDialog()
            return result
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
            const result = await runAction(() => onBlock(friend.coreId))
            if (result.success) closeDialog()
            return result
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
