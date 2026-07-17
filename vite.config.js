import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['assets/icons/*.svg'],
      workbox: {
        // Force the new SW to activate immediately instead of waiting
        // for all old tabs to close — this is what was forcing hard refresh
        skipWaiting: true,
        clientsClaim: true,
        // Hapus precache lama begitu SW baru aktif, supaya ga ada
        // chunk-hash lama yang nyangkut dan bikin "invalid MIME type"
        cleanupOutdatedCaches: true,
        // Always check the network for index.html so users get fresh app shell
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'html-cache', networkTimeoutSeconds: 3 },
          },
        ],
      },
      manifest: {
        name: 'GeSheet — Pengeluaran Bulanan',
        short_name: 'GeSheet',
        description: 'Sistem Pengeluaran Bulanan berbasis Google Sheets',
        theme_color: '#CF1F25',
        background_color: '#f6f7fb',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'assets/icons/icon-dashboard.svg', sizes: 'any', type: 'image/svg+xml' }
        ]
      }
    })
  ]
})
