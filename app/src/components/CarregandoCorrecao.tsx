import { useEffect, useRef, useState } from 'react'
import {
  repositorio,
  type Correcao,
  type CorrecaoPorIA,
  type Redacao,
} from '../data'
import { ArcoPontuacao } from './ArcoPontuacao'
import { BarraProgresso } from './BarraProgresso'
import { Button } from './Button'
import { Contador, ContadorRevelado } from './Contador'
import { ArrowBackIcon, LockIcon } from './icons'
import {
  alvoNota,
  competenciasAvaliadas,
  correcaoDeReferencia,
  corretoresPrincipais,
  notaTotalCorretor,
  rotuloCorretor,
  type CompetenciaRedacao,
} from './redacaoFormat'
import './Redacao.css'
import './RedacaoResultado.css'

type Props = {
  redacao: Redacao
  /** `inicial`: pós-envio; `desempate`: 2 corretores responderam e a 3ª IA ainda não. */
  modo: 'inicial' | 'desempate'
  onVoltar: () => void
  onConcluirInicial: () => void
  onVerAnalise: (corretores: CorrecaoPorIA[], indice: number) => void
  onVerTexto: () => void
}

type DadosDesempate = {
  correcao: Correcao
  corretores: CorrecaoPorIA[]
}

const DURACAO_INICIAL_MS = 1800
const INTERVALO_FRASES_INICIAL_MS = 1100
const INTERVALO_FRASES_DESEMPATE_MS = 2400

const FRASES_INICIAL = [
  'Analisando sua redação…',
  'Verificando a argumentação…',
  'Conferindo a proposta de intervenção…',
]

const FRASES_DESEMPATE = [
  'Lendo sua argumentação…',
  'Comparando as notas dos corretores…',
  'Fechando a competência divergente…',
]

