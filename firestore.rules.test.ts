import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where, type Firestore } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

let env: RulesTestEnvironment;
const rules = readFileSync(resolve(process.cwd(), "firestore.rules"), "utf8");
const staffClaims = { role: "admin", agencyId: "agency-a", active: true };

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-security-rules",
    firestore: { rules },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "students/student-a"), {
      agencyId: "agency-a", userId: "student-user", parentId: "parent-user", assignedAgentId: "agent-a",
    });
    await setDoc(doc(db, "students/student-c"), { agencyId: "agency-a", userId: "", email: "new@student.org" });
    await setDoc(doc(db, "students/student-b"), { agencyId: "agency-b", userId: "other-student" });
    await setDoc(doc(db, "schools/school-a"), { agencyId: "agency-a", name: "Agency A University" });
    await setDoc(doc(db, "schools/school-b"), { agencyId: "agency-b", name: "Agency B University" });
    await setDoc(doc(db, "tasks/task-a"), {
      agencyId: "agency-a", studentId: "student-a", title: "Follow up", status: "pending",
    });
    await setDoc(doc(db, "tasks/task-assigned"), {
      agencyId: "agency-a", studentId: "student-a", title: "Staff follow up", status: "pending", assignedToId: "agent-b",
    });
    await setDoc(doc(db, "users/agent-b"), { uid: "agent-b", agencyId: "agency-a", role: "agent", status: "Active" });
    await setDoc(doc(db, "counsellingSessions/session-a"), {
      agencyId: "agency-a", studentId: "student-a", studentName: "Ada", counselorId: "counselor-a",
      date: "2026-11-20", time: "10:00 AM", status: "scheduled", topic: "Applications", createdAt: 1,
    });
    await setDoc(doc(db, "students/student-user"), { agencyId: "agency-a", uid: "student-user", status: "Active" });
    await setDoc(doc(db, "leads/lead-a"), {
      agencyId: "agency-a", assignedAgentId: "agent-a", ownerId: "admin-a",
    });
    await setDoc(doc(db, "leads/lead-legacy-staff"), {
      agencyId: "agency-a", assigned_staff_id: "agent-a",
    });
    await setDoc(doc(db, "leads/lead-legacy-owner"), {
      agencyId: "agency-a", ownerId: "agent-a",
    });
    await setDoc(doc(db, "leads/lead-foreign-owner"), {
      agencyId: "agency-b", ownerId: "agent-a",
    });
    await setDoc(doc(db, "applications/application-a"), {
      agencyId: "agency-a", studentId: "student-a", assignedAgentId: "agent-a",
      assignedStaff: { id: "counselor-a", name: "Counselor A" }, stage: "Submitted", status: "Submitted",
    });
    await setDoc(doc(db, "invoices/invoice-a"), {
      agencyId: "agency-a", studentId: "student-a", schoolId: "school-a", amount: 100, currency: "GBP",
      type: "Tuition", status: "Unpaid", dueDate: 100, paidAmount: 0, createdAt: 1, updatedAt: 1,
    });
    await setDoc(doc(db, "serviceRequests/request-a"), {
      id: "request-a", agencyId: "agency-a", studentId: "student-a", type: "Travel", status: "New",
      airport: "LHR", createdAt: 1, updatedAt: 1,
    });
    await setDoc(doc(db, "documents/document-a"), {
      id: "document-a", agencyId: "agency-a", studentId: "student-a", fileName: "passport.pdf", fileUrl: "https://storage.example.test/passport.pdf",
      fileSize: "120 KB", documentType: "Passport", status: "Uploaded", version: "1", uploadedBy: "student-user", createdAt: 1, updatedAt: 1,
    });
    await setDoc(doc(db, "documentRequests/request-a"), {
      id: "request-a", agencyId: "agency-a", studentId: "student-a", documentType: "Transcript", dueDate: 100,
      status: "Pending", requestedBy: "ops-a", createdAt: 1, updatedAt: 1,
    });
    await setDoc(doc(db, "messages/message-student-a"), {
      agencyId: "agency-a", studentId: "student-a", type: "student-staff", senderId: "student-user",
      senderRole: "student", text: "Hello", channel: "In-App", status: "Sent", timestamp: 1,
    });
    await setDoc(doc(db, "messages/message-internal-a"), {
      agencyId: "agency-a", type: "staff-internal", senderId: "admin-a", senderRole: "admin",
      text: "Team update", channel: "In-App", status: "Sent", timestamp: 2,
    });
  });
});

