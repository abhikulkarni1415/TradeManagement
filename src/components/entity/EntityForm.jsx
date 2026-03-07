import { Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { toNumber } from '../../hooks/useTradeCalculations'

const initialForm = {
  name: '',
  initialBalance: '',
}

const EntityForm = ({ entityLabel, onSubmit }) => {
  const [formValues, setFormValues] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const nextErrors = {}

    if (!formValues.name.trim()) {
      nextErrors.name = `${entityLabel} name is required`
    }

    if (toNumber(formValues.initialBalance) < 0) {
      nextErrors.initialBalance = 'Initial balance cannot be negative'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return

    onSubmit({
      name: formValues.name,
      initialBalance: toNumber(formValues.initialBalance),
    })

    setFormValues(initialForm)
    setErrors({})
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2.2 }}>
      <Stack spacing={1.6}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Add {entityLabel}
        </Typography>

        <TextField
          label={`${entityLabel} Name`}
          value={formValues.name}
          onChange={(event) => setFormValues({ ...formValues, name: event.target.value })}
          error={Boolean(errors.name)}
          helperText={errors.name}
          size="small"
          fullWidth
        />

        <TextField
          label="Initial Balance (₹)"
          type="number"
          value={formValues.initialBalance}
          onChange={(event) => setFormValues({ ...formValues, initialBalance: event.target.value })}
          error={Boolean(errors.initialBalance)}
          helperText={errors.initialBalance}
          size="small"
          fullWidth
        />

        <Button type="submit" variant="contained" startIcon={<Plus size={16} />}>
          Add {entityLabel}
        </Button>
      </Stack>
    </Paper>
  )
}

export default EntityForm