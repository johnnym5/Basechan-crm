import { Redirector } from './redirector';

/**
 * Satisfies static export requirements for dynamic routes.
 * Since we migrated to query-param based routing, we return an empty array.
 */
export function generateStaticParams() {
  return [];
}

export default function LegacyProfilePage() {
  return <Redirector />;
}
