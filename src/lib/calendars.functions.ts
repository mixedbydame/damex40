import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const code = z.string().trim().min(1).max(40);
const id = z.string().uuid();
const text = (max: number) => z.string().trim().max(max);
const eventFields = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().trim().min(1).max(120),
  time: text(80), venue: text(160), meetingPoint: text(200), note: text(600),
  mapsUrl: text(500).refine((v) => v === "" || v.startsWith("https://"), "Map links must start with https://"),
});
const host = z.object({ passcode: z.string().min(1).max(200) });
const server = () => import("./shared-calendar.server");
const asHost = async (passcode: string) => {
  (await import("./host-access.server")).requireHost(passcode);
  return server();
};

export const getSharedCalendar = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: code.nullable() }).parse(d))
  .handler(async ({ data }) => (await server()).loadGuestCalendar(data.code));

export const respondToEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code, eventId: id, going: z.boolean() }).parse(d))
  .handler(async ({ data }) => (await server()).respondToEvent(data.code, data.eventId, data.going));

export const proposeEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code, event: eventFields }).parse(d))
  .handler(async ({ data }) => (await server()).proposeEvent(data.code, data.event));

export const getHostCalendars = createServerFn({ method: "POST" })
  .inputValidator((d) => host.parse(d))
  .handler(async ({ data }) => (await asHost(data.passcode)).hostCalendarData());

export const hostSaveGuest = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ guest: z.object({ id: id.nullable(), name: z.string().trim().min(1).max(120), joinMode: z.enum(["join", "request", "view"]), canPropose: z.boolean(), active: z.boolean(), calendarIds: z.array(id).max(50) }) }).parse(d))
  .handler(async ({ data }) => (await asHost(data.passcode)).saveGuest(data.guest));

export const hostResetGuestCode = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ guestId: id }).parse(d))
  .handler(async ({ data }) => (await asHost(data.passcode)).resetGuestCode(data.guestId));

export const hostDeleteGuest = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ guestId: id }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).deleteGuest(data.guestId); return { ok: true }; });

export const hostSaveEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ id: id.nullable(), calendarId: id, event: eventFields }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).saveEvent(data.id, data.calendarId, data.event); return { ok: true }; });

export const hostDeleteEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ eventId: id }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).deleteEvent(data.eventId); return { ok: true }; });

export const hostDecideRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ eventId: id, guestId: id, approve: z.boolean() }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).decideRequest(data.eventId, data.guestId, data.approve); return { ok: true }; });

export const hostDecideProposal = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ eventId: id, approve: z.boolean(), calendarId: id }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).decideProposal(data.eventId, data.approve, data.calendarId); return { ok: true }; });

export const hostAddCalendar = createServerFn({ method: "POST" })
  .inputValidator((d) => host.extend({ name: z.string().trim().min(1).max(60) }).parse(d))
  .handler(async ({ data }) => { await (await asHost(data.passcode)).addCalendar(data.name); return { ok: true }; });
