import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/syne/index.css'
import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import 'lenis/dist/lenis.css'
import './index.css'
import './motion.css'
import App from './App.tsx'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root was not found')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
