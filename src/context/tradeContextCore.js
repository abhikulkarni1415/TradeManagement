import { createContext, useContext } from 'react'

export const TradeContext = createContext(undefined)

export const useTrade = () => {
  const contextValue = useContext(TradeContext)

  if (!contextValue) {
    throw new Error('useTrade must be used within TradeProvider')
  }

  return contextValue
}