import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import './ConfirmDialog.css'

type Props = {
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

// Mesma regra da folha: toque fora só fecha se o dedo quase não se moveu e não
// começou na zona de gesto do sistema (24dp de cada lateral).
const GESTURE_EDGE_PX = 24
const TAP_SLOP_PX = 9

type Tap = {
  id: number
  x: number
  y: number
  onBackdrop: boolean
  edge: boolean
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const tapRef = useRef<Tap | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    cancelRef.current?.focus()
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    tapRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      onBackdrop: event.target === event.currentTarget,
      edge:
        event.pointerType !== 'mouse' &&
        (event.clientX < GESTURE_EDGE_PX ||
          window.innerWidth - event.clientX < GESTURE_EDGE_PX),
    }
    // Na borda, não capturar nem fechar: o gesto precisa chegar ao backButton.
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const tap = tapRef.current
    tapRef.current = null
    if (!tap || tap.edge || !tap.onBackdrop || tap.id !== event.pointerId) return
    const distance = Math.hypot(event.clientX - tap.x, event.clientY - tap.y)
    if (distance < TAP_SLOP_PX) onCancel()
  }

  const onPointerCancel = () => {
    tapRef.current = null
  }

  return (
    <div
      className="confirm-backdrop"
      data-state={mounted ? 'open' : 'closed'}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div
        className="confirm-dialog"
        data-state={mounted ? 'open' : 'closed'}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
      >
        <h2 className="confirm-dialog__title">{title}</h2>
        <p className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <Button variant="secondary" ref={cancelRef} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
