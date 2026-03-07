import { createTheme } from '@mui/material/styles'

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F4C81',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#1F7A8C',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F4F6FA',
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Tahoma, sans-serif',
    h6: {
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 10,
        },
      },
    },
  },
})