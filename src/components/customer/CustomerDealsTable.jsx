import { Box, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { Pencil, Trash2 } from 'lucide-react'
import {
  formatCurrency,
  formatNumber,
} from '../../hooks/useTradeCalculations'

const CustomerDealsTable = ({ rows, onEdit, onDelete }) => {
  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 0.9,
      minWidth: 110,
    },
    {
      field: 'customerName',
      headerName: 'Customer Name',
      flex: 1.2,
      minWidth: 170,
    },
    {
      field: 'vehicleNumber',
      headerName: 'Vehicle Number',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'weightInTon',
      headerName: 'Weight In Ton',
      flex: 0.9,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatNumber(value),
    },
    {
      field: 'pricePerTon',
      headerName: 'Price Per Ton (Rs)',
      flex: 1,
      minWidth: 140,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'totalBalance',
      headerName: 'Total Balance (Rs)',
      flex: 1,
      minWidth: 140,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'advanceAmount',
      headerName: 'Advance Amount (Rs)',
      flex: 1,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'remainingAmount',
      headerName: 'Remaining Amount (Rs)',
      flex: 1,
      minWidth: 160,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'balanceInTon',
      headerName: 'Balance In Ton',
      flex: 1,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatNumber(value),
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
        Customer Deals
      </Typography>

      <Box sx={{ height: 460, width: '100%', overflowX: 'auto' }}>
        <DataGrid
          sx={{ minWidth: 1320 }}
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

export default CustomerDealsTable
