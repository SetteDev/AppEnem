import { useEffect, useMemo, useState } from 'react'
import type { MarcacaoErro, Questao, RespostaRascunho } from '../data'
import { ArrowBackIcon, ChevronIcon } from './icons'
import { Contador } from './Contador'
import { prefersReducedMotion } from './sheetDrag'
import { estimarTri, formatarTri } from './triEstimada'
import './ConclusaoSessao.css'

type Contagem = {
  acertos: number
  chuteCerto: number
  erros: number
  emBranco: number
  total: number
}

type Props = {
  questoes: Questao[]
  respostas: Record<string, RespostaRascunho>
  marcas: Record<string, MarcacaoErro[]>
  tempoMs: number
  titulo?: string
  contexto?: string
  tituloRevisao?: string
  ariaResumo?: string
  tituloDesempenho?: string
  agrupamento?: 'subarea' | 'disciplina'
  ordemGrupos?: string[]
  mostrarTri?: boolean
  ano?: number | null
  /** Esconde o card de revisão pós-sessão (ex.: conclusão da revisão do Caderno). */
  semRevisao?: boolean
  /** Texto do link de saída; padrão: "Voltar para a Aba Principal". */
  rotuloVoltar?: string
  onVoltar: () => void
  onVerMapa: () => void
  onRevisar: () => void
  onClassificarErros: () => void
}

type TipoItem = 'acerto' | 'chute' | 'erro' | 'branco'

const RAIO = 42
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

function criarContagem(): Contagem {
  return { acertos: 0, chuteCerto: 0, erros: 0, emBranco: 0, total: 0 }
}

function somarItem(contagem: Contagem, tipo: TipoItem) {
  contagem.total += 1
  if (tipo === 'acerto') contagem.acertos += 1
  else if (tipo === 'chute') contagem.chuteCerto += 1
  else if (tipo === 'erro') contagem.erros += 1
  else contagem.emBranco += 1
}

function formatarTempo(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const horas = Math.floor(total / 3600)
  const minutos = Math.floor((total % 3600) / 60)
  const segundos = total % 60
  return [horas, minutos, segundos].map((valor) => String(valor).padStart(2, '0')).join(':')
}

function formatarMedia(ms: number, total: number): string {
  if (total <= 0) return '0 s'
  const segundos = Math.max(0, Math.round(ms / 1000 / total))
  if (segundos >= 3600) {
    const horas = Math.floor(segundos / 3600)
    const minutos = Math.floor((segundos % 3600) / 60)
    return minutos > 0 ? `${horas} h ${minutos} min` : `${horas} h`
  }
  if (segundos >= 60) {
    const minutos = Math.floor(segundos / 60)
    const resto = segundos % 60
    return resto > 0 ? `${minutos} min ${resto} s` : `${minutos} min`
  }
  return `${segundos} s`
}

function percentual(acertos: number, total: number): number {
  return total > 0 ? Math.round((acertos / total) * 100) : 0
}

const CORES: Record<TipoItem, string> = {
  acerto: 'var(--color-success)',
  chute: 'var(--color-secondary)',
  erro: 'var(--color-danger)',
  branco: 'var(--color-surface-alt)',
}

const ROTULOS: Record<TipoItem, string> = {
  acerto: 'Acertos',
  chute: 'Chute certo',
  erro: 'Erros',
  branco: 'Em branco',
}

