const SUPPORTED_INTAKES = [
  { month: "January", monthIndex: 0 },
  { month: "May", monthIndex: 4 },
  { month: "September", monthIndex: 8 },
  { month: "October", monthIndex: 9 },
] as const;

export function getNextApplicationIntake(now = new Date()) {
  const currentMonth = now.getMonth();
  const nextIntake = SUPPORTED_INTAKES.find((intake) => intake.monthIndex >= currentMonth);

  return {
    intakeMonth: nextIntake?.month ?? "January",
    intakeYear: String(now.getFullYear() + (nextIntake ? 0 : 1)),
  };
}
