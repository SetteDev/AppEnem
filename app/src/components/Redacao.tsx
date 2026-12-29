import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  repositorio,
  USUARIO_DESENVOLVIMENTO,
  type Correcao,
  type CorrecaoPorIA,
  type EdicaoPropostaRedacao,
  type PropostaRedacao,
  type Redacao as RedacaoDados,
} from '../data'
import type { BackHandler } from '../nav/useNavigation'
import { AnaliseCorrecao } from './AnaliseCorrecao'
import { Button } from './Button'
import { CarregandoCorrecao } from './CarregandoCorrecao'
import { ChevronIcon, InsightsIcon, DocumentPenIcon } from './icons'
import { LeituraBloqueada } from './LeituraBloqueada'
import { RadarCompetencias } from './RadarCompetencias'
import { NovaRedacao } from './NovaRedacao'
import { PropostaPrevia } from './PropostaPrevia'
import { RedacaoEditor } from './RedacaoEditor'
import { RedacaoIntro } from './RedacaoIntro'
import {
  correcaoDeReferencia,
  notaDaRedacao,
  subtituloRedacao,
  type ModoRedacao,
} from './redacaoFormat'
import { ResultadoRedacao } from './ResultadoRedacao'
import { Toast } from './Toast'
import type { EstadoAnimacaoRedacao } from './useRevelacaoProgresso'
import './Redacao.css'

