import { useEffect, useMemo, useState } from 'react'
import {
  repositorio,
  USUARIO_DESENVOLVIMENTO,
  type Correcao,
  type Redacao,
} from '../data'
import { BarraProgresso } from './BarraProgresso'
import { Contador } from './Contador'
import { ArrowBackIcon } from './icons'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import { Button } from './Button'
import {
  dataCurta,
  notaFinalCorrecao,
} from './redacaoFormat'
import './Redacao.css'
import './RedacaoResultado.css'
import './RedacaoLote6.css'

export type FiltroRadar = 'ambas' | 'completa' | 'esqueleto'

type ParCorrigida = { redacao: Redacao; correcao: Correcao }

export type SerieEvolucaoItem = {
  chave: string
  rotuloData: string
  valor: number
}

const SIGLAS_COMPLETA = ['C1', 'C2', 'C3', 'C4', 'C5'] as const
const SIGLAS_ESQUELETO = ['C2', 'C3', 'C5'] as const

const NOME_CURTO: Record<string, string> = {
  C1: 'Escrita formal',
  C2: 'Tema',
  C3: 'Argumentação',
  C4: 'Coesão',
  C5: 'Intervenção',
}

/** Ângulos polares (graus) respeitando C1 topo, C2 sup. esq., C3 sup. dir., C4 inf. esq., C5 inf. dir. */
const ANGULO_SIGLA: Record<string, number> = {
  C1: -90,
  C3: -18,
  C5: 54,
  C4: 126,
  C2: 198,
}
/** Ordem horária para montar polígonos sem autointerseção. */
const ORDEM_POLIGONO = ['C1', 'C3', 'C5', 'C4', 'C2'] as const
const ORDEM_TRIANGULO = ['C2', 'C3', 'C5'] as const

type PontoXY = { x: number; y: number }

function pontoPolar(cx: number, cy: number, raio: number, angGraus: number): PontoXY {
  const rad = (angGraus * Math.PI) / 180
  return { x: cx + raio * Math.cos(rad), y: cy + raio * Math.sin(rad) }
}

function pontosParaAtributo(pontos: readonly PontoXY[]): string {
  return pontos.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}

/**
 * Geometria da evolução em escala única (alvo 1000 para Completa, 600 para Esqueleto).
 * Nunca divide por zero: com 1 ponto o eixo X fica centrado e a janela Y tem amplitude mínima.
 */
export function calcularPontosEvolucao(
  valores: readonly number[],
  alvo: number,
): { x: number; y: number }[] {
  const n = valores.length
  if (n === 0) return []
  const W = 320
  const H = 160
  const padX = 24
  const padTop = 24
  const padBottom = 32
  const plotW = W - padX * 2
  const plotH = H - padTop - padBottom

  const minValor = Math.min(...valores)
  const maxValor = Math.max(...valores)
  let yMin = Math.max(0, Math.floor((minValor - alvo * 0.06) / 10) * 10)
  let yMax = Math.min(alvo, Math.ceil((maxValor + alvo * 0.06) / 10) * 10)
  if (yMax - yMin < alvo * 0.12) {
    const centro = (yMin + yMax) / 2
    yMin = Math.max(0, Math.round(centro - alvo * 0.06))
    yMax = Math.min(alvo, Math.round(centro + alvo * 0.06))
  }
  if (yMax - yMin <= 0) {
    yMin = 0
    yMax = alvo
  }

  return valores.map((valor, i) => {
    const x = n === 1 ? W / 2 : padX + (i * plotW) / (n - 1)
    const fracao = Math.max(0, Math.min(1, (valor - yMin) / (yMax - yMin)))
    const y = padTop + (1 - fracao) * plotH
    return { x, y }
  })
}

export function caminhoAreaEvolucao(pontos: readonly PontoXY[], baseY: number): string {
  if (pontos.length === 0) return ''
  if (pontos.length === 1) {
    const p = pontos[0]
    return `M ${p.x - 26} ${baseY} L ${p.x - 26} ${p.y} L ${p.x + 26} ${p.y} L ${p.x + 26} ${baseY} Z`
  }
  const linha = pontos.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')
  return `M ${pontos[0].x.toFixed(1)} ${baseY} L ${linha} L ${pontos[pontos.length - 1].x.toFixed(1)} ${baseY} Z`
}

