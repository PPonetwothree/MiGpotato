import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Scythewell Intelligence',
        short_name: 'Scythewell',
        description: 'Real-time planetary surveillance dashboard',
        theme_color: '#060810',
        background_color: '#060810',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        runtimeCaching: [
          { urlPattern: /^https:\/\/celestrak\.org\//, handler: 'NetworkFirst', options: { cacheName: 'tle-cache', networkTimeoutSeconds: 8, expiration: { maxAgeSeconds: 21600 } } },
          { urlPattern: /^https:\/\/fonts\.googleapis\.com\//, handler: 'CacheFirst', options: { cacheName: 'google-fonts', expiration: { maxAgeSeconds: 31536000 } } },
          { urlPattern: /tile\.(carto|openstreetmap|openweathermap)\./, handler: 'StaleWhileRevalidate', options: { cacheName: 'map-tiles', expiration: { maxEntries: 1000, maxAgeSeconds: 86400 } } },
        ],
      },
    }),
  ],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':     ['react', 'react-dom'],
          'vendor-satellite': ['satellite.js'],
          'vendor-maps':      ['leaflet', 'react-leaflet'],
          'vendor-animation': ['framer-motion'],
          'vendor-query':     ['@tanstack/react-query'],
          'vendor-state':     ['zustand'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['satellite.js', 'dayjs'],
  },
  worker: { format: 'es' },
});
