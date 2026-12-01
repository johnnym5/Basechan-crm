import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { buildEmailClaims, planEmailClaims } from "./email-claims-core";

const PROJECT_ID = "basechan-crm";

export async function provisionCompanyEmailAccess(apply = process.argv.includes("--apply")) {
  const configuredProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (configuredProject !== PROJECT_ID) throw new Error(`Set GCLOUD_PROJECT=${PROJECT_ID} before running this tool.`);

  const agencyId = process.env.BASECHAN_AGENCY_ID?.trim() || "";
  if (apply && !agencyId) throw new Error("Set BASECHAN_AGENCY_ID before applying role claims.");

  const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  if (app.options.projectId !== PROJECT_ID) throw new Error("Refusing to use an Admin app for a different Firebase project.");
  const auth = getAuth(app);
  let pageToken: string | undefined;
  let scanned = 0;
  let eligible = 0;
  let pendingAgency = 0;
  let unverified = 0;
  let applied = 0;

  do {
    const page = await auth.listUsers(1000, pageToken);
    scanned += page.users.length;
    for (const user of page.users) {
      const plan = planEmailClaims({ uid: user.uid, email: user.email, emailVerified: user.emailVerified }, agencyId);
      if (plan.status === "pending-agency") pendingAgency += 1;
      if (plan.status === "unverified") unverified += 1;
      if (plan.status !== "ready") continue;
      eligible += 1;
      if (apply) {
        await auth.setCustomUserClaims(user.uid, buildEmailClaims(user.customClaims || {}, plan));
        applied += 1;
      }
    }
    pageToken = page.pageToken;
  } while (pageToken);

  return { projectId: PROJECT_ID, mode: apply ? "applied" : "dry-run", scanned, eligible, pendingAgency, unverified, applied };
}

if (process.argv[1]?.endsWith("provision-company-email-access.ts")) {
  provisionCompanyEmailAccess()
    .then((summary) => process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`))
    .catch(() => {
      process.stderr.write("Email access provisioning refused or failed; no claims were reported.\n");
      process.exitCode = 1;
    });
}
