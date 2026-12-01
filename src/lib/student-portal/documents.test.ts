import { describe, expect, it } from "vitest";
import type { DocumentRequest } from "@/lib/types";
import { getApplicationDocumentRequestRows, getDocumentsPageMode, getStudentDocumentRequestStatus, getStudentRequirementStatus, isStoredDocumentAvailable, STUDENT_DOCUMENT_REQUIREMENTS } from "./documents";

describe("student documents route access", () => {
  it("keeps staff out of the student vault even when a linked record exists", () => {
    expect(getDocumentsPageMode({ isStudent: false, loading: false, hasStudent: true })).toBe("staff");
  });

  it("shows the unlinked state after a student lookup finishes without a record", () => {
    expect(getDocumentsPageMode({ isStudent: true, loading: false, hasStudent: false })).toBe("unlinked");
  });
});

describe("student document checklist", () => {
  it("shows a pending request as overdue after its due date without changing stored status", () => {
    const request: DocumentRequest = {
      id: "request-a", agencyId: "agency-a", studentId: "student-a", documentType: "Transcript",
      dueDate: 100, status: "Pending", requestedBy: "staff-a", createdAt: 1,
    };

    expect(getStudentDocumentRequestStatus(request, 101)).toBe("Overdue");
    expect(request.status).toBe("Pending");
  });

  it("preserves submitted and received request statuses after their due dates", () => {
    const base: DocumentRequest = {
      id: "request-a", agencyId: "agency-a", studentId: "student-a", documentType: "Transcript",
      dueDate: 100, status: "Submitted", requestedBy: "staff-a", createdAt: 1,
    };

    expect(getStudentDocumentRequestStatus(base, 101)).toBe("Submitted");
    expect(getStudentDocumentRequestStatus({ ...base, status: "Received" }, 101)).toBe("Received");
  });

  it("builds application document request rows with derived overdue state and due-date ordering", () => {
    const requests: DocumentRequest[] = [
      { id: "late", agencyId: "agency-a", studentId: "student-a", documentType: "Passport", dueDate: 10, status: "Pending", requestedBy: "staff-a", createdAt: 1 },
      { id: "soon", agencyId: "agency-a", studentId: "student-a", documentType: "Transcript", dueDate: 40, status: "Pending", requestedBy: "staff-a", createdAt: 2 },
      { id: "done", agencyId: "agency-a", studentId: "student-a", documentType: "CV", dueDate: 1, status: "Received", requestedBy: "staff-a", createdAt: 3 },
    ];

    expect(getApplicationDocumentRequestRows(requests, 20).map(({ id, effectiveStatus }) => ({ id, status: effectiveStatus }))).toEqual([
      { id: "late", status: "Overdue" },
      { id: "soon", status: "Pending" },
      { id: "done", status: "Received" },
    ]);
    expect(requests[0].status).toBe("Pending");
  });

  it("does not represent empty or fake placeholder URLs as stored files", () => {
    expect(isStoredDocumentAvailable("")).toBe(false);
    expect(isStoredDocumentAvailable("https://example.invalid/placeholder-document/fake.pdf")).toBe(false);
    expect(isStoredDocumentAvailable("https://storage.example.com/student/file.pdf")).toBe(true);
  });

  it("includes a TB test requirement", () => {
    expect(STUDENT_DOCUMENT_REQUIREMENTS.some((requirement) => requirement.type === "TB")).toBe(true);
  });

  it("covers the full student-facing checklist document set and the Other classification", () => {
    const expected = ["Passport", "Transcript", "SOP", "CV", "LOR", "POF", "TB", "English"];
    expect(STUDENT_DOCUMENT_REQUIREMENTS.map((requirement) => requirement.type)).toEqual(expected);
    expect(getStudentRequirementStatus([], "Other")).toBe("missing");
  });

  it("uses the newest document status for a requirement", () => {
    expect(getStudentRequirementStatus([
      { documentType: "Passport", status: "Verified", updatedAt: 100 },
      { documentType: "Passport", status: "Rejected", updatedAt: 200 },
    ], "Passport")).toBe("attention");
  });

  it("marks a missing requirement explicitly", () => {
    expect(getStudentRequirementStatus([], "Transcript")).toBe("missing");
  });
});
