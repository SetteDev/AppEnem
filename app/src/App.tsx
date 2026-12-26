import { useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Screen } from './components/Screen'
import { useNavigation } from './nav/useNavigation'
import './App.css'

function App() {
  const nav = useNavigation()
  const [estudoEmSessao, setEstudoEmSessao] = useState(false)
  const [provaEmSessao, setProvaEmSessao] = useState(false)
  const [errosEmLista, setErrosEmLista] = useState(false)
  const [redacaoEmFluxo, setRedacaoEmFluxo] = useState(false)
  const fullscreen =
    (nav.current === 'estudo' && estudoEmSessao) ||
    (nav.current === 'prova' && provaEmSessao) ||
    (nav.current === 'erros' && errosEmLista) ||
    (nav.current === 'redacao' && redacaoEmFluxo) ||
    nav.current === 'configuracoes'

  return (
    <div className={`app-shell${fullscreen ? ' app-shell--fullscreen' : ''}`}>
      <main className="app-content">
        <Screen
          key={nav.current}
          routeId={nav.current}
          onNavigate={nav.navigate}
          onBack={() => {
            nav.back()
          }}
          onSessionModeChange={(routeId, ativo) => {
            if (routeId === 'estudo') setEstudoEmSessao(ativo)
            else if (routeId === 'prova') setProvaEmSessao(ativo)
            else if (routeId === 'erros') setErrosEmLista(ativo)
            else if (routeId === 'redacao') setRedacaoEmFluxo(ativo)
          }}
          onRegisterBackHandler={nav.setBackHandler}
        />
      </main>

      {!fullscreen ? <BottomNav current={nav.current} onSelect={nav.navigate} /> : null}

      {nav.pendingExit ? (
        <ConfirmDialog
          title="Sair do app?"
          message="Deseja fechar o aplicativo?"
          confirmLabel="Sair"
          cancelLabel="Cancelar"
          onConfirm={nav.confirmExit}
          onCancel={nav.cancelExit}
        />
      ) : null}
    </div>
  )
}

export default App
