import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simplistic token bucket implementation for edge middleware
const ipCache = new Map<string, { count: number; lastReset: number }>();

export function middleware(request: NextRequest) {
  // Extract IP or fallback
  const ip = request.headers.get('x-forwarded-for') || request.ip || '127.0.0.1';
  const now = Date.now();
  const limit = 60; // 60 requests per minute
  
  const ipData = ipCache.get(ip) || { count: 0, lastReset: now };
  
  if (now - ipData.lastReset > 60000) {
    ipData.count = 0;
    ipData.lastReset = now;
  }
  
  if (ipData.count >= limit) {
    return new NextResponse('Too Many Requests', { status: 429 });
  }
  
  ipData.count++;
  ipCache.set(ip, ipData);
  
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