afterAll(async () => env?.cleanup());

describe("Firestore authorization rules", () => {
  it("denies anonymous reads and writes on protected roots", async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "students/student-a")));
    await assertFails(getDocs(collection(db, "students")));
    await assertFails(setDoc(doc(db, "students/new"), { agencyId: "agency-a" }));
    await assertFails(getDoc(doc(db, "users/someone")));
  });

  it("denies anonymous access across every path in the reviewed matrix", async () => {
    const db = env.unauthenticatedContext().firestore();
    const paths = [
      "users/user-a", "students/student-a", "tasks/task-a", "activities/activity-a", "documents/document-a",
      "studentAccountLinkRequests/request-a",
      "settings/setting-a", "schools/school-a", "invoices/invoice-a", "notices/notice-a", "messages/message-a",
      "branches/branch-a", "system_logs/log-a", "leads/lead-a", "documentRequests/request-a",
      "serviceRequests/request-a", "commissionRules/rule-a", "commissionRecords/record-a", "payments/payment-a",
      "schoolSearchLogs/search-a", "attendance/attendance-a", "tracking_tokens/token-a", "import_batches/batch-a",
      "applications/application-a", "counsellingSessions/session-a", "counselling/session-a", "chatRooms/room-a",
      "leads/lead-a/transferHistory/event-a",
    ];
    for (const path of paths) await assertFails(getDoc(doc(db, path)));
  });

  it("lets admins manage agency partner email access while a listed user can only read their own entry", async () => {
    const adminDb = env.authenticatedContext("admin-a", staffClaims).firestore();
    const agentDb = env.authenticatedContext("agent-user", { email: "agent@partner.org" }).firestore();
    const studentDb = env.authenticatedContext("new-student", { email: "new@student.org" }).firestore();
    await assertSucceeds(setDoc(doc(adminDb, "partnerAgentWhitelist/agent@partner.org"), {
      email: "agent@partner.org", organisationName: "Partner Org", agencyId: "agency-a", role: "agent", active: true,
    }));
    await assertSucceeds(getDoc(doc(agentDb, "partnerAgentWhitelist/agent@partner.org")));
    await assertSucceeds(getDoc(doc(studentDb, "partnerAgentWhitelist/new@student.org")));
    await assertFails(getDocs(collection(agentDb, "partnerAgentWhitelist")));
    await assertFails(setDoc(doc(agentDb, "partnerAgentWhitelist/forged"), {
      email: "forged@partner.org", organisationName: "Other", agencyId: "agency-a", role: "agent",
    }));
    await assertFails(setDoc(doc(adminDb, "partnerAgentWhitelist/cross-agency"), {
      email: "agent@elsewhere.org", organisationName: "Other", agencyId: "agency-b", role: "agent",
    }));
  });

  it("permits a pending user to store account classification without trusted role claims", async () => {
    const db = env.authenticatedContext("new-user").firestore();
    await assertSucceeds(setDoc(doc(db, "users/new-user"), {
      uid: "new-user", id: "new-user", fullName: "New Agent", email: "agent@partner.org",
      requestedRole: "agent", status: "Pending", createdAt: 1, updatedAt: 1,
    }));
    await assertFails(setDoc(doc(db, "users/forged-user"), {
      uid: "forged-user", id: "forged-user", fullName: "Forged", email: "forged@partner.org",
      role: "admin", agencyId: "agency-a", status: "Active", createdAt: 1, updatedAt: 1,
    }));
  });

  it("allows a verified student to request a link only to their matching unlinked record", async () => {
    const studentDb = env.authenticatedContext("new-student", {
      email: "new@student.org", email_verified: true,
    }).firestore();
    await assertSucceeds(setDoc(doc(studentDb, "studentAccountLinkRequests/new-student_student-c"), {
      id: "new-student_student-c", uid: "new-student", studentId: "student-c", agencyId: "agency-a",
      email: "new@student.org", fullName: "New Student", status: "Pending", createdAt: 1, updatedAt: 1,
    }));
    await assertFails(setDoc(doc(studentDb, "studentAccountLinkRequests/new-student_student-a"), {
      id: "new-student_student-a", uid: "new-student", studentId: "student-a", agencyId: "agency-a",
      email: "new@student.org", fullName: "New Student", status: "Pending", createdAt: 1, updatedAt: 1,
    }));
    const unverifiedDb = env.authenticatedContext("unverified", { email: "new@student.org" }).firestore();
    await assertFails(setDoc(doc(unverifiedDb, "studentAccountLinkRequests/unverified_student-c"), {
      id: "unverified_student-c", uid: "unverified", studentId: "student-c", agencyId: "agency-a",
      email: "new@student.org", status: "Pending", createdAt: 1, updatedAt: 1,
    }));
  });

  it("requires agency staff to atomically approve a link request and link the matching student", async () => {
    const staffDb = env.authenticatedContext("admin-a", staffClaims).firestore();
    const request = doc(staffDb, "studentAccountLinkRequests/new-student_student-c");
    const student = doc(staffDb, "students/student-c");
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "studentAccountLinkRequests/new-student_student-c"), {
        id: "new-student_student-c", uid: "new-student", studentId: "student-c", agencyId: "agency-a",
        email: "new@student.org", status: "Pending", createdAt: 1, updatedAt: 1,
      });
    });
    const { writeBatch } = await import("firebase/firestore");
    const batch = writeBatch(staffDb);
    batch.update(request, { status: "Approved", reviewedBy: "admin-a", reviewedAt: 2, updatedAt: 2 });
    batch.update(student, {
      userId: "new-student", accountLinkRequestId: "new-student_student-c", accountLinkedAt: 2,
      accountLinkedBy: "admin-a", updatedAt: 2,
    });
    await assertSucceeds(batch.commit());

    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "studentAccountLinkRequests/forged_student-a"), {
        id: "forged_student-a", uid: "attacker", studentId: "student-a", agencyId: "agency-a",
        email: "attacker@example.org", status: "Pending", createdAt: 1, updatedAt: 1,
      });
    });
    const forgedBatch = writeBatch(staffDb);
    forgedBatch.update(doc(staffDb, "studentAccountLinkRequests/forged_student-a"), {
      status: "Approved", reviewedBy: "admin-a", reviewedAt: 2, updatedAt: 2,
    });
    forgedBatch.update(doc(staffDb, "students/student-a"), {
      userId: "attacker", accountLinkRequestId: "forged_student-a", accountLinkedAt: 2,
      accountLinkedBy: "admin-a", updatedAt: 2,
    });
    await assertFails(forgedBatch.commit());
  });

  it("isolates agency data and ignores forged agency fields", async () => {
    const db = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertFails(getDoc(doc(db, "students/student-b")));
    await assertFails(getDocs(collection(db, "students")));
    await assertSucceeds(getDocs(query(collection(db, "students"), where("agencyId", "==", "agency-a"))));
    await assertFails(setDoc(doc(db, "students/forged"), { agencyId: "agency-b", userId: "admin-a" }));
    await assertSucceeds(setDoc(doc(db, "students/new-a"), {
      agencyId: "agency-a", userId: "new-user", status: "Lead", businessModel: "B2C",
    }));
  });

  it("scopes institution reads and restricts institution management", async () => {
    const adminDb = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertSucceeds(getDoc(doc(adminDb, "schools/school-a")));
    await assertFails(getDoc(doc(adminDb, "schools/school-b")));
    await assertFails(getDocs(collection(adminDb, "schools")));
    await assertSucceeds(getDocs(query(collection(adminDb, "schools"), where("agencyId", "==", "agency-a"))));

    const operationsDb = env.authenticatedContext("ops-a", {
      role: "operations", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(setDoc(doc(operationsDb, "schools/new-school"), {
      agencyId: "agency-a", name: "New University",
    }));
    await assertFails(deleteDoc(doc(operationsDb, "schools/school-a")));
    await assertFails(setDoc(doc(operationsDb, "schools/forged-school"), {
      agencyId: "agency-b", name: "Forged University",
    }));

    await assertSucceeds(deleteDoc(doc(adminDb, "schools/school-a")));
  });

  it("allows a student and parent to read only linked student records", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(studentDb, "students/student-a")));
    await assertFails(getDoc(doc(studentDb, "students/student-b")));
    await assertSucceeds(getDoc(doc(parentDb, "students/student-a")));
    await assertFails(getDoc(doc(parentDb, "students/student-user")));
  });

  it("allows an unlinked verified account to look up only its exact email-matched student record", async () => {
    const db = env.authenticatedContext("new-student", {
      email: "new@student.org", email_verified: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(db, "students/student-c")));
    await assertFails(getDoc(doc(db, "students/student-a")));
    const unverified = env.authenticatedContext("unverified", { email: "new@student.org" }).firestore();
    await assertFails(getDoc(doc(unverified, "students/student-c")));
  });

  it("allows an assigned agent to read and log activity only for their assigned student", async () => {
    const agentDb = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(setDoc(doc(agentDb, "activities/agent-note"), {
      agencyId: "agency-a", studentId: "student-a", type: "note", title: "Follow up",
      description: "Called student", createdBy: "agent-a", createdAt: 3,
    }));
    await assertSucceeds(getDocs(query(
      collection(agentDb, "activities"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-a"),
    )));
    await assertFails(setDoc(doc(agentDb, "activities/unassigned-note"), {
      agencyId: "agency-a", studentId: "student-c", type: "note", title: "No access",
      description: "", createdBy: "agent-a", createdAt: 4,
    }));
    await assertFails(setDoc(doc(agentDb, "activities/forged-note"), {
      agencyId: "agency-b", studentId: "student-a", type: "note", title: "Wrong agency",
      description: "", createdBy: "agent-a", createdAt: 5,
    }));
  });

  it("limits document verification and request updates to linked staff and valid portal transitions", async () => {
    const assignedAgentDb = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const unassignedAgentDb = env.authenticatedContext("agent-b", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const adminDb = env.authenticatedContext("admin-a", staffClaims).firestore();
    const counselorDb = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();

    await assertSucceeds(updateDoc(doc(assignedAgentDb, "documents/document-a"), { status: "Verified", updatedAt: 2 }));
    await assertFails(updateDoc(doc(assignedAgentDb, "documents/document-a"), { uploadedBy: "agent-a" }));
    await assertFails(updateDoc(doc(unassignedAgentDb, "documents/document-a"), { status: "Rejected", updatedAt: 3 }));
    await assertSucceeds(updateDoc(doc(studentDb, "documentRequests/request-a"), { status: "Submitted", updatedAt: 2 }));
    await assertFails(updateDoc(doc(studentDb, "documentRequests/request-a"), { status: "Received", updatedAt: 3 }));
    await assertFails(updateDoc(doc(studentDb, "documentRequests/request-a"), { requestedBy: "student-user" }));
    await assertSucceeds(updateDoc(doc(adminDb, "documentRequests/request-a"), { status: "Received", updatedAt: 4 }));
    await assertSucceeds(setDoc(doc(counselorDb, "documentRequests/request-counselor"), {
      id: "request-counselor", agencyId: "agency-a", studentId: "student-a", documentType: "Passport",
      dueDate: 500, status: "Pending", requestedBy: "counselor-a", createdAt: 5, updatedAt: 5,
    }));
    await assertFails(setDoc(doc(counselorDb, "documentRequests/request-other-agency"), {
      id: "request-other-agency", agencyId: "agency-b", studentId: "student-a", documentType: "Passport",
      dueDate: 500, status: "Pending", requestedBy: "counselor-a", createdAt: 5, updatedAt: 5,
    }));
  });

  it("scopes message threads to linked students and supports staff-internal messages", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    const assignedAgentDb = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const unassignedAgentDb = env.authenticatedContext("agent-b", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const adminDb = env.authenticatedContext("admin-a", staffClaims).firestore();

    const ownThread = (db: unknown) => query(
      collection(db as Firestore, "messages"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-a"),
      where("type", "==", "student-staff"),
    );
    await assertSucceeds(getDocs(ownThread(studentDb)));
    await assertSucceeds(getDocs(ownThread(parentDb)));
    await assertSucceeds(getDocs(ownThread(assignedAgentDb)));
    await assertFails(getDocs(ownThread(unassignedAgentDb)));
    await assertFails(getDocs(query(
      collection(studentDb, "messages"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-c"),
      where("type", "==", "student-staff"),
    )));
    await assertFails(getDocs(collection(studentDb, "messages")));

    await assertFails(getDoc(doc(adminDb, "messages/internal-new")));
    await assertSucceeds(setDoc(doc(adminDb, "messages/internal-new"), {
      agencyId: "agency-a", type: "staff-internal", senderId: "admin-a", senderRole: "admin",
      text: "Team note", channel: "In-App", status: "Sent", timestamp: 3,
    }));
    await assertSucceeds(setDoc(doc(studentDb, "messages/student-outbound"), {
      agencyId: "agency-a", studentId: "student-a", type: "student-staff", senderId: "student-user",
      senderRole: "student", text: "Question", channel: "In-App", status: "Sent", timestamp: 4,
    }));
    await assertFails(setDoc(doc(studentDb, "messages/internal-forged"), {
      agencyId: "agency-a", type: "staff-internal", senderId: "student-user", senderRole: "student",
      text: "Team note", channel: "In-App", status: "Sent", timestamp: 3,
    }));
  });

  it("allows students to update approved own-profile fields but keeps parents read-only", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(updateDoc(doc(studentDb, "students/student-a"), { phone: "+2348000000000", city: "Lagos", updatedAt: 2 }));
    await assertFails(updateDoc(doc(studentDb, "students/student-a"), { status: "Enrolled" }));
    await assertFails(updateDoc(doc(studentDb, "students/student-a"), { parentId: "attacker" }));
    await assertFails(updateDoc(doc(parentDb, "students/student-a"), { phone: "+2348000000000" }));
  });

  it("permits owner-scoped related record reads but not cross-owner access", async () => {
    const ownDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const otherDb = env.authenticatedContext("other-student", {
      role: "student", agencyId: "agency-b", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(ownDb, "tasks/task-a")));
    await assertSucceeds(updateDoc(doc(ownDb, "tasks/task-a"), {
      status: "completed", updatedAt: 2, completedAt: 2, completedBy: "student-user",
    }));
    await assertFails(updateDoc(doc(ownDb, "tasks/task-a"), {
      status: "pending", updatedAt: 3, completedAt: 3, completedBy: "attacker",
    }));
    await assertSucceeds(updateDoc(doc(ownDb, "tasks/task-a"), {
      status: "pending", updatedAt: 3, completedAt: null, completedBy: null,
    }));
    await assertFails(updateDoc(doc(ownDb, "tasks/task-a"), { title: "Forged title", updatedAt: 4 }));
    await assertFails(getDoc(doc(otherDb, "tasks/task-a")));
  });

  it("allows a staff member to read tasks assigned by UID within their agency only", async () => {
    const assignedAgentDb = env.authenticatedContext("agent-b", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const otherAgentDb = env.authenticatedContext("agent-c", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(assignedAgentDb, "tasks/task-assigned")));
    await assertSucceeds(updateDoc(doc(assignedAgentDb, "tasks/task-assigned"), {
      status: "completed", completedAt: 4, completedBy: "agent-b", updatedAt: 4,
    }));
    await assertSucceeds(setDoc(doc(assignedAgentDb, "activities/task-completed"), {
      agencyId: "agency-a", studentId: "student-a", taskId: "task-assigned",
      type: "task_completed", title: "Task completed", description: "Done",
      createdBy: "agent-b", createdAt: 4,
    }));
    await assertSucceeds(getDocs(query(
      collection(assignedAgentDb, "tasks"),
      where("agencyId", "==", "agency-a"),
      where("assignedToId", "==", "agent-b"),
    )));
    await assertFails(getDoc(doc(otherAgentDb, "tasks/task-assigned")));
  });

  it("accepts only active same-agency staff as direct task assignees", async () => {
    const counselorDb = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();
    const validTask = {
      agencyId: "agency-a", studentId: "student-a", title: "Valid assignment", status: "pending",
      assignedToId: "agent-b",
    };
    await assertSucceeds(setDoc(doc(counselorDb, "tasks/task-valid-assignee"), validTask));
    await assertFails(setDoc(doc(counselorDb, "tasks/task-foreign-assignee"), {
      ...validTask, assignedToId: "foreign-agent",
    }));
  });

  it("scopes counselling sessions to linked students and agency staff", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    const counselorDb = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();
    const assignedAgentDb = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const otherAgencyDb = env.authenticatedContext("admin-b", {
      role: "admin", agencyId: "agency-b", active: true,
    }).firestore();

    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "counsellingSessions/unassigned-session"), {
        agencyId: "agency-a", studentId: "student-c", studentName: "Unassigned", counselorId: "counselor-a",
        date: "2026-11-22", time: "12:00 PM", status: "scheduled", topic: "Other", createdAt: 1,
      });
    });

    await assertSucceeds(getDoc(doc(studentDb, "counsellingSessions/session-a")));
    await assertSucceeds(getDocs(query(collection(studentDb, "counsellingSessions"), where("studentId", "==", "student-a"), where("agencyId", "==", "agency-a"))));
    await assertSucceeds(getDocs(query(collection(assignedAgentDb, "counsellingSessions"), where("studentId", "==", "student-a"), where("agencyId", "==", "agency-a"))));
    await assertFails(updateDoc(doc(studentDb, "counsellingSessions/session-a"), { status: "completed" }));
    await assertSucceeds(updateDoc(doc(counselorDb, "counsellingSessions/session-a"), { status: "completed" }));
    await assertSucceeds(updateDoc(doc(assignedAgentDb, "counsellingSessions/session-a"), { status: "completed", updatedAt: 3 }));
    await assertFails(updateDoc(doc(assignedAgentDb, "counsellingSessions/session-a"), { studentName: "Changed" }));
    await assertFails(updateDoc(doc(assignedAgentDb, "counsellingSessions/unassigned-session"), { status: "completed" }));
    await assertFails(getDoc(doc(otherAgencyDb, "counsellingSessions/session-a")));
    await assertFails(setDoc(doc(studentDb, "counsellingSessions/student-booking"), {
      agencyId: "agency-a", studentId: "student-a", studentName: "Ada", counselorId: "counselor-a",
      date: "2026-11-21", time: "11:00 AM", status: "scheduled", topic: "Options", createdAt: 2,
    }));
    await assertFails(setDoc(doc(parentDb, "counsellingSessions/parent-booking"), {
      agencyId: "agency-a", studentId: "student-a", studentName: "Ada", counselorId: "counselor-a",
      date: "2026-11-21", time: "11:00 AM", status: "scheduled", topic: "Options", createdAt: 2,
    }));
    await assertFails(setDoc(doc(studentDb, "counsellingSessions/forged-status"), {
      agencyId: "agency-a", studentId: "student-a", studentName: "Ada", counselorId: "counselor-a",
      date: "2026-11-21", time: "11:00 AM", status: "completed", topic: "Options", createdAt: 3,
    }));
  });

  it("blocks inactive or missing claims and profile privilege escalation", async () => {
    const inactive = env.authenticatedContext("inactive", {
      role: "admin", agencyId: "agency-a", active: false,
    }).firestore();
    const missing = env.authenticatedContext("missing", {}).firestore();
    const teacher = env.authenticatedContext("teacher", {
      role: "teacher", agencyId: "agency-a", active: true,
    }).firestore();
    const self = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    await assertFails(getDoc(doc(inactive, "students/student-a")));
    await assertFails(getDoc(doc(missing, "students/student-a")));
    await assertFails(getDoc(doc(teacher, "students/student-a")));
    await assertFails(updateDoc(doc(self, "users/student-user"), { role: "admin" }));
  });

  it("keeps identity and tenant fields immutable on updates", async () => {
    const db = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertFails(updateDoc(doc(db, "students/student-a"), { agencyId: "agency-b" }));
    await assertFails(updateDoc(doc(db, "students/student-a"), { userId: "attacker" }));
    await assertSucceeds(deleteDoc(doc(db, "students/student-a")));
  });

  it("supports only minimal pending self-signup profiles", async () => {
    const db = env.authenticatedContext("new-user", {}).firestore();
    await assertSucceeds(setDoc(doc(db, "users/new-user"), {
      uid: "new-user", id: "new-user", fullName: "New User", email: "new@example.test",
      status: "Pending", createdAt: 1, updatedAt: 1,
    }));
    await assertFails(setDoc(doc(db, "users/other-user"), { uid: "other-user", status: "Pending" }));
    await assertFails(setDoc(doc(db, "users/privileged"), {
      uid: "new-user", status: "Pending", role: "admin", agencyId: "agency-a", active: true,
    }));
  });

  it("allows only an assigned agent to read their lead", async () => {
    const assigned = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const unassigned = env.authenticatedContext("agent-b", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(assigned, "leads/lead-a")));
    await assertFails(getDoc(doc(unassigned, "leads/lead-a")));
    await assertFails(getDoc(doc(unassigned, "tasks/task-a")));
    await assertSucceeds(setDoc(doc(assigned, "leads/agent-created"), {
      agencyId: "agency-a", assignedAgentId: "agent-a", name: "Assigned lead", status: "New",
    }));
    await assertFails(setDoc(doc(assigned, "leads/forged-owner"), {
      agencyId: "agency-a", assignedAgentId: "agent-a", ownerId: "agent-b", name: "Forged owner",
    }));
    await assertFails(setDoc(doc(assigned, "leads/forged-assignee"), {
      agencyId: "agency-a", assignedAgentId: "agent-a", assigned_staff_id: "agent-b", name: "Forged assignee",
    }));
    await assertSucceeds(updateDoc(doc(assigned, "leads/lead-a"), { name: "Updated by owner" }));
    await assertFails(updateDoc(doc(assigned, "leads/lead-a"), { assignedAgentId: "agent-b" }));
    await assertFails(updateDoc(doc(assigned, "leads/lead-a"), { assigned_staff_id: "agent-b" }));
    await assertFails(updateDoc(doc(assigned, "leads/lead-a"), { ownerId: "agent-b" }));
    await assertFails(setDoc(doc(assigned, "leads/reassigned-lead"), {
      agencyId: "agency-a", assignedAgentId: "agent-b", name: "Reassigned lead", status: "New",
    }));
    await assertFails(setDoc(doc(assigned, "leads/unassigned-lead"), {
      agencyId: "agency-a", name: "Unassigned lead", status: "New",
    }));
    const counselor = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(updateDoc(doc(counselor, "leads/lead-a"), { assignedAgentId: "agent-b" }));
  });

  it("allows agency-scoped lead queries through legacy assignment fields", async () => {
    const assigned = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();

    const byLegacyAssignee = await assertSucceeds(getDocs(query(
      collection(assigned, "leads"), where("agencyId", "==", "agency-a"), where("assigned_staff_id", "==", "agent-a"),
    )));
    const byLegacyOwner = await assertSucceeds(getDocs(query(
      collection(assigned, "leads"), where("agencyId", "==", "agency-a"), where("ownerId", "==", "agent-a"),
    )));
    expect(byLegacyAssignee.docs.map((lead) => lead.id)).toEqual(["lead-legacy-staff"]);
    expect(byLegacyOwner.docs.map((lead) => lead.id)).toEqual(["lead-legacy-owner"]);
  });

  it("allows assigned agents to update application work but not assignment fields", async () => {
    const assigned = env.authenticatedContext("agent-a", {
      role: "agent", agencyId: "agency-a", active: true,
    }).firestore();
    const counselor = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();

    await assertSucceeds(updateDoc(doc(assigned, "applications/application-a"), { status: "LOA/OL", stage: "LOA/OL" }));
    await assertFails(updateDoc(doc(assigned, "applications/application-a"), { assignedAgentId: "agent-b" }));
    await assertFails(updateDoc(doc(assigned, "applications/application-a"), {
      assignedStaff: { id: "counselor-b", name: "Counselor B" },
    }));
    await assertSucceeds(updateDoc(doc(counselor, "applications/application-a"), {
      assignedAgentId: "agent-b", assignedStaff: { id: "counselor-b", name: "Counselor B" },
    }));
  });

  it("allows agency-scoped application listeners for counselor staff", async () => {
    const counselor = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();
    const results = await assertSucceeds(getDocs(query(
      collection(counselor, "applications"), where("agencyId", "==", "agency-a"),
    )));
    expect(results.docs.map((application) => application.id)).toEqual(["application-a"]);
  });

  it("allows finance staff to access same-agency billing but not edit student identity", async () => {
    const financeDb = env.authenticatedContext("finance-a", {
      role: "finance", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(financeDb, "invoices/invoice-a")));
    await assertSucceeds(getDocs(query(collection(financeDb, "invoices"), where("agencyId", "==", "agency-a"))));
    await assertFails(getDoc(doc(financeDb, "students/student-a")));
    await assertSucceeds(updateDoc(doc(financeDb, "invoices/invoice-a"), { description: "Tuition deposit" }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), { status: "Paid" }));
    const paymentHistory = [{ id: "payment-a", amount: 50, reference: "BANK-50", recordedAt: 2, recordedBy: "finance-a" }];
    await assertSucceeds(updateDoc(doc(financeDb, "invoices/invoice-a"), {
      paidAmount: 50, status: "Partial", paymentReference: "BANK-50", paymentHistory, updatedAt: 2,
    }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), {
      paidAmount: 75, status: "Partial", paymentReference: "FORGED", updatedAt: 3,
      paymentHistory: [...paymentHistory, { id: "payment-b", amount: 25, recordedAt: 3, recordedBy: "other-user" }],
    }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), {
      paidAmount: 75, status: "Partial", paymentReference: "MISSING-LEDGER", updatedAt: 3,
    }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), { amount: 40 }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), { paidAmount: 101, status: "Paid" }));
    await assertFails(updateDoc(doc(financeDb, "invoices/invoice-a"), { agencyId: "agency-b" }));
  });

  it("allows a student or parent to query only invoices for their linked record", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    const otherStudentDb = env.authenticatedContext("other-student", {
      role: "student", agencyId: "agency-b", active: true,
    }).firestore();
    const ownInvoices = (db: unknown) => query(
      collection(db as Firestore, "invoices"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-a"),
    );
    await assertSucceeds(getDocs(ownInvoices(studentDb)));
    await assertSucceeds(getDocs(ownInvoices(parentDb)));
    await assertFails(getDocs(query(collection(otherStudentDb, "invoices"), where("agencyId", "==", "agency-b"), where("studentId", "==", "student-a"))));
    await assertFails(updateDoc(doc(studentDb, "invoices/invoice-a"), { paidAmount: 100, status: "Paid" }));
  });

  it("scopes service request reads and creation to linked students and limits status updates to authorized staff", async () => {
    const studentDb = env.authenticatedContext("student-user", {
      role: "student", agencyId: "agency-a", active: true,
    }).firestore();
    const parentDb = env.authenticatedContext("parent-user", {
      role: "parent", agencyId: "agency-a", active: true,
    }).firestore();
    const adminDb = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertSucceeds(getDocs(query(
      collection(studentDb, "serviceRequests"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-a"),
    )));
    await assertSucceeds(getDocs(query(
      collection(parentDb, "serviceRequests"),
      where("agencyId", "==", "agency-a"),
      where("studentId", "==", "student-a"),
    )));
    await assertSucceeds(setDoc(doc(studentDb, "serviceRequests/student-request"), {
      agencyId: "agency-a", studentId: "student-a", type: "Accommodation", status: "New", createdAt: 2, updatedAt: 2,
    }));
    await assertSucceeds(updateDoc(doc(adminDb, "serviceRequests/request-a"), { status: "In Progress", updatedAt: 2 }));
    await assertFails(updateDoc(doc(adminDb, "serviceRequests/request-a"), { agencyId: "agency-b" }));
    await assertFails(updateDoc(doc(studentDb, "serviceRequests/request-a"), { status: "Fulfilled" }));
    await assertFails(getDocs(query(collection(studentDb, "serviceRequests"), where("agencyId", "==", "agency-a"))));
  });

  it("grants counselor, operations, accountant, and superadmin only their scoped reads", async () => {
    const counselorDb = env.authenticatedContext("counselor-a", {
      role: "counselor", agencyId: "agency-a", active: true,
    }).firestore();
    const operationsDb = env.authenticatedContext("ops-a", {
      role: "operations", agencyId: "agency-a", active: true,
    }).firestore();
    const accountantDb = env.authenticatedContext("accountant-a", {
      role: "accountant", agencyId: "agency-a", active: true,
    }).firestore();
    const superadminDb = env.authenticatedContext("super-a", {
      role: "superadmin", agencyId: "agency-a", active: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(counselorDb, "students/student-a")));
    await assertSucceeds(getDoc(doc(operationsDb, "tasks/task-a")));
    await assertSucceeds(getDoc(doc(accountantDb, "invoices/invoice-a")));
    await assertSucceeds(getDoc(doc(superadminDb, "students/student-a")));
    await assertFails(getDoc(doc(accountantDb, "students/student-a")));
  });

  it("allows append-only transfer history only for a visible lead", async () => {
    const db = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertSucceeds(setDoc(doc(db, "leads/lead-a/transferHistory/event-a"), {
      agencyId: "agency-a", actorId: "admin-a", from: "agent-a", to: "agent-b",
    }));
    await assertFails(updateDoc(doc(db, "leads/lead-a/transferHistory/event-a"), { to: "agent-c" }));
  });

  it("denies unmapped collections and legacy schemas", async () => {
    const db = env.authenticatedContext("admin-a", staffClaims).firestore();
    await assertFails(getDoc(doc(db, "unknownCollection/item")));
    await assertFails(setDoc(doc(db, "payments/payment-a"), { agencyId: "agency-a" }));
    await assertFails(setDoc(doc(db, "counselling/session-a"), { agencyId: "agency-a" }));
    await assertFails(setDoc(doc(db, "chatRooms/room-a"), { agencyId: "agency-a" }));
  });
});
