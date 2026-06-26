import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/firebase-server-sdk';
import { doc, setDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { TrackingToken } from '@/lib/types';

/**
 * API Route: Generate Tracking Token
 */
export async function POST(request: Request) {
  try {
    const { studentId, agencyId, expiryDays } = await request.json();

    if (!studentId || !agencyId) {
      return NextResponse.json({ error: 'Missing studentId or agencyId' }, { status: 400 });
    }

    const tokensRef = collection(serverDb, 'tracking_tokens');
    const q = query(tokensRef, where('studentId', '==', studentId), where('active', '==', true));
    const activeTokensSnap = await getDocs(q);

    if (!activeTokensSnap.empty) {
      const batch = writeBatch(serverDb);
      activeTokensSnap.docs.forEach(tokenDoc => {
        batch.update(tokenDoc.ref, { active: false });
      });
      await batch.commit();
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

    await setDoc(doc(serverDb, 'tracking_tokens', tokenId), newToken);

    const trackingUrl = `${new URL(request.url).origin}/track/${tokenId}`;

    return NextResponse.json({
      success: true,
      token: tokenId,
      trackingUrl,
      expiresAt
    });
  } catch (error: any) {
    console.error('Token Generation Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