/** Notas de redação são múltiplas de 10: nunca exibir valores como 173. */
function notaEmDez(valor: number): number {
  return Math.round(valor / 10) * 10
}

function mediaInteira(lista: readonly ParCorrigida[], sigla: string): number | null {
  const valores = lista
    .map((item) => item.correcao.notas_competencias[sigla])
    .filter((nota): nota is number => typeof nota === 'number')
  if (valores.length === 0) return null
  return notaEmDez(valores.reduce((acc, v) => acc + v, 0) / valores.length)
}

type Props = {
  onVoltar: () => void
}

export function RadarCompetencias({ onVoltar }: Props) {
  const [finais, setFinais] = useState<ParCorrigida[] | null>(null)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [filtro, setFiltro] = useState<FiltroRadar>('ambas')
  // Uma animação por filtro ainda não visto nesta visita ao Radar; voltar a um
  // filtro já visto não redesenha, mas sair e entrar no Radar reinicia.
  const [filtrosVistos, setFiltrosVistos] = useState<Set<FiltroRadar>>(
    () => new Set(['ambas']),
  )
  const [rodada, setRodada] = useState(0)

  function trocarFiltro(novo: FiltroRadar) {
    if (novo === filtro) return
    if (!filtrosVistos.has(novo)) {
      setFiltrosVistos((atual) => new Set(atual).add(novo))
      setRodada((valor) => valor + 1)
    }
    setFiltro(novo)
  }

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setErro(false)
      try {
        const redacoes = await repositorio.getRedacoes(USUARIO_DESENVOLVIMENTO)
        const lista = await Promise.all(
          redacoes.map(async (redacao) => {
            const correcoes = await repositorio.getCorrecoesDaRedacao(redacao.id)
            const finaisOrdenadas = correcoes
              .filter((correcao) => correcao.status === 'final')
              .sort((a, b) => Date.parse(b.criado_em) - Date.parse(a.criado_em))
            return finaisOrdenadas[0] ? { redacao, correcao: finaisOrdenadas[0] } : null
          }),
        )
        if (!ativo) return
        setFinais(lista.filter((item): item is ParCorrigida => item !== null))
      } catch {
        if (ativo) setErro(true)
      }
    }
    void carregar()
    return () => {
      ativo = false
    }
  }, [recarregar])

  const completaLista = useMemo(
    () =>
      (finais ?? [])
        .filter((item) => item.redacao.tipo === 'completa')
        .sort((a, b) => Date.parse(a.correcao.criado_em) - Date.parse(b.correcao.criado_em)),
    [finais],
  )
  const esqueletoLista = useMemo(
    () =>
      (finais ?? [])
        .filter((item) => item.redacao.tipo === 'esqueleto_guiado')
        .sort((a, b) => Date.parse(a.correcao.criado_em) - Date.parse(b.correcao.criado_em)),
    [finais],
  )

  const mediasCompleta = useMemo(() => {
    const mapa: Record<string, number | null> = {}
    for (const sigla of SIGLAS_COMPLETA) mapa[sigla] = mediaInteira(completaLista, sigla)
    return mapa
  }, [completaLista])

  const mediasEsqueleto = useMemo(() => {
    const mapa: Record<string, number | null> = {}
    for (const sigla of SIGLAS_ESQUELETO) mapa[sigla] = mediaInteira(esqueletoLista, sigla)
    return mapa
  }, [esqueletoLista])

  const evolucaoCompleta: SerieEvolucaoItem[] = useMemo(
    () =>
      completaLista
        .map((item) => ({
          chave: item.correcao.id,
          rotuloData: dataCurta(item.correcao.criado_em),
          valor: notaFinalCorrecao(item.correcao, 'completa') ?? 0,
        }))
        .filter((item) => item.valor > 0)
        .slice(-8),
    [completaLista],
  )
  const evolucaoEsqueleto: SerieEvolucaoItem[] = useMemo(
    () =>
      esqueletoLista
        .map((item) => ({
          chave: item.correcao.id,
          rotuloData: dataCurta(item.correcao.criado_em),
          valor: notaFinalCorrecao(item.correcao, 'esqueleto_guiado') ?? 0,
        }))
        .filter((item) => item.valor > 0)
        .slice(-8),
    [esqueletoLista],
  )

  const temCompleta = completaLista.length > 0
  const temEsqueleto = esqueletoLista.length > 0
  const semDadosFiltro =
    filtro === 'completa'
      ? !temCompleta
      : filtro === 'esqueleto'
        ? !temEsqueleto
        : !temCompleta && !temEsqueleto

  return (
    <section className="redacao resultado-redacao radar" aria-label="Radar de competências">
      <header className="resultado__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="resultado__titulo">Radar de competências</p>
      </header>

      <div className="resultado__scroll">
        <div
          className="analise__segmento"
          role="tablist"
          aria-label="Filtrar origem das notas"
          style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
        >
          <span
            className="analise__segmento-pill"
            style={{
              width: 'calc(33.3333% - 2.6667px)',
              transform: `translateX(${(filtro === 'ambas' ? 0 : filtro === 'completa' ? 1 : 2) * 100}%)`,
            }}
            aria-hidden="true"
          />
          {(
            [
              { id: 'ambas', rotulo: 'Ambas' },
              { id: 'completa', rotulo: 'Redação' },
              { id: 'esqueleto', rotulo: 'Esqueleto' },
            ] as const
          ).map((opcao) => (
            <button
              key={opcao.id}
              type="button"
              role="tab"
              aria-selected={filtro === opcao.id}
              className="analise__segmento-btn"
              onClick={() => trocarFiltro(opcao.id)}
            >
              {opcao.rotulo}
            </button>
          ))}
        </div>

        {erro ? (
          <div className="redacao__state" role="alert">
            <p className="redacao__state-title">Não foi possível abrir o radar</p>
            <p className="redacao__state-text">As correções não foram carregadas.</p>
            <Button onClick={() => setRecarregar((v) => v + 1)}>Tentar novamente</Button>
          </div>
        ) : !finais ? (
          <div className="resultado__carregando" aria-busy="true" aria-label="Carregando radar">
            <span className="resultado__skeleton resultado__skeleton--card" />
            <span className="resultado__skeleton resultado__skeleton--card" />
          </div>
        ) : semDadosFiltro ? (
          <div className="radar__vazio" role="status">
            <p className="radar__vazio-titulo">
              {filtro === 'esqueleto'
                ? 'Nenhum esqueleto corrigido ainda'
                : filtro === 'completa'
                  ? 'Nenhuma Redação corrigida ainda'
                  : 'Nenhuma correção final ainda'}
            </p>
            <p className="radar__vazio-texto">
              Quando uma correção for concluída, as médias aparecem aqui.
            </p>
          </div>
        ) : (
          <RadarConteudo
            filtro={filtro}
            rodada={rodada}
            mediasCompleta={mediasCompleta}
            mediasEsqueleto={mediasEsqueleto}
            temCompleta={temCompleta}
            temEsqueleto={temEsqueleto}
            evolucaoCompleta={evolucaoCompleta}
            evolucaoEsqueleto={evolucaoEsqueleto}
          />
        )}
      </div>
    </section>
  )
}

