import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { X, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IslandMap } from "./IslandMap";
import { CalendarSchedule } from "./CalendarSchedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { GuestCodeForm, ProposeForm, type ProposalInput } from "./GuestAccess";
import { currentCalendarMonth, invitationMonth, shiftCalendarMonth } from "@/lib/beach-calendar";
import { getSharedCalendar, proposeEvent, respondToEvent } from "@/lib/calendars.functions";
import { STATIC_EVENTS, eventsOnDate, isoDate, normalizeInviteCode, type SharedEvent } from "@/lib/shared-calendar";
import { PARTY, WAYPOINTS } from "@/lib/party";

type Id = "calendar" | "castle" | "treasure";

const SPOTS: { id: Id; label: string }[] = [
  { id: "castle", label: "Sandcastle — countdown" },
  { id: "treasure", label: "Treasure map — the route" },
];
const MotionButton = motion.create(Button);
const CODE_KEY = "join-dame-invitation-code";

function CalendarMonth({ events, value, small = false, illustrated = false, selectedDay, onSelect }: { events: SharedEvent[]; value: { year: number; month: number }; small?: boolean; illustrated?: boolean; selectedDay?: number; onSelect?: (day: number) => void }) {
  const month = invitationMonth(value.year, value.month);
  const monthName = new Date(value.year, value.month, 1).toLocaleDateString("en-US", { month: "long" });
  const label = `${monthName} ${value.year}`;
  if (illustrated) return <svg className="room-calendar-print" viewBox="0 0 120 160" preserveAspectRatio="none" aria-hidden="true">
    <defs><filter id="calendar-letterpress"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" seed="29" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale=".35" xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter="url(#calendar-letterpress)">
    <text x="60" y="19" textAnchor="middle" className="room-calendar-title">{label.toUpperCase()}</text>
    <path d="M6 27H114" className="room-calendar-rule" />
    {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => <text key={i} x={13 + i * 15.6} y="40" textAnchor="middle" className="room-calendar-weekday">{day}</text>)}
    {Array.from({ length: month.days }, (_, i) => {
      const index = month.firstWeekday + i;
      const x = 13 + index % 7 * 15.6, y = 57 + Math.floor(index / 7) * 17;
      return <g key={i}>{eventsOnDate(events, value.year, value.month, i + 1).length > 0 && <ellipse cx={x} cy={y - 2.5} rx="6.8" ry="6.8" className="room-calendar-circle" />}<text x={x} y={y} textAnchor="middle" className="room-calendar-day">{i + 1}</text></g>;
    })}
    </g>
  </svg>;
  return <div className={small ? "calendar-small" : "calendar-month"}>
    <p className="calendar-heading">{label.toUpperCase()}</p>
    <div className="calendar-grid">
      {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`weekday-${index}`} className="calendar-weekday">{day}</span>)}
      {Array.from({length: month.firstWeekday}, (_, i) => <span key={`empty-${i}`} />)}
      {Array.from({length: month.days}, (_, i) => {
        const day = i + 1;
        const event = eventsOnDate(events, value.year, value.month, day)[0];
        if (!small && onSelect) return <Button key={day} variant="ghost" className={`aspect-square h-auto w-full rounded-full p-0 text-inherit ${event ? "calendar-event" : ""} ${day === selectedDay ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""}`} aria-label={`${monthName} ${day}, ${value.year}${event ? ` — ${event.title}` : ""}`} aria-pressed={day === selectedDay} onClick={() => onSelect(day)}>{day}</Button>;
        return <span key={day} className={event ? "calendar-event" : ""}>{day}</span>;
      })}
    </div>
  </div>;
}

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return "Counting down…";
  const diff = new Date(PARTY.year, PARTY.month, PARTY.day, 19, 0).getTime() - now;
  if (diff <= 0) return "It's party day!";
  return `${Math.floor(diff / 86_400_000)} days, ${Math.floor((diff % 86_400_000) / 3_600_000)} hours to go`;
}

