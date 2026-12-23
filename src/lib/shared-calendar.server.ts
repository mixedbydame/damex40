import { createHash } from "node:crypto";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { attendanceForMode, normalizeInviteCode, type Attendance, type JoinMode, type SharedCalendar, type SharedEvent } from "./shared-calendar";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // 31 characters, none easily confused

export function hashInviteCode(code: string) {
  return createHash("sha256").update(normalizeInviteCode(code)).digest("hex");
}

export function newInviteCode() {
  let out = "";
  while (out.length < 8) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) if (byte < 248 && out.length < 8) out += ALPHABET.charAt(byte % 31);
  }
  return `${out.slice(0, 4)}-${out.slice(4)}`;
}

const joinMode = (value: string): JoinMode => (value === "join" || value === "view" ? value : "request");
const attendance = (value: string): Attendance => (value === "joined" || value === "declined" ? value : "requested");
const fail = (message: string, error: unknown): never => { console.error(message, error); throw new Error(message); };

async function listCalendars() {
  const { data, error } = await db.from("calendars").select("id, name, is_public").order("created_at");
  if (error) fail("Could not load calendars", error);
  return data ?? [];
}

async function findGuest(code: string) {
  if (normalizeInviteCode(code).length < 6) return null;
  const { data, error } = await db.from("guest_accounts").select("id, name, join_mode, can_propose, active").eq("code_hash", hashInviteCode(code)).maybeSingle();
  if (error) fail("Could not check the invitation code", error);
  if (!data || !data.active) return null;
  const access = await db.from("guest_calendar_access").select("calendar_id").eq("guest_id", data.id);
  if (access.error) fail("Could not check the invitation code", access.error);
  return { id: data.id, name: data.name, joinMode: joinMode(data.join_mode), canPropose: data.can_propose, calendarIds: (access.data ?? []).map((row) => row.calendar_id) };
}

const EVENT_COLUMNS = "id, calendar_id, event_date, title, time_text, venue, meeting_point, maps_url, note, status, proposed_by";

export async function loadGuestCalendar(code: string | null): Promise<SharedCalendar> {
  const calendars = await listCalendars();
  const guest = code ? await findGuest(code) : null;
  const allowed = calendars.filter((calendar) => calendar.is_public || guest?.calendarIds.includes(calendar.id));
  const names = new Map(calendars.map((calendar) => [calendar.id, calendar.name]));
  const published = await db.from("calendar_events").select(EVENT_COLUMNS).in("calendar_id", allowed.map((c) => c.id)).eq("status", "published").order("event_date").limit(1000);
  if (published.error) fail("Could not load events", published.error);
  let rows = published.data ?? [];
  const mine = new Map<string, Attendance>();
  if (guest) {
    const [proposals, statuses] = await Promise.all([
      db.from("calendar_events").select(EVENT_COLUMNS).eq("proposed_by", guest.id).eq("status", "proposed").limit(50),
      db.from("event_attendance").select("event_id, status").eq("guest_id", guest.id).limit(2000),
    ]);
    if (proposals.error || statuses.error) fail("Could not load events", proposals.error ?? statuses.error);
    rows = [...rows, ...(proposals.data ?? [])];
    for (const row of statuses.data ?? []) mine.set(row.event_id, attendance(row.status));
  }
  const events: SharedEvent[] = rows.map((row) => ({
    id: row.id, date: row.event_date, title: row.title, time: row.time_text, venue: row.venue, meetingPoint: row.meeting_point, mapsUrl: row.maps_url, note: row.note,
    calendar: names.get(row.calendar_id) ?? "", myStatus: mine.get(row.id) ?? null, awaitingHost: row.status === "proposed",
  }));
  return {
    guest: guest ? { name: guest.name, joinMode: guest.joinMode, canPropose: guest.canPropose, calendars: allowed.filter((c) => !c.is_public).map((c) => c.name) } : null,
    codeRejected: Boolean(code) && !guest,
    events,
  };
}

