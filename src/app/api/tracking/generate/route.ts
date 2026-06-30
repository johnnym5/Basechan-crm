import { NextResponse } from 'next/server';
import { getAdminServices } from '@/lib/firebase-admin';
import { TrackingToken } from '@/lib/types';

/**
 * API Route: Generate Tracking Token
 * Uses Admin SDK when available, falls back to Client SDK.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { studentId, agencyId, expiryDays } = body;

    if (!studentId || !agencyId) {
      return NextResponse.json({ success: false, error: 'Missing studentId or agencyId' }, { status: 400 });
    }

    const tokenId = crypto.randomUUID();
    const now = Date.now();
    const expiresAt = now + (expiryDays || 30) * 24 * 60 * 60 * 1000;

    const newToken: TrackingToken = {
      id: tokenId,
      studentId,
      agencyId,
      createdAt: now,
      expiresAt,
      active: true
    };

    const adminServices = getAdminServices();

    if (adminServices) {
      // Admin SDK path
      const activeTokensSnap = await adminServices.db
        .collection('tracking_tokens')
        .where('studentId', '==', studentId)
        .where('active', '==', true)
        .get();

      if (!activeTokensSnap.empty) {
        const batch = adminServices.db.batch();
        activeTokensSnap.docs.forEach((tokenDoc: FirebaseFirestore.QueryDocumentSnapshot) => {
          batch.update(tokenDoc.ref, { active: false });
        });
        await batch.commit();
      }

      await adminServices.db.collection('tracking_tokens').doc(tokenId).set(newToken);
    } else {
      // Client SDK fallback
      const { serverDb } = await import('@/lib/firebase-server-sdk');
      const { serverAuth } = await import('@/lib/firebase-server-sdk');
      const { signInAnonymously } = await import('firebase/auth');
      const { doc, setDoc, collection, query, where, getDocs, writeBatch } = await import('firebase/firestore');

      try { await signInAnonymously(serverAuth); } catch (_) {}

      const tokensRef = collection(serverDb, 'tracking_tokens');
      const q = query(tokensRef, where('studentId', '==', studentId), where('active', '==', true));
      const activeTokensSnap = await getDocs(q);

      if (!activeTokensSnap.empty) {
        const batch = writeBatch(serverDb);
        activeTokensSnap.docs.forEach(tokenDoc => batch.update(tokenDoc.ref, { active: false }));
        await batch.commit();
      }

      await setDoc(doc(serverDb, 'tracking_tokens', tokenId), newToken);
    }

    const trackingUrl = `${new URL(request.url).origin}/track/${tokenId}`;

    return NextResponse.json({ success: true, token: tokenId, trackingUrl, expiresAt });
  } catch (error: any) {
    console.error('[Token Generate] Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
