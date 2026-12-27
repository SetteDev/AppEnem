import './AnelProgresso.css'

type Props = {
  valor: number | null
  ariaLabel: string
  className?: string
  legenda?: string
  espessura?: number
}

const RAIO = 42
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

export function AnelProgresso({
  valor,
  ariaLabel,
  className,
  legenda,
  espessura = 9,
}: Props) {
  const preenchido = valor === null ? 0 : Math.max(0, Math.min(100, valor))
  const comprimento = (preenchido / 100) * CIRCUNFERENCIA

  return (
    <span
      className={`anel-progresso${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={ariaLabel}
    >
      <svg viewBox="0 0 100 100" className="anel-progresso__svg" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={RAIO}
          fill="none"
          strokeWidth={espessura}
          className="anel-progresso__trilha"
        />
        {preenchido > 0 ? (
          <circle
            cx="50"
            cy="50"
            r={RAIO}
            fill="none"
            strokeWidth={espessura}
            strokeDasharray={`${comprimento} ${CIRCUNFERENCIA - comprimento}`}
            transform="rotate(-90 50 50)"
            className="anel-progresso__fill"
          />
        ) : null}
      </svg>
      <span className="anel-progresso__centro" aria-hidden="true">
        <span className="anel-progresso__valor">
          {valor === null ? '—' : `${valor}%`}
        </span>
        {legenda ? (
          <span className="anel-progresso__legenda">{legenda}</span>
        ) : null}
      </span>
    </span>
  )
}
