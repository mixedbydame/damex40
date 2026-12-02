import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { PARTY, WAYPOINTS } from "@/lib/party";

type Id = "calendar" | "castle" | "treasure";

const SPOTS: { id: Id; label: string; left: number; top: number; w: number; h: number }[] = [
  { id: "castle", label: "Sandcastle — countdown", left: 81, top: 66, w: 18, h: 17 },
  { id: "treasure", label: "Treasure map — the route", left: 11, top: 77, w: 33, h: 15 },
];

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

function Schedule({ compact }: { compact?: boolean }) {
  return (
    <ol className={compact ? "space-y-[3%]" : "space-y-3"}>
      {WAYPOINTS.map((w) => (
        <li key={w.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <span className="font-mono font-bold">{w.time}</span>
          <span className="min-w-0">
            <span className="block truncate font-bold">{w.name}</span>
            {!compact && <span className="block text-sm">{w.venue} · {w.dress}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function BeachHotspots() {
  const [open, setOpen] = useState<Id | null>(null);
  const countdown = useCountdown();

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <LayoutGroup>
      {/* Calendar painted over the board under the JAN 29 sign */}
      {open !== "calendar" && (
        <motion.button
          layoutId="spot-calendar"
          type="button"
          aria-label="Calendar — see the schedule"
          onClick={() => setOpen("calendar")}
          style={{ left: "84.4%", top: "23%", width: "14%", height: "12.8%", borderRadius: 2 }}
          className="absolute overflow-hidden bg-note-off p-[0.6%] text-left text-ink shadow-md"
        >
          <motion.span layoutId="spot-calendar-title" className="block border-b border-ink/40 text-center font-mono text-[min(1.1vmin,11px)] font-bold uppercase">
            Sat · Jan 29
          </motion.span>
          <span className="mt-[4%] block text-[min(0.95vmin,10px)] leading-tight">
            <Schedule compact />
          </span>
        </motion.button>
      )}

      {SPOTS.map((s) =>
        open === s.id ? null : (
          <motion.button
            key={s.id}
            layoutId={`spot-${s.id}`}
            type="button"
            aria-label={s.label}
            onClick={() => setOpen(s.id)}
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.w}%`, height: `${s.h}%`, borderRadius: 12 }}
            className="absolute bg-transparent outline-hidden focus-visible:ring-4 focus-visible:ring-primary"
          />
        ),
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            className="absolute inset-0 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          />
        )}
        {open && (
          <div key={open} className="pointer-events-none absolute inset-0 grid place-items-center">
          <motion.div
            layoutId={`spot-${open}`}
            role="dialog"
            aria-label={open === "calendar" ? "Schedule" : open === "castle" ? "Countdown" : "Route"}
            style={{ borderRadius: 12 }}
            className="pointer-events-auto w-[min(88%,420px)] bg-note-off p-5 text-ink shadow-hard"
          >
            {open === "calendar" && (
              <>
                <motion.h2 layoutId="spot-calendar-title" className="mb-3 border-b-2 border-ink pb-1 text-center font-mono text-lg font-bold uppercase">
                  Sat · Jan 29
                </motion.h2>
                <Schedule />
              </>
            )}
            {open === "castle" && (
              <>
                <h2 className="font-mono text-xs uppercase">{PARTY.title}</h2>
                <p className="mt-1 text-2xl font-bold">{countdown}</p>
              </>
            )}
            {open === "treasure" && (
              <>
                <h2 className="mb-3 font-mono text-sm font-bold uppercase">The route</h2>
                <ol className="space-y-2">
                  {WAYPOINTS.map((w) => (
                    <li key={w.id}>
                      <a className="font-bold underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${w.lat},${w.lng}`}>
                        {w.num} · {w.venue} ↗
                      </a>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <button type="button" onClick={() => setOpen(null)} className="mt-4 font-mono text-xs font-bold uppercase underline">
              Close
            </button>
          </motion.div>
          </div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
