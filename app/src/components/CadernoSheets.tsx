import { useEffect, useMemo, useRef, useState } from 'react'
import type { MarcacaoErro, Questao, Revisao } from '../data'
import { MARCACOES } from './marcacoes'
import { Contador } from './Contador'
import { Sheet } from './Sheet'
import './CadernoSheets.css'

export type GrupoCaderno = 'vencidas' | 'proximas' | 'revisadas'

export type FiltrosAplicados = {
  motivos: MarcacaoErro[]
  areas: string[]
  ordenar: 'atrasadas' | 'recentes'
}

type DetalheProps = {
  revisao: Revisao
  questao: Questao | null
  grupo: GrupoCaderno
  diasAtraso: number
  diasRestantes: number
  onClose: () => void
  onAbrirQuestao: () => void
  onSalvar: (marcas: MarcacaoErro[]) => void
  closeSignal?: number
}

function tituloRevisao(questao: Questao | null) {
  const base = questao?.subarea ?? 'Questão'
  return questao ? `${base} · ENEM ${questao.ano}` : base
}

/** Bottom sheet de edição de marcações de uma revisão (Vencidas/Próximas/Já revisadas). */
export function SheetDetalheRevisao({
  revisao,
  questao,
  grupo,
  diasAtraso,
  diasRestantes,
  onClose,
  onAbrirQuestao,
  onSalvar,
  closeSignal,
}: DetalheProps) {
  const [marcas, setMarcas] = useState<MarcacaoErro[]>(revisao.marcacoes)
  const [closeInterno, setCloseInterno] = useState(0)
  const signalExternoRef = useRef(closeSignal ?? 0)
  const pendenteRef = useRef<
    { tipo: 'salvar'; marcas: MarcacaoErro[] } | { tipo: 'abrir' } | null
  >(null)
  const semMarcas = marcas.length === 0

  function alternar(marcacao: MarcacaoErro) {
    setMarcas((atual) =>
      atual.includes(marcacao)
        ? atual.filter((item) => item !== marcacao)
        : [...atual, marcacao],
    )
  }

  function solicitarSalvar() {
    if (semMarcas) return
    pendenteRef.current = { tipo: 'salvar', marcas: [...marcas] }
    setCloseInterno((valor) => valor + 1)
  }

  function solicitarAbrir() {
    pendenteRef.current = { tipo: 'abrir' }
    setCloseInterno((valor) => valor + 1)
  }

  useEffect(() => {
    const atual = closeSignal ?? 0
    if (atual === signalExternoRef.current) return
    signalExternoRef.current = atual
    pendenteRef.current = null
    setCloseInterno((valor) => valor + 1)
  }, [closeSignal])

  // Chamado pelo Sheet somente depois da saída animada (ou na hora em movimento reduzido).
  function fechar() {
    const pendente = pendenteRef.current
    pendenteRef.current = null
    if (!pendente) onClose()
    else if (pendente.tipo === 'abrir') onAbrirQuestao()
    else onSalvar(pendente.marcas)
  }

  const posTexto = questao ? `Questão ${questao.posicao}` : 'Questão'

  const prazo =
    grupo === 'vencidas'
      ? diasAtraso === 0
        ? 'Hoje'
        : `${diasAtraso}d atrasada`
      : grupo === 'proximas'
        ? `Em ${diasRestantes}d`
        : null

  const podeAbrir = grupo !== 'proximas'
  const somenteLeitura = grupo === 'revisadas'

  return (
    <Sheet
      title={tituloRevisao(questao)}
      hideTitle
      closeSignal={closeInterno}
      onClose={fechar}
      footer={
        <div className="caderno-sheet__footer">
          {podeAbrir ? (
            <button
              type="button"
              className="caderno-sheet__btn caderno-sheet__btn--primary"
              onClick={solicitarAbrir}
            >
              Abrir questão
            </button>
          ) : null}
          {somenteLeitura ? null : podeAbrir ? (
            <button
              type="button"
              className="caderno-sheet__btn caderno-sheet__btn--ghost"
              disabled={semMarcas}
              onClick={solicitarSalvar}
            >
              Salvar marcações
            </button>
          ) : (
            <button
              type="button"
              className="caderno-sheet__btn caderno-sheet__btn--primary"
              disabled={semMarcas}
              onClick={solicitarSalvar}
            >
              Salvar marcações
            </button>
          )}
        </div>
      }
    >
      <div className="caderno-sheet">
        <h2 className="caderno-sheet__title">{tituloRevisao(questao)}</h2>
        <p className="caderno-sheet__sub">
          <span>{posTexto}</span>
          {prazo ? (
            <span
              className={
                grupo === 'vencidas'
                  ? 'caderno-sheet__sub-prazo caderno-sheet__sub-prazo--warn'
                  : 'caderno-sheet__sub-prazo'
              }
            >
              {prazo}
            </span>
          ) : null}
        </p>

        <p className="caderno-sheet__section" id="caderno-sheet-motivo">
          Motivo do erro
        </p>
        <div
          className="caderno-sheet__grid"
          role="group"
          aria-labelledby="caderno-sheet-motivo"
        >
          {MARCACOES.map((marcacao, indice) => {
            const ativa = marcas.includes(marcacao)
            return (
              <button
                key={marcacao}
                type="button"
                className={`caderno-sheet__chip${
                  indice === MARCACOES.length - 1 ? ' caderno-sheet__chip--wide' : ''
                }${ativa ? ' caderno-sheet__chip--on' : ''}`}
                aria-pressed={ativa}
                disabled={somenteLeitura}
                onClick={() => alternar(marcacao)}
              >
                {marcacao}
              </button>
            )
          })}
        </div>

        {somenteLeitura ? null : (
          <p className="caderno-sheet__note">
            Alterar as marcações recalcula a próxima revisão a partir da última resposta e não muda
            a tentativa original.
          </p>
        )}
      </div>
    </Sheet>
  )
}

