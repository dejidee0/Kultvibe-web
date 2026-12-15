// Prompt 5 (C2). The nonce-based Content-Security-Policy is set per request in middleware.ts;
// these headers apply to every response, static files included.
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // Camera and microphone are off everywhere until streaming needs them.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // F1: Sentry release tracking. The commit SHA is public information (it is in the GitHub repo).
  env: {
    NEXT_PUBLIC_SENTRY_RELEASE: process.env.NEXT_PUBLIC_SENTRY_RELEASE || `kultvibe-web@${(process.env.VERCEL_GIT_COMMIT_SHA || 'local').slice(0, 12)}`,
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Inline the (small) Tailwind CSS into the HTML so no stylesheet request blocks the first render.
  experimental: {
    inlineCss: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
