import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, setDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { TrackingToken } from '@/lib/types';

/**
 * API Route: Generate Tracking Token
 * Counselor-authorized endpoint to mint a new secure tracking link.
 */
export async function POST(request: Request) {
  try {
    const { studentId, agencyId, expiryDays } = await request.json();

    if (!studentId || !agencyId) {
      return NextResponse.json({ error: 'Missing studentId or agencyId' }, { status: 400 });
    }

    // Inactivate existing tokens for this student to ensure only one active link exists
    const tokensRef = collection(db, 'tracking_tokens');
    const q = query(tokensRef, where('studentId', '==', studentId), where('active', '==', true));
    const activeTokensSnap = await getDocs(q);

    const deactivatePromises = activeTokensSnap.docs.map(tokenDoc =>
      updateDoc(doc(db, 'tracking_tokens', tokenDoc.id), { active: false })
    );
    await Promise.all(deactivatePromises);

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

    await setDoc(doc(db, 'tracking_tokens', tokenId), newToken);

    const trackingUrl = `${new URL(request.url).origin}/track/${tokenId}`;

    return NextResponse.json({
      success: true,
      token: tokenId,
      trackingUrl,
      expiresAt
    });
  } catch (error: any) {
    console.error('Token Generation Fault:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
