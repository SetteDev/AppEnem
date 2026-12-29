import { useEffect, useRef, useState } from 'react'
import { repositorio, USUARIO_DESENVOLVIMENTO } from '../data'
import type { MarcacaoErro, Questao, RespostaRascunho } from '../data'
import type { BackHandler } from '../nav/useNavigation'
import { EnunciadoFormatado, TextoInline } from './Estudo'
import { ClassificacaoConcluida } from './ClassificacaoConcluida'
import { ColaDeBolsoSheet, type ColaDeBolsoHandle } from './ColaDeBolsoSheet'
import { ConclusaoSessao } from './ConclusaoSessao'
import { MapaSessao } from './MapaSessao'
import { QuestaoCorrigida } from './QuestaoCorrigida'
import { MARCACOES, carenciaDe, proximaRevisaoEm } from './marcacoes'
import { prefersReducedMotion } from './sheetDrag'
import {
  ArrowBackIcon,
  BookIcon,
  CheckIcon,
  ChevronIcon,
  CloseIcon,
  GridIcon,
} from './icons'
import './CadernoRevisao.css'

export type ModoRevisaoCaderno = 'revisar' | 'classificar'

type Props = {
  modo: ModoRevisaoCaderno
  questoes: Questao[]
  /** Estado inicial das marcações por questão (marcações da revisão). */
  marcasIniciais: Record<string, MarcacaoErro[]>
  /** Respostas já conhecidas (classificação reabre a última tentativa errada). */
  respostasIniciais?: Record<string, RespostaRascunho>
  rotuloVoltar?: string
  onSair: () => void
  onAlterado: () => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

const SESSION_ID_REVISAO = 'caderno-revisao'

function mesmaLista(a: MarcacaoErro[], b: MarcacaoErro[]) {
  return a.length === b.length && a.every((marcacao) => b.includes(marcacao))
}

export function CadernoRevisao({
  modo,
  questoes,
  marcasIniciais,
  respostasIniciais,
  rotuloVoltar = 'Voltar ao Caderno de Erros',
  onSair,
  onAlterado,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const total = questoes.length
  const [indice, setIndice] = useState(0)
  const [respostas, setRespostas] = useState<Record<string, RespostaRascunho>>(
    () => ({ ...(respostasIniciais ?? {}) }),
  )
  const [marcas, setMarcas] = useState<Record<string, MarcacaoErro[]>>(() =>
    // Revisão começa limpa: a questão errada deve ser marcada de novo, mesmo que
    // já tenha motivos persistidos de ciclos anteriores (modo `classificar` mantém).
    modo === 'revisar' ? {} : { ...marcasIniciais },
  )
  const [feedback, setFeedback] = useState<Record<string, 'concluida' | 'reiniciada'>>({})
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [mapaAberto, setMapaAberto] = useState(false)
  const [concluido, setConcluido] = useState(false)
  const [revisaoAposConclusao, setRevisaoAposConclusao] = useState(false)
  const [colaAberta, setColaAberta] = useState(false)
  const [direcaoQuestao, setDirecaoQuestao] = useState<'proxima' | 'anterior' | null>(null)
  const direcaoTimerRef = useRef<number | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const colaRef = useRef<ColaDeBolsoHandle | null>(null)
  const processadasRef = useRef<Set<string>>(new Set())
  const marcasPersistidasRef = useRef<Record<string, MarcacaoErro[]>>({ ...marcasIniciais })
  const marcasTocadasRef = useRef<Set<string>>(new Set())

  const questaoAtual = questoes[indice] ?? null
  const respostaAtual = questaoAtual ? respostas[questaoAtual.id] : undefined
  const selecionadaAtual = respostaAtual?.alternativa
  const chuteAtual = respostaAtual?.chutei ?? false
  const feedbackAtual = questaoAtual ? feedback[questaoAtual.id] : undefined
  const respondeuAtual = Boolean(respostaAtual?.confirmada)
  const errouAtual = Boolean(
    respondeuAtual && respostaAtual && questaoAtual && questaoAtual.correta !== respostaAtual.alternativa,
  )
  const marcouAtual = questaoAtual ? (marcas[questaoAtual.id] ?? []).length > 0 : false

  useEffect(() => {
    onSessionModeChange?.(true)
    return () => onSessionModeChange?.(false)
  }, [onSessionModeChange])

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = 0
  }, [questaoAtual?.id])

  useEffect(() => {
    return () => {
      if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    onRegisterBackHandler(() => {
      if (colaAberta) {
        colaRef.current?.fechar()
        return true
      }
      if (mapaAberto) {
        setMapaAberto(false)
        return true
      }
      onSair()
      return true
    })
    return () => onRegisterBackHandler(null)
  }, [colaAberta, mapaAberto, onSair, onRegisterBackHandler])

  async function persistirMarcas(questao: Questao, lista: MarcacaoErro[]) {
    const persistidas = marcasPersistidasRef.current[questao.id] ?? []
    if (mesmaLista(persistidas, lista)) return
    await repositorio.salvarMarcacaoQuestao(
      USUARIO_DESENVOLVIMENTO,
      questao.id,
      lista,
      'pessoa',
    )
    marcasPersistidasRef.current = {
      ...marcasPersistidasRef.current,
      [questao.id]: [...lista],
    }
  }

  /** Recalcula a próxima revisão a partir da última resposta, sem tocar na tentativa. */
  async function recalcularRevisao(questaoId: string, lista: MarcacaoErro[]) {
    const existentes = await repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO)
    const anterior = existentes.find((r) => r.questao_id === questaoId)
    const base = anterior?.ultima_resposta_em ?? new Date().toISOString()
    await repositorio.atualizarRevisao(USUARIO_DESENVOLVIMENTO, questaoId, {
      marcacoes: lista,
      proxima_revisao_em: proximaRevisaoEm(base, carenciaDe(lista)),
    })
  }

  async function alternarMarca(marcacao: MarcacaoErro) {
    if (!questaoAtual) return
    const atuais = marcas[questaoAtual.id] ?? []
    const proximas = atuais.includes(marcacao)
      ? atuais.filter((m) => m !== marcacao)
      : [...atuais, marcacao]
    marcasTocadasRef.current.add(questaoAtual.id)
    setMarcas((atual) => ({ ...atual, [questaoAtual.id]: proximas }))

    // Na classificação a marcação só é persistida ao tocar em "Classificar".
    if (modo === 'classificar' || !errouAtual || processando) return

    setProcessando(true)
    setErro(null)
    try {
      await persistirMarcas(questaoAtual, proximas)
      await recalcularRevisao(questaoAtual.id, proximas)
      onAlterado()
    } catch {
      setErro('Não foi possível salvar a marcação. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  /** Classificação (modo `classificar`, a partir de `sem_classificacao`). */
  async function classificarAtual() {
    if (!questaoAtual || processando) return
    const lista = marcas[questaoAtual.id] ?? []
    if (lista.length === 0) {
      setErro('Escolha ao menos um motivo do erro para classificar.')
      return
    }
    setProcessando(true)
    setErro(null)
    try {
      await persistirMarcas(questaoAtual, lista)
      // Classificar é um novo contato com a questão: agenda a carência cheia a partir de agora.
      const momento = new Date().toISOString()
      await repositorio.atualizarRevisao(USUARIO_DESENVOLVIMENTO, questaoAtual.id, {
        marcacoes: lista,
        status: 'na_fila',
        proxima_revisao_em: proximaRevisaoEm(momento, carenciaDe(lista)),
        ultima_resposta_em: momento,
      })
      onAlterado()
      avancar()
    } catch {
      setErro('Não foi possível classificar a questão. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  /**
   * Registra a tentativa (preservando `chutei`) e aplica a regra da revisão:
   * acerto com ou sem chute → `fora_da_fila`; erro → `na_fila` pela maior carência.
   */
  async function aplicarResposta(questao: Questao, resposta: RespostaRascunho) {
    const respondidaEm = new Date().toISOString()
    const acertou = questao.correta === resposta.alternativa
    const selecionadas = marcas[questao.id] ?? []
    // Sem toque nesta passada, preserva os motivos já persistidos (a revisão
    // começa visualmente limpa, mas não apaga classificação anterior à toa).
    const lista =
      selecionadas.length === 0 && !marcasTocadasRef.current.has(questao.id)
        ? (marcasPersistidasRef.current[questao.id] ?? [])
        : selecionadas
    const existentes = await repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO)
    const anterior = existentes.find((r) => r.questao_id === questao.id)

    await repositorio.registrarTentativa({
      usuario_id: USUARIO_DESENVOLVIMENTO,
      sessao_id: SESSION_ID_REVISAO,
      questao_id: questao.id,
      alternativa_escolhida: resposta.alternativa,
      acertou,
      chutei: resposta.chutei,
      marcacoes_erro: acertou ? [] : lista,
      respondida_em: respondidaEm,
    })

    if (acertou) {
      await repositorio.atualizarRevisao(USUARIO_DESENVOLVIMENTO, questao.id, {
        status: 'fora_da_fila',
        marcacoes: lista,
        acertos_consecutivos: (anterior?.acertos_consecutivos ?? 0) + 1,
        sessao_ultimo_acerto: SESSION_ID_REVISAO,
        ultima_resposta_em: respondidaEm,
      })
    } else {
      await persistirMarcas(questao, lista)
      await repositorio.atualizarRevisao(USUARIO_DESENVOLVIMENTO, questao.id, {
        marcacoes: lista,
        status: 'na_fila',
        proxima_revisao_em: proximaRevisaoEm(respondidaEm, carenciaDe(lista)),
        ultima_resposta_em: respondidaEm,
        acertos_consecutivos: 0,
      })
    }
    processadasRef.current.add(questao.id)
  }

  /** Revisão: registra a resposta e aplica a regra de acerto/erro. */
  async function responder(alternativa: string) {
    if (!questaoAtual || processando) return
    const chutei = respostaAtual?.chutei ?? false
    const acertou = questaoAtual.correta === alternativa
    const resposta: RespostaRascunho = { alternativa, chutei, confirmada: true }
    setProcessando(true)
    setErro(null)
    try {
      await aplicarResposta(questaoAtual, resposta)
      setRespostas((atual) => ({ ...atual, [questaoAtual.id]: resposta }))
      onAlterado()
      setFeedback((atual) => ({
        ...atual,
        [questaoAtual.id]: acertou ? 'concluida' : 'reiniciada',
      }))
    } catch {
      setErro('Não foi possível atualizar a revisão. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  /** Ao concluir, aplica aos rascunhos selecionados a mesma regra do "Responder". */
  async function finalizarRevisao() {
    if (processando) return
    const pendentes = questoes.filter((questao) => {
      const resposta = respostas[questao.id]
      return resposta !== undefined && !processadasRef.current.has(questao.id)
    })
    if (pendentes.length === 0) {
      setConcluido(true)
      return
    }
    setProcessando(true)
    setErro(null)
    try {
      for (const questao of pendentes) {
        const resposta = respostas[questao.id]
        if (!resposta) continue
        await aplicarResposta(questao, resposta)
      }
      onAlterado()
      setConcluido(true)
    } catch {
      setErro('Não foi possível concluir a revisão. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  function irParaIndice(novoIndice: number) {
    const proximo = Math.min(Math.max(novoIndice, 0), total - 1)
    if (direcaoTimerRef.current !== null) window.clearTimeout(direcaoTimerRef.current)
    if (proximo === indice || prefersReducedMotion()) {
      setDirecaoQuestao(null)
    } else {
      setDirecaoQuestao(proximo > indice ? 'proxima' : 'anterior')
      direcaoTimerRef.current = window.setTimeout(() => setDirecaoQuestao(null), 180)
    }
    setIndice(proximo)
  }

  function avancar() {
    if (indice >= total - 1) {
      setConcluido(true)
      return
    }
    irParaIndice(indice + 1)
  }

  function voltarQuestao() {
    if (indice === 0) {
      onSair()
      return
    }
    irParaIndice(indice - 1)
  }

  function selecionarAlternativa(letra: string) {
    if (!questaoAtual || respondeuAtual || processando) return
    setRespostas((atual) => {
      const anterior = atual[questaoAtual.id]
      const proximas = { ...atual }
      if (anterior?.alternativa === letra) {
        delete proximas[questaoAtual.id]
      } else {
        proximas[questaoAtual.id] = {
          alternativa: letra,
          chutei: anterior?.chutei ?? false,
        }
      }
      return proximas
    })
  }

  function alternarChute() {
    if (!questaoAtual || respondeuAtual || processando) return
    setRespostas((atual) => {
      const anterior = atual[questaoAtual.id]
      if (!anterior) return atual
      return {
        ...atual,
        [questaoAtual.id]: { ...anterior, chutei: !anterior.chutei },
      }
    })
  }

  async function alternarMarcaConcluida(marcacao: MarcacaoErro) {
    if (!questaoAtual || processando) return
    const atuais = marcas[questaoAtual.id] ?? []
    const proximaLista = atuais.includes(marcacao)
      ? atuais.filter((m) => m !== marcacao)
      : [...atuais, marcacao]
    marcasTocadasRef.current.add(questaoAtual.id)
    setMarcas((atual) => ({ ...atual, [questaoAtual.id]: proximaLista }))
    setErro(null)
    setProcessando(true)
    try {
      await persistirMarcas(questaoAtual, proximaLista)
      await recalcularRevisao(questaoAtual.id, proximaLista)
      onAlterado()
    } catch {
      setErro('Não foi possível salvar a marcação. Tente novamente.')
    } finally {
      setProcessando(false)
    }
  }

  const avancarDireita = () => {
    if (modo === 'classificar') {
      void classificarAtual()
    } else if (indice >= total - 1) {
      void finalizarRevisao()
    } else {
      avancar()
    }
  }

  const ctaDireita =
    modo === 'classificar'
      ? indice >= total - 1
        ? 'Concluir'
        : 'Classificar'
      : indice >= total - 1
        ? 'Concluir'
        : 'Próxima questão'

  const ctaDireitaDesabilitado =
    processando || (modo === 'classificar' ? !marcouAtual : false)

  if (modo === 'revisar' && mapaAberto && questaoAtual) {
    return (
      <div className="screen study study--session caderno-rev">
        <MapaSessao
          questoes={questoes}
          respostas={respostas}
          indiceAtual={indice}
          respondidas={Object.keys(respostas).length}
          titulo="Mapa da revisão"
          revelada
          onVoltar={() => setMapaAberto(false)}
          onIrPara={(novoIndice) => {
            setMapaAberto(false)
            irParaIndice(novoIndice)
            if (concluido) setRevisaoAposConclusao(true)
          }}
        />
      </div>
    )
  }

  if (concluido) {
    if (modo === 'classificar') {
      return (
        <div className="screen study study--session caderno-rev">
          <ClassificacaoConcluida total={questoes.length} onVoltar={onSair} />
        </div>
      )
    }
    if (revisaoAposConclusao) {
      return (
        <div className="screen study study--session caderno-rev">
          <QuestaoCorrigida
            questao={questaoAtual}
            resposta={respostaAtual}
            marcas={questaoAtual ? (marcas[questaoAtual.id] ?? []) : []}
            indice={indice}
            total={total}
            classificando={false}
            processando={processando}
            erro={erro}
            rotuloMapa="Abrir mapa da revisão"
            onVoltar={() => setRevisaoAposConclusao(false)}
            onAnterior={() => setIndice((valor) => Math.max(0, valor - 1))}
            onProxima={() => setIndice((valor) => Math.min(total - 1, valor + 1))}
            onAbrirMapa={() => setMapaAberto(true)}
            onAlternarMarca={(marcacao) => void alternarMarcaConcluida(marcacao)}
          />
        </div>
      )
    }
    return (
      <div className="screen study study--session caderno-rev">
        <ConclusaoSessao
          questoes={questoes}
          respostas={respostas}
          marcas={marcas}
          tempoMs={0}
          titulo="Revisão concluída"
          contexto="Caderno de Erros"
          agrupamento="subarea"
          semRevisao
          rotuloVoltar={rotuloVoltar}
          onVoltar={onSair}
          onVerMapa={() => setMapaAberto(true)}
          onRevisar={onSair}
          onClassificarErros={onSair}
        />
      </div>
    )
  }

  if (modo === 'classificar') {
    return (
      <div className="screen study study--session caderno-rev">
        <QuestaoCorrigida
          questao={questaoAtual}
          resposta={respostaAtual}
          marcas={questaoAtual ? (marcas[questaoAtual.id] ?? []) : []}
          indice={indice}
          total={total}
          classificando
          semMapa
          processando={processando}
          erro={erro}
          onVoltar={onSair}
          onAnterior={voltarQuestao}
          onProxima={() => void classificarAtual()}
          onAbrirMapa={() => setMapaAberto(true)}
          onAlternarMarca={(marcacao) => {
            setErro(null)
            void alternarMarca(marcacao)
          }}
        />
      </div>
    )
  }

  return (
    <div className="screen study study--session caderno-rev">
      <div className="study__session-frame">
        <header className="study__question-topbar">
          <button
            type="button"
            className="study__question-back"
            aria-label={rotuloVoltar}
            onClick={onSair}
          >
            <ArrowBackIcon className="study__question-back-icon" />
          </button>

          {questaoAtual ? (
            <div className="study__position" role="group" aria-label="Navegação entre questões">
              <button
                type="button"
                className="study__position-arrow"
                aria-label="Questão anterior"
                disabled={processando}
                onClick={voltarQuestao}
              >
                <ChevronIcon className="study__position-arrow-icon study__position-arrow-icon--back" />
              </button>
              <button
                type="button"
                className="study__position-main"
                aria-label={
                  total > 1
                    ? `Abrir mapa, questão ${indice + 1} de ${total}`
                    : `Questão ${indice + 1} de ${total}`
                }
                onClick={() => {
                  if (total > 1) setMapaAberto(true)
                }}
              >
                <GridIcon className="study__position-icon" />
                <span style={{ minWidth: `${String(total).length * 2 + 4}ch` }}>
                  {indice + 1} de {total}
                </span>
              </button>
              <button
                type="button"
                className="study__position-arrow"
                aria-label="Próxima questão"
                disabled={indice >= total - 1 || processando}
                onClick={avancar}
              >
                <ChevronIcon className="study__position-arrow-icon" />
              </button>
            </div>
          ) : (
            <span className="study__position-spacer" aria-hidden="true" />
          )}

          <div className="study__question-actions">
            <button
              type="button"
              className={`study__cola-button${colaAberta ? ' study__cola-button--on' : ''}`}
              aria-label="Abrir Cola de Bolso"
              aria-pressed={colaAberta}
              title="Cola de Bolso"
              onClick={() => setColaAberta(true)}
            >
              <BookIcon filled={false} className="study__question-action-icon" />
            </button>
          </div>
        </header>

        {questaoAtual ? (
          <>
            <main
              key={questaoAtual.id}
              className={`study__question-scroll${
                direcaoQuestao ? ` study__question-scroll--${direcaoQuestao}` : ''
              }`}
              ref={scrollRef}
            >
              {erro ? (
                <p className="study__error" role="alert">
                  {erro}
                </p>
              ) : null}

              {feedbackAtual === 'concluida' ? (
                <div className="caderno-rev__faixa caderno-rev__faixa--ok" role="status">
                  <span className="caderno-rev__faixa-icon">
                    <CheckIcon className="caderno-rev__faixa-check" />
                  </span>
                  <div>
                    <p className="caderno-rev__faixa-title">Questão concluída</p>
                    <p className="caderno-rev__faixa-sub">
                      {chuteAtual
                        ? 'Movida para já revisadas · continua elegível no Estudo.'
                        : 'Movida para já revisadas · não volta no Estudo.'}
                    </p>
                  </div>
                </div>
              ) : feedbackAtual === 'reiniciada' ? (
                <div className="caderno-rev__faixa caderno-rev__faixa--erro" role="status">
                  <div>
                    <p className="caderno-rev__faixa-title caderno-rev__faixa-title--erro">
                      Ciclo reiniciado
                    </p>
                    <p className="caderno-rev__faixa-sub">
                      {`Volta para revisão em ${carenciaDe(
                        marcas[questaoAtual.id] ?? [],
                      )} dias.`}
                    </p>
                  </div>
                </div>
              ) : null}

              <article className="study__question-card prova__question-card">
                <EnunciadoFormatado texto={questaoAtual.contexto} comando />
              </article>

              <ul className="study__options">
                {questaoAtual.alternativas.map((alternativa) => {
                  const escolhida = respostaAtual?.alternativa === alternativa.letra
                  const gabarito = questaoAtual.correta === alternativa.letra
                  const errada = respondeuAtual && escolhida && !gabarito
                  const classes = [
                    'study__option',
                    !respondeuAtual && escolhida ? 'study__option--on' : '',
                    gabarito && respondeuAtual ? 'study__option--key' : '',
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
                        disabled={respondeuAtual || processando}
                        onClick={() => selecionarAlternativa(alternativa.letra)}
                      >
                        <span className="study__option-letter">{alternativa.letra}</span>
                        <span className="study__option-text">
                          <TextoInline
                            texto={alternativa.texto}
                            prefixo={`cad-${questaoAtual.id}-${alternativa.letra}`}
                          />
                        </span>
                        {respondeuAtual && gabarito ? (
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
                aria-checked={chuteAtual}
                disabled={!respostaAtual || respondeuAtual || processando}
                onClick={alternarChute}
              >
                <span className="study__guess-track" aria-hidden="true">
                  <span className="study__guess-thumb" />
                </span>
                <span className="study__guess-label">Chutei</span>
              </button>

              {errouAtual && feedbackAtual !== 'concluida' ? (
                <div className="study__error-marks">
                  <p className="study__error-marks-title" id={`caderno-erro-${questaoAtual.id}`}>
                    Motivo do erro
                  </p>
                  <div
                    className="study__error-options"
                    role="group"
                    aria-labelledby={`caderno-erro-${questaoAtual.id}`}
                  >
                    {MARCACOES.map((marcacao) => {
                      const ativa = (marcas[questaoAtual.id] ?? []).includes(marcacao)
                      return (
                        <button
                          key={marcacao}
                          type="button"
                          className={`study__error-option study__error-option-entrada${
                            ativa ? ' study__error-option--on' : ''
                          }`}
                          aria-pressed={ativa}
                          disabled={processando}
                          onClick={() => void alternarMarca(marcacao)}
                        >
                          <span>{marcacao}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : null}
            </main>

            <footer className="study__question-footer prova__footer">
              {respondeuAtual ? (
                <button
                  type="button"
                  className="study__footer-button study__footer-button--answer study__footer-button--done"
                  disabled
                >
                  <CheckIcon className="study__footer-check" />
                  Corrigida
                </button>
              ) : (
                <button
                  type="button"
                  className="study__footer-button study__footer-button--answer"
                  disabled={!selecionadaAtual || processando}
                  onClick={() => {
                    if (selecionadaAtual) void responder(selecionadaAtual)
                  }}
                >
                  Responder
                </button>
              )}
              <button
                type="button"
                className="study__footer-button study__footer-button--next"
                disabled={ctaDireitaDesabilitado}
                onClick={avancarDireita}
              >
                {ctaDireita}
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

      {colaAberta ? (
        <ColaDeBolsoSheet
          ref={colaRef}
          subareas={questaoAtual ? [questaoAtual.subarea] : []}
          subareaAtual={questaoAtual?.subarea ?? null}
          onClose={() => setColaAberta(false)}
        />
      ) : null}
    </div>
  )
}