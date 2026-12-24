import { useState } from 'react'
import { LIMITE_SESSOES_ABERTAS } from '../data'
import type { Sessao } from '../data'
import { Button } from './Button'
import { ChevronIcon, PlusIcon } from './icons'
import { formatarData } from './estudoHubFormat'
import {
  formatarRelogio,
  formatarTituloProva,
  tempoLimiteDaSessao,
  type DiaProva,
} from './provaInteiraFormat'
import { DiaLabel, TituloProva } from './RotuloDia'
import './ProvaInteira.css'

export type ProvaAbertaHub = {
  sessao: Sessao
  ano: number | null
  dia: DiaProva
  respondidas: number
  total: number
}

export type ProvaConcluidaHub = {
  sessao: Sessao
  ano: number | null
  dia: DiaProva
  total: number
  acertos: number
  pendentes: number
}

export type ProvaHubResumo = {
  aberta: ProvaAbertaHub | null
  concluidas: ProvaConcluidaHub[]
}

type FiltroDia = 'todas' | DiaProva

const FILTROS_DIA: FiltroDia[] = ['todas', 1, 2]

type Props = {
  resumo: ProvaHubResumo | null
  carregando: boolean
  erro: boolean
  onTentarNovamente: () => void
  onRetomar: (sessaoId: string) => void
  onNovaProva: () => void
  onAbrirConcluida: (sessaoId: string) => void
}

/**
 * Tempo restante exibido no hub: estático, sem relógio rodando. O tempo só
 * corre dentro da tela de resolução da prova; aqui nada foi consumido, então
 * mostra o limite integral da edição/dia.
 */
function TempoRestante({ limiteMin }: { limiteMin: number }) {
  return (
    <p className="prova-hub__remaining">
      Tempo restante: {formatarRelogio(limiteMin * 60)}
    </p>
  )
}

