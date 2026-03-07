import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContextCore'

const LoginPage = () => {
  const navigate = useNavigate()
  const { login, isDesktop, dataPaths } = useAuth()

  const [formValues, setFormValues] = useState({
    username: '',
    password: '',
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    const result = await login(formValues.username, formValues.password)

    setIsSubmitting(false)

    if (!result?.success) {
      setErrorMessage(result?.message ?? 'Unable to login.')
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background:
          'linear-gradient(160deg, rgba(15, 76, 129, 0.16) 0%, rgba(31, 122, 140, 0.1) 45%, rgba(244, 246, 250, 1) 100%)',
      }}
    >
      <Paper sx={{ width: '100%', maxWidth: 420, p: 3.2 }}>
        <Stack component="form" spacing={1.8} onSubmit={handleSubmit}>
          <Stack direction="row" spacing={1} alignItems="center">
            <LockKeyhole size={18} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Sign In
            </Typography>
          </Stack>

          <Typography variant="body2" color="text.secondary">
            Login is required to open Dashboard and all modules.
          </Typography>

          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

          <TextField
            label="Username"
            value={formValues.username}
            onChange={(event) =>
              setFormValues((previousValues) => ({
                ...previousValues,
                username: event.target.value,
              }))
            }
            autoFocus
            required
            size="small"
            fullWidth
          />

          <TextField
            label="Password"
            type="password"
            value={formValues.password}
            onChange={(event) =>
              setFormValues((previousValues) => ({
                ...previousValues,
                password: event.target.value,
              }))
            }
            required
            size="small"
            fullWidth
          />

          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>

          <Alert severity="info" sx={{ mt: 0.8 }}>
            Default login: <strong>admin</strong> / <strong>admin123</strong>
          </Alert>

          {isDesktop && dataPaths?.baseDir ? (
            <Typography variant="caption" color="text.secondary">
              App data folder: {dataPaths.baseDir}
            </Typography>
          ) : null}
        </Stack>
      </Paper>
    </Box>
  )
}

export default LoginPage
