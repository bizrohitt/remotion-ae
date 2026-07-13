/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@motion-canvas/core', '@motion-canvas/2d', '@motion-canvas/player'],
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
    serverComponentsExternalPackages: ['@motion-canvas/ffmpeg', 'fluent-ffmpeg'],
  },
};

export default nextConfig;
