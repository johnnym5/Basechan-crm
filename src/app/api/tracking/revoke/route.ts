import { NextResponse } from 'next/server';
import { getAdminServices } from '@/lib/firebase-admin';

/**
 * API Route: Revoke Tracking Token
 * Uses Admin SDK when available, falls back to Client SDK.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { tokenId } = body;

    if (!tokenId) {
      return NextResponse.json({ success: false, error: 'Missing tokenId' }, { status: 400 });
    }

    const adminServices = getAdminServices();

    if (adminServices) {
      await adminServices.db.collection('tracking_tokens').doc(tokenId).update({ active: false });
    } else {
      const { serverDb } = await import('@/lib/firebase-server-sdk');
      const { serverAuth } = await import('@/lib/firebase-server-sdk');
      const { signInAnonymously } = await import('firebase/auth');
      const { doc, updateDoc } = await import('firebase/firestore');

      try { await signInAnonymously(serverAuth); } catch (_) {}
      await updateDoc(doc(serverDb, 'tracking_tokens', tokenId), { active: false });
    }

    return NextResponse.json({ success: true, message: 'Access revoked successfully' });
  } catch (error: any) {
    console.error('[Token Revoke] Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
