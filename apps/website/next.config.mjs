import { fileURLToPath } from 'node:url';
import stage from '@studytomy/tomy/stage-recordings';
stage.stageRecordings(fileURLToPath(new URL('./public', import.meta.url)));

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@studytomy/tomy', '@studytomy/ui'],
  reactStrictMode: true,
  output: 'export',
  // Use the exact deployed commit as the static build ID. Local builds retain
  // Next's normal unique ID; the existing receiver serves this ID in its header.
  generateBuildId: async () => /^[a-f0-9]{40}$/.test(process.env.BUILD_ID ?? '') ? process.env.BUILD_ID : null,
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
