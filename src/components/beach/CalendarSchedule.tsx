import { useState } from "react";
import { ArrowLeft, CalendarDays, CalendarPlus, Check, ChevronRight, Clock, ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { eventIcs, googleCalendarUrl, outlookCalendarUrl, type GuestProfile, type SharedEvent } from "@/lib/shared-calendar";

function downloadIcs(event: SharedEvent) {
  const url = URL.createObjectURL(new Blob([eventIcs(event)], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.title.replace(/[^\w]+/g, "-").toLowerCase() || "event"}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function JoinControls({ event, guest, busy, onRespond, onNeedCode }: { event: SharedEvent; guest: GuestProfile | null; busy: boolean; onRespond: (event: SharedEvent, going: boolean) => void; onNeedCode: () => void }) {
  if (event.awaitingHost) return <p className="text-sm font-medium" role="status">Your invitation is waiting for Dame's answer.</p>;
  if (!event.id) return null;
  if (!guest) return <Button variant="outline" onClick={onNeedCode}>Enter invitation code to join</Button>;
  if (event.myStatus === "joined") return <div className="flex flex-wrap items-center gap-3"><p className="flex items-center gap-2 font-bold" role="status"><Check className="size-4" />You're in</p><Button variant="outline" size="sm" disabled={busy} onClick={() => onRespond(event, false)}>Can't make it</Button></div>;
  if (event.myStatus === "requested") return <div className="flex flex-wrap items-center gap-3"><p className="font-medium" role="status">Request sent — waiting for Dame</p><Button variant="outline" size="sm" disabled={busy} onClick={() => onRespond(event, false)}>Withdraw</Button></div>;
  if (event.myStatus === "declined") return <p className="text-sm font-medium" role="status">Dame couldn't fit this request.</p>;
  if (guest.joinMode === "view") return <p className="text-sm text-muted-foreground">Your invitation lets you see this event.</p>;
  return <Button disabled={busy} onClick={() => onRespond(event, true)}>{guest.joinMode === "join" ? "Join" : "Request to join"}</Button>;
}

export function CalendarSchedule({ events, dateLabel, guest, busy, error, onBack, onRespond, onNeedCode }: { events: SharedEvent[]; dateLabel: string; guest: GuestProfile | null; busy: boolean; error: string | null; onBack: () => void; onRespond: (event: SharedEvent, going: boolean) => void; onNeedCode: () => void }) {
  const [index, setIndex] = useState(0);
  const event = events[index % Math.max(events.length, 1)];
  if (!event) return <section className="calendar-day-detail" aria-labelledby="selected-day-title">
    <Button variant="ghost" className="mb-5 w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
    <h2 id="selected-day-title" className="text-2xl font-bold">{dateLabel}</h2>
    <p className="mt-4 text-muted-foreground">No events planned for this date yet.</p>
  </section>;
  return <section className="calendar-day-detail" aria-labelledby="selected-day-title">
    <div className="mb-3 flex items-center justify-between gap-2">
      <Button variant="ghost" className="w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
      {events.length > 1 && <Button variant="ghost" size="sm" onClick={() => setIndex((index + 1) % events.length)}>{(index % events.length) + 1} of {events.length} · Next<ChevronRight /></Button>}
    </div>
    <header className="mb-4 border-b border-wood/30 pb-4">
      <p className="mb-2 font-mono text-sm">{dateLabel} · {event.calendar}</p>
      <h2 id="selected-day-title" className="flex items-start gap-3 text-2xl font-bold"><CalendarDays className="mt-1 size-6 shrink-0 text-primary" />{event.title}</h2>
    </header>
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      <div><dt className="mb-1 flex items-center gap-2 font-bold"><Clock className="size-4" />Time</dt><dd className="text-muted-foreground">{event.time ?? "TBD"}</dd></div>
      <div><dt className="mb-1 flex items-center gap-2 font-bold"><MapPin className="size-4" />Location</dt><dd className="text-muted-foreground">{event.venue ?? "TBD"}</dd></div>
      <div className="col-span-2"><dt className="mb-1 font-bold">Meeting point</dt><dd className="text-muted-foreground">{event.meetingPoint ?? "TBD"}</dd></div>
      {event.note && <div className="col-span-2"><dd className="line-clamp-2 text-muted-foreground">{event.note}</dd></div>}
    </dl>
    {event.mapsUrl && <Button asChild variant="outline" size="sm" className="mt-3"><a href={event.mapsUrl} target="_blank" rel="noreferrer"><MapPin />Open in Google Maps<ExternalLink /></a></Button>}
    <div className="mt-4 grid gap-3 border-t border-wood/30 pt-4">
      <JoinControls event={event} guest={guest} busy={busy} onRespond={onRespond} onNeedCode={onNeedCode} />
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      {!event.awaitingHost && <div role="group" aria-label="Add to my calendar" className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 text-sm font-bold"><CalendarPlus className="size-4" />Add to</span>
        <Button asChild variant="outline" size="sm"><a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">Google</a></Button>
        <Button asChild variant="outline" size="sm"><a href={outlookCalendarUrl(event)} target="_blank" rel="noreferrer">Outlook</a></Button>
        <Button variant="outline" size="sm" onClick={() => downloadIcs(event)}>Apple / other</Button>
      </div>}
    </div>
  </section>;
}
