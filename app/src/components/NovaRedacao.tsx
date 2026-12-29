import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { repositorio, type EdicaoPropostaRedacao, type PropostaRedacao } from '../data'
import { Button } from './Button'
import { Contador } from './Contador'
import { ArrowBackIcon, ChevronIcon, SearchIcon } from './icons'
import { prefersReducedMotion } from './sheetDrag'
import {
  EDICOES_FILTRO,
  filtrarPropostas,
  subtituloProposta,
  type ModoRedacao,
} from './redacaoFormat'
import './Redacao.css'

export type NovaRedacaoProps = {
  modo: ModoRedacao
  onVoltar: () => void
  onEscolherProposta: (modo: ModoRedacao, proposta: PropostaRedacao) => void
  onComecarTemaLivre: (modo: ModoRedacao, titulo: string) => void
}

type Aba = 'acervo' | 'tema_livre'

const ROTULO_CHIP: Record<EdicaoPropostaRedacao, string> = {
  regular: 'ENEM Regular',
  reaplicacao: 'ENEM Reaplicação',
  apostila: 'Apostila',
}

export function NovaRedacao({
  modo,
  onVoltar,
  onEscolherProposta,
  onComecarTemaLivre,
}: NovaRedacaoProps) {
  const [aba, setAba] = useState<Aba>('acervo')
  const [direcaoAba, setDirecaoAba] = useState<'direita' | 'esquerda'>('direita')
  // Só desliza o painel quando há troca real de aba; voltar da prévia não anima.
  const [animarPainel, setAnimarPainel] = useState(false)
  const [propostas, setPropostas] = useState<PropostaRedacao[] | null>(null)
  const [erro, setErro] = useState(false)
  const [busca, setBusca] = useState('')
  const [edicoes, setEdicoes] = useState<Set<EdicaoPropostaRedacao>>(new Set())
  const [titulo, setTitulo] = useState('')

  useEffect(() => {
    let ativo = true
    repositorio
      .getPropostasRedacao()
      .then((lista) => {
        if (ativo) setPropostas(lista)
      })
      .catch(() => {
        if (ativo) setErro(true)
      })
    return () => {
      ativo = false
    }
  }, [])

  function alternarEdicao(edicao: EdicaoPropostaRedacao) {
    setEdicoes((atual) => {
      const proximo = new Set(atual)
      if (proximo.has(edicao)) proximo.delete(edicao)
      else proximo.add(edicao)
      return proximo
    })
  }

  const filtradas = useMemo(
    () => (propostas ? filtrarPropostas(propostas, edicoes, busca) : []),
    [propostas, edicoes, busca],
  )

  const tituloLimpo = titulo.trim()

  return (
    <section className="redacao nova-redacao" aria-label={rotuloCabecalho(modo)}>
      <header className="redacao__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onVoltar}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
        <p className="redacao__header-title">{rotuloCabecalho(modo)}</p>
        <span className="redacao__header-spacer" aria-hidden="true" />
      </header>

      <div className="nova__tabs" role="tablist" aria-label="Escolher origem do tema">
        <span
          className="nova__tabs-pill"
          style={{ transform: `translateX(${aba === 'acervo' ? 0 : 100}%)` }}
          aria-hidden="true"
        />
        <button
          type="button"
          role="tab"
          className="nova__tab"
          aria-selected={aba === 'acervo'}
          aria-pressed={aba === 'acervo'}
          onClick={() => {
            if (aba === 'acervo') return
            setDirecaoAba('esquerda')
            setAnimarPainel(true)
            setAba('acervo')
          }}
        >
          Acervo
        </button>
        <button
          type="button"
          role="tab"
          className="nova__tab"
          aria-selected={aba === 'tema_livre'}
          aria-pressed={aba === 'tema_livre'}
          onClick={() => {
            if (aba === 'tema_livre') return
            setDirecaoAba('direita')
            setAnimarPainel(true)
            setAba('tema_livre')
          }}
        >
          Tema livre
        </button>
      </div>

      {aba === 'acervo' ? (
        <Acervo
          propostas={propostas}
          filtradas={filtradas}
          erro={erro}
          busca={busca}
          onBusca={setBusca}
          edicoes={edicoes}
          onAlternarEdicao={alternarEdicao}
          entrada={direcaoAba}
          animarEntrada={animarPainel}
          onEscolher={(proposta) => onEscolherProposta(modo, proposta)}
        />
      ) : (
        <>
          <TemaLivre
            titulo={titulo}
            onTitulo={setTitulo}
            entrada={direcaoAba}
            animarEntrada={animarPainel}
          />
          <footer className="nova__footer">
            <Button
              className="nova__start"
              disabled={tituloLimpo.length === 0}
              onClick={() => onComecarTemaLivre(modo, tituloLimpo)}
            >
              {rotuloBotao(modo)}
            </Button>
          </footer>
        </>
      )}
    </section>
  )
}

