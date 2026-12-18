import { useMemo, useState } from 'react'
import type { Questao, RespostaRascunho } from '../data'
import { ArrowBackIcon, CheckIcon, CloseIcon } from './icons'
import './MapaSessao.css'

type EstadoMapa = 'branco' | 'rascunho' | 'acerto' | 'erro'
type FiltroMapa = 'todas' | EstadoMapa

type Props = {
  questoes: Questao[]
  respostas: Record<string, RespostaRascunho>
  indiceAtual: number
  respondidas: number
  tempo: string
  revelada: boolean
  onVoltar: () => void
  onIrPara: (indice: number) => void
}

const FILTROS: Array<{ id: FiltroMapa; rotulo: string }> = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'rascunho', rotulo: 'Rascunho' },
  { id: 'acerto', rotulo: 'Acertos' },
  { id: 'erro', rotulo: 'Erros' },
  { id: 'branco', rotulo: 'Em branco' },
]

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
  revelada,
  onVoltar,
  onIrPara,
}: Props) {
  const total = questoes.length
  const [filtro, setFiltro] = useState<FiltroMapa>('todas')
  const [selecionada, setSelecionada] = useState(indiceAtual)

  const estados = useMemo(
    () =>
      questoes.map((questao): EstadoMapa => {
        const resposta = respostas[questao.id]
        if (!resposta) return 'branco'
        if (!(revelada || resposta.confirmada)) return 'rascunho'
        return questao.correta === resposta.alternativa ? 'acerto' : 'erro'
      }),
    [questoes, respostas, revelada],
  )

  const contagens = useMemo(() => {
    const base: Record<FiltroMapa, number> = {
      todas: total,
      branco: 0,
      rascunho: 0,
      acerto: 0,
      erro: 0,
    }
    for (const estado of estados) base[estado] += 1
    return base
  }, [estados, total])

  const filtradas = questoes
    .map((questao, indice) => ({ questao, indice, estado: estados[indice] }))
    .filter((item) => filtro === 'todas' || item.estado === filtro)

  const pct = total > 0 ? Math.round((respondidas / total) * 100) : 0

  return (
    <div className="mapa-sessao">
      <header className="mapa-sessao__header">
        <button
          type="button"
          className="mapa-sessao__back"
          aria-label="Voltar para a questão atual"
          onClick={onVoltar}
        >
          <ArrowBackIcon className="mapa-sessao__back-icon" />
        </button>
        <h1 className="mapa-sessao__title">Mapa da sessão</h1>
        <span className="mapa-sessao__timer" aria-label={`Tempo decorrido ${tempo}`}>
          <TimerIcon className="mapa-sessao__timer-icon" />
          <span>{tempo}</span>
        </span>
      </header>

      <div className="mapa-sessao__scroll">
        <section className="mapa-sessao__overview" aria-label="Visão geral da sessão">
          <div className="mapa-sessao__summary">
            <span className="mapa-sessao__answered">
              {respondidas}/{total} respondidas
            </span>
            <strong className="mapa-sessao__percent">{pct}%</strong>
          </div>

          <div
            className="mapa-sessao__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={respondidas}
            aria-label="Progresso da sessão"
          >
            <span style={{ width: `${pct}%` }} />
          </div>

          <div className="mapa-sessao__filters" role="group" aria-label="Filtrar questões">
            {FILTROS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mapa-sessao__filter"
                aria-pressed={filtro === item.id}
                onClick={() => setFiltro(item.id)}
              >
                {item.rotulo} ({contagens[item.id]})
              </button>
            ))}
          </div>

          <div className="mapa-sessao__legend" aria-label="Legenda dos estados">
            <span><i className="mapa-sessao__dot mapa-sessao__dot--atual" />Atual</span>
            <span><i className="mapa-sessao__dot mapa-sessao__dot--rascunho" />Rascunho</span>
            <span><i className="mapa-sessao__dot mapa-sessao__dot--acerto" />Acerto</span>
            <span><i className="mapa-sessao__dot mapa-sessao__dot--erro" />Erro</span>
            <span><i className="mapa-sessao__dot mapa-sessao__dot--branco" />Em branco</span>
          </div>
        </section>

        <div className="mapa-sessao__grid" role="group" aria-label="Questões da sessão">
          {filtradas.map(({ questao, indice, estado }) => {
            const resposta = respostas[questao.id]
            const atual = indice === indiceAtual
            const ativa = indice === selecionada
            const mostrarLetra = estado !== 'branco' && resposta !== undefined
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
                aria-pressed={ativa}
                aria-current={atual ? 'step' : undefined}
                aria-label={`Questão ${indice + 1}, ${estado}`}
                onClick={() => setSelecionada(indice)}
              >
                {atual ? <i className="mapa-sessao__current-dot" aria-hidden="true" /> : null}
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
          })}
          {filtradas.length === 0 ? (
            <p className="mapa-sessao__empty">Nenhuma questão neste filtro.</p>
          ) : null}
        </div>
      </div>

      <footer className="mapa-sessao__footer">
        <button type="button" className="mapa-sessao__button mapa-sessao__button--back" onClick={onVoltar}>
          Voltar à {indiceAtual + 1}
        </button>
        <button
          type="button"
          className="mapa-sessao__button mapa-sessao__button--go"
          onClick={() => onIrPara(selecionada)}
        >
          Ir para questão {selecionada + 1}
        </button>
      </footer>
    </div>
  )
}