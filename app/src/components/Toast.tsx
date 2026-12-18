import { useEffect, useRef, type CSSProperties } from 'react'
import './Toast.css'

type Props = {
  message: string
  actionLabel: string
  durationMs?: number
  onAction: () => void
  onDismiss: () => void
}

/**
 * Aviso temporário com ação de desfazer. O tempo e a barra usam a mesma
 * duração; quem renderiza deve trocar a `key` para reiniciar os 5 s.
 */
export function Toast({
  message,
  actionLabel,
  durationMs = 5000,
  onAction,
  onDismiss,
}: Props) {
  const dismissRef = useRef(onDismiss)

  useEffect(() => {
    dismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    const id = window.setTimeout(() => dismissRef.current(), durationMs)
    return () => window.clearTimeout(id)
  }, [durationMs])

  return (
    <div className="toast" role="status" aria-live="polite">
      <div className="toast__content">
        <p className="toast__message">{message}</p>
        <button type="button" className="toast__action" onClick={onAction}>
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