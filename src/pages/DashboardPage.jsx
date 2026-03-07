import { Box } from '@mui/material'
import { Route, Wallet } from 'lucide-react'
import SummaryCard from '../components/dashboard/SummaryCard'
import { useTrade } from '../context/tradeContextCore'
import { formatCurrency } from '../hooks/useTradeCalculations'

const DashboardPage = () => {
  const { totalOutstandingBalance, totalTrips } = useTrade()

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2.2,
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
        },
      }}
    >
      <SummaryCard
        title="Total Outstanding Balance"
        value={formatCurrency(totalOutstandingBalance)}
        icon={Wallet}
      />

      <SummaryCard title="Total Trips" value={String(totalTrips)} icon={Route} />
    </Box>
  )
}

export default DashboardPage