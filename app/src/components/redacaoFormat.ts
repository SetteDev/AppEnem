import type {
  Correcao,
  CorrecaoPorIA,
  EdicaoPropostaRedacao,
  PropostaRedacao,
  Redacao,
  TipoRedacao,
} from '../data'

export type ModoRedacao = 'completa' | 'esqueleto'

export type CompetenciaRedacao = {
  sigla: 'C1' | 'C2' | 'C3' | 'C4' | 'C5'
  nome: string
}

/** Competências da Redação Completa, na ordem exibida na UI. */
export const COMPETENCIAS_REDACAO: readonly CompetenciaRedacao[] = [
  { sigla: 'C1', nome: 'Escrita formal' },
  { sigla: 'C2', nome: 'Compreensão do tema' },
  { sigla: 'C3', nome: 'Argumentação' },
  { sigla: 'C4', nome: 'Coesão' },
  { sigla: 'C5', nome: 'Proposta de intervenção' },
]

/** O Esqueleto Guiado avalia só C2, C3 e C5 (docs/ia-e-redacao.md). */
export function competenciasAvaliadas(tipo: TipoRedacao): readonly CompetenciaRedacao[] {
  if (tipo === 'esqueleto_guiado') {
    return COMPETENCIAS_REDACAO.filter(
      (competencia) =>
        competencia.sigla === 'C2' || competencia.sigla === 'C3' || competencia.sigla === 'C5',
    )
  }
  return COMPETENCIAS_REDACAO
}

/** Nota máxima do tipo de redação: 1000 na Completa, 600 no Esqueleto. */
export function alvoNota(tipo: TipoRedacao): number {
  return tipo === 'esqueleto_guiado' ? 600 : 1000
}

/** Rótulo de exibição do corretor; nunca usar nome de modelo/provedor. */
export function rotuloCorretor(indice: number): string {
  return `Corretor ${indice + 1}`
}

/** Correção de referência do resultado: a final mais recente ou a mais recente. */
export function correcaoDeReferencia(correcoes: Correcao[]): Correcao | null {
  if (correcoes.length === 0) return null
  const ordenadas = [...correcoes].sort(
    (a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em),
  )
  return ordenadas.find((correcao) => correcao.status === 'final') ?? ordenadas[0]
}

/** Nota final da correção (total /1000 na Completa, parcial /600 no Esqueleto). */
export function notaFinalCorrecao(correcao: Correcao, tipo: TipoRedacao): number | null {
  return tipo === 'esqueleto_guiado' ? correcao.parcial_esqueleto : correcao.total
}

/** Soma das competências avaliadas de um corretor; null se alguma estiver sem nota. */
export function notaTotalCorretor(corretor: CorrecaoPorIA, tipo: TipoRedacao): number | null {
  let soma = 0
  for (const competencia of competenciasAvaliadas(tipo)) {
    const nota = corretor.notas_competencias[competencia.sigla]
    if (nota === null || nota === undefined) return null
    soma += nota
  }
  return soma
}

/** Corretores principais (Corretor 1 e Corretor 2), na ordem do repositório. */
export function corretoresPrincipais(corretores: CorrecaoPorIA[]): CorrecaoPorIA[] {
  return corretores.filter((corretor) => corretor.papel === 'principal')
}

/**
 * Competências exibidas nos cards de análise de um corretor: quando
 * `competencias_avaliadas` está preenchido (ex.: Corretor 3 avalia só as
 * divergentes), limita a essas competências.
 */
export function competenciasDoCorretor(
  corretor: CorrecaoPorIA,
  tipo: TipoRedacao,
): readonly CompetenciaRedacao[] {
  const todas = competenciasAvaliadas(tipo)
  const avaliadas = corretor.competencias_avaliadas
  if (!avaliadas || avaliadas.length === 0) return todas
  return todas.filter((competencia) => avaliadas.includes(competencia.sigla))
}

/** Soma das notas do corretor nas competências informadas; null se faltar alguma. */
export function notaTotalNasCompetencias(
  corretor: CorrecaoPorIA,
  competencias: readonly CompetenciaRedacao[],
): number | null {
  if (competencias.length === 0) return null
  let soma = 0
  for (const competencia of competencias) {
    const nota = corretor.notas_competencias[competencia.sigla]
    if (nota === null || nota === undefined) return null
    soma += nota
  }
  return soma
}

