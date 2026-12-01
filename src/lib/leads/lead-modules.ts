import { leadService, type LeadWithAgent } from "@/app/dashboard/leads-management/leadService";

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

export interface ShortlistedProgram {
  id: string;
  institution: string;
  program: string;
  country?: string;
  status: "Shortlisted";
  createdAt: number;
}

export interface CallLogItem {
  id: string;
  outcome: string;
  durationMinutes?: number;
  notes: string;
  createdBy: string;
  createdAt: number;
}

export interface ReEnquiryItem {
  id: string;
  intake: string;
  reason: string;
  createdBy: string;
  createdAt: number;
}

type LeadWithModules = LeadWithAgent & {
  reminders?: ReminderItem[];
  notes?: NoteItem[];
  documents?: DocumentItem[];
  shortlistedPrograms?: ShortlistedProgram[];
  callLogs?: CallLogItem[];
  reenquiries?: ReEnquiryItem[];
};

async function getLead(leadId: string) {
  if (!leadId) throw new Error("leadId is required");
  return leadService.getLeadById(leadId) as Promise<LeadWithModules>;
}

function newId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

async function saveModule<K extends "reminders" | "notes" | "documents", T>(
  leadId: string,
  key: K,
  items: T[],
) {
  await getLead(leadId);
  await leadService.updateLead(leadId, { [key]: items });
}

