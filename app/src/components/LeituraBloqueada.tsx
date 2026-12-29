import { useLayoutEffect, useState } from 'react'
import type { Redacao } from '../data'
import { ArrowBackIcon, LockIcon } from './icons'
import { prefersReducedMotion } from './sheetDrag'
import {
  BLOCOS_ESQUELETO_LEITURA,
  contarLinhasRedacao,
  contarPalavrasRedacao,
  dataCurta,
} from './redacaoFormat'
import './Redacao.css'
import './RedacaoResultado.css'
import './RedacaoLote6.css'

type Props = {
  redacao: Redacao
  onVoltar: () => void
}

/** Tela 13 — Leitura bloqueada (somente leitura, sem edição). */
export function LeituraBloqueada({ redacao, onVoltar }: Props) {
  // Entrada curta da folha pautada (translateY 6 px, 160 ms), sem screen__enter.
  const [entrando, setEntrando] = useState(() => !prefersReducedMotion())
  useLayoutEffect(() => {
    if (!entrando) return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntrando(false))
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [entrando])

  const ehCompleta = redacao.tipo === 'completa'
  const dataEnvio = redacao.enviada_em ?? redacao.atualizado_em
  const blocos = redacao.blocos_esqueleto
  const blocosPreenchidos = blocos
    ? BLOCOS_ESQUELETO_LEITURA.filter(
        (item) => (blocos[item.chave] ?? '').trim().length > 0,
      ).length
    : 0

  const linhas = ehCompleta ? contarLinhasRedacao(redacao.texto) : 0
  const palavras = ehCompleta ? contarPalavrasRedacao(redacao.texto) : 0

  return (
    <section
      className="redacao resultado-redacao leitura"
      data-state={entrando ? 'entrando' : 'open'}
      aria-label={`Leitura bloqueada — ${redacao.titulo}`}
    >
      <header className="resultado__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="resultado__titulo">{redacao.titulo}</p>
        <span className="leitura__selo">
          <LockIcon className="leitura__selo-icone" />
          <span>Enviada</span>
        </span>
      </header>

      <div className="resultado__scroll">
        <p className="leitura__meta">
          {ehCompleta
            ? `Enviada em ${dataCurta(dataEnvio)} · ${linhas}/30 linhas · ${palavras} palavra${palavras === 1 ? '' : 's'}`
            : `Enviada em ${dataCurta(dataEnvio)} · ${blocosPreenchidos}/5 blocos`}
        </p>

        {ehCompleta ? (
          redacao.texto.trim().length > 0 ? (
            <article className="leitura-folha" aria-label="Texto enviado">
              <div lang="pt-BR" className="leitura-folha__texto">
                {redacao.texto}
              </div>
            </article>
          ) : (
            <div className="redacao__state">
              <p className="redacao__state-text">Texto enviado não disponível.</p>
            </div>
          )
        ) : (
          <div className="leitura-blocos" aria-label="Blocos do esqueleto enviado">
            {BLOCOS_ESQUELETO_LEITURA.map(({ chave, rotulo }) => {
              const conteudo = blocos?.[chave]?.trim() ?? ''
              return (
                <section key={chave} className="leitura-bloco" aria-label={rotulo}>
                  <h2 className="leitura-bloco__titulo">{rotulo}</h2>
                  <p lang="pt-BR" className="leitura-bloco__texto">
                    {conteudo || 'Bloco não preenchido.'}
                  </p>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
