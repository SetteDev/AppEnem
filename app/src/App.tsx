import { BottomNav } from './components/BottomNav'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Screen } from './components/Screen'
import { Sheet } from './components/Sheet'
import { useNavigation } from './nav/useNavigation'
import './App.css'

const TEST_SHEET = 'folha-teste'

function App() {
  const nav = useNavigation()
  const sheetOpen = nav.overlays.includes(TEST_SHEET)

  return (
    <div className="app-shell">
      <main className="app-content">
        <Screen
          key={nav.current}
          routeId={nav.current}
          onOpenSheet={() => nav.openOverlay(TEST_SHEET)}
          onOpenSettings={() => nav.navigate('configuracoes')}
          onSetDirty={nav.setUnsavedChanges}
        />
      </main>

      <BottomNav current={nav.current} onSelect={nav.navigate} />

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