export type ComparativoDesempate = {
  sigla: string
  /** Notas na ordem fixa [Corretor 1, Corretor 2, Corretor 3]. */
  notas: [number, number, number]
  /** Índices (0, 1, 2) das duas notas usadas, em ordem de corretor. */
  indicesUsadas: [number, number]
  /** Nota final da competência (média das 2 mais próximas ou valor do meio). */
  media: number
  /** `true` quando a 3ª nota ficou exatamente no meio das 2 principais. */
  valorMeioPrevalece: boolean
}

/**
 * Regra canônica (`docs/ia-e-redacao.md`): mantém as 2 notas mais próximas e
 * descarta a mais distante, com média exata das duas; se a 3ª nota ficar
 * exatamente no meio das 2 principais, prevalece o valor do meio.
 */
export function calcularComparativoDesempate(
  sigla: string,
  n1: number | null | undefined,
  n2: number | null | undefined,
  n3: number | null | undefined,
): ComparativoDesempate | null {
  if (n1 === null || n1 === undefined || n2 === null || n2 === undefined || n3 === null || n3 === undefined) {
    return null
  }

  const d12 = Math.abs(n1 - n2)
  const d13 = Math.abs(n1 - n3)
  const d23 = Math.abs(n2 - n3)
  const minDistancia = Math.min(d12, d13, d23)

  let indicesUsadas: [number, number]
  let media: number
  let valorMeioPrevalece = false

  if (n3 * 2 === n1 + n2 && minDistancia > 0) {
    // 3ª nota equidistante das duas principais (meio exato): prevalece o valor do meio.
    valorMeioPrevalece = true
    indicesUsadas = [0, 2]
    media = n3
  } else if (d12 === minDistancia) {
    indicesUsadas = [0, 1]
    media = (n1 + n2) / 2
  } else if (d13 === minDistancia) {
    indicesUsadas = [0, 2]
    media = (n1 + n3) / 2
  } else {
    indicesUsadas = [1, 2]
    media = (n2 + n3) / 2
  }

  return {
    sigla,
    notas: [n1, n2, n3],
    indicesUsadas,
    media,
    valorMeioPrevalece,
  }
}

export type FaixaNotaId = 'excelente' | 'muito_bom' | 'bom' | 'regular' | 'insuficiente'

export type FaixaNota = {
  id: FaixaNotaId
  rotulo: string
  faixa: string
  minimo: number
}

const FAIXAS_BASE: Array<{ id: FaixaNotaId; rotulo: string; minimo: number }> = [
  { id: 'excelente', rotulo: 'Excelente', minimo: 900 },
  { id: 'muito_bom', rotulo: 'Muito bom', minimo: 750 },
  { id: 'bom', rotulo: 'Bom', minimo: 600 },
  { id: 'regular', rotulo: 'Regular', minimo: 400 },
  { id: 'insuficiente', rotulo: 'Insuficiente', minimo: 0 },
]

/**
 * Faixas de nota na escala do tipo de redação: 0–1000 na Completa e
 * 0–600 no Esqueleto Guiado (faixas proporcionais).
 */
export function faixasDaNota(alvo: number): FaixaNota[] {
  const fator = alvo / 1000
  const minimos = FAIXAS_BASE.map((item) => Math.round(item.minimo * fator))
  return FAIXAS_BASE.map((item, indice) => {
    const minimo = minimos[indice]
    const faixa =
      indice === 0
        ? `${minimo}+`
        : indice === FAIXAS_BASE.length - 1
          ? `< ${minimos[indice - 1]}`
          : `${minimo} – ${minimos[indice - 1] - 1}`
    return { id: item.id, rotulo: item.rotulo, faixa, minimo }
  })
}

/** Faixa da nota atual na escala do tipo de redação. */
export function faixaDaNota(valor: number, alvo: number): FaixaNotaId | null {
  if (alvo <= 0) return null
  return faixasDaNota(alvo).find((faixa) => valor >= faixa.minimo)?.id ?? null
}

const DIA_MS = 86400000

function inicioDoDia(ms: number): number {
  const data = new Date(ms)
  data.setHours(0, 0, 0, 0)
  return data.getTime()
}

/** `ontem` / `há N dias` / `hoje`, comparando só o dia do calendário. */
export function dataRelativa(iso: string | null | undefined): string {
  if (!iso) return ''
  const alvo = Date.parse(iso)
  if (Number.isNaN(alvo)) return ''
  const dias = Math.round((inicioDoDia(Date.now()) - inicioDoDia(alvo)) / DIA_MS)
  if (dias <= 0) return 'hoje'
  if (dias === 1) return 'ontem'
  return `há ${dias} dias`
}

