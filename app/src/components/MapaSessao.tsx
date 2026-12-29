import { useMemo, useState, type ReactNode } from 'react'
import type { Questao, RespostaRascunho } from '../data'
import { ArrowBackIcon, CheckIcon, CloseIcon } from './icons'
import { Contador } from './Contador'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import './MapaSessao.css'

type EstadoMapa = 'branco' | 'rascunho' | 'respondida' | 'acerto' | 'erro' | 'anulada'
type FiltroMapa = 'todas' | 'branco' | 'rascunho' | 'respondida' | 'acerto' | 'erro'
type VarianteMapa = 'estudo' | 'prova'

export type SecaoMapa = {
  titulo: string
  itens: Array<{ questao: Questao; indice: number }>
}

type Props = {
  questoes: Questao[]
  respostas: Record<string, RespostaRascunho>
  indiceAtual: number
  respondidas: number
  tempo?: string
  cronometro?: ReactNode
  titulo?: string
  variante?: VarianteMapa
  secoes?: SecaoMapa[]
  revelada: boolean
  onVoltar: () => void
  onIrPara: (indice: number) => void
}

const FILTROS_ESTUDO: Array<{ id: FiltroMapa; rotulo: string }> = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'rascunho', rotulo: 'Rascunho' },
  { id: 'acerto', rotulo: 'Acertos' },
  { id: 'erro', rotulo: 'Erros' },
  { id: 'branco', rotulo: 'Em branco' },
]

const FILTROS_PROVA_ABERTA: Array<{ id: FiltroMapa; rotulo: string }> = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'branco', rotulo: 'Em branco' },
  { id: 'respondida', rotulo: 'Respondidas' },
]

const FILTROS_PROVA_REVELADA: Array<{ id: FiltroMapa; rotulo: string }> = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'acerto', rotulo: 'Acertos' },
  { id: 'erro', rotulo: 'Erros' },
  { id: 'branco', rotulo: 'Em branco' },
]

const LEGENDA_ESTUDO = [
  { tipo: 'atual', rotulo: 'Atual' },
  { tipo: 'rascunho', rotulo: 'Rascunho' },
  { tipo: 'acerto', rotulo: 'Acerto' },
  { tipo: 'erro', rotulo: 'Erro' },
  { tipo: 'branco', rotulo: 'Em branco' },
]

const LEGENDA_PROVA_ABERTA = [
  { tipo: 'respondida', rotulo: 'Respondida' },
  { tipo: 'atual', rotulo: 'Atual' },
  { tipo: 'branco', rotulo: 'Em branco' },
]

const LEGENDA_PROVA_REVELADA = [
  { tipo: 'atual', rotulo: 'Atual' },
  { tipo: 'acerto', rotulo: 'Acerto' },
  { tipo: 'erro', rotulo: 'Erro' },
  { tipo: 'branco', rotulo: 'Em branco' },
]

const ROTULOS_ESTADO: Record<EstadoMapa, string> = {
  branco: 'em branco',
  rascunho: 'rascunho',
  respondida: 'respondida',
  acerto: 'acerto',
  erro: 'erro',
  anulada: 'anulada',
}

function TimerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="13" r="7.2" />
        <path d="M12 9.2V13l2.6 1.5M9.6 3.8h4.8" />
      </g>
    </svg>
  )
}

