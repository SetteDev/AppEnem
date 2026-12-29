import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getUltimaTentativaAcerto,
  LIMITE_QUESTOES_ESTUDO,
  LIMITE_SESSOES_ABERTAS,
  repositorio,
  USUARIO_DESENVOLVIMENTO,
} from '../data'
import type {
  FiltroQuestoes,
  IdiomaEstrangeiro,
  MarcacaoErro,
  Questao,
  RespostaRascunho,
  Revisao,
  Sessao,
  SessaoExcluida,
  SessaoFiltros,
  Topico,
  TopicoId,
} from '../data'
import type { NavigationTarget, RouteId } from '../nav/routes'
import type { BackHandler } from '../nav/useNavigation'
import { Button } from './Button'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { Contador } from './Contador'
import { Toast } from './Toast'
import { Toggle } from './Toggle'
import { ColaDeBolsoSheet, type ColaDeBolsoHandle } from './ColaDeBolsoSheet'
import {
  disableOverlayInteraction,
  GESTURE_EDGE_PX,
  prefersReducedMotion,
  releasePointerCaptureSafe,
  useSheetDrag,
} from './sheetDrag'
import { ConclusaoSessao } from './ConclusaoSessao'
import { EstudoHub, type HubResumo } from './EstudoHub'
import { disciplinasDaSessao } from './estudoHubFormat'
import { MapaSessao } from './MapaSessao'
import { MARCACOES } from './marcacoes'
import {
  ArrowBackIcon,
  BookIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronIcon,
  GridIcon,
  MoreHorizontalIcon,
} from './icons'
import './Estudo.css'

type Props = {
  onNavigate: (id: RouteId, target?: NavigationTarget) => void
  alvoSessaoId?: string | null
  alvoNovaSessao?: {
    subareas: string[]
    origem?: 'inicio' | 'inicio_progresso'
  } | null
  onAlvoConsumido?: () => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type Respostas = Record<string, RespostaRascunho>
type ModoSelecao = 'aleatorio' | 'ordem_padrao'
type VistaEstudo = 'hub' | 'nova' | 'sessao' | 'conclusao'
type ModoRevisao = 'revisar' | 'classificar'

type FiltrosUI = {
  anos: number[]
  subareas: string[]
  topicos: TopicoId[]
  idioma: IdiomaEstrangeiro
  modo: ModoSelecao
}

const FILTROS_INICIAIS: FiltrosUI = {
  anos: [],
  subareas: [],
  topicos: [],
  idioma: 'en',
  modo: 'aleatorio',
}

const ORDEM_SUBAREAS = [
  'Língua Portuguesa',
  'Literatura',
  'Língua Estrangeira',
  'História',
  'Geografia',
  'Filosofia',
  'Sociologia',
  'Física',
  'Química',
  'Biologia',
  'Matemática',
]

const EDICOES_RECENTES = 5
const CHAVE_COLA_DE_BOLSO = 'clareira.estudo.cola-de-bolso'
const FECHAR_FOLHA_MS = 220
const ARRASTO_FECHAR_PX = 90
const DURACAO_TOAST_ABANDONO_MS = 5000

/**
 * Elegibilidade do Estudo (docs/vinganca-de-erros.md): acerto sem chute em
 * Estudo, Prova Inteira ou revisão sai das novas sessões; acerto com chutei
 * mantém elegível. Revisão `fora_da_fila` sem tentativa conta como dominada.
 */
function calcularDominadas(acervo: Questao[], revisoes: Revisao[]): Set<string> {
  const porQuestao = new Map(revisoes.map((revisao) => [revisao.questao_id, revisao]))
  const dominadas = new Set<string>()
  for (const questao of acervo) {
    const revisao = porQuestao.get(questao.id)
    const ultimoAcerto = getUltimaTentativaAcerto(questao.id)
    if (revisao) {
      if (revisao.status !== 'fora_da_fila') continue
      if (ultimoAcerto === null || !ultimoAcerto.chutei) dominadas.add(questao.id)
    } else if (ultimoAcerto !== null && !ultimoAcerto.chutei) {
      dominadas.add(questao.id)
    }
  }
  return dominadas
}

function lerColaDeBolso(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_COLA_DE_BOLSO) === '1'
  } catch {
    return false
  }
}

function salvarColaDeBolso(ativa: boolean) {
  try {
    window.localStorage.setItem(CHAVE_COLA_DE_BOLSO, ativa ? '1' : '0')
  } catch {
    // Preferência local é opcional: sem armazenamento o toggle segue só na memória.
  }
}

function lerGrupoBraces(texto: string, inicio: number): { conteudo: string; fim: number } | null {
  if (texto[inicio] !== '{') return null
  let profundidade = 0
  for (let i = inicio; i < texto.length; i++) {
    if (texto[i] === '{') profundidade++
    else if (texto[i] === '}') {
      profundidade--
      if (profundidade === 0) {
        return { conteudo: texto.slice(inicio + 1, i), fim: i + 1 }
      }
    }
  }
  return null
}

function renderizarInline(texto: string, prefixo = 'm'): React.ReactNode[] {
  const nos: React.ReactNode[] = []
  let buffer = ''
  let i = 0
  let key = 0

  const descarregarTexto = () => {
    if (!buffer) return
    nos.push(<Fragment key={`${prefixo}-t-${key++}`}>{buffer}</Fragment>)
    buffer = ''
  }

  while (i < texto.length) {
    if (texto.startsWith('\\frac', i)) {
      const num = lerGrupoBraces(texto, i + 5)
      const den = num ? lerGrupoBraces(texto, num.fim) : null
      if (num && den) {
        descarregarTexto()
        nos.push(
          <span key={`${prefixo}-f-${key++}`} className="study__math-wrap">
            <span className="study__frac" aria-label={`${num.conteudo} sobre ${den.conteudo}`}>
              <span className="study__frac-num">{renderizarInline(num.conteudo, `${prefixo}-n-${key}`)}</span>
              <span className="study__frac-den">{renderizarInline(den.conteudo, `${prefixo}-d-${key}`)}</span>
            </span>
          </span>,
        )
        i = den.fim
        continue
      }
    }

    if (texto.startsWith('\\cdot', i)) {
      buffer += '·'
      i += 5
      continue
    }

    if (texto.startsWith('\\times', i)) {
      buffer += '×'
      i += 6
      continue
    }

    if ((texto[i] === '^' || texto[i] === '_') && i + 1 < texto.length) {
      const ehSup = texto[i] === '^'
      const grupo = lerGrupoBraces(texto, i + 1)
      const conteudo = grupo ? grupo.conteudo : texto[i + 1]
      const proximo = grupo ? grupo.fim : i + 2
      descarregarTexto()
      nos.push(
        ehSup ? (
          <sup key={`${prefixo}-sup-${key++}`} className="study__sup">
            {renderizarInline(conteudo, `${prefixo}-supc-${key}`)}
          </sup>
        ) : (
          <sub key={`${prefixo}-sub-${key++}`} className="study__sub">
            {renderizarInline(conteudo, `${prefixo}-subc-${key}`)}
          </sub>
        ),
      )
      i = proximo
      continue
    }

    if (texto[i] === '\n') {
      descarregarTexto()
      nos.push(<br key={`${prefixo}-br-${key++}`} />)
      i++
      continue
    }

    buffer += texto[i]
    i++
  }

  descarregarTexto()
  return nos
}

export function TextoInline({
  texto,
  prefixo = 'm',
}: {
  texto: string
  prefixo?: string
}) {
  return <>{renderizarInline(texto, prefixo)}</>
}

export function EnunciadoFormatado({ texto, comando = false }: { texto: string; comando?: boolean }) {
  const paragrafos = texto.split(/\n{2,}/)
  return (
    <div className="study__statement">
      {paragrafos.map((paragrafo, idx) => (
        <p
          key={idx}
          className={`study__statement-p${
            comando && paragrafos.length > 1 && idx === paragrafos.length - 1
              ? ' study__statement-command'
              : ''
          }`}
        >
          {renderizarInline(paragrafo, `p-${idx}`)}
        </p>
      ))}
    </div>
  )
}

function formatarTempo(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const horas = Math.floor(total / 3600)
  const minutos = Math.floor((total % 3600) / 60)
  const segundos = total % 60
  return [horas, minutos, segundos].map((valor) => String(valor).padStart(2, '0')).join(':')
}

/**
 * docs/dados-e-acervo.md: anuladas e questões sem classificação confirmada ficam
 * fora das sessões de estudo. A Prova Inteira é a exceção (etapa 2.3d).
 */
function paraFiltroQuestoes(filtros: FiltrosUI): FiltroQuestoes {
  return {
    ...(filtros.topicos.length > 0 ? { topicos: filtros.topicos } : {}),
    idioma_texto: filtros.idioma,
    status: 'normal',
    classificacao_confirmada: true,
  }
}

function filtrarPorAnos(lista: Questao[], anos: number[]): Questao[] {
  if (anos.length === 0) return lista
  const selecionados = new Set(anos)
  return lista.filter((q) => selecionados.has(q.ano))
}

function filtrarPorSubareas(lista: Questao[], subareas: string[]): Questao[] {
  if (subareas.length === 0) return lista
  const selecionadas = new Set(subareas)
  return lista.filter((q) => selecionadas.has(q.subarea))
}

function alternarValor<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((item) => item !== valor) : [...lista, valor]
}

function embaralhar<T>(lista: T[]): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const trocado = copia[i]
    copia[i] = copia[j]
    copia[j] = trocado
  }
  return copia
}

export function PauseCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
        <circle cx="12" cy="12" r="8.6" />
        <path d="M9.7 9.2v5.6M14.3 9.2v5.6" />
      </g>
    </svg>
  )
}

export function StopCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
        <circle cx="12" cy="12" r="8.6" />
        <rect x="9.3" y="9.3" width="5.4" height="5.4" rx="1.2" />
      </g>
    </svg>
  )
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        <rect x="5.4" y="10.2" width="13.2" height="9.4" rx="2" />
        <path d="M8.4 10.2V7.9a3.6 3.6 0 0 1 7.2 0v2.3" />
      </g>
    </svg>
  )
}

function ArrowForwardIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.6 12h14.2" />
        <path d="m13.4 6.4 5.8 5.6-5.8 5.6" />
      </g>
    </svg>
  )
}

type EsqueletoProps = {
  linhas: number
}

function EsqueletoLinhas({ linhas }: EsqueletoProps) {
  return (
    <div className="study__skeleton-stack" aria-hidden="true">
      {Array.from({ length: linhas }, (_, i) => (
        <div
          key={i}
          className={`study__skeleton${i === 0 ? ' study__skeleton--title' : ''}`}
        />
      ))}
    </div>
  )
}

