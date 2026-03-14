import { useEffect, useMemo, useState } from 'react'
import {
  calculateCurrentBalance,
  calculateRemaining,
  calculateTotalCost,
  recalculateEntriesWithBalance,
  toNumber,
} from '../hooks/useTradeCalculations'
import { useAuth } from './authContextCore'
import { TradeContext } from './tradeContextCore'
const STORAGE_KEY = 'trade-management-dashboard-v1'

const ENTITY_KEY_MAP = {
  jcb: 'jcbEntities',
  transport: 'transportEntities',
}

const TRANSPORT_MISC_PATTERN = /\b(fastag|rto)\b/i

const getEntryCategory = (entityType, entry = {}) => {
  const description = entry.description?.trim() ?? ''
  const normalizedCategory = entry.category?.trim() ?? ''

  if (entityType === 'transport' && TRANSPORT_MISC_PATTERN.test(description)) {
    return 'Miscellaneous'
  }

  if (!normalizedCategory) {
    return 'Work'
  }

  if (normalizedCategory.toLowerCase() === 'miscellaneous') {
    return 'Miscellaneous'
  }

  return normalizedCategory
}

const normalizeEntityEntry = (entityType, entry) => {
  return {
    ...entry,
    id: entry.id ?? createId(),
    date: entry.date,
    description: entry.description?.trim() ?? '',
    vehicleNumber: entry.vehicleNumber?.trim() ?? '',
    location: entry.location?.trim() ?? '',
    loadingWeight: toNumber(entry.loadingWeight),
    unloadingWeight: toNumber(entry.unloadingWeight),
    pricePerTon: toNumber(entry.pricePerTon),
    miscellaneousAmount: toNumber(entry.miscellaneousAmount),
    miscellaneousDescription: entry.miscellaneousDescription?.trim() ?? '',
    amount: toNumber(entry.amount),
    category: getEntryCategory(entityType, entry),
  }
}

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const normalizeCompanyDeal = (deal) => {
  const unloadingWeight = toNumber(deal.unloadingWeight ?? deal.materialWeight)
  const rate = toNumber(deal.rate)
  const advancePaid = toNumber(deal.advancePaid)
  const totalCost = calculateTotalCost(unloadingWeight, rate)
  const remaining = calculateRemaining(unloadingWeight, rate, advancePaid)

  return {
    id: deal.id ?? createId(),
    date: deal.date,
    companyName: deal.companyName?.trim() ?? '',
    unloadingWeight,
    materialWeight: unloadingWeight,
    location: deal.location?.trim() ?? '',
    vehicleNumber: deal.vehicleNumber?.trim() ?? '',
    rate,
    totalCost,
    advancePaid,
    remaining,
  }
}

const calculateCustomerRemainingAmount = (totalBalance, advanceAmount) => {
  return toNumber(totalBalance) - toNumber(advanceAmount)
}

const calculateCustomerBalanceInTon = (weightInTon, totalBalance, remainingAmount) => {
  const normalizedWeightInTon = toNumber(weightInTon)
  const normalizedTotalBalance = toNumber(totalBalance)
  const normalizedRemainingAmount = toNumber(remainingAmount)

  if (normalizedWeightInTon <= 0 || normalizedTotalBalance <= 0) {
    return 0
  }

  return (normalizedRemainingAmount / normalizedTotalBalance) * normalizedWeightInTon
}

const normalizeCustomerDeal = (deal) => {
  const weightInTon = toNumber(deal.weightInTon)
  const totalBalance = toNumber(deal.totalBalance)
  const advanceAmount = toNumber(deal.advanceAmount)
  const remainingAmount = calculateCustomerRemainingAmount(totalBalance, advanceAmount)
  const balanceInTon = calculateCustomerBalanceInTon(weightInTon, totalBalance, remainingAmount)

  return {
    id: deal.id ?? createId(),
    date: deal.date,
    customerName: deal.customerName?.trim() ?? '',
    vehicleNumber: deal.vehicleNumber?.trim() ?? '',
    weightInTon,
    totalBalance,
    advanceAmount,
    remainingAmount,
    balanceInTon,
  }
}

const normalizeEntity = (entity, entityType = 'jcb') => {
  const initialBalance = toNumber(entity.initialBalance)
  const normalizedEntries = (entity.entries ?? []).map((entry) =>
    normalizeEntityEntry(entityType, entry),
  )
  const entries = recalculateEntriesWithBalance(initialBalance, normalizedEntries)

  return {
    id: entity.id ?? createId(),
    name: entity.name?.trim() ?? '',
    initialBalance,
    entries,
    currentBalance: calculateCurrentBalance(initialBalance, entries),
  }
}

