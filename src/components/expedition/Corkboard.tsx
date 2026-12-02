import { motion } from "motion/react";
import { PARTY, WAYPOINTS, type WaypointId } from "@/lib/party";

const tilts = [-2, 1.5, -1];

function MiniCalendar() {
  const first = new Date(PARTY.year, PARTY.month, 1).getDay();
  const days = new Date(PARTY.year, PARTY.month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const monthName = new Date(PARTY.year, PARTY.month, 1).toLocaleString("en-US", { month: "long" });
  return (
    <div className="tactile rotate-[-1deg] bg-card p-3">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="font-bold uppercase tracking-wide">{monthName}</span>
        <span className="font-mono text-xs">{PARTY.year}</span>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center font-mono text-[10px]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="text-muted-foreground">{d}</span>
        ))}
        {cells.map((d, i) => (
          <span
            key={i}
            className={
              d === PARTY.day
                ? "rounded-full border-2 border-ink bg-primary font-bold text-primary-foreground"
                : "py-0.5"
            }
          >
            {d ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Corkboard({ selected, onToggle }: { selected: WaypointId[]; onToggle: (id: WaypointId) => void }) {
  return (
    <section aria-labelledby="itinerary-title" className="rounded-lg border-[10px] border-wood shadow-hard">
      <div className="cork-texture p-4 sm:p-5">
        <h2 id="itinerary-title" className="tactile mb-4 inline-block bg-card px-3 py-1 text-lg font-bold uppercase tracking-wide">
          Itinerary · Waypoints
        </h2>
        <div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
          <MiniCalendar />
          <div className="grid gap-3">
            {WAYPOINTS.map((w, i) => {
              const on = selected.includes(w.id);
              return (
                <motion.button
                  key={w.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onToggle(w.id)}
                  animate={{ rotate: on ? 0 : (tilts[i] ?? 0), scale: on ? 1.02 : 1, y: on ? -2 : 0 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  className={`tactile relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3 text-left ${on ? "bg-note-on" : "bg-note-off"}`}
                >
                  <span className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink bg-primary" aria-hidden />
                  <span className="font-mono text-2xl font-bold">{w.num}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{w.name}</span>
                    <span className="font-mono text-xs">{w.time}</span>
                  </span>
                  <span className={`shrink-0 border-2 border-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${on ? "bg-primary text-primary-foreground" : "bg-card"}`}>
                    {on ? "Going" : "Skip"}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
