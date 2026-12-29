import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { prefersReducedMotion } from './sheetDrag'
import './ConfirmDialog.css'

type Props = {
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
  closeSignal?: number
  /** Ação destrutiva (excluir/abandonar): título em danger e confirmar em vermelho. */
  destructive?: boolean
}

// Mesma regra da folha: toque fora só fecha se o dedo quase não se moveu e não
// começou na zona de gesto do sistema (24dp de cada lateral).
const GESTURE_EDGE_PX = 24
const TAP_SLOP_PX = 9
// Saída em --motion-medium (220 ms), igual ao transition-duration do estado closed.
const SAIDA_MS = 220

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
  closeSignal,
  destructive = false,
}: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const tapRef = useRef<Tap | null>(null)
  const timerRef = useRef<number | null>(null)
  const fechandoRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const [mounted, setMounted] = useState(false)
  const [closing, setClosing] = useState(false)

  const fecharComSaida = useCallback(
    (depois: () => void) => {
      if (fechandoRef.current) return
      fechandoRef.current = true
      if (prefersReducedMotion()) {
        depois()
        return
      }
      setClosing(true)
      timerRef.current = window.setTimeout(depois, SAIDA_MS)
    },
    [],
  )

  useEffect(() => {
    dialogRef.current?.focus()
    const id = requestAnimationFrame(() => setMounted(true))
    return () => {
      cancelAnimationFrame(id)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        fecharComSaida(onCancel)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [fecharComSaida, onCancel])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    fecharComSaida(onCancel)
  }, [closeSignal, fecharComSaida, onCancel])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (fechandoRef.current) return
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
    if (fechandoRef.current) return
    if (!tap || tap.edge || !tap.onBackdrop || tap.id !== event.pointerId) return
    const distance = Math.hypot(event.clientX - tap.x, event.clientY - tap.y)
    if (distance < TAP_SLOP_PX) fecharComSaida(onCancel)
  }

  const onPointerCancel = () => {
    tapRef.current = null
  }

  const state = mounted && !closing ? 'open' : 'closed'

  return (
    <div
      className="confirm-backdrop"
      data-state={state}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`confirm-dialog${destructive ? ' confirm-dialog--destructive' : ''}`}
        data-state={state}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
      >
        <h2 className="confirm-dialog__title">{title}</h2>
        <p className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <Button
            variant="secondary"
            onClick={() => fecharComSaida(onCancel)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onClick={() => fecharComSaida(onConfirm)}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
