/**
 * @fileOverview Excel Import Service
 *
 * Client-side pipeline that reads Excel workbooks, normalises data rows into
 * Lead records, deduplicates against
 * the existing IndexedDB store, and batch-writes the clean rows in.
 *
 * Sheet-type detection uses header shape rather than organization, sheet, or staff names.
 */

import * as XLSX from 'xlsx';
import type { BusinessModel, ImportBatch, ImportRowPreview, LeadStatus } from '@/lib/types';
import type { Lead } from '@/app/dashboard/leads-management/columns';
import { leadService } from '@/app/dashboard/leads-management/leadService';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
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
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < 0) return '';
    return String(raw);
  }
  const input = String(raw).trim();
  if (/e[+-]?\d+/i.test(input)) return '';
  const compact = input.replace(/[^\d+]/g, '');
  if (compact.startsWith('00')) return `+${compact.slice(2).replace(/\D/g, '')}`;
  if (compact.startsWith('+')) return `+${compact.slice(1).replace(/\D/g, '')}`;
  return compact.replace(/\D/g, '');
}

// ─── Generic header mapping ───────────────────────────────────────────────────
export type SheetType = 'data' | 'unmapped' | 'skip';

const COLUMN_ALIASES = {
  name: ['name', 'full name', 'student name', 'lead name', 'applicant name'],
  email: ['email', 'email address', 'student email', 'lead email'],
  phone: ['phone', 'phone number', 'mobile', 'mobile number', 'telephone', 'whatsapp'],
  country: ['country', 'nationality', 'country of residence'],
  course: ['course', 'program', 'programme', 'course interest', 'area of interest'],
  fundingStatus: ['funding', 'funding status', 'funding source'],
  counselorName: ['counselor', 'counsellor', 'assigned counselor', 'assigned counsellor', 'agent', 'assigned staff'],
  channel: ['source', 'lead source', 'medium', 'lead medium', 'channel', 'campaign'],
  notes: ['notes', 'comments', 'remarks', 'comment'],
  stage: ['stage', 'status', 'lead stage', 'lead status'],
  businessModel: ['business model', 'business type', 'client type'],
} as const;

export function normalizeImportHeader(value: unknown): string {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function detectSheetType(_sheetName: string, headers: unknown[]): SheetType {
  if (!headers.length || headers.every((header) => !String(header ?? '').trim())) return 'skip';
  const normalized = headers.map(normalizeImportHeader);
  return normalized.some((header) => (COLUMN_ALIASES.name as readonly string[]).includes(header)) ? 'data' : 'unmapped';
}

function getCell(row: unknown[], index: number | undefined): string {
  return index === undefined ? '' : String(row[index] ?? '').trim();
}

function normalizeStage(value: string): LeadStatus | null {
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === 'new' || normalized === 'lead') return 'New';
  if (normalized === 'contacted' || normalized === 'in progress') return 'Contacted';
  if (normalized === 'qualified') return 'Qualified';
  if (normalized === 'unqualified' || normalized === 'not qualified') return 'Unqualified';
  if (normalized === 'converted' || normalized === 'applied' || normalized === 'application started') return 'Converted';
  return null;
}

export interface SheetPreview {
  sheetName: string;
  type: SheetType;
  rows: ImportRowPreview[];
  totalRawRows: number;
}

