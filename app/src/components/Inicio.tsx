import { useEffect, useMemo, useState } from 'react'
import { repositorio, USUARIO_DESENVOLVIMENTO } from '../data'
import type {
  Perfil,
  Preferencia,
  Questao,
  RascunhoSessao,
  Revisao,
  Sessao,
  Tentativa,
} from '../data'
import type { NavigationTarget, RouteId } from '../nav/routes'
import type { BackHandler } from '../nav/useNavigation'
import { AnelProgresso } from './AnelProgresso'
import { Contador } from './Contador'
import { Button } from './Button'
import { Card } from './Card'
import { Flame } from './Flame'
import { CheckCircleIcon, ChevronIcon, GearIcon, SubjectIcon } from './icons'
import { MeuProgresso } from './MeuProgresso'
import { RadarCompetencias } from './RadarCompetencias'
import { zerarScrollProgresso } from './progressoScroll'
import {
  calcularDesempenhoPorArea,
  calcularDestaques,
  calcularDistribuicaoErros,
  calcularEvolucaoSemanal,
  calcularResumoProgresso,
} from './inicioProgresso'
import { anoDaSessao, diaDaSessao, formatarTituloProva } from './provaInteiraFormat'
import './Inicio.css'

type Props = {
  onNavigate: (id: RouteId, target?: NavigationTarget) => void
  telaInicial?: 'progresso' | null
  onAlvoConsumido?: () => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

type SessaoAberta = {
  sessao: Sessao
  rascunho: RascunhoSessao | null
}

type RevisaoDetalhada = {
  revisao: Revisao
  questao: Questao | null
}

type InicioData = {
  sessoes: SessaoAberta[]
  revisoes: RevisaoDetalhada[]
  totalRevisoes: number
  preferencias: Preferencia | null
  perfil: Perfil | null
  acervo: Questao[]
  tentativas: Tentativa[]
  todasRevisoes: Revisao[]
  sessoesConcluidas: number
  provasConcluidas: number
  redacoesCorrigidas: number
  esqueletosCorrigidos: number
}

function saudacaoDoDia(data = new Date()) {
  const hora = data.getHours()
  if (hora >= 5 && hora < 12) return 'Bom dia'
  if (hora >= 12 && hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

function descreverAtraso(iso: string) {
  const dias = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000))
  if (dias === 0) return 'vence hoje'
  if (dias === 1) return '1 dia atrasada'
  return `${dias} dias atrasada`
}

function descreverSessaoEstudo({ sessao, rascunho }: SessaoAberta) {
  const respondidas = Object.keys(rascunho?.respostas_json ?? {}).length
  const total = sessao.ordem_questoes.length
  const disciplinas = sessao.filtros_json.disciplinas?.join(', ')
  return {
    titulo: disciplinas || 'Estudo livre',
    respondidas,
    total,
  }
}

function descreverProva(
  sessao: Sessao,
  rascunho: RascunhoSessao | null,
  acervoPorId: ReadonlyMap<string, Questao>,
) {
  const ano = anoDaSessao(sessao, acervoPorId)
  const dia = diaDaSessao(sessao, acervoPorId, ano)
  const validas = sessao.ordem_questoes.filter((id) => {
    const questao = acervoPorId.get(id)
    return questao !== undefined && questao.status !== 'anulada'
  })
  const respondidas = Object.entries(rascunho?.respostas_json ?? {}).filter(([id]) => {
    const questao = acervoPorId.get(id)
    return questao !== undefined && questao.status !== 'anulada'
  }).length
  return {
    titulo: formatarTituloProva(ano, dia),
    respondidas,
    total: validas.length,
  }
}

export function Inicio({
  onNavigate,
  telaInicial,
  onAlvoConsumido,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const [data, setData] = useState<InicioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [savingMode, setSavingMode] = useState(false)
  const [modeError, setModeError] = useState(false)
  const [tela, setTela] = useState<'inicio' | 'progresso' | 'radar'>(
    telaInicial ?? 'inicio',
  )

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setLoadError(false)
      try {
        const [
          sessoesAbertas,
          revisoesVencidas,
          preferencias,
          perfil,
          acervo,
          sessoesConcluidas,
          tentativas,
          redacoes,
          todasRevisoes,
        ] = await Promise.all([
          repositorio.getSessoesAbertas(USUARIO_DESENVOLVIMENTO),
          repositorio.getRevisoesVencidas(USUARIO_DESENVOLVIMENTO),
          repositorio.getPreferencias(USUARIO_DESENVOLVIMENTO),
          repositorio.getPerfil(USUARIO_DESENVOLVIMENTO),
          repositorio.getQuestoes(),
          repositorio.getSessoesConcluidas(USUARIO_DESENVOLVIMENTO, true),
          repositorio.getTentativas(USUARIO_DESENVOLVIMENTO),
          repositorio.getRedacoes(USUARIO_DESENVOLVIMENTO),
          repositorio.getRevisoes(USUARIO_DESENVOLVIMENTO),
        ])
        const [sessoes, revisoes, correcoesPorRedacao] = await Promise.all([
          Promise.all(
            sessoesAbertas.map(async (sessao) => ({
              sessao,
              rascunho: await repositorio.getRascunhoSessao(sessao.id),
            })),
          ),
          Promise.all(
            revisoesVencidas.slice(0, 2).map(async (revisao) => ({
              revisao,
              questao: await repositorio.getQuestao(revisao.questao_id),
            })),
          ),
          Promise.all(
            redacoes
              .filter((redacao) => redacao.status !== 'rascunho')
              .map((redacao) => repositorio.getCorrecoesDaRedacao(redacao.id)),
          ),
        ])
        const redacoesComCorrecao = redacoes.filter(
          (redacao) => redacao.status !== 'rascunho',
        )
        let redacoesCorrigidas = 0
        let esqueletosCorrigidos = 0
        redacoesComCorrecao.forEach((redacao, indice) => {
          const temFinal = correcoesPorRedacao[indice]?.some(
            (correcao) => correcao.status === 'final',
          )
          if (!temFinal) return
          if (redacao.tipo === 'esqueleto_guiado') esqueletosCorrigidos += 1
          else redacoesCorrigidas += 1
        })

        if (active) {
          const sessoesOrdenadas = [...sessoes].sort(
            (a, b) =>
              Date.parse(b.sessao.atualizado_em) - Date.parse(a.sessao.atualizado_em),
          )
          setData({
            sessoes: sessoesOrdenadas,
            revisoes,
            totalRevisoes: revisoesVencidas.length,
            preferencias,
            perfil,
            acervo,
            tentativas,
            todasRevisoes,
            sessoesConcluidas: sessoesConcluidas.filter(
              (sessao) => sessao.tipo === 'estudo',
            ).length,
            provasConcluidas: sessoesConcluidas.filter(
              (sessao) => sessao.tipo === 'prova_inteira',
            ).length,
            redacoesCorrigidas,
            esqueletosCorrigidos,
          })
        }
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [reloadKey])

  useEffect(() => {
    if (telaInicial === 'progresso') onAlvoConsumido?.()
  }, [telaInicial, onAlvoConsumido])

  useEffect(() => {
    onSessionModeChange?.(tela !== 'inicio')
    return () => onSessionModeChange?.(false)
  }, [tela, onSessionModeChange])

  useEffect(() => {
    if (!onRegisterBackHandler) return
    if (tela === 'inicio') {
      onRegisterBackHandler(null)
      return
    }
    onRegisterBackHandler(() => {
      if (tela === 'radar') {
        setTela('progresso')
        return true
      }
      if (tela === 'progresso') {
        zerarScrollProgresso()
        setTela('inicio')
        return true
      }
      return false
    })
    return () => onRegisterBackHandler(null)
  }, [tela, onRegisterBackHandler])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tela])

  async function changeMode(modoSobrevivencia: boolean) {
    if (!data?.preferencias || savingMode) return

    setSavingMode(true)
    setModeError(false)
    try {
      const preferencias = await repositorio.salvarPreferencias({
        usuario_id: data.preferencias.usuario_id,
        idioma_padrao: data.preferencias.idioma_padrao,
        lembrete_hora: data.preferencias.lembrete_hora,
        modo_sobrevivencia: modoSobrevivencia,
      })
      setData((current) => (current ? { ...current, preferencias } : current))
    } catch {
      setModeError(true)
    } finally {
      setSavingMode(false)
    }
  }

  const sessoes = data?.sessoes ?? []
  const acervo = data?.acervo
  const acervoPorId = useMemo(
    () => new Map((acervo ?? []).map((questao) => [questao.id, questao])),
    [acervo],
  )
  const sessoesEstudo = sessoes.filter((item) => item.sessao.tipo === 'estudo')
  const sessoesVisiveis = sessoesEstudo.slice(0, 2)
  const sessoesExcedentes = Math.max(0, sessoesEstudo.length - sessoesVisiveis.length)
  const provaAberta = sessoes.find((item) => item.sessao.tipo === 'prova_inteira') ?? null
  const provaResumo = provaAberta
    ? descreverProva(provaAberta.sessao, provaAberta.rascunho, acervoPorId)
    : null
  const tentativas = data?.tentativas
  const resumoProgresso = useMemo(
    () =>
      calcularResumoProgresso(tentativas ?? [], {
        sessoesConcluidas: data?.sessoesConcluidas ?? 0,
        provasConcluidas: data?.provasConcluidas ?? 0,
        redacoesCorrigidas: data?.redacoesCorrigidas ?? 0,
        esqueletosCorrigidos: data?.esqueletosCorrigidos ?? 0,
      }),
    [
      tentativas,
      data?.sessoesConcluidas,
      data?.provasConcluidas,
      data?.redacoesCorrigidas,
      data?.esqueletosCorrigidos,
    ],
  )
  const desempenhoAreas = useMemo(
    () => calcularDesempenhoPorArea(tentativas ?? [], acervoPorId),
    [tentativas, acervoPorId],
  )
  const destaquesProgresso = useMemo(
    () => calcularDestaques(tentativas ?? [], acervoPorId),
    [tentativas, acervoPorId],
  )
  const evolucaoSemanas = useMemo(
    () => calcularEvolucaoSemanal(tentativas ?? []),
    [tentativas],
  )
  const distribuicaoErros = useMemo(
    () => calcularDistribuicaoErros(data?.todasRevisoes ?? []),
    [data?.todasRevisoes],
  )
  const revisoes = data?.revisoes ?? []
  const revisoesVencidas = data?.totalRevisoes ?? 0
  const survivalMode = data?.preferencias?.modo_sobrevivencia ?? false
  const modeDisabled = !data?.preferencias || savingMode
  const nome = data?.perfil?.nome_exibicao ?? ''
  const saudacao = saudacaoDoDia()

  if (tela === 'radar') {
    return <RadarCompetencias onVoltar={() => setTela('progresso')} />
  }

  if (tela === 'progresso' && data) {
    return (
      <MeuProgresso
        resumo={resumoProgresso}
        desempenho={desempenhoAreas}
        destaques={destaquesProgresso}
        evolucao={evolucaoSemanas}
        distribuicaoErros={distribuicaoErros}
        onEstudarFocos={(disciplinas) =>
          onNavigate('estudo', {
            tipo: 'estudo_nova_sessao',
            subareas: disciplinas,
            origem: 'inicio_progresso',
          })
        }
        onAbrirCaderno={() =>
          onNavigate('erros', {
            tipo: 'erros_caderno',
            origem: 'inicio_progresso',
          })
        }
        onAbrirRadar={() => setTela('radar')}
        onVoltar={() => {
          zerarScrollProgresso()
          setTela('inicio')
        }}
      />
    )
  }

  return (
    <section className={`screen home${survivalMode ? ' home--survival' : ''}`} aria-label="Início">
      <header className="home__intro">
        <div className="home__top">
          <div className="home__mode" role="group" aria-label="Modo de estudo">
            <span
              className={`home__mode-pill${survivalMode ? ' home__mode-pill--survival' : ''}`}
              aria-hidden="true"
            />
            <button
              type="button"
              className="home__mode-option"
              aria-pressed={!survivalMode}
              disabled={modeDisabled}
              onClick={() => void changeMode(false)}
            >
              <span className="home__mode-label">Normal</span>
            </button>
            <button
              type="button"
              className="home__mode-option home__mode-option--survival"
              aria-pressed={survivalMode}
              disabled={modeDisabled}
              onClick={() => void changeMode(true)}
            >
              {survivalMode ? <Flame /> : null}
              <span className="home__mode-label">Sobrevivência</span>
            </button>
          </div>
          <Button
            variant="secondary"
            className="home__settings"
            aria-label="Configurações"
            onClick={() => onNavigate('configuracoes')}
          >
            <GearIcon filled={false} />
          </Button>
        </div>

        <div className="home__greeting-block">
          <p className="home__greeting">
            <span className="home__greeting-salutation">
              {saudacao}
              {nome ? `, ` : ''}
            </span>
            {nome ? <span className="home__greeting-name">{nome}</span> : null}
          </p>
        </div>
      </header>

      {survivalMode ? (
        <p className="home__survival-hint">Modo Sobrevivência · 5 questões por dia</p>
      ) : null}

      {modeError ? (
        <p className="home__mode-error" role="alert">
          Não foi possível salvar o modo. Tente novamente.
        </p>
      ) : null}

      {loading ? (
        <div className="home__skeletons" aria-busy="true" aria-label="Carregando Início">
          <div className="home__skeleton home__skeleton--large" />
          <div className="home__skeleton" />
          <div className="home__skeleton home__skeleton--small" />
        </div>
      ) : loadError ? (
        <Card className="home__error" role="alert">
          <h2 className="home__error-title">Não foi possível abrir o Início</h2>
          <p className="home__body">Os dados locais não foram carregados.</p>
          <Button onClick={() => setReloadKey((value) => value + 1)}>Tentar novamente</Button>
        </Card>
      ) : (
        <>
          <Card organic aria-labelledby="home-reviews-title">
            <div className="home__reviews">
              <div className="home__reviews-heading">
                {revisoesVencidas === 0 ? (
                  <CheckCircleIcon className="home__review-check" />
                ) : null}
                <h2 className="home__review-title" id="home-reviews-title">
                  {revisoesVencidas === 0 ? 'Tudo em dia' : 'Revisões vencidas'}
                </h2>
              </div>
              {revisoesVencidas > 0 ? (
                <span className="home__review-count">{revisoesVencidas}</span>
              ) : null}
            </div>

            {revisoesVencidas === 0 ? (
              <p className="home__auxiliary">Nenhuma revisão pendente agora.</p>
            ) : (
              <>
                <ul className="home__review-list">
                  {revisoes.map(({ revisao, questao }) => {
                    const disciplina = questao?.disciplina ?? 'Questão'
                    const atraso = descreverAtraso(revisao.proxima_revisao_em)
                    return (
                      <li key={revisao.questao_id}>
                        <button
                          type="button"
                          className="home__review-item"
                          aria-label={`Revisar ${disciplina}, ${atraso}`}
                          onClick={() =>
                            onNavigate('erros', {
                              tipo: 'erros_revisar_questao',
                              questaoId: revisao.questao_id,
                              origem: 'inicio',
                            })
                          }
                        >
                          <span className="home__review-discipline">
                            {questao ? (
                              <SubjectIcon
                                disciplina={disciplina}
                                className="home__review-icon"
                              />
                            ) : null}
                            {disciplina}
                          </span>
                          <span className="home__review-meta">
                            <span className="home__review-age">{atraso}</span>
                            <ChevronIcon className="home__review-chevron" />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {revisoesVencidas > revisoes.length ? (
                  <p className="home__review-more">
                    +{revisoesVencidas - revisoes.length} revisões na fila
                  </p>
                ) : null}
              </>
            )}

            <Button
              variant="secondary"
              className={`home__card-action${revisoesVencidas === 0 ? ' home__card-action--quiet' : ''}`}
              onClick={() =>
                onNavigate(
                  'erros',
                  revisoesVencidas > 0
                    ? { tipo: 'erros_revisar_vencidas', origem: 'inicio' }
                    : undefined,
                )
              }
            >
              {revisoesVencidas > 0 ? (
                'Revisar agora'
              ) : (
                <>
                  <span>Abrir Caderno de Erros</span>
                  <ChevronIcon className="home__card-action-chevron" />
                </>
              )}
            </Button>
          </Card>

          <section className="home__sessions" aria-labelledby="home-sessions-title">
            <h2 className="home__sessions-title" id="home-sessions-title">
              Sessões em andamento
            </h2>

            <div className="home__session-list">
              {sessoesEstudo.length === 0 ? (
                <Card>
                  <h3 className="home__session-empty-title">Nenhuma sessão aberta</h3>
                  <p className="home__auxiliary">
                    Inicie um estudo para responder questões no seu ritmo.
                  </p>
                  <Button
                    className="home__card-action"
                    onClick={() =>
                      onNavigate('estudo', {
                        tipo: 'estudo_nova_sessao',
                        origem: 'inicio',
                      })
                    }
                  >
                    Iniciar estudo
                  </Button>
                </Card>
              ) : (
                <>
                  {sessoesVisiveis.map((item) => {
                    const detalhes = descreverSessaoEstudo(item)
                    const progresso =
                      detalhes.total > 0 ? detalhes.respondidas / detalhes.total : 0
                    return (
                      <Card key={item.sessao.id}>
                        <div className="home__session-head">
                          <h3 className="home__session-title">{detalhes.titulo}</h3>
                          <span className="home__session-count">
                            <Contador valor={detalhes.respondidas} duracao="curta" /> /{' '}
                            {detalhes.total}
                          </span>
                        </div>
                        <div
                          className="home__session-progress"
                          role="progressbar"
                          aria-label={`Progresso em ${detalhes.titulo}`}
                          aria-valuemin={0}
                          aria-valuemax={detalhes.total}
                          aria-valuenow={detalhes.respondidas}
                        >
                          <span
                            className="home__session-progress-fill"
                            style={{ transform: `scaleX(${progresso})` }}
                          />
                        </div>
                        <Button
                          className="home__card-action"
                          onClick={() =>
                            onNavigate('estudo', {
                              tipo: 'estudo_sessao',
                              sessaoId: item.sessao.id,
                            })
                          }
                        >
                          Retomar sessão
                        </Button>
                      </Card>
                    )
                  })}
                  {sessoesExcedentes > 0 ? (
                    <p className="home__session-more">
                      +{sessoesExcedentes}{' '}
                      {sessoesExcedentes === 1 ? 'sessão aberta' : 'sessões abertas'}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </section>

          {provaAberta && provaResumo ? (
            <section className="home__sessions" aria-labelledby="home-provas-title">
              <h2 className="home__sessions-title" id="home-provas-title">
                Provas em andamento
              </h2>
              <div className="home__session-list">
                <Card>
                  <div className="home__session-head">
                    <h3 className="home__session-title">{provaResumo.titulo}</h3>
                    <span className="home__session-count">
                      <Contador valor={provaResumo.respondidas} duracao="curta" /> /{' '}
                      {provaResumo.total}
                    </span>
                  </div>
                  <div
                    className="home__session-progress"
                    role="progressbar"
                    aria-label={`Progresso em ${provaResumo.titulo}`}
                    aria-valuemin={0}
                    aria-valuemax={provaResumo.total}
                    aria-valuenow={provaResumo.respondidas}
                  >
                    <span
                      className="home__session-progress-fill"
                      style={{
                        transform: `scaleX(${
                          provaResumo.total > 0
                            ? provaResumo.respondidas / provaResumo.total
                            : 0
                        })`,
                      }}
                    />
                  </div>
                  <Button
                    className="home__card-action"
                    onClick={() =>
                      onNavigate('prova', {
                        tipo: 'prova_sessao',
                        sessaoId: provaAberta.sessao.id,
                      })
                    }
                  >
                    Retomar prova
                  </Button>
                </Card>
              </div>
            </section>
          ) : null}

          <section className="home__sessions" aria-labelledby="home-progresso-title">
            <h2 className="home__sessions-title" id="home-progresso-title">
              Seu progresso
            </h2>
            <Card className="home__progress-card">
              {resumoProgresso.respondidas === 0 ? (
                <p className="home__auxiliary home__progress-empty">
                  Responda questões para começar a ver seu progresso aqui.
                </p>
              ) : (
                <div className="home__progress-summary">
                  <AnelProgresso
                    valor={resumoProgresso.aproveitamento}
                    ariaLabel={`Aproveitamento: ${resumoProgresso.aproveitamento ?? 0}%`}
                    legenda="aproveitamento"
                    className="home__progress-anel"
                  />
                  <div className="home__progress-side">
                    <dl className="home__progress-stats">
                      <div className="home__progress-stat">
                        <dt>Questões respondidas</dt>
                        <dd>
                          <Contador valor={resumoProgresso.respondidas} duracao="curta" />
                        </dd>
                      </div>
                      <div className="home__progress-stat">
                        <dt>Sessões concluídas</dt>
                        <dd>
                          <Contador
                            valor={resumoProgresso.sessoesConcluidas}
                            duracao="curta"
                          />
                        </dd>
                      </div>
                    </dl>
                    <Button
                      variant="secondary"
                      className="home__card-action home__progress-button"
                      onClick={() => setTela('progresso')}
                    >
                      Ver meu progresso
                    </Button>
                  </div>
                </div>
              )}
              {resumoProgresso.respondidas === 0 ? (
                <Button
                  variant="secondary"
                  className="home__card-action home__progress-button"
                  onClick={() => setTela('progresso')}
                >
                  Ver meu progresso
                </Button>
              ) : null}
            </Card>
          </section>
        </>
      )}
    </section>
  )
}
