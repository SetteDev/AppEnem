import { useEffect } from 'react'
import type { PropostaRedacao } from '../data'
import { CloseIcon, ZoomInIcon } from './icons'
import { FolhaProposta, PropostaLightbox } from './PropostaPrevia'
import { subtituloProposta } from './redacaoFormat'
import './VerPropostaModal.css'

export type VerPropostaModalProps = {
  proposta: PropostaRedacao
  lightboxAberto: boolean
  onAbrirLightbox: () => void
  onFecharLightbox: () => void
  onFechar: () => void
}

export function VerPropostaModal({
  proposta,
  lightboxAberto,
  onAbrirLightbox,
  onFecharLightbox,
  onFechar,
}: VerPropostaModalProps) {
  useEffect(() => {
    if (lightboxAberto) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxAberto, onFechar])

  return (
    <div
      className="ver-proposta-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onFechar()
      }}
    >
      <div
        className="ver-proposta"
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
            onClick={onFechar}
          >
            <CloseIcon className="ver-proposta__close-icon" />
          </button>
        </header>

        <div className="ver-proposta__body">
          <button
            type="button"
            className="ver-proposta__sheet"
            aria-label={`Ampliar folha da proposta: ${proposta.titulo}`}
            onClick={onAbrirLightbox}
          >
            {proposta.imagem_webp ? (
              <img
                src={proposta.imagem_webp}
                alt={`Folha da proposta: ${proposta.titulo}`}
                className="ver-proposta__img"
                draggable={false}
              />
            ) : (
              <FolhaProposta proposta={proposta} />
            )}
          </button>

          <p className="ver-proposta__hint">
            <ZoomInIcon className="ver-proposta__hint-icon" />
            <span>Toque na imagem para ampliar</span>
          </p>
        </div>
      </div>

      {lightboxAberto ? (
        <PropostaLightbox proposta={proposta} onFechar={onFecharLightbox} />
      ) : null}
    </div>
  )
}
