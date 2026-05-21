import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Configured for Static Web Hosting (output: 'export')
  // This generates a static 'out' directory for Firebase Hosting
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
  serverExternalPackages: [
    '@genkit-ai/google-genai',
    'genkit'
  ],
  // Note: Static export does not support Server Actions or dynamic API routes.
};

export default nextConfig;
