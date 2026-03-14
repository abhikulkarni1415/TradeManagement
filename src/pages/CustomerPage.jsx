import { Button, Stack } from '@mui/material'
import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import FilterBar from '../components/common/FilterBar'
import CustomerDealForm from '../components/customer/CustomerDealForm'
import CustomerDealsTable from '../components/customer/CustomerDealsTable'
import { useTrade } from '../context/tradeContextCore'
import { useToast } from '../context/ToastContext'
import { isWithinDateRange } from '../hooks/useTradeCalculations'
import { exportCustomerDealsToExcel } from '../utils/excelExport'

const CustomerPage = () => {
  const {
    customerDeals,
    addCustomerDeal,
    updateCustomerDeal,
    deleteCustomerDeal,
  } = useTrade()

  const safeCustomerDeals = useMemo(() => {
    return Array.isArray(customerDeals) ? customerDeals : []
  }, [customerDeals])

  const { showSuccess } = useToast()

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [editingDeal, setEditingDeal] = useState(null)

  const customerOptions = useMemo(() => {
    const options = safeCustomerDeals
      .map((deal) => deal?.customerName)
      .filter((name) => typeof name === 'string' && name.trim().length > 0)

    return [...new Set(options)].sort((a, b) => a.localeCompare(b))
  }, [safeCustomerDeals])

  const filteredDeals = useMemo(() => {
    return safeCustomerDeals.filter((deal) => {
      const matchesCustomer = !customerName || deal.customerName === customerName
      const matchesDate = isWithinDateRange(deal.date, startDate, endDate)
      return matchesCustomer && matchesDate
    })
  }, [safeCustomerDeals, customerName, startDate, endDate])

  const handleSubmitDeal = (dealData) => {
    if (editingDeal) {
      updateCustomerDeal(editingDeal.id, dealData)
      setEditingDeal(null)
    } else {
      addCustomerDeal(dealData)
    }
    showSuccess('Data Saved Successfully')
  }

  const handleDeleteDeal = (dealId) => {
    const shouldDelete = window.confirm('Delete this customer deal?')
    if (!shouldDelete) return

    deleteCustomerDeal(dealId)
    if (editingDeal?.id === dealId) {
      setEditingDeal(null)
    }
  }

  const handleExport = () => {
    exportCustomerDealsToExcel(filteredDeals, 'customer-deals.xlsx')
  }

  return (
    <Stack spacing={2.2} sx={{ minWidth: 0 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="flex-end" sx={{ minWidth: 0 }}>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<Download size={16} />}
          onClick={handleExport}
          disabled={filteredDeals.length === 0}
        >
          Export to Excel
        </Button>
      </Stack>

      <FilterBar
        startDate={startDate}
        endDate={endDate}
        entityName={customerName}
        entityLabel="Customer Name"
        entityOptions={customerOptions}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onEntityNameChange={setCustomerName}
      />

      <CustomerDealForm
        key={editingDeal?.id ?? 'new-deal'}
        editingDeal={editingDeal}
        onSubmit={handleSubmitDeal}
        onCancelEdit={() => setEditingDeal(null)}
      />

      <CustomerDealsTable rows={filteredDeals} onEdit={setEditingDeal} onDelete={handleDeleteDeal} />
    </Stack>
  )
}

export default CustomerPage
