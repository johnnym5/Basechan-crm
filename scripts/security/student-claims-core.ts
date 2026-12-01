import { classifySignupAccount } from "../../src/lib/security/account-classification";

interface StudentClaimsUser {
  uid: string;
  email?: string | null;
  emailVerified: boolean;
  disabled?: boolean;
  customClaims?: Record<string, unknown>;
}
interface StudentClaimsRecord {
  id: string;
  agencyId: string;
  userId: string;
  email: string;
  accountLinkRequestId: string;
}

interface ApprovedStudentLinkRequest {
  id: string;
  uid: string;
  studentId: string;
  agencyId: string;
  email: string;
  status: string;
}

export function planApprovedStudentClaims(input: {
  user: StudentClaimsUser;
  student: StudentClaimsRecord;
  request: ApprovedStudentLinkRequest;
  partnerEmails?: readonly string[];
}) {
  const { user, student, request } = input;
  const email = user.email?.trim().toLowerCase() || "";

  if (user.disabled) throw new Error("Student account is disabled in Firebase Auth.");
  if (!user.emailVerified || !email) throw new Error("Student account email is not verified.");
  if (classifySignupAccount(email, input.partnerEmails) !== "student") {
    throw new Error("The account is not classified as a student account.");
  }
  if (!student.agencyId.trim()) throw new Error("Student profile has no agency scope.");
  if (user.customClaims?.role && user.customClaims.role !== "student") {
    throw new Error("Refusing to overwrite an existing trusted role.");
  }
  if (user.customClaims?.role === "student" && user.customClaims.agencyId !== student.agencyId) {
    throw new Error("Existing student claims belong to a different agency.");
  }
  if (
    student.userId !== user.uid
    || student.email.trim().toLowerCase() !== email
    || request.status !== "Approved"
    || request.uid !== user.uid
    || request.studentId !== student.id
    || request.agencyId !== student.agencyId
    || request.email.trim().toLowerCase() !== email
    || request.id !== student.accountLinkRequestId
  ) {
    throw new Error("Approved account link does not match the student, account, and agency.");
  }

  const claims = {
    ...(user.customClaims || {}),
    role: "student",
    agencyId: student.agencyId,
    active: true,
  };
  return { uid: user.uid, agencyId: student.agencyId, role: "student" as const, active: true as const, claims };
}
