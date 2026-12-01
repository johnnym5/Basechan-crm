import type { School } from "@/lib/types";

export interface StudentProgram {
  id: string;
  institutionId: string;
  institution: string;
  title: string;
  country: string;
  city: string;
  level: string;
  field: string;
  duration: string;
  tuitionFee?: string;
  applicationFee?: string;
  intakeMonths: string[];
}

function textValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  return "";
}

function toIntakeList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean);
  if (typeof value === "string") return value.split(/[,|]/).map((item) => item.trim()).filter(Boolean);
  return [];
}

function programKey(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function normalizeStudentPrograms(schools: School[]): StudentProgram[] {
  return schools.flatMap((school) => (Array.isArray(school.programmes) ? school.programmes : []).flatMap((entry: unknown) => {
    const program = typeof entry === "string" ? { name: entry } : entry;
    if (!program || typeof program !== "object") return [];
    const record = program as Record<string, unknown>;
    const title = textValue(record.title) || textValue(record.name) || textValue(record.program);
    if (!title) return [];

    const schoolLevel = Array.isArray(school.level) ? school.level[0] : school.level;
    const tuition = textValue(record.tuitionFee) || textValue(record.tuition) || textValue(record.fee);
    const applicationFee = textValue(record.applicationFee);
    return [{
      id: `${school.id}:${textValue(record.id) || programKey(title)}`,
      institutionId: school.id,
      institution: school.name || "Institution",
      title,
      country: school.country || "",
      city: school.city || "",
      level: textValue(record.level) || textValue(schoolLevel),
      field: textValue(record.fieldOfStudy) || textValue(record.subject) || textValue(record.discipline),
      duration: textValue(record.duration),
      tuitionFee: tuition || undefined,
      applicationFee: applicationFee || undefined,
      intakeMonths: toIntakeList(record.intakeMonths ?? record.intakes ?? record.intake),
    }];
  }));
}

export function filterStudentPrograms(
  programs: StudentProgram[],
  filters: { query: string; country: string; level: string; intake: string; field?: string },
): StudentProgram[] {
  const query = filters.query.trim().toLowerCase();
  return programs.filter((program) => {
    const searchable = [program.title, program.institution, program.country, program.city, program.field].join(" ").toLowerCase();
    return (!query || searchable.includes(query))
      && (filters.country === "all" || program.country === filters.country)
      && (filters.level === "all" || program.level === filters.level)
      && (filters.intake === "all" || program.intakeMonths.includes(filters.intake))
      && (!filters.field || filters.field === "all" || program.field === filters.field);
  });
}

export function toggleShortlistedProgram(ids: string[], programId: string): string[] {
  return ids.includes(programId) ? ids.filter((id) => id !== programId) : [...ids, programId];
}
