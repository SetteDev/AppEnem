import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { repositorio, selecionarUmaPorPosicao, USUARIO_DESENVOLVIMENTO } from '../data'
import type {
  IdiomaEstrangeiro,
  MarcacaoErro,
  Questao,
  RespostaRascunho,
  Sessao,
  SessaoExcluida,
} from '../data'
import type { BackHandler } from '../nav/useNavigation'
import { ConfirmDialog } from './ConfirmDialog'
import { ConclusaoSessao } from './ConclusaoSessao'
import {
  EnunciadoFormatado,
  PausaOverlay,
  PauseCircleIcon,
  StopCircleIcon,
  TextoInline,
} from './Estudo'
import { MapaSessao } from './MapaSessao'
import { NovaProvaSheet, type DadosNovaProva } from './NovaProvaSheet'
import {
  ProvaInteiraHub,
  type ProvaAbertaHub,
  type ProvaConcluidaHub,
  type ProvaHubResumo,
} from './ProvaInteiraHub'
import { QuestaoCorrigida } from './QuestaoCorrigida'
import { Toast } from './Toast'
import { GESTURE_EDGE_PX, prefersReducedMotion } from './sheetDrag'
import {
  AlertIcon,
  ArrowBackIcon,
  GridIcon,
  MoreHorizontalIcon,
  TimerIcon,
  TimerOffIcon,
  VisibilityOffIcon,
} from './icons'
import {
  anoDaSessao,
  areasDoDia,
  contextoProva,
  diaDaSessao,
  formatarRelogio,
  secoesDaProva,
  tempoLimiteDaSessao,
} from './provaInteiraFormat'
import './ProvaInteira.css'