function rotuloCabecalho(modo: ModoRedacao): string {
  return modo === 'esqueleto' ? 'Novo esqueleto' : 'Nova redação'
}

function rotuloBotao(modo: ModoRedacao): string {
  return modo === 'esqueleto' ? 'Começar esqueleto' : 'Começar a escrever'
}

/** Slide do painel nas duas direções, só em troca de aba (sem @starting-style). */
function useEntradaPainel(entrada: 'direita' | 'esquerda', animar: boolean) {
  const ref = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !animar || prefersReducedMotion()) return
    const dx = entrada === 'direita' ? 18 : -18
    el.style.transition = 'none'
    el.style.transform = `translateX(${dx}px)`
    void el.offsetHeight
    const raf = requestAnimationFrame(() => {
      el.style.transition = 'transform var(--motion-short) var(--ease-out)'
      el.style.transform = ''
    })
    const timer = window.setTimeout(() => {
      el.style.removeProperty('transition')
      el.style.removeProperty('transform')
    }, 220)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [entrada, animar])
  return ref
}

type AcervoProps = {
  propostas: PropostaRedacao[] | null
  filtradas: PropostaRedacao[]
  erro: boolean
  busca: string
  onBusca: (valor: string) => void
  edicoes: Set<EdicaoPropostaRedacao>
  onAlternarEdicao: (edicao: EdicaoPropostaRedacao) => void
  entrada: 'direita' | 'esquerda'
  animarEntrada: boolean
  onEscolher: (proposta: PropostaRedacao) => void
}

function Acervo({
  propostas,
  filtradas,
  erro,
  busca,
  onBusca,
  edicoes,
  onAlternarEdicao,
  entrada,
  animarEntrada,
  onEscolher,
}: AcervoProps) {
  const paneRef = useEntradaPainel(entrada, animarEntrada)
  return (
    <div ref={paneRef} className="nova__pane">
      <label className="nova__busca">
        <SearchIcon className="nova__busca-icon" />
        <input
          type="search"
          className="nova__busca-input"
          placeholder="Buscar proposta ou ano..."
          value={busca}
          onChange={(event) => onBusca(event.target.value)}
          aria-label="Buscar proposta ou ano"
        />
      </label>

      <div className="nova__chips">
        {EDICOES_FILTRO.map((edicao) => (
          <button
            key={edicao}
            type="button"
            className={`nova__chip${edicao === 'apostila' ? ' nova__chip--wide' : ''}`}
            aria-pressed={edicoes.has(edicao)}
            onClick={() => onAlternarEdicao(edicao)}
          >
            {ROTULO_CHIP[edicao]}
          </button>
        ))}
      </div>

      {erro ? (
        <p className="nova__state" role="alert">
          Não foi possível carregar as propostas.
        </p>
      ) : propostas === null ? (
        <div
          className="nova__list nova__list--loading"
          aria-busy="true"
          aria-label="Carregando propostas"
        >
          <span className="nova__skeleton" />
          <span className="nova__skeleton" />
          <span className="nova__skeleton" />
        </div>
      ) : (
        <>
          <p className="nova__count">
            <Contador valor={filtradas.length} duracao="curta" />{' '}
            {filtradas.length === 1 ? 'proposta' : 'propostas'}
          </p>
          {filtradas.length === 0 ? (
            <p className="nova__state">
              Nenhuma proposta encontrada. Ajuste a busca ou os filtros.
            </p>
          ) : (
            <ul className="nova__list">
              {filtradas.map((proposta) => (
                <li key={proposta.id} className="nova__row">
                  <button
                    type="button"
                    className="nova__row-btn"
                    onClick={() => onEscolher(proposta)}
                  >
                    <span className="nova__row-info">
                      <span className="nova__row-title">{proposta.titulo}</span>
                      <span className="nova__row-meta">{subtituloProposta(proposta)}</span>
                    </span>
                    <ChevronIcon className="nova__chevron" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

type TemaLivreProps = {
  titulo: string
  onTitulo: (valor: string) => void
  entrada: 'direita' | 'esquerda'
  animarEntrada: boolean
}

function TemaLivre({ titulo, onTitulo, entrada, animarEntrada }: TemaLivreProps) {
  const paneRef = useEntradaPainel(entrada, animarEntrada)
  return (
    <div ref={paneRef} className="nova__pane nova__pane--livre">
      <label className="nova__field">
        <span className="nova__field-label">Título da proposta</span>
        <input
          type="text"
          className="nova__input"
          placeholder="Ex.: Mobilidade urbana no Brasil"
          value={titulo}
          onChange={(event) => onTitulo(event.target.value)}
          maxLength={120}
        />
        <span className="nova__field-hint">Use um título curto para identificar sua redação.</span>
      </label>
    </div>
  )
}
