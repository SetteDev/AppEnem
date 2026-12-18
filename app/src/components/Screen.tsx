import { findRoute, type RouteId } from '../nav/routes'
import type { BackHandler } from '../nav/useNavigation'
import { Button } from './Button'
import { DevEstadoEstudo } from './DevEstadoEstudo'
import { DevEstadoInicio } from './DevEstadoInicio'
import { Estudo } from './Estudo'
import { Inicio } from './Inicio'
import './Screen.css'

type Props = {
  routeId: RouteId
  onOpenSheet: () => void
  onSetDirty: (value: boolean) => void
  onNavigate: (id: RouteId) => void
  onSessionModeChange?: (fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

export function Screen({
  routeId,
  onOpenSheet,
  onSetDirty,
  onNavigate,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  const route = findRoute(routeId)

  if (routeId === 'inicio') {
    return <Inicio onNavigate={onNavigate} />
  }

  if (routeId === 'estudo') {
    return (
      <Estudo
        onNavigate={onNavigate}
        onSessionModeChange={onSessionModeChange}
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  return (
    <section className="screen" aria-label={route.title}>
      <p className="screen__placeholder">
        Conteúdo em construção — casca da Fase 2.3a.
      </p>

      {routeId === 'configuracoes' ? (
        <>
          <DevEstadoInicio />
          <DevEstadoEstudo />
        </>
      ) : null}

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
