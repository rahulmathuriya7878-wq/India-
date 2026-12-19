import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  skipTrailingSlashRedirect: true,
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    '*.run.app',
    '**.run.app',
    '*.asia-east1.run.app',
    'ais-dev-s6m5lfksmsfm3saihdxfbj-313809848943.asia-east1.run.app',
    '*.asia-southeast1.run.app',
    '*.google.com',
    '**.google.com',
    '*.googleusercontent.com',
    '**.googleusercontent.com',
  ],
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
