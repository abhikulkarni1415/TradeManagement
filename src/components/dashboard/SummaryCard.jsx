import { Card, CardContent, Stack, Typography } from '@mui/material'
import { createElement } from 'react'

const SummaryCard = ({ title, value, icon }) => {
  return (
    <Card>
      <CardContent>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Stack spacing={0.8}>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {value}
            </Typography>
          </Stack>

          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              height: 44,
              width: 44,
              borderRadius: 2,
              backgroundColor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            {icon ? createElement(icon, { size: 20 }) : null}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default SummaryCard