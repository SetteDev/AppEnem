import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  getUltimaTentativaAcerto,
  getUltimaTentativaErrada,
  repositorio,
  USUARIO_DESENVOLVIMENTO,
} from '../data'
import type { MarcacaoErro, Questao, RespostaRascunho, Revisao } from '../data'
import type { NavigationTarget, RouteId } from '../nav/routes'
import type { BackHandler } from '../nav/useNavigation'
import { Button } from './Button'
import { Contador } from './Contador'
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronIcon,
  FilterIcon,
  HourglassIcon,
  SubjectIcon,
} from './icons'
import { CadernoRevisao, type ModoRevisaoCaderno } from './CadernoRevisao'
import { prefersReducedMotion } from './sheetDrag'
import { QuestaoRevisada } from './QuestaoRevisada'
import { carenciaDe, proximaRevisaoEm } from './marcacoes'
import {
  SheetDetalheRevisao,
  SheetFiltros,
  type FiltrosAplicados,
  type GrupoCaderno,
} from './CadernoSheets'
import './CadernoDeErros.css'

export type AlvoRevisaoCaderno =
  | { tipo: 'vencidas'; origem?: 'inicio' }
  | { tipo: 'questao'; questaoId: string; origem?: 'inicio' }

type Props = {
  alvoRevisao?: AlvoRevisaoCaderno | null
  origemInicioProgresso?: boolean
  onAlvoConsumido?: () => void
  onNavigate?: (id: RouteId, target?: NavigationTarget) => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type ListaCaderno = 'vencidas' | 'proximas' | 'revisadas'

type ItemCaderno = {
  revisao: Revisao
  questao: Questao | null
  diasAtraso: number
  diasRestantes: number
}

const TAGS_CURTAS: Record<string, string> = {
  'Atenção/Conta': 'Atenção',
  'Conteúdo': 'Conteúdo',
  'Distrator/Interpretação': 'Distrator',
}

const DIA_MS = 86400000

function diasAtrasoDe(iso: string, agora: number) {
  return Math.max(0, Math.floor((agora - new Date(iso).getTime()) / DIA_MS))
}

function diasRestantesDe(iso: string, agora: number) {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - agora) / DIA_MS))
}

function textoAtraso(dias: number) {
  if (dias === 0) return 'Hoje'
  return `${dias}d atrasada`
}

function textoProximo(dias: number) {
  return dias === 0 ? 'Hoje' : `Em ${dias}d`
}

function tituloItem(item: ItemCaderno) {
  const base = item.questao?.subarea ?? 'Questão'
  return item.questao ? `${base} · ENEM ${item.questao.ano}` : base
}

function rotuloRevisadas(total: number) {
  return `quest${total === 1 ? 'ão' : 'ões'} já revisada${total === 1 ? '' : 's'}`
}

