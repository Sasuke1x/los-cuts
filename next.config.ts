import type { NextConfig } from 'next';
const config: NextConfig = {
  output: 'standalone',
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
  async redirects() {
    return [
      { source: '/Capbello', destination: '/capobello', permanent: true },
      { source: '/products', destination: '/items', permanent: true },
    ];
  },
};
export default config;
