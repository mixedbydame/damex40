import { CELEBRATION_DAYS, PARTY } from "./party";

export function selectedCalendarEvent(day: number | null) {
  return CELEBRATION_DAYS.find(event => event.day === day) ?? null;
}

export function invitationMonth() {
  const firstWeekday = new Date(PARTY.year, PARTY.month, 1).getDay();
  const days = new Date(PARTY.year, PARTY.month + 1, 0).getDate();
  return { firstWeekday, days, selectedDay: PARTY.day, year: PARTY.year };
}