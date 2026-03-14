import { AppBar, Box, Button, Stack, Toolbar, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { LogOut } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContextCore'
import Sidebar from './Sidebar'

const titleMap = {
  '/dashboard': 'Dashboard',
  '/company': 'Industry Deals',
  '/customer': 'Customer Deals',
  '/loading-unloading': 'Loading & Unloading Deals',
  '/transport': 'Transport Deals',
  '/reports': 'Filtered Reports',
}

const resolveTitle = (pathname) => {
  if (pathname.startsWith('/company')) return titleMap['/company']
  if (pathname.startsWith('/customer')) return titleMap['/customer']
  if (pathname.startsWith('/loading-unloading')) return titleMap['/loading-unloading']
  if (pathname.startsWith('/jcb')) return titleMap['/loading-unloading']
  if (pathname.startsWith('/transport')) return titleMap['/transport']
  if (pathname.startsWith('/reports')) return titleMap['/reports']
  return titleMap['/dashboard']
}

const AppLayout = ({ children }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, username } = useAuth()
  const drawerWidth = 220
  const currentTitle = resolveTitle(location.pathname)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Sidebar drawerWidth={drawerWidth} />

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          minWidth: 0,
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Toolbar
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Typography variant="h6">{currentTitle}</Typography>
            <Stack
              direction="row"
              spacing={1.2}
              alignItems="center"
              sx={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}
            >
              {username ? (
                <Typography variant="body2" color="text.secondary">
                  {username}
                </Typography>
              ) : null}

              <Typography variant="body2" color="text.secondary">
                {dayjs().format('MMMM D, YYYY')}
              </Typography>

              <Button
                variant="outlined"
                size="small"
                color="inherit"
                startIcon={<LogOut size={14} />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{
            p: { xs: 1.5, sm: 2, md: 2.5 },
            flexGrow: 1,
            minWidth: 0,
            overflowX: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  )
}

export default AppLayout