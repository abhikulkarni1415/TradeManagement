import { Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatCurrency, todayISO, toNumber } from '../../hooks/useTradeCalculations'

const initialForm = {
  entityId: '',
  date: todayISO(),
  description: '',
  vehicleNumber: '',
  loadingWeight: '',
  unloadingWeight: '',
  pricePerTon: '',
  miscellaneousAmount: '',
  miscellaneousDescription: '',
}

const EntityEntryForm = ({ entities, entityType, entityLabel, onSubmit }) => {
  const [formValues, setFormValues] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const selectedEntity = useMemo(() => {
    return entities.find((entity) => entity.id === formValues.entityId)
  }, [entities, formValues.entityId])

  const baseAmount = useMemo(() => {
    if (entityType === 'transport') {
      return toNumber(formValues.unloadingWeight) * toNumber(formValues.pricePerTon)
    }

    return toNumber(formValues.loadingWeight) * toNumber(formValues.pricePerTon)
  }, [entityType, formValues.loadingWeight, formValues.pricePerTon, formValues.unloadingWeight])

  const totalAmount = useMemo(() => {
    if (entityType !== 'transport') {
      return baseAmount
    }

    return baseAmount - toNumber(formValues.miscellaneousAmount)
  }, [baseAmount, entityType, formValues.miscellaneousAmount])

  const previewBalance = useMemo(() => {
    if (!selectedEntity) return 0
    return selectedEntity.currentBalance - totalAmount
  }, [selectedEntity, totalAmount])

  const validate = () => {
    const nextErrors = {}
    const loadingWeight = toNumber(formValues.loadingWeight)
    const unloadingWeight = toNumber(formValues.unloadingWeight)
    const pricePerTon = toNumber(formValues.pricePerTon)
    const miscellaneousAmount = toNumber(formValues.miscellaneousAmount)

    if (!formValues.entityId) {
      nextErrors.entityId = `Select a ${entityLabel}`
    }

    if (!formValues.date) {
      nextErrors.date = 'Date is required'
    }

    if (!formValues.description.trim()) {
      nextErrors.description = 'Description is required'
    }

    if (!formValues.vehicleNumber.trim()) {
      nextErrors.vehicleNumber = 'Vehicle number is required'
    }

    if (loadingWeight <= 0) {
      nextErrors.loadingWeight = 'Loading weight must be greater than 0'
    }

    if (entityType === 'transport' && unloadingWeight <= 0) {
      nextErrors.unloadingWeight = 'Unloading weight must be greater than 0'
    }

    if (pricePerTon <= 0) {
      nextErrors.pricePerTon = 'Price per ton must be greater than 0'
    }

    if (entityType === 'transport') {
      if (miscellaneousAmount < 0) {
        nextErrors.miscellaneousAmount = 'Miscellaneous amount cannot be negative'
      }

      if (miscellaneousAmount > baseAmount) {
        nextErrors.miscellaneousAmount = 'Miscellaneous amount cannot exceed total price'
      }

      if (miscellaneousAmount > 0 && !formValues.miscellaneousDescription.trim()) {
        nextErrors.miscellaneousDescription = 'Description is required when misc amount is added'
      }
    }

    if (totalAmount <= 0) {
      nextErrors.totalAmount = 'Total amount must be greater than 0'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return

    onSubmit(formValues.entityId, {
      date: formValues.date,
      description: formValues.description,
      vehicleNumber: formValues.vehicleNumber,
      loadingWeight: toNumber(formValues.loadingWeight),
      unloadingWeight: toNumber(formValues.unloadingWeight),
      pricePerTon: toNumber(formValues.pricePerTon),
      miscellaneousAmount: toNumber(formValues.miscellaneousAmount),
      miscellaneousDescription: formValues.miscellaneousDescription,
      category:
        entityType === 'transport' && toNumber(formValues.miscellaneousAmount) > 0
          ? 'Work + Miscellaneous'
          : 'Work',
      amount: totalAmount,
    })

    setFormValues({
      ...initialForm,
      entityId: formValues.entityId,
    })
    setErrors({})
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2.2 }}>
      <Stack spacing={1.6}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Add {entityLabel} Work Entry
        </Typography>

        <TextField
          select
          label={`${entityLabel} Name`}
          value={formValues.entityId}
          onChange={(event) => setFormValues({ ...formValues, entityId: event.target.value })}
          error={Boolean(errors.entityId)}
          helperText={errors.entityId}
          size="small"
          fullWidth
        >
          {entities.map((entity) => (
            <MenuItem key={entity.id} value={entity.id}>
              {entity.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Date"
          type="date"
          value={formValues.date}
          onChange={(event) => setFormValues({ ...formValues, date: event.target.value })}
          InputLabelProps={{ shrink: true }}
          error={Boolean(errors.date)}
          helperText={errors.date}
          size="small"
          fullWidth
        />

        <TextField
          label="Description"
          value={formValues.description}
          onChange={(event) => setFormValues({ ...formValues, description: event.target.value })}
          error={Boolean(errors.description)}
          helperText={errors.description}
          size="small"
          fullWidth
        />

        <TextField
          label="Vehicle Number"
          value={formValues.vehicleNumber}
          onChange={(event) => setFormValues({ ...formValues, vehicleNumber: event.target.value })}
          error={Boolean(errors.vehicleNumber)}
          helperText={errors.vehicleNumber}
          size="small"
          fullWidth
        />

        <TextField
          label="Loading Weight (ton)"
          type="number"
          value={formValues.loadingWeight}
          onChange={(event) => setFormValues({ ...formValues, loadingWeight: event.target.value })}
          error={Boolean(errors.loadingWeight)}
          helperText={errors.loadingWeight}
          size="small"
          fullWidth
        />

        {entityType === 'transport' ? (
          <TextField
            label="Unloading Weight (ton)"
            type="number"
            value={formValues.unloadingWeight}
            onChange={(event) =>
              setFormValues({ ...formValues, unloadingWeight: event.target.value })
            }
            error={Boolean(errors.unloadingWeight)}
            helperText={errors.unloadingWeight}
            size="small"
            fullWidth
          />
        ) : null}

        <TextField
          label="Price Per Ton (₹)"
          type="number"
          value={formValues.pricePerTon}
          onChange={(event) => setFormValues({ ...formValues, pricePerTon: event.target.value })}
          error={Boolean(errors.pricePerTon)}
          helperText={errors.pricePerTon}
          size="small"
          fullWidth
        />

        {entityType === 'transport' ? (
          <>
            <TextField
              label="Miscellaneous Amount (₹)"
              type="number"
              value={formValues.miscellaneousAmount}
              onChange={(event) =>
                setFormValues({ ...formValues, miscellaneousAmount: event.target.value })
              }
              error={Boolean(errors.miscellaneousAmount)}
              helperText={errors.miscellaneousAmount}
              size="small"
              fullWidth
            />

            <TextField
              label="Miscellaneous Description"
              value={formValues.miscellaneousDescription}
              onChange={(event) =>
                setFormValues({
                  ...formValues,
                  miscellaneousDescription: event.target.value,
                })
              }
              error={Boolean(errors.miscellaneousDescription)}
              helperText={errors.miscellaneousDescription}
              size="small"
              fullWidth
            />
          </>
        ) : null}

        <TextField
          label="Total Price Amount (₹)"
          value={formatCurrency(totalAmount)}
          InputProps={{ readOnly: true }}
          error={Boolean(errors.totalAmount)}
          helperText={errors.totalAmount}
          size="small"
          fullWidth
        />

        <TextField
          label="Updated Balance (₹)"
          value={formatCurrency(previewBalance)}
          InputProps={{ readOnly: true }}
          size="small"
          fullWidth
        />

        <Button type="submit" variant="contained" startIcon={<Plus size={16} />}>
          Add Entry
        </Button>
      </Stack>
    </Paper>
  )
}

export default EntityEntryForm