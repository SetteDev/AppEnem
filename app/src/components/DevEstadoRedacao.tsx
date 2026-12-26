import { useState } from 'react'
import { getCenarioRedacao, setCenarioRedacao, type CenarioRedacao } from '../data'
import { Button } from './Button'
import './DevEstadoInicio.css'

const CENARIOS: Array<{ id: CenarioRedacao; rotulo: string; descricao: string }> = [
  { id: 'populado', rotulo: 'Populado', descricao: 'Rascunhos, corrigidas e Radar disponíveis.' },
  { id: 'vazio', rotulo: 'Vazio', descricao: 'Nenhuma redação criada ainda.' },
  { id: 'divergencia_simples', rotulo: 'Divergência simples', descricao: 'Desempate numa competência.' },
  { id: 'divergencia_multipla', rotulo: 'Divergência múltipla', descricao: 'Desempate em duas competências.' },
  { id: 'carregando_desempate', rotulo: 'Carregando desempate', descricao: 'Correção ainda em curso.' },
  { id: 'parcial_2de3', rotulo: 'Parcial 2 de 3', descricao: 'Um corretor falhou na banca.' },
  { id: 'parcial_1de2', rotulo: 'Parcial 1 de 2', descricao: 'Falta um corretor principal.' },
]

/** Controle temporário de desenvolvimento, sai com a tela Configurações da 2.3g. */
export function DevEstadoRedacao() {
  const [cenario, setCenario] = useState<CenarioRedacao>(getCenarioRedacao())

  const ativo = CENARIOS.find((item) => item.id === cenario) ?? CENARIOS[0]

  function escolher(proximo: CenarioRedacao) {
    setCenario(setCenarioRedacao(proximo))
  }

  return (
    <section className="dev-estado" aria-labelledby="dev-redacao-title">
      <p className="screen__test-label" id="dev-redacao-title">
        Estado da tela Redação (temporário)
      </p>
      <p className="dev-estado__hint">
        Troca os dados falsos da Redação. Use a aba Redação para conferir o cenário.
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
