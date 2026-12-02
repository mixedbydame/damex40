import { Anchor, ChevronDown, Clock, ExternalLink, MapPin, PartyPopper, Wine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CELEBRATION_DAYS } from "@/lib/party";

const dayIcons = [Anchor, Wine, PartyPopper];

export function CalendarSchedule({ selectedDay, onSelect }: { selectedDay: number; onSelect: (day: number) => void }) {
  return <ol className="divide-y divide-wood/30 border-y border-wood/30">
    {CELEBRATION_DAYS.map((event, index) => {
      const active = event.day === selectedDay;
      const Icon = dayIcons[index] ?? PartyPopper;
      return <li key={event.date}>
        <Button
          variant="ghost"
          className="h-auto w-full justify-start gap-3 rounded-none px-0 py-4 text-left whitespace-normal hover:bg-note-off/40 sm:gap-5"
          aria-expanded={active}
          aria-controls={`day-details-${event.day}`}
          onClick={() => onSelect(event.day)}
        >
          <span className="flex w-12 shrink-0 flex-col items-center font-mono"><span className="text-xs">JAN</span><span className="text-2xl font-bold">{event.day}</span></span>
          <span className="min-w-0 flex-1"><span className="block text-xs font-normal text-muted-foreground">{event.weekday}</span><span className="mt-1 block text-base font-bold sm:text-lg">{event.title}</span></span>
          <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <ChevronDown className={`size-4 shrink-0 transition-transform motion-reduce:transition-none ${active ? "rotate-180" : ""}`} aria-hidden="true" />
        </Button>
        <div id={`day-details-${event.day}`} hidden={!active} className="pb-6 pl-1 sm:pl-17">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="mb-1 flex items-center gap-2 font-bold"><Clock className="size-4" />Time</dt><dd className="text-muted-foreground">{event.time ?? "TBD"}</dd></div>
            <div><dt className="mb-1 flex items-center gap-2 font-bold"><MapPin className="size-4" />Location</dt><dd className="text-muted-foreground">{event.venue ?? "TBD"}</dd></div>
            <div className="sm:col-span-2"><dt className="mb-1 font-bold">Meeting point</dt><dd className="text-muted-foreground">{event.meetingPoint ?? "TBD"}</dd></div>
          </dl>
          {event.mapsUrl && <Button asChild variant="outline" className="mt-4"><a href={event.mapsUrl} target="_blank" rel="noreferrer"><MapPin />Open in Google Maps<ExternalLink /></a></Button>}
        </div>
      </li>;
    })}
  </ol>;
}