function deFiltrosSessao(filtros: SessaoFiltros, padrao: IdiomaEstrangeiro): FiltrosUI {
  const anos =
    filtros.anos && filtros.anos.length > 0
      ? [...filtros.anos]
      : filtros.ano !== undefined && filtros.ano !== null
        ? [filtros.ano]
        : []
  return {
    anos,
    subareas: filtros.disciplinas ?? [],
    topicos: filtros.topicos ?? [],
    idioma: filtros.idioma_texto ?? padrao,
    modo: filtros.modo_selecao === 'ordem_padrao' ? 'ordem_padrao' : 'aleatorio',
  }
}

function paraFiltrosJson(filtros: FiltrosUI): SessaoFiltros {
  return {
    tipo: 'estudo',
    ...(filtros.anos.length > 0 ? { anos: [...filtros.anos] } : {}),
    ...(filtros.anos.length === 1 ? { ano: filtros.anos[0] } : {}),
    ...(filtros.subareas.length > 0 ? { disciplinas: filtros.subareas } : {}),
    ...(filtros.topicos.length > 0 ? { topicos: filtros.topicos } : {}),
    idioma_texto: filtros.idioma,
    modo_selecao: filtros.modo,
  }
}

async function montarResumosHub(
  acervo: Questao[],
  marcas: Record<string, MarcacaoErro[]>,
): Promise<HubResumo> {
  const acervoMap = new Map(acervo.map((questao) => [questao.id, questao]))
  const [abertasRaw, concluidasRaw] = await Promise.all([
    repositorio.getSessoesAbertas(USUARIO_DESENVOLVIMENTO),
    repositorio.getSessoesConcluidas(USUARIO_DESENVOLVIMENTO),
  ])

  const abertas = await Promise.all(
    abertasRaw
      .filter((item) => item.tipo === 'estudo' && item.status === 'aberta')
      .map(async (sessao) => {
        const rascunho = await repositorio.getRascunhoSessao(sessao.id)
        return {
          sessao,
          respondidas: Object.keys(rascunho?.respostas_json ?? {}).length,
          total: sessao.ordem_questoes.length,
        }
      }),
  )
  abertas.sort(
    (a, b) => Date.parse(b.sessao.atualizado_em) - Date.parse(a.sessao.atualizado_em),
  )

  const concluidas = await Promise.all(
    concluidasRaw.map(async (sessao) => {
      const tentativas = await repositorio.getTentativasDaSessao(sessao.id)
      const acertos = tentativas.filter((tentativa) => tentativa.acertou).length
      const pendentes = tentativas.filter(
        (tentativa) =>
          !tentativa.acertou && (marcas[tentativa.questao_id]?.length ?? 0) === 0,
      ).length
      return {
        sessao,
        total: sessao.ordem_questoes.length,
        acertos,
        pendentes,
        disciplinas: disciplinasDaSessao(sessao, acervoMap),
      }
    }),
  )
  concluidas.sort(
    (a, b) =>
      Date.parse(b.sessao.fim ?? b.sessao.inicio) -
      Date.parse(a.sessao.fim ?? a.sessao.inicio),
  )

  return { abertas, concluidas }
}

type TopicosSheetProps = {
  abas: string[]
  topicosPorSubarea: Map<string, Topico[]>
  selecionados: TopicoId[]
  onAplicar: (topicos: TopicoId[]) => void
  onFechar: () => void
  onInicioFechamento?: () => void
  closeSignal?: number
}

