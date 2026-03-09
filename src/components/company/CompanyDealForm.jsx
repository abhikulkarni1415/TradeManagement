import { Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { RotateCcw, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  calculateRemaining,
  calculateTotalCost,
  todayISO,
  toNumber,
} from '../../hooks/useTradeCalculations'

const createEmptyState = () => ({
  date: todayISO(),
  companyName: '',
  unloadingWeight: '',
  vehicleNumber: '',
  location: '',
  rate: '',
  advancePaid: '',
})

const getInitialState = (editingDeal) => {
  if (!editingDeal) {
    return createEmptyState()
  }

  return {
    date: editingDeal.date,
    companyName: editingDeal.companyName,
    unloadingWeight: String(editingDeal.unloadingWeight ?? editingDeal.materialWeight),
    vehicleNumber: editingDeal.vehicleNumber ?? '',
    location: editingDeal.location ?? '',
    rate: String(editingDeal.rate),
    advancePaid: String(editingDeal.advancePaid),
  }
}

const CompanyDealForm = ({ editingDeal, onSubmit, onCancelEdit }) => {
  const [formValues, setFormValues] = useState(() => getInitialState(editingDeal))
  const [errors, setErrors] = useState({})

  const totalCost = useMemo(() => {
    return calculateTotalCost(formValues.unloadingWeight, formValues.rate)
  }, [formValues.unloadingWeight, formValues.rate])

  const remaining = useMemo(() => {
    return calculateRemaining(formValues.unloadingWeight, formValues.rate, formValues.advancePaid)
  }, [formValues.unloadingWeight, formValues.rate, formValues.advancePaid])

  const validateForm = () => {
    const nextErrors = {}
    const weightValue = toNumber(formValues.unloadingWeight)
    const rateValue = toNumber(formValues.rate)
    const advanceValue = toNumber(formValues.advancePaid)

    if (!formValues.date) {
      nextErrors.date = 'Date is required'
    }

    if (!formValues.companyName.trim()) {
      nextErrors.companyName = 'Company name is required'
    }

    if (!formValues.vehicleNumber.trim()) {
      nextErrors.vehicleNumber = 'Vehicle number is required'
    }

    if (!formValues.location.trim()) {
      nextErrors.location = 'Location is required'
    }

    if (weightValue <= 0) {
      nextErrors.unloadingWeight = 'Unloading weight must be greater than 0'
    }

    if (rateValue <= 0) {
      nextErrors.rate = 'Rate must be greater than 0'
    }

    if (advanceValue < 0) {
      nextErrors.advancePaid = 'Advance cannot be negative'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }))
  }

  const handleReset = () => {
    setFormValues(createEmptyState())
    setErrors({})

    if (editingDeal && onCancelEdit) {
      onCancelEdit()
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validateForm()) return

    onSubmit({
      ...formValues,
      unloadingWeight: toNumber(formValues.unloadingWeight),
      rate: toNumber(formValues.rate),
      advancePaid: toNumber(formValues.advancePaid),
      totalCost,
      remaining,
    })

    if (!editingDeal) {
      setFormValues(createEmptyState())
    }
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2.2 }}>
      <Stack spacing={2}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {editingDeal ? 'Edit Company Deal' : 'Add Company Deal'}
        </Typography>

        <Stack
          direction="row"
          spacing={1.8}
          sx={{
            flexWrap: 'wrap',
            '& > .MuiTextField-root': {
              flex: '1 1 220px',
              minWidth: { xs: '100%', sm: 200 },
            },
          }}
        >
          <TextField
            label="Date"
            name="date"
            type="date"
            value={formValues.date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            error={Boolean(errors.date)}
            helperText={errors.date}
            size="small"
          />

          <TextField
            label="Company Name"
            name="companyName"
            value={formValues.companyName}
            onChange={handleChange}
            error={Boolean(errors.companyName)}
            helperText={errors.companyName}
            size="small"
          />

          <TextField
            label="Unloading Weight"
            name="unloadingWeight"
            type="number"
            value={formValues.unloadingWeight}
            onChange={handleChange}
            error={Boolean(errors.unloadingWeight)}
            helperText={errors.unloadingWeight}
            size="small"
          />

          <TextField
            label="Rate (₹)"
            name="rate"
            type="number"
            value={formValues.rate}
            onChange={handleChange}
            error={Boolean(errors.rate)}
            helperText={errors.rate}
            size="small"
          />
        </Stack>

        <Stack
          direction="row"
          spacing={1.8}
          sx={{
            flexWrap: 'wrap',
            '& > .MuiTextField-root': {
              flex: '1 1 220px',
              minWidth: { xs: '100%', sm: 200 },
            },
          }}
        >
          <TextField
            label="Vehicle Number"
            name="vehicleNumber"
            value={formValues.vehicleNumber}
            onChange={handleChange}
            error={Boolean(errors.vehicleNumber)}
            helperText={errors.vehicleNumber}
            size="small"
          />

          <TextField
            label="Location"
            name="location"
            value={formValues.location}
            onChange={handleChange}
            error={Boolean(errors.location)}
            helperText={errors.location}
            size="small"
          />

          <TextField
            label="Advance Paid (₹)"
            name="advancePaid"
            type="number"
            value={formValues.advancePaid}
            onChange={handleChange}
            error={Boolean(errors.advancePaid)}
            helperText={errors.advancePaid}
            size="small"
          />
        </Stack>

        <Stack
          direction="row"
          spacing={1.8}
          sx={{
            flexWrap: 'wrap',
            '& > .MuiTextField-root': {
              flex: '1 1 240px',
              minWidth: { xs: '100%', sm: 220 },
            },
          }}
        >
          <TextField
            label="Total Cost (₹)"
            value={totalCost.toFixed(2)}
            InputProps={{ readOnly: true }}
            size="small"
          />

          <TextField
            label="Remaining (₹)"
            value={remaining.toFixed(2)}
            InputProps={{ readOnly: true }}
            size="small"
          />
        </Stack>

        <Stack direction="row" spacing={1.2}>
          <Button type="submit" variant="contained" startIcon={<Save size={16} />}>
            {editingDeal ? 'Update Deal' : 'Save Deal'}
          </Button>

          <Button type="button" variant="outlined" onClick={handleReset} startIcon={<RotateCcw size={16} />}>
            {editingDeal ? 'Cancel Edit' : 'Reset'}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}

export default CompanyDealForm