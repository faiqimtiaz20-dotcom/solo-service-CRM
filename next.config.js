/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/clients', destination: '/contacts', permanent: true },
      { source: '/clients/:path*', destination: '/contacts/:path*', permanent: true },
      { source: '/inbox', destination: '/dashboard', permanent: true },
      { source: '/inbox/:path*', destination: '/dashboard', permanent: true },
      { source: '/orders', destination: '/jobs', permanent: true },
      { source: '/orders/:path*', destination: '/jobs/:path*', permanent: true },
      { source: '/products', destination: '/settings/business', permanent: true },
      { source: '/products/:path*', destination: '/settings/business', permanent: true },
      { source: '/users', destination: '/settings', permanent: true },
      { source: '/users/:path*', destination: '/settings', permanent: true },
      { source: '/help', destination: '/dashboard', permanent: true },
      { source: '/public/quote/:token', destination: '/p/quote/:token', permanent: true },
      { source: '/settings/pricing', destination: '/settings/documents', permanent: true },
      { source: '/settings/smtp', destination: '/settings/business', permanent: true },
    ];
  },
};

module.exports = nextConfig;
