
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Build Refreshed: Optimized Production Build v1.0.5
  // Simplifying terminology and implementing global contextual actions.
};

export default nextConfig;
