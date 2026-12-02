import { motion, AnimatePresence } from "motion/react";
import { WAYPOINTS, type WaypointId } from "@/lib/party";

function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = Math.min(a.y, b.y) - 18;
  return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
}

export function RouteMap({
  selected,
  focus,
  onFocus,
  onToggle,
}: {
  selected: WaypointId[];
  focus: WaypointId;
  onFocus: (id: WaypointId) => void;
  onToggle: (id: WaypointId) => void;
}) {
  const active = WAYPOINTS.filter((w) => selected.includes(w.id));
  const segments = active.slice(1).map((w, i) => ({ key: `${active[i]!.id}-${w.id}`, d: arc(active[i]!, w) }));
  const f = WAYPOINTS.find((w) => w.id === focus) ?? WAYPOINTS[0]!;
  const fOn = selected.includes(f.id);
  return (
    <section aria-labelledby="map-title" className="tactile overflow-hidden bg-card">
      <div className="flex items-center justify-between border-b-2 border-ink px-4 py-2">
        <h2 id="map-title" className="font-bold uppercase tracking-wide">Route Map</h2>
        <span className="font-mono text-xs">{active.length}/3 stops plotted</span>
      </div>
      <div className="relative bg-ocean">
        <svg viewBox="0 0 100 70" className="block h-auto w-full" role="img" aria-label="Map of the three waypoints">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="var(--land)" strokeOpacity="0.18" strokeWidth="0.2" />
            </pattern>
          </defs>
          <rect width="100" height="70" fill="url(#grid)" />
          <g fill="var(--land)" stroke="var(--ink)" strokeWidth="0.5">
            <path d="M4 40 C 8 30, 22 34, 30 44 S 36 66, 22 68 S 2 60, 4 40 Z" />
            <path d="M38 18 C 46 8, 66 10, 70 20 S 64 42, 52 40 S 32 30, 38 18 Z" />
            <path d="M66 54 C 72 46, 92 48, 96 58 S 86 69, 76 68 S 62 62, 66 54 Z" />
            <path d="M84 10 C 88 6, 96 8, 95 15 S 86 22, 84 10 Z" />
          </g>
          <g fontFamily="Space Mono" fontSize="2.2" fill="var(--note-off)" opacity="0.7">
            <text x="3" y="6">N 40°44′</text>
            <text x="80" y="68">W 73°58′</text>
          </g>
          <AnimatePresence>
            {segments.map((s) => (
              <motion.path
                key={s.key}
                d={s.d}
                fill="none"
                stroke="var(--note-on)"
                strokeWidth="0.7"
                strokeDasharray="1.6 1.2"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />
            ))}
          </AnimatePresence>
          {WAYPOINTS.map((w) => {
            const on = selected.includes(w.id);
            return (
              <g
                key={w.id}
                role="button"
                tabIndex={0}
                aria-label={`Pin ${w.num}: ${w.name}`}
                onClick={() => onFocus(w.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onFocus(w.id)}
                className="cursor-pointer outline-hidden"
              >
                {focus === w.id && <circle cx={w.x} cy={w.y} r="5.5" fill="none" stroke="var(--note-on)" strokeWidth="0.5" />}
                <motion.circle
                  cx={w.x}
                  cy={w.y}
                  r="3.6"
                  stroke="var(--ink)"
                  strokeWidth="0.6"
                  animate={{ fill: on ? "var(--primary)" : "var(--note-off)" }}
                />
                <text x={w.x} y={w.y + 1.1} textAnchor="middle" fontFamily="Space Mono" fontWeight="700" fontSize="2.8" fill="var(--ink)">
                  {w.num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={f.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="grid gap-3 border-t-2 border-ink bg-note-off p-4 sm:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase">Field Note · Waypoint {f.num} · {f.time}</p>
            <h3 className="text-xl font-bold">{f.name}</h3>
            <p className="text-sm">{f.venue} — {f.address}</p>
            <p className="mt-1 text-sm"><span className="font-bold">Dress code:</span> {f.dress}</p>
            <p className="mt-1 font-mono text-xs">GPS {f.lat.toFixed(4)}° N, {Math.abs(f.lng).toFixed(4)}° W</p>
          </div>
          <div className="flex flex-wrap items-start gap-2 sm:flex-col">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${f.lat},${f.lng}`}
              target="_blank"
              rel="noreferrer"
              className="tactile bg-card px-3 py-1.5 text-sm font-bold"
            >
              Open in Maps ↗
            </a>
            <button
              type="button"
              onClick={() => onToggle(f.id)}
              className={`tactile px-3 py-1.5 text-sm font-bold ${fOn ? "bg-primary text-primary-foreground" : "bg-note-on"}`}
            >
              {fOn ? "Remove stop" : "Add stop"}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
