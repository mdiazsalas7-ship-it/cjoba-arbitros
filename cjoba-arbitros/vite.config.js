import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

import documents from './src/data/documentos.json'

// Los manuales no permiten lectura directa desde otro origen. En producción se usa vercel.json.
const proxy = Object.fromEntries(Object.values(documents).filter(doc=>doc.path).map(doc=>{
  const url = new URL(doc.url)
  return [doc.path, { target:url.origin, changeOrigin:true, rewrite:()=>url.pathname+url.search }]
}))

export default defineConfig({
  server: { proxy },
  preview: { proxy },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon-64.png'],
      manifest: {
        name: 'Árbitro Virtual',
        short_name: 'Árbitro V.',
        description: 'Reglas FIBA 5×5, interpretaciones y manuales para jugadores, entrenadores y árbitros.',
        lang: 'es',
        dir: 'ltr',
        theme_color: '#0C0D11',
        background_color: '#0C0D11',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,png,svg,woff2,json}'],
        globIgnores: ['lector-*/**'],
        runtimeCaching: [{
          urlPattern: ({url}) => (url.origin === self.location.origin && url.pathname.startsWith('/lector-0.4.9/')) ||
            (url.hostname === 'firefox-settings-attachments.cdn.mozilla.net' && url.pathname.startsWith('/main-workspace/translations-models/')),
          handler: 'CacheFirst',
          options: { cacheName: 'lectura-es-049', cacheableResponse: { statuses: [200] } }
        }],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/fuentes\//],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    })
  ]
})
