import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { planInitialAdminClaims } from "./initial-admin-core";

const PROJECT_ID = "basechan-crm";

function readApplyFlag(args: string[]) {
  if (args.some((arg) => arg !== "--apply")) throw new Error("Only the optional --apply flag is supported.");
  return args.includes("--apply");
}

export async function provisionInitialAdmin(args = process.argv.slice(2)) {
  const configuredProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (configuredProject !== PROJECT_ID) throw new Error(`Set GCLOUD_PROJECT=${PROJECT_ID} before running this tool.`);
  const agencyId = process.env.BASECHAN_AGENCY_ID?.trim() || "";
  if (!agencyId) throw new Error("Set BASECHAN_AGENCY_ID before running this tool.");

  const apply = readApplyFlag(args);
  const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
  if (app.options.projectId !== PROJECT_ID) throw new Error("Refusing to use an Admin app for a different Firebase project.");

  const auth = getAuth(app);
  const user = await auth.getUserByEmail("ithub@basechaninternational.com");
  const plan = planInitialAdminClaims({
    uid: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    disabled: user.disabled,
    customClaims: user.customClaims,
  }, agencyId);
  if (apply) await auth.setCustomUserClaims(user.uid, plan.claims);

  return {
    projectId: PROJECT_ID,
    mode: apply ? "applied" : "dry-run",
    uid: plan.uid,
    email: plan.email,
    role: plan.role,
    agencyId: plan.agencyId,
    active: plan.active,
  };
}

const isDirectExecution = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;

if (isDirectExecution) {
  provisionInitialAdmin()
    .then((result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`))
    .catch(() => {
      process.stderr.write("Initial admin provisioning refused or failed; no credential or claim values were printed.\n");
      process.exitCode = 1;
    });
}
