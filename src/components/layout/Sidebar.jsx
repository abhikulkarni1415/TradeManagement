import {
  Avatar,
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import { Building2, Filter, LayoutDashboard, Truck, Wrench } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const navigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Company',
    path: '/company',
    icon: Building2,
  },
  {
    label: 'Loading & Unloading',
    path: '/loading-unloading',
    icon: Wrench,
  },
  {
    label: 'Transport',
    path: '/transport',
    icon: Truck,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: Filter,
  },
]

const isItemActive = (pathname, itemPath) => {
  if (itemPath === '/dashboard') {
    return pathname === '/dashboard'
  }

  return pathname.startsWith(itemPath)
}

const Sidebar = ({ drawerWidth = 220 }) => {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: 'none',
          backgroundColor: 'primary.main',
          color: 'primary.contrastText',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          px: 1.8,
          py: 2,
        }}
      >
        <Avatar
          src="/twarita-logo.svg"
          alt="Twarita Enterprises logo"
          variant="rounded"
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.2,
            backgroundColor: 'secondary.main',
            fontWeight: 700,
          }}
        >
          TE
        </Avatar>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
            Twarita Enterprises
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Trade Management
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)' }} />

      <List sx={{ px: 1, py: 1 }}>
        {navigationItems.map((item) => {
          const IconComponent = item.icon
          const selected = isItemActive(location.pathname, item.path)

          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 1.5,
                mb: 0.5,
                py: 0.8,
                color: 'inherit',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(255,255,255,0.18)',
                },
                '&.Mui-selected:hover': {
                  backgroundColor: 'rgba(255,255,255,0.22)',
                },
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 34 }}>
                <IconComponent size={18} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 13.5,
                  fontWeight: selected ? 700 : 500,
                }}
              />
            </ListItemButton>
          )
        })}
      </List>
    </Drawer>
  )
}

export default Sidebar