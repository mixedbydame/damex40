import { PARTY } from "./party";

export function invitationMonth() {
  const firstWeekday = new Date(PARTY.year, PARTY.month, 1).getDay();
  const days = new Date(PARTY.year, PARTY.month + 1, 0).getDate();
  return { firstWeekday, days, selectedDay: PARTY.day, year: PARTY.year };
}