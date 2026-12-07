import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'MedWise Bug & Drug',
        short_name: 'Bug & Drug',
        description: 'Organisms, antibiotics, resistance and stewardship, learned by playing.',
        theme_color: '#0E0F12',
        background_color: '#0E0F12',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell and only the Latin font files (others load on demand, never needed in English UI).
        globPatterns: ['**/*.{js,css,html,svg,png}', 'assets/*latin-*.woff2'],
        globIgnores: ['**/*-ext-*.woff2'],
        navigateFallback: '/index.html',
      },
    }),
  ],
});
