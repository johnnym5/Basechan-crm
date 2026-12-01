import type { CounsellingSession } from "@/store/useCounsellingStore";

export function parseCounsellingDateTime(date: string, time: string): number | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!dateMatch) return null;
  const [, yearText, monthText, dayText] = dateMatch;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  let hours: number;
  let minutes: number;

  const twelveHour = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  const twentyFourHour = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (twelveHour) {
    const hour = Number(twelveHour[1]);
    minutes = Number(twelveHour[2]);
    if (hour < 1 || hour > 12 || minutes > 59) return null;
    hours = (hour % 12) + (twelveHour[3].toUpperCase() === "PM" ? 12 : 0);
  } else if (twentyFourHour) {
    hours = Number(twentyFourHour[1]);
    minutes = Number(twentyFourHour[2]);
    if (hours > 23 || minutes > 59) return null;
  } else {
    return null;
  }

  const result = new Date(year, month - 1, day, hours, minutes).getTime();
  const parsed = new Date(result);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null;
  return result;
}

export function getStudentCounsellingSessions(
  sessions: CounsellingSession[],
  studentId: string,
  agencyId: string,
): CounsellingSession[] {
  if (!studentId || !agencyId) return [];

  return sessions
    .filter((session) => session.agencyId === agencyId && (session.studentId === studentId || session.leadId === studentId))
    .sort((left, right) => {
      const leftTime = parseCounsellingDateTime(left.date, left.time) ?? left.createdAt;
      const rightTime = parseCounsellingDateTime(right.date, right.time) ?? right.createdAt;
      return rightTime - leftTime;
    });
}

export function getUpcomingCounsellingSessions(
  sessions: CounsellingSession[],
  now = Date.now(),
): CounsellingSession[] {
  return sessions.filter((session) => session.status === "scheduled"
    && (parseCounsellingDateTime(session.date, session.time) ?? Number.NEGATIVE_INFINITY) >= now);
}
