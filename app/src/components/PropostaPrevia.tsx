import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import type { PropostaRedacao } from '../data'
import { Button } from './Button'
import { ArrowBackIcon, CloseIcon, ZoomInIcon } from './icons'
import { prefersReducedMotion } from './sheetDrag'
import { subtituloProposta, type ModoRedacao } from './redacaoFormat'
import './PropostaPrevia.css'

export type PropostaPreviaProps = {
  proposta: PropostaRedacao
  modo: ModoRedacao
  fecharSignal?: number
  lightboxAberto: boolean
  onAbrirLightbox: () => void
  onFecharLightbox: () => void
  onVoltar: () => void
  onComecar: () => void
  lightboxCloseSignal?: number
}

function rotuloCta(modo: ModoRedacao): string {
  return modo === 'esqueleto' ? 'Começar esqueleto' : 'Começar a escrever'
}

export function PropostaPrevia({
  proposta,
  modo,
  fecharSignal,
  lightboxAberto,
  onAbrirLightbox,
  onFecharLightbox,
  onVoltar,
  onComecar,
  lightboxCloseSignal,
}: PropostaPreviaProps) {
  const subtitulo = subtituloProposta(proposta)
  const [fechandoLightbox, setFechandoLightbox] = useState(false)
  const signalRef = useRef(fecharSignal ?? 0)
  const onVoltarRef = useRef(onVoltar)

  useEffect(() => {
    onVoltarRef.current = onVoltar
  }, [onVoltar])

  const solicitarVoltar = useCallback(() => {
    onVoltarRef.current()
  }, [])

  useEffect(() => {
    if (fecharSignal === undefined || fecharSignal === signalRef.current) return
    signalRef.current = fecharSignal
    solicitarVoltar()
  }, [fecharSignal, solicitarVoltar])

  function abrirLightbox() {
    setFechandoLightbox(false)
    onAbrirLightbox()
  }

  return (
    <section className="redacao previa-proposta" aria-label={proposta.titulo}>
      <header className="previa-proposta__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={solicitarVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <div className="previa-proposta__heading">
          <h1 className="previa-proposta__title">{proposta.titulo}</h1>
          <p className="previa-proposta__subtitle">{subtitulo}</p>
        </div>
      </header>

      <main className="previa-proposta__scroll">
        <button
          type="button"
          className={`previa-proposta__sheet-btn${
            lightboxAberto && !fechandoLightbox
              ? ' previa-proposta__sheet-btn--vazio'
              : ''
          }`}
          aria-label="Ampliar folha da proposta"
          onClick={abrirLightbox}
        >
          <FolhaProposta proposta={proposta} />
        </button>

        <p className="previa-proposta__hint">
          <ZoomInIcon className="previa-proposta__hint-icon" />
          <span>Toque na imagem para ampliar</span>
        </p>
      </main>

      <footer className="previa-proposta__footer">
        <Button className="previa-proposta__cta" onClick={onComecar}>
          {rotuloCta(modo)}
        </Button>
      </footer>

      {lightboxAberto ? (
        <PropostaLightbox
          proposta={proposta}
          closeSignal={lightboxCloseSignal}
          onIniciarFechamento={() => setFechandoLightbox(true)}
          onFechar={onFecharLightbox}
        />
      ) : null}
    </section>
  )
}

export function FolhaProposta({ proposta }: { proposta: PropostaRedacao }) {
  if (proposta.imagem_webp) {
    return (
      <img
        src={proposta.imagem_webp}
        alt={`Folha da proposta: ${proposta.titulo}`}
        className="previa-proposta__img"
        draggable={false}
      />
    )
  }

  const subtitulo = subtituloProposta(proposta)
  const textoMotivador = proposta.texto_proposta?.trim()

  return (
    <div className="proposta-folha">
      <div className="proposta-folha__top">
        <p className="proposta-folha__kicker">{subtitulo} · Proposta de redação</p>
        <p className="proposta-folha__title">{proposta.titulo}</p>
      </div>

      <div className="proposta-folha__section">
        <p className="proposta-folha__label">Texto I</p>
        <p className="proposta-folha__text">
          {textoMotivador ||
            'A discussão proposta convida a analisar causas estruturais, impactos sociais e caminhos possíveis de enfrentamento no contexto brasileiro contemporâneo.'}
        </p>
      </div>

      <div className="proposta-folha__section">
        <p className="proposta-folha__label">Texto II</p>
        <p className="proposta-folha__text">
          Diferentes instituições e estudos apontam que o acesso à informação, políticas públicas
          contínuas e a participação social são fatores determinantes para transformar esse cenário.
        </p>
      </div>

      <div className="proposta-folha__box">
        <strong>Proposta:</strong> a partir da leitura dos textos motivadores e com base nos
        conhecimentos construídos ao longo de sua formação, redija texto dissertativo-argumentativo
        em modalidade escrita formal da língua portuguesa sobre o tema{' '}
        <strong>“{proposta.titulo}”</strong>.
      </div>

      <p className="proposta-folha__note">
        Prévia ilustrativa. Quando o acervo oficial com imagem estiver sincronizado, a folha
        digitalizada aparecerá aqui.
      </p>
    </div>
  )
}

