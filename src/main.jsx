import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { TradeProvider } from './context/TradeContext'
import { appTheme } from './theme'

const AppRouter = typeof window !== 'undefined' && window.desktopAPI ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <AuthProvider>
        <TradeProvider>
          <AppRouter>
            <App />
          </AppRouter>
        </TradeProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
