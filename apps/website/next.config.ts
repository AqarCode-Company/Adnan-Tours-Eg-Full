import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: [
    '@adnan-tours/api-client',
    '@adnan-tours/design-tokens',
    '@adnan-tours/shared-schemas',
    '@adnan-tours/shared-types',
  ],
  images: {
    unoptimized: false,
    remotePatterns: [
      { protocol: 'https', hostname: 'www.adnan-tours.com' },
      { protocol: 'https', hostname: 'api.adnan-tours.com' },
    ],
  },
};

export default withNextIntl;
