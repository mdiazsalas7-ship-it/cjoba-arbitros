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
      includeAssets: ['av26-180.png', 'av26-64.png'],
      manifest: {
        name: 'Árbitro Virtual',
        short_name: 'Árbitro V.',
        description: 'Reglas FIBA 5×5, interpretaciones y manuales para jugadores, entrenadores y árbitros.',
        lang: 'es',
        dir: 'ltr',
        theme_color: '#0b111b',
        background_color: '#0b111b',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'av26-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'av26-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'av26-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,png,svg,woff2,json}'],
        globIgnores: ['lector-*/**'],
        runtimeCaching: [{
          urlPattern: ({url}) => (url.origin === self.location.origin && (url.pathname.startsWith('/lector-0.4.9/') || url.pathname.startsWith('/fuentes/idioma/'))) ||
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
