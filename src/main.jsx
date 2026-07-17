import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'

// Auto-update: pas ada versi baru terdeteksi, langsung aktifkan SW baru
// dan reload halaman otomatis — user ga perlu hard refresh manual lagi.
registerSW({
  immediate: true,
  onNeedRefresh() {
    // skipWaiting di vite.config sudah bikin SW baru langsung ambil alih,
    // tinggal reload tab supaya assets baru kepakai.
    window.location.reload()
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