/* ------------------- Folha com zoom: pinça, pan e double-tap ------------------- */

const MIN_SCALE = 1
const MAX_SCALE = 4
const DOUBLE_TAP_SCALE = 2
const DOUBLE_TAP_MS = 300
const DOUBLE_TAP_DIST = 24
const LIGHTBOX_SAIDA_MS = 220

type ZoomTransform = { scale: number; x: number; y: number }

function clamp(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor))
}

function distanciaToques(
  a: { clientX: number; clientY: number },
  b: { clientX: number; clientY: number },
): number {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}

/**
 * Folha da proposta com zoom: double-tap alterna 1× ↔ 2× com transição por
 * `transform` (`--motion-short`); pinça e arrasto seguem o dedo 1:1 (transição
 * desligada durante o gesto). Usada no lightbox e no modal "Ver proposta".
 */
export function FolhaZoomavel({
  proposta,
  variante,
  bloqueado = false,
}: {
  proposta: PropostaRedacao
  variante: 'lightbox' | 'modal'
  bloqueado?: boolean
}) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const [transform, setTransform] = useState<ZoomTransform>({ scale: 1, x: 0, y: 0 })
  const transformRef = useRef<ZoomTransform>({ scale: 1, x: 0, y: 0 })
  const [gestoAtivo, setGestoAtivo] = useState(false)

  function atualizarTransform(proximo: ZoomTransform) {
    transformRef.current = proximo
    setTransform(proximo)
  }

  const pinchRef = useRef<{
    distanciaInicial: number
    escalaInicial: number
    centroX: number
    centroY: number
    xInicial: number
    yInicial: number
  } | null>(null)

  const panRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    xInicial: number
    yInicial: number
  } | null>(null)

  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null)

  function limitarOffset(scale: number, x: number, y: number): { x: number; y: number } {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas || scale <= 1) return { x: 0, y: 0 }

    const scaledW = canvas.offsetWidth * scale
    const scaledH = canvas.offsetHeight * scale
    const maxX = Math.max(0, (scaledW - stage.clientWidth) / 2 + 24)
    const maxY = Math.max(0, (scaledH - stage.clientHeight) / 2 + 24)

    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    }
  }

  function aplicarZoom(novaEscala: number, focoX?: number, focoY?: number) {
    const atual = transformRef.current
    const scale = clamp(novaEscala, MIN_SCALE, MAX_SCALE)
    if (scale <= 1) {
      atualizarTransform({ scale: 1, x: 0, y: 0 })
      return
    }
    const stage = stageRef.current
    if (stage && focoX !== undefined && focoY !== undefined) {
      const rect = stage.getBoundingClientRect()
      const cx = focoX - (rect.left + rect.width / 2)
      const cy = focoY - (rect.top + rect.height / 2)
      const ratio = scale / atual.scale
      const proxX = cx - (cx - atual.x) * ratio
      const proxY = cy - (cy - atual.y) * ratio
      const clamped = limitarOffset(scale, proxX, proxY)
      atualizarTransform({ scale, x: clamped.x, y: clamped.y })
      return
    }
    const clamped = limitarOffset(scale, atual.x, atual.y)
    atualizarTransform({ scale, x: clamped.x, y: clamped.y })
  }

  function registrarToqueDuplo(x: number, y: number) {
    const agora = Date.now()
    const anterior = lastTapRef.current
    if (
      anterior &&
      agora - anterior.time < DOUBLE_TAP_MS &&
      Math.hypot(x - anterior.x, y - anterior.y) < DOUBLE_TAP_DIST
    ) {
      lastTapRef.current = null
      setGestoAtivo(false)
      if (transformRef.current.scale > 1.05) {
        atualizarTransform({ scale: 1, x: 0, y: 0 })
      } else {
        aplicarZoom(DOUBLE_TAP_SCALE, x, y)
      }
      return true
    }
    lastTapRef.current = { time: agora, x, y }
    return false
  }

  function handleTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (bloqueado) return
    if (event.touches.length === 2) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      pinchRef.current = {
        distanciaInicial: Math.max(1, distanciaToques(t1, t2)),
        escalaInicial: transformRef.current.scale,
        centroX: (t1.clientX + t2.clientX) / 2,
        centroY: (t1.clientY + t2.clientY) / 2,
        xInicial: transformRef.current.x,
        yInicial: transformRef.current.y,
      }
      lastTapRef.current = null
      panRef.current = null
      setGestoAtivo(true)
    }
  }

  function handleTouchMove(event: ReactTouchEvent<HTMLDivElement>) {
    if (bloqueado) return
    if (event.touches.length === 2 && pinchRef.current) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      const dist = distanciaToques(t1, t2)
      const pinch = pinchRef.current
      const scale = clamp(pinch.escalaInicial * (dist / pinch.distanciaInicial), MIN_SCALE, MAX_SCALE)
      if (scale <= 1) {
        atualizarTransform({ scale: 1, x: 0, y: 0 })
        return
      }
      const centroAtualX = (t1.clientX + t2.clientX) / 2
      const centroAtualY = (t1.clientY + t2.clientY) / 2
      const dx = centroAtualX - pinch.centroX
      const dy = centroAtualY - pinch.centroY
      const clamped = limitarOffset(scale, pinch.xInicial + dx, pinch.yInicial + dy)
      atualizarTransform({ scale, x: clamped.x, y: clamped.y })
    }
  }

  function handleTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length < 2) {
      pinchRef.current = null
      if (!panRef.current) setGestoAtivo(false)
    }
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (bloqueado || pinchRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    if (registrarToqueDuplo(event.clientX, event.clientY)) return

    if (transformRef.current.scale > 1) {
      setGestoAtivo(true)
      panRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        xInicial: transformRef.current.x,
        yInicial: transformRef.current.y,
      }
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const pan = panRef.current
    if (!pan || pan.pointerId !== event.pointerId || pinchRef.current) return
    const dx = event.clientX - pan.startX
    const dy = event.clientY - pan.startY
    const scale = transformRef.current.scale
    const clamped = limitarOffset(scale, pan.xInicial + dx, pan.yInicial + dy)
    atualizarTransform({ scale, x: clamped.x, y: clamped.y })
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (panRef.current && panRef.current.pointerId === event.pointerId) {
      panRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      if (!pinchRef.current) setGestoAtivo(false)
    }
  }

  const ampliado = transform.scale > 1

  return (
    <div
      ref={stageRef}
      className={`folha-zoom folha-zoom--${variante}`}
      style={{ touchAction: ampliado || gestoAtivo ? 'none' : 'pan-y' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        ref={canvasRef}
        className="folha-zoom__canvas"
        data-gesto={gestoAtivo ? 'true' : 'false'}
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
        }}
      >
        {proposta.imagem_webp ? (
          <img
            src={proposta.imagem_webp}
            alt={`Folha da proposta: ${proposta.titulo}`}
            className="previa-proposta__img"
            draggable={false}
          />
        ) : (
          <FolhaProposta proposta={proposta} />
        )}
      </div>
    </div>
  )
}

