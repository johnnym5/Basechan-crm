
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Removed output: 'export' to support Server Actions required by Genkit AI flows
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: [
    '@genkit-ai/google-genai',
    'genkit',
    '@opentelemetry/sdk-node',
    '@opentelemetry/exporter-jaeger'
  ],
};

export default nextConfig;
