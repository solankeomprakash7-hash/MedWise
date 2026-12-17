import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/martian-mono/wdth.css';
import '@fontsource/kalam/400.css';
import './globals.css';
import { OfferBanner, SiteHeader } from '@/components/SiteHeader';
import { SiteDock } from '@/components/SiteDock';
import { SiteFooter } from '@/components/SiteFooter';
import { CloudSync } from '@/components/CloudSync';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Tour } from '@/components/help/Tour';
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
        {/* Lets the drug-page hero start hidden so GSAP can animate it in without a flash. Removed after 4 s as a safety net. */}
        <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('gs');setTimeout(function(){d.classList.remove('gs')},4000)}" }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-cream">
          Skip to content
        </a>
        {settings.showPricing && <OfferBanner text={settings.offer.bannerText} short={settings.offer.bannerTextShort} />}
        <SiteHeader showPricing={settings.showPricing} />
        <main id="main">{children}</main>
        <Tour />
        <SiteFooter disclaimer={settings.footerDisclaimer} />
        <SiteDock />
        <CloudSync />
        <SmoothScroll />
      </body>
    </html>
  );
}
