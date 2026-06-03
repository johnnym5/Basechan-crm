import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Output: 'export' removed to enable Server Actions and Genkit AI flows.
  // Standard static export does not support AI backend logic.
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
