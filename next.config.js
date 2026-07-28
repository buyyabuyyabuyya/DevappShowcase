/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Avoid Cloudflare Images billing on the free hosting setup.
    unoptimized: true,
    remotePatterns: [
      { hostname: 'res.cloudinary.com' },
      { hostname: 'img.clerk.com' },
      { hostname: 'images.clerk.dev' },
      { hostname: 'uploadthing.com' },
      { hostname: 'utfs.io' }
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb' // Increase to an appropriate size
    }
  },
  // Optimize performance by enabling features that help with caching and performance
  productionBrowserSourceMaps: true, // Enable source maps in production
  eslint: {
    // ESLint runs separately via `npm run lint`; this avoids Next's legacy
    // programmatic ESLint integration, which is incompatible with flat config.
    ignoreDuringBuilds: true,
  },
  // Configure headers for static files to improve caching
  async headers() {
    return [
      // Add security headers to all routes
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
      // Cache static assets with a long max-age
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache public images with a long max-age
      {
        source: '/public/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      // Cache favicon
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800',
          },
        ],
      },
      // Add specific headers for apple-touch-icon.png to prevent 404 errors
      {
        source: '/apple-touch-icon.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800',
          },
        ],
      },
      {
        source: '/apple-touch-icon-precomposed.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig; 
