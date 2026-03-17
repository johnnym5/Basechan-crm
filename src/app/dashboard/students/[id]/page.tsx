import { Redirector } from './redirector';

/**
 * Static Parameter Generation for production builds.
 * This satisfies the 'output: export' requirement for dynamic routes.
 * We generate a dummy path to pass build validation while the client-side 
 * Redirector handles the actual dossier routing.
 */
export function generateStaticParams() {
  return [{ id: 'redirect' }];
}

/**
 * Disables dynamic parameters for static export.
 * This is mandatory for standalone terminal builds.
 */
export const dynamicParams = false;

/**
 * Legacy Dossier Redirector Shell
 * Facilitates the transition from /students/[id] to /students/profile/?id=[id].
 */
export default function LegacyProfilePage() {
  return <Redirector />;
}
