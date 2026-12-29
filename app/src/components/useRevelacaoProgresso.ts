import { useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from './sheetDrag'

/**
 * Memória de animações por visita à tela principal de Resultado. Vive no
 * componente `Redacao` (que fica montado entre Resultado ↔ Análise/Leitura),
 * para que voltar de um subfluxo não redispare as animações já vistas.
 */
export type EstadoAnimacaoRedacao = {
  vistos: ReadonlySet<string>
  /** Registra uma chave ainda não vista, de forma imutável. */
  marcarVisto: (chave: string) => void
}

/**
 * Revelação one-shot disparada quando o elemento entra na área visível
 * (IntersectionObserver, uma vez por chave). `chave = null` desliga até montar.
 * Em movimento reduzido, devolve `revelado: true` imediatamente.
 */
export function useRevelacaoProgresso<T extends Element = HTMLDivElement>(
  chave: string | number | null = 'base',
  rootMargin = '0px 0px 15% 0px',
) {
  const ref = useRef<T | null>(null)
  const token = useMemo(() => ({ chave }), [chave])
  const [tokenLiberado, setTokenLiberado] = useState<object | null>(null)
  const reduzido = prefersReducedMotion()

  useEffect(() => {
    if (chave === null || reduzido) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setTokenLiberado(token))
      return () => cancelAnimationFrame(id)
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          obs.disconnect()
          setTokenLiberado(token)
        }
      },
      { rootMargin, threshold: 0.08 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [chave, reduzido, token, rootMargin])

  return { ref, revelado: reduzido || tokenLiberado === token }
}
