import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    const apiOrigin = process.env.MAILCHECK_API_ORIGIN || 'http://127.0.0.1:3000';
    return [
      {
        source: '/api/:path*',
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
