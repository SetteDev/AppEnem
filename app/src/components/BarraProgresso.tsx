import { useRevelacaoProgresso } from './useRevelacaoProgresso'

type Props = {
  /** Percentual de preenchimento (0 a 100). */
  valor: number
  /** Identificador estável do gatilho de visibilidade (por barra). */
  chave: string | number | null
  className?: string
  ariaLabel?: string
  /** Quando true, não renderiza o preenchimento (barra vazia/sem dados). */
  semPreenchimento?: boolean
  /** Quando true, mostra o valor final sem transição (revisita sem reanimar). */
  semAnimacao?: boolean
}

/**
 * Barra de progresso com revelação individual: cada barra tem o seu próprio
 * IntersectionObserver one-shot (DESIGN.md, *Motion & Micro-interactions*).
 * O preenchimento usa `transform: scaleX()` com origem à esquerda.
 */
export function BarraProgresso({
  valor,
  chave,
  className,
  ariaLabel,
  semPreenchimento = false,
  semAnimacao = false,
}: Props) {
  const { ref, revelado } = useRevelacaoProgresso<HTMLDivElement>(chave)
  const pct = Math.max(0, Math.min(100, valor))

  return (
    <div
      ref={ref}
      className={`${className ?? ''}${semAnimacao ? ' barra--sem-animacao' : ''}`.trim()}
      role={ariaLabel ? 'progressbar' : undefined}
      aria-label={ariaLabel}
      aria-valuemin={ariaLabel ? 0 : undefined}
      aria-valuemax={ariaLabel ? 100 : undefined}
      aria-valuenow={ariaLabel ? Math.round(pct) : undefined}
    >
      {semPreenchimento ? null : (
        <span style={{ transform: `scaleX(${semAnimacao || revelado ? pct / 100 : 0})` }} />
      )}
    </div>
  )
}
