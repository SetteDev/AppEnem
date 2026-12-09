import { useEffect, useState } from 'react'
import './App.css'

type Insets = {
  top: number
  right: number
  bottom: number
  left: number
}

function readInsets(): Insets {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal)'
  document.body.appendChild(probe)

  const style = getComputedStyle(probe)
  const insets = {
    top: parseFloat(style.paddingTop) || 0,
    right: parseFloat(style.paddingRight) || 0,
    bottom: parseFloat(style.paddingBottom) || 0,
    left: parseFloat(style.paddingLeft) || 0,
  }

  probe.remove()
  return insets
}

function App() {
  const [insets, setInsets] = useState<Insets>({ top: 0, right: 0, bottom: 0, left: 0 })

  useEffect(() => {
    const updateInsets = () => setInsets(readInsets())
    const frame = requestAnimationFrame(updateInsets)

    updateInsets()
    window.addEventListener('resize', updateInsets)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', updateInsets)
    }
  }, [])

  return (
    <div className="app-shell">
      <main className="safe-frame" aria-labelledby="screen-title">
        <header>
          <p className="eyebrow">Fase 2.1 · APK de teste</p>
          <h1 id="screen-title">Área segura</h1>
          <p className="intro">
            O retângulo mostra o conteúdo recuado das barras do sistema.
          </p>
        </header>

        <section className="inset-card" aria-labelledby="inset-title">
          <h2 id="inset-title">Insets atuais</h2>
          <dl aria-live="polite">
            <div>
              <dt>Superior</dt>
              <dd>{Math.round(insets.top)} px</dd>
            </div>
            <div>
              <dt>Inferior</dt>
              <dd>{Math.round(insets.bottom)} px</dd>
            </div>
            <div>
              <dt>Esquerdo</dt>
              <dd>{Math.round(insets.left)} px</dd>
            </div>
            <div>
              <dt>Direito</dt>
              <dd>{Math.round(insets.right)} px</dd>
            </div>
          </dl>
        </section>

        <p className="test-note">
          Verifique a navegação por gestos e por três botões. O fundo ocupa a tela inteira;
          textos e bordas permanecem fora das barras.
        </p>
      </main>
    </div>
  )
}

export default App
