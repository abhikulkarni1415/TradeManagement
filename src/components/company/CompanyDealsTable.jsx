import { Box, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, formatNumber } from '../../hooks/useTradeCalculations'

const CompanyDealsTable = ({ rows, onEdit, onDelete }) => {
  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 0.9,
      minWidth: 110,
    },
    {
      field: 'companyName',
      headerName: 'Company Name',
      flex: 1.2,
      minWidth: 160,
    },
    {
      field: 'vehicleNumber',
      headerName: 'Vehicle Number',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'location',
      headerName: 'Location',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'unloadingWeight',
      headerName: 'Unloading Weight',
      flex: 0.8,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatNumber(value),
    },
    {
      field: 'rate',
      headerName: 'Rate (₹)',
      flex: 0.8,
      minWidth: 100,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'totalCost',
      headerName: 'Total Cost (₹)',
      flex: 1,
      minWidth: 120,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'advancePaid',
      headerName: 'Advance Paid (₹)',
      flex: 1,
      minWidth: 120,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'remaining',
      headerName: 'Remaining (₹)',
      flex: 1,
      minWidth: 120,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.7,
      minWidth: 110,
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Edit">
            <IconButton color="primary" onClick={() => onEdit(row)} size="small">
              <Pencil size={16} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton color="error" onClick={() => onDelete(row.id)} size="small">
              <Trash2 size={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ]

  return (
    <Paper sx={{ p: 2.2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.2, fontWeight: 700 }}>
        Company Deals
      </Typography>

      <Box sx={{ height: 460, width: '100%', overflowX: 'auto' }}>
        <DataGrid
          sx={{ minWidth: 1280 }}
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 20, 50]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 10,
                page: 0,
              },
            },
          }}
        />
      </Box>
    </Paper>
  )
}

export default CompanyDealsTable