import { useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Screen } from './components/Screen'
import { Sheet } from './components/Sheet'
import { useNavigation } from './nav/useNavigation'
import './App.css'

const TEST_SHEET = 'folha-teste'

function App() {
  const nav = useNavigation()
  const [estudoEmSessao, setEstudoEmSessao] = useState(false)
  const sheetOpen = nav.overlays.includes(TEST_SHEET)
  const fullscreen = nav.current === 'estudo' && estudoEmSessao

  return (
    <div className={`app-shell${fullscreen ? ' app-shell--fullscreen' : ''}`}>
      <main className="app-content">
        <Screen
          key={nav.current}
          routeId={nav.current}
          onOpenSheet={() => nav.openOverlay(TEST_SHEET)}
          onSetDirty={nav.setUnsavedChanges}
          onNavigate={nav.navigate}
          onSessionModeChange={setEstudoEmSessao}
          onRegisterBackHandler={nav.setBackHandler}
        />
      </main>

      {!fullscreen ? <BottomNav current={nav.current} onSelect={nav.navigate} /> : null}

      {sheetOpen ? (
        <Sheet
          title="Folha de teste"
          closeSignal={nav.closeRequest}
          onClose={() => nav.closeOverlay(TEST_SHEET)}
        >
          <p className="sheet__body">
            O botão voltar do Android fecha esta folha antes de voltar uma tela.
          </p>
        </Sheet>
      ) : null}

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
