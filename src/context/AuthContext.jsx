import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContextCore'

const LOCAL_CREDENTIALS_KEY = 'trade-management-local-credentials'
const LOCAL_SESSION_KEY = 'trade-management-local-session'

const LEGACY_DEFAULT_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
}

const LOCAL_DEFAULT_CREDENTIALS = {
  username: 'twaritaenterprises81@gmail.com',
  password: 'Twarita$5609',
}

const getDesktopAPI = () => {
  if (typeof window === 'undefined') {
    return null
  }

  return window.desktopAPI ?? null
}

const ensureLocalCredentials = () => {
  if (typeof window === 'undefined') {
    return LOCAL_DEFAULT_CREDENTIALS
  }

  try {
    const existing = window.localStorage.getItem(LOCAL_CREDENTIALS_KEY)
    if (existing) {
      const parsed = JSON.parse(existing)
      if (parsed?.username && parsed?.password) {
        const parsedCredentials = {
          username: String(parsed.username),
          password: String(parsed.password),
        }

        const isLegacyDefaultCredentials =
          parsedCredentials.username === LEGACY_DEFAULT_CREDENTIALS.username &&
          parsedCredentials.password === LEGACY_DEFAULT_CREDENTIALS.password

        if (isLegacyDefaultCredentials) {
          window.localStorage.setItem(
            LOCAL_CREDENTIALS_KEY,
            JSON.stringify(LOCAL_DEFAULT_CREDENTIALS),
          )

          return LOCAL_DEFAULT_CREDENTIALS
        }

        return parsedCredentials
      }
    }
  } catch {
    // Ignore malformed local credentials and restore defaults.
  }

  window.localStorage.setItem(
    LOCAL_CREDENTIALS_KEY,
    JSON.stringify(LOCAL_DEFAULT_CREDENTIALS),
  )

  return LOCAL_DEFAULT_CREDENTIALS
}

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [dataPaths, setDataPaths] = useState(null)

  const isDesktop = Boolean(getDesktopAPI())

  useEffect(() => {
    let isUnmounted = false

    const hydrateSession = async () => {
      const desktopAPI = getDesktopAPI()

      if (desktopAPI) {
        try {
          const [session, paths] = await Promise.all([
            desktopAPI.getSession(),
            desktopAPI.getDataPaths(),
          ])

          if (isUnmounted) return

          setIsAuthenticated(Boolean(session?.authenticated))
          setUsername(session?.username ?? '')
          setDataPaths(paths ?? null)
        } catch {
          if (isUnmounted) return
          setIsAuthenticated(false)
          setUsername('')
        } finally {
          if (!isUnmounted) {
            setIsCheckingSession(false)
          }
        }

        return
      }

      const localCredentials = ensureLocalCredentials()
      const localSession = window.localStorage.getItem(LOCAL_SESSION_KEY)

      if (!isUnmounted) {
        const authenticated = localSession === localCredentials.username
        setIsAuthenticated(authenticated)
        setUsername(authenticated ? localCredentials.username : '')
        setIsCheckingSession(false)
      }
    }

    hydrateSession()

    return () => {
      isUnmounted = true
    }
  }, [])

  const login = async (nextUsername, nextPassword) => {
    const usernameValue = String(nextUsername ?? '').trim()
    const passwordValue = String(nextPassword ?? '')

    if (!usernameValue || !passwordValue) {
      return {
        success: false,
        message: 'Username and password are required.',
      }
    }

    const desktopAPI = getDesktopAPI()

    if (desktopAPI) {
      try {
        const result = await desktopAPI.login({
          username: usernameValue,
          password: passwordValue,
        })

        if (result?.success) {
          setIsAuthenticated(true)
          setUsername(result.username ?? usernameValue)
        }

        return result
      } catch {
        return {
          success: false,
          message: 'Failed to login. Please try again.',
        }
      }
    }

    const localCredentials = ensureLocalCredentials()

    if (
      usernameValue !== localCredentials.username ||
      passwordValue !== localCredentials.password
    ) {
      return {
        success: false,
        message: 'Invalid username or password.',
      }
    }

    window.localStorage.setItem(LOCAL_SESSION_KEY, usernameValue)
    setIsAuthenticated(true)
    setUsername(usernameValue)

    return {
      success: true,
      username: usernameValue,
    }
  }

  const logout = async () => {
    const desktopAPI = getDesktopAPI()

    if (desktopAPI) {
      try {
        await desktopAPI.logout()
      } catch {
        // Even when desktop logout fails, clear renderer-side state.
      }
    } else if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LOCAL_SESSION_KEY)
    }

    setIsAuthenticated(false)
    setUsername('')
  }

  const value = useMemo(() => {
    return {
      isAuthenticated,
      username,
      isCheckingSession,
      isDesktop,
      dataPaths,
      login,
      logout,
    }
  }, [dataPaths, isAuthenticated, isCheckingSession, isDesktop, username])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
