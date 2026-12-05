/** @type {import('next').NextConfig} */
const nextConfig = {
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
