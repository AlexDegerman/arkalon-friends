'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { ActionResult } from './types'

type ConfirmDialogProps = {
  title: string
  message: string
  confirmLabel: string
  destructive?: boolean
  hideCancel?: boolean
  children?: ReactNode
  onConfirm: () => Promise<ActionResult | void>
  onCancel: () => void
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  destructive = false,
  hideCancel = false,
  children,
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleConfirm = async () => {
    setBusy(true)
    setError(null)
    try {
      const result = await onConfirm()
      if (result && !result.success) {
        setError(result.error ?? 'Something went wrong. Try again.')
      }
    } catch {
      setError('Could not reach the network. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-96 rounded-lg border border-border-default bg-surface-panel p-4 text-text-primary backdrop:bg-black/60"
    >
      <h2 id={titleId} className="text-base font-medium">
        {title}
      </h2>
      <p className="mt-2 text-sm text-text-muted">{message}</p>
      {children}
      {error && (
        <p role="alert" className="mt-2 text-xs text-status-fail">
          {error}
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        {!hideCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-md px-3 py-2 text-sm text-text-muted transition-colors hover:text-text-primary disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={busy}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
            destructive
              ? 'bg-status-fail text-text-inverted hover:opacity-90'
              : 'bg-surface-card text-text-primary hover:bg-bg-elevated'
          }`}
        >
          {busy ? 'Working...' : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