const normalizeState = (rawState) => {
  const fallbackState = {
    companyDeals: [],
    customerDeals: [],
    jcbEntities: [],
    transportEntities: [],
  }

  if (!rawState || typeof rawState !== 'object') {
    return fallbackState
  }

  return {
    companyDeals: Array.isArray(rawState.companyDeals)
      ? rawState.companyDeals.map(normalizeCompanyDeal)
      : [],
    customerDeals: Array.isArray(rawState.customerDeals)
      ? rawState.customerDeals.map(normalizeCustomerDeal)
      : [],
    jcbEntities: Array.isArray(rawState.jcbEntities)
      ? rawState.jcbEntities.map((entity) => normalizeEntity(entity, 'jcb'))
      : [],
    transportEntities: Array.isArray(rawState.transportEntities)
      ? rawState.transportEntities.map((entity) => normalizeEntity(entity, 'transport'))
      : [],
  }
}

const getDesktopAPI = () => {
  if (typeof window === 'undefined') {
    return null
  }

  return window.desktopAPI ?? null
}

const getBrowserStoredState = () => {
  if (typeof window === 'undefined') {
    return normalizeState(null)
  }

  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY)
    if (!savedData) {
      return normalizeState(null)
    }

    return normalizeState(JSON.parse(savedData))
  } catch {
    return normalizeState(null)
  }
}

const getEntityKey = (entityType) => {
  return ENTITY_KEY_MAP[entityType]
}

