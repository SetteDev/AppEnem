import { useCallback, useEffect, useRef } from 'react'

// 24dp de cada lateral pertencem ao gesto de voltar do sistema (R7.1).
export const GESTURE_EDGE_PX = 24
// Tolerância para considerar "toque" e não arrasto (emil-design-eng: distingue tap de drag).
export const TAP_SLOP_PX = 9
// Limiar de início de arrasto alinhado ao touch slop do Android (8dp).
const DRAG_START_PX = 8
const SYNTHETIC_MOUSE_WINDOW_MS = 500

type SheetDrag = {
  kind: 'touch' | 'mouse'
  id: number
  startX: number
  startY: number
  startTime: number
  startScroll: number
  offset: number
  maxDistance: number
  fromPanel: boolean
  onBackdrop: boolean
  scrollEl: HTMLElement | null
  inHorizScroll: boolean
  dragging: boolean
  cancelled: boolean
}

function findVerticalScrollableAncestor(
  target: HTMLElement,
  boundary: HTMLElement,
): HTMLElement | null {
  let node: HTMLElement | null = target
  while (node) {
    const style = window.getComputedStyle(node)
    const overflowY = style.overflowY
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      return node
    }
    if (node === boundary) break
    node = node.parentElement
  }
  return null
}

function hasHorizontalScrollableAncestor(
  target: HTMLElement,
  boundary: HTMLElement,
): boolean {
  let node: HTMLElement | null = target
  while (node && node !== boundary) {
    const style = window.getComputedStyle(node)
    const overflowX = style.overflowX
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth + 1
    ) {
      return true
    }
    node = node.parentElement
  }
  return false
}

function findTouchById(touches: TouchList, id: number): Touch | null {
  for (let i = 0; i < touches.length; i += 1) {
    if (touches[i].identifier === id) return touches[i]
  }
  return null
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Backdrop acompanha o arrasto 1:1 por opacidade (só background-color inline no backdrop).
function aplicarBackdropArrasto(
  backdrop: HTMLElement | null,
  offset: number,
  height: number,
  alpha: number,
) {
  if (!backdrop) return
  const progresso = Math.min(1, Math.max(0, offset / Math.max(height, 1)))
  const alfa = alpha * (1 - progresso * 0.7)
  backdrop.style.backgroundColor = `rgb(32 51 47 / ${alfa.toFixed(3)})`
}

export function disableOverlayInteraction(
  backdrop: HTMLElement | null,
  panel: HTMLElement | null,
) {
  // O backdrop precisa continuar interceptando toques até desmontar; se ficar com
  // pointer-events: none durante a saída, o toque passa para botões da tela por baixo.
  if (backdrop) {
    backdrop.style.pointerEvents = 'auto'
  }
  if (panel) {
    panel.style.pointerEvents = 'none'
    panel.style.touchAction = 'auto'
    panel.style.removeProperty('transition')
    panel.style.removeProperty('transform')
  }
}

export function releasePointerCaptureSafe(
  element: HTMLElement | null,
  pointerId: number | null,
) {
  if (!element || pointerId === null) return
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId)
    }
  } catch {
    // O ponteiro pode já ter sido liberado pelo navegador/WebView.
  }
}

type UseSheetDragOptions = {
  backdropRef: React.RefObject<HTMLDivElement | null>
  panelRef: React.RefObject<HTMLElement | null>
  isClosing: () => boolean
  shouldDismiss: (offset: number, height: number, velocity: number) => boolean
  onDismiss: () => void
  /** Alfa base do backdrop (ex.: 0.32 na Sheet, 0.28 na Cola); usado só no feedback de arrasto. */
  backdropAlpha?: number
}

/**
 * Arrasto compartilhado de bottom sheets sem setPointerCapture e sem touch-action: none.
 * Em Android WebView, capturar o ponteiro no backdrop durante o arrasto e aplicar
 * pointer-events: none/unmount em seguida pode desincronizar o próximo toque da tela.
 */