function dataCurta(iso: string) {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return ''
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}`
}

function tagCurta(marcacao: string) {
  return TAGS_CURTAS[marcacao] ?? marcacao
}

function areaDaQuestao(questao: Questao | null): string | null {
  if (!questao) return null
  const texto = `${questao.area} ${questao.disciplina}`.toLowerCase()
  if (texto.includes('matem')) return 'Matemática'
  if (texto.includes('natureza') || texto.includes('fís') || texto.includes('quím') || texto.includes('biol'))
    return 'Natureza'
  if (texto.includes('human')) return 'Humanas'
  if (texto.includes('lingu')) return 'Linguagens'
  return null
}

function IconeArea({ questao }: { questao: Questao | null }) {
  if (!questao) return null
  if (questao.subarea.toLowerCase().includes('hist')) {
    return <HourglassIcon className="caderno__item-icon" />
  }
  return <SubjectIcon disciplina={questao.disciplina} className="caderno__item-icon" />
}

export function CadernoDeErros({
  alvoRevisao,
  origemInicioProgresso = false,
  onAlvoConsumido,
  onNavigate,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const [revisoes, setRevisoes] = useState<Revisao[] | null>(null)
  const [questoes, setQuestoes] = useState<Questao[] | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [lista, setLista] = useState<ListaCaderno | null>(null)
  const [agora, setAgora] = useState(() => Date.now())
  const [filtros, setFiltros] = useState<FiltrosAplicados | null>(null)
  const [filtrosAberto, setFiltrosAberto] = useState(false)
  const [filtrosFecharSignal, setFiltrosFecharSignal] = useState(0)
  const [detalhe, setDetalhe] = useState<ItemCaderno | null>(null)
  const [detalheFecharSignal, setDetalheFecharSignal] = useState(0)
  const [revisaoFluxo, setRevisaoFluxo] = useState<{
    modo: ModoRevisaoCaderno
    questoes: Questao[]
    marcas: Record<string, MarcacaoErro[]>
    respostas: Record<string, RespostaRascunho>
  } | null>(null)
  const [questaoRevisada, setQuestaoRevisada] = useState<{
    questao: Questao
    chutei: boolean
  } | null>(null)
  const recargaIdRef = useRef(0)
  const alvoRevisaoRef = useRef<string | null>(null)
  const [alvoTratado, setAlvoTratado] = useState<string | null>(null)
  const [origemInicioFluxo, setOrigemInicioFluxo] = useState(false)
  const listaRef = useRef<HTMLUListElement | null>(null)
  const posicoesListaRef = useRef<Map<string, number> | null>(null)
  const flipTimerRef = useRef<number | null>(null)

  const recarregarDados = useCallback(async (silencioso = false) => {
    const recargaId = ++recargaIdRef.current
    if (!silencioso) {
      setCarregando(true)
      setErro(false)
    }
    try {
      const [revisoesCarregadas, questoesCarregadas] = await Promise.all([
        repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO),
        repositorio.getQuestoes(),
      ])
      if (recargaId !== recargaIdRef.current) return
      setRevisoes(revisoesCarregadas)
      setQuestoes(questoesCarregadas)
      setAgora(Date.now())
    } catch {
      if (recargaId === recargaIdRef.current) setErro(true)
    } finally {
      if (recargaId === recargaIdRef.current && !silencioso) setCarregando(false)
    }
  }, [])

  useEffect(() => {
    let ativo = true

    async function carregar() {
      setCarregando(true)
      setErro(false)
      try {
        const [revisoesCarregadas, questoesCarregadas] = await Promise.all([
          repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO),
          repositorio.getQuestoes(),
        ])
        if (ativo) {
          setRevisoes(revisoesCarregadas)
          setQuestoes(questoesCarregadas)
          setAgora(Date.now())
        }
      } catch {
        if (ativo) setErro(true)
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [recarregar])

  const emFluxo = revisaoFluxo !== null
  const emLeitura = questaoRevisada !== null

  const sairDoFluxo = useCallback(() => {
    const voltarAoInicio = origemInicioFluxo
    setOrigemInicioFluxo(false)
    setRevisaoFluxo(null)
    if (voltarAoInicio) {
      onNavigate?.('inicio')
      return
    }
    void recarregarDados()
  }, [onNavigate, origemInicioFluxo, recarregarDados])

  useEffect(() => {
    onSessionModeChange?.(lista !== null || emFluxo || emLeitura)
    return () => onSessionModeChange?.(false)
  }, [lista, emFluxo, emLeitura, onSessionModeChange])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    const temOverlay = detalhe !== null || filtrosAberto
    if (!lista && !emFluxo && !emLeitura && !temOverlay) {
      if (origemInicioProgresso) {
        onRegisterBackHandler(() => {
          onNavigate?.('inicio', { tipo: 'inicio_progresso' })
          return true
        })
        return () => onRegisterBackHandler(null)
      }
      onRegisterBackHandler(null)
      return
    }
    onRegisterBackHandler(() => {
      if (detalhe) {
        setDetalheFecharSignal((valor) => valor + 1)
        return true
      }
      if (filtrosAberto) {
        setFiltrosFecharSignal((valor) => valor + 1)
        return true
      }
      if (emLeitura) {
        setQuestaoRevisada(null)
        return true
      }
      if (emFluxo) {
        sairDoFluxo()
        return true
      }
      setLista(null)
      setFiltros(null)
      return true
    })
    return () => onRegisterBackHandler(null)
  }, [
    lista,
    emFluxo,
    emLeitura,
    detalhe,
    filtrosAberto,
    origemInicioProgresso,
    onNavigate,
    onRegisterBackHandler,
    sairDoFluxo,
  ])

  const dados = useMemo(() => {
    const porId = new Map<string, Questao>()
    for (const questao of questoes ?? []) porId.set(questao.id, questao)

    const vencidas: ItemCaderno[] = []
    const proximas: ItemCaderno[] = []
    const revisadas: ItemCaderno[] = []
    const semClassificacao: ItemCaderno[] = []
    let semClassificacaoTotal = 0

    for (const revisao of revisoes ?? []) {
      const item: ItemCaderno = {
        revisao,
        questao: porId.get(revisao.questao_id) ?? null,
        diasAtraso: diasAtrasoDe(revisao.proxima_revisao_em, agora),
        diasRestantes: diasRestantesDe(revisao.proxima_revisao_em, agora),
      }
      if (revisao.status === 'fora_da_fila') {
        revisadas.push(item)
      } else if (revisao.status === 'sem_classificacao') {
        semClassificacaoTotal++
        if (item.questao) semClassificacao.push(item)
      } else if (item.diasAtraso > 0 || Date.parse(revisao.proxima_revisao_em) <= agora) {
        vencidas.push(item)
      } else {
        proximas.push(item)
      }
    }

    vencidas.sort((a, b) => b.diasAtraso - a.diasAtraso)
    proximas.sort(
      (a, b) =>
        Date.parse(a.revisao.proxima_revisao_em) - Date.parse(b.revisao.proxima_revisao_em),
    )

    return {
      vencidas,
      proximas,
      revisadas,
      semClassificacao,
      semClassificacaoTotal,
      maisAntiga: vencidas[0]?.diasAtraso ?? 0,
      proximaEm: proximas[0] ? Math.max(1, proximas[0].diasRestantes) : 0,
    }
  }, [revisoes, questoes, agora])

  const totalVencidas = dados.vencidas.length
  const totalProximas = dados.proximas.length
  const totalRevisadas = dados.revisadas.length
  const tudoEmDia = totalVencidas === 0 && dados.semClassificacaoTotal === 0

  const itensBase =
    lista === 'proximas'
      ? dados.proximas
      : lista === 'revisadas'
        ? dados.revisadas
        : dados.vencidas

  const itensDaLista = useMemo(() => {
    if (!filtros) return itensBase
    const filtrados = itensBase.filter((item) => {
      if (filtros.motivos.length > 0) {
        const temMotivo = item.revisao.marcacoes.some((m) => filtros.motivos.includes(m))
        if (!temMotivo) return false
      }
      if (filtros.areas.length > 0) {
        const area = areaDaQuestao(item.questao)
        if (!area || !filtros.areas.includes(area)) return false
      }
      return true
    })
    if (filtros.ordenar === 'recentes') {
      if (lista === 'vencidas') {
        return [...filtrados].sort(
          (a, b) =>
            Date.parse(b.revisao.ultima_resposta_em) - Date.parse(a.revisao.ultima_resposta_em),
        )
      }
      if (lista === 'proximas') {
        return [...filtrados].sort(
          (a, b) =>
            Date.parse(b.revisao.proxima_revisao_em) - Date.parse(a.revisao.proxima_revisao_em),
        )
      }
      return [...filtrados].sort(
        (a, b) =>
          Date.parse(a.revisao.ultima_resposta_em) - Date.parse(b.revisao.ultima_resposta_em),
      )
    }
    return filtrados
  }, [itensBase, filtros, lista])

  const capturarPosicoesLista = useCallback(() => {
    const mapa = new Map<string, number>()
    document.querySelectorAll<HTMLElement>('.caderno [data-questao-id]').forEach((el) => {
      const id = el.dataset.questaoId
      if (id) mapa.set(id, el.getBoundingClientRect().top)
    })
    posicoesListaRef.current = mapa.size > 0 ? mapa : null
  }, [])

  // Reordenação por FLIP (lista "Ver todas" e mini-cards do hub): só transform.
  useLayoutEffect(() => {
    const antigas = posicoesListaRef.current
    posicoesListaRef.current = null
    if (!antigas || prefersReducedMotion()) return
    const animados: HTMLElement[] = []
    document.querySelectorAll<HTMLElement>('.caderno [data-questao-id]').forEach((el) => {
      const id = el.dataset.questaoId
      if (!id) return
      const antes = antigas.get(id)
      if (antes === undefined) return
      const delta = antes - el.getBoundingClientRect().top
      if (Math.abs(delta) < 1) return
      el.style.transition = 'none'
      el.style.transform = `translateY(${delta}px)`
      el.style.zIndex = '1'
      animados.push(el)
    })
    if (animados.length === 0) return
    const raf = requestAnimationFrame(() => {
      for (const el of animados) {
        el.style.transition = 'transform var(--motion-medium) var(--ease-out)'
        el.style.transform = ''
      }
    })
    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current)
    flipTimerRef.current = window.setTimeout(() => {
      flipTimerRef.current = null
      for (const el of animados) {
        el.style.removeProperty('transition')
        el.style.removeProperty('transform')
        el.style.removeProperty('z-index')
      }
    }, 260)
    return () => cancelAnimationFrame(raf)
  }, [itensDaLista, dados])

  useEffect(
    () => () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current)
    },
    [],
  )

  const filtrosAtivos = filtros
    ? filtros.motivos.length + filtros.areas.length
    : 0

  const itensParaFiltro = useMemo(
    () =>
      itensBase.map((item) => ({
        marcacoes: item.revisao.marcacoes,
        area: areaDaQuestao(item.questao),
      })),
    [itensBase],
  )

  async function salvarMarcas(item: ItemCaderno, marcas: MarcacaoErro[]) {
    await repositorio.salvarMarcacaoQuestao(
      USUARIO_DESENVOLVIMENTO,
      item.revisao.questao_id,
      marcas,
      'pessoa',
    )
    await repositorio.atualizarRevisao(USUARIO_DESENVOLVIMENTO, item.revisao.questao_id, {
      marcacoes: marcas,
      proxima_revisao_em: proximaRevisaoEm(item.revisao.ultima_resposta_em, carenciaDe(marcas)),
    })
    setDetalhe(null)
    capturarPosicoesLista()
    await recarregarDados(true)
  }

  function marcasDe(listaItens: ItemCaderno[]) {
    const mapa: Record<string, MarcacaoErro[]> = {}
    for (const item of listaItens) mapa[item.revisao.questao_id] = item.revisao.marcacoes
    return mapa
  }

  function iniciarRevisao(itens: ItemCaderno[], modo: ModoRevisaoCaderno): boolean {
    const validos = itens.filter((item) => item.questao)
    if (validos.length === 0) return false
    const respostas: Record<string, RespostaRascunho> = {}
    if (modo === 'classificar') {
      for (const item of validos) {
        const tentativa = getUltimaTentativaErrada(item.revisao.questao_id)
        if (tentativa) {
          respostas[item.revisao.questao_id] = {
            alternativa: tentativa.alternativa_escolhida,
            chutei: tentativa.chutei,
            confirmada: true,
          }
        }
      }
    }
    setRevisaoFluxo({
      modo,
      questoes: validos.map((item) => item.questao as Questao),
      marcas: marcasDe(validos),
      respostas,
    })
    return true
  }

  function handleRevisarAgora() {
    iniciarRevisao(dados.vencidas, 'revisar')
  }

  function handleRevisarTodas() {
    iniciarRevisao(dados.vencidas, 'revisar')
  }

  function handleSemClassificacao() {
    iniciarRevisao(dados.semClassificacao, 'classificar')
  }

  function handleFiltrar() {
    setFiltrosAberto(true)
  }

  function fecharLista() {
    setLista(null)
    setFiltros(null)
  }

  function handleToqueItem(item: ItemCaderno) {
    setDetalhe(item)
  }

  function handleAbrirQuestaoDoDetalhe() {
    if (!detalhe) return
    const item = detalhe
    setDetalhe(null)
    if (item.revisao.status === 'fora_da_fila' && item.questao) {
      const tentativa = getUltimaTentativaAcerto(item.revisao.questao_id)
      setQuestaoRevisada({ questao: item.questao, chutei: tentativa?.chutei ?? false })
      return
    }
    iniciarRevisao([item], 'revisar')
  }

  const chaveAlvoRevisao = alvoRevisao
    ? alvoRevisao.tipo === 'vencidas'
      ? `vencidas:${alvoRevisao.origem ?? ''}`
      : `questao:${alvoRevisao.questaoId}:${alvoRevisao.origem ?? ''}`
    : null
  const alvoPendente =
    chaveAlvoRevisao !== null && alvoTratado !== chaveAlvoRevisao

  useEffect(() => {
    if (!alvoRevisao || carregando || erro || !revisoes) return
    const chave = chaveAlvoRevisao
    if (!chave || alvoRevisaoRef.current === chave) return
    alvoRevisaoRef.current = chave
    setAlvoTratado(chave)
    onAlvoConsumido?.()
    const iniciou =
      alvoRevisao.tipo === 'vencidas'
        ? iniciarRevisao(dados.vencidas, 'revisar')
        : (() => {
            const item = dados.vencidas.find(
              (candidato) => candidato.revisao.questao_id === alvoRevisao.questaoId,
            )
            return item ? iniciarRevisao([item], 'revisar') : false
          })()
    setOrigemInicioFluxo(iniciou && alvoRevisao.origem === 'inicio')
    // iniciarRevisao é recriada a cada render; o ref evita repetir a abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvoRevisao, chaveAlvoRevisao, carregando, erro, revisoes, dados, onAlvoConsumido])

  /* ---------------------------- Revisão ativa ---------------------------- */

  if (questaoRevisada) {
    return (
      <QuestaoRevisada
        questao={questaoRevisada.questao}
        chutei={questaoRevisada.chutei}
        onVoltar={() => setQuestaoRevisada(null)}
      />
    )
  }

  if (revisaoFluxo) {
    return (
      <CadernoRevisao
        modo={revisaoFluxo.modo}
        questoes={revisaoFluxo.questoes}
        marcasIniciais={revisaoFluxo.marcas}
        respostasIniciais={revisaoFluxo.respostas}
        rotuloVoltar={origemInicioFluxo ? 'Voltar para o Início' : 'Voltar ao Caderno de Erros'}
        onSair={sairDoFluxo}
        onAlterado={() => {
          void recarregarDados()
        }}
      />
    )
  }

  if (erro) {
    return (
      <section className="caderno" aria-label="Caderno de Erros">
        <div className="caderno__state" role="alert">
          <p className="caderno__state-title">Não foi possível carregar o Caderno de Erros</p>
          <p className="caderno__state-text">Os dados locais não foram carregados.</p>
          <Button onClick={() => setRecarregar((valor) => valor + 1)}>
            Tentar novamente
          </Button>
        </div>
      </section>
    )
  }

  if (carregando || !revisoes || alvoPendente) {
    return (
      <section className="caderno" aria-busy="true" aria-label="Carregando Caderno de Erros">
        <div className="caderno__skeleton caderno__skeleton--hero" />
        <div className="caderno__skeleton caderno__skeleton--card" />
        <div className="caderno__skeleton caderno__skeleton--card" />
      </section>
    )
  }

  /* ------------------------------ Lista completa ----------------------------- */

  if (lista) {
    const titulo =
      lista === 'vencidas'
        ? 'Vencidas'
        : lista === 'proximas'
          ? 'Próximas'
          : 'Já revisadas'
    const grupo: GrupoCaderno = lista

    return (
      <section
        className={`caderno caderno--lista caderno--lista-${lista}`}
        aria-label={`${titulo} — Caderno de Erros`}
      >
        <header className="caderno__list-header">
          <button
            type="button"
            className="caderno__list-back"
            aria-label="Voltar para o Caderno de Erros"
            onClick={fecharLista}
          >
            <ChevronIcon className="caderno__list-back-icon" />
          </button>
          <p className="caderno__list-title">
            {titulo}
            <span className="caderno__list-count">
              <Contador valor={itensDaLista.length} duracao="curta" />
            </span>
          </p>
          <button type="button" className="caderno__list-filter" onClick={handleFiltrar}>
            <FilterIcon className="caderno__filter-icon" />
            Filtrar
            {filtrosAtivos > 0 ? (
              <span className="caderno__list-filter-count">{filtrosAtivos}</span>
            ) : null}
          </button>
        </header>

        <div className="caderno__list-body">
          {lista !== 'revisadas' ? (
            <p className="caderno__list-hint">
              {lista === 'vencidas'
                ? 'Ordenadas da mais atrasada para a mais recente'
                : 'Ordenadas da revisão mais próxima para a mais distante'}
            </p>
          ) : null}

          <div className="caderno__list-card">
            {itensDaLista.length === 0 ? (
              <div className="caderno__list-empty-wrap">
                <p className="caderno__list-empty">
                  {filtrosAtivos > 0
                    ? '0 questões encontradas'
                    : lista === 'vencidas'
                      ? 'Nenhuma revisão vencida agora.'
                      : lista === 'proximas'
                        ? 'Nenhuma revisão futura na fila.'
                        : 'Nenhuma questão já revisada ainda.'}
                </p>
                {filtrosAtivos > 0 ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      capturarPosicoesLista()
                      setFiltros(null)
                    }}
                  >
                    Limpar filtros
                  </Button>
                ) : null}
              </div>
            ) : (
              <ul className="caderno__list-items" ref={listaRef}>
                {itensDaLista.map((item) => (
                  <li key={item.revisao.questao_id} data-questao-id={item.revisao.questao_id}>
                    <button
                      type="button"
                      className="caderno__list-item"
                      onClick={() => handleToqueItem(item)}
                    >
                      <IconeArea questao={item.questao} />
                      <span className="caderno__item-info">
                        <span className="caderno__item-title caderno__item-title--lista">
                          {tituloItem(item)}
                        </span>
                        {item.revisao.marcacoes.length > 0 ? (
                          <span className="caderno__mini-tags">
                            {item.revisao.marcacoes.map((marcacao) => (
                              <span key={marcacao} className="caderno__tag">
                                {tagCurta(marcacao)}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={`caderno__item-prazo${
                          lista === 'vencidas' ? ' caderno__item-prazo--vencida' : ''
                        }`}
                      >
                        {lista === 'vencidas'
                          ? textoAtraso(item.diasAtraso)
                          : lista === 'proximas'
                            ? textoProximo(item.diasRestantes)
                            : dataCurta(item.revisao.ultima_resposta_em)}
                      </span>
                      {lista === 'vencidas' ? (
                        <ChevronIcon className="caderno__chevron" />
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {lista === 'vencidas' && itensDaLista.length > 0 ? (
          <footer className="caderno__list-footer">
            <Button className="caderno__footer-button" onClick={handleRevisarTodas}>
              Revisar todas ({itensDaLista.length})
            </Button>
          </footer>
        ) : null}

        {detalhe && detalhe.revisao.status !== 'sem_classificacao' ? (
          <SheetDetalheRevisao
            revisao={detalhe.revisao}
            questao={detalhe.questao}
            grupo={grupo}
            diasAtraso={detalhe.diasAtraso}
            diasRestantes={detalhe.diasRestantes}
            closeSignal={detalheFecharSignal}
            onClose={() => setDetalhe(null)}
            onAbrirQuestao={handleAbrirQuestaoDoDetalhe}
            onSalvar={(marcas) => void salvarMarcas(detalhe, marcas)}
          />
        ) : null}

        {filtrosAberto ? (
          <SheetFiltros
            grupo={grupo}
            iniciais={filtros}
            itensParaFiltro={itensParaFiltro}
            closeSignal={filtrosFecharSignal}
            onClose={() => setFiltrosAberto(false)}
            onAplicar={(novos) => {
              capturarPosicoesLista()
              setFiltros(novos.motivos.length + novos.areas.length > 0 ? novos : null)
              setFiltrosAberto(false)
            }}
          />
        ) : null}
      </section>
    )
  }

  /* ---------------------------------- Hub ----------------------------------- */

  const minisVencidas = dados.vencidas.slice(0, 3)
  const minisProximas = dados.proximas.slice(0, 2)
  const detalheGrupo: GrupoCaderno =
    detalhe?.revisao.status === 'fora_da_fila'
      ? 'revisadas'
      : detalhe && detalhe.diasAtraso > 0
        ? 'vencidas'
        : detalhe && Date.parse(detalhe.revisao.proxima_revisao_em) <= agora
          ? 'vencidas'
          : 'proximas'

  return (
    <section className="caderno" aria-label="Caderno de Erros">
      <>
        {tudoEmDia ? (
          <article className="caderno__clear" aria-labelledby="caderno-clear">
            <span className="caderno__clear-check">
              <CheckIcon className="caderno__clear-icon" />
            </span>
            <h2 className="caderno__clear-title" id="caderno-clear">
              Tudo em dia
            </h2>
            <p className="caderno__clear-text">Nenhuma revisão vencida agora.</p>
            {totalProximas > 0 ? (
              <span className="caderno__clear-pill">
                Próxima em {dados.proximaEm} dia{dados.proximaEm === 1 ? '' : 's'}
              </span>
            ) : null}
          </article>
        ) : (
          <article className="caderno__hero">
            <div className="caderno__hero-row">
              <span className="caderno__hero-number">
                <Contador valor={totalVencidas} duracao="curta" />
              </span>
              <span className="caderno__hero-label">
                {totalVencidas === 1 ? 'revisão vencida' : 'revisões vencidas'}
              </span>
            </div>
            {totalVencidas > 0 ? (
              <p className="caderno__hero-sub">
                {dados.maisAntiga === 0
                  ? 'Vence hoje'
                  : `Mais antiga: há ${dados.maisAntiga} dia${
                      dados.maisAntiga === 1 ? '' : 's'
                    }`}
              </p>
            ) : null}
            <Button className="caderno__hero-button" onClick={handleRevisarAgora}>
              Revisar agora
            </Button>
          </article>
        )}

        {dados.semClassificacaoTotal > 0 ? (
          <button type="button" className="caderno__pending" onClick={handleSemClassificacao}>
            <AlertIcon filled={false} className="caderno__pending-icon" />
            <span className="caderno__pending-text">
              <span>
                <span className="caderno__pending-num">
                  <Contador valor={dados.semClassificacaoTotal} duracao="curta" /> erro
                  {dados.semClassificacaoTotal === 1 ? '' : 's'}
                </span>{' '}
                sem classificação
              </span>
              <span className="caderno__pending-hint">Toque para classificar</span>
            </span>
            <ChevronIcon className="caderno__chevron" />
          </button>
        ) : null}

        {totalVencidas > 0 ? (
          <section className="caderno__section" aria-labelledby="caderno-vencidas">
            <div className="caderno__section-head">
              <h2 className="caderno__section-title" id="caderno-vencidas">
                Vencidas
                <span className="caderno__section-count">
                  <Contador valor={totalVencidas} duracao="curta" />
                </span>
              </h2>
              <button
                type="button"
                className="caderno__section-link"
                onClick={() => setLista('vencidas')}
              >
                Ver todas ›
              </button>
            </div>
            <div className="caderno__preview">
              {minisVencidas.map((item) => (
                <button
                  key={item.revisao.questao_id}
                  type="button"
                  className="caderno__mini"
                  data-questao-id={item.revisao.questao_id}
                  onClick={() => handleToqueItem(item)}
                >
                  <IconeArea questao={item.questao} />
                  <span className="caderno__mini-info">
                    <span className="caderno__mini-title">{tituloItem(item)}</span>
                    {item.revisao.marcacoes.length > 0 ? (
                      <span className="caderno__mini-tags">
                        {item.revisao.marcacoes.map((marcacao) => (
                          <span key={marcacao} className="caderno__tag">
                            {tagCurta(marcacao)}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                  <span className="caderno__mini-prazo">{textoAtraso(item.diasAtraso)}</span>
                  <ChevronIcon className="caderno__chevron" />
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {totalProximas > 0 ? (
          <section className="caderno__section" aria-labelledby="caderno-proximas">
            <div className="caderno__section-head">
              <h2 className="caderno__section-title" id="caderno-proximas">
                Próximas
                <span className="caderno__section-count">
                  <Contador valor={totalProximas} duracao="curta" />
                </span>
              </h2>
              <button
                type="button"
                className="caderno__section-link"
                onClick={() => setLista('proximas')}
              >
                Ver todas ›
              </button>
            </div>
            <div className="caderno__preview caderno__preview--calm">
              {minisProximas.map((item) => (
                <button
                  key={item.revisao.questao_id}
                  type="button"
                  className="caderno__mini caderno__mini--calm"
                  data-questao-id={item.revisao.questao_id}
                  onClick={() => handleToqueItem(item)}
                >
                  <IconeArea questao={item.questao} />
                  <span className="caderno__mini-info">
                    <span className="caderno__mini-title">{tituloItem(item)}</span>
                    {item.revisao.marcacoes.length > 0 ? (
                      <span className="caderno__mini-tags">
                        {item.revisao.marcacoes.map((marcacao) => (
                          <span key={marcacao} className="caderno__tag">
                            {tagCurta(marcacao)}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                  <span className="caderno__mini-prazo caderno__mini-prazo--calm">
                    {textoProximo(item.diasRestantes)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {totalRevisadas > 0 ? (
          <button
            type="button"
            className="caderno__quiet-link"
            onClick={() => setLista('revisadas')}
          >
            <span>
              <Contador valor={totalRevisadas} duracao="curta" /> {rotuloRevisadas(totalRevisadas)}
            </span>
            <ArrowRightIcon className="caderno__quiet-arrow" />
          </button>
        ) : null}
      </>

      {detalhe && detalhe.revisao.status !== 'sem_classificacao' ? (
        <SheetDetalheRevisao
          revisao={detalhe.revisao}
          questao={detalhe.questao}
          grupo={detalheGrupo}
          diasAtraso={detalhe.diasAtraso}
          diasRestantes={detalhe.diasRestantes}
          closeSignal={detalheFecharSignal}
          onClose={() => setDetalhe(null)}
          onAbrirQuestao={handleAbrirQuestaoDoDetalhe}
          onSalvar={(marcas) => void salvarMarcas(detalhe, marcas)}
        />
      ) : null}
    </section>
  )
}