export function dataCurta(iso: string | null | undefined): string {
  if (!iso) return ''
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return ''
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${dia}/${mes}`
}

/** Linhas estimadas na fórmula canônica do editor (`ceil((len + 5)/78)` por parágrafo). */
export function contarLinhasRedacao(texto: string): number {
  if (texto.trim().length === 0) return 0
  return texto
    .split('\n')
    .reduce(
      (total, paragrafo) =>
        total + Math.ceil((paragrafo.trimStart().length + 5) / 78),
      0,
    )
}

/** Contagem de palavras idêntica ao rodapé do editor (`1 palavra` / `N palavras`). */
export function contarPalavrasRedacao(texto: string): number {
  const limpo = texto.trim()
  return limpo.length === 0 ? 0 : limpo.split(/\s+/).length
}

export const BLOCOS_ESQUELETO_LEITURA = [
  { chave: 'tese', rotulo: 'Tese' },
  { chave: 'repertorio', rotulo: 'Repertório sociocultural' },
  { chave: 'argumento_1', rotulo: 'Argumento 1' },
  { chave: 'argumento_2', rotulo: 'Argumento 2' },
  { chave: 'proposta', rotulo: 'Proposta de intervenção' },
] as const

/** Quebra `redacao.texto` em parágrafos não vazios já sem espaços iniciais duplicados. */
export function paragrafosParaLeitura(texto: string): string[] {
  return texto
    .split('\n')
    .map((paragrafo) => paragrafo.trim())
    .filter((paragrafo) => paragrafo.length > 0)
}

export function rotuloTipo(tipo: Redacao['tipo']): string {
  return tipo === 'esqueleto_guiado' ? 'Esqueleto' : 'Redação'
}

export function notaDaRedacao(
  redacao: Redacao,
  correcoes: Correcao[],
): { valor: number; alvo: number } | null {
  if (correcoes.length === 0) return null
  const ordenadas = [...correcoes].sort(
    (a, b) => Date.parse(b.atualizado_em) - Date.parse(a.atualizado_em),
  )
  const referencia = ordenadas.find((c) => c.status === 'final') ?? ordenadas[0]
  if (redacao.tipo === 'esqueleto_guiado') {
    return referencia.parcial_esqueleto === null
      ? null
      : { valor: referencia.parcial_esqueleto, alvo: 600 }
  }
  return referencia.total === null ? null : { valor: referencia.total, alvo: 1000 }
}

/** Subtítulo das linhas do hub (`Redação · 24/12`, `Esqueleto · 24/12`). */
export function subtituloRedacao(redacao: Redacao): string {
  const tipo = rotuloTipo(redacao.tipo)
  const data =
    redacao.status === 'rascunho'
      ? redacao.atualizado_em
      : (redacao.enviada_em ?? redacao.atualizado_em ?? redacao.criado_em)
  return `${tipo} · ${dataCurta(data)}`
}

const ROTULO_EDICAO: Record<EdicaoPropostaRedacao, string> = {
  regular: 'ENEM Regular',
  reaplicacao: 'ENEM Reaplicação',
  apostila: 'Apostila',
}

export function rotuloEdicao(edicao: EdicaoPropostaRedacao): string {
  return ROTULO_EDICAO[edicao]
}

export function subtituloProposta(proposta: PropostaRedacao): string {
  const edicao = rotuloEdicao(proposta.edicao)
  return proposta.edicao === 'apostila' ? edicao : `${edicao} · ${proposta.ano}`
}

export const EDICOES_FILTRO: EdicaoPropostaRedacao[] = ['regular', 'reaplicacao', 'apostila']

/** Nenhum chip ou todos os três = todo o acervo. */
export function filtrarPropostas(
  propostas: PropostaRedacao[],
  selecionadas: ReadonlySet<EdicaoPropostaRedacao>,
  busca: string,
): PropostaRedacao[] {
  const termo = busca.trim().toLowerCase()
  const todas = selecionadas.size === 0 || selecionadas.size === EDICOES_FILTRO.length
  return propostas.filter((proposta) => {
    if (!todas && !selecionadas.has(proposta.edicao)) return false
    if (!termo) return true
    return (
      proposta.titulo.toLowerCase().includes(termo) ||
      String(proposta.ano).includes(termo)
    )
  })
}

export function pluralPropostas(total: number): string {
  return `${total} proposta${total === 1 ? '' : 's'}`
}
