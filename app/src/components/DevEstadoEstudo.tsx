import { useState } from 'react'
import {
  getAcervoVazioMock,
  getLatenciaMock,
  limparSimulacaoElegibilidade,
  setAcervoVazioMock,
  setLatenciaMock,
  simularAcertoElegibilidade,
} from '../data'
import { Button } from './Button'
import './DevEstadoEstudo.css'

/** Controle temporário de desenvolvimento, sai com a tela Configurações da 2.3g. */
export function DevEstadoEstudo() {
  const [estado, setEstado] = useState(() => ({
    latencia: getLatenciaMock(),
    vazio: getAcervoVazioMock(),
  }))
  const [simulacao, setSimulacao] = useState<string | null>(null)

  function aplicar(proximo: { latencia: number; vazio: boolean }) {
    setLatenciaMock(proximo.latencia)
    setAcervoVazioMock(proximo.vazio)
    setEstado(proximo)
  }

  async function simularAcerto(questaoId: string, chutei: boolean) {
    await simularAcertoElegibilidade(questaoId, chutei)
    setSimulacao(
      chutei
        ? '2023-008 (Literatura) acertada COM chute: continua elegível no Estudo.'
        : '2023-003 (Língua Portuguesa) acertada SEM chute: sai das novas sessões do Estudo.',
    )
  }

  function limparSimulacao() {
    limparSimulacaoElegibilidade()
    setSimulacao('Simulações de elegibilidade removidas.')
  }

  const resumo = [
    estado.latencia > 0 ? `latência ${estado.latencia} ms` : 'sem latência',
    estado.vazio ? 'buscas com filtro vazias' : 'buscas com filtro normais',
  ].join(' · ')

  return (
    <section className="dev-estudo" aria-labelledby="dev-estudo-title">
      <p className="screen__test-label" id="dev-estudo-title">
        Estados da tela Estudo (temporário)
      </p>
      <p className="dev-estudo__hint">
        Liga os casos de verificação e volte à aba Estudo para conferir (a tela recarrega a cada
        troca de aba).
      </p>
      <div className="dev-estudo__options">
        <Button
          variant="secondary"
          aria-pressed={estado.latencia > 0}
          onClick={() =>
            aplicar({ latencia: estado.latencia > 0 ? 0 : 1400, vazio: estado.vazio })
          }
        >
          Carregando (skeleton)
        </Button>
        <Button
          variant="secondary"
          aria-pressed={estado.vazio}
          onClick={() =>
            aplicar({ latencia: estado.latencia, vazio: !estado.vazio })
          }
        >
          Filtro sem resultado
        </Button>
        <Button
          variant="secondary"
          aria-pressed={false}
          onClick={() => aplicar({ latencia: 0, vazio: false })}
        >
          Restaurar
        </Button>
      </div>
      <p className="dev-estudo__current" role="status">
        Acervo falso: <strong>{resumo}</strong>. Em branco não está ligado, então "Carregando" e
        "Filtro sem resultado" ficam com o botão sem pressionar.
      </p>

      <p className="screen__test-label">Elegibilidade do Estudo (temporário)</p>
      <p className="dev-estudo__hint">
        Simula acertos em questões livres de fixtures para conferir a regra sem precisar acertar
        uma questão de exemplo. Volte à aba Estudo depois de cada toque.
      </p>
      <div className="dev-estudo__options">
        <Button
          variant="secondary"
          onClick={() => void simularAcerto('2023-003', false)}
        >
          Acerto sem chute · 2023-003 (L. Portuguesa)
        </Button>
        <Button
          variant="secondary"
          onClick={() => void simularAcerto('2023-008', true)}
        >
          Acerto com chute · 2023-008 (Literatura)
        </Button>
        <Button variant="secondary" onClick={limparSimulacao}>
          Limpar simulações
        </Button>
      </div>
      {simulacao ? (
        <p className="dev-estudo__current" role="status">
          {simulacao}
        </p>
      ) : null}
    </section>
  )
}
