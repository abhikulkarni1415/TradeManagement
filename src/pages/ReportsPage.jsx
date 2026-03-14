import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { Download, Filter } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTrade } from '../context/tradeContextCore'
import {
  formatCurrency,
  formatNumber,
  isWithinDateRange,
  toNumber,
} from '../hooks/useTradeCalculations'
import { exportFilteredReportToExcel } from '../utils/excelExport'

const moduleOptions = [
  { value: 'all', label: 'All Modules' },
  { value: 'company', label: 'Industry' },
  { value: 'customer', label: 'Customer' },
  { value: 'loading-unloading', label: 'Loading & Unloading' },
  { value: 'transport', label: 'Transport' },
]

const buildUniqueOptions = (values) => {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

const normalizeText = (value) => {
  return String(value ?? '').trim().toLowerCase()
}

const formatWeightCell = (value) => {
  return toNumber(value) > 0 ? formatNumber(value) : '-'
}

const formatMoneyCell = (value) => {
  return toNumber(value) > 0 ? formatCurrency(value) : '-'
}

const ReportsPage = () => {
  const {
    companyDeals,
    customerDeals,
    jcbEntities,
    transportEntities,
  } = useTrade()

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [moduleFilter, setModuleFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('')
  const [customerFilter, setCustomerFilter] = useState('')
  const [transportFilter, setTransportFilter] = useState('')
  const [loadingFilter, setLoadingFilter] = useState('')
  const [vehicleFilter, setVehicleFilter] = useState('')
  const [searchText, setSearchText] = useState('')

  const companyOptions = useMemo(() => {
    return buildUniqueOptions(companyDeals.map((deal) => deal.companyName))
  }, [companyDeals])

  const customerOptions = useMemo(() => {
    return buildUniqueOptions(customerDeals.map((deal) => deal.customerName))
  }, [customerDeals])

  const transportOptions = useMemo(() => {
    return buildUniqueOptions(transportEntities.map((entity) => entity.name))
  }, [transportEntities])

  const loadingOptions = useMemo(() => {
    return buildUniqueOptions(jcbEntities.map((entity) => entity.name))
  }, [jcbEntities])

  const vehicleOptions = useMemo(() => {
    const companyVehicles = companyDeals.map((deal) => deal.vehicleNumber)
    const customerVehicles = customerDeals.map((deal) => deal.vehicleNumber)

    const loadingVehicles = jcbEntities.flatMap((entity) => {
      return entity.entries.map((entry) => entry.vehicleNumber)
    })

    const transportVehicles = transportEntities.flatMap((entity) => {
      return entity.entries.map((entry) => entry.vehicleNumber)
    })

    return buildUniqueOptions([
      ...companyVehicles,
      ...customerVehicles,
      ...loadingVehicles,
      ...transportVehicles,
    ])
  }, [companyDeals, customerDeals, jcbEntities, transportEntities])

  const combinedRows = useMemo(() => {
    const companyRows = companyDeals.map((deal) => {
      return {
        id: `company-${deal.id}`,
        date: deal.date,
        moduleKey: 'company',
        moduleLabel: 'Industry',
        name: deal.companyName,
        companyName: deal.companyName,
        customerName: '',
        transportName: '',
        loadingName: '',
        vehicleNumber: deal.vehicleNumber,
        description: deal.location,
        location: deal.location,
        loadingWeight: 0,
        unloadingWeight: deal.unloadingWeight ?? deal.materialWeight,
        rate: deal.rate,
        amount: deal.totalCost,
        advancePaid: deal.advancePaid,
        remaining: deal.remaining,
        balanceAfter: 0,
        balanceInTon: 0,
      }
    })

    const customerRows = customerDeals.map((deal) => {
      return {
        id: `customer-${deal.id}`,
        date: deal.date,
        moduleKey: 'customer',
        moduleLabel: 'Customer',
        name: deal.customerName,
        companyName: '',
        customerName: deal.customerName,
        transportName: '',
        loadingName: '',
        vehicleNumber: deal.vehicleNumber,
        description: '',
        location: '',
        loadingWeight: deal.weightInTon,
        unloadingWeight: 0,
        rate: 0,
        amount: deal.totalBalance,
        advancePaid: deal.advanceAmount,
        remaining: deal.remainingAmount,
        balanceAfter: 0,
        balanceInTon: deal.balanceInTon,
      }
    })

    const loadingRows = jcbEntities.flatMap((entity) => {
      return entity.entries.map((entry) => {
        return {
          id: `loading-${entity.id}-${entry.id}`,
          date: entry.date,
          moduleKey: 'loading-unloading',
          moduleLabel: 'Loading & Unloading',
          name: entity.name,
          companyName: '',
          customerName: '',
          transportName: '',
          loadingName: entity.name,
          vehicleNumber: entry.vehicleNumber,
          description: entry.description,
          location: entry.location,
          loadingWeight: entry.loadingWeight,
          unloadingWeight: entry.unloadingWeight,
          rate: entry.pricePerTon,
          amount: entry.amount,
          advancePaid: 0,
          remaining: 0,
          balanceAfter: entry.balanceAfter,
          balanceInTon: 0,
        }
      })
    })

    const transportRows = transportEntities.flatMap((entity) => {
      return entity.entries.map((entry) => {
        return {
          id: `transport-${entity.id}-${entry.id}`,
          date: entry.date,
          moduleKey: 'transport',
          moduleLabel: 'Transport',
          name: entity.name,
          companyName: '',
          customerName: '',
          transportName: entity.name,
          loadingName: '',
          vehicleNumber: entry.vehicleNumber,
          description: entry.description,
          location: entry.location,
          loadingWeight: entry.loadingWeight,
          unloadingWeight: entry.unloadingWeight,
          rate: entry.pricePerTon,
          amount: entry.amount,
          advancePaid: 0,
          remaining: 0,
          balanceAfter: entry.balanceAfter,
          balanceInTon: 0,
        }
      })
    })

    return [...companyRows, ...customerRows, ...loadingRows, ...transportRows].sort((a, b) => {
      return String(b.date).localeCompare(String(a.date))
    })
  }, [companyDeals, customerDeals, jcbEntities, transportEntities])

  const filteredRows = useMemo(() => {
    const normalizedSearchText = normalizeText(searchText)

    return combinedRows.filter((row) => {
      const matchesDate = isWithinDateRange(row.date, startDate, endDate)
      if (!matchesDate) return false

      if (moduleFilter !== 'all' && row.moduleKey !== moduleFilter) {
        return false
      }

      if (companyFilter && row.companyName !== companyFilter) {
        return false
      }

      if (customerFilter && row.customerName !== customerFilter) {
        return false
      }

      if (transportFilter && row.transportName !== transportFilter) {
        return false
      }

      if (loadingFilter && row.loadingName !== loadingFilter) {
        return false
      }

      if (vehicleFilter && normalizeText(row.vehicleNumber) !== normalizeText(vehicleFilter)) {
        return false
      }

      if (!normalizedSearchText) {
        return true
      }

      const searchableText = [
        row.date,
        row.moduleLabel,
        row.name,
        row.companyName,
        row.customerName,
        row.transportName,
        row.loadingName,
        row.vehicleNumber,
        row.description,
        row.location,
      ]
        .map(normalizeText)
        .join(' ')

      return searchableText.includes(normalizedSearchText)
    })
  }, [
    combinedRows,
    startDate,
    endDate,
    moduleFilter,
    companyFilter,
    customerFilter,
    transportFilter,
    loadingFilter,
    vehicleFilter,
    searchText,
  ])

  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 0.8,
      minWidth: 110,
    },
    {
      field: 'moduleLabel',
      headerName: 'Module',
      flex: 1,
      minWidth: 150,
    },
    {
      field: 'name',
      headerName: 'Name',
      flex: 1.1,
      minWidth: 170,
    },
    {
      field: 'customerName',
      headerName: 'Customer Name',
      flex: 1,
      minWidth: 170,
      renderCell: ({ value }) => value || '-',
    },
    {
      field: 'vehicleNumber',
      headerName: 'Vehicle Number',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'description',
      headerName: 'Description / Location',
      flex: 1.3,
      minWidth: 220,
      renderCell: ({ row }) => row.description || row.location || '-',
    },
    {
      field: 'loadingWeight',
      headerName: 'Loading Weight',
      flex: 0.9,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatWeightCell(value),
    },
    {
      field: 'unloadingWeight',
      headerName: 'Unloading Weight',
      flex: 0.9,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatWeightCell(value),
    },
    {
      field: 'rate',
      headerName: 'Rate / Price Per Ton (Rs)',
      flex: 0.9,
      minWidth: 170,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatMoneyCell(value),
    },
    {
      field: 'amount',
      headerName: 'Total Amount (Rs)',
      flex: 0.9,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatMoneyCell(value),
    },
    {
      field: 'advancePaid',
      headerName: 'Advance Paid (Rs)',
      flex: 0.9,
      minWidth: 140,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatMoneyCell(value),
    },
    {
      field: 'remaining',
      headerName: 'Remaining (Rs)',
      flex: 0.9,
      minWidth: 140,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatMoneyCell(value),
    },
    {
      field: 'balanceAfter',
      headerName: 'Updated Balance (Rs)',
      flex: 1,
      minWidth: 160,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatMoneyCell(value),
    },
    {
      field: 'balanceInTon',
      headerName: 'Balance In Ton',
      flex: 0.9,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatWeightCell(value),
    },
  ]

  const handleResetFilters = () => {
    setStartDate('')
    setEndDate('')
    setModuleFilter('all')
    setCompanyFilter('')
    setCustomerFilter('')
    setTransportFilter('')
    setLoadingFilter('')
    setVehicleFilter('')
    setSearchText('')
  }

  const handleExport = () => {
    exportFilteredReportToExcel(filteredRows, 'filtered-report.xlsx')
  }

  return (
    <Stack spacing={2.2} sx={{ minWidth: 0 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        gap={1.2}
      >
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <Filter size={18} />
          Filtered Report
        </Typography>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<Download size={16} />}
          onClick={handleExport}
          disabled={filteredRows.length === 0}
        >
          Export to Excel
        </Button>
      </Stack>

      <Paper sx={{ p: 2.2 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 1.4,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
              xl: 'repeat(4, minmax(0, 1fr))',
            },
          }}
        >
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
            fullWidth
          />

          <TextField
            label="End Date"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
            fullWidth
          />

          <TextField
            select
            label="Module"
            value={moduleFilter}
            onChange={(event) => setModuleFilter(event.target.value)}
            size="small"
            fullWidth
          >
            {moduleOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Industry Name"
            value={companyFilter}
            onChange={(event) => setCompanyFilter(event.target.value)}
            size="small"
            fullWidth
          >
            <MenuItem value="">All</MenuItem>
            {companyOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Customer Name"
            value={customerFilter}
            onChange={(event) => setCustomerFilter(event.target.value)}
            size="small"
            fullWidth
          >
            <MenuItem value="">All</MenuItem>
            {customerOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Transport Name"
            value={transportFilter}
            onChange={(event) => setTransportFilter(event.target.value)}
            size="small"
            fullWidth
          >
            <MenuItem value="">All</MenuItem>
            {transportOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Loading & Unloading Name"
            value={loadingFilter}
            onChange={(event) => setLoadingFilter(event.target.value)}
            size="small"
            fullWidth
          >
            <MenuItem value="">All</MenuItem>
            {loadingOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Vehicle Number"
            value={vehicleFilter}
            onChange={(event) => setVehicleFilter(event.target.value)}
            size="small"
            fullWidth
          >
            <MenuItem value="">All</MenuItem>
            {vehicleOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Search Text"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search name, vehicle, description..."
            size="small"
            fullWidth
          />
        </Box>

        <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1.6 }}>
          <Button variant="outlined" onClick={handleResetFilters}>
            Clear Filters
          </Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 2.2 }}>
        <Typography variant="subtitle1" sx={{ mb: 1.2, fontWeight: 700 }}>
          Filtered Data
        </Typography>

        <Box sx={{ height: 540, width: '100%', overflowX: 'auto' }}>
          <DataGrid
            sx={{ minWidth: 1700 }}
            rows={filteredRows}
            columns={columns}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 20, 50, 100]}
            initialState={{
              sorting: {
                sortModel: [{ field: 'date', sort: 'desc' }],
              },
              pagination: {
                paginationModel: {
                  page: 0,
                  pageSize: 20,
                },
              },
            }}
          />
        </Box>
      </Paper>
    </Stack>
  )
}

export default ReportsPage
