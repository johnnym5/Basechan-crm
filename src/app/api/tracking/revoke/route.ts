import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

/**
 * API Route: Revoke Tracking Token
 * Counselor-authorized endpoint to instantly disable a tracking link.
 */
export async function POST(request: Request) {
  try {
    const { tokenId } = await request.json();

    if (!tokenId) {
      return NextResponse.json({ error: 'Missing tokenId' }, { status: 400 });
    }

    await updateDoc(doc(db, 'tracking_tokens', tokenId), { active: false });

    return NextResponse.json({ success: true, message: 'Access revoked successfully' });
  } catch (error: any) {
    console.error('Token Revocation Fault:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
