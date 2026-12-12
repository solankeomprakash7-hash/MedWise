import type { MetadataRoute } from 'next';
import { withBase } from '@/lib/base';

/* Lets phones and laptops install Bug & Drug as an app (home-screen icon, opens full screen). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: withBase('/'),
    name: 'MedWise Bug & Drug',
    short_name: 'Bug & Drug',
    description: 'Learn antibiotics properly: the Spectrum Matrix, lessons, cases and quizzes.',
    start_url: withBase('/?utm_source=app&utm_medium=installed'),
    scope: withBase('/'),
    display: 'standalone',
    background_color: '#121315',
    theme_color: '#121315',
    orientation: 'portrait',
    categories: ['education', 'medical'],
    icons: [
      { src: withBase('/brand/app-192.png'), sizes: '192x192', type: 'image/png' },
      { src: withBase('/brand/app-512.png'), sizes: '512x512', type: 'image/png' },
      { src: withBase('/brand/app-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Spectrum Matrix', url: withBase('/reference') },
      { name: "Today's challenge", url: withBase('/practice/daily-challenge') },
      { name: 'Learn', url: withBase('/learn') },
    ],
  };
}
