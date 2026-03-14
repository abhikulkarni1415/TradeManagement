import { Box } from '@mui/material'
import { Building2, Route, Truck, Users, Wrench } from 'lucide-react'
import SummaryCard from '../components/dashboard/SummaryCard'
import { useTrade } from '../context/tradeContextCore'
import { formatCurrency } from '../hooks/useTradeCalculations'

const DashboardPage = () => {
  const {
    companyOutstandingBalance,
    customerOutstandingBalance,
    loadingUnloadingOutstandingBalance,
    transportOutstandingBalance,
    totalCustomerEntries,
    totalLoadingUnloadingEntries,
    totalTrips,
  } = useTrade()

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2.2,
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
          xl: 'repeat(3, minmax(0, 1fr))',
        },
      }}
    >
      <SummaryCard
        title="Company Outstanding Balance"
        value={formatCurrency(companyOutstandingBalance)}
        icon={Building2}
      />
      <SummaryCard
        title="Customer Outstanding Balance"
        value={formatCurrency(customerOutstandingBalance)}
        icon={Users}
      />
      <SummaryCard
        title="Loading & Unloading Outstanding Balance"
        value={formatCurrency(loadingUnloadingOutstandingBalance)}
        icon={Wrench}
      />
      <SummaryCard
        title="Transport Outstanding Balance"
        value={formatCurrency(transportOutstandingBalance)}
        icon={Truck}
      />
      <SummaryCard
        title="Loading & Unloading Total Entries"
        value={String(totalLoadingUnloadingEntries)}
        icon={Wrench}
      />
      <SummaryCard
        title="Customer Total Entries"
        value={String(totalCustomerEntries)}
        icon={Users}
      />

      <SummaryCard title="Total Trips" value={String(totalTrips)} icon={Route} />
    </Box>
  )
}

export default DashboardPage