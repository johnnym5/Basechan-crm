import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { buildTenancyReport, FIRESTORE_AUDIT_PATHS } from "./tenancy-report-core";

export { buildTenancyReport, FIRESTORE_AUDIT_PATHS } from "./tenancy-report-core";

function requireEmulatorConfiguration() {
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  const localHostPattern = /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/;

  if (!emulatorHost || !localHostPattern.test(emulatorHost)) {
    throw new Error("Refusing tenancy audit: set FIRESTORE_EMULATOR_HOST to a local emulator host.");
  }
  if (!projectId?.startsWith("demo-")) {
    throw new Error("Refusing tenancy audit: set GCLOUD_PROJECT to a demo-* emulator project.");
  }

  return { emulatorHost, projectId };
}

function safeErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    return String(error.code).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "READ_FAILED";
  }
  return "READ_FAILED";
}

export async function runTenancyAudit() {
  const { emulatorHost, projectId } = requireEmulatorConfiguration();
  process.env.FIRESTORE_EMULATOR_HOST = emulatorHost;

  const existingApp = getApps()[0];
  const app = existingApp ?? initializeApp({ projectId });
  if (app.options.projectId !== projectId) {
    throw new Error("Refusing tenancy audit: existing Admin app project does not match the demo project.");
  }

  const firestore = getFirestore(app);
  const collected: Record<string, Record<string, unknown>[]> = {};
  const errors: { path: string; code: string }[] = [];

  for (const path of FIRESTORE_AUDIT_PATHS) {
    try {
      if (path === "leads/{leadId}/transferHistory") {
        const leads = await firestore.collection("leads").get();
        const transfers: Record<string, unknown>[] = [];
        for (const lead of leads.docs) {
          const history = await lead.ref.collection("transferHistory").get();
          transfers.push(...history.docs.map((document) => document.data()));
        }
        collected[path] = transfers;
      } else {
        const snapshot = await firestore.collection(path).get();
        collected[path] = snapshot.docs.map((document) => document.data());
      }
    } catch (error) {
      errors.push({ path, code: safeErrorCode(error) });
    }
  }

  const report = buildTenancyReport(collected);
  return {
    mode: "firestore-emulator-read-only" as const,
    projectId,
    ...report,
    errors,
  };
}

const isDirectExecution = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;

if (isDirectExecution) {
  runTenancyAudit()
    .then((report) => {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      if (report.errors.length > 0) process.exitCode = 1;
    })
    .catch(() => {
      process.stderr.write("Tenancy audit refused or failed; no record data was printed.\n");
      process.exitCode = 1;
    });
}
