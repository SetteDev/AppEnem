import { useEffect, useRef } from 'react'
import { Button } from './Button'
import './Sheet.css'

type Props = {
  title: string
  onClose: () => void
  children?: React.ReactNode
}

export function Sheet({ title, onClose, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="sheet-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        ref={panelRef}
      >
        <div className="sheet__handle" aria-hidden="true" />
        <h2 className="sheet__title" id="sheet-title">
          {title}
        </h2>
        {children}
        <Button variant="primary" ref={closeRef} onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  )
}
