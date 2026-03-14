import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { TradeProvider } from './context/TradeContext'
import { ToastProvider } from './context/ToastContext'
import { appTheme } from './theme'

const AppRouter = typeof window !== 'undefined' && window.desktopAPI ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <AuthProvider>
        <TradeProvider>
          <ToastProvider>
            <AppRouter>
              <App />
            </AppRouter>
          </ToastProvider>
        </TradeProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
