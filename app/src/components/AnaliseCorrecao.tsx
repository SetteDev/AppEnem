import { useMemo, useState } from 'react'
import type { CorrecaoPorIA, Redacao } from '../data'
import { ArrowBackIcon } from './icons'
import {
  competenciasDoCorretor,
  corretoresPrincipais,
  notaTotalNasCompetencias,
  rotuloCorretor,
} from './redacaoFormat'
import './Redacao.css'
import './RedacaoResultado.css'

type Props = {
  redacao: Redacao
  corretores: CorrecaoPorIA[]
  /** Índice do corretor tocado no botão `Ver análise`. */
  inicial: number
  onVoltar: () => void
}

type TomCompetencia = 'padrao' | 'sucesso' | 'atencao'

function tomDaNota(nota: number | null | undefined): TomCompetencia {
  if (nota === 200) return 'sucesso'
  if (nota !== null && nota !== undefined && nota <= 120) return 'atencao'
  return 'padrao'
}

export function AnaliseCorrecao({ redacao, corretores, inicial, onVoltar }: Props) {
  const lista = useMemo(() => {
    const principais = corretoresPrincipais(corretores).filter((item) => !item.erro)
    const terceiro = corretores.find((item) => item.papel === 'desempate' && !item.erro)
    if (principais.length > 0) return terceiro ? [...principais, terceiro] : principais
    return corretores.filter((item) => !item.erro)
  }, [corretores])

  const principaisIds = useMemo(
    () => corretoresPrincipais(lista).map((item) => item.id),
    [lista],
  )

  const [selecionado, setSelecionado] = useState(() =>
    lista.length === 0 ? 0 : Math.min(Math.max(inicial, 0), lista.length - 1),
  )

  const corretor = lista[selecionado] ?? null
  const competencias = corretor ? competenciasDoCorretor(corretor, redacao.tipo) : []
  const alvo = competencias.length * 200 || 200
  const total = corretor ? notaTotalNasCompetencias(corretor, competencias) : null
  const feedbackGeral = corretor?.feedback?.trim() ?? ''

  return (
    <section className="redacao resultado-redacao" aria-label="Análise da correção">
      <header className="resultado__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="resultado__titulo">Análise da correção</p>
      </header>

      <div className="resultado__scroll">
        {lista.length > 1 ? (
          <div className="analise__segmento" role="tablist" aria-label="Escolher corretor">
            {lista.map((item, indice) => {
              const posPrincipal = principaisIds.indexOf(item.id)
              const rotulo =
                item.papel === 'desempate'
                  ? 'Corretor 3'
                  : rotuloCorretor(posPrincipal >= 0 ? posPrincipal : indice)
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={indice === selecionado}
                  className="analise__segmento-btn"
                  onClick={() => setSelecionado(indice)}
                >
                  {rotulo}
                </button>
              )
            })}
          </div>
        ) : null}

        {!corretor ? (
          <div className="redacao__state" role="alert">
            <p className="redacao__state-title">Sem análise disponível</p>
            <p className="redacao__state-text">Esta correção não tem corretor com resposta para exibir.</p>
          </div>
        ) : (
          <>
            <div className="analise__resumo">
              <div className="analise__resumo-topo">
                <span className="analise__resumo-rotulo">Nota do corretor</span>
                <span className="analise__resumo-nota">
                  <strong>{total ?? '—'}</strong>
                  <span>/{alvo}</span>
                </span>
              </div>
              <span className="card-divisor" aria-hidden="true" />
              <div className="analise__feedback">
                <p className="analise__bloco-rotulo">Avaliação geral</p>
                <p className={`analise__texto${feedbackGeral ? '' : ' analise__texto--vazio'}`}>
                  {feedbackGeral || 'Este corretor não registrou avaliação geral.'}
                </p>
              </div>
            </div>

            <section className="resultado__secao" aria-labelledby="analise-competencias">
              <h2 className="redacao__section-label" id="analise-competencias">
                Por competência
              </h2>
              <ul className="analise-competencias">
                {competencias.map(({ sigla, nome }) => {
                  const nota = corretor.notas_competencias[sigla]
                  const tom = tomDaNota(nota)
                  const pct =
                    nota === null || nota === undefined
                      ? 0
                      : Math.max(0, Math.min(100, (nota / 200) * 100))
                  const texto = corretor.feedback_competencias?.[sigla]
                  return (
                    <li key={sigla} className={`analise-comp analise-comp--${tom}`}>
                      <div className="analise-comp__topo">
                        <span className="comp-badge" aria-hidden="true">
                          {sigla}
                        </span>
                        <div className="comp-corpo">
                          <div className="comp-topo">
                            <span className="comp-nome">{nome}</span>
                            <span className="comp-nota">
                              <strong>{nota ?? '—'}</strong>
                              <span>/200</span>
                            </span>
                          </div>
                          <div className="comp-barra" aria-hidden="true">
                            <span className="comp-barra__fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                      {texto ? (
                        <>
                          <span className="card-divisor" aria-hidden="true" />
                          <p className="analise-comp__texto">{texto}</p>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}
      </div>
    </section>
  )
}
