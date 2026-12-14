import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/martian-mono/wdth.css';
import '@fontsource/kalam/400.css';
import './globals.css';
import { MobileTabBar, SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CloudSync } from '@/components/CloudSync';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { PROFILE_BOOT_SCRIPT } from '@/lib/profile';
import { loadSettings } from '@/lib/content';
import { withBase } from '@/lib/base';

const settings = loadSettings();

export const metadata: Metadata = {
  // The live address (set NEXT_PUBLIC_SITE_URL in hosting) so link previews use full URLs.
  metadataBase: new URL(withBase('/'), process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100'),
  openGraph: { siteName: 'MedWise Bug & Drug', type: 'website', locale: 'en_IN' },
  // Private until launch: search engines skip it while it runs on its own netlify.app address.
  ...(!process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL.includes('netlify.app') ? { robots: { index: false, follow: false } } : {}),
  twitter: { card: 'summary_large_image' },
  title: { default: `${settings.brand.product}: learn antibiotics properly`, template: `%s · MedWise Bug & Drug` },
  description: settings.brand.tagline,
  icons: { icon: withBase('/brand/icon-32.png'), apple: withBase('/brand/apple-touch-icon.png') },
};

export const viewport: Viewport = { themeColor: '#121315', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Sets data-returning / data-motion before first paint (see lib/profile.ts) */}
        <script dangerouslySetInnerHTML={{ __html: PROFILE_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-cream">
          Skip to content
        </a>
        <SiteHeader />
        <MotionProvider>
          <main id="main">{children}</main>
        </MotionProvider>
        <SiteFooter disclaimer={settings.footerDisclaimer} />
        <MobileTabBar />
        <CloudSync />
        <SmoothScroll />
      </body>
    </html>
  );
}
