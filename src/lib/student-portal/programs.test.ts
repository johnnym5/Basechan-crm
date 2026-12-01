import { describe, expect, it } from "vitest";
import type { School } from "@/lib/types";
import { filterStudentPrograms, normalizeStudentPrograms, toggleShortlistedProgram } from "./programs";

const schools = [
  {
    id: "uni-1",
    name: "North University",
    country: "United Kingdom",
    city: "Leeds",
    level: ["Masters"],
    programmes: [
      { id: "p-1", name: "Data Science MSc", level: "Masters", intakeMonths: ["September"] },
      "Public Health MSc",
      { id: "blank", name: "  " },
    ],
  },
  {
    id: "uni-2",
    name: "Coast College",
    country: "Canada",
    city: "Halifax",
    level: ["Bachelors"],
    programmes: [{ name: "Nursing", level: "Bachelors", intakeMonths: ["January"] }],
  },
] as unknown as School[];

describe("normalizeStudentPrograms", () => {
  it("normalizes string and object courses while skipping blank titles", () => {
    const programs = normalizeStudentPrograms(schools);
    expect(programs.map((program) => program.title)).toEqual(["Data Science MSc", "Public Health MSc", "Nursing"]);
    expect(programs[0].id).toBe("uni-1:p-1");
    expect(programs[1].country).toBe("United Kingdom");
  });

  it("normalizes incomplete registry metadata without inventing values", () => {
    const [program] = normalizeStudentPrograms([{
      id: "uni-incomplete",
      name: "New Institution",
      programmes: [{ title: "Applied Analytics" }],
    } as unknown as School]);
    expect(program).toMatchObject({
      id: "uni-incomplete:applied-analytics",
      country: "",
      city: "",
      level: "",
      intakeMonths: [],
    });
    expect(program.tuitionFee).toBeUndefined();
    expect(program.applicationFee).toBeUndefined();
  });

  it("tolerates malformed programme collections from legacy institution records", () => {
    expect(normalizeStudentPrograms([{
      id: "uni-legacy",
      name: "Legacy University",
      programmes: { name: "Not an array" },
    } as unknown as School])).toEqual([]);
  });

  it("keeps shortlist keys stable when registry order changes", () => {
    const forward = normalizeStudentPrograms(schools).map((program) => [program.title, program.id]);
    const reversed = normalizeStudentPrograms([...schools].reverse()).map((program) => [program.title, program.id]);
    expect(Object.fromEntries(forward)).toEqual(Object.fromEntries(reversed));
  });
});

describe("filterStudentPrograms", () => {
  const programs = normalizeStudentPrograms(schools);

  it("searches program, institution, and location fields", () => {
    expect(filterStudentPrograms(programs, { query: "leeds", country: "all", level: "all", intake: "all" }).map((program) => program.title)).toEqual(["Data Science MSc", "Public Health MSc"]);
  });

  it("applies country, level, and intake filters together", () => {
    expect(filterStudentPrograms(programs, { query: "", country: "Canada", level: "Bachelors", intake: "January" }).map((program) => program.title)).toEqual(["Nursing"]);
  });

  it("filters by field of study when the registry provides it", () => {
    const withField = normalizeStudentPrograms([{
      id: "uni-field", name: "Field University", country: "United Kingdom", programmes: [
        { name: "Computing", fieldOfStudy: "Computer Science" },
        { name: "Nursing", fieldOfStudy: "Health" },
      ],
    } as unknown as School]);
    expect(filterStudentPrograms(withField, { query: "", country: "all", level: "all", intake: "all", field: "Health" }).map((program) => program.title)).toEqual(["Nursing"]);
  });

  it("keeps incomplete metadata searchable and includes it in unfiltered results", () => {
    const incomplete = normalizeStudentPrograms([{
      id: "uni-incomplete", name: "New Institution", programmes: [{ title: "Applied Analytics" }],
    } as unknown as School]);
    expect(filterStudentPrograms(incomplete, { query: "applied", country: "all", level: "all", intake: "all" })).toEqual(incomplete);
    expect(filterStudentPrograms(incomplete, { query: "", country: "Canada", level: "all", intake: "all" })).toEqual([]);
  });
});

describe("toggleShortlistedProgram", () => {
  it("adds and removes a program id without duplicating it", () => {
    expect(toggleShortlistedProgram(["uni-1:p-1"], "uni-2:Nursing")).toEqual(["uni-1:p-1", "uni-2:Nursing"]);
    expect(toggleShortlistedProgram(["uni-1:p-1", "uni-2:Nursing"], "uni-1:p-1")).toEqual(["uni-2:Nursing"]);
    expect(toggleShortlistedProgram(["uni-1:p-1"], "uni-1:p-1")).toEqual([]);
  });
});