function TopicosSheet({
  abas,
  topicosPorSubarea,
  selecionados,
  onAplicar,
  onFechar,
  onInicioFechamento,
  closeSignal,
}: TopicosSheetProps) {
  const [rascunho, setRascunho] = useState<TopicoId[]>(() => [...selecionados])
  const [abaAtiva, setAbaAtiva] = useState(() => abas[0] ?? '')
  const [maisDireita, setMaisDireita] = useState(false)
  const [montado, setMontado] = useState(false)
  const [fechando, setFechando] = useState(false)
  const abasRef = useRef<HTMLDivElement | null>(null)
  const backdropRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const fechandoRef = useRef(false)
  const fecharTimerRef = useRef<number | null>(null)
  const signalRef = useRef(closeSignal ?? 0)
  const overflowAnteriorRef = useRef<string | null>(null)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true))
    return () => {
      cancelAnimationFrame(id)
      if (fecharTimerRef.current !== null) window.clearTimeout(fecharTimerRef.current)
    }
  }, [])

  const restaurarScrollBody = useCallback(() => {
    if (overflowAnteriorRef.current !== null) {
      document.body.style.overflow = overflowAnteriorRef.current
      overflowAnteriorRef.current = null
    }
  }, [])

  const fechar = useCallback(
    (depois?: () => void) => {
      if (fechandoRef.current) return
      fechandoRef.current = true
      disableOverlayInteraction(backdropRef.current, panelRef.current)
      restaurarScrollBody()
      onInicioFechamento?.()
      if (prefersReducedMotion()) {
        onFechar()
        depois?.()
        return
      }
      setFechando(true)
      fecharTimerRef.current = window.setTimeout(() => {
        onFechar()
        depois?.()
      }, FECHAR_FOLHA_MS)
    },
    [onFechar, onInicioFechamento, restaurarScrollBody],
  )

  const { shouldCloseOnBackdropClick } = useSheetDrag({
    backdropRef,
    panelRef,
    isClosing: () => fechandoRef.current,
    shouldDismiss: (offset) => offset >= ARRASTO_FECHAR_PX,
    onDismiss: fechar,
    backdropAlpha: 0.28,
  })

  useEffect(() => {
    const aoTeclar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') fechar()
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [fechar])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    fechar()
  }, [closeSignal, fechar])

  useEffect(() => {
    overflowAnteriorRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      restaurarScrollBody()
    }
  }, [restaurarScrollBody])

  const atualizarFade = useCallback(() => {
    const el = abasRef.current
    if (!el) return
    setMaisDireita(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    const el = abasRef.current
    if (!el) return
    atualizarFade()
    el.addEventListener('scroll', atualizarFade, { passive: true })
    let observador: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observador = new ResizeObserver(atualizarFade)
      observador.observe(el)
    }
    return () => {
      el.removeEventListener('scroll', atualizarFade)
      observador?.disconnect()
    }
  }, [abas, atualizarFade])

  const estado = montado && !fechando ? 'open' : 'closed'

  const topicosDaAba = topicosPorSubarea.get(abaAtiva) ?? []

  function contarNaAba(subarea: string): number {
    const topicos = topicosPorSubarea.get(subarea) ?? []
    const ids = new Set(topicos.map((topico) => topico.id))
    return rascunho.reduce((total, id) => (ids.has(id) ? total + 1 : total), 0)
  }

  function alternarNoRascunho(id: TopicoId) {
    if (fechandoRef.current) return
    setRascunho((atual) =>
      atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id],
    )
  }

  return (
    <div
      ref={backdropRef}
      className="topics-sheet-backdrop"
      data-state={estado}
      onClick={(event) => {
        if (!shouldCloseOnBackdropClick(event)) return
        event.preventDefault()
        event.stopPropagation()
        fechar()
      }}
    >
      <div
        ref={panelRef}
        className="topics-sheet"
        data-state={estado}
        role="dialog"
        aria-modal="true"
        aria-labelledby="topics-sheet-title"
      >
        <div className="topics-sheet__handle" aria-hidden="true" />
        <header className="topics-sheet__header">
          <h2 className="topics-sheet__title" id="topics-sheet-title">
            Tópicos
          </h2>
          <button
            type="button"
            className="topics-sheet__clear"
            disabled={fechando}
            onClick={() => setRascunho([])}
          >
            Limpar
          </button>
        </header>

        <div
          className={`topics-sheet__tabs-wrap${maisDireita ? ' topics-sheet__tabs-wrap--fade' : ''}`}
        >
          <div
            className="topics-sheet__tabs"
            role="tablist"
            aria-label="Disciplinas"
            ref={abasRef}
          >
            {abas.map((subarea) => {
              const ativa = subarea === abaAtiva
              const contagem = contarNaAba(subarea)
              return (
                <button
                  key={subarea}
                  type="button"
                  role="tab"
                  className="topics-sheet__tab"
                  aria-selected={ativa}
                  onClick={() => setAbaAtiva(subarea)}
                >
                  <span className="topics-sheet__tab-chip">
                    {subarea}
                    {contagem > 0 ? ` · ${contagem}` : ''}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="topics-sheet__list" role="tabpanel" aria-label={abaAtiva}>
          {topicosDaAba.length === 0 ? (
            <p className="topics-sheet__empty">Nenhum tópico disponível para esta disciplina.</p>
          ) : (
            <ul className="topics-sheet__list-items">
              {topicosDaAba.map((topico) => {
                const marcado = rascunho.includes(topico.id)
                return (
                  <li key={topico.id}>
                    <button
                      type="button"
                      className={`topics-sheet__item${marcado ? ' topics-sheet__item--on' : ''}`}
                      aria-pressed={marcado}
                      onClick={() => alternarNoRascunho(topico.id)}
                    >
                      <span className="topics-sheet__item-label">{topico.nome}</span>
                      <span
                        className={`topics-sheet__checkbox${
                          marcado ? ' topics-sheet__checkbox--on' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" className="topics-sheet__check-svg" fill="none">
                          <path
                            d="m5.5 12.5 4.2 4.2 8.8-9.2"
                            pathLength={1}
                            className="topics-sheet__check-path"
                          />
                        </svg>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <footer className="topics-sheet__footer">
          <Button
            className="topics-sheet__apply"
            onClick={() => fechar(() => onAplicar(rascunho))}
          >
            Aplicar tópicos ({rascunho.length})
          </Button>
        </footer>
      </div>
    </div>
  )
}

/** ✓/✕ desenhado por stroke-dashoffset one-shot (veredito sequencial, opção C). */
function VereditoIcone({ acertou }: { acertou: boolean }) {
  const [desenhado, setDesenhado] = useState(() => prefersReducedMotion())
  useEffect(() => {
    if (desenhado) return
    const id = requestAnimationFrame(() => setDesenhado(true))
    return () => cancelAnimationFrame(id)
  }, [desenhado])
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`study__verdict study__verdict--${acertou ? 'ok' : 'wrong'}${
        desenhado ? ' study__verdict--in' : ''
      }`}
    >
      {acertou ? (
        <path pathLength={1} d="m5.5 12.5 4.2 4.2 8.8-9.2" />
      ) : (
        <g>
          <path pathLength={1} d="m6.5 6.5 11 11" />
          <path pathLength={1} d="m17.5 6.5-11 11" />
        </g>
      )}
    </svg>
  )
}

type PausaOverlayProps = {
  indice: number
  total: number
  tempo: string
  titulo?: string
  rotuloSlider?: string
  progressoTempo?: number
  onRetomar: () => void
}

export function PausaOverlay({
  indice,
  total,
  tempo,
  titulo = 'Sessão pausada',
  rotuloSlider = 'Deslize para retomar a sessão',
  progressoTempo,
  onRetomar,
}: PausaOverlayProps) {
  const [arrasto, setArrasto] = useState(0)
  const [arrastando, setArrastando] = useState(false)
  const [limite, setLimite] = useState(0)
  const arrastoRef = useRef(0)
  const inicioRef = useRef(0)
  const maxRef = useRef(0)
  const ponteiroRef = useRef<number | null>(null)
  const [montado, setMontado] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const saindoRef = useRef(false)
  const saidaTimerRef = useRef<number | null>(null)
  const onRetomarRef = useRef(onRetomar)

  useEffect(() => {
    onRetomarRef.current = onRetomar
  }, [onRetomar])

  useEffect(() => {
    const id = requestAnimationFrame(() => setMontado(true))
    return () => {
      cancelAnimationFrame(id)
      if (saidaTimerRef.current !== null) window.clearTimeout(saidaTimerRef.current)
    }
  }, [])

  const retomarComSaida = useCallback(() => {
    if (saindoRef.current) return
    saindoRef.current = true
    if (prefersReducedMotion()) {
      onRetomarRef.current()
      return
    }
    setSaindo(true)
    saidaTimerRef.current = window.setTimeout(() => onRetomarRef.current(), 220)
  }, [])

  const aoApontarBaixo = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const caixa = event.currentTarget.getBoundingClientRect()
    maxRef.current = Math.max(0, caixa.width - 56)
    inicioRef.current = event.clientX
    setLimite(maxRef.current)
    ponteiroRef.current = event.pointerId
    arrastoRef.current = 0
    setArrasto(0)
    setArrastando(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const aoApontarMover = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastando || ponteiroRef.current !== event.pointerId) return
    const deslocamento = Math.max(
      0,
      Math.min(event.clientX - inicioRef.current, maxRef.current),
    )
    arrastoRef.current = deslocamento
    setArrasto(deslocamento)
  }

  const aoApontarCima = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastando || ponteiroRef.current !== event.pointerId) return
    releasePointerCaptureSafe(event.currentTarget, ponteiroRef.current)
    ponteiroRef.current = null
    setArrastando(false)
    if (maxRef.current > 0 && arrastoRef.current >= maxRef.current * 0.82) {
      retomarComSaida()
      return
    }
    arrastoRef.current = 0
    setArrasto(0)
  }

  const cancelarArrasto = (event: React.PointerEvent<HTMLDivElement>) => {
    releasePointerCaptureSafe(event.currentTarget, ponteiroRef.current)
    ponteiroRef.current = null
    setArrastando(false)
    arrastoRef.current = 0
    setArrasto(0)
  }

  const progresso = total > 0 ? Math.min(100, ((indice + 1) / total) * 100) : 0

  return (
    <div
      className="pause-overlay"
      data-state={montado && !saindo ? 'open' : 'closed'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div
        className="pause-modal"
        data-state={montado && !saindo ? 'open' : 'closed'}
      >
        <header className="pause-head">
          <span className="pause-lock" aria-hidden="true">
            <LockIcon className="pause-lock-icon" />
          </span>
          <h2 className="pause-title" id="pause-title">
            {titulo}
          </h2>
        </header>

        <div className="pause-progress">
          {progressoTempo !== undefined ? (
            <>
              <div className="pause-progress-item">
                <div className="pause-row">
                  <span className="pause-label">Tempo decorrido</span>
                  <strong className="pause-value">{tempo}</strong>
                </div>
                <div
                  className="pause-bar"
                  role="progressbar"
                  aria-label="Tempo decorrido"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progressoTempo)}
                >
                  <span
                    className="pause-bar-fill"
                    style={{
                      transform: `scaleX(${montado ? Math.max(0, Math.min(100, progressoTempo)) / 100 : 0})`,
                    }}
                  />
                </div>
              </div>
              <div className="pause-progress-item">
                <div className="pause-row">
                  <span className="pause-label">Questão atual</span>
                  <strong className="pause-value">
                    {indice + 1} de {total}
                  </strong>
                </div>
                <div
                  className="pause-bar"
                  role="progressbar"
                  aria-label="Progresso da prova"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={indice + 1}
                >
                  <span
                    className="pause-bar-fill"
                    style={{ transform: `scaleX(${montado ? progresso / 100 : 0})` }}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="pause-row">
                <span className="pause-label">Tempo decorrido</span>
                <strong className="pause-value">{tempo}</strong>
              </div>
              <div className="pause-row">
                <span className="pause-label">Questão atual</span>
                <strong className="pause-value">
                  {indice + 1} de {total}
                </strong>
              </div>
              <div
                className="pause-bar"
                role="progressbar"
                aria-label="Progresso da sessão"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={indice + 1}
              >
                <span
                    className="pause-bar-fill"
                    style={{ transform: `scaleX(${montado ? progresso / 100 : 0})` }}
                  />
              </div>
            </>
          )}
        </div>

        <div
          className={`pause-slide${arrastando ? ' pause-slide--arrastando' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label={rotuloSlider}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(
            limite > 0 ? (arrasto / limite) * 100 : 0,
          )}
          onPointerDown={aoApontarBaixo}
          onPointerMove={aoApontarMover}
          onPointerUp={aoApontarCima}
          onPointerCancel={cancelarArrasto}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              retomarComSaida()
            }
          }}
        >
          <span className="pause-slide-fill-viewport" aria-hidden="true">
            <span
              className="pause-slide-fill"
              style={{
                transform: `translateX(calc(-100% + ${48 + arrasto}px))`,
              }}
            />
          </span>
          <span
            className="pause-slide-thumb"
            style={{ transform: `translateX(${arrasto}px)` }}
            aria-hidden="true"
          >
            <ArrowForwardIcon className="pause-slide-icon" />
          </span>
          <span
            className="pause-slide-label"
            style={{
              opacity:
                limite > 0 ? Math.max(0, 1 - (arrasto / limite) * 2) : 1,
            }}
          >
            {rotuloSlider}
          </span>
        </div>
      </div>
    </div>
  )
}

export function Estudo({
  onNavigate,
  alvoSessaoId,
  alvoNovaSessao,
  onAlvoConsumido,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(false)
  const [abrindoAlvo, setAbrindoAlvo] = useState(false)
  const [alvoTratado, setAlvoTratado] = useState<string | null>(null)
  const [recarregar, setRecarregar] = useState(0)

  const [vista, setVista] = useState<VistaEstudo>('hub')
  const [hubResumo, setHubResumo] = useState<HubResumo | null>(null)

  const [acervo, setAcervo] = useState<Questao[]>([])
  const [dominadas, setDominadas] = useState<Set<string>>(() => new Set())
  const [topicos, setTopicos] = useState<Topico[]>([])
  const [sessao, setSessao] = useState<Sessao | null>(null)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [marcas, setMarcas] = useState<Record<string, MarcacaoErro[]>>({})
  const [posicao, setPosicao] = useState(0)
  const [idiomaPadrao, setIdiomaPadrao] = useState<IdiomaEstrangeiro>('en')
  const [versao, setVersao] = useState<string | null>(null)

  const [filtros, setFiltros] = useState<FiltrosUI>(FILTROS_INICIAIS)
  const [busca, setBusca] = useState<Questao[] | null>(null)
  const [buscaPendente, setBuscaPendente] = useState(false)
  const [quantidade, setQuantidade] = useState(0)
  const [edicoesExpandidas, setEdicoesExpandidas] = useState(false)
  const [topicosAberto, setTopicosAberto] = useState(false)
  const [topicosKey, setTopicosKey] = useState(0)
  const [topicosFecharSignal, setTopicosFecharSignal] = useState(0)
  const topicosFechandoRef = useRef(false)
  const fecharTopicos = useCallback(() => {
    topicosFechandoRef.current = false
    setTopicosAberto(false)
  }, [])
  const marcarTopicosFechando = useCallback(() => {
    topicosFechandoRef.current = true
  }, [])
  const [colaDeBolso, setColaDeBolso] = useState<boolean>(() => lerColaDeBolso())

  const [direcaoQuestao, setDirecaoQuestao] = useState<'proxima' | 'anterior' | null>(null)
  const direcaoTimerRef = useRef<number | null>(null)
  const [menuAberto, setMenuAberto] = useState(false)
  const [menuRenderizado, setMenuRenderizado] = useState(false)
  const menuTimerRef = useRef<number | null>(null)
  const [confirmacaoFecharSignal, setConfirmacaoFecharSignal] = useState(0)
  const [pausada, setPausada] = useState(false)
  const [pausaIniciadaEm, setPausaIniciadaEm] = useState<number | null>(null)
  const [tempoPausadoMs, setTempoPausadoMs] = useState(0)
  const [mapaSessaoAberto, setMapaSessaoAberto] = useState(false)
  const [revisaoPosConclusao, setRevisaoPosConclusao] = useState(false)
  const [modoRevisao, setModoRevisao] = useState<ModoRevisao | null>(null)
  const [revisaoIds, setRevisaoIds] = useState<string[] | null>(null)
  const [posicaoRevisao, setPosicaoRevisao] = useState(0)
  const [colaAberta, setColaAberta] = useState(false)
  const [colaFechando, setColaFechando] = useState(false)
  const [colaKey, setColaKey] = useState(0)
  const colaFechandoRef = useRef(false)
  const fecharCola = useCallback(() => {
    colaFechandoRef.current = false
    setColaFechando(false)
    setColaAberta(false)
  }, [])
  const marcarColaFechando = useCallback(() => {
    colaFechandoRef.current = true
    setColaFechando(true)
  }, [])
  const [agora, setAgora] = useState(() => Date.now())
  const [confirmacao, setConfirmacao] = useState<'concluir' | 'abandonar' | null>(null)
  const [processando, setProcessando] = useState(false)
  const [erroGravacao, setErroGravacao] = useState<string | null>(null)
  const [toastAbandono, setToastAbandono] = useState<{
    id: number
    snapshot: SessaoExcluida
  } | null>(null)
  const fecharToastAbandono = useCallback(() => setToastAbandono(null), [])

  const scrollQuestaoRef = useRef<HTMLDivElement | null>(null)
  const motivoRef = useRef<HTMLDivElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const colaRef = useRef<ColaDeBolsoHandle | null>(null)
  const alvoEstudoRef = useRef<string | null>(null)
  const origemNovaSessaoRef = useRef<'inicio' | 'inicio_progresso' | null>(null)

  const atualizarHub = useCallback(async () => {
    try {
      const [resumo, revisoes] = await Promise.all([
        montarResumosHub(acervo, marcas),
        repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO),
      ])
      setHubResumo(resumo)
      setDominadas(calcularDominadas(acervo, revisoes))
    } catch {
      // Mantém o último resumo carregado; a carga completa mostra o erro.
    }
  }, [acervo, marcas])

  const esconderMenu = useCallback(() => {
    if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
    setMenuAberto(false)
    setMenuRenderizado(false)
  }, [])

  const fecharMenu = useCallback(() => {
    setMenuAberto(false)
    if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
    if (prefersReducedMotion()) {
      setMenuRenderizado(false)
      return
    }
    menuTimerRef.current = window.setTimeout(() => setMenuRenderizado(false), 120)
  }, [])

  const abrirMenu = useCallback(() => {
    if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
    setMenuRenderizado(true)
  }, [])

  useEffect(() => {
    if (!menuRenderizado) return
    const id = requestAnimationFrame(() => setMenuAberto(true))
    return () => cancelAnimationFrame(id)
  }, [menuRenderizado])

  useEffect(
    () => () => {
      if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
      if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
    },
    [],
  )

  const voltarDaNovaSessao = useCallback(() => {
    setTopicosAberto(false)
    const origem = origemNovaSessaoRef.current
    origemNovaSessaoRef.current = null
    if (origem === 'inicio_progresso') {
      onNavigate('inicio', { tipo: 'inicio_progresso' })
      return
    }
    if (origem === 'inicio') {
      onNavigate('inicio')
      return
    }
    setVista('hub')
  }, [onNavigate])

  const irParaHub = useCallback(() => {
    origemNovaSessaoRef.current = null
    setVista('hub')
    setSessao(null)
    setRespostas({})
    setPosicao(0)
    esconderMenu()
    setPausada(false)
    setPausaIniciadaEm(null)
    setTempoPausadoMs(0)
    setMapaSessaoAberto(false)
    setRevisaoPosConclusao(false)
    setModoRevisao(null)
    setRevisaoIds(null)
    setPosicaoRevisao(0)
    setColaAberta(false)
    colaFechandoRef.current = false
    setTopicosAberto(false)
    topicosFechandoRef.current = false
    setConfirmacao(null)
    setErroGravacao(null)
    void atualizarHub()
  }, [atualizarHub, esconderMenu])

  useEffect(() => {
    let ativo = true

    async function carregar() {
      setCarregando(true)
      setErroCarga(false)
      try {
        const [acervoCompleto, listaTopicos, preferencias, marcacoes, versaoAtual, revisoes] =
          await Promise.all([
            repositorio.getQuestoes(),
            repositorio.getTopicos(),
            repositorio.getPreferencias(USUARIO_DESENVOLVIMENTO),
            repositorio.getMarcacoesQuestao(USUARIO_DESENVOLVIMENTO),
            repositorio.getVersaoAcervoAtual(),
            repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO),
          ])
        const marcasMap = Object.fromEntries(
          marcacoes.map((item) => [item.questao_id, item.marcacoes]),
        )
        // Acerto com chute mantém a questão elegível (docs/vinganca-de-erros.md).
        const dominadas = calcularDominadas(acervoCompleto, revisoes)
        const resumo = await montarResumosHub(acervoCompleto, marcasMap)
        if (!ativo) return

        const padrao = preferencias?.idioma_padrao ?? 'en'
        setAcervo(acervoCompleto)
        setDominadas(dominadas)
        setTopicos(listaTopicos)
        setIdiomaPadrao(padrao)
        setVersao(versaoAtual)
        setMarcas(marcasMap)
        setHubResumo(resumo)
        setVista('hub')
        setSessao(null)
        setRespostas({})
        setFiltros({ ...FILTROS_INICIAIS, idioma: padrao })
        setPosicao(0)
        setQuantidade(0)
        setEdicoesExpandidas(false)
        setTopicosAberto(false)
        setBusca(null)
        setBuscaPendente(false)
        setConfirmacao(null)
        esconderMenu()
        setPausada(false)
        setPausaIniciadaEm(null)
        setTempoPausadoMs(0)
        setColaAberta(false)
        setMapaSessaoAberto(false)
        setRevisaoPosConclusao(false)
        setModoRevisao(null)
        setRevisaoIds(null)
        setPosicaoRevisao(0)
      } catch {
        if (ativo) setErroCarga(true)
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [recarregar, esconderMenu])

  const emSessao = vista === 'sessao' && sessao?.status === 'aberta'
  const concluida = vista === 'conclusao' && sessao?.status === 'concluida'
  const emNovaSessao = vista === 'nova'
  const montando = emNovaSessao && !carregando && !erroCarga

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [vista])

  useEffect(() => {
    if (!emSessao || pausada) return
    const id = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [emSessao, pausada, sessao?.id])

  useEffect(() => {
    onSessionModeChange?.(emSessao || concluida || emNovaSessao)
    return () => onSessionModeChange?.(false)
  }, [concluida, emSessao, emNovaSessao, onSessionModeChange])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    onRegisterBackHandler(() => {
      if (pausada) {
        return true
      }
      if (mapaSessaoAberto) {
        setMapaSessaoAberto(false)
        return true
      }
      if (colaAberta) {
        if (colaRef.current?.voltar()) return true
        setColaAberta(false)
        return true
      }
      if (topicosAberto) {
        setTopicosFecharSignal((valor) => valor + 1)
        return true
      }
      if (menuRenderizado) {
        fecharMenu()
        return true
      }
      if (confirmacao !== null) {
        setConfirmacaoFecharSignal((valor) => valor + 1)
        return true
      }
      if (vista === 'nova') {
        voltarDaNovaSessao()
        return true
      }
      if (concluida) {
        if (revisaoPosConclusao) {
          setRevisaoPosConclusao(false)
          setModoRevisao(null)
          setRevisaoIds(null)
          setPosicaoRevisao(0)
          return true
        }
        irParaHub()
        return true
      }
      if (emSessao) {
        irParaHub()
        return true
      }
      return false
    })
    return () => onRegisterBackHandler(null)
  }, [
    onRegisterBackHandler,
    pausada,
    mapaSessaoAberto,
    colaAberta,
    topicosAberto,
    menuRenderizado,
    confirmacao,
    vista,
    concluida,
    revisaoPosConclusao,
    emSessao,
    irParaHub,
    voltarDaNovaSessao,
    fecharMenu,
    onNavigate,
  ])

  useEffect(() => {
    if (!menuAberto) return
    const naBordaDoGesto = (x: number) =>
      x < GESTURE_EDGE_PX || window.innerWidth - x < GESTURE_EDGE_PX
    let inicioFora = false
    let inicioNaBorda = false
    const aoPressionar = (event: PointerEvent) => {
      inicioNaBorda = naBordaDoGesto(event.clientX)
      inicioFora = menuRef.current !== null && !menuRef.current.contains(event.target as Node)
    }
    // Fecha no pointerup: toque na borda do gesto de voltar não pode fechar o menu antes do back.
    const fecharAoClicarFora = (event: PointerEvent) => {
      if (inicioNaBorda || !inicioFora || naBordaDoGesto(event.clientX)) return
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        fecharMenu()
      }
    }
    document.addEventListener('pointerdown', aoPressionar)
    document.addEventListener('pointerup', fecharAoClicarFora)
    return () => {
      document.removeEventListener('pointerdown', aoPressionar)
      document.removeEventListener('pointerup', fecharAoClicarFora)
    }
  }, [menuAberto, fecharMenu])

  useEffect(() => {
    if (!montando) return
    let ativo = true
    repositorio
      .getQuestoes(paraFiltroQuestoes(filtros))
      .then((lista) => {
        if (!ativo) return
        setBusca(lista)
        setBuscaPendente(false)
      })
      .catch(() => {
        if (!ativo) return
        setBusca([])
        setBuscaPendente(false)
        setErroGravacao('Não foi possível buscar as questões. Ajuste os filtros.')
      })
    return () => {
      ativo = false
    }
  }, [montando, filtros])

  const mapaAcervo = useMemo(() => new Map(acervo.map((q) => [q.id, q])), [acervo])
  const subareasDisponiveis = useMemo(() => {
    const presentes = [...new Set(acervo.map((q) => q.subarea).filter(Boolean))]
    const ordem = new Map(ORDEM_SUBAREAS.map((nome, indice) => [nome, indice]))
    return presentes.sort((a, b) => {
      const indiceA = ordem.get(a) ?? ORDEM_SUBAREAS.length
      const indiceB = ordem.get(b) ?? ORDEM_SUBAREAS.length
      return indiceA - indiceB || a.localeCompare(b, 'pt-BR')
    })
  }, [acervo])
  const anosDisponiveis = useMemo(
    () => [...new Set(acervo.map((q) => q.ano))].sort((a, b) => b - a),
    [acervo],
  )
  const questoesBase = useMemo(
    () => (busca ?? []).filter((questao) => !dominadas.has(questao.id)),
    [busca, dominadas],
  )
  const temFiltroAtivo =
    filtros.anos.length > 0 || filtros.subareas.length > 0 || filtros.topicos.length > 0
  const questoesElegiveis = useMemo(
    () =>
      temFiltroAtivo
        ? filtrarPorSubareas(filtrarPorAnos(questoesBase, filtros.anos), filtros.subareas)
        : [],
    [temFiltroAtivo, questoesBase, filtros.anos, filtros.subareas],
  )
  const totalDisponivel = questoesElegiveis.length
  const quantidadeMaxima =
    totalDisponivel > 0 ? Math.min(totalDisponivel, LIMITE_QUESTOES_ESTUDO) : 0
  const quantidadeEfetiva =
    quantidadeMaxima > 0 ? Math.min(Math.max(quantidade, 1), quantidadeMaxima) : 0
  const totalAnteriorRef = useRef(0)

  useEffect(() => {
    const anterior = totalAnteriorRef.current
    totalAnteriorRef.current = totalDisponivel
    setQuantidade((atual) => {
      if (quantidadeMaxima <= 0) return 0
      if (atual <= 0 || atual === anterior) return quantidadeMaxima
      return Math.min(atual, quantidadeMaxima)
    })
  }, [quantidadeMaxima, totalDisponivel])

  const topicosPorSubarea = useMemo(() => {
    const mapa = new Map<string, Topico[]>()
    for (const subarea of subareasDisponiveis) {
      mapa.set(
        subarea,
        topicos.filter((topico) => topico.subarea === subarea),
      )
    }
    return mapa
  }, [subareasDisponiveis, topicos])

  const abasTopicos = useMemo(
    () =>
      filtros.subareas.length > 0
        ? subareasDisponiveis.filter((subarea) => filtros.subareas.includes(subarea))
        : subareasDisponiveis,
    [subareasDisponiveis, filtros.subareas],
  )

  const resumoTopicos = useMemo(() => {
    const grupos: string[] = []
    for (const subarea of abasTopicos) {
      const idsDaSubarea = new Set(
        (topicosPorSubarea.get(subarea) ?? []).map((topico) => topico.id),
      )
      const contagem = filtros.topicos.filter((id) => idsDaSubarea.has(id)).length
      if (contagem > 0) grupos.push(`${subarea} (${contagem})`)
    }
    return grupos.length > 0 ? grupos.join(' · ') : 'Nenhum tópico selecionado'
  }, [abasTopicos, topicosPorSubarea, filtros.topicos])

  const anosRecentes = useMemo(() => anosDisponiveis.slice(0, EDICOES_RECENTES), [anosDisponiveis])
  const anosAnteriores = useMemo(
    () => anosDisponiveis.slice(EDICOES_RECENTES),
    [anosDisponiveis],
  )
  const faixaAnosAnteriores =
    anosAnteriores.length > 0
      ? `${anosAnteriores[0]}–${anosAnteriores[anosAnteriores.length - 1]}`
      : ''

  const questoesSessao = useMemo(() => {
    if (!sessao) return []
    return sessao.ordem_questoes
      .map((id) => mapaAcervo.get(id))
      .filter((q): q is Questao => q !== undefined)
  }, [sessao, mapaAcervo])

  const subareasCola = useMemo(() => {
    if (filtros.subareas.length > 0) return filtros.subareas
    const vistas = new Set<string>()
    const lista: string[] = []
    for (const questao of questoesSessao) {
      if (!vistas.has(questao.subarea)) {
        vistas.add(questao.subarea)
        lista.push(questao.subarea)
      }
    }
    return lista.length > 0 ? lista : subareasDisponiveis
  }, [filtros.subareas, questoesSessao, subareasDisponiveis])

  const totalSessao = questoesSessao.length
  const indiceSessao = totalSessao > 0 ? Math.min(posicao, totalSessao - 1) : 0
  const emRevisao = concluida && revisaoPosConclusao
  const questoesRevisao = useMemo(() => {
    if (!revisaoIds) return []
    const permitidas = new Set(revisaoIds)
    return questoesSessao.filter((questao) => permitidas.has(questao.id))
  }, [questoesSessao, revisaoIds])
  const questoesExibidas = emRevisao ? questoesRevisao : questoesSessao
  const total = questoesExibidas.length
  const indice = emRevisao
    ? total > 0
      ? Math.min(posicaoRevisao, total - 1)
      : 0
    : indiceSessao
  const questaoAtual = questoesExibidas[indice] ?? null

  useEffect(() => {
    const el = scrollQuestaoRef.current
    if (el) el.scrollTop = 0
  }, [indice])

  const respondidas = useMemo(
    () =>
      concluida
        ? Object.keys(respostas).length
        : questoesSessao.filter((q) => respostas[q.id] !== undefined).length,
    [concluida, questoesSessao, respostas],
  )

  async function gravar(acao: Promise<unknown>, mensagem: string) {
    try {
      await acao
      setErroGravacao(null)
    } catch {
      setErroGravacao(mensagem)
    }
  }

  const irPara = useCallback(
    (alvo: number, porTeclado = false) => {
      if (total === 0) return
      const atual = emRevisao ? posicaoRevisao : indice
      const proximo = Math.max(0, Math.min(alvo, total - 1))
      if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
      if (proximo === atual || porTeclado || prefersReducedMotion()) {
        setDirecaoQuestao(null)
      } else {
        setDirecaoQuestao(proximo > atual ? 'proxima' : 'anterior')
        direcaoTimerRef.current = window.setTimeout(() => setDirecaoQuestao(null), 180)
      }
      setConfirmacao(null)
      if (emRevisao) {
        setPosicaoRevisao(proximo)
        return
      }
      setPosicao(proximo)
      if (sessao && sessao.status === 'aberta') {
        void repositorio
          .atualizarSessao(sessao.id, { posicao_atual: proximo })
          .catch(() => setErroGravacao('Não foi possível salvar a posição.'))
      }
    },
    [sessao, total, emRevisao, indice, posicaoRevisao],
  )

  function guardarRespostas(proximas: Respostas) {
    if (!sessao || sessao.status !== 'aberta') return
    void gravar(
      repositorio.salvarRascunhoSessao(sessao.id, proximas),
      'Não foi possível salvar automaticamente. Tente novamente.',
    )
  }

  function aoTocarAlternativa(questaoId: string, letra: string) {
    const anterior = respostas[questaoId]
    if (anterior?.confirmada) return
    if (anterior?.alternativa === letra) {
      const proximas = { ...respostas }
      delete proximas[questaoId]
      setRespostas(proximas)
      guardarRespostas(proximas)
      return
    }
    const proximas: Respostas = {
      ...respostas,
      [questaoId]: { alternativa: letra, chutei: anterior?.chutei ?? false },
    }
    setRespostas(proximas)
    guardarRespostas(proximas)
  }

  function confirmarQuestao(questaoId: string) {
    const atual = respostas[questaoId]
    if (!atual || atual.confirmada) return
    const proximas: Respostas = {
      ...respostas,
      [questaoId]: { ...atual, confirmada: true },
    }
    setRespostas(proximas)
    guardarRespostas(proximas)
    const questao = mapaAcervo.get(questaoId)
    if (questao && questao.correta !== atual.alternativa) {
      window.setTimeout(() => {
        motivoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      }, 80)
    }
  }

  function alternarChutei(questaoId: string) {
    const atual = respostas[questaoId]
    if (!atual || atual.confirmada) return
    const proximas: Respostas = { ...respostas, [questaoId]: { ...atual, chutei: !atual.chutei } }
    setRespostas(proximas)
    guardarRespostas(proximas)
  }

  function alternarMarca(questaoId: string, marcacao: MarcacaoErro) {
    const proximas = alternarValor(marcas[questaoId] ?? [], marcacao)
    setMarcas((atual) => ({ ...atual, [questaoId]: proximas }))
    void gravar(
      repositorio.salvarMarcacaoQuestao(
        USUARIO_DESENVOLVIMENTO,
        questaoId,
        proximas,
        'pessoa',
      ),
      'Não foi possível salvar a marcação.',
    )
  }

  function podarTopicos(subareas: string[], selecionados: TopicoId[]): TopicoId[] {
    if (subareas.length === 0) return selecionados
    const selecionadas = new Set(subareas)
    const validos = new Set(
      topicos.filter((t) => selecionadas.has(t.subarea)).map((t) => t.id),
    )
    return selecionados.filter((id) => validos.has(id))
  }

  function mudarFiltros(proximos: FiltrosUI) {
    setBuscaPendente(true)
    setFiltros(proximos)
  }

  function alternarAno(ano: number) {
    setFiltros((atual) => ({ ...atual, anos: alternarValor(atual.anos, ano) }))
  }

  function alternarSubarea(subarea: string) {
    const subareas = alternarValor(filtros.subareas, subarea)
    mudarFiltros({ ...filtros, subareas, topicos: podarTopicos(subareas, filtros.topicos) })
  }

  function aplicarTopicos(selecionados: TopicoId[]) {
    mudarFiltros({ ...filtros, topicos: selecionados })
  }

  function alternarColaDeBolso(ativa: boolean) {
    setColaDeBolso(ativa)
    salvarColaDeBolso(ativa)
  }

  function pausarSessao() {
    const momento = Date.now()
    esconderMenu()
    setAgora(momento)
    setPausaIniciadaEm(momento)
    setPausada(true)
  }

  function retomarSessao() {
    const momento = Date.now()
    if (pausaIniciadaEm !== null) {
      setTempoPausadoMs((atual) => atual + (momento - pausaIniciadaEm))
    }
    setPausaIniciadaEm(null)
    setAgora(momento)
    setPausada(false)
  }

  function ordenarQuestoes(lista: Questao[], modo: ModoSelecao): Questao[] {
    if (modo === 'aleatorio') return embaralhar(lista)
    return [...lista].sort((a, b) => a.posicao - b.posicao)
  }

  function abrirNovaSessao(
    subareasIniciais?: string[],
    origem?: 'inicio' | 'inicio_progresso',
  ) {
    const abertas = hubResumo?.abertas.length ?? 0
    if (abertas >= LIMITE_SESSOES_ABERTAS.estudo) return
    origemNovaSessaoRef.current = origem ?? null
    setFiltros({
      ...FILTROS_INICIAIS,
      idioma: idiomaPadrao,
      subareas: subareasIniciais ? [...subareasIniciais] : [],
    })
    setBusca(null)
    setBuscaPendente(false)
    setQuantidade(0)
    setEdicoesExpandidas(false)
    setTopicosAberto(false)
    setErroGravacao(null)
    setVista('nova')
  }

  async function abrirSessaoNoHub(sessaoId: string) {
    if (processando) return
    setProcessando(true)
    setErroGravacao(null)
    try {
      const alvo = await repositorio.getSessao(sessaoId)
      if (!alvo) {
        setErroGravacao('Sessão não encontrada.')
        return
      }
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setMapaSessaoAberto(false)
      setColaAberta(false)
      setTopicosAberto(false)
      esconderMenu()
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      setConfirmacao(null)
      setFiltros(deFiltrosSessao(alvo.filtros_json, alvo.idioma_texto))

      if (alvo.status === 'aberta') {
        const rascunho = await repositorio.getRascunhoSessao(alvo.id)
        const pos = Math.max(
          0,
          Math.min(alvo.posicao_atual, Math.max(0, alvo.ordem_questoes.length - 1)),
        )
        const atualizada = await repositorio.atualizarSessao(alvo.id, {
          posicao_atual: pos,
        })
        setSessao(atualizada)
        setRespostas(rascunho?.respostas_json ?? {})
        setPosicao(pos)
        setVista('sessao')
        return
      }

      if (alvo.status === 'concluida') {
        const tentativas = await repositorio.getTentativasDaSessao(alvo.id)
        const respostasDaSessao: Respostas = {}
        for (const tentativa of tentativas) {
          respostasDaSessao[tentativa.questao_id] = {
            alternativa: tentativa.alternativa_escolhida,
            chutei: tentativa.chutei,
            confirmada: true,
          }
        }
        setSessao(alvo)
        setRespostas(respostasDaSessao)
        setPosicao(0)
        setVista('conclusao')
      }
    } catch {
      setErroGravacao('Não foi possível abrir a sessão.')
    } finally {
      setProcessando(false)
    }
  }

  const chaveAlvoSessao = alvoSessaoId ? `sessao:${alvoSessaoId}` : null
  const chaveAlvoNova = alvoNovaSessao
    ? `nova:${alvoNovaSessao.subareas.join(',')}`
    : null
  const chaveAlvo = chaveAlvoSessao ?? chaveAlvoNova
  const alvoPendente = chaveAlvo !== null && alvoTratado !== chaveAlvo

  useEffect(() => {
    if (carregando || erroCarga) return
    if (chaveAlvoSessao && alvoSessaoId) {
      if (alvoEstudoRef.current === chaveAlvoSessao) return
      alvoEstudoRef.current = chaveAlvoSessao
      setAlvoTratado(chaveAlvoSessao)
      setAbrindoAlvo(true)
      onAlvoConsumido?.()
      void abrirSessaoNoHub(alvoSessaoId).finally(() => setAbrindoAlvo(false))
      return
    }
    if (chaveAlvoNova && alvoNovaSessao) {
      if (alvoEstudoRef.current === chaveAlvoNova) return
      alvoEstudoRef.current = chaveAlvoNova
      setAlvoTratado(chaveAlvoNova)
      onAlvoConsumido?.()
      abrirNovaSessao(alvoNovaSessao.subareas, alvoNovaSessao.origem)
    }
    // abrirSessaoNoHub/abrirNovaSessao são recriadas a cada render; o ref evita repetir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    alvoSessaoId,
    alvoNovaSessao,
    chaveAlvoSessao,
    chaveAlvoNova,
    carregando,
    erroCarga,
    onAlvoConsumido,
  ])

  async function iniciarSessao() {
    if (processando || buscaPendente || quantidadeMaxima === 0) return
    const limite =
      quantidadeMaxima > 0 ? Math.min(Math.max(quantidade, 1), quantidadeMaxima) : 0
    const selecionadas = ordenarQuestoes(questoesElegiveis, filtros.modo).slice(0, limite)
    if (selecionadas.length === 0) return
    setProcessando(true)
    setErroGravacao(null)
    try {
      const criada = await repositorio.criarSessao({
        usuario_id: USUARIO_DESENVOLVIMENTO,
        tipo: 'estudo',
        idioma_texto: filtros.idioma,
        filtros_json: paraFiltrosJson(filtros),
        versao_acervo: versao ?? '',
      })
      const atualizada = await repositorio.atualizarSessao(criada.id, {
        ordem_questoes: selecionadas.map((questao) => questao.id),
        posicao_atual: 0,
      })
      setSessao(atualizada)
      setRespostas({})
      setPosicao(0)
      setTopicosAberto(false)
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      esconderMenu()
      setColaAberta(false)
      setMapaSessaoAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setVista('sessao')
    } catch {
      setErroGravacao('Não foi possível iniciar a sessão. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  async function registrarTentativas(sessaoId: string) {
    const momento = new Date().toISOString()
    await Promise.all(
      Object.entries(respostas).map(([id, resposta]) => {
        const questao = mapaAcervo.get(id)
        return repositorio.registrarTentativa({
          usuario_id: USUARIO_DESENVOLVIMENTO,
          sessao_id: sessaoId,
          questao_id: id,
          alternativa_escolhida: resposta.alternativa,
          acertou: questao !== undefined && questao.correta === resposta.alternativa,
          chutei: resposta.chutei,
          marcacoes_erro: marcas[id] ?? [],
          respondida_em: momento,
        })
      }),
    )
  }

  async function concluir() {
    if (!sessao) return
    setConfirmacao(null)
    setProcessando(true)
    setErroGravacao(null)
    try {
      await Promise.all([
        repositorio.salvarRascunhoSessao(sessao.id, respostas),
        repositorio.atualizarSessao(sessao.id, { posicao_atual: indice }),
      ])
      await registrarTentativas(sessao.id)
      await repositorio.concluirSessao(sessao.id)
      setSessao((atual) =>
        atual ? { ...atual, status: 'concluida', fim: new Date().toISOString() } : atual,
      )
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setMapaSessaoAberto(false)
      esconderMenu()
      setVista('conclusao')
    } catch {
      setErroGravacao('Não foi possível concluir a sessão. Nenhuma tentativa foi perdida.')
    } finally {
      setProcessando(false)
    }
  }

  async function abandonar() {
    if (!sessao) return
    setConfirmacao(null)
    if (respondidas === 0) {
      onNavigate('inicio')
      return
    }
    setProcessando(true)
    setErroGravacao(null)
    try {
      await repositorio.salvarRascunhoSessao(sessao.id, respostas)
      const snapshot = await repositorio.excluirSessao(sessao.id)
      setHubResumo((atual) =>
        atual
          ? {
              ...atual,
              abertas: atual.abertas.filter((item) => item.sessao.id !== sessao.id),
            }
          : atual,
      )
      setToastAbandono({ id: Date.now(), snapshot })
      irParaHub()
    } catch {
      setErroGravacao('Não foi possível abandonar a sessão.')
    } finally {
      setProcessando(false)
    }
  }

  async function desfazerAbandono() {
    const pendente = toastAbandono
    if (!pendente || processando) return
    setToastAbandono(null)
    setProcessando(true)
    setErroGravacao(null)
    try {
      await repositorio.restaurarSessaoExcluida(pendente.snapshot)
      const restaurada = pendente.snapshot.sessao
      setSessao(restaurada)
      setRespostas(pendente.snapshot.rascunho?.respostas_json ?? {})
      setPosicao(restaurada.posicao_atual)
      setFiltros(deFiltrosSessao(restaurada.filtros_json, restaurada.idioma_texto))
      setTopicosAberto(false)
      esconderMenu()
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      setColaAberta(false)
      setMapaSessaoAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setConfirmacao(null)
      setVista('sessao')
      void atualizarHub()
    } catch {
      setErroGravacao('Não foi possível desfazer o abandono.')
    } finally {
      setProcessando(false)
    }
  }

  const mostrarNova = emNovaSessao
  const mostrarHub = vista === 'hub'
  const respostaAtual = questaoAtual ? respostas[questaoAtual.id] : undefined
  const reveladaAtual = Boolean(concluida || respostaAtual?.confirmada)
  const acertouAtual = Boolean(
    questaoAtual && respostaAtual && questaoAtual.correta === respostaAtual.alternativa,
  )
  const mostrarMotivoErro = Boolean(reveladaAtual && respostaAtual && !acertouAtual)
  const marcasAtual = questaoAtual ? (marcas[questaoAtual.id] ?? []) : []
  const editavel = emSessao && !processando && !respostaAtual?.confirmada
  const ultimaQuestaoAtiva = emSessao && indice >= total - 1
  const emClassificacao =
    concluida && revisaoPosConclusao && modoRevisao === 'classificar'
  const semQuestaoNaSessao = emSessao && total === 0
  const inicioSessao = sessao ? new Date(sessao.inicio).getTime() : agora
  const fimSessao = sessao?.fim ? new Date(sessao.fim).getTime() : agora
  const tempoSessaoMs = Math.max(0, fimSessao - inicioSessao - tempoPausadoMs)
  const tempoDecorrido = formatarTempo(tempoSessaoMs)
  const larguraPosicao = `${String(total).length * 2 + 4}ch`
  const sliderPct =
    quantidadeMaxima > 1
      ? ((quantidadeEfetiva - 1) / (quantidadeMaxima - 1)) * 100
      : 100
  const sliderValor = quantidadeMaxima > 0 ? quantidadeEfetiva : 1

  return (
    <section
      className={`screen study${emSessao || concluida ? ' study--session' : ''}${mostrarNova ? ' study--nova' : ''}${mostrarHub ? ' study--hub' : ''}`}
      aria-label={
        mostrarHub
          ? 'Estudo'
          : mostrarNova
            ? 'Nova sessão'
            : concluida && !revisaoPosConclusao
              ? 'Conclusão da sessão'
              : 'Estudo'
      }
    >
      {mostrarHub ? (
        <EstudoHub
          resumo={hubResumo}
          topicos={topicos}
          totalDisciplinas={subareasDisponiveis.length}
          carregando={carregando || alvoPendente || abrindoAlvo}
          erro={erroCarga}
          onTentarNovamente={() => setRecarregar((valor) => valor + 1)}
          onRetomar={(id) => void abrirSessaoNoHub(id)}
          onNovaSessao={() => abrirNovaSessao()}
          onAbrirConcluida={(id) => void abrirSessaoNoHub(id)}
        />
      ) : mostrarNova ? (
        <div className="study__nova">
          <header className="nova__header">
            <button
              type="button"
              className="nova__back"
              aria-label="Voltar"
              onClick={voltarDaNovaSessao}
            >
              <ArrowBackIcon className="nova__back-icon" />
            </button>
          </header>

          {erroCarga ? (
            <div className="nova__content">
              <div className="study__fail">
                <p className="study__fail-title">Não foi possível carregar a nova sessão</p>
                <p className="study__auxiliary">Os dados locais não foram carregados.</p>
                <Button onClick={() => setRecarregar((valor) => valor + 1)}>
                  Tentar novamente
                </Button>
              </div>
            </div>
          ) : carregando || busca === null ? (
            <div
              className="nova__content"
              aria-busy="true"
              aria-label="Carregando nova sessão"
            >
              <EsqueletoLinhas linhas={4} />
            </div>
          ) : (
            <>
              <div className="nova__content">
                {erroGravacao ? (
                  <p className="study__error" role="alert">
                    {erroGravacao}
                  </p>
                ) : null}

                <section className="nova__section" aria-labelledby="nova-edicao-titulo">
                  <h2 className="nova__section-title" id="nova-edicao-titulo">
                    Edição
                  </h2>
                  <Card className="nova__card">
                    <div
                      className="nova__edicoes-grid"
                      role="group"
                      aria-labelledby="nova-edicao-titulo"
                    >
                      {anosRecentes.map((ano) => {
                        const ativo = filtros.anos.includes(ano)
                        return (
                          <button
                            key={ano}
                            type="button"
                            className="nova__edicao-chip"
                            aria-pressed={ativo}
                            aria-label={`ENEM ${ano}`}
                            onClick={() => alternarAno(ano)}
                          >
                            {ano}
                          </button>
                        )
                      })}
                    </div>
                    {anosDisponiveis.length === 0 ? (
                      <p className="nova__hint">Nenhuma edição disponível no acervo.</p>
                    ) : null}
                    {anosAnteriores.length > 0 ? (
                      <>
                        <div
                          className={`nova__edicoes-extra${
                            edicoesExpandidas ? ' nova__edicoes-extra--aberta' : ''
                          }`}
                          aria-hidden={!edicoesExpandidas}
                          inert={!edicoesExpandidas}
                        >
                          <div className="nova__edicoes-extra-interno">
                            <div className="nova__edicoes-grid" role="group" aria-label="Edições anteriores">
                              {anosAnteriores.map((ano) => {
                                const ativo = filtros.anos.includes(ano)
                                return (
                                  <button
                                    key={ano}
                                    type="button"
                                    className="nova__edicao-chip"
                                    aria-pressed={ativo}
                                    aria-label={`ENEM ${ano}`}
                                    onClick={() => alternarAno(ano)}
                                  >
                                    {ano}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="nova__edicoes-toggle"
                          aria-expanded={edicoesExpandidas}
                          onClick={() => setEdicoesExpandidas((valor) => !valor)}
                        >
                        <span>
                          {edicoesExpandidas
                            ? `Ocultar edições anteriores (${faixaAnosAnteriores})`
                            : `Ver edições anteriores (${faixaAnosAnteriores})`}
                        </span>
                        <ChevronIcon
                          className={`nova__edicoes-arrow${
                            edicoesExpandidas ? ' nova__edicoes-arrow--aberta' : ''
                          }`}
                        />
                      </button>
                      </>
                    ) : null}
                  </Card>
                </section>

                <section className="nova__section" aria-labelledby="nova-disciplinas-titulo">
                  <h2 className="nova__section-title" id="nova-disciplinas-titulo">
                    Disciplinas
                  </h2>
                  <div
                    className="nova__disciplinas"
                    role="group"
                    aria-labelledby="nova-disciplinas-titulo"
                  >
                    {subareasDisponiveis.map((nome, indiceSubarea) => {
                      const ativo = filtros.subareas.includes(nome)
                      const larguraTotal =
                        subareasDisponiveis.length % 2 === 1 &&
                        indiceSubarea === subareasDisponiveis.length - 1
                      return (
                        <button
                          key={nome}
                          type="button"
                          className={`nova__disciplina${ativo ? ' nova__disciplina--on' : ''}${
                            larguraTotal ? ' nova__disciplina--wide' : ''
                          }`}
                          aria-pressed={ativo}
                          onClick={() => alternarSubarea(nome)}
                        >
                          {nome}
                        </button>
                      )
                    })}
                  </div>
                  {subareasDisponiveis.length === 0 ? (
                    <p className="nova__hint">Nenhuma disciplina disponível no acervo.</p>
                  ) : null}
                </section>

                <section className="nova__section" aria-labelledby="nova-topicos-titulo">
                  <h2 className="nova__section-title" id="nova-topicos-titulo">
                    Tópicos
                  </h2>
                  <button
                    type="button"
                    className="nova__topics"
                    onClick={() => {
                      if (topicosAberto && topicosFechandoRef.current) {
                        topicosFechandoRef.current = false
                        setTopicosKey((valor) => valor + 1)
                        return
                      }
                      setTopicosKey((valor) => valor + 1)
                      setTopicosAberto(true)
                    }}
                  >
                    <span className="nova__topics-row">
                      <span className="nova__topics-title">Selecionar tópicos</span>
                      <span className="nova__topics-meta">
                        <span className="nova__topics-count">
                          <Contador valor={filtros.topicos.length} duracao="curta" />{' '}
                          {filtros.topicos.length === 1 ? 'selecionado' : 'selecionados'}
                        </span>
                        <ChevronIcon className="nova__topics-chevron" />
                      </span>
                    </span>
                    <span
                      className={`nova__topics-summary${
                        filtros.topicos.length === 0 ? ' nova__topics-summary--empty' : ''
                      }`}
                    >
                      {resumoTopicos}
                    </span>
                  </button>
                </section>

                <section className="nova__section" aria-labelledby="nova-quantidade-titulo">
                  <div className="nova__quantity-head">
                    <h2 className="nova__section-title" id="nova-quantidade-titulo">
                      Quantidade de questões
                    </h2>
                    <span className="nova__quantity-value" aria-live="polite">
                      <Contador
                        valor={totalDisponivel > 0 ? quantidadeEfetiva : 0}
                        duracao="rapida"
                      />
                    </span>
                  </div>
                  <div className="nova__slider-wrap">
                    {quantidadeMaxima > 1 ? (
                      <>
                        <input
                          type="range"
                          className="nova__slider"
                          min={1}
                          max={quantidadeMaxima}
                          step={1}
                          value={sliderValor}
                          aria-label="Quantidade de questões"
                          onChange={(event) => setQuantidade(Number(event.target.value))}
                          style={{ '--slider-pct': `${sliderPct}%` } as React.CSSProperties}
                        />
                        <div className="nova__slider-labels" aria-hidden="true">
                          <span>1</span>
                          <span>{quantidadeMaxima}</span>
                        </div>
                      </>
                    ) : (
                      <div
                        className={`nova__slider-static${
                          quantidadeMaxima === 0 ? ' nova__slider-static--vazio' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {quantidadeMaxima === 1 ? (
                          <span className="nova__slider-static-thumb" />
                        ) : null}
                      </div>
                    )}
                  </div>
                </section>

                <section className="nova__section" aria-labelledby="nova-cola-titulo">
                  <Card className="nova__card nova__cola">
                    <span
                      className={`nova__cola-icon${
                        colaDeBolso ? ' nova__cola-icon--on' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <BookIcon filled={colaDeBolso} className="nova__cola-book" />
                    </span>
                    <Toggle
                      label="Cola de Bolso"
                      description="Painel offline de fórmulas e resumos"
                      checked={colaDeBolso}
                      onChange={alternarColaDeBolso}
                    />
                  </Card>
                </section>
              </div>

              <footer className="estudo-nova__footer">
                {temFiltroAtivo ? (
                  totalDisponivel === 0 ? (
                    <p className="nova__availability nova__availability--empty">
                      Nenhuma questão encontrada com esses filtros. Ajuste os filtros.
                    </p>
                  ) : (
                    <p className="nova__availability">
                      <strong>
                        <Contador valor={totalDisponivel} duracao="curta" />
                      </strong>{' '}
                      {totalDisponivel === 1 ? 'questão disponível' : 'questões disponíveis'} nos
                      filtros
                    </p>
                  )
                ) : (
                  <p className="nova__availability nova__availability--empty">
                    Selecione ao menos uma edição, disciplina ou tópico.
                  </p>
                )}
                <Button
                  className="estudo-nova__start"
                  disabled={totalDisponivel === 0 || processando || buscaPendente}
                  onClick={() => void iniciarSessao()}
                >
                  Iniciar sessão
                </Button>
              </footer>
            </>
          )}
        </div>
      ) : concluida && !revisaoPosConclusao && !mapaSessaoAberto ? (
        <ConclusaoSessao
          questoes={questoesSessao}
          respostas={respostas}
          marcas={marcas}
          tempoMs={tempoSessaoMs}
          onVoltar={irParaHub}
          onVerMapa={() => setMapaSessaoAberto(true)}
          onRevisar={() => {
            const erros = questoesSessao.filter((questao) => {
              const resposta = respostas[questao.id]
              return resposta !== undefined && questao.correta !== resposta.alternativa
            })
            if (erros.length === 0) return
            setRevisaoIds(erros.map((questao) => questao.id))
            setPosicaoRevisao(0)
            setModoRevisao('revisar')
            setRevisaoPosConclusao(true)
          }}
          onClassificarErros={() => {
            const erros = questoesSessao.filter((questao) => {
              const resposta = respostas[questao.id]
              return resposta !== undefined && questao.correta !== resposta.alternativa
            })
            if (erros.length === 0) return
            const primeiroSemMarca = erros.findIndex(
              (questao) => (marcas[questao.id]?.length ?? 0) === 0,
            )
            setRevisaoIds(erros.map((questao) => questao.id))
            setPosicaoRevisao(primeiroSemMarca >= 0 ? primeiroSemMarca : 0)
            setModoRevisao('classificar')
            setRevisaoPosConclusao(true)
          }}
        />
      ) : mapaSessaoAberto ? (
        <MapaSessao
          questoes={questoesSessao}
          respostas={respostas}
          indiceAtual={indiceSessao}
          respondidas={respondidas}
          tempo={tempoDecorrido}
          revelada={concluida}
          onVoltar={() => setMapaSessaoAberto(false)}
          onIrPara={(destino) => {
            setMapaSessaoAberto(false)
            if (concluida) {
              const questao = questoesSessao[destino]
              if (!questao) return
              const validas = questoesSessao.filter(
                (item) => item.status !== 'anulada',
              )
              const indiceDestino = validas.findIndex(
                (item) => item.id === questao.id,
              )
              if (indiceDestino < 0) return
              setRevisaoIds(validas.map((item) => item.id))
              setPosicaoRevisao(indiceDestino)
              setModoRevisao('revisar')
              setRevisaoPosConclusao(true)
              return
            }
            irPara(destino)
          }}
        />
      ) : (
        <>
          <div
            className={`study__session-frame${
              pausada ? ' study__session-frame--pausada' : ''
            }`}
          >
            <header className="study__question-topbar">
              <button
                type="button"
                className="study__question-back"
                aria-label="Voltar"
                onClick={() => {
                  if (concluida && revisaoPosConclusao) {
                    setRevisaoPosConclusao(false)
                    setModoRevisao(null)
                    setRevisaoIds(null)
                    setPosicaoRevisao(0)
                  } else if (emSessao) {
                    irParaHub()
                  } else {
                    onNavigate('inicio')
                  }
                }}
              >
                <ArrowBackIcon className="study__question-back-icon" />
              </button>

              {questaoAtual ? (
                <div
                  className="study__position"
                  role="group"
                  aria-label="Navegação entre questões"
                >
                  <button
                    type="button"
                    className="study__position-arrow"
                    aria-label="Questão anterior"
                    disabled={indice === 0 || processando}
                    onClick={(event) => irPara(indice - 1, event.detail === 0)}
                  >
                    <ChevronIcon className="study__position-arrow-icon study__position-arrow-icon--back" />
                  </button>
                  <button
                    type="button"
                    className="study__position-main"
                    aria-expanded={mapaSessaoAberto}
                    aria-label={`Abrir mapa da sessão, questão ${indice + 1} de ${total}`}
                    onClick={() => setMapaSessaoAberto(true)}
                  >
                    <GridIcon className="study__position-icon" />
                    <span style={{ minWidth: larguraPosicao }}>
                      <Contador valor={indice + 1} duracao="curta" /> de {total}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="study__position-arrow"
                    aria-label="Próxima questão"
                    disabled={indice >= total - 1 || processando}
                    onClick={(event) => irPara(indice + 1, event.detail === 0)}
                  >
                    <ChevronIcon className="study__position-arrow-icon" />
                  </button>
                </div>
              ) : (
                <span className="study__position-spacer" aria-hidden="true" />
              )}

              <div className="study__question-actions">
                {colaDeBolso ? (
                  <button
                    type="button"
                    className={`study__cola-button${
                      colaAberta && !colaFechando ? ' study__cola-button--on' : ''
                    }`}
                    aria-label="Abrir Cola de Bolso"
                    aria-pressed={colaAberta && !colaFechando}
                    title="Cola de Bolso"
                    onClick={() => {
                      if (colaAberta && !colaFechando) {
                        colaRef.current?.fechar()
                      } else {
                        colaFechandoRef.current = false
                        setColaFechando(false)
                        setColaKey((valor) => valor + 1)
                        setColaAberta(true)
                      }
                    }}
                  >
                    <BookIcon filled={false} className="study__question-action-icon" />
                  </button>
                ) : null}

                {emSessao ? (
                  <div className="study__menu-wrap" ref={menuRef}>
                    <button
                      type="button"
                      className="study__more-button"
                      aria-label="Mais opções da sessão"
                      aria-expanded={menuAberto}
                      aria-haspopup="menu"
                      onClick={() => (menuRenderizado ? fecharMenu() : abrirMenu())}
                    >
                      <MoreHorizontalIcon className="study__question-action-icon study__more-icon" />
                    </button>
                    {menuRenderizado ? (
                      <div
                        className="study__menu study__menu--session"
                        data-state={menuAberto ? 'open' : 'closed'}
                        role="menu"
                        aria-label="Opções da sessão"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="study__menu-item"
                          disabled={processando}
                          onClick={() => {
                            pausarSessao()
                          }}
                        >
                          <PauseCircleIcon className="study__menu-icon" />
                          <span>Pausar sessão</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="study__menu-item"
                          disabled={processando}
                          onClick={() => {
                            fecharMenu()
                            setConfirmacao('concluir')
                          }}
                        >
                          <CheckCircleIcon className="study__menu-icon" />
                          <span>Concluir sessão</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="study__menu-item study__menu-item--danger"
                          disabled={processando}
                          onClick={() => {
                            fecharMenu()
                            setConfirmacao('abandonar')
                          }}
                        >
                          <StopCircleIcon className="study__menu-icon" />
                          <span>Abandonar</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </header>

            {questaoAtual ? (
              <>
                <main
                  key={questaoAtual.id}
                  className={`study__question-scroll${
                    direcaoQuestao ? ` study__question-scroll--${direcaoQuestao}` : ''
                  }`}
                  ref={scrollQuestaoRef}
                >
                  {erroGravacao ? (
                    <p className="study__error" role="alert">
                      {erroGravacao}
                    </p>
                  ) : null}

                  <article className="study__question-card">
                    <p className="study__question-meta">
                      {`ENEM ${questaoAtual.ano} · Q${questaoAtual.posicao} · ${questaoAtual.subarea}`}
                    </p>
                    <EnunciadoFormatado texto={questaoAtual.contexto} comando />
                  </article>

                  <ul className="study__options">
                    {questaoAtual.alternativas.map((alternativa) => {
                      const escolhida = respostaAtual?.alternativa === alternativa.letra
                      const gabarito = reveladaAtual && questaoAtual.correta === alternativa.letra
                      const errada = reveladaAtual && escolhida && !gabarito
                      const classes = [
                        'study__option',
                        !reveladaAtual && escolhida ? 'study__option--on' : '',
                        reveladaAtual && escolhida ? 'study__option--escolhida' : '',
                        gabarito ? 'study__option--key' : '',
                        errada ? 'study__option--wrong' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')
                      return (
                        <li key={alternativa.letra}>
                          <button
                            type="button"
                            className={classes}
                            aria-pressed={escolhida}
                            aria-disabled={!editavel}
                            disabled={!editavel}
                            onClick={() =>
                              aoTocarAlternativa(questaoAtual.id, alternativa.letra)
                            }
                          >
                            <span className="study__option-letter">{alternativa.letra}</span>
                            <span className="study__option-text">
                              {renderizarInline(alternativa.texto, `opt-${alternativa.letra}`)}
                            </span>
                            {gabarito ? (
                              <VereditoIcone acertou />
                            ) : errada ? (
                              <VereditoIcone acertou={false} />
                            ) : null}
                          </button>
                        </li>
                      )
                    })}
                  </ul>

                  <button
                    type="button"
                    className="study__guess-switch"
                    role="switch"
                    aria-checked={respostaAtual?.chutei ?? false}
                    disabled={!editavel || !respostaAtual}
                    onClick={() => alternarChutei(questaoAtual.id)}
                  >
                    <span className="study__guess-track" aria-hidden="true">
                      <span className="study__guess-thumb" />
                    </span>
                    <span className="study__guess-label">Chutei</span>
                  </button>

                  {mostrarMotivoErro ? (
                    <div className="study__error-marks" ref={motivoRef}>
                      <p
                        className="study__error-marks-title"
                        id={`study-erro-${questaoAtual.id}`}
                      >
                        Motivo do erro
                      </p>
                      <div
                        className="study__error-options"
                        role="group"
                        aria-labelledby={`study-erro-${questaoAtual.id}`}
                      >
                        {MARCACOES.map((marcacao) => {
                          const ativa = marcasAtual.includes(marcacao)
                          return (
                            <div key={marcacao} className="study__error-option-entrada">
                              <button
                                type="button"
                                className={`study__error-option${
                                  ativa ? ' study__error-option--on' : ''
                                }`}
                                aria-pressed={ativa}
                                disabled={processando}
                                onClick={() => alternarMarca(questaoAtual.id, marcacao)}
                              >
                                <span>{marcacao}</span>
                                {ativa ? (
                                  <CheckIcon className="study__error-option-check" />
                                ) : null}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}

                </main>

                <footer className="study__question-footer">
                  <button
                    type="button"
                    className={`study__footer-button study__footer-button--answer${
                      reveladaAtual ? ' study__footer-button--done' : ''
                    }`}
                    disabled={reveladaAtual || !editavel || !respostaAtual}
                    onClick={() => confirmarQuestao(questaoAtual.id)}
                  >
                    {reveladaAtual ? (
                      <>
                        <CheckIcon className="study__footer-check" />
                        Corrigida
                      </>
                    ) : (
                      'Responder'
                    )}
                  </button>
                  <button
                    type="button"
                    className="study__footer-button study__footer-button--next"
                    aria-label={
                      emClassificacao
                        ? indice >= total - 1
                          ? 'Concluir classificação dos erros'
                          : 'Classificar e ir para o próximo erro'
                        : ultimaQuestaoAtiva
                          ? 'Concluir sessão'
                          : undefined
                    }
                    disabled={
                      processando || (!emClassificacao && !ultimaQuestaoAtiva && indice >= total - 1)
                    }
                    onClick={(event) => {
                      const porTeclado = event.detail === 0
                      if (ultimaQuestaoAtiva) {
                        setConfirmacao('concluir')
                      } else if (emClassificacao) {
                        if (indice >= total - 1) {
                          setRevisaoPosConclusao(false)
                          setModoRevisao(null)
                          setRevisaoIds(null)
                          setPosicaoRevisao(0)
                        } else {
                          irPara(indice + 1, porTeclado)
                        }
                      } else {
                        irPara(indice + 1, porTeclado)
                      }
                    }}
                  >
                    {emClassificacao
                      ? 'Classificar'
                      : ultimaQuestaoAtiva
                        ? 'Concluir'
                        : 'Próxima questão'}
                  </button>
                </footer>
              </>
            ) : (
              <div className="study__question-scroll">
                <div className="study__empty">
                  <p className="study__empty-title">
                    {semQuestaoNaSessao
                      ? 'Esta sessão não tem questões'
                      : 'Questão não encontrada'}
                  </p>
                  <p className="study__auxiliary">
                    {semQuestaoNaSessao
                      ? 'Ajuste os filtros e aplique para preencher a sessão.'
                      : 'A questão da sessão não está na versão atual do acervo.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {pausada ? (
            <PausaOverlay
              indice={indice}
              total={total}
              tempo={tempoDecorrido}
              onRetomar={() => {
                retomarSessao()
              }}
            />
          ) : null}

          {colaAberta && colaDeBolso ? (
            <ColaDeBolsoSheet
              key={colaKey}
              ref={colaRef}
              subareas={subareasCola}
              subareaAtual={questaoAtual?.subarea}
              onClose={fecharCola}
              onInicioFechamento={marcarColaFechando}
            />
          ) : null}
        </>
      )}

      {topicosAberto && mostrarNova ? (
        <TopicosSheet
          key={topicosKey}
          abas={abasTopicos}
          topicosPorSubarea={topicosPorSubarea}
          selecionados={filtros.topicos}
          onAplicar={aplicarTopicos}
          onFechar={fecharTopicos}
          onInicioFechamento={marcarTopicosFechando}
          closeSignal={topicosFecharSignal}
        />
      ) : null}

      {confirmacao === 'concluir' ? (
        <ConfirmDialog
          title="Concluir sessão?"
          message={`Concluir grava ${respondidas} tentativa${
            respondidas === 1 ? '' : 's'
          } definitiva${
            respondidas === 1 ? '' : 's'
          } e libera o gabarito completo.`}
          confirmLabel="Concluir"
          cancelLabel="Cancelar"
          onConfirm={() => void concluir()}
          onCancel={() => setConfirmacao(null)}
          closeSignal={confirmacaoFecharSignal}
        />
      ) : null}

      {confirmacao === 'abandonar' ? (
        <ConfirmDialog
          title={respondidas === 0 ? 'Sessão sem respostas' : 'Abandonar sessão?'}
          message={
            respondidas === 0
              ? 'Sem nenhuma resposta marcada, a sessão continua como rascunho retomável ao voltar para o Início.'
              : 'Abandonar encerra a sessão em aberto e apaga ela permanentemente'
          }
          confirmLabel={respondidas === 0 ? 'Voltar ao Início' : 'Abandonar'}
          cancelLabel="Cancelar"
          destructive={respondidas > 0}
          onConfirm={() => void abandonar()}
          onCancel={() => setConfirmacao(null)}
          closeSignal={confirmacaoFecharSignal}
        />
      ) : null}

      {toastAbandono ? (
        <Toast
          key={toastAbandono.id}
          message="Sessão abandonada"
          actionLabel="Desfazer"
          durationMs={DURACAO_TOAST_ABANDONO_MS}
          onAction={() => void desfazerAbandono()}
          onDismiss={fecharToastAbandono}
        />
      ) : null}
    </section>
  )
}
