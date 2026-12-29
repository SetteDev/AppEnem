import './ClassificacaoConcluida.css'

type Props = {
  total: number
  onVoltar: () => void
}

export function ClassificacaoConcluida({ total, onVoltar }: Props) {
  const texto =
    total === 1
      ? '1 erro classificado e movido para a fila de revisão.'
      : `${total} erros classificados e movidos para a fila de revisão.`

  return (
    <div className="classificacao-concluida">
      <main className="classificacao-concluida__body">
        <div className="classificacao-concluida__card" role="status">
          <span className="classificacao-concluida__icon">
            <svg
              viewBox="0 0 24 24"
              className="classificacao-concluida__check"
              aria-hidden="true"
              focusable="false"
            >
              <path
                className="classificacao-concluida__check-traco"
                pathLength={1}
                d="m5.5 12.5 4.2 4.2 8.8-9.2"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1 className="classificacao-concluida__title">Classificação concluída</h1>
          <p className="classificacao-concluida__text">{texto}</p>
        </div>
      </main>

      <footer className="classificacao-concluida__footer">
        <button
          type="button"
          className="classificacao-concluida__button"
          onClick={onVoltar}
        >
          Voltar ao Caderno de Erros
        </button>
      </footer>
    </div>
  )
}
