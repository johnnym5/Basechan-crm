/**
 * @fileOverview DECOMMISSIONED
 * 
 * This file is deactivated to support Next.js static export (output: 'export').
 * API routes are not compatible with standard Firebase Web Hosting on Spark Plan.
 */

export const dynamic = 'force-static';
export const revalidate = false;

export async function GET() {
  return new Response(
    JSON.stringify({ 
      status: "deactivated", 
      message: "Static hosting does not support dynamic webhooks." 
    }), 
    { headers: { 'content-type': 'application/json' } }
  );
}
