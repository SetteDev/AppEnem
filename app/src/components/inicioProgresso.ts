import type { MarcacaoErro, Questao, Revisao, Tentativa } from '../data'
import { MARCACOES } from './marcacoes'

export type ResumoProgresso = {
  respondidas: number
  acertosSemChute: number
  chutesCertos: number
  erros: number
  aproveitamento: number | null
  sessoesConcluidas: number
  provasConcluidas: number
  redacoesCorrigidas: number
  esqueletosCorrigidos: number
}

export type ContagensConcluidas = {
  sessoesConcluidas: number
  provasConcluidas: number
  redacoesCorrigidas: number
  esqueletosCorrigidos: number
}

export type DesempenhoGrupo = {
  nome: string
  respondidas: number
  acertos: number
  aproveitamento: number | null
}

export type DesempenhoArea = {
  nome: string
  respondidas: number
  acertos: number
  aproveitamento: number | null
  disciplinas: DesempenhoGrupo[]
}

export type DestaqueDisciplina = {
  nome: string
  respondidas: number
  acertosSemChute: number
  aproveitamento: number
}

export type DestaquesProgresso = {
  pontosFortes: DestaqueDisciplina[]
  focos: DestaqueDisciplina[]
}

export type EvolucaoSemana = {
  chave: string
  rotulo: string
  aproveitamento: number | null
  respondidas: number
}

export type DistribuicaoMotivo = {
  motivo: MarcacaoErro
  quantidade: number
  percentual: number | null
}

export type DistribuicaoErros = {
  totalQuestoes: number
  itens: DistribuicaoMotivo[]
  semClassificacao: {
    quantidade: number
    percentual: number | null
  }
}

const AMOSTRA_MINIMA_DESTAQUE = 8
const LIMITE_SEMANAS_EVOLUCAO = 8
const LIMITE_PONTOS_FORTES = 2
const LIMITE_FOCOS = 3

const ORDEM_AREAS = [
  'Linguagens',
  'Ciências Humanas',
  'Ciências da Natureza',
  'Matemática',
]

const DISCIPLINAS_POR_AREA: Record<string, readonly string[]> = {
  Linguagens: ['Língua Portuguesa', 'Literatura', 'Língua Estrangeira'],
  'Ciências Humanas': ['História', 'Geografia', 'Filosofia', 'Sociologia'],
  'Ciências da Natureza': ['Física', 'Química', 'Biologia'],
  Matemática: ['Matemática'],
}

const ORDEM_DISCIPLINAS = [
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
]

function percentual(acertos: number, respondidas: number): number {
  return respondidas > 0 ? Math.round((acertos / respondidas) * 100) : 0
}

function ordenarPorOrdem(
  a: string,
  b: string,
  ordem: readonly string[],
): number {
  const indiceA = ordem.indexOf(a)
  const indiceB = ordem.indexOf(b)
  if (indiceA !== -1 || indiceB !== -1) {
    if (indiceA === -1) return 1
    if (indiceB === -1) return -1
    return indiceA - indiceB
  }
  return a.localeCompare(b, 'pt-BR')
}

export function calcularResumoProgresso(
  tentativas: readonly Tentativa[],
  contagens: ContagensConcluidas,
): ResumoProgresso {
  let acertosSemChute = 0
  let chutesCertos = 0
  let erros = 0

  for (const tentativa of tentativas) {
    if (!tentativa.acertou) erros += 1
    else if (tentativa.chutei) chutesCertos += 1
    else acertosSemChute += 1
  }

  const respondidas = tentativas.length
  return {
    respondidas,
    acertosSemChute,
    chutesCertos,
    erros,
    aproveitamento:
      respondidas > 0
        ? Math.round(((acertosSemChute + chutesCertos) / respondidas) * 100)
        : null,
    ...contagens,
  }
}

export function calcularDestaques(
  tentativas: readonly Tentativa[],
  acervoPorId: ReadonlyMap<string, Questao>,
): DestaquesProgresso {
  const porDisciplina = new Map<
    string,
    { respondidas: number; acertosSemChute: number }
  >()

  for (const tentativa of tentativas) {
    const questao = acervoPorId.get(tentativa.questao_id)
    if (!questao) continue
    const disciplina = questao.subarea || questao.disciplina || 'Outras'
    let dados = porDisciplina.get(disciplina)
    if (!dados) {
      dados = { respondidas: 0, acertosSemChute: 0 }
      porDisciplina.set(disciplina, dados)
    }
    dados.respondidas += 1
    if (tentativa.acertou && !tentativa.chutei) dados.acertosSemChute += 1
  }

  const elegiveis = [...porDisciplina.entries()]
    .filter(([, dados]) => dados.respondidas >= AMOSTRA_MINIMA_DESTAQUE)
    .map(([nome, dados]) => ({
      nome,
      respondidas: dados.respondidas,
      acertosSemChute: dados.acertosSemChute,
      aproveitamento: percentual(dados.acertosSemChute, dados.respondidas),
    }))
    .sort(
      (a, b) =>
        b.aproveitamento - a.aproveitamento ||
        b.respondidas - a.respondidas ||
        a.nome.localeCompare(b.nome, 'pt-BR'),
    )

  if (elegiveis.length === 0) return { pontosFortes: [], focos: [] }

  const quantidadeFortes =
    elegiveis.length === 1
      ? 1
      : Math.min(LIMITE_PONTOS_FORTES, elegiveis.length - 1)
  const pontosFortes = elegiveis.slice(0, quantidadeFortes)
  const focos = elegiveis
    .slice(quantidadeFortes)
    .sort(
      (a, b) =>
        a.aproveitamento - b.aproveitamento ||
        b.respondidas - a.respondidas ||
        a.nome.localeCompare(b.nome, 'pt-BR'),
    )
    .slice(0, LIMITE_FOCOS)

  return { pontosFortes, focos }
}