type Props = {
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type OrigemPropostaOuTema =
  | { tipo: 'proposta'; proposta: PropostaRedacao }
  | { tipo: 'tema_livre'; titulo: string }

type OrigemIntro =
  | OrigemPropostaOuTema
  | { tipo: 'editor'; redacao: RedacaoDados; proposta: PropostaRedacao | null }

type Vista =
  | { tela: 'hub' }
  | { tela: 'nova_redacao'; modo: ModoRedacao }
  | { tela: 'previa_proposta'; modo: ModoRedacao; proposta: PropostaRedacao }
  | { tela: 'intro'; modo: ModoRedacao; origem: OrigemIntro }
  | { tela: 'editor'; modo: ModoRedacao; redacao: RedacaoDados; proposta: PropostaRedacao | null }
  | { tela: 'carregando'; modo: 'inicial' | 'desempate'; redacao: RedacaoDados }
  | { tela: 'resultado'; redacao: RedacaoDados }
  | {
      tela: 'leitura'
      redacao: RedacaoDados
      origem: { tela: 'resultado' } | { tela: 'carregando'; modo: 'inicial' | 'desempate' }
    }
  | { tela: 'radar' }
  | {
      tela: 'analise'
      redacao: RedacaoDados
      corretores: CorrecaoPorIA[]
      inicial: number
      origem: 'resultado' | 'carregando'
    }

type ItemHub = {
  redacao: RedacaoDados
  nota: { valor: number; alvo: number } | null
  parcial: { respondidas: number; total: number } | null
}

const TOAST_LOTE_MS = 3200
const CHAVE_INTRO_COMPLETA = 'clareira.redacao.introCompletaVista'
const CHAVE_INTRO_ESQUELETO = 'clareira.redacao.introEsqueletoVista'

function chaveIntro(modo: ModoRedacao): string {
  return modo === 'esqueleto' ? CHAVE_INTRO_ESQUELETO : CHAVE_INTRO_COMPLETA
}

function introJaVista(modo: ModoRedacao): boolean {
  try {
    return window.localStorage.getItem(chaveIntro(modo)) === 'true'
  } catch {
    return false
  }
}

function marcarIntroVista(modo: ModoRedacao): void {
  try {
    window.localStorage.setItem(chaveIntro(modo), 'true')
  } catch {
    /* localStorage pode estar indisponível na WebView; segue o fluxo normal. */
  }
}

function corretoresComErroPrincipal(porIA: CorrecaoPorIA[]): boolean {
  return porIA.some((item) => item.papel === 'principal' && Boolean(item.erro))
}

function edicaoValida(edicao: string | null): EdicaoPropostaRedacao {
  return edicao === 'regular' || edicao === 'reaplicacao' || edicao === 'apostila'
    ? edicao
    : 'regular'
}

/** Proposta do acervo ligada ao rascunho; tema livre retorna null. */
function propostaDaRedacao(
  redacao: RedacaoDados,
  propostas: PropostaRedacao[],
): PropostaRedacao | null {
  if (!redacao.proposta_id) return null
  const encontrada = propostas.find((proposta) => proposta.id === redacao.proposta_id)
  if (encontrada) return encontrada
  return {
    id: redacao.proposta_id,
    ano: redacao.proposta_ano ?? 0,
    edicao: edicaoValida(redacao.proposta_edicao),
    titulo: redacao.titulo,
    texto_proposta: null,
    imagem_webp: null,
  }
}

export function Redacao({ onSessionModeChange, onRegisterBackHandler }: Props) {
  const [vista, setVista] = useState<Vista>({ tela: 'hub' })
  const [previaFecharSignal, setPreviaFecharSignal] = useState(0)
  const [lightboxAberto, setLightboxAberto] = useState(false)
  const [lightboxFecharSignal, setLightboxFecharSignal] = useState(0)
  const [rascunhos, setRascunhos] = useState<RedacaoDados[] | null>(null)
  const [corrigidas, setCorrigidas] = useState<ItemHub[] | null>(null)
  const [propostas, setPropostas] = useState<PropostaRedacao[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [recarregar, setRecarregar] = useState(0)
  const [toast, setToast] = useState<{ id: number; mensagem: string } | null>(null)
  const recargaIdRef = useRef(0)
  const criandoRef = useRef(false)
  // Memória de animações por visita à tela principal: sobrevive a Resultado ↔
  // Análise/Leitura e só reseta quando a tela principal é aberta de novo pelo
  // hub ou pelo carregamento. Atualização imutável (sem mutar refs no render).
  const [vistosAnimacao, setVistosAnimacao] = useState<Set<string>>(() => new Set())
  const estadoAnimacao = useMemo<EstadoAnimacaoRedacao>(
    () => ({
      vistos: vistosAnimacao,
      marcarVisto: (chave) =>
        setVistosAnimacao((atual) =>
          atual.has(chave) ? atual : new Set(atual).add(chave),
        ),
    }),
    [vistosAnimacao],
  )

  function entrarResultado(redacao: RedacaoDados) {
    setVistosAnimacao(new Set())
    setVista({ tela: 'resultado', redacao })
  }

  const emFluxo = vista.tela !== 'hub'

  useEffect(() => {
    let ativo = true
    const recargaId = ++recargaIdRef.current

    async function carregar() {
      setCarregando(true)
      setErro(false)
      try {
        const [redacoes, propostasAcervo] = await Promise.all([
          repositorio.getRedacoes(USUARIO_DESENVOLVIMENTO),
          repositorio.getPropostasRedacao().catch(() => [] as PropostaRedacao[]),
        ])
        const comCorrecao = redacoes.filter(
          (r) => r.status === 'corrigida' || r.status === 'enviada',
        )
        const correcoesPorRedacao = await Promise.all(
          comCorrecao.map((r) => repositorio.getCorrecoesDaRedacao(r.id)),
        )
        if (!ativo || recargaId !== recargaIdRef.current) return
        const correcoesMap = new Map<string, Correcao[]>()
        comCorrecao.forEach((r, indice) => correcoesMap.set(r.id, correcoesPorRedacao[indice]))
        const listaRascunhos = redacoes
          .filter((r) => r.status === 'rascunho')
          .sort((a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em))
        const listaCorrigidas = comCorrecao
          .map<ItemHub>((redacao) => {
            const correcoes = correcoesMap.get(redacao.id) ?? []
            const referencia = correcaoDeReferencia(correcoes)
            return {
              redacao,
              nota: notaDaRedacao(redacao, correcoes),
              parcial:
                referencia?.status === 'parcial'
                  ? { respondidas: referencia.ias_responderam, total: referencia.ias_total }
                  : null,
            }
          })
          .sort(
            (a, b) => Date.parse(b.redacao.atualizado_em) - Date.parse(a.redacao.atualizado_em),
          )
        setRascunhos(listaRascunhos)
        setCorrigidas(listaCorrigidas)
        setPropostas(propostasAcervo)
      } catch {
        if (ativo && recargaId === recargaIdRef.current) setErro(true)
      } finally {
        if (ativo && recargaId === recargaIdRef.current) setCarregando(false)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [recarregar])

  useEffect(() => {
    onSessionModeChange?.(emFluxo)
    return () => onSessionModeChange?.(false)
  }, [emFluxo, onSessionModeChange])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    // No editor o próprio `RedacaoEditor` registra a pilha interna (menu, modal,
    // confirmação, lightbox) antes de sair para o Hub.
    if (vista.tela === 'editor') return
    if (!emFluxo) {
      onRegisterBackHandler(null)
      return
    }
    onRegisterBackHandler(() => {
      if (lightboxAberto) {
        setLightboxFecharSignal((valor) => valor + 1)
        return true
      }
      if (vista.tela === 'analise') {
        if (vista.origem === 'resultado') {
          setVista({ tela: 'resultado', redacao: vista.redacao })
        } else {
          setVista({ tela: 'carregando', modo: 'desempate', redacao: vista.redacao })
        }
        return true
      }
      if (vista.tela === 'leitura') {
        if (vista.origem.tela === 'resultado') {
          setVista({ tela: 'resultado', redacao: vista.redacao })
        } else {
          setVista({
            tela: 'carregando',
            modo: vista.origem.modo,
            redacao: vista.redacao,
          })
        }
        return true
      }
      if (vista.tela === 'resultado' || vista.tela === 'carregando' || vista.tela === 'radar') {
        setVista({ tela: 'hub' })
        setRecarregar((valor) => valor + 1)
        return true
      }
      if (vista.tela === 'intro') {
        if (vista.origem.tipo === 'editor') {
          setVista({
            tela: 'editor',
            modo: vista.modo,
            redacao: vista.origem.redacao,
            proposta: vista.origem.proposta,
          })
        } else if (vista.origem.tipo === 'proposta') {
          setVista({
            tela: 'previa_proposta',
            modo: vista.modo,
            proposta: vista.origem.proposta,
          })
        } else {
          setVista({ tela: 'nova_redacao', modo: vista.modo })
        }
        return true
      }
      if (vista.tela === 'previa_proposta') {
        setPreviaFecharSignal((valor) => valor + 1)
        return true
      }
      setVista({ tela: 'hub' })
      return true
    })
    return () => onRegisterBackHandler(null)
  }, [emFluxo, lightboxAberto, onRegisterBackHandler, vista])

  const avisarProximoLote = useCallback((mensagem: string) => {
    setToast({ id: Date.now(), mensagem })
  }, [])
  const fecharToast = useCallback(() => setToast(null), [])

  const voltarDoResultado = useCallback(() => {
    setVista({ tela: 'hub' })
    setRecarregar((valor) => valor + 1)
  }, [])

  const finalizarParcialResultado = useCallback(
    (mensagem: string) => {
      setVista({ tela: 'hub' })
      setRecarregar((valor) => valor + 1)
      avisarProximoLote(mensagem)
    },
    [avisarProximoLote],
  )

  const concluirCarregamentoInicial = useCallback(
    async (redacao: RedacaoDados) => {
      try {
        const correcoes = await repositorio.getCorrecoesDaRedacao(redacao.id)
        const final = [...correcoes]
          .filter(
            (correcao) =>
              correcao.status === 'final' &&
              !correcao.divergencia_alta &&
              correcao.competencias_divergentes.length === 0,
          )
          .sort((a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em))[0]
        if (final) {
          entrarResultado(redacao)
          setRecarregar((valor) => valor + 1)
          return
        }
        // Fallback: se houver outra correção (ex.: parcial), abre o resultado correspondente.
        if (correcoes.length > 0) {
          entrarResultado(redacao)
          setRecarregar((valor) => valor + 1)
          return
        }
        setVista({ tela: 'hub' })
        setRecarregar((valor) => valor + 1)
        avisarProximoLote('Não foi possível concluir a correção.')
      } catch {
        setVista({ tela: 'hub' })
        setRecarregar((valor) => valor + 1)
        avisarProximoLote('Não foi possível concluir a correção.')
      }
    },
    [avisarProximoLote],
  )

  async function abrirResultado(redacao: RedacaoDados) {
    setLightboxAberto(false)
    try {
      const correcoes = await repositorio.getCorrecoesDaRedacao(redacao.id)
      const correcao = correcaoDeReferencia(correcoes)
      if (!correcao) {
        avisarProximoLote('Nenhuma correção registrada para esta redação.')
        return
      }
      const porIA = await repositorio.getCorrecaoPorIA(correcao.id)
      const terceira = porIA.find((item) => item.papel === 'desempate')
      const algumPrincipalComErro = corretoresComErroPrincipal(porIA)
      // Tela 10 em desempate só continua valendo sem erro registrado nos corretores.
      const emDesempateCarregando =
        correcao.status === 'parcial' &&
        correcao.competencias_divergentes.length > 0 &&
        correcao.ias_responderam === 2 &&
        correcao.ias_total === 3 &&
        !terceira?.erro &&
        !algumPrincipalComErro

      if (emDesempateCarregando) {
        setVista({ tela: 'carregando', modo: 'desempate', redacao })
        return
      }
      // `ResultadoRedacao` deriva Tela 9, Tela 11 (desempate) ou Tela 12 (parcial/falha).
      entrarResultado(redacao)
    } catch {
      avisarProximoLote('Não foi possível abrir o resultado.')
    }
  }

  function voltarDaAnalise() {
    if (vista.tela !== 'analise') return
    if (vista.origem === 'resultado') {
      setVista({ tela: 'resultado', redacao: vista.redacao })
    } else {
      setVista({ tela: 'carregando', modo: 'desempate', redacao: vista.redacao })
    }
  }

  function abrirNova(modo: ModoRedacao) {
    setLightboxAberto(false)
    setVista({ tela: 'nova_redacao', modo })
  }

  async function abrirEditorNova(modo: ModoRedacao, origem: OrigemPropostaOuTema) {
    if (criandoRef.current) return
    criandoRef.current = true
    try {
      const tipo = modo === 'esqueleto' ? 'esqueleto_guiado' : 'completa'
      const proposta = origem.tipo === 'proposta' ? origem.proposta : null
      const titulo = origem.tipo === 'proposta' ? origem.proposta.titulo : origem.titulo
      const redacao = await repositorio.criarRedacao({
        usuario_id: USUARIO_DESENVOLVIMENTO,
        tipo,
        proposta_id: proposta?.id ?? null,
        proposta_ano: proposta?.ano ?? null,
        proposta_edicao: proposta?.edicao ?? null,
        titulo,
        texto: '',
        blocos_esqueleto:
          tipo === 'esqueleto_guiado'
            ? { tese: '', repertorio: '', argumento_1: '', argumento_2: '', proposta: '' }
            : null,
      })
      setLightboxAberto(false)
      setVista({ tela: 'editor', modo, redacao, proposta })
    } catch {
      avisarProximoLote('Não foi possível abrir o editor.')
    } finally {
      criandoRef.current = false
    }
  }

  function abrirRascunho(redacao: RedacaoDados) {
    const modo: ModoRedacao = redacao.tipo === 'esqueleto_guiado' ? 'esqueleto' : 'completa'
    setLightboxAberto(false)
    setVista({
      tela: 'editor',
      modo,
      redacao: {
        ...redacao,
        blocos_esqueleto: redacao.blocos_esqueleto ? { ...redacao.blocos_esqueleto } : null,
      },
      proposta: propostaDaRedacao(redacao, propostas),
    })
  }

  function iniciarFluxoEscrita(modo: ModoRedacao, origem: OrigemPropostaOuTema) {
    setLightboxAberto(false)
    if (!introJaVista(modo)) {
      setVista({ tela: 'intro', modo, origem })
      return
    }
    void abrirEditorNova(modo, origem)
  }

  function concluirIntro(modo: ModoRedacao) {
    marcarIntroVista(modo)
    if (vista.tela !== 'intro') return
    const origem = vista.origem
    if (origem.tipo === 'editor') {
      setVista({ tela: 'editor', modo, redacao: origem.redacao, proposta: origem.proposta })
      return
    }
    void abrirEditorNova(modo, origem)
  }

  const toastNode = toast ? (
    <Toast
      key={toast.id}
      message={toast.mensagem}
      actionLabel="Fechar"
      durationMs={TOAST_LOTE_MS}
      onAction={fecharToast}
      onDismiss={fecharToast}
    />
  ) : null

  if (vista.tela === 'editor') {
    const { redacao, proposta, modo } = vista
    return (
      <>
        <RedacaoEditor
          key={redacao.id}
          redacao={redacao}
          proposta={proposta}
          onRegisterBackHandler={onRegisterBackHandler}
          onVoltar={() => {
            setVista({ tela: 'hub' })
            setRecarregar((valor) => valor + 1)
          }}
          onAbrirGuia={(atualizada) =>
            setVista({
              tela: 'intro',
              modo,
              origem: { tipo: 'editor', redacao: atualizada, proposta },
            })
          }
          onExcluido={() => {
            setVista({ tela: 'hub' })
            setRecarregar((valor) => valor + 1)
            avisarProximoLote('Rascunho excluído.')
          }}
          onEnviado={() => {
            void (async () => {
              try {
                const atualizada = await repositorio.getRedacao(redacao.id)
                setVista({
                  tela: 'carregando',
                  modo: 'inicial',
                  redacao: atualizada ?? { ...redacao, status: 'enviada' },
                })
              } catch {
                setVista({
                  tela: 'carregando',
                  modo: 'inicial',
                  redacao: { ...redacao, status: 'enviada' },
                })
              }
            })()
          }}
          onAviso={avisarProximoLote}
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'carregando') {
    const { redacao, modo } = vista
    return (
      <>
        <CarregandoCorrecao
          key={`${redacao.id}-${modo}`}
          redacao={redacao}
          modo={modo}
          onVoltar={voltarDoResultado}
          onConcluirInicial={() => void concluirCarregamentoInicial(redacao)}
          onVerAnalise={(corretores, indice) =>
            setVista({
              tela: 'analise',
              redacao,
              corretores,
              inicial: indice,
              origem: 'carregando',
            })
          }
          onVerTexto={() =>
            setVista({
              tela: 'leitura',
              redacao,
              origem: { tela: 'carregando', modo },
            })
          }
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'resultado') {
    const { redacao } = vista
    return (
      <>
        <ResultadoRedacao
          redacao={redacao}
          estadoAnimacao={estadoAnimacao}
          onVoltar={voltarDoResultado}
          onVerAnalise={(_correcao, corretores, indice) =>
            setVista({
              tela: 'analise',
              redacao,
              corretores,
              inicial: indice,
              origem: 'resultado',
            })
          }
          onAviso={avisarProximoLote}
          onVerTexto={() =>
            setVista({ tela: 'leitura', redacao, origem: { tela: 'resultado' } })
          }
          onFinalizarParcial={finalizarParcialResultado}
          onDadosAlterados={() => setRecarregar((valor) => valor + 1)}
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'analise') {
    return (
      <>
        <AnaliseCorrecao
          redacao={vista.redacao}
          corretores={vista.corretores}
          inicial={vista.inicial}
          estadoAnimacao={estadoAnimacao}
          onVoltar={voltarDaAnalise}
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'leitura') {
    return (
      <LeituraBloqueada
        key={`${vista.redacao.id}-leitura`}
        redacao={vista.redacao}
        onVoltar={() => {
          if (vista.origem.tela === 'resultado') {
            setVista({ tela: 'resultado', redacao: vista.redacao })
          } else {
            setVista({
              tela: 'carregando',
              modo: vista.origem.modo,
              redacao: vista.redacao,
            })
          }
        }}
      />
    )
  }

  if (vista.tela === 'radar') {
    return (
      <RadarCompetencias
        onVoltar={() => {
          setVista({ tela: 'hub' })
          setRecarregar((valor) => valor + 1)
        }}
      />
    )
  }

  if (vista.tela === 'intro') {
    const voltarDaIntro = () => {
      if (vista.origem.tipo === 'editor') {
        setVista({
          tela: 'editor',
          modo: vista.modo,
          redacao: vista.origem.redacao,
          proposta: vista.origem.proposta,
        })
      } else if (vista.origem.tipo === 'proposta') {
        setVista({
          tela: 'previa_proposta',
          modo: vista.modo,
          proposta: vista.origem.proposta,
        })
      } else {
        setVista({ tela: 'nova_redacao', modo: vista.modo })
      }
    }

    return (
      <>
        <RedacaoIntro
          modo={vista.modo}
          onBack={voltarDaIntro}
          onContinue={() => concluirIntro(vista.modo)}
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'previa_proposta') {
    return (
      <>
        <PropostaPrevia
          proposta={vista.proposta}
          modo={vista.modo}
          fecharSignal={previaFecharSignal}
          lightboxAberto={lightboxAberto}
          lightboxCloseSignal={lightboxFecharSignal}
          onAbrirLightbox={() => setLightboxAberto(true)}
          onFecharLightbox={() => setLightboxAberto(false)}
          onVoltar={() => {
            setLightboxAberto(false)
            setVista({ tela: 'nova_redacao', modo: vista.modo })
          }}
          onComecar={() =>
            iniciarFluxoEscrita(vista.modo, { tipo: 'proposta', proposta: vista.proposta })
          }
        />
        {toastNode}
      </>
    )
  }

  if (vista.tela === 'nova_redacao') {
    return (
      <>
        <NovaRedacao
          modo={vista.modo}
          onVoltar={() => setVista({ tela: 'hub' })}
          onEscolherProposta={(modo, proposta) => {
            setLightboxAberto(false)
            setPreviaFecharSignal(0)
            setVista({ tela: 'previa_proposta', modo, proposta })
          }}
          onComecarTemaLivre={(modo, titulo) =>
            iniciarFluxoEscrita(modo, { tipo: 'tema_livre', titulo })
          }
        />
        {toastNode}
      </>
    )
  }

  const temAlgo = (rascunhos?.length ?? 0) > 0 || (corrigidas?.length ?? 0) > 0

  return (
    <section className="screen redacao redacao--hub" aria-label="Redação">
      <div className="redacao__actions">
        <Button className="redacao__action" onClick={() => abrirNova('completa')}>
          Nova redação
        </Button>
        <Button
          variant="secondary"
          className="redacao__action redacao__action--ghost"
          onClick={() => abrirNova('esqueleto')}
        >
          Novo esqueleto
        </Button>
      </div>

      {erro ? (
        <div className="redacao__state" role="alert">
          <p className="redacao__state-title">Não foi possível carregar suas redações</p>
          <p className="redacao__state-text">Os dados locais não foram carregados.</p>
          <Button onClick={() => setRecarregar((valor) => valor + 1)}>Tentar novamente</Button>
        </div>
      ) : carregando || rascunhos === null || corrigidas === null ? (
        <div className="redacao__loading" aria-busy="true" aria-label="Carregando redações">
          <span className="redacao__skeleton redacao__skeleton--label" />
          <span className="redacao__skeleton redacao__skeleton--card" />
        </div>
      ) : !temAlgo ? (
        <div className="redacao__empty">
          <span className="redacao__empty-circle" aria-hidden="true">
            <DocumentPenIcon className="redacao__empty-icon" />
          </span>
          <p className="redacao__empty-title">Nenhuma redação por aqui</p>
          <p className="redacao__empty-text">
            Comece uma redação completa ou monte um esqueleto para treinar argumentos.
          </p>
        </div>
      ) : (
        <>
          {rascunhos.length > 0 ? (
            <section className="redacao__section" aria-labelledby="redacao-rascunhos">
              <h2 className="redacao__section-label" id="redacao-rascunhos">
                Rascunhos
              </h2>
              <ul className="redacao__group redacao__group--rascunhos">
                {rascunhos.map((redacao) => (
                  <li key={redacao.id} className="redacao__row">
                    <button
                      type="button"
                      className="redacao__row-btn"
                      onClick={() => abrirRascunho(redacao)}
                    >
                      <span className="redacao__row-info">
                        <span className="redacao__row-title">{redacao.titulo}</span>
                        <span className="redacao__row-meta">{subtituloRedacao(redacao)}</span>
                      </span>
                      <ChevronIcon className="redacao__chevron" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {corrigidas.length > 0 ? (
            <button
              type="button"
              className="redacao__radar"
              onClick={() => setVista({ tela: 'radar' })}
            >
              <InsightsIcon className="redacao__radar-icon" />
              <span className="redacao__radar-info">
                <span className="redacao__radar-title">Radar de competências</span>
                <span className="redacao__radar-sub">Médias de C1 a C5</span>
              </span>
              <ChevronIcon className="redacao__chevron" />
            </button>
          ) : null}

          {corrigidas.length > 0 ? (
            <section className="redacao__section" aria-labelledby="redacao-corrigidas">
              <h2 className="redacao__section-label" id="redacao-corrigidas">
                Corrigidas
              </h2>
              <ul className="redacao__group redacao__group--corrigidas">
                {corrigidas.map(({ redacao, nota, parcial }) => (
                  <li key={redacao.id} className="redacao__row">
                    <button
                      type="button"
                      className="redacao__row-btn"
                      onClick={() => void abrirResultado(redacao)}
                    >
                      <span className="redacao__row-info">
                        <span className="redacao__row-title">{redacao.titulo}</span>
                        <span className="redacao__row-meta">{subtituloRedacao(redacao)}</span>
                      </span>
                      <span className="redacao__score">
                        {nota ? (
                          <>
                            <strong>{nota.valor}</strong>
                            <span className="redacao__score-total">/{nota.alvo}</span>
                          </>
                        ) : parcial ? (
                          <span className="redacao__score-parcial">
                            Parcial · {parcial.respondidas}/{parcial.total}
                          </span>
                        ) : (
                          <strong className="redacao__score-pending">—</strong>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}

      {toast ? (
        <Toast
          key={toast.id}
          message={toast.mensagem}
          actionLabel="Fechar"
          durationMs={TOAST_LOTE_MS}
          onAction={fecharToast}
          onDismiss={fecharToast}
        />
      ) : null}
    </section>
  )
}
