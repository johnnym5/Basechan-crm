import { describe, expect, it } from "vitest";
import type { CounsellingSession } from "@/store/useCounsellingStore";
import { getStudentCounsellingSessions, getUpcomingCounsellingSessions } from "./counselling";

const session = (
  id: string,
  studentId: string | undefined,
  date: string,
  time: string,
  status: CounsellingSession["status"],
  agencyId = "agency-a",
): CounsellingSession => ({
  id,
  agencyId,
  studentId: studentId || "",
  studentName: "Student Name",
  counselorId: "advisor-1",
  date,
  time,
  status,
  topic: "Study plans",
  createdAt: 1,
});

describe("getStudentCounsellingSessions", () => {
  it("scopes by student and agency and orders by actual date and time", () => {
    const sessions = [
      session("late", "student-1", "2026-06-01", "1:30 PM", "scheduled"),
      session("other-student", "student-2", "2026-06-01", "3:00 PM", "scheduled"),
      session("other-agency", "student-1", "2026-06-02", "9:00 AM", "scheduled", "agency-b"),
      session("early", "student-1", "2026-06-01", "9:00 AM", "scheduled"),
      session("noon", "student-1", "2026-06-01", "12:00 PM", "completed"),
      session("older", "student-1", "2026-05-01", "10:00 AM", "completed"),
    ];
    expect(getStudentCounsellingSessions(sessions, "student-1", "agency-a").map(({ id }) => id))
      .toEqual(["late", "noon", "early", "older"]);
  });

  it("returns no sessions for missing identity or empty history", () => {
    const sessions = [session("one", "student-1", "2026-06-01", "10:00 AM", "scheduled")];
    expect(getStudentCounsellingSessions(sessions, "", "agency-a")).toEqual([]);
    expect(getStudentCounsellingSessions(sessions, "student-1", "")).toEqual([]);
    expect(getStudentCounsellingSessions([], "student-1", "agency-a")).toEqual([]);
  });

  it("preserves completed, cancelled, and unassigned sessions for display", () => {
    const sessions = [
      session("scheduled", "student-1", "2026-06-04", "10:00 AM", "scheduled"),
      session("completed", "student-1", "2026-06-03", "10:00 AM", "completed"),
      session("cancelled", "student-1", "2026-06-02", "10:00 AM", "cancelled"),
      { ...session("unassigned", "student-1", "2026-06-01", "10:00 AM", "scheduled"), counselorId: "" },
    ];
    expect(getStudentCounsellingSessions(sessions, "student-1", "agency-a").map(({ id }) => id))
      .toEqual(["scheduled", "completed", "cancelled", "unassigned"]);
  });

  it("does not count past or undated scheduled sessions as upcoming", () => {
    const sessions = [
      session("future", "student-1", "2026-06-02", "10:00 AM", "scheduled"),
      session("past", "student-1", "2026-06-01", "9:00 AM", "scheduled"),
      session("completed-future", "student-1", "2026-06-03", "9:00 AM", "completed"),
      session("invalid-date", "student-1", "not-a-date", "9:00 AM", "scheduled"),
    ];
    expect(getUpcomingCounsellingSessions(sessions, Date.parse("2026-06-01T12:00:00"))).toEqual([sessions[0]]);
  });
});
