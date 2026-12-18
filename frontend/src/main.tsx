import AccessGate from './components/AccessGate';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {import.meta.env.PROD ? (
          <AccessGate>
            <App />
          </AccessGate>
        ) : (
          <App />
        )}
  </StrictMode>,
)