export function MapaSessao({
  questoes,
  respostas,
  indiceAtual,
  respondidas,
  tempo,
  cronometro,
  titulo = 'Mapa da sessão',
  variante = 'estudo',
  secoes,
  revelada,
  onVoltar,
  onIrPara,
}: Props) {
  const total = questoes.length
  const [filtro, setFiltro] = useState<FiltroMapa>('todas')
  const [selecionada, setSelecionada] = useState(() => {
    if (variante === 'prova' && revelada && questoes[indiceAtual]?.status === 'anulada') {
      const primeiroValido = questoes.findIndex((questao) => questao.status !== 'anulada')
      return primeiroValido >= 0 ? primeiroValido : indiceAtual
    }
    return indiceAtual
  })
  const [secaoKey] = useState(() => Math.random().toString(36).slice(2, 8))
  const mapaReveal = useRevelacaoProgresso<HTMLDivElement>('mapa')

  const estados = useMemo(
    () =>
      questoes.map((questao): EstadoMapa => {
        if (questao.status === 'anulada') return 'anulada'
        const resposta = respostas[questao.id]
        if (!resposta) return 'branco'
        if (variante === 'prova') {
          if (!revelada) return 'respondida'
          return questao.correta === resposta.alternativa ? 'acerto' : 'erro'
        }
        if (!(revelada || resposta.confirmada)) return 'rascunho'
        return questao.correta === resposta.alternativa ? 'acerto' : 'erro'
      }),
    [questoes, respostas, revelada, variante],
  )

  const totalValidas = useMemo(
    () => estados.filter((estado) => estado !== 'anulada').length,
    [estados],
  )

  const contagens = useMemo(() => {
    const base: Record<FiltroMapa, number> = {
      todas: variante === 'prova' ? totalValidas : total,
      branco: 0,
      rascunho: 0,
      respondida: 0,
      acerto: 0,
      erro: 0,
    }
    for (const estado of estados) {
      if (estado === 'anulada') continue
      base[estado] += 1
    }
    return base
  }, [estados, total, totalValidas, variante])

  const filtros =
    variante === 'prova'
      ? revelada
        ? FILTROS_PROVA_REVELADA
        : FILTROS_PROVA_ABERTA
      : FILTROS_ESTUDO
  const legenda =
    variante === 'prova'
      ? revelada
        ? LEGENDA_PROVA_REVELADA
        : LEGENDA_PROVA_ABERTA
      : LEGENDA_ESTUDO
  const filtroAtivo: FiltroMapa = filtros.some((item) => item.id === filtro)
    ? filtro
    : 'todas'

  const combinaFiltro = (estado: EstadoMapa) => {
    if (estado === 'anulada') return filtroAtivo === 'todas'
    return filtroAtivo === 'todas' || estado === filtroAtivo
  }

  const filtradas = questoes
    .map((questao, indice) => ({ questao, indice, estado: estados[indice] }))
    .filter((item) => combinaFiltro(item.estado))

  const secoesVisiveis = secoes
    ?.map((secao) => ({
      ...secao,
      itens: secao.itens.filter(({ indice }) => combinaFiltro(estados[indice])),
    }))
    .filter((secao) => secao.itens.length > 0)

  const totalVisivel = secoes
    ? (secoesVisiveis ?? []).reduce((acc, secao) => acc + secao.itens.length, 0)
    : filtradas.length

  const totalResumo = variante === 'prova' ? totalValidas : total
  const pct = totalResumo > 0 ? Math.round((respondidas / totalResumo) * 100) : 0
  const selecaoBloqueada =
    variante === 'prova' && revelada && estados[selecionada] === 'anulada'

  function renderCelula(questao: Questao, indice: number) {
    const estado = estados[indice]
    const resposta = respostas[questao.id]
    const atual = indice === indiceAtual
    const ativa = indice === selecionada
    const anulada = estado === 'anulada'
    const bloqueada = anulada && variante === 'prova' && revelada
    const mostrarLetra = !anulada && estado !== 'branco' && resposta !== undefined
    return (
      <button
        key={questao.id}
        type="button"
        className={[
          'mapa-sessao__cell',
          `mapa-sessao__cell--${estado}`,
          atual ? 'mapa-sessao__cell--atual' : '',
          ativa ? 'mapa-sessao__cell--selected' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-pressed={bloqueada ? undefined : ativa}
        aria-current={atual ? 'step' : undefined}
        aria-label={
          anulada
            ? `Questão ${indice + 1}, anulada, não conta como tentativa`
            : `Questão ${indice + 1}, ${ROTULOS_ESTADO[estado]}`
        }
        disabled={bloqueada}
        onClick={() => {
          if (!bloqueada) setSelecionada(indice)
        }}
      >
        {atual && !anulada ? <i className="mapa-sessao__current-dot" aria-hidden="true" /> : null}
        <span className="mapa-sessao__cell-number">{indice + 1}</span>
        {mostrarLetra ? (
          <span className="mapa-sessao__cell-letter" aria-hidden="true">
            {resposta.alternativa}
          </span>
        ) : null}
        {estado === 'acerto' ? (
          <CheckIcon className="mapa-sessao__cell-icon mapa-sessao__cell-icon--ok" />
        ) : estado === 'erro' ? (
          <CloseIcon className="mapa-sessao__cell-icon mapa-sessao__cell-icon--wrong" />
        ) : null}
      </button>
    )
  }

  return (
    <div className={`mapa-sessao${mapaReveal.revelado ? '' : ' mapa-sessao--entrando'}`} ref={mapaReveal.ref}>
      <header className="mapa-sessao__header">
        <button
          type="button"
          className="mapa-sessao__back"
          aria-label={variante === 'prova' ? 'Voltar' : 'Voltar para a questão atual'}
          onClick={onVoltar}
        >
          <ArrowBackIcon className="mapa-sessao__back-icon" />
        </button>
        <h1 className="mapa-sessao__title">{titulo}</h1>
        {cronometro ??
          (tempo ? (
            <span className="mapa-sessao__timer" aria-label={`Tempo decorrido ${tempo}`}>
              <TimerIcon className="mapa-sessao__timer-icon" />
              <span>{tempo}</span>
            </span>
          ) : null)}
      </header>

      <div className="mapa-sessao__scroll">
        <section
          className="mapa-sessao__overview"
          aria-label={
            variante === 'prova' ? 'Visão geral da prova' : 'Visão geral da sessão'
          }
        >
          <div className="mapa-sessao__summary">
            <span className="mapa-sessao__answered">
              <Contador valor={respondidas} duracao="curta" />/{totalResumo} respondidas
            </span>
            <strong className="mapa-sessao__percent">
              <Contador valor={pct} duracao="curta" formatar={(n) => `${n}%`} />
            </strong>
          </div>

          <div
            className="mapa-sessao__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={totalResumo}
            aria-valuenow={Math.min(respondidas, totalResumo)}
            aria-label={
              variante === 'prova' ? 'Progresso da prova' : 'Progresso da sessão'
            }
          >
            <span style={{ transform: `scaleX(${mapaReveal.revelado ? pct / 100 : 0})` }} />
          </div>

          <div className="mapa-sessao__filters" role="group" aria-label="Filtrar questões">
            {filtros.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mapa-sessao__filter"
                aria-pressed={filtroAtivo === item.id}
                onClick={() => setFiltro(item.id)}
              >
                <span className="mapa-sessao__filter-pill">
                  {item.rotulo} ({contagens[item.id]})
                </span>
              </button>
            ))}
          </div>

          <div className="mapa-sessao__legend" aria-label="Legenda dos estados">
            {legenda.map((item) => (
              <span key={item.tipo}>
                <i
                  className={`mapa-sessao__dot mapa-sessao__dot--${item.tipo}`}
                  aria-hidden="true"
                />
                {item.rotulo}
              </span>
            ))}
          </div>
        </section>

        {secoes ? (
          <div className="mapa-sessao__sections">
            {(secoesVisiveis ?? []).map((secao, idx) => {
              const tituloId = `mapa-secao-${secaoKey}-${idx}`
              return (
                <section
                  key={secao.titulo}
                  className="mapa-sessao__section"
                  aria-labelledby={tituloId}
                >
                  <h2 className="mapa-sessao__section-title" id={tituloId}>
                    {secao.titulo}
                  </h2>
                  <div
                    className="mapa-sessao__grid"
                    role="group"
                    aria-label={`Questões de ${secao.titulo}`}
                  >
                    {secao.itens.map(({ questao, indice }) => renderCelula(questao, indice))}
                  </div>
                </section>
              )
            })}
            {totalVisivel === 0 ? (
              <p className="mapa-sessao__empty">Nenhuma questão neste filtro.</p>
            ) : null}
          </div>
        ) : (
          <div
            className="mapa-sessao__grid"
            role="group"
            aria-label={
              variante === 'prova' ? 'Questões da prova' : 'Questões da sessão'
            }
          >
            {filtradas.map(({ questao, indice }) => renderCelula(questao, indice))}
            {filtradas.length === 0 ? (
              <p className="mapa-sessao__empty">Nenhuma questão neste filtro.</p>
            ) : null}
          </div>
        )}
      </div>

      <footer className="mapa-sessao__footer">
        <button
          type="button"
          className="mapa-sessao__button mapa-sessao__button--back"
          onClick={onVoltar}
        >
          Voltar à {indiceAtual + 1}
        </button>
        <button
          type="button"
          className="mapa-sessao__button mapa-sessao__button--go"
          disabled={selecaoBloqueada || selecionada < 0 || selecionada >= total}
          onClick={() => onIrPara(selecionada)}
        >
          Ir para questão {selecionada + 1}
        </button>
      </footer>
    </div>
  )
}
