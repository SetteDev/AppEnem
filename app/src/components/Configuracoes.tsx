import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  repositorio,
  USUARIO_DESENVOLVIMENTO,
  type FilaSync,
  type IdiomaEstrangeiro,
  type Perfil,
  type Preferencia,
} from '../data'
import type { BackHandler } from '../nav/useNavigation'
import { Button } from './Button'
import { Contador } from './Contador'
import { prefersReducedMotion } from './sheetDrag'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { DevEstadoErros } from './DevEstadoErros'
import { DevEstadoEstudo } from './DevEstadoEstudo'
import { DevEstadoInicio } from './DevEstadoInicio'
import { DevEstadoRedacao } from './DevEstadoRedacao'
import { Sheet } from './Sheet'
import { Toast } from './Toast'
import {
  AlertIcon,
  ArrowBackIcon,
  CheckCircleIcon,
  ChevronIcon,
  ClockIcon,
  DownloadIcon,
  LogoutIcon,
  TrashIcon,
} from './icons'
import './Configuracoes.css'

type Props = {
  onBack: () => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type Dados = {
  preferencias: Preferencia
  perfil: Perfil | null
  filaSync: FilaSync[]
}

type FalhaSalvar =
  | { tipo: 'idioma'; valor: IdiomaEstrangeiro }
  | { tipo: 'hora'; valor: string }

type Dialogo = { tipo: 'sair'; comPendencia: boolean } | { tipo: 'excluir' }

type HoraDraft = { hora: number; minuto: number }

const IDIOMA_PADRAO: IdiomaEstrangeiro = 'en'
const HORA_PADRAO = '18:00'
const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/
const TOAST_MS = 3600
const SYNC_SIMULADO_MS = 700
const HORA_ITEM_H = 44
const COPIA_CENTRAL = 2
const TOTAL_COPIAS = 5
const GESTURE_EDGE_PX = 24
const TAP_SLOP_PX = 9

const IDIOMAS: Array<{ valor: IdiomaEstrangeiro; rotulo: string }> = [
  { valor: 'en', rotulo: 'Inglês' },
  { valor: 'es', rotulo: 'Espanhol' },
]

const HORAS = Array.from({ length: 24 }, (_, indice) => indice)
const MINUTOS = Array.from({ length: 60 }, (_, indice) => indice)

function iniciaisDoNome(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase()
}

function horaParaDraft(valor: string): HoraDraft {
  const [textoHora, textoMinuto] = valor.split(':')
  const hora = Number(textoHora)
  const minuto = Number(textoMinuto)
  if (!Number.isInteger(hora) || !Number.isInteger(minuto)) return { hora: 18, minuto: 0 }
  return {
    hora: Math.min(23, Math.max(0, hora)),
    minuto: Math.min(59, Math.max(0, minuto)),
  }
}

function draftParaHora({ hora, minuto }: HoraDraft): string {
  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`
}

type HoraColunaProps = {
  rotulo: string
  valores: number[]
  selecionado: number
  onSelecionar: (valor: number) => void
}

function HoraColuna({ rotulo, valores, selecionado, onSelecionar }: HoraColunaProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const scrollTimerRef = useRef<number | null>(null)
  const total = valores.length
  // Carrossel infinito: os valores se repetem em várias cópias e a rolagem é
  // recentralizada na cópia do meio ao parar perto das bordas.
  const itens = Array.from({ length: total * TOTAL_COPIAS }, (_, indice) => valores[indice % total])
  const inicialRef = useRef(COPIA_CENTRAL * total + selecionado)

  useLayoutEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = inicialRef.current * HORA_ITEM_H
  }, [])

  useEffect(
    () => () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    },
    [],
  )

  function aoRolar() {
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = window.setTimeout(() => {
      scrollTimerRef.current = null
      const list = listRef.current
      if (!list) return
      const bruto = Math.max(
        0,
        Math.min(itens.length - 1, Math.round(list.scrollTop / HORA_ITEM_H)),
      )
      const valor = valores[bruto % total]
      if (valor !== selecionado) onSelecionar(valor)
      const inicioDaUltimaCopia = total * (TOTAL_COPIAS - 1)
      if (bruto < total || bruto >= inicioDaUltimaCopia) {
        list.scrollTop = (COPIA_CENTRAL * total + valor) * HORA_ITEM_H
      }
    }, 70)
  }

  function escolher(valor: number, indice: number) {
    onSelecionar(valor)
    const list = listRef.current
    if (!list) return
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ top: indice * HORA_ITEM_H, behavior: suave ? 'smooth' : 'auto' })
  }

  const rotuloId = `config-picker-${rotulo.toLowerCase()}`

  return (
    <div className="config-picker__coluna">
      <p className="config-picker__rotulo" id={rotuloId}>
        {rotulo}
      </p>
      <div className="config-picker__viewport">
        <ul className="config-picker__lista" ref={listRef} onScroll={aoRolar} aria-labelledby={rotuloId}>
          {itens.map((valor, indice) => {
            const ativo = valor === selecionado
            return (
              <li key={indice} className="config-picker__item">
                <button
                  type="button"
                  className="config-picker__opt"
                  aria-pressed={ativo}
                  onClick={() => escolher(valor, indice)}
                >
                  {String(valor).padStart(2, '0')}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

type ExcluirContaDialogProps = {
  onConfirm: () => void
  onCancel: () => void
  closeSignal?: number
}

type Tap = {
  id: number
  x: number
  y: number
  onBackdrop: boolean
  edge: boolean
}

// Saída em --motion-medium (220 ms), igual ao estado closed do diálogo.
const SAIDA_DIALOG_MS = 220

/** Diálogo destrutivo da exclusão de conta: texto curto e ação de excluir em vermelho. */
function ExcluirContaDialog({
  onConfirm,
  onCancel,
  closeSignal,
}: ExcluirContaDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const tapRef = useRef<Tap | null>(null)
  const timerRef = useRef<number | null>(null)
  const fechandoRef = useRef(false)
  const signalRef = useRef(closeSignal ?? 0)
  const [mounted, setMounted] = useState(false)
  const [closing, setClosing] = useState(false)

  const fecharComSaida = useCallback((depois: () => void) => {
    if (fechandoRef.current) return
    fechandoRef.current = true
    if (prefersReducedMotion()) {
      depois()
      return
    }
    setClosing(true)
    timerRef.current = window.setTimeout(depois, SAIDA_DIALOG_MS)
  }, [])

  useEffect(() => {
    dialogRef.current?.focus()
    const id = requestAnimationFrame(() => setMounted(true))
    return () => {
      cancelAnimationFrame(id)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        fecharComSaida(onCancel)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [fecharComSaida, onCancel])

  useEffect(() => {
    if (closeSignal === undefined || closeSignal === signalRef.current) return
    signalRef.current = closeSignal
    fecharComSaida(onCancel)
  }, [closeSignal, fecharComSaida, onCancel])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (fechandoRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    tapRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      onBackdrop: event.target === event.currentTarget,
      edge:
        event.pointerType !== 'mouse' &&
        (event.clientX < GESTURE_EDGE_PX || window.innerWidth - event.clientX < GESTURE_EDGE_PX),
    }
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const tap = tapRef.current
    tapRef.current = null
    if (fechandoRef.current) return
    if (!tap || tap.edge || !tap.onBackdrop || tap.id !== event.pointerId) return
    if (Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < TAP_SLOP_PX) {
      fecharComSaida(onCancel)
    }
  }

  const onPointerCancel = () => {
    tapRef.current = null
  }

  const state = mounted && !closing ? 'open' : 'closed'

  return (
    <div
      className="config-danger-backdrop"
      data-state={state}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="config-danger-dialog"
        data-state={state}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="config-danger-title"
        aria-describedby="config-danger-desc"
      >
        <h2 className="config-danger-dialog__title" id="config-danger-title">
          Excluir conta?
        </h2>
        <p className="config-danger-dialog__message" id="config-danger-desc">
          Isso apaga sua conta e todos os seus dados. Não dá para desfazer.
        </p>
        <div className="config-danger-dialog__actions">
          <Button
            variant="secondary"
            className="config-danger-dialog__cancel"
            onClick={() => fecharComSaida(onCancel)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="config-danger-dialog__confirm"
            onClick={() => fecharComSaida(onConfirm)}
          >
            Excluir
          </Button>
        </div>
      </div>
    </div>
  )
}

export function Configuracoes({ onBack, onRegisterBackHandler }: Props) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [horaInput, setHoraInput] = useState(HORA_PADRAO)
  const [horaSheetAberto, setHoraSheetAberto] = useState(false)
  const [horaCloseSignal, setHoraCloseSignal] = useState(0)
  const [horaDraft, setHoraDraft] = useState<HoraDraft>({ hora: 18, minuto: 0 })
  const [falhaSalvar, setFalhaSalvar] = useState<FalhaSalvar | null>(null)
  const [tentandoSync, setTentandoSync] = useState(false)
  const [toast, setToast] = useState<{ id: number; mensagem: string } | null>(null)
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const [dialogoFecharSignal, setDialogoFecharSignal] = useState(0)
  const [testesAbertos, setTestesAbertos] = useState(false)
  const salvandoRef = useRef(false)
  const syncTimerRef = useRef<number | null>(null)

  useEffect(() => {
    let ativo = true

    Promise.all([
      repositorio.getPreferencias(USUARIO_DESENVOLVIMENTO),
      repositorio.getPerfil(USUARIO_DESENVOLVIMENTO),
      repositorio.getFilaSync(USUARIO_DESENVOLVIMENTO),
    ])
      .then(([preferencias, perfil, filaSync]) => {
        if (!ativo) return
        const normalizada: Preferencia = preferencias ?? {
          usuario_id: USUARIO_DESENVOLVIMENTO,
          idioma_padrao: IDIOMA_PADRAO,
          lembrete_hora: HORA_PADRAO,
          modo_sobrevivencia: false,
          criado_em: new Date().toISOString(),
          atualizado_em: new Date().toISOString(),
        }
        setDados({ preferencias: normalizada, perfil, filaSync })
        setHoraInput(
          HORA_REGEX.test(normalizada.lembrete_hora) ? normalizada.lembrete_hora : HORA_PADRAO,
        )
        setFalhaSalvar(null)
      })
      .catch(() => {
        if (ativo) setErroCarga(true)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [recarregar])

  useEffect(
    () => () => {
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current)
    },
    [],
  )

  useEffect(() => {
    if (!onRegisterBackHandler) return
    onRegisterBackHandler(() => {
      if (horaSheetAberto) {
        setHoraCloseSignal((valor) => valor + 1)
        return true
      }
      if (dialogo) {
        setDialogoFecharSignal((valor) => valor + 1)
        return true
      }
      if (testesAbertos) {
        setTestesAbertos(false)
        return true
      }
      return false
    })
    return () => onRegisterBackHandler(null)
  }, [horaSheetAberto, dialogo, testesAbertos, onRegisterBackHandler])

  const avisar = useCallback((mensagem: string) => {
    setToast({ id: Date.now(), mensagem })
  }, [])
  const fecharToast = useCallback(() => setToast(null), [])

  async function salvarPreferencia(
    alteracao: Partial<Pick<Preferencia, 'idioma_padrao' | 'lembrete_hora'>>,
    falha: FalhaSalvar,
  ) {
    if (!dados || salvandoRef.current) return
    const base = dados.preferencias
    const candidato: Preferencia = { ...base, ...alteracao }
    salvandoRef.current = true
    setFalhaSalvar(null)
    setDados((atual) => (atual ? { ...atual, preferencias: candidato } : atual))

    try {
      const salvo = await repositorio.salvarPreferencias({
        usuario_id: base.usuario_id,
        idioma_padrao: candidato.idioma_padrao,
        lembrete_hora: candidato.lembrete_hora,
        modo_sobrevivencia: candidato.modo_sobrevivencia,
      })
      setDados((atual) => (atual ? { ...atual, preferencias: salvo } : atual))
    } catch {
      setDados((atual) => (atual ? { ...atual, preferencias: base } : atual))
      if (falha.tipo === 'hora') setHoraInput(base.lembrete_hora)
      setFalhaSalvar(falha)
    } finally {
      salvandoRef.current = false
    }
  }

  function escolherIdioma(valor: IdiomaEstrangeiro) {
    if (!dados || dados.preferencias.idioma_padrao === valor || salvandoRef.current) return
    void salvarPreferencia({ idioma_padrao: valor }, { tipo: 'idioma', valor })
  }

  function abrirHoraPicker() {
    if (!dados) return
    const base = HORA_REGEX.test(horaInput) ? horaInput : dados.preferencias.lembrete_hora
    setHoraDraft(horaParaDraft(base))
    setHoraSheetAberto(true)
  }

  function fecharHoraPicker() {
    setHoraCloseSignal((valor) => valor + 1)
  }

  function confirmarHoraPicker() {
    const valor = draftParaHora(horaDraft)
    setHoraInput(valor)
    fecharHoraPicker()
    if (!dados || dados.preferencias.lembrete_hora === valor || salvandoRef.current) return
    void salvarPreferencia({ lembrete_hora: valor }, { tipo: 'hora', valor })
  }

  function tentarSalvarNovamente() {
    if (!falhaSalvar) return
    if (falhaSalvar.tipo === 'idioma') {
      void salvarPreferencia({ idioma_padrao: falhaSalvar.valor }, falhaSalvar)
    } else {
      setHoraInput(falhaSalvar.valor)
      void salvarPreferencia({ lembrete_hora: falhaSalvar.valor }, falhaSalvar)
    }
  }

  function tentarSincronizar() {
    if (tentandoSync) return
    setTentandoSync(true)
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null
      setTentandoSync(false)
      avisar('Não foi possível sincronizar agora.')
    }, SYNC_SIMULADO_MS)
  }

  function aoSair() {
    if (!dados) return
    setDialogo({ tipo: 'sair', comPendencia: dados.filaSync.length > 0 })
  }

  function confirmarDialogo() {
    const atual = dialogo
    setDialogo(null)
    if (!atual) return
    if (atual.tipo === 'sair') {
      avisar(atual.comPendencia ? 'Saída simulada. Dados seguem locais.' : 'Saída simulada.')
    } else {
      avisar('Exclusão simulada.')
    }
  }

  const nomePerfil = dados?.perfil?.nome_exibicao?.trim() ?? ''
  const pendentes = dados?.filaSync.length ?? 0

  return (
    <section className="screen configuracoes" aria-label="Configurações">
      <header className="config__header">
        <button type="button" className="config__back" aria-label="Voltar" onClick={onBack}>
          <ArrowBackIcon className="config__back-icon" />
        </button>
        <p className="config__title">Configurações</p>
      </header>

      <div className="config__content">
        {carregando ? (
          <div
            className="config__skeleton-wrap"
            aria-busy="true"
            aria-label="Carregando Configurações"
          >
            <div className="config-skeleton-grupo" aria-hidden="true">
              <span className="config-skeleton config-skeleton--titulo" />
              <span className="config-skeleton config-skeleton--card" />
            </div>
            <div className="config-skeleton-grupo" aria-hidden="true">
              <span className="config-skeleton config-skeleton--titulo" />
              <span className="config-skeleton config-skeleton--curto" />
            </div>
            <div className="config-skeleton-grupo" aria-hidden="true">
              <span className="config-skeleton config-skeleton--titulo" />
              <span className="config-skeleton config-skeleton--card" />
            </div>
          </div>
        ) : erroCarga || !dados ? (
          <Card className="config-erro" role="alert">
            <h2 className="config-erro__titulo">Não foi possível abrir as Configurações</h2>
            <p className="config-erro__texto">Os dados locais não foram carregados.</p>
            <Button
              onClick={() => {
                setCarregando(true)
                setErroCarga(false)
                setRecarregar((valor) => valor + 1)
              }}
            >
              Tentar novamente
            </Button>
          </Card>
        ) : (
          <>
            <section className="config-secao" aria-labelledby="config-pref-title">
              <h2 className="config-secao__titulo" id="config-pref-title">
                Preferências
              </h2>
              <Card className="config-card">
                <div className="config-row">
                  <div className="config-row__texto">
                    <p className="config-row__titulo" id="config-idioma-label">
                      Idioma padrão
                    </p>
                    <p className="config-row__sub">Novas sessões</p>
                  </div>
                  <div
                    className="config-seg"
                    role="group"
                    aria-labelledby="config-idioma-label"
                  >
                    <span
                      className="config-seg__pill"
                      style={{
                        transform: `translateX(${Math.max(
                          0,
                          IDIOMAS.findIndex(
                            (item) => item.valor === dados.preferencias.idioma_padrao,
                          ),
                        ) * 100}%)`,
                      }}
                      aria-hidden="true"
                    />
                    {IDIOMAS.map(({ valor, rotulo }) => {
                      const ativo = dados.preferencias.idioma_padrao === valor
                      return (
                        <button
                          key={valor}
                          type="button"
                          className="config-seg__opt"
                          aria-pressed={ativo}
                          onClick={() => escolherIdioma(valor)}
                        >
                          {rotulo}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="config-row">
                  <div className="config-row__texto">
                    <p className="config-row__titulo" id="config-hora-label">
                      Hora do lembrete
                    </p>
                    <p className="config-row__sub">Se houver revisões</p>
                  </div>
                  <button
                    type="button"
                    className="config-time"
                    aria-haspopup="dialog"
                    aria-labelledby="config-hora-label config-hora-valor"
                    onClick={abrirHoraPicker}
                  >
                    <ClockIcon className="config-time__icon" />
                    <span className="config-time__valor" id="config-hora-valor">
                      {horaInput}
                    </span>
                  </button>
                </div>
              </Card>

              {falhaSalvar ? (
                <div className="config-falha" role="alert">
                  <p className="config-falha__texto">
                    <AlertIcon filled={false} className="config-falha__icon" />
                    <span>Não foi possível salvar a preferência.</span>
                  </p>
                  <Button
                    variant="secondary"
                    className="config-falha__btn"
                    onClick={tentarSalvarNovamente}
                  >
                    Tentar novamente
                  </Button>
                </div>
              ) : null}
            </section>

            <section className="config-secao" aria-labelledby="config-sync-title">
              <h2 className="config-secao__titulo" id="config-sync-title">
                Sincronização
              </h2>
              <Card className="config-card config-card--sync">
                {pendentes === 0 ? (
                  <div className="config-sync">
                    <div className="config-sync__linha">
                      <CheckCircleIcon className="config-sync__check" />
                      <p className="config-sync__titulo">Salvo</p>
                    </div>
                    <p className="config-sync__sub">Todos os dados estão sincronizados.</p>
                  </div>
                ) : (
                  <div className="config-sync">
                    <div className="config-sync__linha">
                      <AlertIcon filled={false} className="config-sync__alerta" />
                      <p className="config-sync__titulo">
                        <Contador valor={pendentes} duracao="curta" />{' '}
                        {pendentes === 1 ? 'alteração pendente' : 'alterações pendentes'}
                      </p>
                    </div>
                    <p className="config-sync__sub">Aguardando conexão para enviar ao servidor.</p>
                    <Button
                      variant="secondary"
                      className="config-sync__btn"
                      disabled={tentandoSync}
                      onClick={tentarSincronizar}
                    >
                      {tentandoSync ? 'Sincronizando…' : 'Tentar sincronizar'}
                    </Button>
                  </div>
                )}
              </Card>
            </section>

            <section className="config-secao" aria-labelledby="config-conta-title">
              <h2 className="config-secao__titulo" id="config-conta-title">
                Conta
              </h2>
              <Card className="config-card config-card--conta">
                <div className="config-perfil">
                  <div className="config-perfil__info">
                    <span className="config-perfil__avatar" aria-hidden="true">
                      {iniciaisDoNome(nomePerfil)}
                    </span>
                    <div className="config-perfil__texto">
                      <p className="config-perfil__nome">{nomePerfil || 'Conta'}</p>
                      <p className="config-perfil__sub">Perfil</p>
                    </div>
                  </div>
                  <Button variant="secondary" className="config-sair" onClick={aoSair}>
                    <LogoutIcon className="config-sair__icon" />
                    <span>Sair</span>
                  </Button>
                </div>

                <Button
                  variant="secondary"
                  className="config-acao"
                  onClick={() => avisar('Exportação simulada.')}
                >
                  <DownloadIcon className="config-acao__icon" />
                  <span className="config-acao__texto">Exportar meus dados</span>
                  <ChevronIcon className="config-acao__chevron" />
                </Button>

                <Button
                  variant="danger"
                  className="config-acao config-acao--perigo"
                  onClick={() => setDialogo({ tipo: 'excluir' })}
                >
                  <TrashIcon className="config-acao__icon" />
                  <span className="config-acao__texto">Excluir conta</span>
                </Button>
              </Card>
            </section>
          </>
        )}

        <div className="config-dev">
          <Button
            variant="secondary"
            className="config-dev__toggle"
            aria-expanded={testesAbertos}
            aria-controls="config-dev-painel"
            onClick={() => setTestesAbertos((valor) => !valor)}
          >
            <span>Testes temporários</span>
            <ChevronIcon
              className={`config-dev__chevron${testesAbertos ? ' config-dev__chevron--aberto' : ''}`}
            />
          </Button>
          {testesAbertos ? (
            <div className="config-dev__painel" id="config-dev-painel">
              <p className="config-dev__aviso">
                Controles temporários de cenário — remoção definitiva na etapa 2.6g.
              </p>
              <DevEstadoInicio />
              <DevEstadoEstudo />
              <DevEstadoErros />
              <DevEstadoRedacao />
            </div>
          ) : null}
        </div>
      </div>

      {horaSheetAberto ? (
        <Sheet
          title="Hora do lembrete"
          closeSignal={horaCloseSignal}
          onClose={() => setHoraSheetAberto(false)}
          footer={
            <div className="config-picker__acoes">
              <Button variant="secondary" onClick={fecharHoraPicker}>
                Cancelar
              </Button>
              <Button onClick={confirmarHoraPicker}>Definir</Button>
            </div>
          }
        >
          <div className="config-picker" role="group" aria-label="Escolher hora do lembrete">
            <HoraColuna
              rotulo="Hora"
              valores={HORAS}
              selecionado={horaDraft.hora}
              onSelecionar={(hora) => setHoraDraft((atual) => ({ ...atual, hora }))}
            />
            <HoraColuna
              rotulo="Minuto"
              valores={MINUTOS}
              selecionado={horaDraft.minuto}
              onSelecionar={(minuto) => setHoraDraft((atual) => ({ ...atual, minuto }))}
            />
          </div>
        </Sheet>
      ) : null}

      {dialogo?.tipo === 'sair' ? (
        <ConfirmDialog
          title="Sair da conta?"
          message={
            dialogo.comPendencia
              ? 'Há dados pendentes salvos neste aparelho. Eles continuam aqui e sincronizam no próximo login.'
              : 'Você vai sair da sua conta neste aparelho.'
          }
          confirmLabel="Sair"
          cancelLabel="Cancelar"
          onConfirm={confirmarDialogo}
          onCancel={() => setDialogo(null)}
          closeSignal={dialogoFecharSignal}
        />
      ) : null}

      {dialogo?.tipo === 'excluir' ? (
        <ExcluirContaDialog
          onConfirm={confirmarDialogo}
          onCancel={() => setDialogo(null)}
          closeSignal={dialogoFecharSignal}
        />
      ) : null}

      {toast ? (
        <Toast
          key={toast.id}
          message={toast.mensagem}
          actionLabel="Fechar"
          durationMs={TOAST_MS}
          onAction={fecharToast}
          onDismiss={fecharToast}
        />
      ) : null}
    </section>
  )
}
