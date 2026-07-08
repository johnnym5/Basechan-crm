/**
 * @fileOverview Excel Import Service
 *
 * Client-side pipeline that reads XLSX workbooks (specifically the
 * "TEAM - LEADS SPREADSHEET 2025.xlsx" format used by the BSI team),
 * normalises every data row into a Lead record, deduplicates against
 * the existing IndexedDB store, and batch-writes the clean rows in.
 *
 * Sheet-type auto-detection:
 *   - "counselor"   → per-person sheets (JUMAI, PETER …)
 *   - "campaign"    → RAW SHEET, MID-YEAR 2026, Re-call
 *   - "intake"      → September Leads, Express Offer variants
 *   - "novjan"      → NOVJAN (different header layout)
 *   - "skip"        → KPI summary sheets (Lead Conversion, Individual Report)
 */

import * as XLSX from 'xlsx';
import { Lead, ImportBatch, ImportRowPreview } from '@/lib/types';
import { dbOps } from '@/lib/db';

// ─── Excel Serial Date → Unix ms ──────────────────────────────────────────────
function excelSerialToMs(serial: number): number {
  // Excel epoch: Jan 0 1900  (with the famous leap-year bug offset)
  const excelEpoch = new Date(Date.UTC(1899, 11, 30));
  return excelEpoch.getTime() + serial * 86_400_000;
}


// ─── Phone Sanitiser ──────────────────────────────────────────────────────────
function sanitisePhone(raw: unknown): string {
  if (!raw) return '';
  const s = String(raw).replace(/[^\d+]/g, '');
  // Some rows store numbers as bare integers like 8073430249 → prefix with +234
  if (/^\d{10}$/.test(s)) return `+234${s}`;
  if (/^\d{11}$/.test(s) && s.startsWith('0')) return `+234${s.slice(1)}`;
  return s;
}

// ─── Sheet-Type Detector ──────────────────────────────────────────────────────
export type SheetType = 'counselor' | 'campaign' | 'intake' | 'novjan' | 'midyear' | 'skip';

const SKIP_SHEETS = new Set([
  'Lead Conversion Sheet',
  'Individual Report',
  'LEENA',
  'COLLINS',
]);

const COUNSELOR_SHEETS = new Set([
  'JUMAI', 'FAITH', 'PETER', 'EFFIONG', 'FERIDU', 'CLETUS', 'WENDY',
]);

export function detectSheetType(sheetName: string, headers: unknown[]): SheetType {
  if (SKIP_SHEETS.has(sheetName)) return 'skip';
  if (COUNSELOR_SHEETS.has(sheetName)) return 'counselor';
  if (sheetName === 'NOVJAN') return 'novjan';
  if (sheetName.toLowerCase().includes('mid-year') || sheetName.toLowerCase().includes('re-call')) return 'midyear';
  // September Leads / Express Offer variants → "intake" layout
  const h0 = String(headers[0] ?? '').trim();
  const h3 = String(headers[3] ?? '').trim().toUpperCase();
  if (h3 === 'PLATFORM' || h3 === 'NAME') return 'intake';
  return 'campaign';
}

// ─── Row Normalisers ──────────────────────────────────────────────────────────

/**
 * Counselor / RAW SHEET layout:
 * [Date, Name, Phone, Email, Course, Funding, (2ndEmail|Assigned), Assigned, Channel, ContactMade, Progress, ServiceCharge, Platform, Remark]
 */
function normaliseCounselorRow(row: unknown[]): Partial<ImportRowPreview> | null {
  const name = String(row[1] ?? '').trim();
  const email = String(row[3] ?? '').trim().toLowerCase();
  if (!name || name.length < 2) return null;

  const contactMade = String(row[8] ?? '').toUpperCase();
  const progress = String(row[9] ?? '').toUpperCase();
  const notes = String(row[9] ?? '').trim(); // keep raw progress as note

  let stage: Lead['stage'] = 'New';
  if (progress.includes('APPLICATION') || progress.includes('SUBMITTED') || progress.includes('SENT')) {
    stage = 'Converted'; // will be bumped to Contacted; these are applied
  } else if (contactMade.startsWith('YES')) {
    stage = 'Contacted';
  }

  return {
    name,
    email,
    phone: sanitisePhone(row[2]),
    course: String(row[4] ?? '').trim(),
    fundingStatus: String(row[5] ?? '').trim(),
    counselorName: String(row[7] ?? row[6] ?? '').trim(),
    channel: String(row[8] ?? '').trim().toLowerCase(),
    notes,
    stage,
  };
}

