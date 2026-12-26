import { useEffect, useMemo, useState } from 'react'
import { repositorio, type EdicaoPropostaRedacao, type PropostaRedacao } from '../data'
import { Button } from './Button'
import { ArrowBackIcon, ChevronIcon, SearchIcon } from './icons'
import {
  EDICOES_FILTRO,
  filtrarPropostas,
  pluralPropostas,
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
        <button
          type="button"
          role="tab"
          className="nova__tab"
          aria-selected={aba === 'acervo'}
          aria-pressed={aba === 'acervo'}
          onClick={() => setAba('acervo')}
        >
          Acervo
        </button>
        <button
          type="button"
          role="tab"
          className="nova__tab"
          aria-selected={aba === 'tema_livre'}
          aria-pressed={aba === 'tema_livre'}
          onClick={() => setAba('tema_livre')}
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
          onEscolher={(proposta) => onEscolherProposta(modo, proposta)}
        />
      ) : (
        <>
          <TemaLivre titulo={titulo} onTitulo={setTitulo} />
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

type AcervoProps = {
  propostas: PropostaRedacao[] | null
  filtradas: PropostaRedacao[]
  erro: boolean
  busca: string
  onBusca: (valor: string) => void
  edicoes: Set<EdicaoPropostaRedacao>
  onAlternarEdicao: (edicao: EdicaoPropostaRedacao) => void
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
  onEscolher,
}: AcervoProps) {
  return (
    <div className="nova__pane">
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
          <p className="nova__count">{pluralPropostas(filtradas.length)}</p>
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
}

function TemaLivre({ titulo, onTitulo }: TemaLivreProps) {
  return (
    <div className="nova__pane nova__pane--livre">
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
