import type { Questao } from '../data'
import { EnunciadoFormatado, TextoInline } from './Estudo'
import { ArrowBackIcon, CheckIcon } from './icons'

type Props = {
  questao: Questao
  chutei: boolean
  onVoltar: () => void
}

/** Leitura da questão em Já revisadas: sem navegação/ações, só enunciado e gabarito. */
export function QuestaoRevisada({ questao, chutei, onVoltar }: Props) {
  return (
    <div className="screen study study--session caderno-rev">
      <div className="study__session-frame">
        <header className="study__question-topbar">
          <button
            type="button"
            className="study__question-back"
            aria-label="Voltar para o Caderno de Erros"
            onClick={onVoltar}
          >
            <ArrowBackIcon className="study__question-back-icon" />
          </button>
        </header>

        <main className="study__question-scroll">
          <article className="study__question-card prova__question-card">
            <EnunciadoFormatado texto={questao.contexto} comando />
          </article>

          <ul className="study__options">
            {questao.alternativas.map((alternativa) => {
              const gabarito = questao.correta === alternativa.letra
              return (
                <li key={alternativa.letra}>
                  <button
                    type="button"
                    className={`study__option${gabarito ? ' study__option--key' : ''}`}
                    aria-pressed={gabarito}
                    aria-disabled="true"
                    disabled
                  >
                    <span className="study__option-letter">{alternativa.letra}</span>
                    <span className="study__option-text">
                      <TextoInline
                        texto={alternativa.texto}
                        prefixo={`rev-${questao.id}-${alternativa.letra}`}
                      />
                    </span>
                    {gabarito ? (
                      <CheckIcon className="study__option-result study__option-result--ok" />
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            className="study__guess-switch"
            role="switch"
            aria-checked={chutei}
            disabled
          >
            <span className="study__guess-track" aria-hidden="true">
              <span className="study__guess-thumb" />
            </span>
            <span className="study__guess-label">Chutei</span>
          </button>
        </main>
      </div>
    </div>
  )
}
