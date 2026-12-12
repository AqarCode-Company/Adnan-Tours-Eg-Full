import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: [
    '@adnan-tours/api-client',
    '@adnan-tours/design-tokens',
    '@adnan-tours/shared-schemas',
    '@adnan-tours/shared-types',
  ],
};

export default nextConfig;