export function ProvaInteiraHub({
  resumo,
  carregando,
  erro,
  onTentarNovamente,
  onRetomar,
  onNovaProva,
  onAbrirConcluida,
}: Props) {
  const [filtroDia, setFiltroDia] = useState<FiltroDia>('todas')

  const aberta = resumo?.aberta ?? null
  const concluidas = resumo?.concluidas ?? []
  const abertas = aberta ? 1 : 0
  const limiteAtingido = abertas >= LIMITE_SESSOES_ABERTAS.prova_inteira

  const concluidasFiltradas =
    filtroDia === 'todas'
      ? concluidas
      : concluidas.filter((item) => item.dia === filtroDia)

  if (erro) {
    return (
      <div className="prova-hub">
        <div className="prova-hub__state" role="alert">
          <p className="prova-hub__state-title">Não foi possível carregar as provas</p>
          <p className="prova-hub__state-text">Os dados locais não foram carregados.</p>
          <Button onClick={onTentarNovamente}>Tentar novamente</Button>
        </div>
      </div>
    )
  }

  if (carregando || !resumo) {
    return (
      <div className="prova-hub" aria-busy="true" aria-label="Carregando provas">
        <div className="prova-hub__skeleton prova-hub__skeleton--title" />
        <div className="prova-hub__skeleton prova-hub__skeleton--card" />
        <div className="prova-hub__skeleton prova-hub__skeleton--button" />
        <div className="prova-hub__skeleton prova-hub__skeleton--title prova-hub__skeleton--spaced" />
        <div className="prova-hub__skeleton prova-hub__skeleton--card prova-hub__skeleton--short" />
      </div>
    )
  }

  return (
    <div className="prova-hub">
      <section className="prova-hub__ongoing" aria-labelledby="prova-em-andamento">
        <h2 className="prova-hub__section-title" id="prova-em-andamento">
          Em andamento
        </h2>

        {aberta ? (
          <article className="prova-hub__current">
            <div className="prova-hub__current-head">
              <span className="prova-hub__item-title">
                <TituloProva ano={aberta.ano} dia={aberta.dia} />
              </span>
              <span className="prova-hub__counter">
                {aberta.respondidas}/{aberta.total}
              </span>
            </div>
            <div
              className="prova-hub__progress"
              role="progressbar"
              aria-label="Progresso da prova"
              aria-valuemin={0}
              aria-valuemax={aberta.total}
              aria-valuenow={aberta.respondidas}
            >
              <span
                style={{
                  width: `${
                    aberta.total > 0
                      ? Math.min(100, (aberta.respondidas / aberta.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <TempoRestante
              limiteMin={tempoLimiteDaSessao(aberta.sessao, aberta.ano, aberta.dia)}
            />
            <Button
              className="prova-hub__resume"
              onClick={() => onRetomar(aberta.sessao.id)}
            >
              Retomar prova
            </Button>
          </article>
        ) : (
          <p className="prova-hub__empty">Nenhuma prova em andamento.</p>
        )}
      </section>

      <div className="prova-hub__new-wrap">
        <button
          type="button"
          className="prova-hub__new"
          disabled={limiteAtingido}
          aria-describedby={limiteAtingido ? 'prova-limite' : undefined}
          onClick={onNovaProva}
        >
          <PlusIcon className="prova-hub__new-icon" />
          <span>Nova prova</span>
        </button>
        {limiteAtingido ? (
          <p className="prova-hub__limit" id="prova-limite" role="status">
            Limite de 1 prova em andamento atingido.
          </p>
        ) : null}
      </div>

      <section className="prova-hub__history" aria-labelledby="prova-concluidas">
        <div className="prova-hub__history-head">
          <h2 className="prova-hub__section-title" id="prova-concluidas">
            Provas concluídas
          </h2>
          <span className="prova-hub__history-count">
            {concluidasFiltradas.length}{' '}
            {concluidasFiltradas.length === 1 ? 'concluída' : 'concluídas'}
          </span>
        </div>

        <div
          className="prova-seg prova-seg--3 prova-hub__segments"
          role="group"
          aria-label="Filtrar provas concluídas por dia"
        >
          {FILTROS_DIA.map((filtro) => (
            <button
              key={filtro}
              type="button"
              className="prova-seg__btn"
              aria-pressed={filtroDia === filtro}
              onClick={() => setFiltroDia(filtro)}
            >
              <span className="prova-seg__pill">
                {filtro === 'todas' ? 'Todas' : <DiaLabel dia={filtro} />}
              </span>
            </button>
          ))}
        </div>

        {concluidasFiltradas.length === 0 ? (
          <p className="prova-hub__empty prova-hub__empty--history">
            {concluidas.length === 0
              ? 'Nenhuma prova concluída ainda.'
              : 'Nenhuma prova concluída neste dia.'}
          </p>
        ) : (
          <ul className="prova-hub__done-group">
            {concluidasFiltradas.map((item) => {
              const titulo = formatarTituloProva(item.ano, item.dia)
              const data = formatarData(item.sessao.fim ?? item.sessao.inicio)
              return (
                <li key={item.sessao.id} className="prova-hub__done-item">
                  <button
                    type="button"
                    className="prova-hub__done-main"
                    aria-label={`Abrir prova ${titulo}`}
                    onClick={() => onAbrirConcluida(item.sessao.id)}
                  >
                    <span className="prova-hub__item-info">
                      <span className="prova-hub__item-title">
                        <TituloProva ano={item.ano} dia={item.dia} />
                      </span>
                      <span className="prova-hub__item-meta">
                        <span>{data}</span>
                        {item.pendentes > 0 ? (
                          <span className="prova-hub__done-pending">
                            {' · '}
                            {item.pendentes}{' '}
                            {item.pendentes === 1 ? 'pendente' : 'pendentes'}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="prova-hub__done-score">
                      {item.acertos}/{item.total}
                    </span>
                    <ChevronIcon className="prova-hub__chevron" />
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
