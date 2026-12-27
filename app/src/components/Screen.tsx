import type { NavigationTarget, RouteId } from '../nav/routes'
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
  target?: NavigationTarget | null
  onTargetConsumed?: () => void
  onNavigate: (id: RouteId, target?: NavigationTarget) => void
  onBack: () => void
  onSessionModeChange?: (routeId: RouteId, fullscreen: boolean) => void
  onRegisterBackHandler?: (handler: BackHandler | null) => void
}

export function Screen({
  routeId,
  target,
  onTargetConsumed,
  onNavigate,
  onBack,
  onSessionModeChange,
  onRegisterBackHandler,
}: Props) {
  if (routeId === 'inicio') {
    return (
      <Inicio
        onNavigate={onNavigate}
        telaInicial={target?.tipo === 'inicio_progresso' ? 'progresso' : null}
        onAlvoConsumido={onTargetConsumed}
        onSessionModeChange={(fullscreen) =>
          onSessionModeChange?.('inicio', fullscreen)
        }
        onRegisterBackHandler={onRegisterBackHandler}
      />
    )
  }

  if (routeId === 'estudo') {
    return (
      <Estudo
        onNavigate={onNavigate}
        alvoSessaoId={target?.tipo === 'estudo_sessao' ? target.sessaoId : null}
        alvoNovaSessao={
          target?.tipo === 'estudo_nova_sessao'
            ? { subareas: target.subareas ?? [], origem: target.origem }
            : null
        }
        onAlvoConsumido={onTargetConsumed}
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
        alvoSessaoId={target?.tipo === 'prova_sessao' ? target.sessaoId : null}
        onAlvoConsumido={onTargetConsumed}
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
        alvoRevisao={
          target?.tipo === 'erros_revisar_vencidas'
            ? { tipo: 'vencidas', origem: target.origem }
            : target?.tipo === 'erros_revisar_questao'
              ? {
                  tipo: 'questao',
                  questaoId: target.questaoId,
                  origem: target.origem,
                }
              : null
        }
        origemInicioProgresso={
          target?.tipo === 'erros_caderno' && target.origem === 'inicio_progresso'
        }
        onAlvoConsumido={onTargetConsumed}
        onNavigate={onNavigate}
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
