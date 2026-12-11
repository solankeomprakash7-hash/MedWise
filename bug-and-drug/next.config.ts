import type { NextConfig } from 'next';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // This app lives in a sub-folder of the MedWise repository: treat this folder as the project root.
  turbopack: { root: here },
  outputFileTracingRoot: here,
  // Content is read from content/ and data/ at build time; ship those folders with the server code too.
  outputFileTracingIncludes: { '/**': ['./content/**/*', './data/**/*'] },
};

export default nextConfig;
