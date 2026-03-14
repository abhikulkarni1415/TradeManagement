import { Button, Stack } from '@mui/material'
import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import FilterBar from '../components/common/FilterBar'
import CompanyDealForm from '../components/company/CompanyDealForm'
import CompanyDealsTable from '../components/company/CompanyDealsTable'
import { useTrade } from '../context/tradeContextCore'
import { useToast } from '../context/ToastContext'
import { isWithinDateRange } from '../hooks/useTradeCalculations'
import { exportCompanyDealsToExcel } from '../utils/excelExport'

const CompanyPage = () => {
  const { companyDeals, addCompanyDeal, updateCompanyDeal, deleteCompanyDeal } = useTrade()
  const { showSuccess } = useToast()

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [editingDeal, setEditingDeal] = useState(null)

  const companyOptions = useMemo(() => {
    return [...new Set(companyDeals.map((deal) => deal.companyName))].sort((a, b) =>
      a.localeCompare(b),
    )
  }, [companyDeals])

  const filteredDeals = useMemo(() => {
    return companyDeals.filter((deal) => {
      const matchesCompany = !companyName || deal.companyName === companyName
      const matchesDate = isWithinDateRange(deal.date, startDate, endDate)
      return matchesCompany && matchesDate
    })
  }, [companyDeals, companyName, startDate, endDate])

  const handleSubmitDeal = (dealData) => {
    if (editingDeal) {
      updateCompanyDeal(editingDeal.id, dealData)
      setEditingDeal(null)
    } else {
      addCompanyDeal(dealData)
    }
    showSuccess('Data Saved Successfully')
  }

  const handleDeleteDeal = (dealId) => {
    const shouldDelete = window.confirm('Delete this industry deal?')
    if (!shouldDelete) return

    deleteCompanyDeal(dealId)
    if (editingDeal?.id === dealId) {
      setEditingDeal(null)
    }
  }

  const handleExport = () => {
    exportCompanyDealsToExcel(filteredDeals, 'company-deals.xlsx')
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
        entityName={companyName}
        entityLabel="Industry Name"
        entityOptions={companyOptions}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onEntityNameChange={setCompanyName}
      />

      <CompanyDealForm
        key={editingDeal?.id ?? 'new-deal'}
        editingDeal={editingDeal}
        onSubmit={handleSubmitDeal}
        onCancelEdit={() => setEditingDeal(null)}
      />

      <CompanyDealsTable rows={filteredDeals} onEdit={setEditingDeal} onDelete={handleDeleteDeal} />
    </Stack>
  )
}

export default CompanyPage