import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnelProgresso } from './AnelProgresso'
import { BarraProgresso } from './BarraProgresso'
import { Button } from './Button'
import { Contador } from './Contador'
import { Card } from './Card'
import { EvolucaoSemanal } from './EvolucaoSemanal'
import { ArrowBackIcon } from './icons'
import { lerScrollProgresso, salvarScrollProgresso } from './progressoScroll'
import { prefersReducedMotion } from './sheetDrag'
import type {
  DesempenhoArea,
  DestaquesProgresso,
  DistribuicaoErros,
  EvolucaoSemana,
  ResumoProgresso,
} from './inicioProgresso'
import './MeuProgresso.css'

type Props = {
  resumo: ResumoProgresso
  desempenho: DesempenhoArea[]
  destaques: DestaquesProgresso
  evolucao: EvolucaoSemana[]
  distribuicaoErros: DistribuicaoErros
  onEstudarFocos: (disciplinas: string[]) => void
  onAbrirCaderno: () => void
  onAbrirRadar: () => void
  onVoltar: () => void
}

function textoQuestoes(total: number): string {
  return `${total} ${total === 1 ? 'questão' : 'questões'}`
}

function labelArea(nome: string): string {
  return nome === 'Ciências da Natureza' ? 'Natureza' : nome
}

function metaArea(area: DesempenhoArea): string {
  return area.respondidas === 0
    ? 'Sem questões ainda'
    : textoQuestoes(area.respondidas)
}

function textoQuestoesRespondidas(total: number): string {
  if (total === 0) return 'Sem questões ainda'
  return `${textoQuestoes(total)} ${total === 1 ? 'respondida' : 'respondidas'}`
}

