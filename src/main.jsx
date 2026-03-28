import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e2130',
            color: '#e1e3eb',
            border: '1px solid #2d3348',
            borderRadius: '12px',
            fontFamily: 'Outfit, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#0a0c10' },
          },
          error: {
            iconTheme: { primary: '#f43f5e', secondary: '#0a0c10' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
