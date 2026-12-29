import { Contador } from './Contador'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import './RedacaoResultado.css'

const RAIO = 154
const CENTRO_Y = 168
const ESQ = 168 - RAIO
const DIR = 168 + RAIO
const CAMINHO = `M ${ESQ} ${CENTRO_Y} A ${RAIO} ${RAIO} 0 0 1 ${DIR} ${CENTRO_Y}`

type Props = {
  /** Nota atual; `null` desenha o semicírculo neutro de carregamento. */
  valor: number | null
  /** Nota máxima do tipo de redação (1000 na Completa, 600 no Esqueleto). */
  alvo: number
  /** Variação em pontos desde a última redação corrigida do mesmo tipo. */
  delta?: number | null
  /** Texto sob a nota quando não há delta (ex.: "Aguardando desempate"). */
  legenda?: string | null
  /** Ativa o pulso do carregamento. */
  shimmer?: boolean
  /** Revisita à tela principal: mostra o estado final sem desenhar nem contar. */
  semAnimacao?: boolean
}

export function ArcoPontuacao({
  valor,
  alvo,
  delta,
  legenda,
  shimmer = false,
  semAnimacao = false,
}: Props) {
  const fracao = valor === null || alvo <= 0 ? 0 : Math.max(0, Math.min(1, valor / alvo))
  const { ref, revelado: reveladoIO } = useRevelacaoProgresso<HTMLDivElement>('arco-pontuacao')
  const revelado = semAnimacao || reveladoIO
  const rotulo =
    valor === null
      ? legenda ?? 'Nota em cálculo'
      : delta
        ? `Nota ${valor} de ${alvo}, ${delta > 0 ? `mais ${delta}` : `menos ${Math.abs(delta)}`} pontos desde a última`
        : `Nota ${valor} de ${alvo}`

  return (
    <div
      ref={ref}
      className={`arco${shimmer ? ' arco--shimmer' : ''}`}
      role="img"
      aria-label={rotulo}
    >
      <div className="arco__grafico">
        <svg className="arco__svg" viewBox="0 0 336 182" aria-hidden="true">
          <path className="arco__trilha" d={CAMINHO} />
          {valor !== null && fracao > 0 ? (
            <path
              className="arco__preenchimento"
              d={CAMINHO}
              pathLength={1}
              strokeDasharray={`${fracao} 1`}
              style={{ strokeDashoffset: revelado ? 0 : fracao }}
            />
          ) : null}
        </svg>

        <div className="arco__centro" aria-hidden="true">
          <span className="arco__nota">
            {valor === null ? (
              '—'
            ) : semAnimacao ? (
              <Contador valor={valor} duracao="longa" />
            ) : (
              <Contador valor={revelado ? valor : 0} duracao="longa" />
            )}
          </span>
          {legenda ? (
            <span className="arco__legenda">{legenda}</span>
          ) : delta ? (
            <span className="arco__delta">
              {delta > 0
                ? `↑ +${delta} pts desde a última`
                : `↓ -${Math.abs(delta)} pts desde a última`}
            </span>
          ) : null}
        </div>
      </div>

      <div className="arco__limites" aria-hidden="true">
        <span>0</span>
        <span>{alvo}</span>
      </div>
    </div>
  )
}
