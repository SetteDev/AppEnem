import type { Questao, Sessao } from '../data'

export type DiaProva = 1 | 2

/**
 * Posições do caderno azul por dia de prova (docs/sessoes.md):
 * 1° dia = 1–90, 2° dia = 91–180. O dia é derivado da posição, sem campo novo.
 */
export const POSICOES_DIA: Record<DiaProva, { inicio: number; fim: number }> = {
  1: { inicio: 1, fim: 90 },
  2: { inicio: 91, fim: 180 },
}

export const ROTULOS_DIA: Record<DiaProva, string> = {
  1: '1° dia',
  2: '2° dia',
}

export const DIAS_ORDEM: DiaProva[] = [1, 2]

export type RegraDiaProva = {
  areas: string
  duracao: string
  minutos: number
}

const AREAS_DIA: Record<'ate2016' | 'desde2017', Record<DiaProva, [string, string]>> = {
  ate2016: {
    1: ['Ciências Humanas', 'Ciências da Natureza'],
    2: ['Linguagens', 'Matemática'],
  },
  desde2017: {
    1: ['Linguagens', 'Ciências Humanas'],
    2: ['Ciências da Natureza', 'Matemática'],
  },
}

const REGRAS_DIA: Record<'ate2016' | 'desde2017', Record<DiaProva, RegraDiaProva>> = {
  ate2016: {
    1: {
      areas: AREAS_DIA.ate2016[1].join(' e '),
      duracao: '05:00',
      minutos: 300,
    },
    2: {
      areas: AREAS_DIA.ate2016[2].join(' e '),
      duracao: '05:30',
      minutos: 330,
    },
  },
  desde2017: {
    1: {
      areas: AREAS_DIA.desde2017[1].join(' e '),
      duracao: '05:30',
      minutos: 330,
    },
    2: {
      areas: AREAS_DIA.desde2017[2].join(' e '),
      duracao: '05:00',
      minutos: 300,
    },
  },
}

/**
 * Regra única de áreas e duração por edição e dia (docs/sessoes.md):
 * 2009–2016: 1° dia Humanas + Natureza em 5 h; 2° dia Linguagens +
 * Matemática em 5 h30 (sem citar Redação, que fica no módulo próprio).
 * 2017 em diante segue o formato atual: 5 h30 no 1° dia e 5 h no 2°.
 * A prova objetiva cobre só as 90 questões do dia.
 */
export function regraDoDia(ano: number | null, dia: DiaProva): RegraDiaProva {
  const faixa = ano !== null && ano <= 2016 ? 'ate2016' : 'desde2017'
  return REGRAS_DIA[faixa][dia]
}

/** Áreas objetivas do dia, na ordem em que aparecem no caderno (docs/sessoes.md). */
export function areasDoDia(ano: number | null, dia: DiaProva): string[] {
  const faixa = ano !== null && ano <= 2016 ? 'ate2016' : 'desde2017'
  return [...AREAS_DIA[faixa][dia]]
}

/** Contexto da prova em cabeçalhos e conclusão; usa º (U+00BA), nunca ° nem o. */
export function contextoProva(ano: number | null, dia: DiaProva): string {
  const base = ano !== null ? `ENEM ${ano}` : 'Prova Inteira'
  return `${base} · ${dia}º dia`
}

export type SecaoProva = {
  titulo: string
  itens: Array<{ questao: Questao; indice: number }>
}

/**
 * Agrupa as questões da prova pelas áreas do dia, na ordem da regra da edição.
 * Áreas fora da regra (dados legados/mock) entram no fim, na ordem em que aparecem.
 */
export function secoesDaProva(
  questoes: Questao[],
  ano: number | null,
  dia: DiaProva,
): SecaoProva[] {
  const ordem = areasDoDia(ano, dia)
  for (const questao of questoes) {
    if (!ordem.includes(questao.disciplina)) ordem.push(questao.disciplina)
  }
  const grupos = new Map<string, SecaoProva['itens']>()
  for (const area of ordem) grupos.set(area, [])
  questoes.forEach((questao, indice) => {
    grupos.get(questao.disciplina)?.push({ questao, indice })
  })
  return ordem
    .map((titulo) => ({ titulo, itens: grupos.get(titulo) ?? [] }))
    .filter((secao) => secao.itens.length > 0)
}