/**
 * MID-YEAR 2026 / Re-call layout:
 * [Date, Name, Email, Phone, Course, Counselor, Notes, …]
 */
function normaliseMidyearRow(row: unknown[]): Partial<ImportRowPreview> | null {
  const name = String(row[1] ?? '').trim();
  const email = String(row[2] ?? '').trim().toLowerCase();
  if (!name || name.length < 2) return null;

  const notes = String(row[6] ?? row[7] ?? '').trim();
  const stage: Lead['stage'] = 'New';

  return {
    name,
    email,
    phone: sanitisePhone(row[3]),
    course: String(row[4] ?? '').trim(),
    fundingStatus: '',
    counselorName: String(row[5] ?? '').trim(),
    channel: '',
    notes,
    stage,
  };
}

/**
 * September Leads / Express Offer layout:
 * [bracket, label, label2, Platform, Name, Phone, Email, Course, Funding, Email2, link?, Status, Counselor, Comments]
 */
function normaliseIntakeRow(row: unknown[]): Partial<ImportRowPreview> | null {
  const name = String(row[4] ?? row[3] ?? '').trim();
  const email = String(row[6] ?? row[9] ?? '').trim().toLowerCase();
  if (!name || name.length < 2) return null;

  const status = String(row[11] ?? '').toLowerCase();
  const comments = String(row[12] ?? row[13] ?? '').trim();
  let stage: Lead['stage'] = 'New';
  if (status === 'complete') stage = 'Qualified';

  return {
    name,
    email,
    phone: sanitisePhone(row[5]),
    course: String(row[7] ?? '').trim(),
    fundingStatus: String(row[8] ?? '').trim(),
    counselorName: String(row[12] ?? '').trim(),
    channel: String(row[3] ?? '').trim().toLowerCase(),
    notes: comments,
    stage,
  };
}

/**
 * NOVJAN layout — first data row is actually the header (no true header row):
 * [date/email, source_channel, Name, Phone, Email, State, Course, funding?, email2, ?, Notes, ?, ?, ?, platform]
 */
function normaliseNovjanRow(row: unknown[]): Partial<ImportRowPreview> | null {
  // Skip if the first cell looks like an email (that's the malformed header row)
  const first = String(row[0] ?? '');
  if (first.includes('@')) return null;

  const name = String(row[2] ?? '').trim();
  const email = String(row[4] ?? '').trim().toLowerCase();
  if (!name || name.length < 2) return null;

  const notes = String(row[10] ?? '').trim();

  return {
    name,
    email,
    phone: sanitisePhone(row[3]),
    course: String(row[6] ?? '').trim(),
    fundingStatus: '',
    counselorName: '',
    channel: String(row[1] ?? '').trim().toLowerCase(),
    notes,
    stage: 'New',
  };
}

// ─── Sheet Parser ─────────────────────────────────────────────────────────────
export interface SheetPreview {
  sheetName: string;
  type: SheetType;
  rows: ImportRowPreview[];
  totalRawRows: number;
}

function parseSheet(sheetName: string, ws: XLSX.WorkSheet): SheetPreview {
  const rawData = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null });
  const headers = rawData[0] ?? [];
  const type = detectSheetType(sheetName, headers);

  if (type === 'skip') {
    return { sheetName, type, rows: [], totalRawRows: rawData.length };
  }

  // Start from row index 1 (skip header)
  const dataRows = rawData.slice(1).filter(
    (r): r is unknown[] => Array.isArray(r) && r.some(c => c !== null && c !== '')
  );

  const rows: ImportRowPreview[] = [];
  dataRows.forEach((row, i) => {
    let partial: Partial<ImportRowPreview> | null = null;

    if (type === 'counselor' || type === 'campaign') {
      partial = normaliseCounselorRow(row);
    } else if (type === 'midyear') {
      partial = normaliseMidyearRow(row);
    } else if (type === 'intake') {
      partial = normaliseIntakeRow(row);
    } else if (type === 'novjan') {
      partial = normaliseNovjanRow(row);
    }

    if (partial && partial.name) {
      rows.push({
        rowIndex: i + 1,
        name: partial.name ?? '',
        email: partial.email ?? '',
        phone: partial.phone ?? '',
        course: partial.course ?? '',
        fundingStatus: partial.fundingStatus ?? '',
        counselorName: partial.counselorName ?? '',
        channel: partial.channel ?? '',
        notes: partial.notes ?? '',
        stage: partial.stage ?? 'New',
        duplicate: false,
      });
    }
  });

  return { sheetName, type, rows, totalRawRows: rawData.length };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface ParsedWorkbook {
  fileName: string;
  sheets: SheetPreview[];
}

