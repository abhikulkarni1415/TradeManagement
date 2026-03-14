import { Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { RotateCcw, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import { todayISO, toNumber } from '../../hooks/useTradeCalculations'

const createEmptyState = () => ({
  date: todayISO(),
  customerName: '',
  vehicleNumber: '',
  weightInTon: '',
  pricePerTon: '',
  advanceAmount: '',
})

const getInitialState = (editingDeal) => {
  if (!editingDeal) {
    return createEmptyState()
  }

  return {
    date: editingDeal.date,
    customerName: editingDeal.customerName,
    vehicleNumber: editingDeal.vehicleNumber,
    weightInTon: String(editingDeal.weightInTon),
    pricePerTon: String(editingDeal.pricePerTon ?? ''),
    advanceAmount: String(editingDeal.advanceAmount),
  }
}

const calculateRemainingAmount = (totalBalance, advanceAmount) => {
  return toNumber(totalBalance) - toNumber(advanceAmount)
}

const calculateBalanceInTon = (weightInTon, totalBalance, remainingAmount) => {
  const normalizedWeightInTon = toNumber(weightInTon)
  const normalizedTotalBalance = toNumber(totalBalance)

  if (normalizedWeightInTon <= 0 || normalizedTotalBalance <= 0) {
    return 0
  }

  return (toNumber(remainingAmount) / normalizedTotalBalance) * normalizedWeightInTon
}

const CustomerDealForm = ({ editingDeal, onSubmit, onCancelEdit }) => {
  const [formValues, setFormValues] = useState(() => getInitialState(editingDeal))
  const [errors, setErrors] = useState({})

  const totalBalance = useMemo(() => {
    const w = toNumber(formValues.weightInTon)
    const p = toNumber(formValues.pricePerTon)
    return w > 0 && p > 0 ? w * p : 0
  }, [formValues.weightInTon, formValues.pricePerTon])

  const remainingAmount = useMemo(() => {
    return calculateRemainingAmount(totalBalance, formValues.advanceAmount)
  }, [totalBalance, formValues.advanceAmount])

  const balanceInTon = useMemo(() => {
    return calculateBalanceInTon(formValues.weightInTon, totalBalance, remainingAmount)
  }, [formValues.weightInTon, totalBalance, remainingAmount])

  const validateForm = () => {
    const nextErrors = {}
    const weightInTon = toNumber(formValues.weightInTon)
    const advanceAmount = toNumber(formValues.advanceAmount)

    if (!formValues.date) {
      nextErrors.date = 'Date is required'
    }

    if (!formValues.customerName.trim()) {
      nextErrors.customerName = 'Customer name is required'
    }

    if (!formValues.vehicleNumber.trim()) {
      nextErrors.vehicleNumber = 'Vehicle number is required'
    }

    if (weightInTon <= 0) {
      nextErrors.weightInTon = 'Weight in ton must be greater than 0'
    }

    const pricePerTon = toNumber(formValues.pricePerTon)
    if (pricePerTon <= 0) {
      nextErrors.pricePerTon = 'Price per ton must be greater than 0'
    }

    if (advanceAmount < 0) {
      nextErrors.advanceAmount = 'Advance amount cannot be negative'
    }

    if (advanceAmount > totalBalance) {
      nextErrors.advanceAmount = `Advance amount cannot exceed total balance (Rs ${totalBalance.toFixed(2)})`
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
      weightInTon: toNumber(formValues.weightInTon),
      pricePerTon: toNumber(formValues.pricePerTon),
      totalBalance,
      advanceAmount: toNumber(formValues.advanceAmount),
      remainingAmount,
      balanceInTon,
    })

    if (!editingDeal) {
      setFormValues(createEmptyState())
    }
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2.2 }}>
      <Stack spacing={2}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {editingDeal ? 'Edit Customer Deal' : 'Add Customer Deal'}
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
            label="Customer Name"
            name="customerName"
            value={formValues.customerName}
            onChange={handleChange}
            error={Boolean(errors.customerName)}
            helperText={errors.customerName}
            size="small"
          />

          <TextField
            label="Vehicle Number"
            name="vehicleNumber"
            value={formValues.vehicleNumber}
            onChange={handleChange}
            error={Boolean(errors.vehicleNumber)}
            helperText={errors.vehicleNumber}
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
            label="Weight In Ton"
            name="weightInTon"
            type="number"
            value={formValues.weightInTon}
            onChange={handleChange}
            error={Boolean(errors.weightInTon)}
            helperText={errors.weightInTon}
            size="small"
          />

          <TextField
            label="Price Per Ton (Rs)"
            name="pricePerTon"
            type="number"
            value={formValues.pricePerTon}
            onChange={handleChange}
            error={Boolean(errors.pricePerTon)}
            helperText={errors.pricePerTon}
            size="small"
          />

          <TextField
            label="Advance Amount (Rs)"
            name="advanceAmount"
            type="number"
            value={formValues.advanceAmount}
            onChange={handleChange}
            error={Boolean(errors.advanceAmount)}
            helperText={errors.advanceAmount}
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
            label="Total Balance (Rs)"
            value={totalBalance.toFixed(2)}
            InputProps={{ readOnly: true }}
            size="small"
          />

          <TextField
            label="Remaining Amount (Rs)"
            value={remainingAmount.toFixed(2)}
            InputProps={{ readOnly: true }}
            size="small"
          />

          <TextField
            label="Balance In Ton"
            value={balanceInTon.toFixed(2)}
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

export default CustomerDealForm
