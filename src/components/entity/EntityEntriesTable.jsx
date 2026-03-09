import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { Trash2 } from 'lucide-react'
import { formatCurrency, formatNumber } from '../../hooks/useTradeCalculations'

const EntityEntriesTable = ({ rows, entityLabel, entityType, onDeleteEntry }) => {
  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 0.9,
      minWidth: 110,
    },
    {
      field: 'entityName',
      headerName: `${entityLabel} Name`,
      flex: 1,
      minWidth: 150,
    },
    {
      field: 'vehicleNumber',
      headerName: 'Vehicle Number',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1.1,
      minWidth: 180,
    },
    {
      field: 'loadingWeight',
      headerName: 'Loading Weight',
      flex: 0.9,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatNumber(value),
    },
    ...(entityType === 'transport'
      ? [
          {
            field: 'unloadingWeight',
            headerName: 'Unloading Weight',
            flex: 0.9,
            minWidth: 130,
            align: 'right',
            headerAlign: 'right',
            renderCell: ({ value }) => formatNumber(value),
          },
        ]
      : []),
    {
      field: 'pricePerTon',
      headerName: 'Price Per Ton (₹)',
      flex: 0.8,
      minWidth: 130,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    ...(entityType === 'transport'
      ? [
          {
            field: 'miscellaneousAmount',
            headerName: 'Misc Amount (₹)',
            flex: 0.9,
            minWidth: 130,
            align: 'right',
            headerAlign: 'right',
            renderCell: ({ value }) => formatCurrency(value),
          },
          {
            field: 'miscellaneousDescription',
            headerName: 'Misc Description',
            flex: 1,
            minWidth: 160,
          },
        ]
      : []),
    {
      field: 'amount',
      headerName: 'Total Price Amount (₹)',
      flex: 0.8,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'balanceAfter',
      headerName: 'Updated Balance (₹)',
      flex: 1,
      minWidth: 150,
      align: 'right',
      headerAlign: 'right',
      renderCell: ({ value }) => formatCurrency(value),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.7,
      minWidth: 90,
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }) => (
        <Tooltip title="Delete Entry">
          <IconButton
            color="error"
            size="small"
            onClick={() => onDeleteEntry(row.entityId, row.entryId)}
          >
            <Trash2 size={16} />
          </IconButton>
        </Tooltip>
      ),
    },
  ]

  return (
    <Paper sx={{ p: 2.2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.2, fontWeight: 700 }}>
        {entityLabel} Work Entries
      </Typography>

      <Box sx={{ height: 460, width: '100%', overflowX: 'auto' }}>
        <DataGrid
          sx={{ minWidth: entityType === 'transport' ? 1500 : 1200 }}
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 20, 50]}
          initialState={{
            pagination: {
              paginationModel: {
                page: 0,
                pageSize: 10,
              },
            },
          }}
        />
      </Box>
    </Paper>
  )
}

export default EntityEntriesTable