/**
 * Parse a File object into a structured workbook preview.
 * Call this after the user drops/selects the file.
 */
export async function parseWorkbook(file: File): Promise<ParsedWorkbook> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array', cellDates: false });

  const sheets = wb.SheetNames.map(name => parseSheet(name, wb.Sheets[name]));

  return { fileName: file.name, sheets };
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: number;
  batchId: string;
}

/**
 * Run the deduplication + write pass.
 *
 * @param sheets   - Subset chosen by the user in the wizard
 * @param agencyId - Pulled from auth context
 * @param importedBy - User display name or ID
 * @param fileName - Original file name for the audit log
 */
export async function importLeads(
  sheets: SheetPreview[],
  agencyId: string,
  importedBy: string,
  fileName: string
): Promise<ImportResult> {
  // 1. Build existing-email index from IndexedDB for dedup
  const existingLeads = await dbOps.getAll<Lead>('leads');
  const existingEmails = new Set(existingLeads.map(l => l.email.trim().toLowerCase()).filter(Boolean));

  let imported = 0;
  let skipped = 0;
  let errors = 0;
  const now = Date.now();
  const batchId = crypto.randomUUID();
  const sheetsUsed: string[] = [];

  for (const sheet of sheets) {
    if (sheet.type === 'skip' || sheet.rows.length === 0) continue;
    sheetsUsed.push(sheet.sheetName);

    for (const row of sheet.rows) {
      try {
        const emailKey = row.email.trim().toLowerCase();

        // Skip if already in DB or email is blank
        if (!emailKey || existingEmails.has(emailKey)) {
          skipped++;
          continue;
        }

        const tags: string[] = [];
        if (row.channel) tags.push(row.channel);
        if (row.fundingStatus) tags.push(row.fundingStatus);

        const lead: Lead = {
          id: crypto.randomUUID(),
          agencyId,
          name: row.name,
          email: emailKey,
          phone: row.phone,
          country: 'Nigeria', // All existing team data is Nigeria-based
          studyGoal: row.course,
          source: row.channel || 'Excel Import',
          stage: (row.stage === 'Converted' ? 'Qualified' : row.stage) as Lead['stage'],
          notes: row.notes || undefined,
          counselorName: row.counselorName || undefined,
          createdAt: now,
          updatedAt: now,
          businessModel: 'B2C',
        };

        await dbOps.save('leads', lead);
        existingEmails.add(emailKey); // prevent intra-batch duplicates
        imported++;
      } catch {
        errors++;
      }
    }
  }

  // 2. Log the import batch
  const batch: ImportBatch = {
    id: batchId,
    agencyId,
    fileName,
    sheetsImported: sheetsUsed,
    totalRows: sheets.reduce((s, sh) => s + sh.rows.length, 0),
    importedCount: imported,
    skippedCount: skipped,
    errorCount: errors,
    importedBy,
    createdAt: now,
  };

  await dbOps.save('import_batches', batch, true); // skipQueue — no need to sync this upstream

  return { imported, skipped, errors, batchId };
}

/**
 * Mark duplicates in a preview before displaying to the user.
 * Mutates the `duplicate` field on each row in-place.
 */
export async function markDuplicates(sheets: SheetPreview[]): Promise<void> {
  const existingLeads = await dbOps.getAll<Lead>('leads');
  const existingEmails = new Set(existingLeads.map(l => l.email.trim().toLowerCase()).filter(Boolean));
  const seenInBatch = new Set<string>();

  for (const sheet of sheets) {
    for (const row of sheet.rows) {
      const key = row.email.trim().toLowerCase();
      row.duplicate = !key || existingEmails.has(key) || seenInBatch.has(key);
      if (key) seenInBatch.add(key);
    }
  }
}
