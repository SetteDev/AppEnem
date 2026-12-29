import type { EvolucaoSemana } from './inicioProgresso'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import './EvolucaoSemanal.css'

type Props = {
  semanas: EvolucaoSemana[]
}

const W = 320
const H = 160
const PAD_X = 16
const PAD_TOP = 24
const PAD_BOTTOM = 24
const PLOT_W = W - PAD_X * 2
const PLOT_H = H - PAD_TOP - PAD_BOTTOM

type Ponto = EvolucaoSemana & { x: number; y: number | null }

function construirTrechos(pontos: Ponto[]): Ponto[][] {
  const trechos: Ponto[][] = []
  let atual: Ponto[] = []
  for (const ponto of pontos) {
    if (ponto.y === null) {
      if (atual.length > 0) {
        trechos.push(atual)
        atual = []
      }
      continue
    }
    atual.push(ponto)
  }
  if (atual.length > 0) trechos.push(atual)
  return trechos
}

export function EvolucaoSemanal({ semanas }: Props) {
  const ativas = semanas.filter((semana) => semana.respondidas > 0).length
  const { ref, revelado } = useRevelacaoProgresso<SVGSVGElement>('evolucao')

  if (ativas < 2) return null

  const pontos: Ponto[] = semanas.map((semana, indice) => {
    const x =
      semanas.length === 1
        ? W / 2
        : PAD_X + (indice * PLOT_W) / (semanas.length - 1)
    const y =
      semana.respondidas > 0 && semana.aproveitamento !== null
        ? PAD_TOP +
          (1 - Math.max(0, Math.min(100, semana.aproveitamento)) / 100) * PLOT_H
        : null
    return { ...semana, x, y }
  })

  const trechos = construirTrechos(pontos)

  return (
    <svg
      ref={ref}
      className={`evolucao__svg${revelado ? ' evolucao__svg--entrou' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Evolução semanal do aproveitamento: ${semanas
        .map((semana) =>
          semana.respondidas > 0
            ? `${semana.rotulo} com ${semana.aproveitamento}%`
            : `${semana.rotulo} sem estudo`,
        )
        .join(', ')}`}
    >
      <line
        x1={PAD_X}
        y1={H - PAD_BOTTOM}
        x2={W - PAD_X}
        y2={H - PAD_BOTTOM}
        className="evolucao__base"
      />
      <line
        x1={PAD_X}
        y1={PAD_TOP + PLOT_H / 2}
        x2={W - PAD_X}
        y2={PAD_TOP + PLOT_H / 2}
        className="evolucao__grade"
      />

      {trechos.map((trecho) =>
        trecho.length >= 2 ? (
          <g key={trecho[0].chave}>
            <path
              d={`M ${trecho[0].x.toFixed(1)} ${(H - PAD_BOTTOM).toFixed(1)} ${trecho
                .map((ponto) => `L ${ponto.x.toFixed(1)} ${(ponto.y as number).toFixed(1)}`)
                .join(' ')} L ${trecho[trecho.length - 1].x.toFixed(1)} ${(
                H - PAD_BOTTOM
              ).toFixed(1)} Z`}
              className="evolucao__area"
            />
            <path
              pathLength={1}
              d={trecho
                .map(
                  (ponto, indice) =>
                    `${indice === 0 ? 'M' : 'L'} ${ponto.x.toFixed(1)} ${(
                      ponto.y as number
                    ).toFixed(1)}`,
                )
                .join(' ')}
              className="evolucao__linha"
            />
          </g>
        ) : null,
      )}

      {pontos.map((ponto) =>
        ponto.y !== null ? (
          <g key={ponto.chave}>
            <circle cx={ponto.x} cy={ponto.y} r="4" className="evolucao__ponto" />
            <text
              x={ponto.x}
              y={ponto.y - 10}
              textAnchor="middle"
              className="evolucao__valor"
            >
              {ponto.aproveitamento}%
            </text>
            <text
              x={ponto.x}
              y={H - PAD_BOTTOM + 16}
              textAnchor="middle"
              className="evolucao__data"
            >
              {ponto.rotulo}
            </text>
          </g>
        ) : (
          <g key={ponto.chave}>
            <text
              x={ponto.x}
              y={H - PAD_BOTTOM - 10}
              textAnchor="middle"
              className="evolucao__valor evolucao__valor--vazio"
            >
              —
            </text>
            <text
              x={ponto.x}
              y={H - PAD_BOTTOM + 16}
              textAnchor="middle"
              className="evolucao__data"
            >
              {ponto.rotulo}
            </text>
          </g>
        ),
      )}
    </svg>
  )
}
