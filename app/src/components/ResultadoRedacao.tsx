import { useEffect, useRef, useState } from 'react'
import {
  repetirCorretoresFalhantes,
  repositorio,
  USUARIO_DESENVOLVIMENTO,
  type Correcao,
  type CorrecaoPorIA,
  type Redacao,
} from '../data'
import { ArcoPontuacao } from './ArcoPontuacao'
import { BarraProgresso } from './BarraProgresso'
import { Button } from './Button'
import { Contador, ContadorRevelado } from './Contador'
import { ArrowBackIcon, LockIcon } from './icons'
import type { EstadoAnimacaoRedacao } from './useRevelacaoProgresso'
import {
  alvoNota,
  calcularComparativoDesempate,
  competenciasAvaliadas,
  correcaoDeReferencia,
  corretoresPrincipais,
  faixaDaNota,
  faixasDaNota,
  notaFinalCorrecao,
  notaTotalCorretor,
  rotuloCorretor,
  type ComparativoDesempate,
} from './redacaoFormat'
import './Redacao.css'
import './RedacaoResultado.css'

type Props = {
  redacao: Redacao
  onVoltar: () => void
  onVerAnalise: (correcao: Correcao, corretores: CorrecaoPorIA[], indice: number) => void
  onAviso: (mensagem: string) => void
  /** Abre a Tela 13 (Leitura bloqueada) a partir do card Texto enviado. */
  onVerTexto: () => void
  /** Confirma finalização parcial, voltando ao Hub com toast e marcação na linha. */
  onFinalizarParcial: (mensagem: string) => void
  /** Avisa o Hub quando uma ação mock altera notas/status da correção. */
  onDadosAlterados?: () => void
  /** Memória de animações por visita à tela principal (compartilhada com a Análise). */
  estadoAnimacao: EstadoAnimacaoRedacao
}

type DadosResultado = {
  correcao: Correcao
  porIA: CorrecaoPorIA[]
  delta: number | null
}

type ModoResultado = 'normal' | 'desempate' | 'parcial'

const DURACAO_NOVA_TENTATIVA_MS = 1500

/** Variação de pontos em relação à última redação corrigida do mesmo tipo anterior a esta. */
async function calcularDelta(
  redacao: Redacao,
  correcaoAtual: Correcao,
  redacoes: Redacao[],
): Promise<number | null> {
  const tipo = redacao.tipo
  const notaAtual = notaFinalCorrecao(correcaoAtual, tipo)
  if (notaAtual === null) return null

  const dataAtual = Date.parse(correcaoAtual.atualizado_em)
  const candidatas = redacoes.filter(
    (item) =>
      item.id !== redacao.id &&
      item.tipo === tipo &&
      (item.status === 'corrigida' || item.status === 'enviada'),
  )

  const anteriores = await Promise.all(
    candidatas.map(async (item) => {
      const correcoes = await repositorio.getCorrecoesDaRedacao(item.id)
      const finais = correcoes
        .filter((correcao) => correcao.status === 'final')
        .sort((a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em))
      for (const correcao of finais) {
        const nota = notaFinalCorrecao(correcao, tipo)
        if (nota !== null) {
          return { nota, data: Date.parse(correcao.atualizado_em) }
        }
      }
      return null
    }),
  )

  const previas = anteriores
    .filter(
      (item): item is { nota: number; data: number } =>
        item !== null && item.data < dataAtual,
    )
    .sort((a, b) => b.data - a.data)
  if (previas.length === 0) return null

  const delta = notaAtual - previas[0].nota
  return delta === 0 ? null : delta
}