type Props = {
  alvoSessaoId?: string | null
  onAlvoConsumido?: () => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type Respostas = Record<string, RespostaRascunho>
type ModoRevisao = 'revisar' | 'classificar'

const DURACAO_TOAST_ABANDONO_MS = 5000

function alternarValor<T>(lista: T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((item) => item !== valor) : [...lista, valor]
}

function totalValidasDaSessao(
  sessao: Sessao,
  acervoMap: ReadonlyMap<string, Questao>,
): number {
  return sessao.ordem_questoes.filter((id) => {
    const questao = acervoMap.get(id)
    return questao !== undefined && questao.status !== 'anulada'
  }).length
}

async function montarResumoProva(
  acervo: Questao[],
  marcas: Record<string, MarcacaoErro[]>,
): Promise<ProvaHubResumo> {
  const acervoMap = new Map(acervo.map((questao) => [questao.id, questao]))
  const [abertasRaw, concluidasRaw] = await Promise.all([
    repositorio.getSessoesAbertas(USUARIO_DESENVOLVIMENTO),
    repositorio.getSessoesConcluidas(USUARIO_DESENVOLVIMENTO),
  ])

  const abertas = abertasRaw
    .filter((sessao) => sessao.tipo === 'prova_inteira' && sessao.status === 'aberta')
    .sort(
      (a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em),
    )

  let aberta: ProvaAbertaHub | null = null
  const sessaoAberta = abertas[0]
  if (sessaoAberta) {
    const rascunho = await repositorio.getRascunhoSessao(sessaoAberta.id)
    const ano = anoDaSessao(sessaoAberta, acervoMap)
    aberta = {
      sessao: sessaoAberta,
      ano,
      dia: diaDaSessao(sessaoAberta, acervoMap, ano),
      respondidas: Object.entries(rascunho?.respostas_json ?? {}).filter(([id]) => {
        const questao = acervoMap.get(id)
        return questao !== undefined && questao.status !== 'anulada'
      }).length,
      total: totalValidasDaSessao(sessaoAberta, acervoMap),
    }
  }

  const concluidas: ProvaConcluidaHub[] = await Promise.all(
    concluidasRaw
      .filter((sessao) => sessao.tipo === 'prova_inteira')
      .map(async (sessao: Sessao) => {
        const tentativas = await repositorio.getTentativasDaSessao(sessao.id)
        const acertos = tentativas.filter((tentativa) => tentativa.acertou).length
        const pendentes = tentativas.filter(
          (tentativa) =>
            !tentativa.acertou && (marcas[tentativa.questao_id]?.length ?? 0) === 0,
        ).length
        const ano = anoDaSessao(sessao, acervoMap)
        return {
          sessao,
          ano,
          dia: diaDaSessao(sessao, acervoMap, ano),
          total: totalValidasDaSessao(sessao, acervoMap),
          acertos,
          pendentes,
        }
      }),
  )
  concluidas.sort(
    (a, b) =>
      Date.parse(b.sessao.fim ?? b.sessao.inicio) -
      Date.parse(a.sessao.fim ?? a.sessao.inicio),
  )

  return { aberta, concluidas }
}

export function ProvaInteira({
  alvoSessaoId,
  onAlvoConsumido,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [abrindoAlvo, setAbrindoAlvo] = useState(false)
  const [alvoTratado, setAlvoTratado] = useState<string | null>(null)

  const [resumo, setResumo] = useState<ProvaHubResumo | null>(null)
  const [acervo, setAcervo] = useState<Questao[]>([])
  const [marcas, setMarcas] = useState<Record<string, MarcacaoErro[]>>({})
  const [idiomaPadrao, setIdiomaPadrao] = useState<IdiomaEstrangeiro>('en')
  const [versao, setVersao] = useState<string | null>(null)

  const [sheetAberta, setSheetAberta] = useState(false)
  const [sheetKey, setSheetKey] = useState(0)
  const [sheetFecharSignal, setSheetFecharSignal] = useState(0)
  const fecharSheet = useCallback(() => {
    setSheetAberta(false)
  }, [])

  const [sessao, setSessao] = useState<Sessao | null>(null)
  const [respostas, setRespostas] = useState<Respostas>({})
  const [posicao, setPosicao] = useState(0)
  const [agora, setAgora] = useState(() => Date.now())
  const [pausada, setPausada] = useState(false)
  const [pausaIniciadaEm, setPausaIniciadaEm] = useState<number | null>(null)
  const [tempoPausadoMs, setTempoPausadoMs] = useState(0)
  const [menuAberto, setMenuAberto] = useState(false)
  const [menuRenderizado, setMenuRenderizado] = useState(false)
  const menuTimerRef = useRef<number | null>(null)
  const menuRafRef = useRef<number | null>(null)
  const [confirmFecharSignal, setConfirmFecharSignal] = useState(0)
  const [direcaoQuestao, setDirecaoQuestao] = useState<'proxima' | 'anterior' | null>(null)
  const direcaoTimerRef = useRef<number | null>(null)
  const [confirmacao, setConfirmacao] = useState<'encerrar' | 'abandonar' | null>(null)
  const [processando, setProcessando] = useState(false)
  const [erroGravacao, setErroGravacao] = useState<string | null>(null)
  const [cronometroOculto, setCronometroOculto] = useState(false)
  const [mapaAberto, setMapaAberto] = useState(false)
  const [revisaoPosConclusao, setRevisaoPosConclusao] = useState(false)
  const [modoRevisao, setModoRevisao] = useState<ModoRevisao | null>(null)
  const [revisaoIds, setRevisaoIds] = useState<string[] | null>(null)
  const [posicaoRevisao, setPosicaoRevisao] = useState(0)
  const [toastAbandono, setToastAbandono] = useState<{
    id: number
    snapshot: SessaoExcluida
  } | null>(null)
  const fecharToastAbandono = useCallback(() => setToastAbandono(null), [])

  const scrollQuestaoRef = useRef<HTMLDivElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const alvoSessaoRef = useRef<string | null>(null)
  const concluindoRef = useRef(false)
  const concluirAutoRef = useRef<(auto: boolean) => void>(() => {})

  const atualizarResumo = useCallback(async () => {
    try {
      setResumo(await montarResumoProva(acervo, marcas))
    } catch {
      // Mantém o último resumo carregado; a carga completa mostra o erro.
    }
  }, [acervo, marcas])

  const mapaAcervo = useMemo(() => new Map(acervo.map((q) => [q.id, q])), [acervo])
  const acervoNovaProva = useMemo(
    () => selecionarUmaPorPosicao(acervo, idiomaPadrao),
    [acervo, idiomaPadrao],
  )

  const emSessao = sessao !== null && sessao.status === 'aberta'
  const concluida = sessao !== null && sessao.status === 'concluida'
  const emModoProva = emSessao || concluida

  const questoesSessao = useMemo(() => {
    if (!sessao) return []
    return sessao.ordem_questoes
      .map((id) => mapaAcervo.get(id))
      .filter((q): q is Questao => q !== undefined)
  }, [sessao, mapaAcervo])

  const questoesValidas = useMemo(
    () => questoesSessao.filter((questao) => questao.status !== 'anulada'),
    [questoesSessao],
  )

  const total = questoesSessao.length
  const indice = total > 0 ? Math.min(posicao, total - 1) : 0
  const questaoAtual = questoesSessao[indice] ?? null
  const anuladaAtual = questaoAtual?.status === 'anulada'
  const respostaAtual =
    questaoAtual && !anuladaAtual ? respostas[questaoAtual.id] : undefined
  const editavel = emSessao && !processando && !anuladaAtual

  const respondidas = useMemo(
    () =>
      questoesSessao.filter(
        (questao) => questao.status !== 'anulada' && respostas[questao.id] !== undefined,
      ).length,
    [questoesSessao, respostas],
  )

  const emRevisao = concluida && revisaoPosConclusao
  const emClassificacao = concluida && revisaoPosConclusao && modoRevisao === 'classificar'
  const questoesRevisao = useMemo(() => {
    if (!revisaoIds) return []
    const permitidas = new Set(revisaoIds)
    return questoesSessao.filter((questao) => permitidas.has(questao.id))
  }, [questoesSessao, revisaoIds])
  const totalRevisao = questoesRevisao.length
  const indiceRevisao =
    totalRevisao > 0 ? Math.min(posicaoRevisao, totalRevisao - 1) : 0
  const questaoRevisao = emRevisao ? (questoesRevisao[indiceRevisao] ?? null) : null

  const inicioMs = sessao ? Date.parse(sessao.inicio) : 0
  const agoraRelogioMs = concluida && sessao?.fim ? Date.parse(sessao.fim) : agora
  const anoAtual = sessao ? anoDaSessao(sessao, mapaAcervo) : null
  const diaAtual = sessao ? diaDaSessao(sessao, mapaAcervo, anoAtual) : 1
  const areasAtuais = useMemo(() => areasDoDia(anoAtual, diaAtual), [anoAtual, diaAtual])
  const secoesProva = useMemo(
    () => (sessao ? secoesDaProva(questoesSessao, anoAtual, diaAtual) : []),
    [sessao, questoesSessao, anoAtual, diaAtual],
  )
  const limiteMin = sessao ? tempoLimiteDaSessao(sessao, anoAtual, diaAtual) : 0
  const limiteMs = limiteMin * 60 * 1000
  const decorridoMs = sessao
    ? Math.max(0, agoraRelogioMs - inicioMs - tempoPausadoMs)
    : 0
  const restanteMs = Math.max(0, limiteMs - decorridoMs)
  const tempoRestanteSeg = Math.ceil(restanteMs / 1000)
  const tempoDecorridoSeg = Math.min(
    limiteMin * 60,
    Math.floor(decorridoMs / 1000),
  )
  const tempoLimiteSeg = limiteMin * 60
  const progressoTempo =
    limiteMs > 0 ? Math.min(100, Math.max(0, (decorridoMs / limiteMs) * 100)) : 0
  const fimSessaoMs = sessao?.fim ? Date.parse(sessao.fim) : agora
  const tempoSessaoMs = sessao
    ? Math.max(0, fimSessaoMs - inicioMs - tempoPausadoMs)
    : 0
  const larguraPosicao = `${String(total).length * 2 + 4}ch`

  const indiceRevisaoNaProva = questaoRevisao
    ? questoesSessao.findIndex((questao) => questao.id === questaoRevisao.id)
    : -1
  const indiceAtualMapa = indiceRevisaoNaProva >= 0 ? indiceRevisaoNaProva : indice

  const alternarCronometro = useCallback(() => {
    setCronometroOculto((valor) => !valor)
  }, [])

  const cronometroProva = (
    <button
      type="button"
      className={`prova__pill ${
        cronometroOculto ? 'prova__timer--oculto' : 'prova__timer'
      }`}
      aria-label={cronometroOculto ? 'Mostrar cronômetro' : 'Ocultar cronômetro'}
      aria-pressed={cronometroOculto}
      title={cronometroOculto ? 'Mostrar cronômetro' : 'Ocultar cronômetro'}
      onClick={alternarCronometro}
    >
      {cronometroOculto ? (
        <TimerOffIcon className="prova__timer-off-icon prova__timer-entrada" />
      ) : (
        <>
          <TimerIcon className="prova__pill-icon prova__timer-entrada" />
          <span className="prova__timer-value prova__timer-entrada" aria-hidden="true">
            {formatarRelogio(tempoRestanteSeg)}
          </span>
          <VisibilityOffIcon className="prova__timer-toggle prova__timer-entrada" />
        </>
      )}
    </button>
  )

  const fecharRevisao = useCallback(() => {
    setRevisaoPosConclusao(false)
    setModoRevisao(null)
    setRevisaoIds(null)
    setPosicaoRevisao(0)
  }, [])

  const fecharMenu = useCallback(() => {
    if (menuRafRef.current !== null) {
      cancelAnimationFrame(menuRafRef.current)
      menuRafRef.current = null
    }
    setMenuAberto(false)
    if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
    if (prefersReducedMotion()) {
      setMenuRenderizado(false)
      return
    }
    menuTimerRef.current = window.setTimeout(() => {
      menuTimerRef.current = null
      setMenuRenderizado(false)
    }, 120)
  }, [])

  const abrirMenu = useCallback(() => {
    if (menuTimerRef.current !== null) {
      window.clearTimeout(menuTimerRef.current)
      menuTimerRef.current = null
    }
    setMenuRenderizado(true)
    if (menuRafRef.current !== null) cancelAnimationFrame(menuRafRef.current)
    if (prefersReducedMotion()) {
      setMenuAberto(true)
      return
    }
    menuRafRef.current = requestAnimationFrame(() => {
      menuRafRef.current = null
      setMenuAberto(true)
    })
  }, [])

  useEffect(
    () => () => {
      if (menuTimerRef.current !== null) window.clearTimeout(menuTimerRef.current)
      if (menuRafRef.current !== null) cancelAnimationFrame(menuRafRef.current)
      if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
    },
    [],
  )

  const sairParaHub = useCallback(() => {
    fecharMenu()
    setSessao(null)
    setRespostas({})
    setPosicao(0)
    setMenuAberto(false)
    setMenuRenderizado(false)
    setPausada(false)
    setPausaIniciadaEm(null)
    setTempoPausadoMs(0)
    setConfirmacao(null)
    setErroGravacao(null)
    setProcessando(false)
    setMapaAberto(false)
    setRevisaoPosConclusao(false)
    setModoRevisao(null)
    setRevisaoIds(null)
    setPosicaoRevisao(0)
    concluindoRef.current = false
  }, [fecharMenu])

  const respostasValidas = useCallback((): Respostas => {
    const validas: Respostas = {}
    for (const questao of questoesSessao) {
      if (questao.status === 'anulada') continue
      const resposta = respostas[questao.id]
      if (resposta) validas[questao.id] = resposta
    }
    return validas
  }, [questoesSessao, respostas])

  const voltarAoHub = useCallback(async () => {
    if (processando) return
    const alvo = sessao
    const respostasFinais = respostasValidas()
    const posFinal = indice
    setProcessando(true)
    try {
      if (alvo) {
        // Desloca `inicio` pelo tempo de pausa dentro da prova para que o hub
        // mostre o restante travado correto (sem contar pausa nem tempo de hub).
        const inicioDeslocado = new Date(
          Date.parse(alvo.inicio) + tempoPausadoMs,
        ).toISOString()
        await Promise.all([
          repositorio.salvarRascunhoSessao(alvo.id, respostasFinais),
          repositorio.atualizarSessao(alvo.id, {
            posicao_atual: posFinal,
            inicio: inicioDeslocado,
          }),
        ])
      }
    } catch {
      // O salvamento contínuo já persistiu o essencial; segue para o hub.
    } finally {
      setProcessando(false)
    }
    sairParaHub()
    await atualizarResumo()
  }, [
    processando,
    sessao,
    respostasValidas,
    indice,
    tempoPausadoMs,
    sairParaHub,
    atualizarResumo,
  ])

  useEffect(() => {
    if (!menuRenderizado) return
    const naBordaDoGesto = (x: number) =>
      x < GESTURE_EDGE_PX || window.innerWidth - x < GESTURE_EDGE_PX
    let inicioFora = false
    let inicioNaBorda = false
    const aoPressionar = (event: PointerEvent) => {
      inicioNaBorda = naBordaDoGesto(event.clientX)
      inicioFora =
        menuRef.current !== null && !menuRef.current.contains(event.target as Node)
    }
    // Fecha no pointerup, não no pointerdown: encostar o dedo na borda para o
    // gesto de voltar fecharia o menu antes do backButton e o voltar sairia da prova.
    const fecharAoClicarFora = (event: PointerEvent) => {
      if (inicioNaBorda || !inicioFora || naBordaDoGesto(event.clientX)) return
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        fecharMenu()
      }
    }
    const aoTeclar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        fecharMenu()
      }
    }
    document.addEventListener('pointerdown', aoPressionar)
    document.addEventListener('pointerup', fecharAoClicarFora)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('pointerdown', aoPressionar)
      document.removeEventListener('pointerup', fecharAoClicarFora)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [menuRenderizado, fecharMenu])

  useEffect(() => {
    let ativo = true

    async function carregar() {
      setCarregando(true)
      setErroCarga(false)
      try {
        const [acervoCompleto, preferencias, marcacoes, versaoAtual] =
          await Promise.all([
            repositorio.getQuestoes(),
            repositorio.getPreferencias(USUARIO_DESENVOLVIMENTO),
            repositorio.getMarcacoesQuestao(USUARIO_DESENVOLVIMENTO),
            repositorio.getVersaoAcervoAtual(),
          ])
        const marcasMap = Object.fromEntries(
          marcacoes.map((item) => [item.questao_id, item.marcacoes]),
        )
        const resumoCarregado = await montarResumoProva(acervoCompleto, marcasMap)
        if (!ativo) return

        setAcervo(acervoCompleto)
        setMarcas(marcasMap)
        setIdiomaPadrao(preferencias?.idioma_padrao ?? 'en')
        setVersao(versaoAtual)
        setResumo(resumoCarregado)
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
  }, [recarregar])

  useEffect(() => {
    onSessionModeChange?.(emModoProva)
    return () => onSessionModeChange?.(false)
  }, [emModoProva, onSessionModeChange])

  useEffect(() => {
    if (emModoProva) window.scrollTo(0, 0)
  }, [emModoProva])

  useEffect(() => {
    if (!emSessao || pausada) return
    const id = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [emSessao, pausada, sessao?.id])

  useEffect(() => {
    const el = scrollQuestaoRef.current
    if (el) el.scrollTop = 0
  }, [indice])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    onRegisterBackHandler(() => {
      if (sheetAberta) {
        setSheetFecharSignal((valor) => valor + 1)
        return true
      }
      if (menuRenderizado) {
        fecharMenu()
        return true
      }
      if (pausada) return true
      if (mapaAberto) {
        setMapaAberto(false)
        return true
      }
      if (confirmacao !== null) {
        setConfirmFecharSignal((valor) => valor + 1)
        return true
      }
      if (concluida) {
        if (revisaoPosConclusao) {
          fecharRevisao()
          return true
        }
        sairParaHub()
        void atualizarResumo()
        return true
      }
      if (emSessao) {
        void voltarAoHub()
        return true
      }
      return false
    })
    return () => onRegisterBackHandler(null)
  }, [
    onRegisterBackHandler,
    sheetAberta,
    menuRenderizado,
    fecharMenu,
    pausada,
    mapaAberto,
    confirmacao,
    concluida,
    revisaoPosConclusao,
    fecharRevisao,
    emSessao,
    sairParaHub,
    atualizarResumo,
    voltarAoHub,
  ])

  function abrirNovaProva() {
    if (resumo?.aberta) return
    setSheetKey((valor) => valor + 1)
    setSheetAberta(true)
  }

  async function abrirSessaoNoHub(sessaoId: string) {
    if (processando) return
    setProcessando(true)
    setErroGravacao(null)
    try {
      const alvo = await repositorio.getSessao(sessaoId)
      if (!alvo) {
        setErroGravacao('Prova não encontrada.')
        return
      }
      setMapaAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      fecharMenu()
      setMenuRenderizado(false)
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      setConfirmacao(null)
      setCronometroOculto(false)
      if (alvo.status === 'aberta') {
        const rascunho = await repositorio.getRascunhoSessao(alvo.id)
        const pos = Math.max(
          0,
          Math.min(alvo.posicao_atual, Math.max(0, alvo.ordem_questoes.length - 1)),
        )
        // Tempo passado fora da prova (no hub) não conta: desloca `inicio` pelo
        // intervalo entre a saída (`atualizado_em`) e a retomada.
        const saidaMs = Date.parse(alvo.atualizado_em)
        const pausaForaMs =
          Number.isFinite(saidaMs) ? Math.max(0, Date.now() - saidaMs) : 0
        const inicioDeslocado = new Date(
          Date.parse(alvo.inicio) + pausaForaMs,
        ).toISOString()
        const atualizada = await repositorio.atualizarSessao(alvo.id, {
          posicao_atual: pos,
          inicio: inicioDeslocado,
        })
        setSessao(atualizada)
        setRespostas(rascunho?.respostas_json ?? {})
        setPosicao(pos)
        setAgora(Date.now())
        return
      }
      if (alvo.status === 'concluida') {
        const tentativas = await repositorio.getTentativasDaSessao(alvo.id)
        const respostasConcluidas: Respostas = {}
        for (const tentativa of tentativas) {
          respostasConcluidas[tentativa.questao_id] = {
            alternativa: tentativa.alternativa_escolhida,
            chutei: tentativa.chutei,
            confirmada: true,
          }
        }
        setSessao(alvo)
        setRespostas(respostasConcluidas)
        setPosicao(0)
        setAgora(Date.now())
      }
    } catch {
      setErroGravacao('Não foi possível abrir a prova.')
    } finally {
      setProcessando(false)
    }
  }

  const chaveAlvoSessao = alvoSessaoId ? `sessao:${alvoSessaoId}` : null
  const alvoPendente =
    chaveAlvoSessao !== null && alvoTratado !== chaveAlvoSessao

  useEffect(() => {
    if (!alvoSessaoId || !chaveAlvoSessao || carregando || erroCarga) return
    if (alvoSessaoRef.current === chaveAlvoSessao) return
    alvoSessaoRef.current = chaveAlvoSessao
    setAlvoTratado(chaveAlvoSessao)
    setAbrindoAlvo(true)
    onAlvoConsumido?.()
    void abrirSessaoNoHub(alvoSessaoId).finally(() => setAbrindoAlvo(false))
    // abrirSessaoNoHub é recriada a cada render; o ref evita repetir a abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvoSessaoId, chaveAlvoSessao, carregando, erroCarga, onAlvoConsumido])

  async function iniciarProva(dados: DadosNovaProva): Promise<boolean> {
    if (dados.ordemQuestoes.length === 0) return false
    try {
      const criada = await repositorio.criarSessao({
        usuario_id: USUARIO_DESENVOLVIMENTO,
        tipo: 'prova_inteira',
        idioma_texto: idiomaPadrao,
        filtros_json: {
          tipo: 'prova_inteira',
          ano: dados.ano,
          edicao: dados.edicao,
        },
        versao_acervo: versao ?? '',
        tempo_limite_min: dados.tempoLimiteMin,
      })
      const atualizada = await repositorio.atualizarSessao(criada.id, {
        ordem_questoes: dados.ordemQuestoes,
        posicao_atual: 0,
      })
      setSheetFecharSignal((valor) => valor + 1)
      setSessao(atualizada)
      setRespostas({})
      setPosicao(0)
      fecharMenu()
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      setConfirmacao(null)
      setErroGravacao(null)
      setCronometroOculto(false)
      setMapaAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setAgora(Date.now())
      void atualizarResumo()
      return true
    } catch {
      return false
    }
  }

  function irPara(alvo: number, porTeclado = false) {
    if (total === 0 || processando) return
    const proximo = Math.max(0, Math.min(alvo, total - 1))
    if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
    if (proximo === indice || porTeclado || prefersReducedMotion()) {
      setDirecaoQuestao(null)
    } else {
      setDirecaoQuestao(proximo > indice ? 'proxima' : 'anterior')
      direcaoTimerRef.current = window.setTimeout(() => setDirecaoQuestao(null), 180)
    }
    setConfirmacao(null)
    setPosicao(proximo)
    if (sessao && sessao.status === 'aberta') {
      void repositorio
        .atualizarSessao(sessao.id, { posicao_atual: proximo })
        .catch(() => setErroGravacao('Não foi possível salvar a posição.'))
    }
  }

  function guardarRespostas(proximas: Respostas) {
    if (!sessao || sessao.status !== 'aberta') return
    void Promise.all([
      repositorio.salvarRascunhoSessao(sessao.id, proximas),
      repositorio.atualizarSessao(sessao.id, { posicao_atual: indice }),
    ])
      .then(() => setErroGravacao(null))
      .catch(() =>
        setErroGravacao('Não foi possível salvar automaticamente. Tente novamente.'),
      )
  }

  function aoTocarAlternativa(questaoId: string, letra: string) {
    if (processando || anuladaAtual) return
    const anterior = respostas[questaoId]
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

  function alternarChutei(questaoId: string) {
    if (processando || anuladaAtual) return
    const atual = respostas[questaoId]
    if (!atual) return
    const proximas: Respostas = {
      ...respostas,
      [questaoId]: { ...atual, chutei: !atual.chutei },
    }
    setRespostas(proximas)
    guardarRespostas(proximas)
  }

  function alternarMarca(questaoId: string, marcacao: MarcacaoErro) {
    const proximas = alternarValor(marcas[questaoId] ?? [], marcacao)
    setMarcas((atual) => ({ ...atual, [questaoId]: proximas }))
    void repositorio
      .salvarMarcacaoQuestao(USUARIO_DESENVOLVIMENTO, questaoId, proximas, 'pessoa')
      .then(() => setErroGravacao(null))
      .catch(() => setErroGravacao('Não foi possível salvar a marcação.'))
  }

  function irParaRevisao(alvo: number) {
    if (totalRevisao === 0 || processando) return
    setPosicaoRevisao(Math.max(0, Math.min(alvo, totalRevisao - 1)))
  }

  function abrirRevisaoErros(modo: ModoRevisao) {
    const erros = questoesSessao.filter((questao) => {
      if (questao.status === 'anulada') return false
      const resposta = respostas[questao.id]
      return resposta !== undefined && questao.correta !== resposta.alternativa
    })
    if (erros.length === 0) return
    const indiceInicial =
      modo === 'classificar'
        ? erros.findIndex((questao) => (marcas[questao.id]?.length ?? 0) === 0)
        : 0
    setRevisaoIds(erros.map((questao) => questao.id))
    setPosicaoRevisao(indiceInicial >= 0 ? indiceInicial : 0)
    setModoRevisao(modo)
    setRevisaoPosConclusao(true)
  }

  function pausarProva() {
    const momento = Date.now()
    fecharMenu()
    setAgora(momento)
    setPausaIniciadaEm(momento)
    setPausada(true)
  }

  function retomarProva() {
    const momento = Date.now()
    if (pausaIniciadaEm !== null) {
      setTempoPausadoMs((atual) => atual + (momento - pausaIniciadaEm))
    }
    setPausaIniciadaEm(null)
    setAgora(momento)
    setPausada(false)
  }

  async function registrarTentativas(sessaoId: string, respostasFinais: Respostas) {
    const momento = new Date().toISOString()
    await Promise.all(
      Object.entries(respostasFinais).map(async ([id, resposta]) => {
        const questao = mapaAcervo.get(id)
        if (!questao || questao.status === 'anulada') return
        await repositorio.registrarTentativa({
          usuario_id: USUARIO_DESENVOLVIMENTO,
          sessao_id: sessaoId,
          questao_id: id,
          alternativa_escolhida: resposta.alternativa,
          acertou: questao.correta === resposta.alternativa,
          chutei: resposta.chutei,
          marcacoes_erro: marcas[id] ?? [],
          respondida_em: momento,
        })
      }),
    )
  }

  async function concluir(auto: boolean) {
    if (!sessao || processando || concluindoRef.current) return
    const alvo = sessao
    const respostasFinais = respostasValidas()
    const posFinal = indice
    setConfirmacao(null)
    fecharMenu()
    setProcessando(true)
    setErroGravacao(null)
    concluindoRef.current = true
    try {
      await Promise.all([
        repositorio.salvarRascunhoSessao(alvo.id, respostasFinais),
        repositorio.atualizarSessao(alvo.id, { posicao_atual: posFinal }),
      ])
      await registrarTentativas(alvo.id, respostasFinais)
      await repositorio.concluirSessao(alvo.id)
      let finalizada: Sessao | null = null
      try {
        finalizada = await repositorio.getSessao(alvo.id)
      } catch {
        finalizada = null
      }
      setSessao(
        finalizada ?? { ...alvo, status: 'concluida', fim: new Date().toISOString() },
      )
      setRespostas(respostasFinais)
      setPosicao(posFinal)
      fecharMenu()
      setMenuRenderizado(false)
      setPausada(false)
      setPausaIniciadaEm(null)
      setConfirmacao(null)
      setMapaAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setAgora(Date.now())
      void atualizarResumo()
    } catch {
      concluindoRef.current = false
      setErroGravacao(
        auto
          ? 'O tempo terminou, mas não foi possível encerrar a prova. Tente novamente.'
          : 'Não foi possível encerrar a prova. Nenhuma tentativa foi perdida.',
      )
    } finally {
      setProcessando(false)
    }
  }

  async function abandonar() {
    if (!sessao || processando) return
    setConfirmacao(null)
    if (respondidas === 0) {
      await voltarAoHub()
      return
    }
    const alvo = sessao
    fecharMenu()
    setProcessando(true)
    setErroGravacao(null)
    try {
      await repositorio.salvarRascunhoSessao(alvo.id, respostasValidas())
      const snapshot = await repositorio.excluirSessao(alvo.id)
      setToastAbandono({ id: Date.now(), snapshot })
      sairParaHub()
      await atualizarResumo()
    } catch {
      setErroGravacao('Não foi possível abandonar a prova.')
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
      setPosicao(
        Math.max(
          0,
          Math.min(
            restaurada.posicao_atual,
            Math.max(0, restaurada.ordem_questoes.length - 1),
          ),
        ),
      )
      fecharMenu()
      setMenuRenderizado(false)
      setPausada(false)
      setPausaIniciadaEm(null)
      setTempoPausadoMs(0)
      setConfirmacao(null)
      setCronometroOculto(false)
      setMapaAberto(false)
      setRevisaoPosConclusao(false)
      setModoRevisao(null)
      setRevisaoIds(null)
      setPosicaoRevisao(0)
      setAgora(Date.now())
      void atualizarResumo()
    } catch {
      setErroGravacao('Não foi possível desfazer o abandono.')
    } finally {
      setProcessando(false)
    }
  }

  useEffect(() => {
    concluirAutoRef.current = concluir
  })

  useEffect(() => {
    if (!emSessao || pausada || processando || concluindoRef.current) return
    if (restanteMs > 0) return
    const id = window.setTimeout(() => {
      concluirAutoRef.current(true)
    }, 0)
    return () => window.clearTimeout(id)
  }, [emSessao, pausada, processando, restanteMs])

  return (
    <section
      className={`screen prova${emModoProva ? ' prova--sessao' : ''}`}
      aria-label="Prova Inteira"
    >
      {concluida && !emRevisao && !mapaAberto ? (
        <ConclusaoSessao
          questoes={questoesValidas}
          respostas={respostas}
          marcas={marcas}
          tempoMs={tempoSessaoMs}
          titulo="Conclusão da prova"
          contexto={contextoProva(anoAtual, diaAtual)}
          tituloRevisao="Revisão pós-prova"
          ariaResumo="Resumo geral da prova"
          tituloDesempenho="Desempenho por área"
          agrupamento="disciplina"
          ordemGrupos={areasAtuais}
          mostrarTri
          ano={anoAtual}
          onVoltar={() => {
            sairParaHub()
            void atualizarResumo()
          }}
          onVerMapa={() => setMapaAberto(true)}
          onRevisar={() => abrirRevisaoErros('revisar')}
          onClassificarErros={() => abrirRevisaoErros('classificar')}
        />
      ) : mapaAberto ? (
        <MapaSessao
          questoes={questoesSessao}
          respostas={respostas}
          indiceAtual={indiceAtualMapa}
          respondidas={respondidas}
          cronometro={cronometroProva}
          titulo="Mapa da prova"
          variante="prova"
          secoes={secoesProva}
          revelada={concluida}
          onVoltar={() => setMapaAberto(false)}
          onIrPara={(destino) => {
            setMapaAberto(false)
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
      ) : emRevisao ? (
        <QuestaoCorrigida
          questao={questaoRevisao}
          resposta={questaoRevisao ? respostas[questaoRevisao.id] : undefined}
          marcas={questaoRevisao ? (marcas[questaoRevisao.id] ?? []) : []}
          indice={indiceRevisao}
          total={totalRevisao}
          classificando={emClassificacao}
          processando={processando}
          erro={erroGravacao}
          onVoltar={fecharRevisao}
          onAnterior={() => irParaRevisao(indiceRevisao - 1)}
          onProxima={() => {
            if (emClassificacao && indiceRevisao >= totalRevisao - 1) {
              fecharRevisao()
              return
            }
            irParaRevisao(indiceRevisao + 1)
          }}
          onAbrirMapa={() => setMapaAberto(true)}
          onAlternarMarca={(marcacao) => {
            if (questaoRevisao) alternarMarca(questaoRevisao.id, marcacao)
          }}
        />
      ) : emSessao ? (
        <>
          <div
            className={`study__session-frame${
              pausada ? ' study__session-frame--pausada' : ''
            }`}
          >
            <header className="study__question-topbar prova__topbar">
              <button
                type="button"
                className="study__question-back"
                aria-label="Voltar"
                disabled={processando}
                onClick={() => void voltarAoHub()}
              >
                <ArrowBackIcon className="study__question-back-icon" />
              </button>

              {questaoAtual ? (
                <button
                  type="button"
                  className="prova__pill prova__mapa"
                  aria-label={`Abrir mapa da prova, questão ${indice + 1} de ${total}`}
                  aria-expanded={mapaAberto}
                  onClick={() => setMapaAberto(true)}
                >
                  <GridIcon className="prova__pill-icon" />
                  <span style={{ minWidth: larguraPosicao }}>
                    {indice + 1} de {total}
                  </span>
                </button>
              ) : null}

              <span className="study__position-spacer" aria-hidden="true" />

              {cronometroProva}

              <div className="study__menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="study__more-button prova__more"
                  aria-label="Mais opções da prova"
                  aria-expanded={menuAberto}
                  aria-haspopup="menu"
                  onClick={() => {
                    if (menuRenderizado && menuAberto) fecharMenu()
                    else abrirMenu()
                  }}
                >
                  <MoreHorizontalIcon className="study__question-action-icon study__more-icon" />
                </button>
                {menuRenderizado ? (
                  <div
                    className="study__menu study__menu--session"
                    data-state={menuAberto ? 'open' : 'closed'}
                    role="menu"
                    aria-label="Opções da prova"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="study__menu-item"
                      disabled={processando}
                      onClick={() => {
                        pausarProva()
                      }}
                    >
                      <PauseCircleIcon className="study__menu-icon" />
                      <span>Pausar e bloquear</span>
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

                  <article className="study__question-card prova__question-card">
                    <EnunciadoFormatado texto={questaoAtual.contexto} comando />
                  </article>

                  {anuladaAtual ? (
                    <p className="prova__annulada" role="note">
                      <AlertIcon filled={false} className="prova__annulada-icon" />
                      <span>
                        {questaoAtual.mensagem_anulacao ?? 'Questão anulada.'}
                      </span>
                    </p>
                  ) : null}

                  <ul
                    className={`study__options${
                      anuladaAtual ? ' prova__options--anulada' : ''
                    }`}
                  >
                    {questaoAtual.alternativas.map((alternativa) => {
                      const escolhida =
                        !anuladaAtual &&
                        respostaAtual?.alternativa === alternativa.letra
                      const classes = [
                        'study__option',
                        escolhida ? 'study__option--on' : '',
                        anuladaAtual ? 'study__option--blocked' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')
                      return (
                        <li key={alternativa.letra}>
                          <button
                            type="button"
                            className={classes}
                            aria-pressed={escolhida}
                            disabled={!editavel}
                            onClick={() =>
                              aoTocarAlternativa(questaoAtual.id, alternativa.letra)
                            }
                          >
                            <span className="study__option-letter">
                              {alternativa.letra}
                            </span>
                            <span className="study__option-text">
                              <TextoInline
                                texto={alternativa.texto}
                                prefixo={`opt-${alternativa.letra}`}
                              />
                            </span>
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
                </main>

                <footer className="study__question-footer prova__footer">
                  <button
                    type="button"
                    className="study__footer-button study__footer-button--answer"
                    disabled={indice === 0 || processando}
                    onClick={(event) => irPara(indice - 1, event.detail === 0)}
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    className="study__footer-button study__footer-button--next"
                    aria-label={
                      indice >= total - 1 ? 'Concluir prova' : undefined
                    }
                    disabled={processando || total === 0}
                    onClick={(event) => {
                      if (indice >= total - 1) {
                        setConfirmacao('encerrar')
                      } else {
                        irPara(indice + 1, event.detail === 0)
                      }
                    }}
                  >
                    {indice >= total - 1 ? 'Concluir' : 'Próxima questão'}
                  </button>
                </footer>
              </>
            ) : (
              <div className="study__question-scroll">
                <div className="study__empty">
                  <p className="study__empty-title">Esta prova não tem questões</p>
                  <p className="study__auxiliary">
                    A sessão não tem questões no acervo atual.
                  </p>
                </div>
              </div>
            )}
          </div>

          {pausada ? (
            <PausaOverlay
              indice={indice}
              total={total}
              tempo={`${formatarRelogio(tempoDecorridoSeg)} de ${formatarRelogio(
                tempoLimiteSeg,
              )}`}
              titulo="Prova pausada"
              rotuloSlider="Deslize para retomar a prova"
              progressoTempo={progressoTempo}
              onRetomar={retomarProva}
            />
          ) : null}
        </>
      ) : (
        <>
          {erroGravacao ? (
            <p className="prova__hub-error" role="alert">
              {erroGravacao}
            </p>
          ) : null}
          <ProvaInteiraHub
            resumo={resumo}
            carregando={carregando || alvoPendente || abrindoAlvo}
            erro={erroCarga}
            onTentarNovamente={() => setRecarregar((valor) => valor + 1)}
            onRetomar={(sessaoId) => void abrirSessaoNoHub(sessaoId)}
            onNovaProva={abrirNovaProva}
            onAbrirConcluida={(sessaoId) => void abrirSessaoNoHub(sessaoId)}
          />
        </>
      )}

      {sheetAberta ? (
        <NovaProvaSheet
          key={sheetKey}
          acervo={acervoNovaProva}
          closeSignal={sheetFecharSignal}
          onClose={fecharSheet}
          onIniciar={iniciarProva}
        />
      ) : null}

      {confirmacao === 'encerrar' ? (
        <ConfirmDialog
          title="Concluir prova?"
          message={`Concluir grava ${respondidas} tentativa${
            respondidas === 1 ? '' : 's'
          } definitiva${
            respondidas === 1 ? '' : 's'
          } e libera o gabarito completo.`}
          closeSignal={confirmFecharSignal}
          confirmLabel="Concluir"
          cancelLabel="Cancelar"
          onConfirm={() => void concluir(false)}
          onCancel={() => setConfirmacao(null)}
        />
      ) : null}

      {confirmacao === 'abandonar' ? (
        <ConfirmDialog
          title={respondidas === 0 ? 'Prova sem respostas' : 'Abandonar prova?'}
          message={
            respondidas === 0
              ? 'Sem nenhuma resposta marcada, a prova continua como rascunho retomável ao voltar para o hub.'
              : 'Abandonar encerra a sessão em aberto e apaga ela permanentemente'
          }
          closeSignal={confirmFecharSignal}
          confirmLabel={respondidas === 0 ? 'Voltar ao hub' : 'Abandonar'}
          cancelLabel="Cancelar"
          destructive={respondidas > 0}
          onConfirm={() => void abandonar()}
          onCancel={() => setConfirmacao(null)}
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
