import type { Questao, Sessao, SessaoFiltros, Topico } from '../data'

/** Mesma lista e ordem das disciplinas da tela de criação de sessão. */
export const DISCIPLINAS_CRIACAO = [
  'Língua Portuguesa',
  'Literatura',
  'Língua Estrangeira',
  'História',
  'Geografia',
  'Filosofia',
  'Sociologia',
  'Física',
  'Química',
  'Biologia',
  'Matemática',
] as const

export const FILTROS_DISCIPLINA = ['Todas', ...DISCIPLINAS_CRIACAO] as const

export type FiltroDisciplina = (typeof FILTROS_DISCIPLINA)[number]

type OpcoesTitulo = {
  /** Usa "Primeira +1" quando duas disciplinas não cabem na largura do card. */
  compactarDuas?: boolean
  /** Quantidade de subáreas do acervo, para reconhecer "Todas as disciplinas". */
  totalDisciplinas?: number
}

/**
 * Título resumido do hub de sessões (docs/registro-telas.md).
 * - 1 disciplina: nome direto
 * - 2 disciplinas: "A e B", ou "A +1" quando não cabe
 * - 3+ disciplinas: "A +N"
 * - sem disciplinas e sem tópicos (ou todas as disciplinas): "Todas as matérias"
 * - só tópicos: primeiro nome, ou "Primeiro +N"
 */
export function formatarTituloSessao(
  filtros: SessaoFiltros,
  topicos: Topico[],
  opcoes: OpcoesTitulo = {},
): string {
  const disciplinas = [...new Set(filtros.disciplinas ?? [])]
  const idsTopicos = filtros.topicos ?? []

  if (disciplinas.length === 0) {
    if (idsTopicos.length > 0) {
      const nomes = idsTopicos.map(
        (id) => topicos.find((topico) => topico.id === id)?.nome ?? id,
      )
      return nomes.length > 1 ? `${nomes[0]} +${nomes.length - 1}` : nomes[0]
    }
    return 'Todas as matérias'
  }

  const total = opcoes.totalDisciplinas ?? 0
  if (total > 0 && disciplinas.length >= total) return 'Todas as matérias'
  if (disciplinas.length === 1) return disciplinas[0]
  if (disciplinas.length === 2) {
    return opcoes.compactarDuas
      ? `${disciplinas[0]} +1`
      : `${disciplinas[0]} e ${disciplinas[1]}`
  }
  return `${disciplinas[0]} +${disciplinas.length - 1}`
}

/** Anos selecionados conforme a regra de formatação do hub. */
export function formatarAnos(anos: number[]): string {
  const unicos = [...new Set(anos)].sort((a, b) => a - b)
  if (unicos.length === 0) return 'Todos os anos'
  if (unicos.length === 1) return String(unicos[0])
  if (unicos.length === 2) return `${unicos[0]}, ${unicos[1]}`

  const seguidos = unicos.every((ano, indice) => indice === 0 || ano === unicos[indice - 1] + 1)
  return seguidos
    ? `${unicos[0]}–${unicos[unicos.length - 1]}`
    : `${unicos.length} anos`
}

/** Anos selecionados + contagem de tópicos, quando houver. */
export function formatarSubtituloSessao(filtros: SessaoFiltros): string {
  const anos =
    filtros.anos && filtros.anos.length > 0
      ? filtros.anos
      : filtros.ano !== undefined && filtros.ano !== null
        ? [filtros.ano]
        : []
  const base = formatarAnos(anos)
  const totalTopicos = filtros.topicos?.length ?? 0
  if (totalTopicos === 0) return base
  return `${base} · ${totalTopicos} ${totalTopicos === 1 ? 'tópico' : 'tópicos'}`
}

export function formatarData(iso: string | null | undefined): string {
  if (!iso) return ''
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return ''
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}/${data.getFullYear()}`
}

/**
 * Disciplinas que a sessão contém: as escolhidas na criação e as subáreas das
 * questões efetivamente incluídas em `ordem_questoes`.
 */
export function disciplinasDaSessao(
  sessao: Sessao,
  questoesPorId: ReadonlyMap<string, Pick<Questao, 'subarea'>>,
): string[] {
  const presentes = new Set<string>(sessao.filtros_json.disciplinas ?? [])
  for (const id of sessao.ordem_questoes) {
    const questao = questoesPorId.get(id)
    if (questao?.subarea) presentes.add(questao.subarea)
  }
  return DISCIPLINAS_CRIACAO.filter((disciplina) => presentes.has(disciplina))
}
