import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { LIMITE_SESSOES_ABERTAS } from '../data'
import type { Sessao, SessaoFiltros, Topico } from '../data'
import { Button } from './Button'
import { ChevronIcon, PlusIcon } from './icons'
import { Contador } from './Contador'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import {
  FILTROS_DISCIPLINA,
  formatarData,
  formatarSubtituloSessao,
  formatarTituloSessao,
  type FiltroDisciplina,
} from './estudoHubFormat'
import './EstudoHub.css'

export type SessaoAbertaHub = {
  sessao: Sessao
  respondidas: number
  total: number
}

export type SessaoConcluidaHub = {
  sessao: Sessao
  total: number
  acertos: number
  pendentes: number
  disciplinas: string[]
}

export type HubResumo = {
  abertas: SessaoAbertaHub[]
  concluidas: SessaoConcluidaHub[]
}

type Props = {
  resumo: HubResumo | null
  topicos: Topico[]
  totalDisciplinas: number
  carregando: boolean
  erro: boolean
  onTentarNovamente: () => void
  onRetomar: (sessaoId: string) => void
  onNovaSessao: () => void
  onAbrirConcluida: (sessaoId: string) => void
}

type TituloProps = {
  filtros: SessaoFiltros
  topicos: Topico[]
  totalDisciplinas: number
}

/**
 * Título em uma linha que nunca empurra o contador. Para duas disciplinas,
 * mede a largura disponível e troca "A e B" por "A +1" quando não cabe.
 */
