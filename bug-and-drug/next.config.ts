import type { NextConfig } from 'next';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Served at /bug-and-drug on the main MedWise site (see lib/base.ts).
  basePath: '/bug-and-drug',
  // This app lives in a sub-folder of the MedWise repository: treat this folder as the project root.
  turbopack: { root: here },
  outputFileTracingRoot: here,
  // Content is read from content/ and data/ at build time; ship those folders with the server code too.
  outputFileTracingIncludes: { '/**': ['./content/**/*', './data/**/*', './assets/**/*'] },
  poweredByHeader: false,
  // On its own address (before it opens on the main MedWise site), the bare address opens Bug & Drug.
  async redirects() {
    return [
      { source: '/', destination: '/bug-and-drug', basePath: false, permanent: false },
      { source: '/reference/surgical-prophylaxis', destination: '/specialties?s=Surgery', permanent: true },
      { source: '/surgery', destination: '/specialties?s=Surgery', permanent: true },
      { source: '/reference/paediatrics', destination: '/specialties?s=Paediatrics', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com" "https://api.razorpay.com")' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
};

export default nextConfig;
