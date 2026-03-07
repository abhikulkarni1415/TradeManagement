export const toNumber = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export const calculateTotalCost = (weight, rate) => {
  return toNumber(weight) * toNumber(rate)
}

export const calculateRemaining = (weight, rate, advancePaid) => {
  return calculateTotalCost(weight, rate) - toNumber(advancePaid)
}

export const calculateCurrentBalance = (initialBalance, entries = []) => {
  return entries.reduce((runningBalance, entry) => {
    return runningBalance - toNumber(entry.amount)
  }, toNumber(initialBalance))
}

export const recalculateEntriesWithBalance = (initialBalance, entries = []) => {
  let runningBalance = toNumber(initialBalance)

  return entries.map((entry) => {
    runningBalance -= toNumber(entry.amount)

    return {
      ...entry,
      amount: toNumber(entry.amount),
      balanceAfter: runningBalance,
    }
  })
}

const normalizeDate = (value) => {
  if (!value) return null

  const dateValue = new Date(value)

  if (Number.isNaN(dateValue.getTime())) return null

  dateValue.setHours(0, 0, 0, 0)
  return dateValue
}

export const isWithinDateRange = (dateValue, startDate, endDate) => {
  const normalizedTargetDate = normalizeDate(dateValue)
  if (!normalizedTargetDate) return false

  const normalizedStartDate = normalizeDate(startDate)
  const normalizedEndDate = normalizeDate(endDate)

  if (normalizedStartDate && normalizedTargetDate < normalizedStartDate) {
    return false
  }

  if (normalizedEndDate && normalizedTargetDate > normalizedEndDate) {
    return false
  }

  return true
}

export const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(toNumber(value))
}

export const formatNumber = (value) => {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(toNumber(value))
}

export const todayISO = () => {
  return new Date().toISOString().slice(0, 10)
}