import { CELEBRATION_DAYS, PARTY } from "./party";

export function selectedCalendarEvent(day: number | null, year = PARTY.year, month = PARTY.month) {
  if (day === null) return null;
  const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return CELEBRATION_DAYS.find(event => event.date === date) ?? null;
}

export function invitationMonth(year = PARTY.year, month = PARTY.month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  return { firstWeekday, days, selectedDay: year === PARTY.year && month === PARTY.month ? PARTY.day : null, year };
}

export function currentCalendarMonth(now: Date) {
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function shiftCalendarMonth(value: { year: number; month: number }, offset: number) {
  return currentCalendarMonth(new Date(value.year, value.month + offset, 1));
}