export function ConclusaoSessao({
  questoes,
  respostas,
  marcas,
  tempoMs,
  titulo = 'Conclusão da sessão',
  contexto,
  tituloRevisao = 'Revisão pós-sessão',
  ariaResumo = 'Resumo geral da sessão',
  tituloDesempenho = 'Desempenho por disciplina',
  agrupamento = 'subarea',
  ordemGrupos,
  mostrarTri = false,
  ano = null,
  semRevisao = false,
  rotuloVoltar = 'Voltar para a Aba Principal',
  onVoltar,
  onVerMapa,
  onRevisar,
  onClassificarErros,
}: Props) {
  const { geral, grupos, pendentes } = useMemo(() => {
    const totalGeral = criarContagem()
    const porGrupo = new Map<string, Contagem>()
    let errosPendentes = 0

    for (const questao of questoes) {
      const resposta = respostas[questao.id]
      let tipo: TipoItem = 'branco'
      if (resposta) {
        const acertou = questao.correta === resposta.alternativa
        if (!acertou) {
          tipo = 'erro'
          if ((marcas[questao.id]?.length ?? 0) === 0) errosPendentes += 1
        } else {
          tipo = resposta.chutei ? 'chute' : 'acerto'
        }
      }
      somarItem(totalGeral, tipo)
      const chave =
        agrupamento === 'disciplina'
          ? questao.disciplina
          : questao.subarea || questao.area || 'Geral'
      let grupo = porGrupo.get(chave)
      if (!grupo) {
        grupo = criarContagem()
        porGrupo.set(chave, grupo)
      }
      somarItem(grupo, tipo)
    }

    const grupos = [...porGrupo.entries()].map(([nome, contagem]) => ({
      nome,
      ...contagem,
    }))
    if (ordemGrupos && ordemGrupos.length > 0) {
      const peso = new Map(ordemGrupos.map((nome, indice) => [nome, indice]))
      grupos.sort(
        (a, b) =>
          (peso.get(a.nome) ?? Number.MAX_SAFE_INTEGER) -
          (peso.get(b.nome) ?? Number.MAX_SAFE_INTEGER),
      )
    }

    return {
      geral: totalGeral,
      grupos,
      pendentes: errosPendentes,
    }
  }, [questoes, respostas, marcas, agrupamento, ordemGrupos])

  const acertosTotais = geral.acertos + geral.chuteCerto
  const pctGeral = percentual(acertosTotais, geral.total)

  const segmentos = (
    [
      { tipo: 'acerto' as const, valor: geral.acertos },
      { tipo: 'chute' as const, valor: geral.chuteCerto },
      { tipo: 'erro' as const, valor: geral.erros },
    ] as const
  ).filter((segmento) => segmento.valor > 0)

  let acumulado = 0
  const arcos = segmentos.map((segmento) => {
    const comprimento = geral.total > 0 ? (segmento.valor / geral.total) * CIRCUNFERENCIA : 0
    const dash = `${comprimento} ${Math.max(CIRCUNFERENCIA - comprimento, 0)}`
    const offset = -acumulado
    acumulado += comprimento
    return { ...segmento, dash, offset }
  })

  const [entrou, setEntrou] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const id = requestAnimationFrame(() => setEntrou(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div className="conclusao-sessao">
      <header className="conclusao__header">
        <button
          type="button"
          className="conclusao__back"
          aria-label="Voltar"
          onClick={onVoltar}
        >
          <ArrowBackIcon className="conclusao__back-icon" />
        </button>
        <h1 className="conclusao__title">{titulo}</h1>
      </header>

      <main className="conclusao__scroll">
        <div className="conclusao__lead">
          {contexto ? <p className="conclusao__context">{contexto}</p> : null}
          <section className="conclusao__overview" aria-label={ariaResumo}>
          <div className="conclusao__hero">
            <div className="conclusao__donut">
              <svg
                viewBox="0 0 108 108"
                className="conclusao__donut-svg"
                style={{
                  opacity: entrou ? 1 : 0,
                  transform: entrou ? 'scale(1)' : 'scale(0.96)',
                }}
                aria-hidden="true"
              >
                {geral.total === 0 ? (
                  <>
                    <circle
                      cx="54"
                      cy="54"
                      r={RAIO}
                      fill="none"
                      stroke="var(--color-border-strong)"
                      strokeWidth="14"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r={RAIO}
                      fill="none"
                      stroke="var(--color-surface-alt)"
                      strokeWidth="11.5"
                    />
                  </>
                ) : (
                  <>
                    <circle
                      cx="54"
                      cy="54"
                      r={RAIO}
                      fill="none"
                      stroke={CORES.branco}
                      strokeWidth="14"
                    />
                    <g transform="rotate(-90 54 54)">
                      {arcos.map((arco) => (
                        <circle
                          key={arco.tipo}
                          cx="54"
                          cy="54"
                          r={RAIO}
                          fill="none"
                          stroke={CORES[arco.tipo]}
                          strokeWidth="14"
                          strokeLinecap="butt"
                          strokeDasharray={arco.dash}
                          strokeDashoffset={arco.offset}
                        />
                      ))}
                    </g>
                  </>
                )}
              </svg>
              <span className="conclusao__donut-value">
                <Contador
                  valor={pctGeral}
                  inicial={0}
                  duracao="longa"
                  formatar={(n) => `${n}%`}
                />
              </span>
            </div>
            <div className="conclusao__score">
              <p className="conclusao__score-value">
                <Contador valor={acertosTotais} inicial={0} duracao="longa" />
                <span aria-hidden="true">/{geral.total}</span>
                <span className="conclusao__sr-only">
                  {acertosTotais}/{geral.total}
                </span>
              </p>
              <p className="conclusao__score-label">acertos totais</p>
            </div>
          </div>

          <div className="conclusao__legend" aria-label="Legenda">
            {(['acerto', 'chute', 'erro', 'branco'] as const).map((tipo) => (
              <span key={tipo} className="conclusao__legend-item">
                <i
                  className={`conclusao__legend-dot${
                    tipo === 'branco' ? ' conclusao__legend-dot--blank' : ''
                  }`}
                  style={{ background: CORES[tipo] }}
                />
                {ROTULOS[tipo]}
              </span>
            ))}
          </div>

          <div className="conclusao__totals">
            {[
              { rotulo: 'Acertos', valor: geral.acertos },
              { rotulo: 'Chute certo', valor: geral.chuteCerto },
              { rotulo: 'Erros', valor: geral.erros },
              { rotulo: 'Em branco', valor: geral.emBranco },
            ].map((item) => (
              <div key={item.rotulo} className="conclusao__total">
                <strong>{item.valor}</strong>
                <span>{item.rotulo}</span>
              </div>
            ))}
          </div>

          {semRevisao ? null : (
            <div className="conclusao__time">
              <div className="conclusao__time-item">
                <span>Tempo decorrido</span>
                <strong>{formatarTempo(tempoMs)}</strong>
              </div>
              <div className="conclusao__time-item">
                <span>Média por questão</span>
                <strong>{formatarMedia(tempoMs, geral.total)}</strong>
              </div>
            </div>
          )}
          </section>
        </div>

        <section className="conclusao__section" aria-labelledby="conclusao-desempenho">
          <h2 className="conclusao__section-title" id="conclusao-desempenho">
            {tituloDesempenho}
          </h2>
          <div className="conclusao__subjects">
            {grupos.map((grupo) => {
              const totais = grupo.acertos + grupo.chuteCerto
              const pct = percentual(totais, grupo.total)
              const notaTri = mostrarTri
                ? estimarTri(grupo.nome, totais, grupo.total)
                : null
              const segmentosDisciplina = [
                { tipo: 'acerto' as const, valor: grupo.acertos },
                { tipo: 'chute' as const, valor: grupo.chuteCerto },
                { tipo: 'erro' as const, valor: grupo.erros },
                { tipo: 'branco' as const, valor: grupo.emBranco },
              ]
              return (
                <article key={grupo.nome} className="conclusao__subject">
                  <header className="conclusao__subject-head">
                    <h3>{grupo.nome}</h3>
                    <span>
                      {totais}/{grupo.total} · {pct}%
                    </span>
                  </header>
                  {mostrarTri ? (
                    <div className="conclusao__tri">
                      <span className="conclusao__tri-label">TRI estimada</span>
                      <strong className="conclusao__tri-value">
                        {formatarTri(notaTri)}
                      </strong>
                    </div>
                  ) : null}
                  <div
                    className="conclusao__bar"
                    style={{ transform: entrou ? 'scaleX(1)' : 'scaleX(0)' }}
                    aria-hidden="true"
                  >
                    {segmentosDisciplina.map((segmento) =>
                      segmento.valor > 0 ? (
                        <span
                          key={segmento.tipo}
                          className={`conclusao__bar-segment${
                            segmento.tipo === 'branco' ? ' conclusao__bar-segment--blank' : ''
                          }`}
                          style={{
                            width: `${(segmento.valor / grupo.total) * 100}%`,
                            background: CORES[segmento.tipo],
                          }}
                        />
                      ) : null,
                    )}
                  </div>
                  <div className="conclusao__subject-totals">
                    {[
                      { rotulo: 'Acertos', valor: grupo.acertos },
                      { rotulo: 'Chute certo', valor: grupo.chuteCerto },
                      { rotulo: 'Erros', valor: grupo.erros },
                      { rotulo: 'Em branco', valor: grupo.emBranco },
                    ].map((item) => (
                      <div key={item.rotulo} className="conclusao__subject-total">
                        <strong>{item.valor}</strong>
                        <span>{item.rotulo}</span>
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
          {mostrarTri ? (
            <p className="conclusao__tri-note">
              {ano !== null
                ? `TRI estimada com os parâmetros do ENEM ${ano}`
                : 'TRI estimada com parâmetros de referência do ENEM'}
            </p>
          ) : null}
        </section>

        {semRevisao ? null : (
          <section className="conclusao__section" aria-labelledby="conclusao-revisao">
            <h2 className="conclusao__section-title" id="conclusao-revisao">
              {tituloRevisao}
            </h2>
            <button
              type="button"
              className="conclusao__review-card"
              onClick={onClassificarErros}
            >
              <span>Classificar erros</span>
              <span className="conclusao__review-meta">
                {pendentes > 0 ? (
                  <span className="conclusao__pending">
                    {pendentes} pendente{pendentes === 1 ? '' : 's'}
                  </span>
                ) : (
                  <span className="conclusao__pending conclusao__pending--done">
                    Tudo classificado
                  </span>
                )}
                <ChevronIcon className="conclusao__chevron" />
              </span>
            </button>
            <button type="button" className="conclusao__home" onClick={onVoltar}>
              <span aria-hidden="true">←</span>
              Voltar para a Aba Principal
            </button>
          </section>
        )}
      </main>

      <footer className="conclusao__footer">
        <button
          type="button"
          className="conclusao__footer-button conclusao__footer-button--map"
          onClick={onVerMapa}
        >
          Ver mapa
        </button>
        {semRevisao ? (
          <button
            type="button"
            className="conclusao__footer-button conclusao__footer-button--review"
            onClick={onVoltar}
          >
            {rotuloVoltar}
          </button>
        ) : (
          <button
            type="button"
            className="conclusao__footer-button conclusao__footer-button--review"
            disabled={geral.total === 0 || geral.erros === 0}
            onClick={onRevisar}
          >
            Revisar questões
          </button>
        )}
      </footer>
    </div>
  )
}