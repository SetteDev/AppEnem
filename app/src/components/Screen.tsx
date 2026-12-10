import { findRoute, type RouteId } from '../nav/routes'
import { Button } from './Button'
import './Screen.css'

type Props = {
  routeId: RouteId
  onOpenSheet: () => void
  onOpenSettings: () => void
  onSetDirty: (value: boolean) => void
}

export function Screen({ routeId, onOpenSheet, onOpenSettings, onSetDirty }: Props) {
  const route = findRoute(routeId)

  return (
    <section className="screen screen__enter" aria-labelledby="screen-title">
      <h1 className="screen__title" id="screen-title">
        {route.title}
      </h1>

      {routeId === 'inicio' ? (
        <div className="screen__actions screen__actions--shortcuts">
          <Button variant="secondary" onClick={onOpenSettings}>
            Configurações
          </Button>
        </div>
      ) : null}

      <p className="screen__placeholder">
        Conteúdo em construção — casca da Fase 2.3a.
      </p>

      <div className="screen__test">
        <p className="screen__test-label">Controles de teste da casca</p>
        <div className="screen__actions screen__actions--stack">
          <Button variant="secondary" onClick={onOpenSheet}>
            Abrir folha
          </Button>
          <Button variant="secondary" onClick={() => onSetDirty(true)}>
            Marcar entrada não salva
          </Button>
          <Button variant="secondary" onClick={() => onSetDirty(false)}>
            Limpar entrada não salva
          </Button>
        </div>
      </div>
    </section>
  )
}
