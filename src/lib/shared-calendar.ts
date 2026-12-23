import { CELEBRATION_DAYS } from "./party";

export type JoinMode = "join" | "request" | "view";
export type Attendance = "joined" | "requested" | "declined";
export type SharedEvent = {
  id: string | null; // null: built-in event shown when the server cannot be reached
  date: string; // YYYY-MM-DD
  title: string;
  time: string | null;
  venue: string | null;
  meetingPoint: string | null;
  mapsUrl: string | null;
  note: string | null;
  calendar: string;
  myStatus: Attendance | null;
  awaitingHost: boolean; // the guest's own proposal, not yet answered
};
export type GuestProfile = { name: string; joinMode: JoinMode; canPropose: boolean; calendars: string[] };
export type SharedCalendar = { guest: GuestProfile | null; codeRejected: boolean; events: SharedEvent[] };

export const JOIN_MODE_LABELS: Record<JoinMode, string> = {
  join: "Can join straight away",
  request: "Must ask to join",
  view: "Can only look",
};

export const STATIC_EVENTS: SharedEvent[] = CELEBRATION_DAYS.map((event) => ({
  id: null, date: event.date, title: event.title, time: event.time, venue: event.venue, meetingPoint: event.meetingPoint,
  mapsUrl: event.mapsUrl ?? null, note: null, calendar: "Everyone", myStatus: null, awaitingHost: false,
}));

export function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function eventsOnDate(events: SharedEvent[], year: number, month: number, day: number) {
  const date = isoDate(year, month, day);
  return events.filter((event) => event.date === date);
}

/** What happens when a guest taps to join: their account's limit decides. */
export function attendanceForMode(mode: JoinMode): "joined" | "requested" | null {
  return mode === "join" ? "joined" : mode === "request" ? "requested" : null;
}

export function normalizeInviteCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** The day after an all-day event: calendar apps treat the end date as exclusive. */
export function dayAfter(date: string) {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

function eventNotes(event: SharedEvent) {
  return [event.time && `Time: ${event.time}`, event.meetingPoint && `Meeting point: ${event.meetingPoint}`, event.note, event.mapsUrl].filter(Boolean).join("\n");
}

export function googleCalendarUrl(event: SharedEvent) {
  const compact = (date: string) => date.replace(/-/g, "");
  const params = new URLSearchParams({ action: "TEMPLATE", text: event.title, dates: `${compact(event.date)}/${compact(dayAfter(event.date))}`, details: eventNotes(event), location: event.venue ?? "" });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function outlookCalendarUrl(event: SharedEvent) {
  const params = new URLSearchParams({ rru: "addevent", path: "/calendar/action/compose", subject: event.title, startdt: event.date, enddt: dayAfter(event.date), allday: "true", body: eventNotes(event), location: event.venue ?? "" });
  return `https://outlook.live.com/calendar/0/action/compose?${params}`;
}

export function eventIcs(event: SharedEvent, stamp = new Date()) {
  const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const compact = (date: string) => date.replace(/-/g, "");
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Join Dame//EN", "BEGIN:VEVENT",
    `UID:${event.id ?? event.date + "-" + event.title.replace(/\W+/g, "-")}@whereisdame.com`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${compact(event.date)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(event.date))}`,
    `SUMMARY:${escape(event.title)}`,
    ...(event.venue ? [`LOCATION:${escape(event.venue)}`] : []),
    ...(eventNotes(event) ? [`DESCRIPTION:${escape(eventNotes(event))}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}