const AREAS = ['Linguagens', 'Humanas', 'Natureza', 'Matemática'] as const

type FiltrosProps = {
  grupo: GrupoCaderno
  iniciais?: FiltrosAplicados | null
  itensParaFiltro: { marcacoes: MarcacaoErro[]; area: string | null }[]
  onClose: () => void
  onAplicar: (filtros: FiltrosAplicados) => void
  closeSignal?: number
}

const ROTULOS_ORDENACAO: Record<
  GrupoCaderno,
  { atrasadas: string; recentes: string }
> = {
  vencidas: { atrasadas: 'Mais atrasadas', recentes: 'Mais recentes' },
  proximas: { atrasadas: 'Mais próximas', recentes: 'Mais distantes' },
  revisadas: { atrasadas: 'Mais recentes', recentes: 'Mais antigas' },
}

/** Bottom sheet de filtros da lista completa. */
export function SheetFiltros({
  grupo,
  iniciais,
  itensParaFiltro,
  onClose,
  onAplicar,
  closeSignal,
}: FiltrosProps) {
  const [motivos, setMotivos] = useState<MarcacaoErro[]>(iniciais?.motivos ?? [])
  const [areas, setAreas] = useState<string[]>(iniciais?.areas ?? [])
  const [ordenar, setOrdenar] = useState<'atrasadas' | 'recentes'>(
    iniciais?.ordenar ?? 'atrasadas',
  )
  const [closeInterno, setCloseInterno] = useState(0)
  const signalExternoRef = useRef(closeSignal ?? 0)
  const filtrosPendentesRef = useRef<FiltrosAplicados | null>(null)
  const rotulosOrdenacao = ROTULOS_ORDENACAO[grupo]

  useEffect(() => {
    const atual = closeSignal ?? 0
    if (atual === signalExternoRef.current) return
    signalExternoRef.current = atual
    filtrosPendentesRef.current = null
    setCloseInterno((valor) => valor + 1)
  }, [closeSignal])

  function alternarMotivo(marcacao: MarcacaoErro) {
    setMotivos((atual) =>
      atual.includes(marcacao)
        ? atual.filter((item) => item !== marcacao)
        : [...atual, marcacao],
    )
  }

  function alternarArea(area: string) {
    setAreas((atual) =>
      atual.includes(area) ? atual.filter((item) => item !== area) : [...atual, area],
    )
  }

  function limpar() {
    setMotivos([])
    setAreas([])
    setOrdenar('atrasadas')
  }

  const total = useMemo(() => motivos.length + areas.length, [motivos, areas])
  const encontradas = useMemo(
    () =>
      itensParaFiltro.filter((item) => {
        if (motivos.length > 0 && !item.marcacoes.some((m) => motivos.includes(m))) {
          return false
        }
        if (areas.length > 0 && (!item.area || !areas.includes(item.area))) {
          return false
        }
        return true
      }).length,
    [itensParaFiltro, motivos, areas],
  )

  function solicitarAplicar() {
    filtrosPendentesRef.current = { motivos, areas, ordenar }
    setCloseInterno((valor) => valor + 1)
  }

  function fecharFiltros() {
    const pendentes = filtrosPendentesRef.current
    filtrosPendentesRef.current = null
    if (pendentes) onAplicar(pendentes)
    else onClose()
  }

  return (
    <Sheet
      title="Filtrar"
      hideTitle
      closeSignal={closeInterno}
      onClose={fecharFiltros}
      footer={
        <div className="caderno-sheet__footer">
          <button
            type="button"
            className="caderno-sheet__btn caderno-sheet__btn--primary"
            onClick={solicitarAplicar}
          >
            {total === 0 ? (
              'Aplicar filtros'
            ) : (
              <>
                Aplicar filtros (<Contador valor={total} duracao="curta" />)
              </>
            )}
          </button>
        </div>
      }
    >
      <div className="caderno-sheet caderno-sheet--filtros">
        <div className="caderno-sheet__head">
          <h2 className="caderno-sheet__title">Filtrar</h2>
          <button type="button" className="caderno-sheet__clear" onClick={limpar}>
            Limpar
          </button>
        </div>

        <p className="caderno-sheet__encontradas" aria-live="polite">
          <Contador valor={encontradas} duracao="curta" /> questões encontradas
        </p>

        <p className="caderno-sheet__section" id="caderno-filtro-motivo">
          Motivo do erro
        </p>
        <div
          className="caderno-sheet__grid"
          role="group"
          aria-labelledby="caderno-filtro-motivo"
        >
          {MARCACOES.map((marcacao, indice) => {
            const ativa = motivos.includes(marcacao)
            return (
              <button
                key={marcacao}
                type="button"
                className={`caderno-sheet__chip${
                  indice === MARCACOES.length - 1 ? ' caderno-sheet__chip--wide' : ''
                }${ativa ? ' caderno-sheet__chip--on' : ''}`}
                aria-pressed={ativa}
                onClick={() => alternarMotivo(marcacao)}
              >
                {marcacao}
              </button>
            )
          })}
        </div>

        <p className="caderno-sheet__section" id="caderno-filtro-area">
          Área
        </p>
        <div
          className="caderno-sheet__grid caderno-sheet__grid--area"
          role="group"
          aria-labelledby="caderno-filtro-area"
        >
          {AREAS.map((area) => {
            const ativa = areas.includes(area)
            return (
              <button
                key={area}
                type="button"
                className={`caderno-sheet__chip${ativa ? ' caderno-sheet__chip--on' : ''}`}
                aria-pressed={ativa}
                onClick={() => alternarArea(area)}
              >
                {area}
              </button>
            )
          })}
        </div>

        <p className="caderno-sheet__section" id="caderno-filtro-ordenar">
          Ordenar por
        </p>
        <div
          className="caderno-sheet__grid"
          role="group"
          aria-labelledby="caderno-filtro-ordenar"
        >
          <button
            type="button"
            className={`caderno-sheet__chip${
              ordenar === 'atrasadas' ? ' caderno-sheet__chip--on' : ''
            }`}
            aria-pressed={ordenar === 'atrasadas'}
            onClick={() => setOrdenar('atrasadas')}
          >
            {rotulosOrdenacao.atrasadas}
          </button>
          <button
            type="button"
            className={`caderno-sheet__chip${
              ordenar === 'recentes' ? ' caderno-sheet__chip--on' : ''
            }`}
            aria-pressed={ordenar === 'recentes'}
            onClick={() => setOrdenar('recentes')}
          >
            {rotulosOrdenacao.recentes}
          </button>
        </div>
      </div>
    </Sheet>
  )
}