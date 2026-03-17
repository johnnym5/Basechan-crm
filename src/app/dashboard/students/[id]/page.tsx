import { Redirector } from './redirector';

/**
 * Satisfies static export requirements for dynamic routes in Next.js 15.
 * Dynamic routes must provide static params at build time when 'output: export' is enabled.
 */
export function generateStaticParams() {
  return [];
}

/**
 * Explicitly disables dynamic parameters for static export.
 * This prevents the build server from attempting to resolve these paths dynamically.
 */
export const dynamicParams = false;

/**
 * Legacy Dossier Redirector Shell
 * This is a Server Component that renders a client-side transition node.
 * It facilitates the move from /students/[id] to /students/profile/?id=[id].
 */
export default function LegacyProfilePage() {
  return <Redirector />;
}