/* --------------------- Lightbox (fundo desfocado, sem FLIP) --------------------- */

export function PropostaLightbox({
  proposta,
  onFechar,
  onIniciarFechamento,
  closeSignal,
}: {
  proposta: PropostaRedacao
  onFechar: () => void
  onIniciarFechamento?: () => void
  closeSignal?: number
}) {
  const painelRef = useRef<HTMLDivElement | null>(null)
  const timerSaidaRef = useRef<number | null>(null)
  const fechandoRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const onFecharRef = useRef(onFechar)
  const onIniciarFechamentoRef = useRef(onIniciarFechamento)

  const [saindo, setSaindo] = useState(false)

  useEffect(() => {
    onFecharRef.current = onFechar
    onIniciarFechamentoRef.current = onIniciarFechamento
  }, [onFechar, onIniciarFechamento])

  useEffect(
    () => () => {
      if (timerSaidaRef.current !== null) window.clearTimeout(timerSaidaRef.current)
    },
    [],
  )

  // A folha já nasce no tamanho/posição finais: só o fundo desfocado e o fade
  // de opacidade animam. Sem FLIP de translate/scale (decisão do dono).
  const solicitarFechar = useCallback(() => {
    if (fechandoRef.current) return
    fechandoRef.current = true
    onIniciarFechamentoRef.current?.()
    if (prefersReducedMotion()) {
      onFecharRef.current()
      return
    }
    if (painelRef.current) painelRef.current.style.pointerEvents = 'none'
    setSaindo(true)
    timerSaidaRef.current = window.setTimeout(() => {
      timerSaidaRef.current = null
      onFecharRef.current()
    }, LIGHTBOX_SAIDA_MS)
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        solicitarFechar()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [solicitarFechar])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    solicitarFechar()
  }, [closeSignal, solicitarFechar])

  const estado = saindo ? 'closed' : 'open'

  return (
    <div
      className="proposta-lightbox"
      data-state={estado}
      role="dialog"
      aria-modal="true"
      aria-label={`Folha ampliada: ${proposta.titulo}`}
      onClick={(event) => {
        if (event.target === event.currentTarget || event.target === painelRef.current) {
          solicitarFechar()
        }
      }}
    >
      <div ref={painelRef} className="proposta-lightbox__painel" data-state={estado}>
        <button
          type="button"
          className="proposta-lightbox__close"
          aria-label="Fechar ampliação"
          onClick={solicitarFechar}
        >
          <CloseIcon className="proposta-lightbox__close-icon" />
        </button>

        <div className="proposta-lightbox__flip">
          <FolhaZoomavel proposta={proposta} variante="lightbox" bloqueado={saindo} />
        </div>
      </div>
    </div>
  )
}