/**
 * Para onde o dia da sessão é derivado:
 * 1. Pelas áreas gerais das questões da sessão (`questao.disciplina`), já que
 *    cada dia tem um par exclusivo de áreas (ver `AREAS_DIA`).
 * 2. Fallback pelas posições do caderno azul (1–90 = 1º dia, 91–180 = 2º dia).
 * 3. Fallback pelo tempo limite quando não há questões localizadas.
 */
export function diaDaSessao(
  sessao: Sessao,
  questoesPorId: ReadonlyMap<string, Pick<Questao, 'posicao' | 'disciplina'>>,
  ano: number | null,
): DiaProva {
  const areasDia1 = new Set(areasDoDia(ano, 1))
  const areasDia2 = new Set(areasDoDia(ano, 2))
  const posicoes: number[] = []
  let votosDia1 = 0
  let votosDia2 = 0

  for (const id of sessao.ordem_questoes) {
    const questao = questoesPorId.get(id)
    if (!questao) continue
    posicoes.push(questao.posicao)
    if (areasDia1.has(questao.disciplina)) votosDia1 += 1
    else if (areasDia2.has(questao.disciplina)) votosDia2 += 1
  }

  if (votosDia1 !== votosDia2) return votosDia1 > votosDia2 ? 1 : 2
  if (posicoes.length > 0) {
    return posicoes.some((posicao) => posicao >= POSICOES_DIA[2].inicio) ? 2 : 1
  }
  return sessao.tempo_limite_min === regraDoDia(ano, 2).minutos ? 2 : 1
}

/** Ano da edição da sessão, com fallback para a primeira questão do acervo. */
export function anoDaSessao(
  sessao: Sessao,
  questoesPorId: ReadonlyMap<string, Pick<Questao, 'ano'>>,
): number | null {
  const filtros = sessao.filtros_json
  if (typeof filtros.ano === 'number') return filtros.ano
  if (filtros.anos && filtros.anos.length > 0) return filtros.anos[0]
  return questoesPorId.get(sessao.ordem_questoes[0])?.ano ?? null
}

export function formatarTituloProva(ano: number | null, dia: DiaProva): string {
  const base = ano !== null ? `ENEM ${ano}` : 'Prova Inteira'
  return `${base} · ${ROTULOS_DIA[dia]}`
}

export function tempoLimiteDaSessao(
  sessao: Sessao,
  ano: number | null,
  dia: DiaProva,
): number {
  return sessao.tempo_limite_min ?? regraDoDia(ano, dia).minutos
}

/** Formata segundos em HH:MM:SS com algarismos tabulares. */
export function formatarRelogio(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos))
  const horas = Math.floor(total / 3600)
  const minutos = Math.floor((total % 3600) / 60)
  const restantes = total % 60
  return [horas, minutos, restantes].map((valor) => String(valor).padStart(2, '0')).join(':')
}

/**
 * Questões de uma edição nas duas áreas gerais do dia escolhido, na ordem do
 * caderno azul: primeiro a ordem das áreas do dia em `AREAS_DIA`, depois a
 * posição da questão. Nunca mistura as quatro áreas do ENEM na mesma prova.
 */
export function questoesDoDia(
  acervo: Questao[],
  ano: number | null,
  dia: DiaProva,
): Questao[] {
  if (ano === null) return []
  const areas = areasDoDia(ano, dia)
  return acervo
    .filter((questao) => questao.ano === ano && areas.includes(questao.disciplina))
    .sort((a, b) => {
      const ordemA = areas.indexOf(a.disciplina)
      const ordemB = areas.indexOf(b.disciplina)
      return ordemA !== ordemB ? ordemA - ordemB : a.posicao - b.posicao
    })
}

/** Edições disponíveis no acervo, da mais recente para a mais antiga. */
export function anosDoAcervo(acervo: Questao[]): number[] {
  return [...new Set(acervo.map((questao) => questao.ano))].sort((a, b) => b - a)
}
