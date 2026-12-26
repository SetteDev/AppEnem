import type { ReactNode } from 'react'
import { Button } from './Button'
import {
  ArrowBackIcon,
  BalanceIcon,
  BookIcon,
  DocumentPenIcon,
  FactCheckIcon,
  GroupIcon,
  HelpIcon,
  LightbulbIcon,
  LockIcon,
  NotesIcon,
  TargetIcon,
} from './icons'
import type { ModoRedacao } from './redacaoFormat'
import './RedacaoIntro.css'

export type RedacaoIntroProps = {
  modo: ModoRedacao
  onBack: () => void
  onContinue: () => void
}

type ItemIntro = {
  id: string
  icone: ReactNode
  titulo: string
  descricao: string
}

const ITENS_COMPLETA: ItemIntro[] = [
  {
    id: 'escrever',
    icone: <DocumentPenIcon className="redacao-intro__icon" />,
    titulo: 'Escreva ou cole seu texto',
    descricao: 'Tudo salva sozinho enquanto você digita.',
  },
  {
    id: 'corretores',
    icone: <GroupIcon className="redacao-intro__icon" />,
    titulo: '2 corretores avaliam sua redação',
    descricao: 'Sua nota final é a média das duas correções em cada competência.',
  },
  {
    id: 'desempate',
    icone: <BalanceIcon className="redacao-intro__icon" />,
    titulo: 'Desempate automático',
    descricao: 'Se a diferença passar de 80 pontos, um 3º corretor corrige e desempata.',
  },
]

const BLOCOS_ESQUELETO: ItemIntro[] = [
  {
    id: 'tese',
    icone: <TargetIcon className="redacao-intro__icon" />,
    titulo: 'Tese',
    descricao: 'Seu ponto de vista sobre o tema.',
  },
  {
    id: 'repertorio',
    icone: <BookIcon filled={false} className="redacao-intro__icon" />,
    titulo: 'Repertório sociocultural',
    descricao: 'Referência ligada à discussão.',
  },
  {
    id: 'arg1',
    icone: <NotesIcon className="redacao-intro__icon" />,
    titulo: 'Argumento 1',
    descricao: 'Primeira ideia e justificativa.',
  },
  {
    id: 'arg2',
    icone: <NotesIcon className="redacao-intro__icon" />,
    titulo: 'Argumento 2',
    descricao: 'Segunda ideia e justificativa.',
  },
  {
    id: 'proposta',
    icone: <LightbulbIcon className="redacao-intro__icon" />,
    titulo: 'Proposta de intervenção',
    descricao: 'Agente, ação, meio, finalidade e detalhamento.',
  },
]

export function RedacaoIntro({ modo, onBack, onContinue }: RedacaoIntroProps) {
  const completa = modo === 'completa'
  const titulo = completa
    ? 'Como funciona a Redação Completa'
    : 'Como funciona o Esqueleto Guiado'

  return (
    <section className="redacao redacao-intro" aria-label={titulo}>
      <header className="redacao-intro__header">
        <button type="button" className="redacao__back" aria-label="Voltar" onClick={onBack}>
          <ArrowBackIcon className="redacao__back-icon" />
        </button>
      </header>

      <main className="redacao-intro__scroll">
        <div className="redacao-intro__hero">
          <h1 className="redacao-intro__title">{titulo}</h1>
          <p className="redacao-intro__subtitle">
            {completa
              ? 'Você escreve, a banca avalia no modelo do ENEM.'
              : 'Organize seus argumentos antes de escrever o texto inteiro.'}
          </p>
        </div>

        {completa ? (
          <div className="redacao-intro__cards">
            {ITENS_COMPLETA.map((item) => (
              <article key={item.id} className="redacao-intro__card">
                <span className="redacao-intro__badge" aria-hidden="true">
                  {item.icone}
                </span>
                <div className="redacao-intro__body">
                  <p className="redacao-intro__item-title">{item.titulo}</p>
                  <p className="redacao-intro__item-desc">{item.descricao}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <>
            <ul className="redacao-intro__group">
              {BLOCOS_ESQUELETO.map((bloco) => (
                <li key={bloco.id} className="redacao-intro__group-item">
                  <span className="redacao-intro__badge" aria-hidden="true">
                    {bloco.icone}
                  </span>
                  <div className="redacao-intro__body">
                    <p className="redacao-intro__item-title">{bloco.titulo}</p>
                    <p className="redacao-intro__item-desc">{bloco.descricao}</p>
                  </div>
                </li>
              ))}
            </ul>

            <article className="redacao-intro__card">
              <span className="redacao-intro__badge" aria-hidden="true">
                <FactCheckIcon className="redacao-intro__icon" />
              </span>
              <div className="redacao-intro__body">
                <p className="redacao-intro__item-title">Avaliação em C2, C3 e C5</p>
                <p className="redacao-intro__item-desc">
                  Nota até 600 por 2 corretores. Se a diferença passar de 80 pts, um 3º desempata.
                </p>
              </div>
            </article>
          </>
        )}

        <ul className="redacao-intro__notes">
          <li className="redacao-intro__note">
            <LockIcon className="redacao-intro__note-icon" />
            <span>Depois de enviar, não dá para editar o texto.</span>
          </li>
          <li className="redacao-intro__note">
            <HelpIcon className="redacao-intro__note-icon" />
            <span>Você pode rever este guia no topo do editor.</span>
          </li>
        </ul>
      </main>

      <footer className="redacao-intro__footer">
        <Button className="redacao-intro__cta" onClick={onContinue}>
          Entendi, começar
        </Button>
      </footer>
    </section>
  )
}
