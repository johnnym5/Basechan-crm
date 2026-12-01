import type { Message } from "@/lib/types";

export function isSupportedConversationChannel(channel: Message["channel"]): boolean {
  return channel === "In-App";
}

export function messageStatusLabel(status: Message["status"]): string {
  return status === "Queued" ? "Saved · waiting to sync" : status;
}

export function getStudentConversation(messages: Message[], studentId: string, agencyId: string): Message[] {
  if (!studentId || !agencyId) return [];

  return messages
    .filter((message) => message.type === "student-staff" && message.studentId === studentId && message.agencyId === agencyId)
    .sort((left, right) => left.timestamp - right.timestamp);
}

export function mergeStudentConversation(
  cached: Message[],
  remote: Message[],
  studentId: string,
  agencyId: string,
): Message[] {
  const messagesById = new Map<string, Message>();
  for (const message of getStudentConversation(cached, studentId, agencyId)) messagesById.set(message.id, message);
  for (const message of getStudentConversation(remote, studentId, agencyId)) messagesById.set(message.id, message);
  return [...messagesById.values()].sort((left, right) => left.timestamp - right.timestamp);
}

export async function submitConversationDraft<T extends { success: boolean }>(
  draft: string,
  send: (text: string) => Promise<T>,
): Promise<{ result: T; clearDraft: boolean } | null> {
  if (!draft.trim()) return null;
  const result = await send(draft);
  return { result, clearDraft: result.success };
}
