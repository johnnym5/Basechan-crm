import { getAuth } from "firebase-admin/auth";
import { initializeApp, getApps } from "firebase-admin/app";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { applyClaimsUpdate, type RequestedClaims } from "./claims-core";

function parseArgs(args: string[]) {
  const values = new Map<string, string>();
  const flags = new Set<string>();
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--apply" || arg === "--active" || arg === "--inactive") {
      flags.add(arg);
      continue;
    }
    if (["--uid", "--role", "--agency"].includes(arg)) {
      const value = args[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`Missing value for ${arg}.`);
      values.set(arg, value);
      index += 1;
      continue;
    }
    throw new Error(`Unsupported argument: ${arg}`);
  }
  if (flags.has("--active") === flags.has("--inactive")) throw new Error("Pass exactly one of --active or --inactive.");
  const requested: RequestedClaims = {
    uid: values.get("--uid") || "",
    role: values.get("--role") || "",
    agencyId: values.get("--agency") || "",
    active: flags.has("--active"),
  };
  return { requested, apply: flags.has("--apply") };
}

function requireEmulatorProject() {
  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (!authHost || !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(authHost)) {
    throw new Error("Refusing claims provisioning: set FIREBASE_AUTH_EMULATOR_HOST to a local emulator.");
  }
  if (!projectId?.startsWith("demo-")) {
    throw new Error("Refusing claims provisioning: GCLOUD_PROJECT must use a demo-* project ID.");
  }
  return projectId;
}

export async function runClaimsProvisioning(args = process.argv.slice(2)) {
  const { requested, apply } = parseArgs(args);
  const projectId = requireEmulatorProject();
  const app = getApps()[0] ?? initializeApp({ projectId });
  if (app.options.projectId !== projectId) throw new Error("Existing Admin app project does not match the emulator project.");
  const auth = getAuth(app);
  const preview = await applyClaimsUpdate({
    async getUser(uid) {
      const user = await auth.getUser(uid);
      return { uid: user.uid, customClaims: user.customClaims };
    },
    setCustomUserClaims: (uid, claims) => auth.setCustomUserClaims(uid, claims),
  }, requested, apply);
  return { mode: "auth-emulator-only" as const, projectId, ...preview };
}

const isDirectExecution = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;

if (isDirectExecution) {
  runClaimsProvisioning()
    .then((result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`))
    .catch(() => {
      process.stderr.write("Claims operation refused or failed; no credential or claim values were printed.\n");
      process.exitCode = 1;
    });
}
