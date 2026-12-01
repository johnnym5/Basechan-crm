import { z } from "zod";
import type { Student } from "@/lib/types";

const phoneField = z.string().trim().refine(
  (value) => value === "" || (value.length >= 7 && value.length <= 24 && /^\+?[\d\s().-]+$/.test(value)),
  "Enter a valid phone number",
);
const alternateEmailField = z.string().trim().refine(
  (value) => value === "" || z.string().email().safeParse(value).success,
  "Enter a valid email address",
);

function isValidCalendarDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date.getTime() <= Date.now();
}

export const studentProfileSchema = z.object({
  phone: phoneField,
  alternateEmail: alternateEmailField,
  alternateMobile: phoneField,
  dob: z.string().refine(isValidCalendarDate, "Enter a valid date that is not in the future"),
  gender: z.string().trim().max(80),
  address: z.string().trim().max(300),
  city: z.string().trim().max(100),
  state: z.string().trim().max(100),
  country: z.string().trim().max(100),
  highestEducation: z.string().trim().max(120),
  areaOfInterest: z.string().trim().max(160),
  destinationCountry: z.string().trim().max(100),
});

export type StudentProfileFormValues = z.infer<typeof studentProfileSchema>;

export function toStudentProfileUpdates(values: StudentProfileFormValues): Partial<Student> {
  return {
    phone: values.phone,
    alternateEmail: values.alternateEmail,
    alternateMobile: values.alternateMobile,
    dob: values.dob ? new Date(`${values.dob}T00:00:00`).getTime() : 0,
    gender: values.gender,
    address: values.address,
    city: values.city,
    state: values.state,
    country: values.country,
    highestEducation: values.highestEducation,
    areaOfInterest: values.areaOfInterest,
    destinationCountry: values.destinationCountry,
  };
}

export function toStudentProfileFormValues(student: Student): StudentProfileFormValues {
  const birthDate = student.dob && Number.isFinite(student.dob) ? new Date(student.dob) : null;
  return {
    phone: student.phone || "",
    alternateEmail: student.alternateEmail || "",
    alternateMobile: student.alternateMobile || "",
    dob: birthDate ? `${birthDate.getFullYear()}-${String(birthDate.getMonth() + 1).padStart(2, "0")}-${String(birthDate.getDate()).padStart(2, "0")}` : "",
    gender: student.gender || "",
    address: student.address || "",
    city: student.city || "",
    state: student.state || "",
    country: student.country || "",
    highestEducation: student.highestEducation || "",
    areaOfInterest: student.areaOfInterest || "",
    destinationCountry: student.destinationCountry || "",
  };
}
