import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { startReveal } from './components/reveal.js'

startReveal()
try { sessionStorage.removeItem('pl-reload') } catch { /* storage blocked */ } // it arrived: index.html may start over again another time

// /logo-flow (alias /logo-setup): the logo study run on its own page; everything else is the app as before
const LogoFlow = lazy(() => import('./logo-flow/LogoFlow.jsx'))
const route = window.location.pathname.replace(/\/+$/, '')
const isLogoFlow = route === '/logo-flow' || route === '/logo-setup'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isLogoFlow ? <Suspense fallback={null}><LogoFlow /></Suspense> : <App />}
  </StrictMode>,
)
