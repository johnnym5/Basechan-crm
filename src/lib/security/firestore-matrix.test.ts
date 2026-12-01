import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const matrixPath = path.join(process.cwd(), "docs/superpowers/security/firestore-access-matrix.md");
const rulesPath = path.join(process.cwd(), "firestore.rules");

const discoveredPaths = [
  "users", "students", "tasks", "activities", "documents", "settings", "schools", "invoices",
  "notices", "messages", "branches", "system_logs", "leads", "documentRequests", "serviceRequests",
  "commissionRules", "commissionRecords", "payments", "schoolSearchLogs", "attendance", "tracking_tokens",
  "import_batches", "applications", "counsellingSessions", "counselling", "chatRooms",
  "leads/{leadId}/transferHistory",
];

describe("Firestore access matrix and rules", () => {
  it("records an explicit disposition for every discovered remote path", () => {
    const matrix = readFileSync(matrixPath, "utf8");
    const rows = matrix.split(/\r?\n/).filter((line) => line.startsWith("| `"));
    const paths = rows.map((line) => line.match(/^\| `([^`]+)`/)?.[1]).filter(Boolean);
    expect(matrix).toMatch(/\| Path \|[\s\S]*Get \/ list[\s\S]*Create[\s\S]*Update[\s\S]*Delete[\s\S]*Disposition/);

    for (const discoveredPath of discoveredPaths) {
      const row = rows.find((line) => line.startsWith(`| \`${discoveredPath}\` |`));
      expect(paths, `missing matrix row for ${discoveredPath}`).toContain(discoveredPath);
      expect(row, `missing operation/disposition cells for ${discoveredPath}`).toMatch(/\| (?:Allow|Deny)\b/);
    }
    expect(matrix).toMatch(/unmapped|unknown[\s\S]{0,80}deny/i);
  });

  it("has no public or recursive wildcard grant", () => {
    const rules = readFileSync(rulesPath, "utf8");
    expect(rules).not.toMatch(/allow\s+(?:read|write|create|get|list|update|delete)\s*:\s*if\s+true\s*;/i);
    expect(rules).not.toMatch(/match\s*\/\{[^}]*=\*\*\}/);
  });
});
