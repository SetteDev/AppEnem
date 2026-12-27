let scrollProgressoSalvo = 0

export function lerScrollProgresso(): number {
  return scrollProgressoSalvo
}

export function salvarScrollProgresso(valor: number): void {
  scrollProgressoSalvo = valor
}

export function zerarScrollProgresso(): void {
  scrollProgressoSalvo = 0
}
