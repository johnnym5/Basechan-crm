import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { buildPartnerAgentClaims, planPartnerAgentClaims } from "./partner-agent-claims-core";

const PROJECT_ID = "basechan-crm";

function readApplyFlag(args: string[]) {
  if (args.some((arg) => arg !== "--apply")) throw new Error("Only the optional --apply flag is supported.");
  return args.includes("--apply");
}

export async function provisionPartnerAgents(args = process.argv.slice(2)) {
  const configuredProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (configuredProject !== PROJECT_ID) throw new Error(`Set GCLOUD_PROJECT=${PROJECT_ID} before running this tool.`);

  const apply = readApplyFlag(args);
  const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  if (app.options.projectId !== PROJECT_ID) throw new Error("Refusing to use an Admin app for a different Firebase project.");

  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const whitelist = await firestore.collection("partnerAgentWhitelist").where("active", "==", true).get();
  const summary = {
    projectId: PROJECT_ID,
    mode: apply ? "applied" : "dry-run",
    whitelistEntries: whitelist.size,
    eligible: 0,
    missingAuthUser: 0,
    unverified: 0,
    conflicts: 0,
    invalidEntries: 0,
    applied: 0,
  };

  for (const entryDoc of whitelist.docs) {
    const data = entryDoc.data();
    if (typeof data.email !== "string" || entryDoc.id !== data.email.trim().toLowerCase()
      || typeof data.agencyId !== "string" || !data.agencyId.trim()) {
      summary.invalidEntries += 1;
      continue;
    }

    let user: import("firebase-admin/auth").UserRecord;
    try {
      user = await auth.getUserByEmail(data.email.trim().toLowerCase());
    } catch (error) {
      if ((error as { code?: string }).code === "auth/user-not-found") {
        summary.missingAuthUser += 1;
        continue;
      }
      throw error;
    }

    const plan = planPartnerAgentClaims({
      uid: user.uid,
      email: user.email,
      emailVerified: user.emailVerified,
      disabled: user.disabled,
      customClaims: user.customClaims,
    }, {
      email: data.email,
      agencyId: data.agencyId,
      active: data.active === true,
    });

    if (plan.status === "unverified") summary.unverified += 1;
    if (plan.status === "identity-conflict") summary.conflicts += 1;
    if (plan.status !== "ready") continue;

    summary.eligible += 1;
    if (apply) {
      await auth.setCustomUserClaims(user.uid, buildPartnerAgentClaims(user.customClaims || {}, plan));
      summary.applied += 1;
    }
  }

  return summary;
}

const isDirectExecution = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;

if (isDirectExecution) {
  provisionPartnerAgents()
    .then((summary) => process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`))
    .catch(() => {
      process.stderr.write("Partner-agent provisioning refused or failed; no account details or claim values were printed.\n");
      process.exitCode = 1;
    });
}
