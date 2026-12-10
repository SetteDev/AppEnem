import { findRoute, type RouteId } from '../nav/routes'
import { Button } from './Button'
import { GearIcon } from './icons'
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
    <section className="screen" aria-label={route.title}>
      {routeId === 'inicio' ? (
        <div className="screen__header">
          <Button
            variant="secondary"
            className="screen__settings"
            aria-label="Configurações"
            onClick={onOpenSettings}
          >
            <GearIcon filled={false} />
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