export function BeachHotspots({ scene = "beach" }: { scene?: "beach" | "room" }) {
  const [open, setOpen] = useState<Id | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [visitorMonth, setVisitorMonth] = useState<{ year: number; month: number } | null>(null);
  const [displayedMonth, setDisplayedMonth] = useState<{ year: number; month: number } | null>(null);
  const [view, setView] = useState<"month" | "code" | "propose">("month");
  const [code, setCode] = useState<string | null>(null);
  const [proposalSent, setProposalSent] = useState(false);
  useEffect(() => {
    const current = currentCalendarMonth(new Date());
    setVisitorMonth(current);
    setDisplayedMonth(current);
    setCode(localStorage.getItem(CODE_KEY));
  }, []);
  const queryClient = useQueryClient();
  const loadCalendar = useServerFn(getSharedCalendar);
  const respondFn = useServerFn(respondToEvent);
  const proposeFn = useServerFn(proposeEvent);
  const shared = useQuery({ queryKey: ["shared-calendar", code], queryFn: () => loadCalendar({ data: { code } }), retry: false, staleTime: 30_000 });
  // Without a reachable server (the static copy) the built-in events still show.
  const events = shared.data?.events ?? STATIC_EVENTS;
  const guest = shared.data?.guest ?? null;
  const signOut = () => { localStorage.removeItem(CODE_KEY); setCode(null); };
  useEffect(() => { if (shared.data?.codeRejected) signOut(); }, [shared.data?.codeRejected]);
  const redeem = useMutation({
    mutationFn: (input: string) => loadCalendar({ data: { code: normalizeInviteCode(input) } }),
    onSuccess: (result, input) => {
      if (!result.guest) return;
      const saved = normalizeInviteCode(input);
      localStorage.setItem(CODE_KEY, saved);
      queryClient.setQueryData(["shared-calendar", saved], result);
      setCode(saved);
      setView("month");
    },
  });
  const respond = useMutation({
    mutationFn: ({ event, going }: { event: SharedEvent; going: boolean }) => respondFn({ data: { code: code ?? "", eventId: event.id ?? "", going } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shared-calendar"] }),
  });
  const propose = useMutation({
    mutationFn: (input: ProposalInput) => proposeFn({ data: { code: code ?? "", event: { ...input, meetingPoint: "", mapsUrl: "" } } }),
    onSuccess: (result) => { if (result.ok) { setProposalSent(true); void queryClient.invalidateQueries({ queryKey: ["shared-calendar"] }); } },
  });
  const failure = (m: { isError: boolean; data?: { ok: boolean; message?: string } | undefined }) => m.isError ? "Something went wrong. Please try again." : m.data && !m.data.ok ? m.data.message ?? null : null;
  const countdown = useCountdown();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const show = (id: Id, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    if (id === "calendar") {
      const current = currentCalendarMonth(new Date());
      setVisitorMonth(current);
      setDisplayedMonth(current);
      setSelectedDay(null);
      setView("month");
      void shared.refetch();
    }
    setOpen(id);
  };

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus(), 100);
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key !== "Tab") return;
      const items = dialogRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input");
      const first = items?.[0], last = items?.[items.length - 1];
      if (e.shiftKey && document.activeElement === first && last) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last && first) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => { clearTimeout(focusTimer); window.removeEventListener("keydown", k); };
  }, [open, selectedDay, view]);

  return (
    <MotionConfig reducedMotion="user"><LayoutGroup>
      {/* Calendar painted over the board under the JAN 29 sign */}
      {open !== "calendar" && (
        <MotionButton
          variant="ghost"
          layoutId="spot-calendar"
          type="button"
          aria-label="Calendar — see the schedule"
          onClick={(e) => show("calendar", e.currentTarget)}
          className="beach-calendar absolute block overflow-hidden rounded-none p-0 text-left text-ink"
        >
          {visitorMonth && <CalendarMonth events={events} value={visitorMonth} small illustrated={scene === "room"} />}
        </MotionButton>
      )}

      {(scene === "room" ? [] : SPOTS).map((s) =>
        open === s.id ? null : (
          <MotionButton
            variant="ghost"
            key={s.id}
            layoutId={`spot-${s.id}`}
            type="button"
            aria-label={s.label}
            onClick={(e) => show(s.id, e.currentTarget)}
            className={`beach-${s.id} absolute block rounded-none bg-transparent p-0 outline-hidden hover:bg-transparent focus-visible:ring-4 focus-visible:ring-primary`}
          >{s.id === "treasure" && <IslandMap compact />}</MotionButton>
        ),
      )}

      {typeof document !== "undefined" && createPortal(<AnimatePresence onExitComplete={() => triggerRef.current?.focus()}>
        {open && <motion.div key="backdrop" className={`fixed inset-0 z-30 ${open === "calendar" ? "calendar-backdrop" : "bg-ink/60"}`} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onClick={() => setOpen(null)} />}
        {open && (
          <motion.div
            key={open}
            ref={dialogRef}
            layoutId={`spot-${open}`}
            role="dialog"
            aria-modal="true"
            aria-label={open === "calendar" ? "Schedule" : open === "castle" ? "Countdown" : "Route"}
            transition={{layout: {type: "spring", stiffness: 170, damping: 27}}}
            className={open === "castle" ? "beach-countdown-dialog fixed left-1/2 top-1/2 z-40 w-[min(88vw,420px)] -translate-x-1/2 -translate-y-1/2 bg-note-off p-6 text-ink" : `beach-portal fixed inset-0 z-40 h-dvh w-full overflow-hidden text-ink ${open === "calendar" ? "calendar-glass" : "bg-card"}`}
          >
            <Button type="button" variant="ghost" size="icon" aria-label="Close" title="Close" className="portal-close" onClick={() => setOpen(null)}><X /></Button>
            {open === "calendar" && displayedMonth && (
              <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: .2}} className="portal-calendar-content">
                {view === "code" ? <GuestCodeForm busy={redeem.isPending} error={redeem.isError ? "Could not check the code. Please try again." : redeem.data && !redeem.data.guest ? "That code didn't match. Check it with Dame." : null} onSubmit={(input) => redeem.mutate(input)} onBack={() => setView("month")} />
                : view === "propose" && guest ? <ProposeForm defaultDate={isoDate(displayedMonth.year, displayedMonth.month, selectedDay ?? 1)} busy={propose.isPending} error={failure(propose)} sent={proposalSent} onSubmit={(input) => propose.mutate(input)} onBack={() => setView("month")} />
                : selectedDay === null ? <>
                  <header><p className="font-mono text-sm uppercase">Life, shared · Join Dame</p><h2 className="mt-2 text-3xl font-bold" aria-live="polite">{new Date(displayedMonth.year, displayedMonth.month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h2><p className="mt-2 text-sm text-muted-foreground">Family and friends, join me for the moments you can. Browse ahead and choose a date to see what's planned.</p></header>
                  <nav aria-label="Calendar months" className="flex shrink-0 items-center justify-between gap-2">
                    <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setDisplayedMonth(shiftCalendarMonth(displayedMonth, -1))}><ChevronLeft /></Button>
                    <Button variant="ghost" onClick={() => setDisplayedMonth(currentCalendarMonth(new Date()))}>Current month</Button>
                    <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setDisplayedMonth(shiftCalendarMonth(displayedMonth, 1))}><ChevronRight /></Button>
                  </nav>
                  <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 text-sm" aria-label="Guest access">
                    {guest ? <>
                      <span className="font-bold">Hi, {guest.name}{guest.calendars.length > 0 && <span className="font-normal text-muted-foreground"> · {guest.calendars.join(", ")}</span>}</span>
                      {guest.canPropose && <Button variant="outline" size="sm" onClick={() => { setProposalSent(false); propose.reset(); setView("propose"); }}>Invite Dame</Button>}
                      <Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button>
                    </> : <Button variant="outline" size="sm" onClick={() => { redeem.reset(); setView("code"); }}>I have an invitation code</Button>}
                  </div>
                  <CalendarMonth events={events} value={displayedMonth} onSelect={(day) => { respond.reset(); setSelectedDay(day); }} />
                </> : <CalendarSchedule key={selectedDay} events={eventsOnDate(events, displayedMonth.year, displayedMonth.month, selectedDay)} dateLabel={new Date(displayedMonth.year, displayedMonth.month, selectedDay).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} guest={guest} busy={respond.isPending} error={failure(respond)} onBack={() => setSelectedDay(null)} onRespond={(event, going) => respond.mutate({ event, going })} onNeedCode={() => { redeem.reset(); setView("code"); }} />}
              </motion.div>
            )}
            {open === "castle" && (
              <>
                <h2 className="font-mono text-xs uppercase">{PARTY.title}</h2>
                <p className="mt-1 text-2xl font-bold">{countdown}</p>
              </>
            )}
            {open === "treasure" && (
              <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: .2}} className="portal-map-content">
                <header><p className="font-mono text-sm uppercase">Caribbean Sea · Greater Antilles</p><h2 className="mt-2 text-3xl font-bold">Hispaniola</h2></header>
                <div className="portal-island"><IslandMap /></div>
                <ol className="grid gap-3 sm:grid-cols-3">
                  {WAYPOINTS.map((w) => (
                      <li key={w.id} className="border-t border-ink/30 pt-3">
                        <p className="mb-1 font-mono text-xs">{w.time}</p><a className="inline-flex items-center gap-2 font-bold underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${w.lat},${w.lng}`}>
                          {w.num} · {w.venue} <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </LayoutGroup></MotionConfig>
  );
}