function TituloSessao({ filtros, topicos, totalDisciplinas }: TituloProps) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const disciplinasUnicas = useMemo(
    () => [...new Set(filtros.disciplinas ?? [])],
    [filtros.disciplinas],
  )
  const duasDisciplinas = disciplinasUnicas.length === 2
  const [compactarDuas, setCompactarDuas] = useState(false)

  useLayoutEffect(() => {
    if (!duasDisciplinas) return
    const el = ref.current
    if (!el) return

    const checar = () => {
      const estilo = window.getComputedStyle(el)
      const canvas = document.createElement('canvas')
      const contexto = canvas.getContext('2d')
      if (!contexto) return
      contexto.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`
      const completa = formatarTituloSessao(filtros, topicos, {
        compactarDuas: false,
        totalDisciplinas,
      })
      setCompactarDuas(contexto.measureText(completa).width > el.clientWidth + 0.5)
    }

    checar()
    let observador: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observador = new ResizeObserver(checar)
      observador.observe(el)
    } else {
      window.addEventListener('resize', checar)
    }
    void document.fonts?.ready.then(checar)

    return () => {
      observador?.disconnect()
      window.removeEventListener('resize', checar)
    }
  }, [duasDisciplinas, filtros, topicos, totalDisciplinas])

  const texto = formatarTituloSessao(filtros, topicos, {
    compactarDuas: duasDisciplinas && compactarDuas,
    totalDisciplinas,
  })

  return (
    <span ref={ref} className="hub__item-title">
      {texto}
    </span>
  )
}

export function EstudoHub({
  resumo,
  topicos,
  totalDisciplinas,
  carregando,
  erro,
  onTentarNovamente,
  onRetomar,
  onNovaSessao,
  onAbrirConcluida,
}: Props) {
  const [filtroDisciplina, setFiltroDisciplina] = useState<FiltroDisciplina>('Todas')

  const abertas = resumo?.abertas ?? []
  const concluidas = resumo?.concluidas ?? []
  const [principal, ...outrasAbertas] = abertas
  const hubBarraReveal = useRevelacaoProgresso<HTMLDivElement>(
    principal ? principal.sessao.id : null,
  )
  const limiteAtingido = abertas.length >= LIMITE_SESSOES_ABERTAS.estudo

  const concluidasFiltradas =
    filtroDisciplina === 'Todas'
      ? concluidas
      : concluidas.filter((item) => item.disciplinas.includes(filtroDisciplina))

  if (erro) {
    return (
      <div className="estudo-hub">
        <div className="hub__state" role="alert">
          <p className="hub__state-title">Não foi possível carregar as sessões</p>
          <p className="hub__state-text">Os dados locais não foram carregados.</p>
          <Button onClick={onTentarNovamente}>Tentar novamente</Button>
        </div>
      </div>
    )
  }

  if (carregando || !resumo) {
    return (
      <div className="estudo-hub" aria-busy="true" aria-label="Carregando sessões">
        <div className="hub__skeleton hub__skeleton--title" />
        <div className="hub__skeleton hub__skeleton--card" />
        <div className="hub__skeleton hub__skeleton--button" />
        <div className="hub__skeleton hub__skeleton--title hub__skeleton--spaced" />
        <div className="hub__skeleton hub__skeleton--card hub__skeleton--short" />
      </div>
    )
  }

  return (
    <div className="estudo-hub">
      <section className="hub__ongoing" aria-labelledby="hub-em-andamento">
        <h2 className="hub__section-title" id="hub-em-andamento">
          Em andamento
        </h2>

        {principal ? (
          <>
            <article className="hub__current">
              <div className="hub__current-head">
                <TituloSessao
                  filtros={principal.sessao.filtros_json}
                  topicos={topicos}
                  totalDisciplinas={totalDisciplinas}
                />
                <span className="hub__counter">
                  <Contador valor={principal.respondidas} duracao="curta" />
                  /{principal.total}
                </span>
              </div>
              <div
                className="hub__progress"
                ref={hubBarraReveal.ref}
                role="progressbar"
                aria-label="Progresso da sessão"
                aria-valuemin={0}
                aria-valuemax={principal.total}
                aria-valuenow={principal.respondidas}
              >
                <span
                  style={{
                    transform: `scaleX(${
                      hubBarraReveal.revelado && principal.total > 0
                        ? Math.min(1, principal.respondidas / principal.total)
                        : 0
                    })`,
                  }}
                />
              </div>
              <p className="hub__subtitle">
                {formatarSubtituloSessao(principal.sessao.filtros_json)}
              </p>
              <Button
                className="hub__resume"
                onClick={() => onRetomar(principal.sessao.id)}
              >
                Retomar sessão
              </Button>
            </article>

            {outrasAbertas.length > 0 ? (
              <div className="hub__group hub__group--open">
                {outrasAbertas.map((item) => (
                  <button
                    key={item.sessao.id}
                    type="button"
                    className="hub__open-item"
                    onClick={() => onRetomar(item.sessao.id)}
                  >
                    <span className="hub__item-info">
                      <TituloSessao
                        filtros={item.sessao.filtros_json}
                        topicos={topicos}
                        totalDisciplinas={totalDisciplinas}
                      />
                      <span className="hub__item-meta">
                        {formatarSubtituloSessao(item.sessao.filtros_json)}
                      </span>
                    </span>
                    <span className="hub__compact-score">
                      <Contador valor={item.respondidas} duracao="curta" />/{item.total}
                    </span>
                    <ChevronIcon className="hub__chevron" />
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <p className="hub__empty">Nenhuma sessão aberta.</p>
        )}
      </section>

      <div className="hub__new-wrap">
        <button
          type="button"
          className="hub__new"
          disabled={limiteAtingido}
          aria-describedby={limiteAtingido ? 'hub-limite' : undefined}
          onClick={onNovaSessao}
        >
          <PlusIcon className="hub__new-icon" />
          <span>Nova sessão</span>
        </button>
        {limiteAtingido ? (
          <p className="hub__limit" id="hub-limite" role="status">
            Limite de 3 sessões abertas atingido.
          </p>
        ) : null}
      </div>

      <section className="hub__history" aria-labelledby="hub-concluidas">
        <div className="hub__history-head">
          <h2 className="hub__section-title" id="hub-concluidas">
            Sessões concluídas
          </h2>
          <span className="hub__history-count">
            <Contador valor={concluidasFiltradas.length} duracao="curta" />{' '}
            {concluidasFiltradas.length === 1 ? 'concluída' : 'concluídas'}
          </span>
        </div>

        <div className="hub__chips" role="group" aria-label="Filtrar sessões por disciplina">
          {FILTROS_DISCIPLINA.map((disciplina) => (
            <button
              key={disciplina}
              type="button"
              className="hub__chip"
              aria-pressed={filtroDisciplina === disciplina}
              onClick={() => setFiltroDisciplina(disciplina)}
            >
              {disciplina}
            </button>
          ))}
        </div>

        {concluidasFiltradas.length === 0 ? (
          <p className="hub__empty hub__empty--history">
            {concluidas.length === 0
              ? 'Nenhuma sessão concluída ainda.'
              : 'Nenhuma sessão concluída nesta disciplina.'}
          </p>
        ) : (
          <ul className="hub__group hub__done-group">
            {concluidasFiltradas.map((item) => {
              const titulo = formatarTituloSessao(item.sessao.filtros_json, topicos, {
                totalDisciplinas,
              })
              const data = formatarData(item.sessao.fim ?? item.sessao.inicio)
              return (
                <li key={item.sessao.id} className="hub__done-item">
                  <button
                    type="button"
                    className="hub__done-main"
                    aria-label={`Abrir conclusão da sessão ${titulo}`}
                    onClick={() => onAbrirConcluida(item.sessao.id)}
                  >
                    <span className="hub__item-info">
                      <TituloSessao
                        filtros={item.sessao.filtros_json}
                        topicos={topicos}
                        totalDisciplinas={totalDisciplinas}
                      />
                      <span className="hub__item-meta">
                        <span>{data}</span>
                        {item.pendentes > 0 ? (
                          <span className="hub__done-pending">
                            {' · '}
                            {item.pendentes}{' '}
                            {item.pendentes === 1 ? 'pendente' : 'pendentes'}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="hub__done-score">
                      {item.acertos}/{item.total}
                    </span>
                    <ChevronIcon className="hub__chevron" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
