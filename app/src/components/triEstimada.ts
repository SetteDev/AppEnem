/**
 * Estimativa de TRI por área para a Conclusão da Prova Inteira.
 *
 * O acervo ainda não guarda os parâmetros dos itens (dificuldade,
 * discriminação e acerto casual), então a nota é uma aproximação a partir da
 * proporção de acertos da área (acertos + chute certo), convertida por uma
 * curva logística. As médias por área são as divulgadas pelo INEP para o ENEM
 * 2023; as escalas foram calibradas para reproduzir a ordem de grandeza da
 * referência visual do dono (ex.: 33/45 em Linguagens ≈ 648,2).
 *
 * Enquanto o acervo real não trouxer os parâmetros dos itens, o valor é sempre
 * apresentado como "TRI estimada" e nunca como nota oficial.
 */
type ParametrosTri = {
  media: number
  escala: number
}

const PARAMETROS_POR_AREA: Record<string, ParametrosTri> = {
  Linguagens: { media: 516.2, escala: 130.5 },
  'Ciências Humanas': { media: 522.0, escala: 234.4 },
  'Ciências da Natureza': { media: 497.4, escala: 155.0 },
  Matemática: { media: 534.9, escala: 160.0 },
}

const PARAMETROS_PADRAO: ParametrosTri = { media: 500.0, escala: 160.0 }

/**
 * Nota estimada de 0 a 1000 para uma área. Retorna `null` quando não há
 * acertos (nenhuma evidência de proficiência) ou nenhuma questão válida.
 */
export function estimarTri(
  disciplina: string,
  acertos: number,
  total: number,
): number | null {
  if (total <= 0 || acertos <= 0) return null
  const parametros = PARAMETROS_POR_AREA[disciplina] ?? PARAMETROS_PADRAO
  const proporcao = Math.min(0.995, Math.max(0.005, acertos / total))
  const logito = Math.log(proporcao / (1 - proporcao))
  const nota = parametros.media + parametros.escala * logito
  return Math.round(Math.min(1000, Math.max(0, nota)) * 10) / 10
}

/** Formata a nota estimada com uma casa decimal e vírgula (648,2). */
export function formatarTri(valor: number | null): string {
  if (valor === null) return '—'
  return valor.toFixed(1).replace('.', ',')
}
