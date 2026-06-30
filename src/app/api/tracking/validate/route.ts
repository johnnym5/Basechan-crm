import { NextResponse } from 'next/server';
import { getAdminServices } from '@/lib/firebase-admin';
import { TrackingToken, Student } from '@/lib/types';

/**
 * API Route: Validate Tracking Token & Fetch Read-Only Snapshot
 *
 * Uses Firebase Admin SDK when credentials are available (bypasses security rules).
 * Falls back to Client SDK + anonymous auth for local development.
 * Always returns valid JSON — never crashes to an HTML error page.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { token } = body;

    if (!token || typeof token !== 'string') {
      return NextResponse.json({ success: false, error: 'Token missing or invalid' }, { status: 400 });
    }

    const adminServices = getAdminServices();

    if (adminServices) {
      // ── ADMIN SDK PATH (bypasses all Firestore security rules) ──────────────
      return await validateWithAdmin(adminServices.db, token, request);
    } else {
      // ── CLIENT SDK FALLBACK (for local dev without credentials) ──────────────
      return await validateWithClientSdk(token, request);
    }
  } catch (error: any) {
    console.error('[Tracking API] Critical Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    }, { status: 500 });
  }
}

// ── Admin SDK Implementation ──────────────────────────────────────────────────

async function validateWithAdmin(db: FirebaseFirestore.Firestore, token: string, request: Request) {
  // 1. Fetch Token
  const tokenSnap = await db.collection('tracking_tokens').doc(token).get().catch((e: any) => {
    throw new Error(`Token fetch failed: ${e.message}`);
  });

  if (!tokenSnap.exists) {
    return NextResponse.json({ success: false, error: 'Invalid or expired tracking link' }, { status: 403 });
  }

  const tokenData = tokenSnap.data() as TrackingToken;

  if (!tokenData.active || (tokenData.expiresAt && tokenData.expiresAt < Date.now())) {
    return NextResponse.json({ success: false, error: 'Tracking link has expired or been disabled' }, { status: 403 });
  }

  // 2. Fetch Student
  const studentSnap = await db.collection('students').doc(tokenData.studentId).get().catch((e: any) => {
    throw new Error(`Student fetch failed: ${e.message}`);
  });

  if (!studentSnap.exists) {
    return NextResponse.json({ success: false, error: 'Student record not found' }, { status: 404 });
  }

  const studentData = studentSnap.data() as Student;

  // 3. Fetch Activities
  let activities: any[] = [];
  try {
    const activitiesSnap = await db
      .collection('activities')
      .where('studentId', '==', tokenData.studentId)
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get();
    activities = activitiesSnap.docs.map((d: FirebaseFirestore.QueryDocumentSnapshot) => d.data());
  } catch (e: any) {
    console.warn('[Tracking API] Activities fetch failed:', e.message);
  }

  return NextResponse.json({
    success: true,
    data: buildPayload(studentData, activities)
  });
}

// ── Client SDK Fallback Implementation ───────────────────────────────────────

async function validateWithClientSdk(token: string, request: Request) {
  const { serverDb } = await import('@/lib/firebase-server-sdk');
  const { doc, getDoc, collection, query, where, getDocs, limit, orderBy } = await import('firebase/firestore');
  const { signInAnonymously } = await import('firebase/auth');
  const { serverAuth } = await import('@/lib/firebase-server-sdk');

  // Authenticate anonymously so Firestore rules treat us as an authenticated request
  try {
    await signInAnonymously(serverAuth);
  } catch (e: any) {
    console.warn('[Tracking API] Anonymous auth failed:', e.message);
  }

  // 1. Fetch Token
  let tokenSnap;
  try {
    tokenSnap = await getDoc(doc(serverDb, 'tracking_tokens', token));
  } catch (e: any) {
    return NextResponse.json({
      success: false,
      error: 'Permission Denied at Token Check',
      details: e.message,
      hint: 'Update Firestore rules in Firebase Console to allow reads on tracking_tokens, or add a service account for full Admin SDK access.'
    }, { status: 403 });
  }

  if (!tokenSnap.exists()) {
    return NextResponse.json({ success: false, error: 'Invalid or expired tracking link' }, { status: 403 });
  }

  const tokenData = tokenSnap.data() as TrackingToken;

  if (!tokenData.active || (tokenData.expiresAt && tokenData.expiresAt < Date.now())) {
    return NextResponse.json({ success: false, error: 'Tracking link has expired or been disabled' }, { status: 403 });
  }

  // 2. Fetch Student
  let studentSnap;
  try {
    studentSnap = await getDoc(doc(serverDb, 'students', tokenData.studentId));
  } catch (e: any) {
    return NextResponse.json({
      success: false,
      error: 'Permission Denied at Profile Fetch',
      details: e.message
    }, { status: 403 });
  }

  if (!studentSnap.exists()) {
    return NextResponse.json({ success: false, error: 'Student record not found' }, { status: 404 });
  }

  const studentData = studentSnap.data() as Student;

  // 3. Fetch Activities
  let activities: any[] = [];
  try {
    const q = query(
      collection(serverDb, 'activities'),
      where('studentId', '==', tokenData.studentId),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    const snap = await getDocs(q);
    activities = snap.docs.map(d => d.data());
  } catch (e: any) {
    console.warn('[Tracking API] Activities fetch failed:', e.message);
  }

  return NextResponse.json({
    success: true,
    data: buildPayload(studentData, activities)
  });
}

// ── Shared payload builder ────────────────────────────────────────────────────

function buildPayload(studentData: Student, activities: any[]) {
  return {
    name: studentData.name,
    status: studentData.status,
    university: studentData.university || 'TBD',
    program: studentData.program || 'TBD',
    intake: studentData.intake || 'TBD',
    pofStatus: studentData.pofStatus || 'Pending',
    casStatus: studentData.casStatus || 'Standby',
    applications: studentData.applications || [],
    activities,
    lastUpdated: studentData.updatedAt || Date.now()
  };
}