function inicioDaSemanaLocal(data: Date): Date {
  const dia = new Date(data.getFullYear(), data.getMonth(), data.getDate())
  const deslocamento = (dia.getDay() + 6) % 7
  dia.setDate(dia.getDate() - deslocamento)
  return dia
}

function formatarDataCurta(data: Date): string {
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}`
}

export function calcularEvolucaoSemanal(
  tentativas: readonly Tentativa[],
  referencia: Date = new Date(),
): EvolucaoSemana[] {
  const porSemana = new Map<number, { respondidas: number; acertos: number }>()

  for (const tentativa of tentativas) {
    const momento = new Date(tentativa.respondida_em)
    if (Number.isNaN(momento.getTime())) continue
    const chave = inicioDaSemanaLocal(momento).getTime()
    let semana = porSemana.get(chave)
    if (!semana) {
      semana = { respondidas: 0, acertos: 0 }
      porSemana.set(chave, semana)
    }
    semana.respondidas += 1
    if (tentativa.acertou) semana.acertos += 1
  }

  const semanaAtual = inicioDaSemanaLocal(referencia)
  const semanas: EvolucaoSemana[] = []
  for (let i = LIMITE_SEMANAS_EVOLUCAO - 1; i >= 0; i--) {
    const inicio = new Date(semanaAtual)
    inicio.setDate(inicio.getDate() - i * 7)
    const dados = porSemana.get(inicio.getTime())
    semanas.push({
      chave: inicio.toISOString(),
      rotulo: formatarDataCurta(inicio),
      aproveitamento: dados
        ? percentual(dados.acertos, dados.respondidas)
        : null,
      respondidas: dados?.respondidas ?? 0,
    })
  }
  return semanas
}

export function calcularDistribuicaoErros(
  revisoes: readonly Revisao[],
): DistribuicaoErros {
  const semClassificacao = revisoes.filter(
    (revisao) => revisao.status === 'sem_classificacao',
  ).length
  const marcadas = revisoes.filter(
    (revisao) =>
      revisao.status !== 'sem_classificacao' && revisao.marcacoes.length > 0,
  )
  const contagem = new Map<MarcacaoErro, number>(
    MARCACOES.map((motivo) => [motivo, 0]),
  )
  for (const revisao of marcadas) {
    for (const motivo of revisao.marcacoes) {
      contagem.set(motivo, (contagem.get(motivo) ?? 0) + 1)
    }
  }
  const totalQuestoes = marcadas.length + semClassificacao
  return {
    totalQuestoes,
    itens: MARCACOES.map((motivo) => {
      const quantidade = contagem.get(motivo) ?? 0
      return {
        motivo,
        quantidade,
        percentual:
          totalQuestoes > 0
            ? Math.round((quantidade / totalQuestoes) * 100)
            : null,
      }
    }),
    semClassificacao: {
      quantidade: semClassificacao,
      percentual:
        totalQuestoes > 0
          ? Math.round((semClassificacao / totalQuestoes) * 100)
          : null,
    },
  }
}

export function calcularDesempenhoPorArea(
  tentativas: readonly Tentativa[],
  acervoPorId: ReadonlyMap<string, Questao>,
): DesempenhoArea[] {
  const mapaAreas = new Map<
    string,
    {
      respondidas: number
      acertos: number
      disciplinas: Map<string, { respondidas: number; acertos: number }>
    }
  >()

  for (const area of ORDEM_AREAS) {
    mapaAreas.set(area, { respondidas: 0, acertos: 0, disciplinas: new Map() })
  }

  for (const tentativa of tentativas) {
    const questao = acervoPorId.get(tentativa.questao_id)
    if (!questao) continue

    const areaNome = questao.disciplina || 'Outras'
    const disciplinaNome = questao.subarea || areaNome
    let area = mapaAreas.get(areaNome)
    if (!area) {
      area = { respondidas: 0, acertos: 0, disciplinas: new Map() }
      mapaAreas.set(areaNome, area)
    }
    area.respondidas += 1
    if (tentativa.acertou) area.acertos += 1

    let disciplina = area.disciplinas.get(disciplinaNome)
    if (!disciplina) {
      disciplina = { respondidas: 0, acertos: 0 }
      area.disciplinas.set(disciplinaNome, disciplina)
    }
    disciplina.respondidas += 1
    if (tentativa.acertou) disciplina.acertos += 1
  }

  return [...mapaAreas.entries()]
    .map(([nome, dados]) => {
      const nomesDisciplinas = [...(DISCIPLINAS_POR_AREA[nome] ?? [])]
      for (const disciplinaNome of dados.disciplinas.keys()) {
        if (!nomesDisciplinas.includes(disciplinaNome)) {
          nomesDisciplinas.push(disciplinaNome)
        }
      }

      return {
        nome,
        respondidas: dados.respondidas,
        acertos: dados.acertos,
        aproveitamento:
          dados.respondidas > 0
            ? percentual(dados.acertos, dados.respondidas)
            : null,
        disciplinas: nomesDisciplinas
          .map((disciplinaNome) => {
            const subDados = dados.disciplinas.get(disciplinaNome)
            const respondidas = subDados?.respondidas ?? 0
            const acertos = subDados?.acertos ?? 0
            return {
              nome: disciplinaNome,
              respondidas,
              acertos,
              aproveitamento:
                respondidas > 0 ? percentual(acertos, respondidas) : null,
            }
          })
          .sort((a, b) => ordenarPorOrdem(a.nome, b.nome, ORDEM_DISCIPLINAS)),
      }
    })
    .sort((a, b) => ordenarPorOrdem(a.nome, b.nome, ORDEM_AREAS))
}
