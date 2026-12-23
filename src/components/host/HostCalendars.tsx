import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, KeyRound, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getHostCalendars, hostAddCalendar, hostDecideProposal, hostDecideRequest, hostDeleteEvent, hostDeleteGuest, hostResetGuestCode, hostSaveEvent, hostSaveGuest } from "@/lib/calendars.functions";
import { JOIN_MODE_LABELS, type JoinMode } from "@/lib/shared-calendar";

type Data = Awaited<ReturnType<typeof getHostCalendars>>;
type GuestDraft = { id: string | null; name: string; joinMode: JoinMode; canPropose: boolean; active: boolean; calendarIds: string[] };
type EventDraft = { id: string | null; calendarId: string; date: string; title: string; time: string; venue: string; meetingPoint: string; mapsUrl: string; note: string };
const MODES: JoinMode[] = ["join", "request", "view"];

export function HostCalendars({ passcode }: { passcode: string }) {
  const queryClient = useQueryClient();
  const load = useServerFn(getHostCalendars);
  const fns = {
    saveGuest: useServerFn(hostSaveGuest), resetCode: useServerFn(hostResetGuestCode), deleteGuest: useServerFn(hostDeleteGuest),
    saveEvent: useServerFn(hostSaveEvent), deleteEvent: useServerFn(hostDeleteEvent),
    decideRequest: useServerFn(hostDecideRequest), decideProposal: useServerFn(hostDecideProposal), addCalendar: useServerFn(hostAddCalendar),
  };
  const query = useQuery({ queryKey: ["host-calendars"], queryFn: () => load({ data: { passcode } }) });
  const [issued, setIssued] = useState<{ name: string; code: string } | null>(null);
  const [guestDraft, setGuestDraft] = useState<GuestDraft | null>(null);
  const [eventDraft, setEventDraft] = useState<EventDraft | null>(null);
  const [calendarName, setCalendarName] = useState("");
  const [proposalCalendar, setProposalCalendar] = useState<Record<string, string>>({});
  const act = useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["host-calendars"] }),
  });

  if (query.isPending) return <p className="mt-6">Loading calendars…</p>;
  if (query.isError) return <p role="alert" className="mt-6 text-destructive">Could not load the calendars. Please try again.</p>;
  const data: Data = query.data;
  const calendarLabel = (id: string) => data.calendars.find((c) => c.id === id)?.name ?? "—";
  const firstCalendar = data.calendars[0]?.id ?? "";
  const requests = data.events.flatMap((event) => event.attendance.filter((a) => a.status === "requested").map((a) => ({ event, ...a })));
  const proposals = data.events.filter((event) => event.status === "proposed");
  const published = data.events.filter((event) => event.status === "published");

  const saveGuest = (draft: GuestDraft) => act.mutate(async () => {
    const result = await fns.saveGuest({ data: { passcode, guest: { ...draft, name: draft.name.trim() } } });
    if (result.code) setIssued({ name: draft.name.trim(), code: result.code });
    setGuestDraft(null);
  });
  const saveEvent = (draft: EventDraft) => act.mutate(async () => {
    const { id, calendarId, ...event } = draft;
    await fns.saveEvent({ data: { passcode, id, calendarId, event } });
    setEventDraft(null);
  });

  return <div className="mt-6 grid gap-8">
    {act.isError && <p role="alert" className="text-sm font-medium text-destructive">{act.error instanceof Error ? act.error.message : "That didn't save. Please try again."}</p>}
    {issued && <div role="status" className="tactile grid gap-2 bg-note-on p-4">
      <p className="font-bold">Invitation code for {issued.name}</p>
      <p className="font-mono text-2xl font-bold tracking-widest">{issued.code}</p>
      <p className="text-sm">Copy it now and send it to them. It is not shown again; you can always make a new one.</p>
      <div className="flex gap-2"><Button size="sm" onClick={() => void navigator.clipboard.writeText(issued.code)}><Copy />Copy code</Button><Button size="sm" variant="outline" onClick={() => setIssued(null)}>Done</Button></div>
    </div>}

    <section aria-labelledby="host-waiting">
      <h2 id="host-waiting" className="mb-3 text-lg font-bold">Waiting for you</h2>
      {requests.length + proposals.length === 0 && <p className="text-sm text-muted-foreground">Nothing is waiting for your answer.</p>}
      <ul className="grid gap-2">
        {requests.map((r) => <li key={`${r.event.id}-${r.guestId}`} className="tactile flex flex-wrap items-center gap-3 bg-card p-3">
          <p className="min-w-0 grow"><b>{r.name}</b> asks to join <b>{r.event.title}</b> <span className="font-mono text-xs">{r.event.date}</span></p>
          <Button size="sm" disabled={act.isPending} onClick={() => act.mutate(() => fns.decideRequest({ data: { passcode, eventId: r.event.id, guestId: r.guestId, approve: true } }))}><Check />Approve</Button>
          <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => act.mutate(() => fns.decideRequest({ data: { passcode, eventId: r.event.id, guestId: r.guestId, approve: false } }))}><X />Decline</Button>
        </li>)}
        {proposals.map((p) => <li key={p.id} className="tactile grid gap-2 bg-card p-3">
          <p><b>{p.proposedBy ?? "A guest"}</b> invites you: <b>{p.title}</b> <span className="font-mono text-xs">{p.date}</span></p>
          <p className="text-sm text-muted-foreground">{[p.time, p.venue, p.note].filter(Boolean).join(" · ") || "No extra details."}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor={`proposal-calendar-${p.id}`} className="text-sm">Put it on</Label>
            <Select value={proposalCalendar[p.id] ?? p.calendarId} onValueChange={(v) => setProposalCalendar({ ...proposalCalendar, [p.id]: v })}>
              <SelectTrigger id={`proposal-calendar-${p.id}`} className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>{data.calendars.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
            <Button size="sm" disabled={act.isPending} onClick={() => act.mutate(() => fns.decideProposal({ data: { passcode, eventId: p.id, approve: true, calendarId: proposalCalendar[p.id] ?? p.calendarId } }))}><Check />Accept</Button>
            <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => act.mutate(() => fns.decideProposal({ data: { passcode, eventId: p.id, approve: false, calendarId: p.calendarId } }))}><X />Decline</Button>
          </div>
        </li>)}
      </ul>
    </section>

    <section aria-labelledby="host-guests">
      <div className="mb-3 flex items-center gap-3"><h2 id="host-guests" className="text-lg font-bold">Guests</h2>
        <Button size="sm" className="ml-auto" onClick={() => setGuestDraft({ id: null, name: "", joinMode: "request", canPropose: true, active: true, calendarIds: [] })}><Plus />Add guest</Button></div>
      {guestDraft && <form className="tactile mb-3 grid gap-3 bg-card p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); saveGuest(guestDraft); }}>
        <div className="grid gap-1"><Label htmlFor="guest-name">Guest name</Label><Input id="guest-name" required maxLength={120} value={guestDraft.name} onChange={(e) => setGuestDraft({ ...guestDraft, name: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="guest-mode">Joining events</Label>
          <Select value={guestDraft.joinMode} onValueChange={(v) => setGuestDraft({ ...guestDraft, joinMode: MODES.find((m) => m === v) ?? "request" })}>
            <SelectTrigger id="guest-mode"><SelectValue /></SelectTrigger>
            <SelectContent>{MODES.map((m) => <SelectItem key={m} value={m}>{JOIN_MODE_LABELS[m]}</SelectItem>)}</SelectContent>
          </Select></div>
        <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-1 text-sm font-medium">Calendars they can see</legend>
          {data.calendars.map((c) => c.isPublic
            ? <p key={c.id} className="text-sm text-muted-foreground">{c.name} — everyone sees this one</p>
            : <label key={c.id} className="flex items-center gap-2 text-sm"><Checkbox checked={guestDraft.calendarIds.includes(c.id)} onCheckedChange={(on) => setGuestDraft({ ...guestDraft, calendarIds: on === true ? [...guestDraft.calendarIds, c.id] : guestDraft.calendarIds.filter((x) => x !== c.id) })} />{c.name}</label>)}
        </fieldset>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={guestDraft.canPropose} onCheckedChange={(on) => setGuestDraft({ ...guestDraft, canPropose: on === true })} />Can invite me to events</label>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={guestDraft.active} onCheckedChange={(on) => setGuestDraft({ ...guestDraft, active: on === true })} />Access switched on</label>
        <div className="flex gap-2 sm:col-span-2"><Button type="submit" disabled={act.isPending || !guestDraft.name.trim()}>{guestDraft.id ? "Save guest" : "Create guest and code"}</Button><Button type="button" variant="outline" onClick={() => setGuestDraft(null)}>Cancel</Button></div>
      </form>}
      {data.guests.length === 0 && !guestDraft && <p className="text-sm text-muted-foreground">No guests yet. Add one to get their invitation code.</p>}
      <ul className="grid gap-2">
        {data.guests.map((g) => <li key={g.id} className="tactile flex flex-wrap items-center gap-2 bg-card p-3">
          <div className="min-w-0 grow">
            <p className="font-bold">{g.name}{!g.active && <span className="ml-2 font-mono text-xs font-normal text-destructive">switched off</span>}</p>
            <p className="text-sm text-muted-foreground">{g.calendarIds.map(calendarLabel).join(", ") || "No private calendars"} · {JOIN_MODE_LABELS[g.joinMode]}{g.canPropose ? " · Can invite you" : ""}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setGuestDraft({ ...g })}><Pencil />Edit</Button>
          <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => { if (confirm(`Make a new code for ${g.name}? Their old code stops working.`)) act.mutate(async () => { const r = await fns.resetCode({ data: { passcode, guestId: g.id } }); setIssued({ name: g.name, code: r.code }); }); }}><KeyRound />New code</Button>
          <Button size="icon" variant="ghost" aria-label={`Remove ${g.name}`} disabled={act.isPending} onClick={() => { if (confirm(`Remove ${g.name} and everything they joined?`)) act.mutate(() => fns.deleteGuest({ data: { passcode, guestId: g.id } })); }}><Trash2 /></Button>
        </li>)}
      </ul>
    </section>

    <section aria-labelledby="host-events">
      <div className="mb-3 flex items-center gap-3"><h2 id="host-events" className="text-lg font-bold">Events</h2>
        <Button size="sm" className="ml-auto" onClick={() => setEventDraft({ id: null, calendarId: firstCalendar, date: "", title: "", time: "", venue: "", meetingPoint: "", mapsUrl: "", note: "" })}><Plus />Add event</Button></div>
      {eventDraft && <form className="tactile mb-3 grid gap-3 bg-card p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); saveEvent(eventDraft); }}>
        <div className="grid gap-1"><Label htmlFor="event-title">Event name</Label><Input id="event-title" required maxLength={120} value={eventDraft.title} onChange={(e) => setEventDraft({ ...eventDraft, title: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-calendar">Calendar</Label>
          <Select value={eventDraft.calendarId} onValueChange={(v) => setEventDraft({ ...eventDraft, calendarId: v })}>
            <SelectTrigger id="event-calendar"><SelectValue /></SelectTrigger>
            <SelectContent>{data.calendars.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select></div>
        <div className="grid gap-1"><Label htmlFor="event-date">Date</Label><Input id="event-date" type="date" required value={eventDraft.date} onChange={(e) => setEventDraft({ ...eventDraft, date: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-time">Time</Label><Input id="event-time" maxLength={80} placeholder="Leave empty for TBD" value={eventDraft.time} onChange={(e) => setEventDraft({ ...eventDraft, time: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-venue">Location</Label><Input id="event-venue" maxLength={160} value={eventDraft.venue} onChange={(e) => setEventDraft({ ...eventDraft, venue: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-meeting">Meeting point</Label><Input id="event-meeting" maxLength={200} value={eventDraft.meetingPoint} onChange={(e) => setEventDraft({ ...eventDraft, meetingPoint: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-maps">Google Maps link</Label><Input id="event-maps" type="url" pattern="https://.*" maxLength={500} placeholder="https://maps.app.goo.gl/…" value={eventDraft.mapsUrl} onChange={(e) => setEventDraft({ ...eventDraft, mapsUrl: e.target.value })} /></div>
        <div className="grid gap-1"><Label htmlFor="event-note">Note</Label><Input id="event-note" maxLength={600} value={eventDraft.note} onChange={(e) => setEventDraft({ ...eventDraft, note: e.target.value })} /></div>
        <div className="flex gap-2 sm:col-span-2"><Button type="submit" disabled={act.isPending || !eventDraft.title.trim() || !eventDraft.date || !eventDraft.calendarId}>Save event</Button><Button type="button" variant="outline" onClick={() => setEventDraft(null)}>Cancel</Button></div>
      </form>}
      <ul className="grid gap-2">
        {published.map((e) => {
          const going = e.attendance.filter((a) => a.status === "joined");
          return <li key={e.id} className="tactile flex flex-wrap items-center gap-2 bg-card p-3">
            <div className="min-w-0 grow">
              <p className="font-bold">{e.title} <span className="font-mono text-xs font-normal">{e.date} · {calendarLabel(e.calendarId)}</span></p>
              <p className="text-sm text-muted-foreground">{going.length ? `Joined: ${going.map((a) => a.name).join(", ")}` : "No one has joined yet"}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEventDraft({ id: e.id, calendarId: e.calendarId, date: e.date, title: e.title, time: e.time, venue: e.venue, meetingPoint: e.meetingPoint, mapsUrl: e.mapsUrl, note: e.note })}><Pencil />Edit</Button>
            <Button size="icon" variant="ghost" aria-label={`Remove ${e.title}`} disabled={act.isPending} onClick={() => { if (confirm(`Remove ${e.title}?`)) act.mutate(() => fns.deleteEvent({ data: { passcode, eventId: e.id } })); }}><Trash2 /></Button>
          </li>;
        })}
      </ul>
    </section>

    <section aria-labelledby="host-calendar-list">
      <h2 id="host-calendar-list" className="mb-3 text-lg font-bold">Calendars</h2>
      <p className="mb-3 text-sm">{data.calendars.map((c) => c.isPublic ? `${c.name} (everyone)` : c.name).join(" · ")}</p>
      <form className="flex max-w-sm items-end gap-2" onSubmit={(e) => { e.preventDefault(); act.mutate(async () => { await fns.addCalendar({ data: { passcode, name: calendarName } }); setCalendarName(""); }); }}>
        <div className="grid grow gap-1"><Label htmlFor="calendar-name">New private calendar</Label><Input id="calendar-name" maxLength={60} placeholder="e.g. Work" value={calendarName} onChange={(e) => setCalendarName(e.target.value)} /></div>
        <Button type="submit" variant="outline" disabled={act.isPending || !calendarName.trim()}>Add</Button>
      </form>
    </section>
  </div>;
}
