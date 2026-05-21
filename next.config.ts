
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
  // Note: Server Actions and dynamic API routes are disabled in static export mode.
  // AI flows and database operations will function via client-side SDKs.
};

export default nextConfig;
