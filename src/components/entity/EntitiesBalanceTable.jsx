import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { Trash2 } from 'lucide-react'
import { formatCurrency } from '../../hooks/useTradeCalculations'

const EntitiesBalanceTable = ({ entities, entityLabel, onDeleteEntity }) => {
  const rows = entities.map((entity) => ({
    ...entity,
    entriesCount: entity.entries.length,
  }))

  const columns = [
    {
      field: 'name',
      headerName: `${entityLabel} Name`,
      flex: 1,
      minWidth: 160,
    },
    {
      field: 'initialBalance',
      headerName: 'Initial Balance (₹)',
      flex: 1,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'currentBalance',
      headerName: 'Current Balance (₹)',
      flex: 1,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'entriesCount',
      headerName: 'Entries',
      flex: 0.7,
      minWidth: 100,
      align: 'center',
      headerAlign: 'center',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.7,
      minWidth: 100,
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }) => (
        <Tooltip title={`Delete ${entityLabel}`}>
          <IconButton color="error" size="small" onClick={() => onDeleteEntity(row.id)}>
            <Trash2 size={16} />
          </IconButton>
        </Tooltip>
      ),
    },
  ]

  return (
    <Paper sx={{ p: 2.2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.2, fontWeight: 700 }}>
        {entityLabel} Balances
      </Typography>

      <Box sx={{ height: 360, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 20]}
          initialState={{
            pagination: {
              paginationModel: {
                page: 0,
                pageSize: 5,
              },
            },
          }}
        />
      </Box>
    </Paper>
  )
}

export default EntitiesBalanceTable