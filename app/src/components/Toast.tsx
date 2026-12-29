import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { prefersReducedMotion } from './sheetDrag'
import './Toast.css'

type Props = {
  message: string
  actionLabel: string
  durationMs?: number
  onAction: () => void
  onDismiss: () => void
}

// Saída em --motion-short (160 ms), igual ao transition-duration do estado closed.
const SAIDA_TOAST_MS = 160

/**
 * Aviso temporário com ação de desfazer. O tempo e a barra usam a mesma
 * duração; quem renderiza deve trocar a `key` para reiniciar os 5 s.
 * Fechamento (tempo ou ação) passa pela saída via data-state antes de desmontar.
 */
export function Toast({
  message,
  actionLabel,
  durationMs = 5000,
  onAction,
  onDismiss,
}: Props) {
  const [montado, setMontado] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const saindoRef = useRef(false)
  const saidaTimerRef = useRef<number | null>(null)
  const onActionRef = useRef(onAction)
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onActionRef.current = onAction
    onDismissRef.current = onDismiss
  }, [onAction, onDismiss])

  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true))
    return () => {
      cancelAnimationFrame(id)
      if (saidaTimerRef.current !== null) window.clearTimeout(saidaTimerRef.current)
    }
  }, [])

  const iniciarSaida = useCallback((callback: () => void) => {
    if (saindoRef.current) return
    saindoRef.current = true
    if (prefersReducedMotion()) {
      callback()
      return
    }
    setSaindo(true)
    saidaTimerRef.current = window.setTimeout(callback, SAIDA_TOAST_MS)
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => {
      iniciarSaida(() => onDismissRef.current())
    }, durationMs)
    return () => window.clearTimeout(id)
  }, [durationMs, iniciarSaida])

  return (
    <div
      className="toast"
      data-state={montado && !saindo ? 'open' : 'closed'}
      role="status"
      aria-live="polite"
    >
      <div className="toast__content">
        <p className="toast__message">{message}</p>
        <button
          type="button"
          className="toast__action"
          onClick={() => iniciarSaida(() => onActionRef.current())}
        >
          {actionLabel}
        </button>
      </div>
      <div className="toast__progress" aria-hidden="true">
        <span
          className="toast__progress-fill"
          style={{ '--toast-duration': `${durationMs}ms` } as CSSProperties}
        />
      </div>
    </div>
  )
}