export function mapImportRows(headers: unknown[], rawRows: unknown[][]): ImportRowPreview[] {
  const type = detectSheetType('', headers);
  if (type === 'skip') return [];
  const normalizedHeaders = headers.map(normalizeImportHeader);
  const indexes = Object.fromEntries(Object.entries(COLUMN_ALIASES).map(([field, aliases]) => [
    field,
    normalizedHeaders.findIndex((header) => (aliases as readonly string[]).includes(header)),
  ])) as Record<keyof typeof COLUMN_ALIASES, number>;
  const rows: ImportRowPreview[] = [];

  rawRows.forEach((rawRow, index) => {
    if (!Array.isArray(rawRow) || !rawRow.some((value) => value !== null && value !== '')) return;
    const name = getCell(rawRow, indexes.name >= 0 ? indexes.name : undefined);
    const email = getCell(rawRow, indexes.email >= 0 ? indexes.email : undefined).toLowerCase();
    const rawPhone = indexes.phone >= 0 ? rawRow[indexes.phone] : undefined;
    const phone = sanitisePhone(rawPhone);
    const validationErrors: string[] = [];
    if (type === 'unmapped') validationErrors.push('No recognizable name column was found in the header.');
    else if (name.length < 2) validationErrors.push('Name must contain at least 2 characters.');
    if (!email && !phone) validationErrors.push('Add an email address or phone number.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validationErrors.push('Email address is not valid.');
    if (rawPhone !== undefined && rawPhone !== null && String(rawPhone).trim() && !phone) {
      validationErrors.push('Phone number is not in a supported format. Format this spreadsheet cell as text and review the number.');
    }

    const rawStage = getCell(rawRow, indexes.stage >= 0 ? indexes.stage : undefined);
    const stage = normalizeStage(rawStage);
    const rawBusinessModel = getCell(rawRow, indexes.businessModel >= 0 ? indexes.businessModel : undefined).toUpperCase();
    if (rawStage && !stage) validationErrors.push(`Unsupported lead stage: ${rawStage}.`);
    if (rawBusinessModel && rawBusinessModel !== 'B2B' && rawBusinessModel !== 'B2C') {
      validationErrors.push(`Unsupported business type: ${rawBusinessModel}. Use B2B or B2C.`);
    }
    rows.push({
      rowIndex: index + 2,
      name,
      email,
      phone,
      country: getCell(rawRow, indexes.country >= 0 ? indexes.country : undefined),
      course: getCell(rawRow, indexes.course >= 0 ? indexes.course : undefined),
      fundingStatus: getCell(rawRow, indexes.fundingStatus >= 0 ? indexes.fundingStatus : undefined),
      counselorName: getCell(rawRow, indexes.counselorName >= 0 ? indexes.counselorName : undefined),
      channel: getCell(rawRow, indexes.channel >= 0 ? indexes.channel : undefined),
      notes: getCell(rawRow, indexes.notes >= 0 ? indexes.notes : undefined),
      stage: stage || 'New',
      ...(rawBusinessModel === 'B2B' || rawBusinessModel === 'B2C' ? { businessModel: rawBusinessModel } : {}),
      validationErrors,
      duplicate: false,
    });
  });

  return rows;
}

function parseSheet(sheetName: string, ws: XLSX.WorkSheet): SheetPreview {
  const rawData = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null });
  const headers = rawData[0] ?? [];
  const type = detectSheetType(sheetName, headers);
  const rows = type === 'skip' ? [] : mapImportRows(headers, rawData.slice(1));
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
  auditSaved: boolean;
  rejectedRows: { sheetName: string; rowIndex: number; reasons: string[] }[];
}

