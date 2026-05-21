
/**
 * @fileOverview DECOMMISSIONED ENDPOINT
 * 
 * This node has been deactivated to support static site generation (output: 'export').
 * Dynamic API routes requiring a server runtime are not compatible with standard
 * Firebase Web Hosting.
 */
export async function GET() {
  return new Response("Endpoint Deactivated for Static Export", { status: 404 });
}
