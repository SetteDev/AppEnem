import { useState } from 'react'
import { aplicarCenarioInicio, getCenarioInicio, type CenarioInicio } from '../data'
import { Button } from './Button'
import './DevEstadoInicio.css'

const CENARIOS: Array<{ id: CenarioInicio; rotulo: string; descricao: string }> = [
  {
    id: 'vazio',
    rotulo: 'Vazia',
    descricao: 'Sem revisões vencidas e sem sessões abertas.',
  },
  {
    id: 'normal',
    rotulo: 'Normal',
    descricao: 'Revisões vencidas do Caderno e uma sessão de estudo.',
  },
  {
    id: 'cheio',
    rotulo: 'Cheia',
    descricao: 'Revisões vencidas do Caderno e duas sessões abertas.',
  },
]

/** Controle temporário de desenvolvimento, sai com a tela Configurações da 2.3g. */
export function DevEstadoInicio() {
  const [cenario, setCenario] = useState<CenarioInicio>(getCenarioInicio())

  const ativo = CENARIOS.find((item) => item.id === cenario) ?? CENARIOS[1]

  function escolher(proximo: CenarioInicio) {
    setCenario(aplicarCenarioInicio(proximo))
  }

  return (
    <section className="dev-estado" aria-labelledby="dev-estado-title">
      <p className="screen__test-label" id="dev-estado-title">
        Estado da tela Início (temporário)
      </p>
      <p className="dev-estado__hint">
        Troca os dados falsos. Use a aba Início para conferir o cenário escolhido.
      </p>
      <div className="dev-estado__options">
        {CENARIOS.map((item) => (
          <Button
            key={item.id}
            variant="secondary"
            aria-pressed={cenario === item.id}
            onClick={() => escolher(item.id)}
          >
            {item.rotulo}
          </Button>
        ))}
      </div>
      <p className="dev-estado__current" role="status">
        Cenário ativo: <strong>{ativo.rotulo}</strong>. {ativo.descricao}
      </p>
    </section>
  )
}
