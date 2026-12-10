import { useCallback, useEffect, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { Dialog } from '@capacitor/dialog'
import type { RouteId } from './routes'

export type Navigation = {
  stack: RouteId[]
  current: RouteId
  overlays: string[]
  dirty: boolean
  navigate: (id: RouteId) => void
  openOverlay: (id: string) => void
  closeOverlay: (id: string) => void
  setUnsavedChanges: (value: boolean) => void
  back: () => boolean
}

export function useNavigation(): Navigation {
  const [stack, setStack] = useState<RouteId[]>(['inicio'])
  const [overlays, setOverlays] = useState<string[]>([])
  const [dirty, setDirty] = useState(false)

  const stateRef = useRef({ stack, overlays, dirty })

  useEffect(() => {
    stateRef.current = { stack, overlays, dirty }
  }, [stack, overlays, dirty])

  const navigate = useCallback((id: RouteId) => {
    setStack((prev) => (prev[prev.length - 1] === id ? prev : [...prev, id]))
  }, [])

  const openOverlay = useCallback((id: string) => {
    setOverlays((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const closeOverlay = useCallback((id: string) => {
    setOverlays((prev) => prev.filter((entry) => entry !== id))
  }, [])

  const back = useCallback(() => {
    const { overlays: currentOverlays, stack: currentStack } = stateRef.current
    if (currentOverlays.length > 0) {
      const top = currentOverlays[currentOverlays.length - 1]
      setOverlays((prev) => prev.filter((entry) => entry !== top))
      return true
    }
    if (currentStack.length > 1) {
      setStack((prev) => prev.slice(0, -1))
      return true
    }
    return false
  }, [])

  const exitApp = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) return
    await CapacitorApp.exitApp()
  }, [])

  const confirmExit = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) {
      return window.confirm('Há entrada não salva. Sair mesmo assim?')
    }
    const result = await Dialog.confirm({
      title: 'Sair do app?',
      message: 'Há entrada não salva. Se sair, ela será perdida.',
      okButtonTitle: 'Sair',
      cancelButtonTitle: 'Continuar',
    })
    return result.value
  }, [])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let handle: PluginListenerHandle | undefined
    let cancelled = false

    void CapacitorApp.addListener('backButton', () => {
      if (back()) return

      const confirmAndExit = async () => {
        if (stateRef.current.dirty) {
          const leave = await confirmExit()
          if (!leave) return
        }
        void exitApp()
      }

      void confirmAndExit()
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
  }, [back, confirmExit, exitApp])

  return {
    stack,
    current: stack[stack.length - 1],
    overlays,
    dirty,
    navigate,
    openOverlay,
    closeOverlay,
    setUnsavedChanges: setDirty,
    back,
  }
}
