import { useCallback, useEffect, useRef, useState } from 'react'
import { disableOverlayInteraction, prefersReducedMotion, TAP_SLOP_PX, useSheetDrag } from './sheetDrag'
import './Sheet.css'

type Props = {
  title: string
  onClose: () => void
  closeSignal?: number
  hideTitle?: boolean
  lockHeight?: boolean
  footer?: React.ReactNode
  children?: React.ReactNode
}

const CLOSE_MS = 220
const DISMISS_RATIO = 0.25
const DISMISS_VELOCITY = 0.11

export function Sheet({ title, onClose, closeSignal, hideTitle = false, lockHeight = false, footer, children }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const closingRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const [mounted, setMounted] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const panel = panelRef.current
      if (lockHeight && panel && !panel.style.height) {
        const altura = panel.getBoundingClientRect().height
        if (altura > 0) panel.style.height = `${altura}px`
      }
      setMounted(true)
    })
    return () => {
      cancelAnimationFrame(id)
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
    }
  }, [lockHeight])

  const finishClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    disableOverlayInteraction(backdropRef.current, panelRef.current)
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    setClosing(true)
    closeTimerRef.current = window.setTimeout(onClose, CLOSE_MS)
  }, [onClose])

  const { shouldCloseOnBackdropClick } = useSheetDrag({
    backdropRef,
    panelRef,
    isClosing: () => closingRef.current,
    shouldDismiss: (offset, height, velocity) =>
      offset > 0 &&
      (offset >= height * DISMISS_RATIO ||
        (offset >= TAP_SLOP_PX && velocity > DISMISS_VELOCITY)),
    onDismiss: finishClose,
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finishClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [finishClose])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    finishClose()
  }, [closeSignal, finishClose])

  const onBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldCloseOnBackdropClick(event)) {
      finishClose()
    }
  }

  const state = mounted && !closing ? 'open' : 'closed'

  return (
    <div
      className="sheet-backdrop"
      ref={backdropRef}
      data-state={state}
      onClick={onBackdropClick}
    >
      <div
        className={`sheet${lockHeight ? ' sheet--locked-height' : ''}${footer ? ' sheet--with-footer' : ''}`}
        data-state={state}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={panelRef}
      >
        <div className="sheet__handle" aria-hidden="true" />
        {!hideTitle ? <h2 className="sheet__title">{title}</h2> : null}
        {footer ? (
          <>
            <div className="sheet__scroll">{children}</div>
            <div className="sheet__footer">{footer}</div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
