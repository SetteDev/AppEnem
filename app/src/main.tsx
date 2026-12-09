import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dongle/latin-700.css'
import '@fontsource/karla/latin-400.css'
import '@fontsource/karla/latin-700.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
