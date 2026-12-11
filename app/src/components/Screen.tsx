import { findRoute, type RouteId } from '../nav/routes'
import { Button } from './Button'
import { Inicio } from './Inicio'
import './Screen.css'

type Props = {
  routeId: RouteId
  onOpenSheet: () => void
  onSetDirty: (value: boolean) => void
  onNavigate: (id: RouteId) => void
}

export function Screen({ routeId, onOpenSheet, onSetDirty, onNavigate }: Props) {
  const route = findRoute(routeId)

  if (routeId === 'inicio') {
    return <Inicio onNavigate={onNavigate} />
  }

  return (
    <section className="screen" aria-label={route.title}>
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
