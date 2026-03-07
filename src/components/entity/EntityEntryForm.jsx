import { Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatCurrency, todayISO, toNumber } from '../../hooks/useTradeCalculations'

const initialForm = {
  entityId: '',
  date: todayISO(),
  description: '',
  amount: '',
}

const EntityEntryForm = ({ entities, entityLabel, onSubmit }) => {
  const [formValues, setFormValues] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const selectedEntity = useMemo(() => {
    return entities.find((entity) => entity.id === formValues.entityId)
  }, [entities, formValues.entityId])

  const previewBalance = useMemo(() => {
    if (!selectedEntity) return 0
    return selectedEntity.currentBalance - toNumber(formValues.amount)
  }, [selectedEntity, formValues.amount])

  const validate = () => {
    const nextErrors = {}

    if (!formValues.entityId) {
      nextErrors.entityId = `Select a ${entityLabel}`
    }

    if (!formValues.date) {
      nextErrors.date = 'Date is required'
    }

    if (!formValues.description.trim()) {
      nextErrors.description = 'Description is required'
    }

    if (toNumber(formValues.amount) <= 0) {
      nextErrors.amount = 'Amount must be greater than 0'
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
      amount: toNumber(formValues.amount),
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
          label="Amount (₹)"
          type="number"
          value={formValues.amount}
          onChange={(event) => setFormValues({ ...formValues, amount: event.target.value })}
          error={Boolean(errors.amount)}
          helperText={errors.amount}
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