export function MeuProgresso({
  resumo,
  desempenho,
  destaques,
  evolucao,
  distribuicaoErros,
  onEstudarFocos,
  onAbrirCaderno,
  onAbrirRadar,
  onVoltar,
}: Props) {
  const semDados = resumo.respondidas === 0
  const [areaSelecionada, setAreaSelecionada] = useState<string | null>(null)
  const [areaFechando, setAreaFechando] = useState<string | null>(null)
  const [replays, setReplays] = useState<Record<string, number>>({})
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const origemCardElRef = useRef<Element | null>(null)
  const superficieRef = useRef<HTMLDivElement | null>(null)
  const conteudoRef = useRef<HTMLDivElement | null>(null)
  const timerVoltarRef = useRef<number | null>(null)
  const voltandoRef = useRef(false)
  const areaDetalheNome = areaSelecionada
  const areaDetalhe =
    desempenho.find((area) => area.nome === areaSelecionada) ?? null

  useEffect(
    () => () => {
      if (timerVoltarRef.current !== null) window.clearTimeout(timerVoltarRef.current)
    },
    [],
  )

  // Container transform (FLIP): superfície parte do card clicado; conteúdo não escala.
  useLayoutEffect(() => {
    if (!areaDetalheNome || prefersReducedMotion()) return
    const superficie = superficieRef.current
    const conteudo = conteudoRef.current
    const origem = origemCardElRef.current
    if (!superficie || !conteudo || !origem) return

    voltandoRef.current = false
    const first = origem.getBoundingClientRect()
    const last = superficie.getBoundingClientRect()
    const dx = first.left - last.left
    const dy = first.top - last.top
    const sx = first.width / Math.max(last.width, 1)
    const sy = first.height / Math.max(last.height, 1)

    superficie.style.transition = 'none'
    superficie.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
    superficie.style.backgroundColor = 'var(--color-surface)'
    conteudo.style.transition = 'none'
    conteudo.style.opacity = '0'
    conteudo.style.transform = 'translateY(6px)'
    void superficie.offsetHeight

    const id = requestAnimationFrame(() => {
      superficie.style.transition =
        'transform var(--motion-long) var(--ease-in-out), background-color var(--motion-long) var(--ease-in-out)'
      superficie.style.transform = 'translate(0px, 0px) scale(1, 1)'
      superficie.style.backgroundColor = ''
      conteudo.style.transition =
        'opacity var(--motion-long) var(--ease-in-out), transform var(--motion-long) var(--ease-in-out)'
      conteudo.style.opacity = '1'
      conteudo.style.transform = 'translateY(0)'
    })
    return () => cancelAnimationFrame(id)
  }, [areaDetalheNome])

  function voltarDaArea() {
    if (voltandoRef.current) return
    const superficie = superficieRef.current
    const conteudo = conteudoRef.current
    const origem = origemCardElRef.current
    if (prefersReducedMotion() || !superficie || !conteudo || !origem) {
      setAreaSelecionada(null)
      return
    }
    voltandoRef.current = true
    const nome = areaDetalheNome
    // O card de origem fica vazio durante o encolhimento e reanima o anel ao voltar.
    if (nome) setAreaFechando(nome)
    const atual = superficie.getBoundingClientRect()
    const destino = origem.getBoundingClientRect()
    const dx = destino.left - atual.left
    const dy = destino.top - atual.top
    const sx = destino.width / Math.max(atual.width, 1)
    const sy = destino.height / Math.max(atual.height, 1)

    superficie.style.transition =
      'transform var(--motion-medium) var(--ease-in-out), background-color var(--motion-medium) var(--ease-in-out)'
    superficie.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
    superficie.style.backgroundColor = 'var(--color-surface)'
    conteudo.style.transition = 'opacity var(--motion-fast) var(--ease-out)'
    conteudo.style.opacity = '0'
    timerVoltarRef.current = window.setTimeout(() => {
      voltandoRef.current = false
      setAreaFechando(null)
      setAreaSelecionada(null)
      if (nome) {
        setReplays((atual) => ({ ...atual, [nome]: (atual[nome] ?? 0) + 1 }))
      }
    }, 220)
  }

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = lerScrollProgresso()
  }, [])

  return (
    <section className="meu-progresso" aria-label="Meu progresso">
      <header className="progresso__header">
        <button
          type="button"
          className="progresso__back"
          aria-label="Voltar para o Início"
          onClick={onVoltar}
        >
          <ArrowBackIcon className="progresso__back-icon" />
        </button>
        <p className="progresso__titulo">Meu progresso</p>
      </header>

      <div
        className="progresso__scroll"
        ref={scrollRef}
        onScroll={(event) => {
          salvarScrollProgresso(event.currentTarget.scrollTop)
        }}
      >
        <section
          className="progresso__section"
          aria-labelledby="progresso-resumo-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-resumo-titulo">
            Resumo
          </h2>
          <Card>
            {semDados ? (
              <>
                <p className="progresso__empty-title">Ainda não há questões respondidas</p>
                <p className="progresso__empty-text">
                  Conclua uma sessão de estudo ou uma Prova Inteira para ver seu resumo
                  aqui.
                </p>
              </>
            ) : (
              <dl className="progresso__resumo">
                <div className="progresso__resumo-row">
                  <dt>Questões respondidas</dt>
                  <dd>
                    <Contador valor={resumo.respondidas} duracao="curta" />
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Aproveitamento</dt>
                  <dd>
                    <Contador valor={resumo.aproveitamento ?? 0} duracao="curta" />%
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Chutes Certos</dt>
                  <dd>
                    <Contador valor={resumo.chutesCertos} duracao="curta" />
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Sessões concluídas</dt>
                  <dd>
                    <Contador valor={resumo.sessoesConcluidas} duracao="curta" />
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Provas concluídas</dt>
                  <dd>
                    <Contador valor={resumo.provasConcluidas} duracao="curta" />
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Redações corrigidas</dt>
                  <dd>
                    <Contador valor={resumo.redacoesCorrigidas} duracao="curta" />
                  </dd>
                </div>
                <div className="progresso__resumo-row">
                  <dt>Esqueletos corrigidos</dt>
                  <dd>
                    <Contador valor={resumo.esqueletosCorrigidos} duracao="curta" />
                  </dd>
                </div>
              </dl>
            )}
          </Card>
        </section>

        <section
          className="progresso__section"
          aria-labelledby="progresso-desempenho-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-desempenho-titulo">
            Desempenho por área e disciplina
          </h2>
          {semDados ? (
            <Card>
              <p className="progresso__empty-title">Sem desempenho ainda</p>
              <p className="progresso__empty-text">
                Responda questões para ver seu aproveitamento por área e disciplina.
              </p>
            </Card>
          ) : (
            <>
              <div className="progresso__areas-wrap">
                <div
                  className={`progresso__areas-grid${
                    areaDetalhe ? ' progresso__areas-grid--oculta' : ''
                  }`}
                  aria-hidden={areaDetalhe ? true : undefined}
                  inert={areaDetalhe ? true : undefined}
                >
                  {desempenho.map((area) => {
                    const percentual =
                      area.aproveitamento === null
                        ? '—'
                        : `${area.aproveitamento}%`
                    const rotuloAnel =
                      area.aproveitamento === null
                        ? `${area.nome}: sem questões respondidas`
                        : `Aproveitamento em ${area.nome}: ${area.aproveitamento}%`

                    return (
                      <Card key={area.nome} className="progresso__area">
                        <button
                          type="button"
                          className={`progresso__area-btn${
                            areaFechando === area.nome
                              ? ' progresso__area-btn--vazia'
                              : ''
                          }`}
                          aria-label={`${area.nome}, ${percentual}. Ver disciplinas`}
                          onClick={(event) => {
                            origemCardElRef.current = event.currentTarget.closest('.progresso__area')
                            setAreaSelecionada(area.nome)
                          }}
                        >
                          <AnelProgresso
                            key={`${area.nome}-${replays[area.nome] ?? 0}`}
                            valor={area.aproveitamento}
                            ariaLabel={rotuloAnel}
                            espessura={8}
                            className="progresso__anel"
                          />
                          <span className="progresso__area-title">{labelArea(area.nome)}</span>
                        </button>
                      </Card>
                    )
                  })}
                </div>

                {areaDetalhe ? (
                  <div className="progresso__detalhe-flip">
                    <div
                      className="progresso__detalhe-superficie"
                      ref={superficieRef}
                      aria-hidden="true"
                    />
                    <div className="progresso__detalhe-conteudo" ref={conteudoRef}>
                  {areaDetalhe.nome === 'Matemática' ? (
                    <Card
                      className="progresso__area-detalhe"
                      role="region"
                      aria-label="Desempenho em Matemática"
                    >
                      <header className="progresso__detalhe-top">
                        <button
                          type="button"
                          className="progresso__detalhe-voltar"
                          aria-label="Voltar para as áreas"
                          onClick={voltarDaArea}
                        >
                          <ArrowBackIcon className="progresso__detalhe-voltar-icon" />
                        </button>
                      </header>
                      <div className="progresso__detalhe-matematica">
                        <AnelProgresso
                          valor={areaDetalhe.aproveitamento}
                          ariaLabel={
                            areaDetalhe.aproveitamento === null
                              ? 'Matemática: sem questões respondidas'
                              : `Aproveitamento em Matemática: ${areaDetalhe.aproveitamento}%`
                          }
                          espessura={8}
                          className="progresso__detalhe-anel-matematica"
                        />
                        <h3 className="progresso__detalhe-matematica-titulo">
                          Matemática
                        </h3>
                        <p className="progresso__detalhe-matematica-meta">
                          {textoQuestoesRespondidas(areaDetalhe.respondidas)}
                        </p>
                      </div>
                    </Card>
                  ) : (
                    <Card
                      className="progresso__area-detalhe"
                      role="region"
                      aria-label={`Disciplinas de ${areaDetalhe.nome}`}
                    >
                      <header className="progresso__detalhe-top">
                        <button
                          type="button"
                          className="progresso__detalhe-voltar"
                          aria-label="Voltar para as áreas"
                          onClick={voltarDaArea}
                        >
                          <ArrowBackIcon className="progresso__detalhe-voltar-icon" />
                        </button>
                        <div className="progresso__detalhe-info">
                          <h3 className="progresso__detalhe-title">
                            {labelArea(areaDetalhe.nome)}
                          </h3>
                          <p className="progresso__detalhe-meta">
                            {metaArea(areaDetalhe)}
                          </p>
                        </div>
                        <span className="progresso__detalhe-pct">
                          {areaDetalhe.aproveitamento === null
                            ? '—'
                            : `${areaDetalhe.aproveitamento}%`}
                        </span>
                      </header>

                      <ul className="progresso__disciplinas">
                        {areaDetalhe.disciplinas.map((disciplina) => {
                          const vazia = disciplina.aproveitamento === null
                          return (
                            <li
                              key={disciplina.nome}
                              className={`progresso__disciplina${
                                vazia ? ' progresso__disciplina--vazia' : ''
                              }`}
                            >
                              <div className="progresso__disciplina-head">
                                <span className="progresso__disciplina-nome">
                                  {disciplina.nome}
                                </span>
                                {vazia ? (
                                  <span className="progresso__disciplina-meta">
                                    Sem questões ainda
                                  </span>
                                ) : (
                                  <span className="progresso__linha-dados">
                                    <span className="progresso__linha-qtd">
                                      {textoQuestoes(disciplina.respondidas)}
                                    </span>
                                    <span className="progresso__linha-pct">
                                      {disciplina.aproveitamento}%
                                    </span>
                                  </span>
                                )}
                              </div>
                              <BarraProgresso
                                chave={`${areaDetalhe.nome}:${disciplina.nome}`}
                                valor={disciplina.aproveitamento ?? 0}
                                className={`progresso__bar progresso__bar--disciplina${
                                  vazia ? ' progresso__bar--vazia' : ''
                                }`}
                                ariaLabel={
                                  vazia
                                    ? undefined
                                    : `Aproveitamento em ${disciplina.nome}`
                                }
                                semPreenchimento={vazia}
                              />
                            </li>
                          )
                        })}
                      </ul>
                    </Card>
                  )}
                    </div>
                  </div>
                ) : null}
              </div>

              <p
                className={`progresso__dica${areaDetalhe ? ' progresso__dica--oculta' : ''}`}
                aria-hidden={areaDetalhe ? true : undefined}
              >
                Toque em uma área para ver as disciplinas.
              </p>
            </>
          )}
        </section>

        <section
          className="progresso__section"
          aria-labelledby="progresso-destaques-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-destaques-titulo">
            Pontos fortes e focos
          </h2>
          <p className="progresso__nota">
            Considera acertos sem chute e disciplinas com pelo menos 8 questões
            respondidas.
          </p>
          {destaques.pontosFortes.length === 0 ? (
            <Card>
              <p className="progresso__empty-title">Ainda há poucos dados</p>
              <p className="progresso__empty-text">
                Responda ao menos 8 questões de uma disciplina para ver pontos fortes e
                focos aqui.
              </p>
            </Card>
          ) : (
            <>
              <Card className="progresso__destaque-card progresso__destaque-card--forte">
                <p className="progresso__destaque-rotulo progresso__destaque-rotulo--forte">
                  {destaques.pontosFortes.length > 1 ? 'Pontos fortes' : 'Ponto forte'}
                </p>
                <ul className="progresso__destaques-lista">
                  {destaques.pontosFortes.map((item) => (
                    <li key={item.nome} className="progresso__destaque-item">
                      <div className="progresso__destaque-info">
                        <span className="progresso__destaque-nome">{item.nome}</span>
                        <span className="progresso__destaque-meta">
                          {textoQuestoes(item.respondidas)}
                        </span>
                      </div>
                      <span className="progresso__destaque-pct progresso__destaque-pct--forte">
                        {item.aproveitamento}%
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>

              {destaques.focos.length > 0 ? (
                <Card className="progresso__destaque-card progresso__destaque-card--foco">
                  <p className="progresso__destaque-rotulo progresso__destaque-rotulo--foco">
                    {destaques.focos.length > 1 ? 'Focos' : 'Foco'}
                  </p>
                  <ul className="progresso__destaques-lista">
                    {destaques.focos.map((item) => (
                      <li key={item.nome} className="progresso__destaque-item">
                        <div className="progresso__destaque-info">
                          <span className="progresso__destaque-nome">{item.nome}</span>
                          <span className="progresso__destaque-meta">
                            {textoQuestoes(item.respondidas)}
                          </span>
                        </div>
                        <span className="progresso__destaque-pct progresso__destaque-pct--foco">
                          {item.aproveitamento}%
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="progresso__estudar-focos"
                    onClick={() =>
                      onEstudarFocos(destaques.focos.map((item) => item.nome))
                    }
                  >
                    Estudar todos os focos
                  </Button>
                </Card>
              ) : null}
            </>
          )}
        </section>

        <section
          className="progresso__section"
          aria-labelledby="progresso-evolucao-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-evolucao-titulo">
            Evolução semanal
          </h2>
          <p className="progresso__nota">
            Aproveitamento por semana, nas últimas 8 semanas com tentativas.
          </p>
          {evolucao.filter((semana) => semana.respondidas > 0).length < 2 ? (
            <Card>
              <p className="progresso__empty-title">Ainda há poucos dados</p>
              <p className="progresso__empty-text">
                É preciso ter tentativas em pelo menos duas semanas para ver a evolução.
              </p>
            </Card>
          ) : (
            <Card className="progresso__evolucao-card">
              <EvolucaoSemanal semanas={evolucao} />
            </Card>
          )}
        </section>

        <section
          className="progresso__section"
          aria-labelledby="progresso-erros-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-erros-titulo">
            Seus erros
          </h2>
          {distribuicaoErros.totalQuestoes === 0 ? (
            <Card>
              <p className="progresso__empty-title">Nenhum erro classificado ainda</p>
              <p className="progresso__empty-text">
                Classifique os erros no Caderno de Erros para ver a distribuição por
                motivo.
              </p>
              <Button
                variant="secondary"
                className="progresso__caderno-button"
                onClick={onAbrirCaderno}
              >
                Abrir Caderno de Erros
              </Button>
            </Card>
          ) : (
            <Card>
              <ul className="progresso__erros-lista">
                {distribuicaoErros.itens.map((item) => (
                  <li key={item.motivo} className="progresso__erro-item">
                    <div className="progresso__erro-head">
                      <span className="progresso__erro-nome">{item.motivo}</span>
                      <span className="progresso__linha-dados">
                        <span className="progresso__linha-qtd">
                          <Contador valor={item.quantidade} duracao="curta" />{' '}
                          {item.quantidade === 1 ? 'questão' : 'questões'}
                        </span>
                        <span className="progresso__linha-pct">
                          <Contador valor={item.percentual ?? 0} duracao="curta" />%
                        </span>
                      </span>
                    </div>
                    <BarraProgresso
                      chave={`erro:${item.motivo}`}
                      valor={item.percentual ?? 0}
                      className={`progresso__bar progresso__bar--erro${
                        item.quantidade === 0 ? ' progresso__bar--vazia' : ''
                      }`}
                      ariaLabel={`${item.motivo}: ${item.percentual ?? 0}% das questões com motivo marcado`}
                      semPreenchimento={item.quantidade === 0}
                    />
                  </li>
                ))}
                {distribuicaoErros.semClassificacao.quantidade > 0 ? (
                  <li className="progresso__erro-item">
                    <div className="progresso__erro-head">
                      <span className="progresso__erro-nome">Sem classificação</span>
                      <span className="progresso__linha-dados">
                        <span className="progresso__linha-qtd">
                          <Contador
                            valor={distribuicaoErros.semClassificacao.quantidade}
                            duracao="curta"
                          />{' '}
                          {distribuicaoErros.semClassificacao.quantidade === 1
                            ? 'questão'
                            : 'questões'}
                        </span>
                        <span className="progresso__linha-pct">
                          <Contador
                            valor={distribuicaoErros.semClassificacao.percentual ?? 0}
                            duracao="curta"
                          />%
                        </span>
                      </span>
                    </div>
                    <BarraProgresso
                      chave="erro:sem-classificacao"
                      valor={distribuicaoErros.semClassificacao.percentual ?? 0}
                      className="progresso__bar progresso__bar--erro progresso__bar--sem-classificacao"
                      ariaLabel={`Sem classificação: ${distribuicaoErros.semClassificacao.percentual ?? 0}% das questões com motivo marcado`}
                    />
                  </li>
                ) : null}
              </ul>
              <p className="progresso__erros-nota">
                Uma questão pode ter mais de um motivo.
              </p>
              <Button
                variant="secondary"
                className="progresso__caderno-button"
                onClick={onAbrirCaderno}
              >
                Abrir Caderno de Erros
              </Button>
            </Card>
          )}
        </section>

        <section
          className="progresso__section"
          aria-labelledby="progresso-redacao-titulo"
        >
          <h2 className="progresso__section-title" id="progresso-redacao-titulo">
            Redação
          </h2>
          <Button
            variant="secondary"
            className="progresso__radar-button"
            onClick={onAbrirRadar}
          >
            Abrir radar de competências
          </Button>
        </section>
      </div>
    </section>
  )
}
