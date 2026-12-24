import type { DiaProva } from './provaInteiraFormat'

/** Rótulo visual do dia da prova com o sinal de grau (`°`, U+00B0). */
export function DiaLabel({ dia }: { dia: DiaProva }) {
  return <>{dia}° dia</>
}

export function TituloProva({ ano, dia }: { ano: number | null; dia: DiaProva }) {
  return (
    <>
      {ano !== null ? `ENEM ${ano}` : 'Prova Inteira'} · <DiaLabel dia={dia} />
    </>
  )
}
