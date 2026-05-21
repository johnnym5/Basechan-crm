
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // BSIhub Terminal Configuration
  // We ensure SSR is active to support Server Actions and Genkit AI flows.
  // Static export (output: 'export') is intentionally avoided.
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
  // Server Actions are stable in Next.js 15, but we maintain the body size limit for AI payloads.
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
