"use server";

/**
 * Lead Modules — Data Access Layer (Server Actions)
 *
 * Persistence strategy:
 *   1. Firebase Admin SDK (Firestore) when server credentials are configured.
 *      Data lives in subcollections: leads/{leadId}/reminders | notes | documents
 *   2. In-memory fallback when the Admin SDK is unavailable (local dev without
 *      service account). Data survives for the lifetime of the server process.
 */

import { revalidatePath } from "next/cache";
import { getAdminServices } from "@/lib/firebase-admin";

const LEADS_PATH = "/dashboard/leads-management";

export interface ReminderItem {
  id: string;
  leadId: string;
  note: string;
  date: string;
  status: "Pending" | "Completed";
  createdAt: number;
}

export interface NoteItem {
  id: string;
  leadId: string;
  author: string;
  authorId?: string;
  content: string;
  time: string;
  createdAt: number;
}

export interface DocumentItem {
  id: string;
  leadId: string;
  name: string;
  status: "Approved" | "Pending" | "Rejected";
  date: string;
  fileUrl?: string;
  size?: number;
  mimeType?: string;
  createdAt: number;
}

// ── In-memory fallback store (used only when Admin SDK is not configured) ────
const memoryReminders = new Map<string, ReminderItem[]>();
const memoryNotes = new Map<string, NoteItem[]>();
const memoryDocuments = new Map<string, DocumentItem[]>();

function db() {
  return getAdminServices()?.db ?? null;
}

function newId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── Reminders Server Actions ──────────────────────────────────────────────────

export async function getReminders(leadId: string): Promise<ReminderItem[]> {
  if (!leadId) throw new Error("leadId is required");

  const firestore = db();
  if (firestore) {
    const snap = await firestore
      .collection(`leads/${leadId}/reminders`)
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map((d) => ({ ...(d.data() as ReminderItem), id: d.id }));
  }
  return memoryReminders.get(leadId) ?? [];
}

export async function createReminder(
  leadId: string,
  data: { note: string; date: string }
): Promise<ReminderItem> {
  if (!leadId) throw new Error("leadId is required");
  if (!data.note?.trim() || !data.date) throw new Error("Note and date are required");

  const newReminder: ReminderItem = {
    id: newId("rem"),
    leadId,
    note: data.note.trim(),
    date: data.date,
    status: "Pending",
    createdAt: Date.now(),
  };

  const firestore = db();
  if (firestore) {
    await firestore.doc(`leads/${leadId}/reminders/${newReminder.id}`).set(newReminder);
  } else {
    memoryReminders.set(leadId, [newReminder, ...(memoryReminders.get(leadId) ?? [])]);
  }

  revalidatePath(LEADS_PATH);
  return newReminder;
}

export async function toggleReminderStatus(
  reminderId: string,
  currentStatus: "Pending" | "Completed",
  leadId: string
): Promise<ReminderItem | null> {
  if (!leadId || !reminderId) throw new Error("leadId and reminderId are required");
  const nextStatus: ReminderItem["status"] =
    currentStatus === "Pending" ? "Completed" : "Pending";

  const firestore = db();
  if (firestore) {
    const ref = firestore.doc(`leads/${leadId}/reminders/${reminderId}`);
    await ref.update({ status: nextStatus });
    const snap = await ref.get();
    revalidatePath(LEADS_PATH);
    return snap.exists ? { ...(snap.data() as ReminderItem), id: snap.id } : null;
  }

  const updatedList = (memoryReminders.get(leadId) ?? []).map((r) =>
    r.id === reminderId ? { ...r, status: nextStatus } : r
  );
  memoryReminders.set(leadId, updatedList);

  revalidatePath(LEADS_PATH);
  return updatedList.find((r) => r.id === reminderId) ?? null;
}

// ── Notes Server Actions ──────────────────────────────────────────────────────

export async function getNotes(leadId: string): Promise<NoteItem[]> {
  if (!leadId) throw new Error("leadId is required");

  const firestore = db();
  if (firestore) {
    const snap = await firestore
      .collection(`leads/${leadId}/notes`)
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map((d) => ({ ...(d.data() as NoteItem), id: d.id }));
  }
  return memoryNotes.get(leadId) ?? [];
}

export async function createNote(
  leadId: string,
  content: string,
  author = "Staff Member",
  authorId?: string
): Promise<NoteItem> {
  if (!leadId) throw new Error("leadId is required");
  if (!content?.trim()) throw new Error("Note content cannot be empty");

  const now = new Date();
  const newNote: NoteItem = {
    id: newId("note"),
    leadId,
    author,
    ...(authorId ? { authorId } : {}),
    content: content.trim(),
    time: now.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    createdAt: now.getTime(),
  };

  const firestore = db();
  if (firestore) {
    await firestore.doc(`leads/${leadId}/notes/${newNote.id}`).set(newNote);
  } else {
    memoryNotes.set(leadId, [newNote, ...(memoryNotes.get(leadId) ?? [])]);
  }

  revalidatePath(LEADS_PATH);
  return newNote;
}

// ── Documents Server Actions ──────────────────────────────────────────────────

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function getDocuments(leadId: string): Promise<DocumentItem[]> {
  if (!leadId) throw new Error("leadId is required");

  const firestore = db();
  if (firestore) {
    const snap = await firestore
      .collection(`leads/${leadId}/documents`)
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map((d) => ({ ...(d.data() as DocumentItem), id: d.id }));
  }
  return memoryDocuments.get(leadId) ?? [];
}

export async function uploadDocument(
  leadId: string,
  formData: FormData
): Promise<DocumentItem> {
  if (!leadId) throw new Error("leadId is required");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("A valid file is required");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File exceeds the 10 MB upload limit");
  }

  const customName = formData.get("name");
  const fileName =
    (typeof customName === "string" && customName.trim()) || file.name || "Uploaded Document";

  // Note: For actual cloud storage, you would upload the buffer here
  // and get a public fileUrl. For now, we store metadata.
  let fileUrl: string | undefined;

  const newDoc: DocumentItem = {
    id: newId("doc"),
    leadId,
    name: fileName,
    status: "Pending",
    date: new Date().toISOString().split("T")[0],
    ...(fileUrl ? { fileUrl } : {}),
    size: file.size,
    mimeType: file.type || "application/octet-stream",
    createdAt: Date.now(),
  };

  const firestore = db();
  if (firestore) {
    await firestore.doc(`leads/${leadId}/documents/${newDoc.id}`).set(newDoc);
  } else {
    memoryDocuments.set(leadId, [newDoc, ...(memoryDocuments.get(leadId) ?? [])]);
  }

  revalidatePath(LEADS_PATH);
  return newDoc;
}

export async function updateDocumentStatus(
  docId: string,
  status: "Approved" | "Pending" | "Rejected",
  leadId: string
): Promise<DocumentItem | null> {
  if (!leadId || !docId) throw new Error("leadId and docId are required");

  const firestore = db();
  if (firestore) {
    const ref = firestore.doc(`leads/${leadId}/documents/${docId}`);
    await ref.update({ status });
    const snap = await ref.get();
    revalidatePath(LEADS_PATH);
    return snap.exists ? { ...(snap.data() as DocumentItem), id: snap.id } : null;
  }

  const list = (memoryDocuments.get(leadId) ?? []).map((d) =>
    d.id === docId ? { ...d, status } : d
  );
  memoryDocuments.set(leadId, list);
  revalidatePath(LEADS_PATH);
  return list.find((d) => d.id === docId) ?? null;
}

