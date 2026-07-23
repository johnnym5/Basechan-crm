"use server";

import { revalidatePath } from "next/cache";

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
  createdAt: number;
}

// In-memory persistent data store for server actions (or fallback when DB driver is not configured)
const memoryReminders = new Map<string, ReminderItem[]>();
const memoryNotes = new Map<string, NoteItem[]>();
const memoryDocuments = new Map<string, DocumentItem[]>();

// ── Reminders Server Actions ──────────────────────────────────────────────────

export async function getReminders(leadId: string): Promise<ReminderItem[]> {
  // Simulating DB fetch
  return memoryReminders.get(leadId) || [];
}

export async function createReminder(
  leadId: string,
  data: { note: string; date: string }
): Promise<ReminderItem> {
  if (!leadId) throw new Error("leadId is required");
  if (!data.note.trim() || !data.date) throw new Error("Note and date are required");

  const newReminder: ReminderItem = {
    id: `rem_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    leadId,
    note: data.note.trim(),
    date: data.date,
    status: "Pending",
    createdAt: Date.now(),
  };

  const list = memoryReminders.get(leadId) || [];
  memoryReminders.set(leadId, [newReminder, ...list]);

  revalidatePath("/dashboard/leads-management");
  return newReminder;
}

export async function toggleReminderStatus(
  reminderId: string,
  currentStatus: "Pending" | "Completed",
  leadId: string
): Promise<ReminderItem | null> {
  const list = memoryReminders.get(leadId) || [];
  const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
  
  const updatedList = list.map((r) =>
    r.id === reminderId ? { ...r, status: nextStatus } : r
  );
  memoryReminders.set(leadId, updatedList);

  revalidatePath("/dashboard/leads-management");
  return updatedList.find((r) => r.id === reminderId) || null;
}

// ── Notes Server Actions ──────────────────────────────────────────────────────

export async function getNotes(leadId: string): Promise<NoteItem[]> {
  return memoryNotes.get(leadId) || [];
}

export async function createNote(
  leadId: string,
  content: string,
  author = "Staff Member"
): Promise<NoteItem> {
  if (!leadId) throw new Error("leadId is required");
  if (!content.trim()) throw new Error("Note content cannot be empty");

  const newNote: NoteItem = {
    id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    leadId,
    author,
    content: content.trim(),
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    createdAt: Date.now(),
  };

  const list = memoryNotes.get(leadId) || [];
  memoryNotes.set(leadId, [newNote, ...list]);

  revalidatePath("/dashboard/leads-management");
  return newNote;
}

// ── Documents Server Actions ──────────────────────────────────────────────────

export async function getDocuments(leadId: string): Promise<DocumentItem[]> {
  return memoryDocuments.get(leadId) || [];
}

export async function uploadDocument(
  leadId: string,
  formData: FormData
): Promise<DocumentItem> {
  if (!leadId) throw new Error("leadId is required");

  const file = formData.get("file") as File | null;
  const customName = formData.get("name") as string | null;

  const fileName = customName?.trim() || file?.name || "Uploaded Document";

  // Note: For S3 / GCS uploads:
  // 1. ArrayBuffer buffer = await file.arrayBuffer();
  // 2. Upload buffer to bucket using AWS SDK or GCP Storage client.
  // 3. Return target CDN URL.

  const newDoc: DocumentItem = {
    id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    leadId,
    name: fileName,
    status: "Pending",
    date: new Date().toISOString().split("T")[0],
    fileUrl: file ? URL.createObjectURL ? "" : undefined : undefined,
    createdAt: Date.now(),
  };

  const list = memoryDocuments.get(leadId) || [];
  memoryDocuments.set(leadId, [newDoc, ...list]);

  revalidatePath("/dashboard/leads-management");
  return newDoc;
}

export async function updateDocumentStatus(
  docId: string,
  status: "Approved" | "Pending" | "Rejected",
  leadId: string
): Promise<DocumentItem | null> {
  const list = memoryDocuments.get(leadId) || [];
  const updatedList = list.map((d) => (d.id === docId ? { ...d, status } : d));
  memoryDocuments.set(leadId, updatedList);

  revalidatePath("/dashboard/leads-management");
  return updatedList.find((d) => d.id === docId) || null;
}