export async function respondToEvent(code: string, eventId: string, going: boolean) {
  const guest = await findGuest(code);
  if (!guest) return { ok: false as const, message: "That invitation code is no longer active." };
  const [calendars, event] = await Promise.all([listCalendars(), db.from("calendar_events").select("calendar_id, status").eq("id", eventId).maybeSingle()]);
  if (event.error) fail("Could not save your answer", event.error);
  const calendar = calendars.find((c) => c.id === event.data?.calendar_id);
  if (!event.data || event.data.status !== "published" || !calendar || !(calendar.is_public || guest.calendarIds.includes(calendar.id)))
    return { ok: false as const, message: "That event isn't on your calendars." };
  const existing = await db.from("event_attendance").select("status").eq("event_id", eventId).eq("guest_id", guest.id).maybeSingle();
  if (existing.error) fail("Could not save your answer", existing.error);
  if (!going) {
    // A request Dame already declined stays on record.
    if (existing.data && existing.data.status !== "declined") {
      const { error } = await db.from("event_attendance").delete().eq("event_id", eventId).eq("guest_id", guest.id);
      if (error) fail("Could not save your answer", error);
    }
    return { ok: true as const };
  }
  if (existing.data) return { ok: true as const };
  const status = attendanceForMode(guest.joinMode);
  if (!status) return { ok: false as const, message: "Your invitation lets you look, not join." };
  const { error } = await db.from("event_attendance").insert({ event_id: eventId, guest_id: guest.id, status });
  if (error) fail("Could not save your answer", error);
  return { ok: true as const };
}

export type EventFields = { date: string; title: string; time: string; venue: string; meetingPoint: string; mapsUrl: string; note: string };
const eventRow = (f: EventFields) => ({ event_date: f.date, title: f.title, time_text: f.time || null, venue: f.venue || null, meeting_point: f.meetingPoint || null, maps_url: f.mapsUrl || null, note: f.note || null });

export async function proposeEvent(code: string, fields: EventFields) {
  const guest = await findGuest(code);
  if (!guest) return { ok: false as const, message: "That invitation code is no longer active." };
  if (!guest.canPropose) return { ok: false as const, message: "Your invitation doesn't include suggesting events." };
  const waiting = await db.from("calendar_events").select("id", { count: "exact", head: true }).eq("proposed_by", guest.id).eq("status", "proposed");
  if (waiting.error) fail("Could not send your invitation", waiting.error);
  if ((waiting.count ?? 0) >= 10) return { ok: false as const, message: "You have 10 invitations waiting for Dame already." };
  const calendars = await listCalendars();
  const calendarId = guest.calendarIds[0] ?? calendars.find((c) => c.is_public)?.id;
  if (!calendarId) return { ok: false as const, message: "No calendar is available yet." };
  const { error } = await db.from("calendar_events").insert({ ...eventRow({ ...fields, mapsUrl: "" }), calendar_id: calendarId, status: "proposed", proposed_by: guest.id });
  if (error) fail("Could not send your invitation", error);
  return { ok: true as const };
}

// ---- Host ----

export async function hostCalendarData() {
  const [calendars, guests, access, events, attending] = await Promise.all([
    listCalendars(),
    db.from("guest_accounts").select("id, name, join_mode, can_propose, active").order("name").limit(2000),
    db.from("guest_calendar_access").select("guest_id, calendar_id").limit(10000),
    db.from("calendar_events").select(EVENT_COLUMNS).order("event_date").limit(2000),
    db.from("event_attendance").select("event_id, guest_id, status").limit(10000),
  ]);
  const error = guests.error ?? access.error ?? events.error ?? attending.error;
  if (error) fail("Could not load the calendars", error);
  const guestNames = new Map((guests.data ?? []).map((g) => [g.id, g.name]));
  return {
    calendars: calendars.map((c) => ({ id: c.id, name: c.name, isPublic: c.is_public })),
    guests: (guests.data ?? []).map((g) => ({
      id: g.id, name: g.name, joinMode: joinMode(g.join_mode), canPropose: g.can_propose, active: g.active,
      calendarIds: (access.data ?? []).filter((a) => a.guest_id === g.id).map((a) => a.calendar_id),
    })),
    events: (events.data ?? []).map((e) => ({
      id: e.id, calendarId: e.calendar_id, date: e.event_date, title: e.title, time: e.time_text ?? "", venue: e.venue ?? "", meetingPoint: e.meeting_point ?? "", mapsUrl: e.maps_url ?? "", note: e.note ?? "",
      status: e.status, proposedBy: e.proposed_by ? guestNames.get(e.proposed_by) ?? "A guest" : null,
      attendance: (attending.data ?? []).filter((a) => a.event_id === e.id).map((a) => ({ guestId: a.guest_id, name: guestNames.get(a.guest_id) ?? "Guest", status: attendance(a.status) })),
    })),
  };
}

