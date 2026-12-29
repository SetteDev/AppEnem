import { useCallback, useEffect, useRef, useState } from 'react'
import type { PropostaRedacao } from '../data'
import { CloseIcon } from './icons'
import { FolhaZoomavel } from './PropostaPrevia'
import { subtituloProposta } from './redacaoFormat'
import {
  disableOverlayInteraction,
  prefersReducedMotion,
  TAP_SLOP_PX,
  useSheetDrag,
} from './sheetDrag'
import './VerPropostaModal.css'

export type VerPropostaModalProps = {
  proposta: PropostaRedacao
  onFechar: () => void
  closeSignal?: number
}

const MODAL_SAIDA_MS = 220

export function VerPropostaModal({
  proposta,
  onFechar,
  closeSignal,
}: VerPropostaModalProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const timerRef = useRef<number | null>(null)
  const fechandoRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const onFecharRef = useRef(onFechar)
  const [montado, setMontado] = useState(() => prefersReducedMotion())
  const [fechando, setFechando] = useState(false)

  useEffect(() => {
    onFecharRef.current = onFechar
  }, [onFechar])

  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true))
    return () => {
      cancelAnimationFrame(id)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const fechar = useCallback(() => {
    if (fechandoRef.current) return
    fechandoRef.current = true
    disableOverlayInteraction(backdropRef.current, panelRef.current)
    if (prefersReducedMotion()) {
      onFecharRef.current()
      return
    }
    setFechando(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      onFecharRef.current()
    }, MODAL_SAIDA_MS)
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        fechar()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fechar])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    fechar()
  }, [closeSignal, fechar])

  const { shouldCloseOnBackdropClick } = useSheetDrag({
    backdropRef,
    panelRef,
    isClosing: () => fechandoRef.current,
    shouldDismiss: (offset, height, velocity) =>
      offset > 0 &&
      (offset >= height * 0.25 || (offset >= TAP_SLOP_PX && velocity > 0.11)),
    onDismiss: fechar,
    backdropAlpha: 0.48,
  })

  const estado = montado && !fechando ? 'open' : 'closed'

  return (
    <div
      ref={backdropRef}
      className="ver-proposta-backdrop"
      data-state={estado}
      onClick={(event) => {
        if (shouldCloseOnBackdropClick(event)) fechar()
      }}
    >
      <div
        ref={panelRef}
        className="ver-proposta"
        data-state={estado}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ver-proposta-titulo"
      >
        <header className="ver-proposta__header">
          <div className="ver-proposta__heading">
            <h2 className="ver-proposta__title" id="ver-proposta-titulo">
              {proposta.titulo}
            </h2>
            <p className="ver-proposta__subtitle">{subtituloProposta(proposta)}</p>
          </div>
          <button
            type="button"
            className="ver-proposta__close"
            aria-label="Fechar"
            onClick={fechar}
          >
            <CloseIcon className="ver-proposta__close-icon" />
          </button>
        </header>

        <div className="ver-proposta__body" data-no-sheet-drag>
          <FolhaZoomavel proposta={proposta} variante="modal" />
        </div>
      </div>
    </div>
  )
}
