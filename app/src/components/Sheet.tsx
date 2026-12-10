import { useCallback, useEffect, useRef, useState } from 'react'
import './Sheet.css'

type Props = {
  title: string
  onClose: () => void
  closeSignal?: number
  children?: React.ReactNode
}

const CLOSE_MS = 220
const DISMISS_RATIO = 0.25
const DISMISS_VELOCITY = 0.11
// 24dp de cada lateral pertencem ao gesto de voltar do sistema (R7.1).
const GESTURE_EDGE_PX = 24
// Tolerância para considerar "toque" e não arrasto (emil-design-eng: distingue tap de drag).
const TAP_SLOP_PX = 9
// Só captura o ponteiro quando o dedo realmente começa a arrastar, para não roubar clicks.
const DRAG_START_PX = 4

type Drag = {
  id: number
  startX: number
  startY: number
  startTime: number
  startScroll: number
  offset: number
  maxDistance: number
  fromPanel: boolean
  onBackdrop: boolean
  edge: boolean
  dragging: boolean
}

export function Sheet({ title, onClose, closeSignal, children }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Drag | null>(null)
  const closingRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const [mounted, setMounted] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const finishClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    dragRef.current = null
    const panel = panelRef.current
    if (panel) {
      panel.style.removeProperty('transition')
      panel.style.removeProperty('transform')
    }
    setClosing(true)
    window.setTimeout(onClose, CLOSE_MS)
  }, [onClose])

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

  // O gesto começa em qualquer ponto: backdrop ou painel.
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (closingRef.current || dragRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const panel = panelRef.current
    if (!panel) return

    const edge =
      event.pointerType !== 'mouse' &&
      (event.clientX < GESTURE_EDGE_PX ||
        window.innerWidth - event.clientX < GESTURE_EDGE_PX)

    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      startScroll: panel.scrollTop,
      offset: 0,
      maxDistance: 0,
      fromPanel: panel.contains(event.target as Node),
      onBackdrop: event.target === event.currentTarget,
      edge,
      dragging: false,
    }
    // Na borda do sistema, não capturar nem arrastar: o deslize precisa chegar ao backButton.
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const panel = panelRef.current
    if (!drag || !panel || drag.edge || event.pointerId !== drag.id) return

    const dy = event.clientY - drag.startY
    const dx = event.clientX - drag.startX
    drag.maxDistance = Math.max(drag.maxDistance, Math.hypot(dx, dy))

    if (!drag.dragging) {
      if (drag.maxDistance < DRAG_START_PX) return
      drag.dragging = true
      panel.style.transition = 'none'
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    let offset: number
    if (drag.fromPanel) {
      // Gestos dentro da folha consomem a rolagem antes de mover o painel.
      const maxScroll = Math.max(panel.scrollHeight - panel.clientHeight, 0)
      const scroll = Math.min(Math.max(drag.startScroll - dy, 0), maxScroll)
      panel.scrollTop = scroll
      const remaining = dy + (scroll - drag.startScroll)
      // Nunca transladar para cima: o excedente negativo vira 0.
      offset = Math.max(remaining, 0)
    } else {
      // No backdrop não há rolagem; só deslocamento descendente move a folha.
      offset = Math.max(dy, 0)
    }

    drag.offset = offset
    panel.style.transform = offset === 0 ? '' : `translateY(${offset}px)`
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const panel = panelRef.current
    if (!drag || !panel || event.pointerId !== drag.id) return

    dragRef.current = null
    if (drag.edge) return // toque na borda do sistema: ignorado por decisão do dono

    const elapsed = Math.max(performance.now() - drag.startTime, 1)
    const velocity = drag.offset / elapsed
    const height = panel.offsetHeight || 1
    const dismiss =
      drag.dragging &&
      drag.offset > 0 &&
      (drag.offset >= height * DISMISS_RATIO || velocity > DISMISS_VELOCITY)
    // Tap fora fecha apenas se o dedo quase não se moveu e não veio da borda do sistema.
    const tapOutside = drag.onBackdrop && drag.maxDistance < TAP_SLOP_PX

    panel.style.removeProperty('transition')
    if (dismiss || tapOutside) {
      finishClose()
      return
    }
    panel.style.removeProperty('transform')
  }

  const onPointerCancel = () => {
    const panel = panelRef.current
    dragRef.current = null
    if (!panel) return
    panel.style.removeProperty('transition')
    panel.style.removeProperty('transform')
  }

  const state = mounted && !closing ? 'open' : 'closed'

  return (
    <div
      className="sheet-backdrop"
      ref={backdropRef}
      data-state={state}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div
        className="sheet"
        data-state={state}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={panelRef}
      >
        <div className="sheet__handle" aria-hidden="true" />
        <h2 className="sheet__title">{title}</h2>
        {children}
      </div>
    </div>
  )
}
