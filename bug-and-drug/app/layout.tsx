import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/martian-mono/wdth.css';
import '@fontsource/kalam/400.css';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { BottomTabs } from '@/components/BottomTabs';
import { BackBar } from '@/components/BackBar';
import { CloudSync } from '@/components/CloudSync';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { loadSettings } from '@/lib/content';
import { withBase } from '@/lib/base';

const settings = loadSettings();

export const metadata: Metadata = {
  // The live address (set NEXT_PUBLIC_SITE_URL in hosting) so link previews use full URLs.
  metadataBase: new URL(withBase('/'), process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100'),
  openGraph: { siteName: 'MedWise Bug & Drug', type: 'website', locale: 'en_IN', url: './' },
  // './' means "this page's own address": every page names itself as the original, without ?query copies.
  alternates: { canonical: './' },
  // Google Search Console: set GOOGLE_SITE_VERIFICATION in hosting to the code Google gives.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  // Private until launch: search engines skip it while it runs on its own netlify.app address.
  ...(!process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL.includes('netlify.app') ? { robots: { index: false, follow: false } } : {}),
  twitter: { card: 'summary_large_image' },
  title: { default: `${settings.brand.product}: learn antibiotics properly`, template: `%s | MedWise` },
  description: settings.brand.tagline,
  icons: { icon: withBase('/brand/icon-32.png'), apple: withBase('/brand/apple-touch-icon.png') },
  // One installable MedWise app for the whole site (home, ECG, Bug & Drug): the main site's manifest.
  manifest: '/medwise.webmanifest',
};

export const viewport: Viewport = { themeColor: '#121315', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Lets the drug-page hero start hidden so GSAP can animate it in without a flash. Removed after 4 s as a safety net. */}
        <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('gs');setTimeout(function(){d.classList.remove('gs')},4000)}" }} />
      </head>
      <body className="min-h-dvh max-lg:pb-[calc(3.5rem+1px+env(safe-area-inset-bottom))]">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-cream">
          Skip to content
        </a>
        <SiteHeader showPricing={settings.showPricing} />
        <BackBar />
        <main id="main">{children}</main>
        <SiteFooter disclaimer={settings.footerDisclaimer} />
        <BottomTabs />
        <CloudSync />
        <SmoothScroll />
      </body>
    </html>
  );
}
