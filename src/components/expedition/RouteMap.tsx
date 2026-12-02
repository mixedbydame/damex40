import { motion, AnimatePresence } from "motion/react";
import { WAYPOINTS, type WaypointId } from "@/lib/party";
import { GoogleRouteMap } from "./GoogleRouteMap";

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
  const f = WAYPOINTS.find((w) => w.id === focus) ?? WAYPOINTS[0]!;
  const fOn = selected.includes(f.id);
  return (
    <section aria-labelledby="map-title" className="tactile overflow-hidden bg-card">
      <div className="flex items-center justify-between border-b-2 border-ink px-4 py-2">
        <h2 id="map-title" className="font-bold uppercase tracking-wide">Route Map</h2>
        <span className="font-mono text-xs">{active.length}/3 stops plotted</span>
      </div>
      <GoogleRouteMap selected={selected} focus={focus} onFocus={onFocus} />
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
