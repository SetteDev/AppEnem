import type { RouteId } from '../nav/routes'
import type { BackHandler } from '../nav/useNavigation'
import { CadernoDeErros } from './CadernoDeErros'
import { Configuracoes } from './Configuracoes'
import { Estudo } from './Estudo'
import { Inicio } from './Inicio'
import { ProvaInteira } from './ProvaInteira'
import { Redacao } from './Redacao'
import './Screen.css'

type Props = {
  routeId: RouteId
  onNavigate: (id: RouteId) => void
  onBack: () => void
  onSessionModeChange?: (routeId: RouteId, fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

export function Screen({
  routeId,
  onNavigate,
  onBack,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  if (routeId === 'inicio') {
    return <Inicio onNavigate={onNavigate} />
  }

  if (routeId === 'estudo') {
    return (
      <Estudo
        onNavigate={onNavigate}
        onSessionModeChange={(fullscreen) =>
          onSessionModeChange?.('estudo', fullscreen)
        }
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  if (routeId === 'prova') {
    return (
      <ProvaInteira
        onSessionModeChange={(fullscreen) =>
          onSessionModeChange?.('prova', fullscreen)
        }
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  if (routeId === 'erros') {
    return (
      <CadernoDeErros
        onSessionModeChange={(fullscreen) =>
          onSessionModeChange?.('erros', fullscreen)
        }
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  if (routeId === 'redacao') {
    return (
      <Redacao
        onSessionModeChange={(fullscreen) =>
          onSessionModeChange?.('redacao', fullscreen)
        }
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  return <Configuracoes onBack={onBack} onRegisterBackHandler={onRegisterBackHandler} />
}
