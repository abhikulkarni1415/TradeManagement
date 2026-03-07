import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { useAuth } from './context/authContextCore'
import CompanyPage from './pages/CompanyPage'
import DashboardPage from './pages/DashboardPage'
import JcbPage from './pages/JcbPage'
import LoginPage from './pages/LoginPage'
import TransportPage from './pages/TransportPage'

const App = () => {
  const { isAuthenticated, isCheckingSession } = useAuth()

  if (isCheckingSession) {
    return null
  }

  const renderProtectedPage = (page) => {
    if (!isAuthenticated) {
      return <Navigate replace to="/login" />
    }

    return <AppLayout>{page}</AppLayout>
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate replace to={isAuthenticated ? '/dashboard' : '/login'} />}
      />
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate replace to="/dashboard" /> : <LoginPage />
        }
      />
      <Route path="/dashboard" element={renderProtectedPage(<DashboardPage />)} />
      <Route path="/company" element={renderProtectedPage(<CompanyPage />)} />
      <Route path="/jcb" element={renderProtectedPage(<JcbPage />)} />
      <Route path="/transport" element={renderProtectedPage(<TransportPage />)} />
      <Route
        path="*"
        element={<Navigate replace to={isAuthenticated ? '/dashboard' : '/login'} />}
      />
    </Routes>
  )
}

export default App
