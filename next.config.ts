import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Static export enabled for standard Firebase Web Hosting (Spark Plan).
  // Genkit AI flows and Server Actions are incompatible with this mode.
  output: 'export',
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