export type GuestFields = { id: string | null; name: string; joinMode: JoinMode; canPropose: boolean; active: boolean; calendarIds: string[] };

export async function saveGuest(fields: GuestFields) {
  const row = { name: fields.name, join_mode: fields.joinMode, can_propose: fields.canPropose, active: fields.active };
  let id = fields.id, code: string | null = null;
  if (id) {
    const { error } = await db.from("guest_accounts").update(row).eq("id", id);
    if (error) fail("Could not save the guest", error);
  } else {
    code = newInviteCode();
    const created = await db.from("guest_accounts").insert({ ...row, code_hash: hashInviteCode(code) }).select("id").single();
    if (created.error) fail("Could not save the guest", created.error);
    id = created.data?.id ?? null;
  }
  if (!id) return fail("Could not save the guest", null);
  const cleared = await db.from("guest_calendar_access").delete().eq("guest_id", id);
  if (cleared.error) fail("Could not save the guest's calendars", cleared.error);
  if (fields.calendarIds.length) {
    const { error } = await db.from("guest_calendar_access").insert(fields.calendarIds.map((calendar_id) => ({ guest_id: id, calendar_id })));
    if (error) fail("Could not save the guest's calendars", error);
  }
  return { code };
}

export async function resetGuestCode(id: string) {
  const code = newInviteCode();
  const { error } = await db.from("guest_accounts").update({ code_hash: hashInviteCode(code) }).eq("id", id);
  if (error) fail("Could not make a new code", error);
  return { code };
}

export async function deleteGuest(id: string) {
  const { error } = await db.from("guest_accounts").delete().eq("id", id);
  if (error) fail("Could not remove the guest", error);
}

export async function saveEvent(id: string | null, calendarId: string, fields: EventFields) {
  const row = { ...eventRow(fields), calendar_id: calendarId };
  const { error } = id ? await db.from("calendar_events").update(row).eq("id", id) : await db.from("calendar_events").insert(row);
  if (error) fail("Could not save the event", error);
}

export async function deleteEvent(id: string) {
  const { error } = await db.from("calendar_events").delete().eq("id", id);
  if (error) fail("Could not remove the event", error);
}

export async function decideRequest(eventId: string, guestId: string, approve: boolean) {
  const { error } = await db.from("event_attendance").update({ status: approve ? "joined" : "declined" }).eq("event_id", eventId).eq("guest_id", guestId);
  if (error) fail("Could not save your decision", error);
}

export async function decideProposal(eventId: string, approve: boolean, calendarId: string) {
  const updated = await db.from("calendar_events").update(approve ? { status: "published", calendar_id: calendarId } : { status: "declined" }).eq("id", eventId).eq("status", "proposed").select("proposed_by").maybeSingle();
  if (updated.error) fail("Could not save your decision", updated.error);
  const proposer = updated.data?.proposed_by;
  if (approve && proposer) {
    const { error } = await db.from("event_attendance").upsert({ event_id: eventId, guest_id: proposer, status: "joined" });
    if (error) fail("Could not add the guest to their event", error);
  }
}

export async function addCalendar(name: string) {
  const { error } = await db.from("calendars").insert({ name });
  if (error) fail("Could not add the calendar (is the name already used?)", error);
}
