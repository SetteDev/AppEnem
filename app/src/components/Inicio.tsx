import { useEffect, useState } from 'react'
import { repositorio, USUARIO_DESENVOLVIMENTO } from '../data'
import type { Perfil, Preferencia, Questao, RascunhoSessao, Revisao, Sessao } from '../data'
import type { RouteId } from '../nav/routes'
import { Button } from './Button'
import { Card } from './Card'
import { Flame } from './Flame'
import { CheckCircleIcon, ChevronIcon, GearIcon, SubjectIcon } from './icons'
import './Inicio.css'

type Props = {
  onNavigate: (id: RouteId) => void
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

function descreverSessao({ sessao, rascunho }: SessaoAberta) {
  const respondidas = Object.keys(rascunho?.respostas_json ?? {}).length
  const total = sessao.ordem_questoes.length
  const disciplinas = sessao.filtros_json.disciplinas?.join(', ')

  if (sessao.tipo === 'prova_inteira') {
    return {
      origem: 'Prova',
      titulo: sessao.filtros_json.ano ? `ENEM ${sessao.filtros_json.ano}` : 'Prova Inteira',
      respondidas,
      total,
      route: 'prova' as const,
    }
  }

  return {
    origem: 'Estudo',
    titulo: disciplinas || 'Estudo livre',
    respondidas,
    total,
    route: 'estudo' as const,
  }
}

export function Inicio({ onNavigate }: Props) {
  const [data, setData] = useState<InicioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [savingMode, setSavingMode] = useState(false)
  const [modeError, setModeError] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setLoadError(false)
      try {
        const [sessoesAbertas, revisoesVencidas, preferencias, perfil] = await Promise.all([
          repositorio.getSessoesAbertas(USUARIO_DESENVOLVIMENTO),
          repositorio.getRevisoesVencidas(USUARIO_DESENVOLVIMENTO),
          repositorio.getPreferencias(USUARIO_DESENVOLVIMENTO),
          repositorio.getPerfil(USUARIO_DESENVOLVIMENTO),
        ])
        const [sessoes, revisoes] = await Promise.all([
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
        ])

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
  const sessoesVisiveis = sessoes.slice(0, 2)
  const sessoesExcedentes = Math.max(0, sessoes.length - sessoesVisiveis.length)
  const revisoes = data?.revisoes ?? []
  const revisoesVencidas = data?.totalRevisoes ?? 0
  const survivalMode = data?.preferencias?.modo_sobrevivencia ?? false
  const modeDisabled = !data?.preferencias || savingMode
  const nome = data?.perfil?.nome_exibicao ?? ''
  const saudacao = saudacaoDoDia()

  return (
    <section className={`screen home${survivalMode ? ' home--survival' : ''}`} aria-label="Início">
      <header className="home__intro">
        <div className="home__top">
          <div className="home__mode" role="group" aria-label="Modo de estudo">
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
          <h2 className="home__section-title">Não foi possível abrir o Início</h2>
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
                          onClick={() => onNavigate('erros')}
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
              onClick={() => onNavigate('erros')}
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
              {sessoes.length === 0 ? (
                <Card>
                  <h3 className="home__session-empty-title">Nenhuma sessão aberta</h3>
                  <p className="home__auxiliary">
                    Inicie um estudo para responder questões no seu ritmo.
                  </p>
                  <Button
                    className="home__card-action"
                    onClick={() => onNavigate('estudo')}
                  >
                    Iniciar estudo
                  </Button>
                </Card>
              ) : (
                <>
                  {sessoesVisiveis.map((item) => {
                    const detalhes = descreverSessao(item)
                    const progresso =
                      detalhes.total > 0 ? detalhes.respondidas / detalhes.total : 0
                    return (
                      <Card key={item.sessao.id}>
                        <div className="home__session-top">
                          <span className="home__session-badge">{detalhes.origem}</span>
                          <span className="home__session-count">
                            {detalhes.respondidas} / {detalhes.total}
                          </span>
                        </div>
                        <h3 className="home__session-title">{detalhes.titulo}</h3>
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
                          onClick={() => onNavigate(detalhes.route)}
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
        </>
      )}
    </section>
  )
}