export function useSheetDrag({
  backdropRef,
  panelRef,
  isClosing,
  shouldDismiss,
  onDismiss,
  backdropAlpha = 0.32,
}: UseSheetDragOptions) {
  const dragRef = useRef<SheetDrag | null>(null)
  const suppressBackdropClickRef = useRef(false)
  const lastTouchTimeRef = useRef(0)
  const callbacksRef = useRef({ isClosing, shouldDismiss, onDismiss })

  useEffect(() => {
    callbacksRef.current = { isClosing, shouldDismiss, onDismiss }
  }, [isClosing, shouldDismiss, onDismiss])

  const resetPanel = useCallback(() => {
    const panel = panelRef.current
    if (panel) {
      panel.style.removeProperty('transition')
      panel.style.removeProperty('transform')
    }
    backdropRef.current?.style.removeProperty('background-color')
  }, [panelRef, backdropRef])

  const cancelDrag = useCallback(() => {
    dragRef.current = null
    suppressBackdropClickRef.current = false
    resetPanel()
  }, [resetPanel])

  useEffect(() => {
    const backdrop = backdropRef.current
    if (!backdrop) return

    let detachMouse: (() => void) | null = null

    const finishDrag = (drag: SheetDrag, shouldPreventClick: boolean, event?: Event) => {
      dragRef.current = null
      const panel = panelRef.current
      if (!panel || drag.cancelled || !drag.dragging) {
        if (drag.onBackdrop && drag.maxDistance >= TAP_SLOP_PX) {
          suppressBackdropClickRef.current = true
        }
        if (drag.dragging) resetPanel()
        return
      }

      suppressBackdropClickRef.current = true
      if (shouldPreventClick && event && event.cancelable) {
        event.preventDefault()
      }

      const elapsed = Math.max(performance.now() - drag.startTime, 1)
      const velocity = drag.offset / elapsed
      const height = panel.offsetHeight || 1
      panel.style.removeProperty('transition')
      if (drag.dragging) backdrop.style.removeProperty('background-color')

      if (callbacksRef.current.shouldDismiss(drag.offset, height, velocity)) {
        callbacksRef.current.onDismiss()
        return
      }
      panel.style.removeProperty('transform')
    }

    const onTouchStart = (event: TouchEvent) => {
      lastTouchTimeRef.current = performance.now()
      if (callbacksRef.current.isClosing() || event.touches.length !== 1) {
        dragRef.current = null
        return
      }
      const panel = panelRef.current
      if (!panel) return

      const touch = event.touches[0]
      const edge =
        touch.clientX < GESTURE_EDGE_PX ||
        window.innerWidth - touch.clientX < GESTURE_EDGE_PX
      if (edge) {
        // Na borda do sistema, não arrastar nem fechar: o deslize precisa chegar ao backButton.
        dragRef.current = null
        suppressBackdropClickRef.current = true
        return
      }

      suppressBackdropClickRef.current = false
      const target = event.target instanceof HTMLElement ? event.target : null
      const fromPanel = target !== null && panel.contains(target)
      // Segurar/arrastar a partir de um botão não deve deslocar a folha.
      if (fromPanel && target?.closest('button, a, input, textarea, select, [role="button"], [data-no-sheet-drag]')) {
        dragRef.current = null
        return
      }
      const scrollEl =
        fromPanel && target ? findVerticalScrollableAncestor(target, panel) : null
      const inHorizScroll =
        fromPanel && target ? hasHorizontalScrollableAncestor(target, panel) : false

      dragRef.current = {
        kind: 'touch',
        id: touch.identifier,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: performance.now(),
        startScroll: scrollEl?.scrollTop ?? 0,
        offset: 0,
        maxDistance: 0,
        fromPanel,
        onBackdrop: event.target === backdrop,
        scrollEl,
        inHorizScroll,
        dragging: false,
        cancelled: false,
      }
    }

    const onTouchMove = (event: TouchEvent) => {
      const drag = dragRef.current
      const panel = panelRef.current
      if (!drag || drag.kind !== 'touch' || drag.cancelled || !panel) return
      if (callbacksRef.current.isClosing()) {
        dragRef.current = null
        return
      }
      if (event.touches.length !== 1) {
        drag.cancelled = true
        resetPanel()
        return
      }

      const touch = findTouchById(event.touches, drag.id)
      if (!touch) return

      const dx = touch.clientX - drag.startX
      const dy = touch.clientY - drag.startY
      drag.maxDistance = Math.max(drag.maxDistance, Math.hypot(dx, dy))

      if (!drag.dragging) {
        const startThreshold = drag.fromPanel ? DRAG_START_PX : TAP_SLOP_PX
        if (drag.maxDistance < startThreshold) return

        if (drag.inHorizScroll && Math.abs(dx) > Math.abs(dy)) {
          drag.cancelled = true
          return
        }

        if (drag.scrollEl) {
          if (drag.startScroll > 0 || drag.scrollEl.scrollTop > 0 || dy < 0) {
            drag.cancelled = true
            return
          }
        }

        if (dy > 0 && Math.abs(dy) >= Math.abs(dx)) {
          if (!event.cancelable) {
            drag.cancelled = true
            return
          }
          event.preventDefault()
          drag.dragging = true
          panel.style.transition = 'none'
        } else if (!drag.fromPanel) {
          if (event.cancelable) event.preventDefault()
          return
        } else {
          return
        }
      }

      if (!event.cancelable) {
        drag.cancelled = true
        resetPanel()
        return
      }
      event.preventDefault()
      const offset = Math.max(dy, 0)
      drag.offset = offset
      panel.style.transform = offset === 0 ? '' : `translateY(${offset}px)`
      if (offset > 0) {
        aplicarBackdropArrasto(backdrop, offset, panel.offsetHeight || 1, backdropAlpha)
      }
    }

    const onTouchEnd = (event: TouchEvent) => {
      lastTouchTimeRef.current = performance.now()
      const drag = dragRef.current
      if (!drag || drag.kind !== 'touch') return
      if (!findTouchById(event.changedTouches, drag.id)) return
      finishDrag(drag, true, event)
    }

    const onTouchCancel = (event: TouchEvent) => {
      lastTouchTimeRef.current = performance.now()
      const drag = dragRef.current
      if (!drag || drag.kind !== 'touch') return
      if (event.changedTouches.length > 0 && !findTouchById(event.changedTouches, drag.id)) {
        return
      }
      dragRef.current = null
      suppressBackdropClickRef.current = false
      resetPanel()
    }

    const onMouseMove = (event: MouseEvent) => {
      const drag = dragRef.current
      const panel = panelRef.current
      if (!drag || drag.kind !== 'mouse' || drag.cancelled || !panel) return

      const dx = event.clientX - drag.startX
      const dy = event.clientY - drag.startY
      drag.maxDistance = Math.max(drag.maxDistance, Math.hypot(dx, dy))

      if (!drag.dragging) {
        if (drag.maxDistance < DRAG_START_PX) return
        if (drag.inHorizScroll && Math.abs(dx) > Math.abs(dy)) {
          drag.cancelled = true
          return
        }
        if (drag.scrollEl && (drag.startScroll > 0 || drag.scrollEl.scrollTop > 0 || dy < 0)) {
          drag.cancelled = true
          return
        }
        if (dy > 0 && Math.abs(dy) >= Math.abs(dx)) {
          drag.dragging = true
          panel.style.transition = 'none'
        } else {
          return
        }
      }

      const offset = Math.max(dy, 0)
      drag.offset = offset
      panel.style.transform = offset === 0 ? '' : `translateY(${offset}px)`
      if (offset > 0) {
        aplicarBackdropArrasto(backdrop, offset, panel.offsetHeight || 1, backdropAlpha)
      }
    }

    const onMouseUp = () => {
      detachMouse?.()
      detachMouse = null
      const drag = dragRef.current
      if (!drag || drag.kind !== 'mouse') return
      finishDrag(drag, false)
    }

    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0 || callbacksRef.current.isClosing()) return
      if (performance.now() - lastTouchTimeRef.current < SYNTHETIC_MOUSE_WINDOW_MS) return
      const panel = panelRef.current
      if (!panel) return

      suppressBackdropClickRef.current = false
      const target = event.target instanceof HTMLElement ? event.target : null
      const fromPanel = target !== null && panel.contains(target)
      if (fromPanel && target?.closest('button, a, input, textarea, select, [role="button"], [data-no-sheet-drag]')) {
        dragRef.current = null
        return
      }
      const scrollEl =
        fromPanel && target ? findVerticalScrollableAncestor(target, panel) : null
      const inHorizScroll =
        fromPanel && target ? hasHorizontalScrollableAncestor(target, panel) : false

      dragRef.current = {
        kind: 'mouse',
        id: -1,
        startX: event.clientX,
        startY: event.clientY,
        startTime: performance.now(),
        startScroll: scrollEl?.scrollTop ?? 0,
        offset: 0,
        maxDistance: 0,
        fromPanel,
        onBackdrop: event.target === backdrop,
        scrollEl,
        inHorizScroll,
        dragging: false,
        cancelled: false,
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
      detachMouse = () => {
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }
    }

    backdrop.addEventListener('touchstart', onTouchStart, { passive: true })
    backdrop.addEventListener('touchmove', onTouchMove, { passive: false })
    backdrop.addEventListener('touchend', onTouchEnd, { passive: false })
    backdrop.addEventListener('touchcancel', onTouchCancel, { passive: true })
    backdrop.addEventListener('mousedown', onMouseDown)
    // Fallback caso o nó filho tocado seja desmontado no meio do gesto.
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })

    return () => {
      detachMouse?.()
      detachMouse = null
      backdrop.removeEventListener('touchstart', onTouchStart)
      backdrop.removeEventListener('touchmove', onTouchMove)
      backdrop.removeEventListener('touchend', onTouchEnd)
      backdrop.removeEventListener('touchcancel', onTouchCancel)
      backdrop.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchCancel)
      dragRef.current = null
    }
  }, [backdropRef, panelRef, resetPanel, backdropAlpha])

  const shouldCloseOnBackdropClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (callbacksRef.current.isClosing()) return false
      if (event.target !== event.currentTarget) return false
      if (suppressBackdropClickRef.current) {
        suppressBackdropClickRef.current = false
        return false
      }
      return true
    },
    [],
  )

  return { cancelDrag, shouldCloseOnBackdropClick }
}
