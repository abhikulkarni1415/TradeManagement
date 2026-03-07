import { Box, MenuItem, Paper, TextField } from '@mui/material'

const FilterBar = ({
  startDate,
  endDate,
  entityName,
  entityLabel,
  entityOptions,
  onStartDateChange,
  onEndDateChange,
  onEntityNameChange,
}) => {
  return (
    <Paper sx={{ p: 2.2 }}>
      <Box
        sx={{
          display: 'grid',
          gap: 1.8,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(3, minmax(0, 1fr))',
          },
        }}
      >
        <TextField
          label="Start Date"
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
          InputLabelProps={{ shrink: true }}
          size="small"
          fullWidth
        />

        <TextField
          label="End Date"
          type="date"
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
          InputLabelProps={{ shrink: true }}
          size="small"
          fullWidth
        />

        <TextField
          select
          label={entityLabel}
          value={entityName}
          onChange={(event) => onEntityNameChange(event.target.value)}
          size="small"
          fullWidth
        >
          <MenuItem value="">All</MenuItem>
          {entityOptions.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </Box>
    </Paper>
  )
}

export default FilterBar