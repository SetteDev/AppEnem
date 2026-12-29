import { useMemo, useState } from 'react'
import type { Questao } from '../data'
import { Button } from './Button'
import { Card } from './Card'
import { Contador } from './Contador'
import { Sheet } from './Sheet'
import { ChevronIcon, ClockIcon } from './icons'
import {
  DIAS_ORDEM,
  anosDoAcervo,
  formatarDuracaoMinutos,
  questoesDoDia,
  regraDoDia,
  type DiaProva,
} from './provaInteiraFormat'
import { DiaLabel } from './RotuloDia'

export type DadosNovaProva = {
  ano: number
  edicao: string
  dia: DiaProva
  tempoLimiteMin: number
  ordemQuestoes: string[]
}

type Props = {
  acervo: Questao[]
  closeSignal?: number
  onClose: () => void
  onIniciar: (dados: DadosNovaProva) => Promise<boolean>
}

const EDICOES_RECENTES = 5

export function NovaProvaSheet({ acervo, closeSignal, onClose, onIniciar }: Props) {
  const anosDisponiveis = useMemo(() => anosDoAcervo(acervo), [acervo])
  const anosRecentes = useMemo(
    () => anosDisponiveis.slice(0, EDICOES_RECENTES),
    [anosDisponiveis],
  )
  const anosAnteriores = useMemo(
    () => anosDisponiveis.slice(EDICOES_RECENTES),
    [anosDisponiveis],
  )
  const faixaAnosAnteriores =
    anosAnteriores.length > 0
      ? `${anosAnteriores[0]}–${anosAnteriores[anosAnteriores.length - 1]}`
      : ''

  const [anoSelecionado, setAnoSelecionado] = useState<number | null>(
    () => anosDisponiveis[0] ?? null,
  )
  const [dia, setDia] = useState<DiaProva>(1)
  const [edicoesExpandidas, setEdicoesExpandidas] = useState(false)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const questoes = useMemo(
    () => questoesDoDia(acervo, anoSelecionado, dia),
    [acervo, anoSelecionado, dia],
  )
  const edicaoSelecionada = questoes[0]?.edicao ?? ''
  const regraDia = regraDoDia(anoSelecionado, dia)
  const podeIniciar =
    anoSelecionado !== null && questoes.length > 0 && !processando

  const motivoDesabilitado =
    anoSelecionado === null
      ? 'Selecione uma edição para iniciar a prova.'
      : questoes.length === 0
        ? 'O acervo ainda não tem questões para esta edição neste dia.'
        : null

  function alternarAno(ano: number) {
    setAnoSelecionado((atual) => (atual === ano ? null : ano))
    setErro(null)
  }

  async function iniciar() {
    if (!podeIniciar || anoSelecionado === null || questoes.length === 0) return
    setProcessando(true)
    setErro(null)
    const sucesso = await onIniciar({
      ano: anoSelecionado,
      edicao: edicaoSelecionada,
      dia,
      tempoLimiteMin: regraDia.minutos,
      ordemQuestoes: questoes.map((questao) => questao.id),
    })
    if (!sucesso) {
      setErro('Não foi possível iniciar a prova. Tente novamente.')
      setProcessando(false)
    }
  }

  function renderBotaoAno(ano: number) {
    const ativo = anoSelecionado === ano
    return (
      <button
        key={ano}
        type="button"
        className="nova-prova__edition"
        aria-pressed={ativo}
        aria-label={`ENEM ${ano}`}
        onClick={() => alternarAno(ano)}
      >
        {ano}
      </button>
    )
  }

  return (
    <Sheet
      title="Nova prova"
      hideTitle
      lockHeight
      closeSignal={closeSignal}
      onClose={onClose}
      footer={
        <div className="nova-prova__footer">
          {motivoDesabilitado && !processando ? (
            <p className="nova-prova__footer-hint">{motivoDesabilitado}</p>
          ) : null}
          <Button
            className="nova-prova__start"
            disabled={!podeIniciar}
            onClick={() => void iniciar()}
          >
            Iniciar prova
          </Button>
        </div>
      }
    >
      <div className="nova-prova">
        {erro ? (
          <p className="nova-prova__error" role="alert">
            {erro}
          </p>
        ) : null}

        <section className="nova-prova__section" aria-labelledby="nova-prova-edicao">
          <h2 className="nova-prova__section-title" id="nova-prova-edicao">
            Edição
          </h2>
          <Card className="nova-prova__card">
            <div
              className="nova-prova__editions-grid"
              role="group"
              aria-labelledby="nova-prova-edicao"
            >
              {anosRecentes.map(renderBotaoAno)}
            </div>
            {anosDisponiveis.length === 0 ? (
              <p className="nova-prova__hint">Nenhuma edição disponível no acervo.</p>
            ) : null}
            {anosAnteriores.length > 0 ? (
              <div
                className={`nova-prova__edicoes-extra${
                  edicoesExpandidas ? ' nova-prova__edicoes-extra--aberta' : ''
                }`}
                aria-hidden={!edicoesExpandidas}
                inert={!edicoesExpandidas}
              >
                <div className="nova-prova__edicoes-extra-interno">
                  <div
                    className="nova-prova__edicoes-extra-grid"
                    role="group"
                    aria-label="Edições anteriores"
                  >
                    {anosAnteriores.map(renderBotaoAno)}
                  </div>
                </div>
              </div>
            ) : null}
            {anosAnteriores.length > 0 ? (
              <button
                type="button"
                className="nova-prova__editions-toggle"
                aria-expanded={edicoesExpandidas}
                onClick={() => setEdicoesExpandidas((valor) => !valor)}
              >
                <span>
                  {edicoesExpandidas
                    ? `Ocultar edições anteriores (${faixaAnosAnteriores})`
                    : `Ver edições anteriores (${faixaAnosAnteriores})`}
                </span>
                <ChevronIcon
                  className={`nova-prova__editions-arrow${
                    edicoesExpandidas ? ' nova-prova__editions-arrow--open' : ''
                  }`}
                />
              </button>
            ) : null}
          </Card>
        </section>

        <section className="nova-prova__section" aria-labelledby="nova-prova-dia">
          <h2 className="nova-prova__section-title" id="nova-prova-dia">
            Dia da prova
          </h2>
          <div
            className="prova-seg prova-seg--2 prova-seg--accent"
            role="group"
            aria-labelledby="nova-prova-dia"
          >
            <span
              className="prova-seg__pill"
              style={{
                transform: `translateX(${Math.max(0, DIAS_ORDEM.indexOf(dia)) * 100}%)`,
              }}
              aria-hidden="true"
            />
            {DIAS_ORDEM.map((opcao) => (
              <button
                key={opcao}
                type="button"
                className="prova-seg__btn"
                aria-pressed={dia === opcao}
                onClick={() => {
                  setDia(opcao)
                  setErro(null)
                }}
              >
                <DiaLabel dia={opcao} />
              </button>
            ))}
          </div>
          <Card className="nova-prova__summary" aria-live="polite">
            <span className="nova-prova__summary-areas">{regraDia.areas}</span>
            <span className="nova-prova__summary-time">
              <ClockIcon className="nova-prova__clock" />
              <Contador
                valor={regraDia.minutos}
                formatar={formatarDuracaoMinutos}
                duracao="curta"
              />
            </span>
          </Card>
        </section>

      </div>
    </Sheet>
  )
}
