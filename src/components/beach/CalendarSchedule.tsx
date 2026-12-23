import { Anchor, ArrowLeft, Clock, ExternalLink, MapPin, PartyPopper, Wine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { selectedCalendarEvent } from "@/lib/beach-calendar";

export function CalendarSchedule({ selectedDay, year, month, onBack }: { selectedDay: number; year: number; month: number; onBack: () => void }) {
  const event = selectedCalendarEvent(selectedDay, year, month);
  const dateLabel = new Date(year, month, selectedDay).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  if (!event) return <section className="calendar-day-detail" aria-labelledby="selected-day-title">
    <Button variant="ghost" className="mb-5 w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
    <h2 id="selected-day-title" className="text-2xl font-bold">{dateLabel}</h2>
    <p className="mt-4 text-muted-foreground">No events planned for this date yet.</p>
  </section>;
  const Icon = event.day === 26 ? Anchor : event.day === 28 ? Wine : PartyPopper;
  return <section className="calendar-day-detail" aria-labelledby="selected-day-title">
    <Button variant="ghost" className="mb-5 w-fit gap-2 px-0" onClick={onBack}><ArrowLeft />Calendar</Button>
    <header className="mb-6 border-b border-wood/30 pb-5">
      <p className="mb-3 font-mono text-sm">{event.weekday} · January {event.day}, 2028</p>
      <h2 id="selected-day-title" className="flex items-start gap-3 text-2xl font-bold"><Icon className="mt-1 size-6 shrink-0 text-primary" />{event.title}</h2>
    </header>
        <div id={`day-details-${event.day}`}>
          <dl className="grid gap-5 text-sm sm:grid-cols-2">
            <div><dt className="mb-1 flex items-center gap-2 font-bold"><Clock className="size-4" />Time</dt><dd className="text-muted-foreground">{event.time ?? "TBD"}</dd></div>
            <div><dt className="mb-1 flex items-center gap-2 font-bold"><MapPin className="size-4" />Location</dt><dd className="text-muted-foreground">{event.venue ?? "TBD"}</dd></div>
            <div className="sm:col-span-2"><dt className="mb-1 font-bold">Meeting point</dt><dd className="text-muted-foreground">{event.meetingPoint ?? "TBD"}</dd></div>
          </dl>
          {event.mapsUrl && <Button asChild variant="outline" className="mt-4"><a href={event.mapsUrl} target="_blank" rel="noreferrer"><MapPin />Open in Google Maps<ExternalLink /></a></Button>}
        </div>
  </section>;
}