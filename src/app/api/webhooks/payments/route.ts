/**
 * @fileOverview DEACTIVATED ENDPOINT
 * 
 * This route is disabled to support static site generation (output: 'export').
 * API routes are not compatible with standard Firebase Web Hosting unless 
 * explicitly static.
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
