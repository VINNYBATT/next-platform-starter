import type { NextConfig } from 'next';

// Kept intentionally framework-thin: all product/business logic lives in
// /engines, /providers and /services so it can be reused, unmodified, by a
// future Capacitor (iOS/Android) shell without rewriting core logic.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
