import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';

/**
 * Two builds:
 *   npm run build         the installable PWA (for Vercel)
 *   npm run build:single  one self-contained HTML file (dist-single/index.html) that opens anywhere
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  // In the single file, the favicon links are swapped for an inline image.
  const inlineIcons: Plugin = {
    name: 'inline-icons',
    transformIndexHtml(html) {
      const icon = `data:image/png;base64,${readFileSync('public/brand/app-icon-192.png').toString('base64')}`;
      const search = '<meta name="claude:search" content="A phone-sized learning game about bacteria and antibiotics. Fire antibiotic waves across a map of organisms, collect bug and drug cards, treat patients in short cases scored on antibiotic stewardship, watch a hospital\'s resistance change, and scrub through animations of how resistance works. Frosted-glass look with cartoon microbes; a pharmacology and microbiology study game." />';
      return html
        .replace(/(<title>[^<]*<\/title>)/, `$1\n    ${search}`)
        .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/png" href="${icon}" />`)
        .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${icon}" />`);
    },
  };
  return {
    base: single ? './' : '/',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        disable: single,
        registerType: 'autoUpdate',
        includeAssets: ['brand/apple-touch-icon.png', 'brand/logo-mark.png'],
        manifest: {
          name: 'MedWise Bug & Drug',
          short_name: 'Bug & Drug',
          description: 'Organisms, antibiotics, resistance and stewardship, learned by playing.',
          theme_color: '#eef3f6',
          background_color: '#eef3f6',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/brand/app-icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/brand/app-icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/brand/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Precache the app shell and only the Latin font files (others load on demand, never needed in English UI).
          globPatterns: ['**/*.{js,css,html,svg,png}', 'assets/*latin-*.woff2'],
          globIgnores: ['**/*-ext-*.woff2', '**/*vietnamese*.woff2'],
          navigateFallback: '/index.html',
        },
      }),
      ...(single ? [viteSingleFile({ removeViteModuleLoader: true }), inlineIcons] : []),
    ],
    publicDir: single ? false : 'public',
    build: single ? { outDir: 'dist-single', assetsInlineLimit: 100_000_000, cssCodeSplit: false } : {},
  };
});