export interface ImportProgress {
  processed: number;
  total: number;
  imported: number;
  skipped: number;
  errors: number;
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
  fileName: string,
  defaultBusinessModel: BusinessModel = 'B2C',
  onProgress?: (progress: ImportProgress) => void,
): Promise<ImportResult> {
  const identity = await getCurrentTrustedIdentity();
  if (!identity) throw new Error('Lead import requires an active agency account.');
  if (agencyId !== identity.agencyId) throw new Error('Import agency does not match the authenticated account.');

  // Use the same agency-scoped service as the Leads page for deduplication and writes.
  const existingLeads = await leadService.getLeads();
  const existingEmails = new Set(existingLeads.map(lead => lead.email?.trim().toLowerCase()).filter(Boolean));
  const existingPhones = new Set(existingLeads.map(lead => sanitisePhone(lead.phone)).filter(Boolean));

  let imported = 0;
  let skipped = 0;
  let errors = 0;
  const now = Date.now();
  const batchId = crypto.randomUUID();
  const sheetsUsed: string[] = [];
  const rejectedRows: ImportResult['rejectedRows'] = [];
  const total = sheets.filter((sheet) => sheet.type !== 'skip').reduce((sum, sheet) => sum + sheet.rows.length, 0);
  let processed = 0;

  const reportProgress = () => onProgress?.({ processed, total, imported, skipped, errors });
  reportProgress();

  for (const sheet of sheets) {
    if (sheet.type === 'skip' || sheet.rows.length === 0) continue;
    sheetsUsed.push(sheet.sheetName);

    for (const row of sheet.rows) {
      if (row.validationErrors?.length) {
        errors++;
        rejectedRows.push({ sheetName: sheet.sheetName, rowIndex: row.rowIndex, reasons: row.validationErrors });
        processed++;
        reportProgress();
        continue;
      }
      try {
        const emailKey = row.email.trim().toLowerCase();
        const phoneKey = sanitisePhone(row.phone);

        if ((!emailKey && !phoneKey) || existingEmails.has(emailKey) || existingPhones.has(phoneKey)) {
          skipped++;
          processed++;
          reportProgress();
          continue;
        }

        const tags: string[] = [];
        if (row.channel) tags.push(row.channel);
        if (row.fundingStatus) tags.push(row.fundingStatus);

        const lead: Omit<Lead, 'id'> = {
          agencyId,
          name: row.name,
          email: emailKey,
          phone: row.phone,
          country: row.country || '',
          studyGoal: row.course,
          source: row.channel || 'Excel Import',
          status: row.stage as Lead['status'],
          notes: row.notes || undefined,
          counselorName: row.counselorName || undefined,
          createdAt: now,
          updatedAt: now,
          businessModel: row.businessModel || defaultBusinessModel,
        };

        await leadService.createLead(lead);
        if (emailKey) existingEmails.add(emailKey);
        if (phoneKey) existingPhones.add(phoneKey);
        imported++;
      } catch {
        errors++;
        rejectedRows.push({ sheetName: sheet.sheetName, rowIndex: row.rowIndex, reasons: ['The lead could not be saved.'] });
      }
      processed++;
      reportProgress();
    }
  }

  // 2. Log the import batch
  const batch: ImportBatch = {
    id: batchId,
    agencyId,
    fileName,
    sheetsImported: sheetsUsed,
    totalRows: sheets.reduce((s, sh) => s + Math.max(0, sh.totalRawRows - 1), 0),
    importedCount: imported,
    skippedCount: skipped,
    errorCount: errors,
    importedBy: identity.uid || importedBy,
    createdAt: now,
  };

  let auditSaved = true;
  try {
    await dbOps.save('import_batches', batch);
  } catch {
    auditSaved = false;
  }

  return { imported, skipped, errors, batchId, auditSaved, rejectedRows };
}

/**
 * Mark duplicates in a preview before displaying to the user.
 * Mutates the `duplicate` field on each row in-place.
 */
export async function markDuplicates(sheets: SheetPreview[]): Promise<void> {
  const identity = await getCurrentTrustedIdentity();
  if (!identity) throw new Error('Duplicate checking requires an active agency account.');
  const existingLeads = await leadService.getLeads();
  const existingEmails = new Set(existingLeads.map(lead => lead.email?.trim().toLowerCase()).filter(Boolean));
  const existingPhones = new Set(existingLeads.map(lead => sanitisePhone(lead.phone)).filter(Boolean));
  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();

  for (const sheet of sheets) {
    for (const row of sheet.rows) {
      const emailKey = row.email.trim().toLowerCase();
      const phoneKey = sanitisePhone(row.phone);
      row.duplicate = !row.validationErrors?.length && (
        (Boolean(emailKey) && (existingEmails.has(emailKey) || seenEmails.has(emailKey))) ||
        (Boolean(phoneKey) && (existingPhones.has(phoneKey) || seenPhones.has(phoneKey)))
      );
      if (emailKey) seenEmails.add(emailKey);
      if (phoneKey) seenPhones.add(phoneKey);
    }
  }
}
