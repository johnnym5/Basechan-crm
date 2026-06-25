import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { TrackingToken, Student } from '@/lib/types';

/**
 * API Route: Validate Tracking Token & Fetch Read-Only Snapshot
 * Publicly accessible but cryptographically protected endpoint.
 */
export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token missing' }, { status: 400 });
    }

    const tokenDoc = await getDoc(doc(db, 'tracking_tokens', token));

    if (!tokenDoc.exists()) {
      return NextResponse.json({ error: 'Invalid or expired tracking link' }, { status: 403 });
    }

    const tokenData = tokenDoc.data() as TrackingToken;

    if (!tokenData.active || tokenData.expiresAt < Date.now()) {
      return NextResponse.json({ error: 'Tracking link has expired or been disabled' }, { status: 403 });
    }

    // Fetch Student Data Snapshot
    const studentDoc = await getDoc(doc(db, 'students', tokenData.studentId));

    if (!studentDoc.exists()) {
      return NextResponse.json({ error: 'Student record not identified' }, { status: 404 });
    }

    const studentData = studentDoc.data() as Student;

    // Fetch relevant sub-collections for tracking
    // 1. Applications
    const appsRef = collection(db, 'applications'); // Assuming a collection for apps, or if they are in student object
    // If student object has applications as array (per types.ts: applications?: any[])
    const applications = studentData.applications || [];

    // 2. Activities (Filter for public visible ones if necessary, or just timeline)
    const activitiesRef = collection(db, 'activities');
    const q = query(activitiesRef, where('studentId', '==', tokenData.studentId));
    const activitiesSnap = await getDocs(q);
    const activities = activitiesSnap.docs
      .map(d => d.data())
      .sort((a, b) => b.createdAt - a.createdAt);

    // Return strict read-only snapshot
    const payload = {
      name: studentData.name,
      status: studentData.status,
      university: studentData.university,
      program: studentData.program,
      intake: studentData.intake,
      pofStatus: studentData.pofStatus,
      casStatus: studentData.casStatus,
      applications,
      activities: activities.slice(0, 10), // Limit history for public view
      lastUpdated: studentData.updatedAt
    };

    return NextResponse.json({ success: true, data: payload });
  } catch (error: any) {
    console.error('Tracking Validation Fault:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
