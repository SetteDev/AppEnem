import { useEffect, useRef } from 'react'
import type { MarcacaoErro, Questao, RespostaRascunho } from '../data'
import { EnunciadoFormatado, TextoInline } from './Estudo'
import { MARCACOES } from './marcacoes'
import {
  ArrowBackIcon,
  CheckIcon,
  ChevronIcon,
  CloseIcon,
  GridIcon,
} from './icons'

type Props = {
  questao: Questao | null
  resposta?: RespostaRascunho
  marcas: MarcacaoErro[]
  indice: number
  total: number
  classificando: boolean
  semMapa?: boolean
  processando: boolean
  erro?: string | null
  rotuloMapa?: string
  onVoltar: () => void
  onAnterior: () => void
  onProxima: () => void
  onAbrirMapa: () => void
  onAlternarMarca: (marcacao: MarcacaoErro) => void
}

export function QuestaoCorrigida({
  questao,
  resposta,
  marcas,
  indice,
  total,
  classificando,
  semMapa = false,
  processando,
  erro,
  rotuloMapa = 'Abrir mapa da prova',
  onVoltar,
  onAnterior,
  onProxima,
  onAbrirMapa,
  onAlternarMarca,
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = 0
  }, [questao?.id])

  const mostrarMotivoErro = Boolean(
    questao && ((resposta && questao.correta !== resposta.alternativa) || classificando),
  )

  return (
    <div className="study__session-frame">
      <header className="study__question-topbar prova__topbar">
        <button
          type="button"
          className="study__question-back"
          aria-label="Voltar"
          onClick={onVoltar}
        >
          <ArrowBackIcon className="study__question-back-icon" />
        </button>

        {questao && (!semMapa || total > 1) ? (
          <div
            className="study__position"
            role="group"
            aria-label="Navegação entre questões"
          >
            <button
              type="button"
              className="study__position-arrow"
              aria-label="Questão anterior"
              disabled={indice === 0 || processando}
              onClick={onAnterior}
            >
              <ChevronIcon className="study__position-arrow-icon study__position-arrow-icon--back" />
            </button>
            {semMapa ? (
              <span
                className="study__position-count"
                style={{ minWidth: `${String(total).length * 2 + 4}ch` }}
              >
                {indice + 1} de {total}
              </span>
            ) : (
              <button
                type="button"
                className="study__position-main"
                aria-label={`${rotuloMapa}, questão ${indice + 1} de ${total}`}
                onClick={onAbrirMapa}
              >
                <GridIcon className="study__position-icon" />
                <span style={{ minWidth: `${String(total).length * 2 + 4}ch` }}>
                  {indice + 1} de {total}
                </span>
              </button>
            )}
            <button
              type="button"
              className="study__position-arrow"
              aria-label="Próxima questão"
              disabled={indice >= total - 1 || processando}
              onClick={onProxima}
            >
              <ChevronIcon className="study__position-arrow-icon" />
            </button>
          </div>
        ) : (
          <span className="study__position-spacer" aria-hidden="true" />
        )}
      </header>

      {questao ? (
        <>
          <main className="study__question-scroll" ref={scrollRef}>
            {erro ? (
              <p className="study__error" role="alert">
                {erro}
              </p>
            ) : null}

            <article className="study__question-card prova__question-card">
              <EnunciadoFormatado texto={questao.contexto} comando />
            </article>

            <ul className="study__options">
              {questao.alternativas.map((alternativa) => {
                const escolhida = resposta?.alternativa === alternativa.letra
                const gabarito = questao.correta === alternativa.letra
                const errada = escolhida && !gabarito
                const classes = [
                  'study__option',
                  gabarito ? 'study__option--key' : '',
                  errada ? 'study__option--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <li key={alternativa.letra}>
                    <button
                      type="button"
                      className={classes}
                      aria-pressed={escolhida}
                      aria-disabled="true"
                      disabled
                    >
                      <span className="study__option-letter">
                        {alternativa.letra}
                      </span>
                      <span className="study__option-text">
                        <TextoInline
                          texto={alternativa.texto}
                          prefixo={`opt-${alternativa.letra}`}
                        />
                      </span>
                      {gabarito ? (
                        <CheckIcon className="study__option-result study__option-result--ok" />
                      ) : errada ? (
                        <CloseIcon className="study__option-result study__option-result--wrong" />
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
              aria-checked={resposta?.chutei ?? false}
              disabled
            >
              <span className="study__guess-track" aria-hidden="true">
                <span className="study__guess-thumb" />
              </span>
              <span className="study__guess-label">Chutei</span>
            </button>

            {mostrarMotivoErro ? (
              <div className="study__error-marks">
                <p
                  className="study__error-marks-title"
                  id={`prova-erro-${questao.id}`}
                >
                  Motivo do erro
                </p>
                <div
                  className="study__error-options"
                  role="group"
                  aria-labelledby={`prova-erro-${questao.id}`}
                >
                  {MARCACOES.map((marcacao) => {
                    const ativa = marcas.includes(marcacao)
                    return (
                      <button
                        key={marcacao}
                        type="button"
                        className={`study__error-option${
                          ativa ? ' study__error-option--on' : ''
                        }`}
                        aria-pressed={ativa}
                        disabled={processando}
                        onClick={() => onAlternarMarca(marcacao)}
                      >
                        <span>{marcacao}</span>
                        {ativa ? (
                          <CheckIcon className="study__error-option-check" />
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
          </main>

          <footer className="study__question-footer prova__footer">
            <button
              type="button"
              className="study__footer-button study__footer-button--answer study__footer-button--done"
              disabled
            >
              <CheckIcon className="study__footer-check" />
              Corrigida
            </button>
            <button
              type="button"
              className="study__footer-button study__footer-button--next"
              aria-label={
                classificando
                  ? indice >= total - 1
                    ? 'Concluir classificação dos erros'
                    : 'Classificar e ir para o próximo erro'
                  : undefined
              }
              disabled={processando || (!classificando && indice >= total - 1)}
              onClick={onProxima}
            >
              {classificando ? 'Classificar' : 'Próxima questão'}
            </button>
          </footer>
        </>
      ) : (
        <div className="study__question-scroll">
          <div className="study__empty">
            <p className="study__empty-title">Questão não encontrada</p>
            <p className="study__auxiliary">
              A questão da revisão não está na versão atual do acervo.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
