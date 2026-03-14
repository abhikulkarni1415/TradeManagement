import {
  Avatar,
  Box,
  CircularProgress,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import { Building2, CloudUpload, Filter, LayoutDashboard, Truck, Wrench } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTrade } from '../../context/tradeContextCore'
import { exportTradeDataToDrive } from '../../utils/driveExport'

const navigationItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Industry',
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
  const {
    companyDeals,
    jcbEntities,
    transportEntities,
  } = useTrade()
  const [isExportingToDrive, setIsExportingToDrive] = useState(false)

  const hasExportableData = useMemo(() => {
    const hasCompanyDeals = companyDeals.length > 0
    const hasLoadingEntries = jcbEntities.some((entity) => entity.entries.length > 0)
    const hasTransportEntries = transportEntities.some((entity) => entity.entries.length > 0)

    return hasCompanyDeals || hasLoadingEntries || hasTransportEntries
  }, [companyDeals, jcbEntities, transportEntities])

  const handleExportToDrive = async () => {
    if (isExportingToDrive || !hasExportableData) return

    setIsExportingToDrive(true)

    try {
      const result = await exportTradeDataToDrive({
        companyDeals,
        jcbEntities,
        transportEntities,
      })

      const fileList = result.uploadedFiles.map((file) => file.name).join(', ')
      window.alert(
        `Drive export completed. Folder: ${result.folderName}. Files: ${fileList}`,
      )
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to export data to Google Drive.'
      window.alert(message)
    } finally {
      setIsExportingToDrive(false)
    }
  }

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
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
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

        <Box sx={{ mt: 'auto', px: 1, pb: 1 }}>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', mb: 1 }} />
          <ListItemButton
            onClick={handleExportToDrive}
            disabled={!hasExportableData || isExportingToDrive}
            sx={{
              borderRadius: 1.5,
              py: 0.8,
              color: 'inherit',
              opacity: !hasExportableData && !isExportingToDrive ? 0.6 : 1,
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 34 }}>
              {isExportingToDrive ? <CircularProgress size={18} color="inherit" /> : <CloudUpload size={18} />}
            </ListItemIcon>
            <ListItemText
              primary={isExportingToDrive ? 'Exporting To Drive...' : 'Export To Drive'}
              primaryTypographyProps={{
                fontSize: 13.5,
                fontWeight: 600,
              }}
            />
          </ListItemButton>
        </Box>
      </Box>
    </Drawer>
  )
}

export default Sidebar