type ConteudoProps = {
  filtro: FiltroRadar
  rodada: number
  mediasCompleta: Record<string, number | null>
  mediasEsqueleto: Record<string, number | null>
  temCompleta: boolean
  temEsqueleto: boolean
  evolucaoCompleta: SerieEvolucaoItem[]
  evolucaoEsqueleto: SerieEvolucaoItem[]
}

function RadarConteudo({
  filtro,
  rodada,
  mediasCompleta,
  mediasEsqueleto,
  temCompleta,
  temEsqueleto,
  evolucaoCompleta,
  evolucaoEsqueleto,
}: ConteudoProps) {
  const mostrarCompleta = filtro !== 'esqueleto' && temCompleta
  const mostrarEsqueleto = filtro !== 'completa' && temEsqueleto

  // Polígono pentagonal
  const cx = 150
  const cy = 124
  const raioMax = 92
  const raioDoValor = (valor: number | null | undefined) =>
    ((Math.max(0, Math.min(200, valor ?? 0))) / 200) * raioMax

  const aneis = [0.25, 0.5, 0.75, 1].map((fator) =>
    ORDEM_POLIGONO.map((sigla) =>
      pontoPolar(cx, cy, raioMax * fator, ANGULO_SIGLA[sigla]),
    ),
  )
  const eixos = ORDEM_POLIGONO.map((sigla) => ({
    sigla,
    ponto: pontoPolar(cx, cy, raioMax, ANGULO_SIGLA[sigla]),
  }))
  const rotulos = ORDEM_POLIGONO.map((sigla) => {
    const pos = pontoPolar(cx, cy, raioMax + 20, ANGULO_SIGLA[sigla])
    return { sigla, ...pos }
  })
  const pontosCompletaPoligono = pontosParaAtributo(
    ORDEM_POLIGONO.map((sigla) =>
      pontoPolar(cx, cy, raioDoValor(mediasCompleta[sigla]), ANGULO_SIGLA[sigla]),
    ),
  )
  const pontosEsqueletoTriangulo = pontosParaAtributo(
    ORDEM_TRIANGULO.map((sigla) =>
      pontoPolar(cx, cy, raioDoValor(mediasEsqueleto[sigla]), ANGULO_SIGLA[sigla]),
    ),
  )

  // Mini-cards Ponto forte / Foco atual
  const candidatasMini = filtro === 'esqueleto' ? SIGLAS_ESQUELETO : SIGLAS_COMPLETA
  const valoresMini: Array<{ sigla: string; media: number }> = []
  for (const sigla of candidatasMini) {
    if (filtro === 'esqueleto') {
      const m = mediasEsqueleto[sigla]
      if (m !== null && m !== undefined) valoresMini.push({ sigla, media: m })
    } else if (filtro === 'completa') {
      const m = mediasCompleta[sigla]
      if (m !== null && m !== undefined) valoresMini.push({ sigla, media: m })
    } else {
      const c = mediasCompleta[sigla]
      const e = mediasEsqueleto[sigla]
      const partes = [c, e].filter((v): v is number => v !== null && v !== undefined)
      if (partes.length > 0) {
        valoresMini.push({
          sigla,
          media: notaEmDez(partes.reduce((a, b) => a + b, 0) / partes.length),
        })
      }
    }
  }
  const pontoForte = valoresMini.reduce<{ sigla: string; media: number } | null>(
    (atual, item) => (!atual || item.media > atual.media ? item : atual),
    null,
  )
  const focoAtual = valoresMini.reduce<{ sigla: string; media: number } | null>(
    (atual, item) => (!atual || item.media < atual.media ? item : atual),
    null,
  )

  // Evolução: nunca mistura /1000 e /600 no mesmo eixo
  const serieEvolucao: SerieEvolucaoItem[] =
    filtro === 'esqueleto' ? evolucaoEsqueleto : evolucaoCompleta
  const alvoEvolucao = filtro === 'esqueleto' ? 600 : 1000
  const rotuloEvolucao = filtro === 'esqueleto' ? 'Esqueleto' : 'Redação'
  const deltaEvolucao =
    serieEvolucao.length >= 2
      ? serieEvolucao[serieEvolucao.length - 1].valor - serieEvolucao[0].valor
      : null
  const pontosSvg = calcularPontosEvolucao(
    serieEvolucao.map((item) => item.valor),
    alvoEvolucao,
  )
  const areaPath = caminhoAreaEvolucao(pontosSvg, 128)
  const linePath =
    pontosSvg.length > 0
      ? `M ${pontosSvg.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`
      : ''
  const gradientId =
    filtro === 'esqueleto' ? 'radar-grad-esqueleto' : 'radar-grad-completa'
  const classeSerieEvo =
    filtro === 'esqueleto' ? 'radar-evo__serie--esqueleto' : 'radar-evo__serie--completa'

  // Média por competência
  const siglasBarras: readonly string[] =
    filtro === 'esqueleto' ? SIGLAS_ESQUELETO : SIGLAS_COMPLETA

  const { ref: pentRef, revelado: pentRevelado } =
    useRevelacaoProgresso<SVGSVGElement>(`radar-pent-${rodada}`)
  const { ref: evoRef, revelado: evoRevelado } = useRevelacaoProgresso<SVGSVGElement>(
    serieEvolucao.length > 0 ? `radar-evo-${rodada}` : null,
  )

  return (
    <>
      <section className="radar-card" aria-labelledby="radar-mapa-titulo">
        <div className="radar-card__topo">
          <h2 className="radar-card__titulo" id="radar-mapa-titulo">
            Mapa de competências
          </h2>
        </div>

          <svg
            key={`pent-${rodada}`}
            ref={pentRef}
            className={`radar-pent${pentRevelado ? ' radar-pent--entrou' : ''}`}
          viewBox="0 0 300 228"
          role="img"
          aria-label="Mapa radial de competências"
        >
          {aneis.map((pontos, indice) => (
            <polygon key={indice} className="radar-pent__anel" points={pontosParaAtributo(pontos)} />
          ))}
          {eixos.map(({ sigla, ponto }) => (
            <line
              key={sigla}
              className="radar-pent__eixo"
              x1={cx}
              y1={cy}
              x2={ponto.x}
              y2={ponto.y}
            />
          ))}

          {mostrarCompleta ? (
            <>
              <polygon className="radar-pent__completa-area" points={pontosCompletaPoligono} />
              <polygon
                pathLength={1}
                className="radar-pent__completa-traco"
                points={pontosCompletaPoligono}
              />
            </>
          ) : null}
          {mostrarEsqueleto && filtro === 'ambas' ? (
            <polygon className="radar-pent__esqueleto-traco" points={pontosEsqueletoTriangulo} />
          ) : null}
          {mostrarEsqueleto && filtro === 'esqueleto' ? (
            <>
              <polygon className="radar-pent__esqueleto-area" points={pontosEsqueletoTriangulo} />
              <polygon
                pathLength={1}
                className="radar-pent__esqueleto-solido-traco"
                points={pontosEsqueletoTriangulo}
              />
            </>
          ) : null}

          {rotulos.map(({ sigla, x, y }) => {
            const esmaecido = filtro === 'esqueleto' && (sigla === 'C1' || sigla === 'C4')
            return (
              <text
                key={sigla}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`radar-pent__rotulo${esmaecido ? ' radar-pent__rotulo--esmaecido' : ''}`}
              >
                {sigla}
              </text>
            )
          })}
        </svg>

        <div className="radar-legenda" aria-label="Legenda do gráfico">
          {mostrarCompleta ? (
            <span className="radar-legenda__item">
              <span className="radar-legenda__dot radar-legenda__dot--completa" aria-hidden="true" />
              Redação
            </span>
          ) : null}
          {mostrarEsqueleto ? (
            <span className="radar-legenda__item">
              <span className="radar-legenda__dot radar-legenda__dot--esqueleto" aria-hidden="true" />
              Esqueleto
            </span>
          ) : null}
        </div>
      </section>

      <div className="radar-mini-cards">
        <div className="radar-mini">
          <p className="radar-mini__rotulo">Ponto forte</p>
          {pontoForte ? (
            <>
              <p className="radar-mini__valor radar-mini__valor--forte">
                {pontoForte.sigla} · {pontoForte.media}
              </p>
              <p className="radar-mini__nome">{NOME_CURTO[pontoForte.sigla]}</p>
            </>
          ) : (
            <p className="radar-mini__valor">—</p>
          )}
        </div>
        <div className="radar-mini">
          <p className="radar-mini__rotulo">Foco atual</p>
          {focoAtual ? (
            <>
              <p className="radar-mini__valor radar-mini__valor--foco">
                {focoAtual.sigla} · {focoAtual.media}
              </p>
              <p className="radar-mini__nome">{NOME_CURTO[focoAtual.sigla]}</p>
            </>
          ) : (
            <p className="radar-mini__valor">—</p>
          )}
        </div>
      </div>

      <section className="radar-card radar-card--evolucao" aria-labelledby="radar-evolucao-titulo">
        <div className="radar-card__topo">
          <h2 className="radar-card__titulo" id="radar-evolucao-titulo">
            Evolução das notas
          </h2>
          {deltaEvolucao !== null ? (
            <span className={`radar-evo__badge ${classeSerieEvo}`}>
              {`${rotuloEvolucao} · ${
                deltaEvolucao === 0
                  ? '→ 0 pts'
                  : `${deltaEvolucao > 0 ? '↑' : '↓'} ${deltaEvolucao > 0 ? '+' : '-'}${Math.abs(deltaEvolucao)} pts`
              }`}
            </span>
          ) : null}
        </div>

        {serieEvolucao.length > 0 ? (
          <svg
            key={`evo-${rodada}`}
            ref={evoRef}
            className={`radar-evo__svg${evoRevelado ? ' radar-evo--entrou' : ''}`}
            viewBox="0 0 320 160"
            role="img"
            aria-label={`Evolução das notas de ${rotuloEvolucao}, escala de 0 a ${alvoEvolucao}`}
          >
            <defs>
              <linearGradient id="radar-grad-completa" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="radar-evo__stop-completa radar-evo__stop--inicio" />
                <stop offset="100%" className="radar-evo__stop-completa radar-evo__stop--fim" />
              </linearGradient>
              <linearGradient id="radar-grad-esqueleto" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="radar-evo__stop-esqueleto radar-evo__stop--inicio" />
                <stop offset="100%" className="radar-evo__stop-esqueleto radar-evo__stop--fim" />
              </linearGradient>
            </defs>
            <line x1="20" y1="128" x2="300" y2="128" className="radar-evo__base" />
            <path d={areaPath} className="radar-evo__area" fill={`url(#${gradientId})`} />
            {pontosSvg.length > 1 ? (
              <path
                pathLength={1}
                d={linePath}
                fill="none"
                className={`radar-evo__linha ${classeSerieEvo}`}
              />
            ) : null}
            {serieEvolucao.map((item, indice) => {
              const ponto = pontosSvg[indice]
              return (
                <g key={item.chave}>
                  <circle
                    cx={ponto.x}
                    cy={ponto.y}
                    r="4"
                    className={`radar-evo__ponto ${classeSerieEvo}`}
                  />
                  <text
                    x={ponto.x}
                    y={ponto.y - 12}
                    textAnchor="middle"
                    className="radar-evo__valor"
                  >
                    {item.valor}
                  </text>
                  <text x={ponto.x} y="148" textAnchor="middle" className="radar-evo__data">
                    {item.rotuloData}
                  </text>
                </g>
              )
            })}
          </svg>
        ) : (
          <p className="radar__nota">Sem pontos de evolução nesta escala.</p>
        )}
      </section>

      <section className="radar-card" aria-labelledby="radar-medias-titulo">
        <div className="radar-card__topo">
          <h2 className="radar-card__titulo" id="radar-medias-titulo">
            Média por competência
          </h2>
        </div>

        <ul className="radar-medias">
          {siglasBarras.map((sigla) => {
            const mComp = filtro === 'esqueleto' ? null : mediasCompleta[sigla]
            const mEsq =
              filtro === 'completa' || (filtro === 'ambas' && (sigla === 'C1' || sigla === 'C4'))
                ? null
                : mediasEsqueleto[sigla]
            return (
              <li key={sigla} className="radar-medias__linha">
                <span className="comp-badge" aria-hidden="true">
                  {sigla}
                </span>
                <div className="radar-medias__barras">
                  {mComp !== null && mComp !== undefined ? (
                    <div className="radar-medias__item">
                      <BarraProgresso
                        valor={Math.min(100, (mComp / 200) * 100)}
                        chave={`${sigla}:completa`}
                        className="radar-medias__barra radar-medias__barra--completa"
                      />
                      <span className="radar-medias__valor">
                        <Contador valor={mComp} duracao="curta" />/200
                      </span>
                    </div>
                  ) : null}
                  {mEsq !== null && mEsq !== undefined ? (
                    <div className="radar-medias__item">
                      <BarraProgresso
                        valor={Math.min(100, (mEsq / 200) * 100)}
                        chave={`${sigla}:esqueleto`}
                        className="radar-medias__barra radar-medias__barra--esqueleto"
                      />
                      <span className="radar-medias__valor radar-medias__valor--esqueleto">
                        <Contador valor={mEsq} duracao="curta" />/200
                      </span>
                    </div>
                  ) : null}
                  {mComp === null && mEsq === null ? (
                    <span className="radar-medias__valor">—</span>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {filtro === 'ambas' ? (
        <p className="radar__nota radar__nota--rodape">C1 e C4 usam apenas Redações.</p>
      ) : null}
    </>
  )
}