export async function getReminders(leadId: string): Promise<ReminderItem[]> {
  const lead = await getLead(leadId);
  return [...(lead.reminders ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createReminder(
  leadId: string,
  data: { note: string; date: string },
): Promise<ReminderItem> {
  if (!data.note?.trim() || !data.date) throw new Error("Note and date are required");
  const lead = await getLead(leadId);
  const reminder: ReminderItem = {
    id: newId("rem"),
    leadId,
    note: data.note.trim(),
    date: data.date,
    status: "Pending",
    createdAt: Date.now(),
  };
  await leadService.updateLead(leadId, { reminders: [reminder, ...(lead.reminders ?? [])] });
  return reminder;
}

export async function toggleReminderStatus(
  reminderId: string,
  currentStatus: ReminderItem["status"],
  leadId: string,
): Promise<ReminderItem | null> {
  if (!reminderId) throw new Error("reminderId is required");
  const lead = await getLead(leadId);
  const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
  let updated: ReminderItem | null = null;
  const reminders = (lead.reminders ?? []).map((item) => {
    if (item.id !== reminderId) return item;
    updated = { ...item, status: nextStatus };
    return updated;
  });
  if (!updated) return null;
  await leadService.updateLead(leadId, { reminders });
  return updated;
}

export async function getNotes(leadId: string): Promise<NoteItem[]> {
  const lead = await getLead(leadId);
  return [...(lead.notes ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createNote(
  leadId: string,
  content: string,
  author = "Staff Member",
  authorId?: string,
): Promise<NoteItem> {
  if (!content?.trim()) throw new Error("Note content cannot be empty");
  const lead = await getLead(leadId);
  const now = new Date();
  const note: NoteItem = {
    id: newId("note"),
    leadId,
    author,
    ...(authorId ? { authorId } : {}),
    content: content.trim(),
    time: now.toLocaleString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    createdAt: now.getTime(),
  };
  await leadService.updateLead(leadId, { notes: [note, ...(lead.notes ?? [])] });
  return note;
}

export async function getDocuments(leadId: string): Promise<DocumentItem[]> {
  const lead = await getLead(leadId);
  return [...(lead.documents ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function uploadDocument(leadId: string, formData: FormData): Promise<DocumentItem> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("A valid file is required");
  if (file.size > 10 * 1024 * 1024) throw new Error("File exceeds the 10 MB upload limit");
  const lead = await getLead(leadId);
  const customName = formData.get("name");
  const document: DocumentItem = {
    id: newId("doc"),
    leadId,
    name: typeof customName === "string" && customName.trim() ? customName.trim() : file.name,
    status: "Pending",
    date: new Date().toISOString().slice(0, 10),
    size: file.size,
    mimeType: file.type || "application/octet-stream",
    createdAt: Date.now(),
  };
  await leadService.updateLead(leadId, { documents: [document, ...(lead.documents ?? [])] });
  return document;
}

export async function updateDocumentStatus(
  docId: string,
  status: DocumentItem["status"],
  leadId: string,
): Promise<DocumentItem | null> {
  if (!docId) throw new Error("docId is required");
  const lead = await getLead(leadId);
  let updated: DocumentItem | null = null;
  const documents = (lead.documents ?? []).map((document) => {
    if (document.id !== docId) return document;
    updated = { ...document, status };
    return updated;
  });
  if (!updated) return null;
  await leadService.updateLead(leadId, { documents });
  return updated;
}

export async function getShortlistedPrograms(leadId: string): Promise<ShortlistedProgram[]> {
  const lead = await getLead(leadId);
  return [...(lead.shortlistedPrograms ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function addShortlistedProgram(
  leadId: string,
  input: { institution: string; program: string; country?: string },
): Promise<ShortlistedProgram> {
  const institution = input.institution.trim();
  const program = input.program.trim();
  if (!institution || !program) throw new Error("Institution and program are required.");

  const lead = await getLead(leadId);
  const item: ShortlistedProgram = {
    id: newId("program"),
    institution,
    program,
    ...(input.country?.trim() ? { country: input.country.trim() } : {}),
    status: "Shortlisted",
    createdAt: Date.now(),
  };
  await leadService.updateLead(leadId, { shortlistedPrograms: [item, ...(lead.shortlistedPrograms ?? [])] });
  return item;
}

export async function removeShortlistedProgram(leadId: string, programId: string): Promise<boolean> {
  if (!programId) throw new Error("Program ID is required.");
  const lead = await getLead(leadId);
  const programs = lead.shortlistedPrograms ?? [];
  if (!programs.some((item) => item.id === programId)) return false;
  await leadService.updateLead(leadId, { shortlistedPrograms: programs.filter((item) => item.id !== programId) });
  return true;
}

export async function getCallLogs(leadId: string): Promise<CallLogItem[]> {
  const lead = await getLead(leadId);
  return [...(lead.callLogs ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createCallLog(
  leadId: string,
  input: { outcome: string; durationMinutes?: number; notes: string; createdBy: string },
): Promise<CallLogItem> {
  const outcome = input.outcome.trim();
  if (!outcome) throw new Error("Call outcome is required.");
  if (input.durationMinutes !== undefined && (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 0 || input.durationMinutes > 1440)) {
    throw new Error("Call duration must be between 0 and 1440 minutes.");
  }
  const lead = await getLead(leadId);
  const item: CallLogItem = {
    id: newId("call"),
    outcome,
    ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
    notes: input.notes.trim(),
    createdBy: input.createdBy.trim() || "Staff member",
    createdAt: Date.now(),
  };
  await leadService.updateLead(leadId, { callLogs: [item, ...(lead.callLogs ?? [])] });
  return item;
}

export async function getReEnquiries(leadId: string): Promise<ReEnquiryItem[]> {
  const lead = await getLead(leadId);
  return [...(lead.reenquiries ?? [])].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createReEnquiry(
  leadId: string,
  input: { intake: string; reason: string; createdBy: string },
): Promise<ReEnquiryItem> {
  const intake = input.intake.trim();
  if (!intake) throw new Error("Intake is required.");
  const lead = await getLead(leadId);
  const item: ReEnquiryItem = {
    id: newId("reenquiry"),
    intake,
    reason: input.reason.trim(),
    createdBy: input.createdBy.trim() || "Staff member",
    createdAt: Date.now(),
  };
  await leadService.updateLead(leadId, { reenquiries: [item, ...(lead.reenquiries ?? [])] });
  return item;
}
