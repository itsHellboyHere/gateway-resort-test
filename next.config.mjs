/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [72, 80], deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920], minimumCacheTTL: 2678400 },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }];
  },
  // The old site's addresses keep working. Temporary, until those pages are rebuilt.
  async redirects() {
    return [
      { source: '/campingrishikesh', destination: '/#stay', permanent: false },
      { source: '/adventureactivitiesrishikesh', destination: '/#rates', permanent: false },
      { source: '/destinationweddingrishikesh', destination: '/#marry', permanent: false },
      { source: '/campingrishikeshgallery', destination: '/#moments', permanent: false },
    ];
  },
};
export default nextConfig;