export function CarregandoCorrecao({
  redacao,
  modo,
  onVoltar,
  onConcluirInicial,
  onVerAnalise,
  onVerTexto,
}: Props) {
  const [dados, setDados] = useState<DadosDesempate | null>(null)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [fraseIndice, setFraseIndice] = useState(0)
  const concluirRef = useRef(onConcluirInicial)

  useEffect(() => {
    concluirRef.current = onConcluirInicial
  })

  useEffect(() => {
    if (modo !== 'inicial') return
    const id = window.setTimeout(() => concluirRef.current(), DURACAO_INICIAL_MS)
    return () => window.clearTimeout(id)
  }, [modo])

  useEffect(() => {
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduzido) return
    const total = (modo === 'inicial' ? FRASES_INICIAL : FRASES_DESEMPATE).length
    const id = window.setInterval(
      () => setFraseIndice((indice) => (indice + 1) % total),
      modo === 'inicial' ? INTERVALO_FRASES_INICIAL_MS : INTERVALO_FRASES_DESEMPATE_MS,
    )
    return () => window.clearInterval(id)
  }, [modo])

  useEffect(() => {
    if (modo !== 'desempate') return
    let ativo = true

    async function carregar() {
      setErro(false)
      try {
        const correcoes = await repositorio.getCorrecoesDaRedacao(redacao.id)
        const correcao = correcaoDeReferencia(correcoes)
        if (!correcao) {
          if (ativo) setErro(true)
          return
        }
        const porIA = await repositorio.getCorrecaoPorIA(correcao.id)
        if (!ativo) return
        setDados({ correcao, corretores: corretoresPrincipais(porIA) })
      } catch {
        if (ativo) setErro(true)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [modo, redacao.id, recarregar])

  const competencias = competenciasAvaliadas(redacao.tipo)
  const alvo = alvoNota(redacao.tipo)
  const frases = modo === 'inicial' ? FRASES_INICIAL : FRASES_DESEMPATE
  const frase = frases[fraseIndice % frases.length]
  const mostrarNeutro = modo === 'inicial' || (!dados && !erro)
  const divergentes = dados?.correcao.competencias_divergentes ?? []
  const tituloDesempate =
    divergentes.length === 0
      ? 'Desempate em andamento'
      : divergentes.length === 1
        ? `Desempate da ${divergentes[0]} em andamento`
        : `Desempate em andamento (${divergentes.join(', ')})`

  return (
    <section
      className="redacao resultado-redacao"
      aria-label={modo === 'inicial' ? `Carregando correção — ${redacao.titulo}` : `Desempate em andamento — ${redacao.titulo}`}
    >
      <header className="resultado__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="resultado__titulo">{redacao.titulo}</p>
      </header>

      <div className="resultado__scroll" aria-busy={mostrarNeutro}>
        {erro ? (
          <div className="redacao__state" role="alert">
            <p className="redacao__state-title">Não foi possível carregar o desempate</p>
            <p className="redacao__state-text">Os corretores desta redação não foram carregados.</p>
            <Button onClick={() => setRecarregar((valor) => valor + 1)}>Tentar novamente</Button>
          </div>
        ) : mostrarNeutro ? (
          <>
            <ArcoPontuacao valor={null} alvo={alvo} shimmer />
            <div className="carregando__aviso">
              <p className="carregando__frase">{frase}</p>
              <div className="carregando__barra" role="progressbar" aria-label="Carregando correção">
                <span />
              </div>
            </div>
            <CompetenciasSkeleton competencias={competencias} />
            <AvaliacoesSkeleton competencias={competencias} />
          </>
        ) : dados ? (
          <>
            <ArcoPontuacao valor={null} alvo={alvo} shimmer legenda="Aguardando desempate" />

            <div className="carregando__aviso carregando__aviso--desempate" role="status">
              <p className="carregando__aviso-titulo">{tituloDesempate}</p>
              <p className="carregando__frase">{frase}</p>
              <div
                className="carregando__barra carregando__barra--aviso"
                role="progressbar"
                aria-label="Desempate em andamento"
              >
                <span />
              </div>
            </div>

            <section className="resultado__secao" aria-labelledby="carregando-competencias">
              <h2 className="redacao__section-label" id="carregando-competencias">
                Competências
              </h2>
              <ul className="competencias">
                {competencias.map(({ sigla, nome }) => {
                  if (divergentes.includes(sigla)) {
                    return (
                      <li key={sigla} className="comp-linha comp-linha--desempate">
                        <span className="comp-badge" aria-hidden="true">
                          {sigla}
                        </span>
                        <div className="comp-corpo">
                          <div className="comp-topo">
                            <span className="comp-nome">{nome}</span>
                            <span className="comp-nota comp-nota--desempate">Desempatando</span>
                          </div>
                          <div className="comp-barra comp-barra--shimmer" aria-hidden="true">
                            <span className="comp-barra__shimmer" />
                          </div>
                        </div>
                      </li>
                    )
                  }
                  const valor = dados.correcao.notas_competencias[sigla]
                  const pct =
                    valor === null || valor === undefined
                      ? 0
                      : Math.max(0, Math.min(100, (valor / 200) * 100))
                  return (
                    <li key={sigla} className="comp-linha">
                      <span className="comp-badge" aria-hidden="true">
                        {sigla}
                      </span>
                      <div className="comp-corpo">
                        <div className="comp-topo">
                          <span className="comp-nome">{nome}</span>
                          <span className="comp-nota">
                            <strong>{valor ?? '—'}</strong>
                            <span>/200</span>
                          </span>
                        </div>
                        <BarraProgresso
                          valor={pct}
                          chave={`${redacao.id}:${sigla}`}
                          className="comp-barra"
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="resultado__secao" aria-labelledby="carregando-avaliacoes">
              <h2 className="redacao__section-label" id="carregando-avaliacoes">
                Avaliações
              </h2>
              <div className={`avaliacoes${dados.corretores.length === 1 ? ' avaliacoes--unica' : ''}`}>
                {dados.corretores.map((corretor, indice) => {
                  const total = notaTotalCorretor(corretor, redacao.tipo)
                  return (
                    <article key={corretor.id} className="avaliacao-card">
                      <div className="avaliacao__topo">
                        <span className="avaliacao__nome">{rotuloCorretor(indice)}</span>
                        <span className="avaliacao__total">
                          {total !== null ? (
                            <Contador valor={total} duracao="curta" />
                          ) : (
                            '—'
                          )}
                        </span>
                      </div>
                      <span className="card-divisor" aria-hidden="true" />
                      <ul className="avaliacao__notas">
                        {competencias.map(({ sigla }) => (
                          <li
                            key={sigla}
                            className={`avaliacao__linha${
                              divergentes.includes(sigla) ? ' avaliacao__linha--desempate' : ''
                            }`}
                          >
                            <span className="avaliacao__comp">{sigla}</span>
                            <span className="avaliacao__valor">
                              {corretor.notas_competencias[sigla] !== null &&
                              corretor.notas_competencias[sigla] !== undefined ? (
                                <ContadorRevelado
                                  valor={corretor.notas_competencias[sigla] as number}
                                  chave={`carregando:${dados.correcao.id}:${corretor.id}:${sigla}`}
                                  duracao="curta"
                                />
                              ) : (
                                '—'
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <Button
                        variant="secondary"
                        className="avaliacao__btn"
                        onClick={() => onVerAnalise(dados.corretores, indice)}
                      >
                        Ver análise
                      </Button>
                    </article>
                  )
                })}
              </div>
            </section>

            <button
              type="button"
              className="texto-enviado"
              onClick={onVerTexto}
            >
              <span className="texto-enviado__esq">
                <LockIcon className="texto-enviado__icone" />
                <span className="texto-enviado__rotulo">Texto enviado</span>
              </span>
              <span className="texto-enviado__acao">Ver redação →</span>
            </button>
          </>
        ) : null}
      </div>
    </section>
  )
}

function CompetenciasSkeleton({ competencias }: { competencias: readonly CompetenciaRedacao[] }) {
  return (
    <section className="resultado__secao" aria-labelledby="carregando-competencias-skeleton">
      <h2 className="redacao__section-label" id="carregando-competencias-skeleton">
        Competências
      </h2>
      <ul className="competencias">
        {competencias.map(({ sigla, nome }) => (
          <li key={sigla} className="comp-linha">
            <span className="comp-badge" aria-hidden="true">
              {sigla}
            </span>
            <div className="comp-corpo">
              <div className="comp-topo">
                <span className="comp-nome">{nome}</span>
                <span className="comp-nota-skeleton" aria-hidden="true" />
              </div>
              <div className="comp-barra comp-barra--shimmer" aria-hidden="true">
                <span className="comp-barra__shimmer" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AvaliacoesSkeleton({ competencias }: { competencias: readonly CompetenciaRedacao[] }) {
  return (
    <section className="resultado__secao" aria-labelledby="carregando-avaliacoes-skeleton">
      <h2 className="redacao__section-label" id="carregando-avaliacoes-skeleton">
        Avaliações
      </h2>
      <div className="avaliacoes">
        {[0, 1].map((indice) => (
          <div key={indice} className="avaliacao-card" aria-hidden="true">
            <div className="avaliacao__topo">
              <span className="avaliacao__nome">{rotuloCorretor(indice)}</span>
              <span className="avaliacao__total-skeleton" />
            </div>
            <span className="card-divisor" />
            <ul className="avaliacao__notas">
              {competencias.map(({ sigla }) => (
                <li key={sigla} className="avaliacao__linha">
                  <span className="avaliacao__comp">{sigla}</span>
                  <span className="avaliacao__valor-skeleton" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
