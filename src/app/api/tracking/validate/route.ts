import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/firebase-server-sdk';
import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { TrackingToken, Student } from '@/lib/types';

/**
 * API Route: Validate Tracking Token & Fetch Read-Only Snapshot
 * Using high-compatibility query logic to bypass potential indexing hurdles.
 */
export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token missing' }, { status: 400 });
    }

    // 1. Fetch Token Record
    const tokenSnap = await getDoc(doc(serverDb, 'tracking_tokens', token));

    if (!tokenSnap.exists()) {
      return NextResponse.json({ error: 'Invalid or expired tracking link' }, { status: 403 });
    }

    const tokenData = tokenSnap.data() as TrackingToken;

    if (!tokenData.active || (tokenData.expiresAt && tokenData.expiresAt < Date.now())) {
      return NextResponse.json({ error: 'Tracking link has expired or been disabled' }, { status: 403 });
    }

    // 2. Fetch Student Data Snapshot
    const studentSnap = await getDoc(doc(serverDb, 'students', tokenData.studentId));

    if (!studentSnap.exists()) {
      return NextResponse.json({ error: 'Student record not identified' }, { status: 404 });
    }

    const studentData = studentSnap.data() as Student;

    // 3. Fetch Applications
    const applications = studentData.applications || [];

    // 4. Fetch Activities Timeline (Simplified for index-less safety)
    let activities: any[] = [];
    try {
      const q = query(
        collection(serverDb, 'activities'),
        where('studentId', '==', tokenData.studentId),
        limit(10)
      );
      const activitiesSnap = await getDocs(q);
      activities = activitiesSnap.docs
        .map(d => d.data())
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch (e: any) {
      console.warn('[Tracking API] Activities bypassed:', e.message);
    }

    // Return strict read-only snapshot
    const payload = {
      name: studentData.name,
      status: studentData.status,
      university: studentData.university || 'TBD',
      program: studentData.program || 'TBD',
      intake: studentData.intake || 'TBD',
      pofStatus: studentData.pofStatus || 'Pending',
      casStatus: studentData.casStatus || 'Standby',
      applications,
      activities,
      lastUpdated: studentData.updatedAt || Date.now()
    };

    return NextResponse.json({ success: true, data: payload });
  } catch (error: any) {
    console.error('Tracking API Error:', error);
    return NextResponse.json({
      error: 'Internal Server Error',
      details: error.message
    }, { status: 500 });
  }
}
