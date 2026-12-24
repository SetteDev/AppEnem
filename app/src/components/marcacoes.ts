import type { MarcacaoErro } from '../data'

export const MARCACOES: MarcacaoErro[] = [
  'Atenção/Conta',
  'Conteúdo',
  'Distrator/Interpretação',
]

export const CARENCIA_CURTA_DIAS = 10
export const CARENCIA_LONGA_DIAS = 21

const DIA_MS = 86400000

/** Maior carência entre as marcações atuais (10 d só Atenção/Conta; 21 d com Conteúdo/Distrator). */
export function carenciaDe(marcacoes: readonly string[]): number {
  if (marcacoes.length === 0) return CARENCIA_CURTA_DIAS
  return Math.max(
    ...marcacoes.map((marcacao) =>
      marcacao === 'Conteúdo' || marcacao === 'Distrator/Interpretação'
        ? CARENCIA_LONGA_DIAS
        : CARENCIA_CURTA_DIAS,
    ),
  )
}

/** Próxima revisão recalculada a partir da última resposta (nunca de "agora"). */
export function proximaRevisaoEm(ultimaRespostaEm: string, carenciaDias: number): string {
  const base = Date.parse(ultimaRespostaEm)
  const inicio = Number.isNaN(base) ? Date.now() : base
  return new Date(inicio + carenciaDias * DIA_MS).toISOString()
}
