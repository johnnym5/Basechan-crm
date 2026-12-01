import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { planApprovedStudentClaims } from "./student-claims-core";

const PROJECT_ID = "basechan-crm";

function parseArgs(args: string[]) {
  const values = new Map<string, string>();
  let apply = false;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--apply") {
      apply = true;
      continue;
    }
    if (arg === "--uid" || arg === "--student-id") {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`Missing value for ${arg}.`);
      values.set(arg, value);
      index += 1;
      continue;
    }
    throw new Error(`Unsupported argument: ${arg}`);
  }
  const uid = values.get("--uid") || "";
  const studentId = values.get("--student-id") || "";
  if (!uid || !studentId || studentId.includes("/")) throw new Error("Pass valid --uid and --student-id values.");
  return { uid, studentId, apply };
}

export async function provisionApprovedStudentAccess(args = process.argv.slice(2)) {
  const { uid, studentId, apply } = parseArgs(args);
  const configuredProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (configuredProject !== PROJECT_ID) throw new Error(`Set GCLOUD_PROJECT=${PROJECT_ID} before running this tool.`);
  const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  if (app.options.projectId !== PROJECT_ID) throw new Error("Refusing to use an Admin app for a different Firebase project.");

  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const [user, studentSnapshot] = await Promise.all([
    auth.getUser(uid),
    firestore.collection("students").doc(studentId).get(),
  ]);
  if (!studentSnapshot.exists) throw new Error("Student record was not found.");
  const student = { id: studentSnapshot.id, ...studentSnapshot.data() } as {
    id: string; agencyId: string; userId: string; email: string; accountLinkRequestId: string;
  };
  if (!student.accountLinkRequestId) throw new Error("Student profile has no approved account-link audit reference.");
  const requestSnapshot = await firestore.collection("studentAccountLinkRequests").doc(student.accountLinkRequestId).get();
  if (!requestSnapshot.exists) throw new Error("Approved account-link request was not found.");
  const request = { id: requestSnapshot.id, ...requestSnapshot.data() } as {
    id: string; uid: string; studentId: string; agencyId: string; email: string; status: string;
  };
  const normalizedEmail = user.email?.trim().toLowerCase() || "";
  const partnerSnapshot = await firestore.collection("partnerAgentWhitelist").doc(normalizedEmail).get();
  const partnerEmails = partnerSnapshot.exists && partnerSnapshot.data()?.active === true ? [normalizedEmail] : [];
  const plan = planApprovedStudentClaims({
    user: {
      uid: user.uid,
      email: user.email,
      emailVerified: user.emailVerified,
      disabled: user.disabled,
      customClaims: user.customClaims,
    },
    student,
    request,
    partnerEmails,
  });
  if (apply) await auth.setCustomUserClaims(uid, plan.claims);
  return {
    projectId: PROJECT_ID,
    mode: apply ? "applied" as const : "dry-run" as const,
    uid: plan.uid,
    agencyId: plan.agencyId,
    role: plan.role,
    active: plan.active,
  };
}

const isDirectExecution = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;

if (isDirectExecution) {
  provisionApprovedStudentAccess()
    .then((result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`))
    .catch(() => {
      process.stderr.write("Student provisioning refused or failed; no credentials or claim values were printed.\n");
      process.exitCode = 1;
    });
}
