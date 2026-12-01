import { describe, expect, it } from "vitest";
import { studentProfileSchema, toStudentProfileUpdates } from "./profile";

const validProfile = {
  phone: "+234 801 234 5678",
  alternateEmail: "",
  alternateMobile: "",
  dob: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  country: "",
  highestEducation: "",
  areaOfInterest: "",
  destinationCountry: "",
};

describe("student profile validation and updates", () => {
  it("rejects invalid alternate email and phone values", () => {
    expect(studentProfileSchema.safeParse({ ...validProfile, alternateEmail: "not-an-email" }).success).toBe(false);
    expect(studentProfileSchema.safeParse({ ...validProfile, phone: "call me" }).success).toBe(false);
  });

  it("accepts blank optional fields", () => {
    expect(studentProfileSchema.safeParse(validProfile).success).toBe(true);
  });

  it("normalizes optional values and converts a valid birth date to a timestamp", () => {
    const parsed = studentProfileSchema.parse({ ...validProfile, dob: "2000-02-03", city: " Lagos " });
    const updates = toStudentProfileUpdates(parsed);
    expect(updates.city).toBe("Lagos");
    expect(updates.dob).toBe(new Date(2000, 1, 3).getTime());
    expect(updates.alternateEmail).toBe("");
  });
});
