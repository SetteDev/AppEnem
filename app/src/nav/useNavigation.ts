import { useCallback, useEffect, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { BAR_ROUTES, type NavigationTarget, type RouteId } from './routes'

export type BackHandler = () => boolean

export type Navigation = {
  stack: RouteId[]
  current: RouteId
  target: NavigationTarget | null
  overlays: string[]
  dirty: boolean
  pendingExit: boolean
  closeRequest: number
  navigate: (id: RouteId, target?: NavigationTarget) => void
  clearTarget: () => void
  openOverlay: (id: string) => void
  closeOverlay: (id: string) => void
  setUnsavedChanges: (value: boolean) => void
  setBackHandler: (handler: BackHandler | null) => void
  back: () => boolean
  requestExit: () => void
  confirmExit: () => void
  cancelExit: () => void
}

const BAR_IDS = new Set<RouteId>(BAR_ROUTES.map((route) => route.id))

export function useNavigation(): Navigation {
  const [stack, setStack] = useState<RouteId[]>(['inicio'])
  const [target, setTarget] = useState<NavigationTarget | null>(null)
  const [overlays, setOverlays] = useState<string[]>([])
  const [dirty, setDirty] = useState(false)
  const [pendingExit, setPendingExit] = useState(false)
  const [closeRequest, setCloseRequest] = useState(0)

  // `dirty` fica fora do ref de propósito: a saída não depende mais dele.
  const stateRef = useRef({ stack, overlays, pendingExit })
  const backHandlerRef = useRef<BackHandler | null>(null)

  useEffect(() => {
    stateRef.current = { stack, overlays, pendingExit }
  }, [stack, overlays, pendingExit])

  const setBackHandler = useCallback((handler: BackHandler | null) => {
    backHandlerRef.current = handler
  }, [])

  const navigate = useCallback((id: RouteId, alvo?: NavigationTarget) => {
    setTarget(alvo ?? null)
    // Abas são telas-raiz: trocar de aba substitui a tela atual.
    if (BAR_IDS.has(id)) {
      setStack((prev) => (prev.length === 1 && prev[0] === id ? prev : [id]))
      return
    }
    setStack((prev) => (prev[prev.length - 1] === id ? prev : [...prev, id]))
  }, [])

  const clearTarget = useCallback(() => setTarget(null), [])

  const openOverlay = useCallback((id: string) => {
    setOverlays((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const closeOverlay = useCallback((id: string) => {
    setOverlays((prev) => prev.filter((entry) => entry !== id))
  }, [])

  const back = useCallback(() => {
    const { overlays: currentOverlays, stack: currentStack } = stateRef.current
    if (currentOverlays.length > 0) {
      // A sobreposição roda a própria animação de saída e se remove via onClose.
      setCloseRequest((count) => count + 1)
      return true
    }
    if (backHandlerRef.current?.()) {
      return true
    }
    if (currentStack.length > 1) {
      setTarget(null)
      setStack((prev) => prev.slice(0, -1))
      return true
    }
    return false
  }, [])

  const exitApp = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) return
    await CapacitorApp.exitApp()
  }, [])

  const requestExit = useCallback(() => {
    setPendingExit(true)
  }, [])

  const confirmExit = useCallback(() => {
    setPendingExit(false)
    void exitApp()
  }, [exitApp])

  const cancelExit = useCallback(() => {
    setPendingExit(false)
  }, [])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let handle: PluginListenerHandle | undefined
    let cancelled = false

    void CapacitorApp.addListener('backButton', () => {
      const { pendingExit: exitPending } = stateRef.current
      if (exitPending) {
        // O diálogo é uma sobreposição: o voltar aciona a saída animada via closeRequest.
        setCloseRequest((count) => count + 1)
        return
      }
      if (back()) return
      // Decisão do dono (2026-12-10): diálogo sempre na tela-raiz, com ou sem entrada não salva.
      requestExit()
    }).then((listener) => {
      if (cancelled) {
        void listener.remove()
        return
      }
      handle = listener
    })

    return () => {
      cancelled = true
      void handle?.remove()
    }
  }, [back, cancelExit, requestExit])

  return {
    stack,
    current: stack[stack.length - 1],
    target,
    overlays,
    dirty,
    pendingExit,
    closeRequest,
    navigate,
    clearTarget,
    openOverlay,
    closeOverlay,
    setUnsavedChanges: setDirty,
    setBackHandler,
    back,
    requestExit,
    confirmExit,
    cancelExit,
  }
}
