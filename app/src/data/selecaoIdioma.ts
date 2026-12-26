import type { IdiomaEstrangeiro, Questao } from './types'

/**
 * Seleciona uma linha por posição da prova (docs/dados-e-acervo.md):
 * se a posição tem versão estrangeira, fica a linha do idioma escolhido
 * (`en` ou `es`); senão, a linha `pt`. Nunca filtra a lista inteira por idioma.
 */
export function selecionarUmaPorPosicao(
  lista: readonly Questao[],
  idioma: IdiomaEstrangeiro,
): Questao[] {
  const grupos = new Map<string, Questao[]>()
  for (const questao of lista) {
    const chave = `${questao.ano}|${questao.edicao}|${questao.variante_chave}`
    const grupo = grupos.get(chave)
    if (grupo) grupo.push(questao)
    else grupos.set(chave, [questao])
  }

  const selecionadas: Questao[] = []
  for (const grupo of grupos.values()) {
    const escolhida =
      grupo.find((questao) => questao.idioma_texto === idioma) ??
      grupo.find((questao) => questao.idioma_texto === 'pt') ??
      grupo[0]
    if (escolhida) selecionadas.push(escolhida)
  }
  return selecionadas
}
