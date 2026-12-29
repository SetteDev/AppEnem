import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './sheetDrag'
import { useRevelacaoProgresso } from './useRevelacaoProgresso'
import './Contador.css'

type Props = {
  valor: number
  duracao?: 'rapida' | 'curta' | 'longa'
  /** Valor inicial exibido na montagem; quando definido, conta de `inicial` até `valor`. */
  inicial?: number
  formatar?: (valor: number) => string
  className?: string
}

type Duracao = 'rapida' | 'curta' | 'longa'

// Contagem a partir de `inicial` (Conclusão e anel): 3 passos de 160 ms em
// 45/90/135 ms terminam em ~295 ms, dentro do teto de 300 ms da contagem de resultado.
const PASSOS_CONTAGEM = [0.4, 0.72, 1] as const
const INTERVALO_PASSO_MS = 45
const DIGITOS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

const fmtPadrao = (n: number) => String(n)

/** Coluna vertical 0–9 dentro de uma janela de 1lh; só o dígito alvo fica visível. */
function DigitoOdometro({ digito, casa }: { digito: number; casa: number }) {
  return (
    <span className="contador__janela">
      <span
        className="contador__coluna"
        data-casa={casa}
        data-digito={digito}
        style={{ transform: `translateY(calc(-${digito} * 1lh))` }}
      >
        {DIGITOS.map((d) => (
          <span key={d} className="contador__digito">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

/** Texto separado em algarismos (odômetro) e caracteres estáticos (vírgula, ponto, %...). */
function TextoOdometro({ texto }: { texto: string }) {
  const caracteres = Array.from(texto)
  const casasPorIndice = caracteres.map((_, indice) => {
    let casa = 0
    for (let i = indice; i < caracteres.length; i++) {
      if (/\d/.test(caracteres[i])) casa++
    }
    return casa
  })
  const casasAtuais = casasPorIndice.reduce(
    (maior, casa, indice) => (/\d/.test(caracteres[indice]) ? Math.max(maior, casa) : maior),
    0,
  )
  const casasAnterioresRef = useRef(0)
  const visivelRef = useRef<HTMLSpanElement>(null)

  // Quando o número ganha uma casa em atualização (ex.: 0% → 61%), a coluna nova
  // nasce em 0 e desliza até o dígito alvo, para que dezenas e unidades animem
  // juntas. Na montagem inicial as casas já aparecem no valor final.
  useLayoutEffect(() => {
    const anteriores = casasAnterioresRef.current
    casasAnterioresRef.current = casasAtuais
    const visivel = visivelRef.current
    if (anteriores === 0 || casasAtuais <= anteriores || !visivel) return
    const novas = Array.from(
      visivel.querySelectorAll<HTMLElement>('.contador__coluna'),
    ).filter((el) => Number(el.dataset.casa) > anteriores)
    if (novas.length === 0) return
    for (const el of novas) {
      el.style.transition = 'none'
      el.style.transform = 'translateY(0)'
    }
    void visivel.offsetHeight
    const id = requestAnimationFrame(() => {
      for (const el of novas) {
        el.style.transition = ''
        el.style.transform = `translateY(calc(-${el.dataset.digito} * 1lh))`
      }
    })
    return () => cancelAnimationFrame(id)
  }, [casasAtuais])

  return (
    <span className="contador__visivel" aria-hidden="true" ref={visivelRef}>
      {caracteres.map((char, indice) => {
        if (!/\d/.test(char)) {
          return (
            <span key={`fixo-${indice}`} className="contador__fixo">
              {char}
            </span>
          )
        }
        // Chave estável por casa decimal (da direita para a esquerda): ao passar de
        // 9 para 10, as casas existentes mantêm a coluna e só a nova é montada.
        const casa = casasPorIndice[indice]
        return <DigitoOdometro key={`d-${casa}`} casa={casa} digito={Number(char)} />
      })}
    </span>
  )
}

/**
 * Contador numérico em odômetro de dígitos individuais (DESIGN.md, *Motion &
 * Micro-interactions*): símbolos parados, cada algarismo desliza numa coluna 0–9
 * por `translateY`. Em movimento reduzido troca o valor na hora.
 */
export function Contador({
  valor,
  duracao = 'longa',
  inicial,
  formatar,
  className,
}: Props) {
  const fmt = formatar ?? fmtPadrao
  const reduzido = prefersReducedMotion()

  const textoInicial = fmt(inicial ?? valor)
  const valorAnteriorRef = useRef(inicial ?? valor)
  const montouRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const fmtRef = useRef(fmt)

  const [texto, setTexto] = useState(textoInicial)
  const [durando, setDurando] = useState<Duracao>(duracao)

  const limparTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
  }, [])

  useEffect(() => limparTimers, [limparTimers])

  useEffect(() => {
    fmtRef.current = fmt
  })

  useEffect(() => {
    if (reduzido) {
      limparTimers()
      valorAnteriorRef.current = valor
      setTexto(fmtRef.current(valor))
      return
    }
    const primeira = !montouRef.current
    montouRef.current = true
    if (primeira && inicial === undefined) {
      valorAnteriorRef.current = valor
      setTexto(fmtRef.current(valor))
      return
    }
    const anterior = valorAnteriorRef.current
    if (anterior === valor) return
    limparTimers()
    valorAnteriorRef.current = valor
    setDurando(duracao)
    if (primeira && inicial !== undefined) {
      const base = inicial
      PASSOS_CONTAGEM.forEach((p, indice) => {
        const suave = 1 - Math.pow(1 - p, 2)
        const alvo = Math.round(base + (valor - base) * suave)
        const timer = window.setTimeout(
          () => setTexto(fmtRef.current(alvo)),
          INTERVALO_PASSO_MS * (indice + 1),
        )
        timersRef.current.push(timer)
      })
      return
    }
    setTexto(fmtRef.current(valor))
  }, [valor, reduzido, inicial, duracao, limparTimers])

  const textoFinal = fmt(valor)

  if (reduzido) {
    return (
      <span className={`contador${className ? ` ${className}` : ''}`}>
        <span aria-hidden="true">{textoFinal}</span>
        <span className="contador__sr">{textoFinal}</span>
      </span>
    )
  }

  return (
    <span className={`contador contador--${durando}${className ? ` ${className}` : ''}`}>
      <TextoOdometro texto={texto} />
      <span className="contador__sr">{textoFinal}</span>
    </span>
  )
}

/**
 * Contador de nota/resultado com gatilho individual de visibilidade: cada
 * linha só conta quando entra na viewport (IntersectionObserver one-shot por
 * chave), em vez de disparar todas as notas na abertura da tela. Valor final
 * fica disponível para leitor de tela desde o início.
 */
export function ContadorRevelado({
  valor,
  chave,
  duracao = 'longa',
  semAnimacao = false,
}: {
  valor: number
  chave: string | number
  duracao?: 'rapida' | 'curta' | 'longa'
  /** Revisita à tela principal: valor final imediato, sem contagem. */
  semAnimacao?: boolean
}) {
  // Margem inferior positiva: dispara antes de a linha entrar na tela, para
  // nunca exibir "0" para quem lê sem rolar.
  const { ref, revelado } = useRevelacaoProgresso<HTMLSpanElement>(
    chave,
    '0px 0px 15% 0px',
  )
  if (semAnimacao) {
    return <Contador valor={valor} duracao={duracao} />
  }
  return (
    <span ref={ref}>
      {revelado ? (
        <Contador valor={valor} inicial={0} duracao={duracao} />
      ) : (
        <>
          <span aria-hidden="true">0</span>
          <span className="contador__sr">{valor}</span>
        </>
      )}
    </span>
  )
}