export function ResultadoRedacao({
  redacao,
  onVoltar,
  onVerAnalise,
  onAviso,
  onVerTexto,
  onFinalizarParcial,
  onDadosAlterados,
  estadoAnimacao,
}: Props) {
  // Anima uma vez por abertura da tela principal; voltar de Ver análise ou
  // Ver redação reutiliza o mesmo registry e não redispara arco/barras/números.
  const [animar] = useState(() => !estadoAnimacao.vistos.has('resultado'))
  useEffect(() => {
    estadoAnimacao.marcarVisto('resultado')
  }, [estadoAnimacao])

  const [dados, setDados] = useState<DadosResultado | null>(null)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [tentando, setTentando] = useState(false)
  const timerTentativaRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerTentativaRef.current !== null) window.clearTimeout(timerTentativaRef.current)
    }
  }, [])

  useEffect(() => {
    let ativo = true

    async function carregar() {
      setErro(false)
      try {
        const [correcoes, redacoes] = await Promise.all([
          repositorio.getCorrecoesDaRedacao(redacao.id),
          repositorio.getRedacoes(USUARIO_DESENVOLVIMENTO),
        ])
        const correcao = correcaoDeReferencia(correcoes)
        if (!correcao) {
          if (ativo) setErro(true)
          return
        }
        const [porIA, delta] = await Promise.all([
          repositorio.getCorrecaoPorIA(correcao.id),
          calcularDelta(redacao, correcao, redacoes),
        ])
        if (!ativo) return
        setDados({ correcao, porIA, delta })
      } catch {
        if (ativo) setErro(true)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [redacao, recarregar])

  const competencias = competenciasAvaliadas(redacao.tipo)
  const alvo = alvoNota(redacao.tipo)

  function tentarNovamente() {
    if (tentando) return
    setTentando(true)
    timerTentativaRef.current = window.setTimeout(() => {
      timerTentativaRef.current = null
      void (async () => {
        try {
          await repetirCorretoresFalhantes(redacao.id)
          setDados(null)
          setRecarregar((valor) => valor + 1)
          onDadosAlterados?.()
        } catch {
          onAviso('Não foi possível repetir a correção agora.')
        } finally {
          setTentando(false)
        }
      })()
    }, DURACAO_NOVA_TENTATIVA_MS)
  }

  return (
    <section className="redacao resultado-redacao" aria-label={`Resultado — ${redacao.titulo}`}>
      <header className="resultado__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="resultado__titulo">{redacao.titulo}</p>
      </header>

      <div className="resultado__scroll">
        {erro ? (
          <div className="redacao__state" role="alert">
            <p className="redacao__state-title">Não foi possível abrir o resultado</p>
            <p className="redacao__state-text">A correção desta redação não foi carregada.</p>
            <Button onClick={() => setRecarregar((valor) => valor + 1)}>Tentar novamente</Button>
          </div>
        ) : !dados ? (
          <div className="resultado__carregando" aria-busy="true" aria-label="Carregando resultado">
            <span className="resultado__skeleton resultado__skeleton--arco" />
            <span className="resultado__skeleton resultado__skeleton--card" />
          </div>
        ) : (
          <ResultadoConteudo
            redacao={redacao}
            animar={animar}
            dados={dados}
            competencias={competencias}
            alvo={alvo}
            tentando={tentando}
            onTentarNovamente={tentarNovamente}
            onVerAnalise={onVerAnalise}
            onVerTexto={onVerTexto}
            onFinalizarParcial={onFinalizarParcial}
          />
        )}
      </div>
    </section>
  )
}

type ConteudoProps = {
  redacao: Redacao
  animar: boolean
  dados: DadosResultado
  competencias: ReturnType<typeof competenciasAvaliadas>
  alvo: number
  tentando: boolean
  onTentarNovamente: () => void
  onVerAnalise: (correcao: Correcao, corretores: CorrecaoPorIA[], indice: number) => void
  onVerTexto: () => void
  onFinalizarParcial: (mensagem: string) => void
}

function ResultadoConteudo({
  redacao,
  animar,
  dados,
  competencias,
  alvo,
  tentando,
  onTentarNovamente,
  onVerAnalise,
  onVerTexto,
  onFinalizarParcial,
}: ConteudoProps) {
  const { correcao, porIA, delta } = dados
  const principais = corretoresPrincipais(porIA)
  const terceiro = porIA.find((item) => item.papel === 'desempate') ?? null
  const terceiroComResposta = terceiro && !terceiro.erro ? terceiro : null

  const modo: ModoResultado =
    correcao.status === 'parcial'
      ? 'parcial'
      : correcao.status === 'final' && correcao.competencias_divergentes.length > 0
        ? 'desempate'
        : 'normal'

  const principaisOk = principais.filter((item) => !item.erro)
  const corretoresAnalise: CorrecaoPorIA[] =
    modo === 'desempate' && terceiroComResposta
      ? [...principaisOk, terceiroComResposta]
      : principaisOk

  if (modo === 'parcial') {
    return (
      <ResultadoParcial
        correcao={correcao}
        animar={animar}
        principais={principais}
        terceiro={terceiro}
        competencias={competencias}
        alvo={alvo}
        tentando={tentando}
        onTentarNovamente={onTentarNovamente}
        onVerAnalise={onVerAnalise}
        onVerTexto={onVerTexto}
        onFinalizarParcial={onFinalizarParcial}
      />
    )
  }

  const nota = notaFinalCorrecao(correcao, redacao.tipo)
  const faixaAtual = nota === null ? null : faixaDaNota(nota, alvo)
  const faixas = faixasDaNota(alvo)
  const divergentes = modo === 'desempate' ? correcao.competencias_divergentes : []
  const comparativos = new Map<string, ComparativoDesempate>()
  if (modo === 'desempate' && terceiroComResposta) {
    for (const sigla of divergentes) {
      const comp = calcularComparativoDesempate(
        sigla,
        principais[0]?.notas_competencias[sigla],
        principais[1]?.notas_competencias[sigla],
        terceiroComResposta.notas_competencias[sigla],
      )
      if (comp) comparativos.set(sigla, comp)
    }
  }

  const resumoTerceiro = divergentes
    .map((sigla) => `${sigla}: ${terceiroComResposta?.notas_competencias[sigla] ?? '—'}`)
    .join(' · ')

  return (
    <>
      <ArcoPontuacao valor={nota} alvo={alvo} delta={delta} semAnimacao={!animar} />

      <section className="faixas" aria-label="Faixas de nota">
        {faixas.map((faixa) => (
          <div
            key={faixa.id}
            className={`faixa${faixaAtual === faixa.id ? ' faixa--atual' : ''}`}
          >
            <span className={`faixa__dot faixa__dot--${faixa.id}`} aria-hidden="true" />
            <span className="faixa__rotulo">{faixa.rotulo}</span>
            <span className="faixa__valor">{faixa.faixa}</span>
          </div>
        ))}
      </section>

      <section className="resultado__secao" aria-labelledby="resultado-competencias">
        <h2 className="redacao__section-label" id="resultado-competencias">
          Competências
        </h2>
        <ul className="competencias">
          {competencias.map(({ sigla, nome }) => {
            const valor = correcao.notas_competencias[sigla]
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
                    <span className="comp-nome-grupo">
                      <span className="comp-nome">{nome}</span>
                      {divergentes.includes(sigla) ? (
                        <span className="comp-chip-desempate">Desempate</span>
                      ) : null}
                    </span>
                    <span className="comp-nota">
                      <strong>
                        {valor !== null && valor !== undefined ? (
                          <ContadorRevelado
                            valor={valor}
                            chave={`resultado:${redacao.id}:${sigla}`}
                            duracao="longa"
                            semAnimacao={!animar}
                          />
                        ) : (
                          '—'
                        )}
                      </strong>
                      <span>/200</span>
                    </span>
                  </div>
                  <BarraProgresso
                    valor={pct}
                    chave={`${redacao.id}:${sigla}`}
                    className="comp-barra"
                    semAnimacao={!animar}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="resultado__secao" aria-labelledby="resultado-avaliacoes">
        <h2 className="redacao__section-label" id="resultado-avaliacoes">
          Avaliações
        </h2>
        <div className={`avaliacoes${corretoresAnalise.length === 1 ? ' avaliacoes--unica' : ''}`}>
          {principais.map((corretor, indice) => {
            const total = notaTotalCorretor(corretor, redacao.tipo)
            const indiceAnalise = corretoresAnalise.findIndex((item) => item.id === corretor.id)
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
                  {competencias.map(({ sigla }) => {
                    const comp = comparativos.get(sigla)
                    const classeValor = !comp
                      ? 'avaliacao__valor'
                      : comp.indicesUsadas.includes(indice)
                        ? 'avaliacao__valor avaliacao__valor--usada'
                        : 'avaliacao__valor avaliacao__valor--descartada'
                    return (
                      <li key={sigla} className="avaliacao__linha">
                        <span className="avaliacao__comp">{sigla}</span>
                        <span className={classeValor}>
                          {corretor.notas_competencias[sigla] !== null &&
                          corretor.notas_competencias[sigla] !== undefined ? (
                            <ContadorRevelado
                              valor={corretor.notas_competencias[sigla] as number}
                              chave={`resultado:${redacao.id}:${corretor.id}:${sigla}`}
                              duracao="longa"
                              semAnimacao={!animar}
                            />
                          ) : (
                            '—'
                          )}
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <Button
                  variant="secondary"
                  className="avaliacao__btn"
                  onClick={() =>
                    onVerAnalise(correcao, corretoresAnalise, indiceAnalise >= 0 ? indiceAnalise : indice)
                  }
                >
                  Ver análise
                </Button>
              </article>
            )
          })}

          {modo === 'desempate' && terceiroComResposta ? (
            <article className="avaliacao-card desempate-card">
              <div className="avaliacao__topo">
                <span className="avaliacao__nome">Corretor 3 · Desempate</span>
                <span className="desempate-card__resumo">{resumoTerceiro}</span>
              </div>

              <div className="desempate-blocos">
                {divergentes.map((sigla) => {
                  const comp = comparativos.get(sigla)
                  if (!comp) return null
                  return (
                    <div key={sigla} className="desempate-comp">
                      <div className="desempate-grid">
                        {(['Corretor 1', 'Corretor 2', 'Corretor 3'] as const).map(
                          (rotuloSlot, slot) => {
                            const usada = comp.indicesUsadas.includes(slot)
                            return (
                              <div
                                key={rotuloSlot}
                                className={`desempate-opcao desempate-opcao--${
                                  usada ? 'usada' : 'descartada'
                                }`}
                              >
                                <span className="desempate-opcao__rotulo">{rotuloSlot}</span>
                                <span className="desempate-opcao__nota">{comp.notas[slot]}</span>
                                <span className="desempate-opcao__estado">
                                  {usada ? 'Usada' : 'Descartada'}
                                </span>
                              </div>
                            )
                          },
                        )}
                      </div>
                      <p className="desempate-formula">
                        {comp.valorMeioPrevalece ? (
                          <>
                            {`Média final da ${sigla}: prevalece o valor do meio (`}
                            <strong>{comp.media}</strong>
                            {')'}
                          </>
                        ) : (
                          <>
                            {`Média final da ${sigla}: (${comp.notas[comp.indicesUsadas[0]]} + ${comp.notas[comp.indicesUsadas[1]]}) ÷ 2 = `}
                            <strong>{comp.media}</strong>
                          </>
                        )}
                      </p>
                    </div>
                  )
                })}
              </div>

              <Button
                variant="secondary"
                className="avaliacao__btn"
                onClick={() =>
                  onVerAnalise(correcao, corretoresAnalise, corretoresAnalise.length - 1)
                }
              >
                Ver análise
              </Button>
            </article>
          ) : null}
        </div>
      </section>

      <CartaoTextoEnviado onVerTexto={onVerTexto} />
    </>
  )
}

type ParcialProps = {
  correcao: Correcao
  animar: boolean
  principais: CorrecaoPorIA[]
  terceiro: CorrecaoPorIA | null
  competencias: ReturnType<typeof competenciasAvaliadas>
  alvo: number
  tentando: boolean
  onTentarNovamente: () => void
  onVerAnalise: (correcao: Correcao, corretores: CorrecaoPorIA[], indice: number) => void
  onVerTexto: () => void
  onFinalizarParcial: (mensagem: string) => void
}

function ResultadoParcial({
  correcao,
  animar,
  principais,
  terceiro,
  competencias,
  alvo,
  tentando,
  onTentarNovamente,
  onVerAnalise,
  onVerTexto,
  onFinalizarParcial,
}: ParcialProps) {
  const falhouPrincipal = principais.some((item) => item.erro)
  const falhaDoTerceiro = !falhouPrincipal && Boolean(terceiro?.erro)
  const divergentes = correcao.competencias_divergentes
  const corretoresOk = principais.filter((item) => !item.erro)

  const tituloBanner = falhaDoTerceiro
    ? divergentes.length === 1
      ? `Divergência alta na ${divergentes[0]}`
      : divergentes.length > 1
        ? `Divergência alta em ${divergentes.join(', ')}`
        : 'Divergência alta na correção'
    : 'Um corretor não respondeu'
  const textoBanner = falhaDoTerceiro
    ? 'O 3° corretor não respondeu. Tente novamente para fechar a nota final.'
    : 'Tente novamente para concluir a correção.'

  return (
    <>
      <ArcoPontuacao
        valor={null}
        alvo={alvo}
        legenda="Nota parcial"
        shimmer={tentando}
        semAnimacao={!animar}
      />

      <div className="parcial__aviso" role="status" aria-busy={tentando}>
        <p className="parcial__titulo">{tituloBanner}</p>
        <p className="parcial__texto">{textoBanner}</p>
        {tentando ? (
          <div className="parcial__tentativa" role="status">
            <p className="parcial__tentativa-texto">
              Tentando novamente apenas o corretor que falhou…
            </p>
            <div className="carregando__barra carregando__barra--aviso" aria-hidden="true">
              <span />
            </div>
          </div>
        ) : (
          <div className="parcial__acoes">
            <Button variant="primary" onClick={onTentarNovamente}>
              Tentar novamente
            </Button>
            <Button
              variant="secondary"
              className="parcial__btn-secundario"
              onClick={() =>
                onFinalizarParcial(
                  `Correção finalizada parcialmente com ${correcao.ias_responderam} de ${correcao.ias_total} corretores.`,
                )
              }
            >
              Finalizar parcial
            </Button>
          </div>
        )}
      </div>

      <section className="resultado__secao" aria-labelledby="parcial-competencias">
        <h2 className="redacao__section-label" id="parcial-competencias">
          Competências
        </h2>
        <ul className="competencias">
          {competencias.map(({ sigla, nome }) => {
            const valor = correcao.notas_competencias[sigla]
            const semResultado = falhaDoTerceiro
              ? divergentes.includes(sigla) || valor === null || valor === undefined
              : valor === null || valor === undefined
            const pct =
              semResultado || valor === null || valor === undefined
                ? 0
                : Math.max(0, Math.min(100, (valor / 200) * 100))
            return (
              <li key={sigla} className="comp-linha">
                <span className={`comp-badge${semResultado ? ' comp-badge--aviso' : ''}`} aria-hidden="true">
                  {sigla}
                </span>
                <div className="comp-corpo">
                  <div className="comp-topo">
                    <span className="comp-nome">{nome}</span>
                    {semResultado ? (
                      <span className="comp-nota comp-nota--sem-resultado">Sem resultado</span>
                    ) : (
                      <span className="comp-nota">
                        <strong>
                          <ContadorRevelado
                            valor={valor as number}
                            chave={`parcial:${correcao.id}:${sigla}`}
                            duracao="longa"
                            semAnimacao={!animar}
                          />
                        </strong>
                        <span>/200</span>
                      </span>
                    )}
                  </div>
                  <BarraProgresso
                    valor={pct}
                    chave={`${correcao.id}:${sigla}`}
                    className="comp-barra"
                    semPreenchimento={pct <= 0}
                    semAnimacao={!animar}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="resultado__secao" aria-labelledby="parcial-avaliacoes">
        <h2 className="redacao__section-label" id="parcial-avaliacoes">
          Avaliações
        </h2>
        <div className="avaliacoes">
          {principais.map((corretor, indice) => {
            if (corretor.erro) {
              return (
                <article key={corretor.id} className="avaliacao-card avaliacao-card--vazio">
                  <div className="avaliacao__topo">
                    <span className="avaliacao__nome">{rotuloCorretor(indice)}</span>
                  </div>
                  <span className="card-divisor" aria-hidden="true" />
                  <div className="avaliacao__sem-resposta">
                    <span className="avaliacao__sem-resposta-rotulo">Sem resposta</span>
                  </div>
                  <Button
                    variant="secondary"
                    className="avaliacao__btn avaliacao__btn--compacto"
                    disabled={tentando}
                    onClick={onTentarNovamente}
                  >
                    Tentar novamente
                  </Button>
                </article>
              )
            }
            const total = notaTotalCorretor(corretor, correcao.tipo)
            const indiceAnalise = corretoresOk.findIndex((item) => item.id === corretor.id)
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
                        falhaDoTerceiro && divergentes.includes(sigla)
                          ? ' avaliacao__linha--desempate'
                          : ''
                      }`}
                    >
                      <span className="avaliacao__comp">{sigla}</span>
                      <span className="avaliacao__valor">
                        {corretor.notas_competencias[sigla] !== null &&
                        corretor.notas_competencias[sigla] !== undefined ? (
                          <ContadorRevelado
                            valor={corretor.notas_competencias[sigla] as number}
                            chave={`parcial:${correcao.id}:${corretor.id}:${sigla}`}
                            duracao="longa"
                            semAnimacao={!animar}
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
                  onClick={() =>
                    onVerAnalise(correcao, corretoresOk, indiceAnalise >= 0 ? indiceAnalise : 0)
                  }
                >
                  Ver análise
                </Button>
              </article>
            )
          })}
        </div>
      </section>

      <CartaoTextoEnviado onVerTexto={onVerTexto} />
    </>
  )
}

function CartaoTextoEnviado({ onVerTexto }: { onVerTexto: () => void }) {
  return (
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
  )
}
