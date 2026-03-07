import { createContext, useContext } from 'react'

export const AuthContext = createContext(undefined)

export const useAuth = () => {
  const contextValue = useContext(AuthContext)

  if (!contextValue) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return contextValue
}