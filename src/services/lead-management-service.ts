import {
  collection,
  doc,
  query,
  where,
  limit,
  startAfter,
  updateDoc,
  addDoc,
  serverTimestamp,
  getDocs,
  Timestamp,
  QueryConstraint,
  DocumentData,
  QueryDocumentSnapshot,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';

// ==========================================
// 1. LEAD ACTION FUNCTIONS
// ==========================================

/**
 * Updates the lead's owner fields and logs the transfer in a history sub-collection.
 */
export const transferLead = async (leadId: string, currentOwnerId: string, newOwnerId: string, agencyId: string) => {
  const identity = await getCurrentTrustedIdentity();
  if (!identity || identity.agencyId !== agencyId) {
    throw new Error('Lead transfer is unavailable for the current account.');
  }

  const leadRef = doc(db, 'leads', leadId);
  const transferLogRef = collection(db, `leads/${leadId}/transferHistory`);

  // Update owner in the lead document
  await updateDoc(leadRef, {
    ownerId: newOwnerId,
    previousOwnerId: currentOwnerId,
    updatedAt: serverTimestamp()
  });

  // Log the transfer
  await addDoc(transferLogRef, {
    from: currentOwnerId,
    to: newOwnerId,
    agencyId,
    actorId: identity.uid,
    transferredAt: serverTimestamp()
  });
};

/**
 * Updates the tags array on the lead document.
 */
export const assignLeadTag = async (leadId: string, tagArray: string[]) => {
  const leadRef = doc(db, 'leads', leadId);
  await updateDoc(leadRef, {
    tags: tagArray,
    updatedAt: serverTimestamp()
  });
};

/**
 * Sets the assigned_staff_id and the assigned_type (e.g., 'direct', 'round-robin').
 */
export const assignStaff = async (leadId: string, staffId: string, assignedType: 'direct' | 'round-robin' | string) => {
  const leadRef = doc(db, 'leads', leadId);
  await updateDoc(leadRef, {
    assigned_staff_id: staffId,
    assigned_type: assignedType,
    lead_assigned_at: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
};

/**
 * Creates a new document inside a counselling collection linked to this leadId.
 */
export const createCounselling = async (leadId: string, counsellingData: any, agencyId: string) => {
  const counsellingRef = collection(db, 'counselling');
  const docRef = await addDoc(counsellingRef, {
    ...counsellingData,
    leadId,
    agencyId,
    createdAt: serverTimestamp()
  });

  // Update the boolean flag on the lead for efficient querying
  const leadRef = doc(db, 'leads', leadId);
  await updateDoc(leadRef, {
    has_counselling: true,
    updatedAt: serverTimestamp()
  });

  return docRef.id;
};

/**
 * Retrieves or initializes a chat room reference mapped to the lead's contact metadata.
 */
export const openChat = async (leadId: string, agencyId: string) => {
  const chatRoomsRef = collection(db, 'chatRooms');
  const q = query(chatRoomsRef, where('leadId', '==', leadId), where('agencyId', '==', agencyId), limit(1));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    return snapshot.docs[0].id;
  }

  // Initialize new chat room if none exists
  const newChatRef = await addDoc(chatRoomsRef, {
    leadId,
    agencyId,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return newChatRef.id;
};

/**
 * Marks a lead for re-entry/re-engagement, resetting specific sub-stages or updating a reentry_count field.
 */
export const handleReentry = async (leadId: string) => {
  const leadRef = doc(db, 'leads', leadId);
  await updateDoc(leadRef, {
    lead_stage: 'Re-engaged',
    lead_sub_stage: 'Contact Attempt',
    is_reentry: true,
    reentered_at: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
};

// ==========================================
// 2. ADVANCED FILTER & SORT QUERY ENGINE
// ==========================================

export interface LeadFilters {
  // Demographics & Location
  source_country?: string;
  nearest_center?: string;
  destination_country?: string;
  
  // Marketing & Tracking
  campaign?: string;
  campaign_data_type?: string;
  source?: string;

  // Flags/Booleans (Should be explicitly true/false in DB)
  has_document?: boolean;
  has_application?: boolean;
  has_counselling?: boolean;
  pending_task?: boolean;

  // Date Ranges (Format expected: { from: Date, to: Date })
  created_from_to?: { from: Date; to: Date };
  converted_at?: { from: Date; to: Date };
  lead_assigned_at?: { from: Date; to: Date };
  status_at?: { from: Date; to: Date };

  // Pipeline Stages
  lead_stage?: string;
  lead_sub_stage?: string;
  application_stage?: string;
  application_sub_stage?: string;

  // Staff Hierarchy
  staff_branch?: string;
  role?: string;
  staff?: string;
}

/**
 * Builds and executes a dynamic Firestore query using standard V9+ modular functions.
 * Returns results limited to 25 items and supports cursor pagination via startAfter.
 * 
 * @param filters The LeadFilters object containing requested query constraints.
 * @param lastVisibleDoc The last QueryDocumentSnapshot from the previous batch for pagination.
 */
export const fetchLeadsWithFilters = async (
  filters: LeadFilters, 
  lastVisibleDoc?: QueryDocumentSnapshot<DocumentData>
) => {
  const leadsRef = collection(db, 'leads');
  const constraints: QueryConstraint[] = [];

  // ==========================================
  // Dynamic Query Building
  // Loop through filterObject and append where()
  // ==========================================

  // --- Demographics & Location ---
  if (filters.source_country) constraints.push(where('source_country', '==', filters.source_country));
  if (filters.nearest_center) constraints.push(where('nearest_center', '==', filters.nearest_center));
  if (filters.destination_country) constraints.push(where('destination_country', '==', filters.destination_country));

  // --- Marketing & Tracking ---
  if (filters.campaign) constraints.push(where('campaign', '==', filters.campaign));
  if (filters.campaign_data_type) constraints.push(where('campaign_data_type', '==', filters.campaign_data_type));
  if (filters.source) constraints.push(where('source', '==', filters.source));

  // --- Flags / Booleans ---
  if (filters.has_document !== undefined) constraints.push(where('has_document', '==', filters.has_document));
  if (filters.has_application !== undefined) constraints.push(where('has_application', '==', filters.has_application));
  if (filters.has_counselling !== undefined) constraints.push(where('has_counselling', '==', filters.has_counselling));
  if (filters.pending_task !== undefined) constraints.push(where('pending_task', '==', filters.pending_task));

  // --- Pipeline Stages ---
  if (filters.lead_stage) constraints.push(where('lead_stage', '==', filters.lead_stage));
  if (filters.lead_sub_stage) constraints.push(where('lead_sub_stage', '==', filters.lead_sub_stage));
  if (filters.application_stage) constraints.push(where('application_stage', '==', filters.application_stage));
  if (filters.application_sub_stage) constraints.push(where('application_sub_stage', '==', filters.application_sub_stage));

  // --- Staff Hierarchy ---
  if (filters.staff_branch) constraints.push(where('staff_branch', '==', filters.staff_branch));
  if (filters.role) constraints.push(where('role', '==', filters.role));
  if (filters.staff) constraints.push(where('assigned_staff_id', '==', filters.staff));

  // --- Date Ranges ---
  // NOTE: Firebase queries only allow range filters (>, <, >=, <=) on a SINGLE field per query.
  let orderByField = 'createdAt'; // default sort field

  if (filters.created_from_to) {
    constraints.push(where('createdAt', '>=', Timestamp.fromDate(filters.created_from_to.from)));
    constraints.push(where('createdAt', '<=', Timestamp.fromDate(filters.created_from_to.to)));
    orderByField = 'createdAt';
  } else if (filters.converted_at) {
    constraints.push(where('converted_at', '>=', Timestamp.fromDate(filters.converted_at.from)));
    constraints.push(where('converted_at', '<=', Timestamp.fromDate(filters.converted_at.to)));
    orderByField = 'converted_at';
  } else if (filters.lead_assigned_at) {
    constraints.push(where('lead_assigned_at', '>=', Timestamp.fromDate(filters.lead_assigned_at.from)));
    constraints.push(where('lead_assigned_at', '<=', Timestamp.fromDate(filters.lead_assigned_at.to)));
    orderByField = 'lead_assigned_at';
  } else if (filters.status_at) {
    constraints.push(where('status_at', '>=', Timestamp.fromDate(filters.status_at.from)));
    constraints.push(where('status_at', '<=', Timestamp.fromDate(filters.status_at.to)));
    orderByField = 'status_at';
  }

  // --- Ordering and Pagination ---
  // If a range query is used, orderBy MUST be on the same field as the range query.
  constraints.push(orderBy(orderByField, 'desc'));

  if (lastVisibleDoc) {
    constraints.push(startAfter(lastVisibleDoc));
  }

  // Strictly limit results to 25 documents per batch as requested
  constraints.push(limit(25));

  // Execute Query
  const q = query(leadsRef, ...constraints);
  const snapshot = await getDocs(q);

  // Extract the last document for the next pagination request
  const newLastVisible = snapshot.docs[snapshot.docs.length - 1];

  // Map snapshot back into a usable object array
  const leads = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

  return { leads, lastVisibleDoc: newLastVisible };
};
