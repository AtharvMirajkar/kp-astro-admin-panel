import { Toaster } from 'react-hot-toast'
import { useTheme } from '../../context/ThemeContext'

export default function ThemedToaster() {
  const { isDark } = useTheme()

  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: isDark ? '#1e2130' : '#ffffff',
          color:      isDark ? '#e1e3eb' : '#131626',
          border:     isDark ? '1px solid rgba(40,46,62,0.8)' : '1px solid #e0e3f0',
          borderRadius: '12px',
          fontFamily: 'Outfit, sans-serif',
          fontSize:   '14px',
          boxShadow:  isDark
            ? '0 8px 32px rgba(0,0,0,0.45)'
            : '0 8px 32px rgba(0,0,0,0.10)',
        },
        success: {
          iconTheme: {
            primary:    '#10b981',
            secondary:  isDark ? '#14171f' : '#ffffff',
          },
        },
        error: {
          iconTheme: {
            primary:    '#f43f5e',
            secondary:  isDark ? '#14171f' : '#ffffff',
          },
        },
      }}
    />
  )
}
