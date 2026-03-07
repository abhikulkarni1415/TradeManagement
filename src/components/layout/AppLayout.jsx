import { AppBar, Box, Button, Stack, Toolbar, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { LogOut } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContextCore'
import Sidebar from './Sidebar'

const titleMap = {
  '/dashboard': 'Dashboard',
  '/company': 'Company Deals',
  '/jcb': 'JCB Deals',
  '/transport': 'Transport Deals',
}

const resolveTitle = (pathname) => {
  if (pathname.startsWith('/company')) return titleMap['/company']
  if (pathname.startsWith('/jcb')) return titleMap['/jcb']
  if (pathname.startsWith('/transport')) return titleMap['/transport']
  return titleMap['/dashboard']
}

const AppLayout = ({ children }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, username } = useAuth()
  const drawerWidth = 260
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
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">{currentTitle}</Typography>
            <Stack direction="row" spacing={1.5} alignItems="center">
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

        <Box component="main" sx={{ p: 3, flexGrow: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}

export default AppLayout