import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Dynamic build required for Genkit AI flows and Server Actions.
  // Static export (output: 'export') is incompatible with AI server logic.
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
