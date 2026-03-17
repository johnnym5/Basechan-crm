import { Redirector } from './redirector';

/**
 * Satisfies static export requirements for dynamic routes in Next.js 15.
 * Returns an empty array to allow the build to proceed. 
 * Since this is an offline-first app, specific IDs are handled on the client.
 */
export function generateStaticParams() {
  return [];
}

/**
 * Legacy dynamic route shell.
 * Facilitates transition from /students/[id] to /students/profile/?id=[id].
 * Marked as dynamic to allow runtime capture of IDs while supporting static export.
 */
export default function LegacyProfilePage() {
  return <Redirector />;
}