export const TradeProvider = ({ children }) => {
  const { isAuthenticated, isCheckingSession } = useAuth()
  const [state, setState] = useState(() => normalizeState(null))
  const [isStateHydrated, setIsStateHydrated] = useState(false)

  useEffect(() => {
    let isUnmounted = false

    const hydrateState = async () => {
      const desktopAPI = getDesktopAPI()

      if (desktopAPI) {
        if (isCheckingSession) {
          return
        }

        if (!isAuthenticated) {
          if (!isUnmounted) {
            setState(normalizeState(null))
            setIsStateHydrated(false)
          }

          return
        }

        try {
          const persistedState = await desktopAPI.readTradeState()

          if (!isUnmounted) {
            setState(normalizeState(persistedState))
            setIsStateHydrated(true)
          }
        } catch {
          if (!isUnmounted) {
            setState(normalizeState(null))
            setIsStateHydrated(true)
          }
        }

        return
      }

      if (!isUnmounted) {
        setState(getBrowserStoredState())
        setIsStateHydrated(true)
      }
    }

    hydrateState()

    return () => {
      isUnmounted = true
    }
  }, [isAuthenticated, isCheckingSession])

  useEffect(() => {
    if (!isStateHydrated) return

    const nextPersistedState = {
      companyDeals: state.companyDeals,
      customerDeals: state.customerDeals,
      jcbEntities: state.jcbEntities,
      transportEntities: state.transportEntities,
    }

    const desktopAPI = getDesktopAPI()
    if (desktopAPI) {
      if (!isAuthenticated) {
        return
      }

      desktopAPI.writeTradeState(nextPersistedState).catch(() => {
        // Keep UI responsive even if file write fails.
      })
      return
    }

    if (typeof window === 'undefined') return

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nextPersistedState),
    )
  }, [isAuthenticated, isStateHydrated, state])

  const addCompanyDeal = (deal) => {
    setState((previousState) => {
      return {
        ...previousState,
        companyDeals: [normalizeCompanyDeal(deal), ...previousState.companyDeals],
      }
    })
  }

  const updateCompanyDeal = (dealId, updatedDeal) => {
    setState((previousState) => {
      return {
        ...previousState,
        companyDeals: previousState.companyDeals.map((deal) => {
          if (deal.id !== dealId) return deal
          return normalizeCompanyDeal({ ...updatedDeal, id: dealId })
        }),
      }
    })
  }

  const deleteCompanyDeal = (dealId) => {
    setState((previousState) => {
      return {
        ...previousState,
        companyDeals: previousState.companyDeals.filter((deal) => deal.id !== dealId),
      }
    })
  }

  const addCustomerDeal = (deal) => {
    setState((previousState) => {
      return {
        ...previousState,
        customerDeals: [normalizeCustomerDeal(deal), ...previousState.customerDeals],
      }
    })
  }

  const updateCustomerDeal = (dealId, updatedDeal) => {
    setState((previousState) => {
      return {
        ...previousState,
        customerDeals: previousState.customerDeals.map((deal) => {
          if (deal.id !== dealId) return deal
          return normalizeCustomerDeal({ ...updatedDeal, id: dealId })
        }),
      }
    })
  }

  const deleteCustomerDeal = (dealId) => {
    setState((previousState) => {
      return {
        ...previousState,
        customerDeals: previousState.customerDeals.filter((deal) => deal.id !== dealId),
      }
    })
  }

  const addEntity = (entityType, entityData) => {
    const entityKey = getEntityKey(entityType)
    if (!entityKey) return

    setState((previousState) => {
      return {
        ...previousState,
        [entityKey]: [
          normalizeEntity({
            ...entityData,
            entries: [],
          }, entityType),
          ...previousState[entityKey],
        ],
      }
    })
  }

  const deleteEntity = (entityType, entityId) => {
    const entityKey = getEntityKey(entityType)
    if (!entityKey) return

    setState((previousState) => {
      return {
        ...previousState,
        [entityKey]: previousState[entityKey].filter((entity) => entity.id !== entityId),
      }
    })
  }

  const addEntityEntry = (entityType, entityId, entryData) => {
    const entityKey = getEntityKey(entityType)
    if (!entityKey) return

    setState((previousState) => {
      return {
        ...previousState,
        [entityKey]: previousState[entityKey].map((entity) => {
          if (entity.id !== entityId) return entity

          const nextEntries = recalculateEntriesWithBalance(entity.initialBalance, [
            ...entity.entries,
            normalizeEntityEntry(entityType, {
              id: createId(),
              ...entryData,
            }),
          ])

          return {
            ...entity,
            entries: nextEntries,
            currentBalance: calculateCurrentBalance(entity.initialBalance, nextEntries),
          }
        }),
      }
    })
  }

  const deleteEntityEntry = (entityType, entityId, entryId) => {
    const entityKey = getEntityKey(entityType)
    if (!entityKey) return

    setState((previousState) => {
      return {
        ...previousState,
        [entityKey]: previousState[entityKey].map((entity) => {
          if (entity.id !== entityId) return entity

          const remainingEntries = entity.entries.filter((entry) => entry.id !== entryId)
          const nextEntries = recalculateEntriesWithBalance(entity.initialBalance, remainingEntries)

          return {
            ...entity,
            entries: nextEntries,
            currentBalance: calculateCurrentBalance(entity.initialBalance, nextEntries),
          }
        }),
      }
    })
  }

  const companyOutstandingBalance = useMemo(() => {
    return state.companyDeals.reduce((sum, deal) => {
      return sum + toNumber(deal.remaining)
    }, 0)
  }, [state.companyDeals])

  const customerOutstandingBalance = useMemo(() => {
    return state.customerDeals.reduce((sum, deal) => {
      return sum + toNumber(deal.remainingAmount)
    }, 0)
  }, [state.customerDeals])

  const loadingUnloadingOutstandingBalance = useMemo(() => {
    return state.jcbEntities.reduce((sum, entity) => {
      return sum + toNumber(entity.currentBalance)
    }, 0)
  }, [state.jcbEntities])

  const transportOutstandingBalance = useMemo(() => {
    return state.transportEntities.reduce((sum, entity) => {
      return sum + toNumber(entity.currentBalance)
    }, 0)
  }, [state.transportEntities])

  const totalOutstandingBalance = useMemo(() => {
    return (
      companyOutstandingBalance +
      customerOutstandingBalance +
      loadingUnloadingOutstandingBalance +
      transportOutstandingBalance
    )
  }, [
    companyOutstandingBalance,
    customerOutstandingBalance,
    loadingUnloadingOutstandingBalance,
    transportOutstandingBalance,
  ])

  const totalCustomerEntries = useMemo(() => {
    return state.customerDeals.length
  }, [state.customerDeals])

  const totalTrips = useMemo(() => {
    return state.transportEntities.reduce((sum, entity) => {
      return sum + entity.entries.length
    }, 0)
  }, [state.transportEntities])

  const totalLoadingUnloadingEntries = useMemo(() => {
    return state.jcbEntities.reduce((sum, entity) => {
      return sum + entity.entries.length
    }, 0)
  }, [state.jcbEntities])

  const totalWorkEntries = useMemo(() => {
    return (
      state.customerDeals.length +
      totalLoadingUnloadingEntries +
      state.transportEntities.reduce((sum, entity) => sum + entity.entries.length, 0)
    )
  }, [state.customerDeals.length, totalLoadingUnloadingEntries, state.transportEntities])

  const contextValue = {
    companyDeals: state.companyDeals,
    customerDeals: state.customerDeals,
    jcbEntities: state.jcbEntities,
    transportEntities: state.transportEntities,
    addCompanyDeal,
    updateCompanyDeal,
    deleteCompanyDeal,
    addCustomerDeal,
    updateCustomerDeal,
    deleteCustomerDeal,
    addEntity,
    deleteEntity,
    addEntityEntry,
    deleteEntityEntry,
    companyOutstandingBalance,
    customerOutstandingBalance,
    loadingUnloadingOutstandingBalance,
    transportOutstandingBalance,
    totalOutstandingBalance,
    totalCustomerEntries,
    totalTrips,
    totalLoadingUnloadingEntries,
    totalWorkEntries,
  }

  return <TradeContext.Provider value={contextValue}>{children}</TradeContext.Provider>
}
