import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon-192.svg', 'icons/icon-512.svg'],
      manifest: {
        id: '/',
        name: 'TuneTime',
        short_name: 'TuneTime',
        description: 'Scan. Luister. Raad. Een eigen Hitster-achtig muziekspel op basis van Spotify.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b0f14',
        theme_color: '#0b0f14',
        icons: [
          {
            src: '/icons/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Never cache Spotify API/auth calls or the SDK script — playback state
        // and tokens must always be fresh.
        navigateFallbackDenylist: [/^\/callback/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.spotify\.com\//,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/accounts\.spotify\.com\//,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^https:\/\/sdk\.scdn\.co\//,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
})
