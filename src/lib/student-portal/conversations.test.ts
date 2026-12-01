import { describe, expect, it } from "vitest";
import type { Message } from "@/lib/types";
import { getStudentConversation, isSupportedConversationChannel, mergeStudentConversation, messageStatusLabel, submitConversationDraft } from "./conversations";

const message = (id: string, studentId: string, timestamp: number, type: Message["type"] = "student-staff"): Message => ({
  id,
  agencyId: "agency",
  studentId,
  text: id,
  senderId: "sender",
  senderName: "Sender",
  senderRole: "student",
  type,
  channel: "In-App",
  status: "Sent",
  timestamp,
  updatedAt: timestamp,
});

describe("getStudentConversation", () => {
  it("keeps the student thread in-app only until external delivery is integrated", () => {
    expect(isSupportedConversationChannel("In-App")).toBe(true);
    expect(isSupportedConversationChannel("Email")).toBe(false);
    expect(isSupportedConversationChannel("WhatsApp")).toBe(false);
  });

  it("labels queued messages as saved locally rather than sent", () => {
    expect(messageStatusLabel("Queued")).toBe("Saved · waiting to sync");
    expect(messageStatusLabel("Sent")).toBe("Sent");
  });

  it("returns only the requested student's student-staff messages in chronological order", () => {
    const messages = [message("later", "student-1", 20), message("other", "student-2", 5), message("earlier", "student-1", 10)];
    expect(getStudentConversation(messages, "student-1", "agency").map(({ id }) => id)).toEqual(["earlier", "later"]);
  });

  it("excludes internal messages even if they carry the student's id", () => {
    expect(getStudentConversation([message("internal", "student-1", 1, "staff-internal")], "student-1", "agency")).toEqual([]);
  });

  it("excludes records from another agency even when the student id matches", () => {
    const crossAgency = { ...message("cross", "student-1", 1), agencyId: "agency-other" };
    expect(getStudentConversation([crossAgency], "student-1", "agency")).toEqual([]);
  });

  it("returns no records without a student identity", () => {
    expect(getStudentConversation([message("message", "student-1", 1)], "student-1", "")).toEqual([]);
  });

  it("merges cached and remote records by id and keeps chronological order", () => {
    const cached = [message("first", "student-1", 10), message("pending", "student-1", 30)];
    const remote = [{ ...message("first", "student-1", 10), text: "Confirmed from server" }, message("second", "student-1", 20)];
    const merged = mergeStudentConversation(cached, remote, "student-1", "agency");
    expect(merged.map((item) => item.id)).toEqual(["first", "second", "pending"]);
    expect(merged[0].text).toBe("Confirmed from server");
  });

  it("preserves a draft and does not report sent when persistence fails", async () => {
    const outcome = await submitConversationDraft(" keep this draft ", async () => ({
      success: false as const,
      reason: "persistence-failed",
    }));
    expect(outcome).toEqual({ result: { success: false, reason: "persistence-failed" }, clearDraft: false });
  });

  it("clears a draft only after the message send succeeds", async () => {
    const outcome = await submitConversationDraft("hello", async () => ({ success: true as const }));
    expect(outcome?.clearDraft).toBe(true);
  });
});
