import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/firebase-server-sdk';
import { doc, updateDoc } from 'firebase/firestore';

/**
 * API Route: Revoke Tracking Token
 */
export async function POST(request: Request) {
  try {
    const { tokenId } = await request.json();

    if (!tokenId) {
      return NextResponse.json({ error: 'Missing tokenId' }, { status: 400 });
    }

    await updateDoc(doc(serverDb, 'tracking_tokens', tokenId), { active: false });

    return NextResponse.json({ success: true, message: 'Access revoked successfully' });
  } catch (error: any) {
    console.error('Token Revocation Error:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
