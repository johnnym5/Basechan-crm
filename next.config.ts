
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // BSIhub Terminal Configuration
  // Removed output: 'export' to support Server Actions required by Genkit AI flows
  images: {
    unoptimized: true,
  },
  typescript: {
    // Hardened for rapid prototyping/testing phase
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: [
    '@genkit-ai/google-genai',
    'genkit'
  ],
  // Experimental node for advanced server handling
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
