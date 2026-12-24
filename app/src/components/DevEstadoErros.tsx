import { useState } from 'react'
import { getCenarioCaderno, setCenarioCaderno, type CenarioCaderno } from '../data'
import { Button } from './Button'
import './DevEstadoInicio.css'

const CENARIOS: Array<{ id: CenarioCaderno; rotulo: string; descricao: string }> = [
  {
    id: 'populado',
    rotulo: 'Populado',
    descricao: 'Revisões vencidas, sem classificação, próximas e já revisadas.',
  },
  {
    id: 'vazio',
    rotulo: 'Tudo em dia',
    descricao: 'Sem vencidas nem pendências; só próximas e já revisadas.',
  },
]

/** Controle temporário de desenvolvimento, sai com a tela Configurações da 2.3g. */
export function DevEstadoErros() {
  const [cenario, setCenario] = useState<CenarioCaderno>(getCenarioCaderno())

  const ativo = CENARIOS.find((item) => item.id === cenario) ?? CENARIOS[0]

  function escolher(proximo: CenarioCaderno) {
    setCenario(setCenarioCaderno(proximo))
  }

  return (
    <section className="dev-estado" aria-labelledby="dev-erros-title">
      <p className="screen__test-label" id="dev-erros-title">
        Estado da tela Erros (temporário)
      </p>
      <p className="dev-estado__hint">
        Troca os dados falsos do Caderno de Erros. Use a aba Erros para conferir o cenário.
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
