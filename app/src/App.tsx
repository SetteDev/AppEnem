import { BottomNav } from './components/BottomNav'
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
        <Sheet title="Folha de teste" onClose={() => nav.closeOverlay(TEST_SHEET)}>
          <p className="sheet__body">
            O botão voltar do Android fecha esta folha antes de voltar uma tela.
          </p>
        </Sheet>
      ) : null}
    </div>
  )
}

export default App
