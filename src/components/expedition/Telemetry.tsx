import { motion } from "motion/react";
import { WAYPOINTS, type WaypointId } from "@/lib/party";
import type { Counts } from "@/lib/rsvp.functions";

function Gauge({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 80 80" className="h-24 w-24" role="img" aria-label={`${label}: ${Math.round(pct)}%`}>
        <circle cx="40" cy="40" r={r} fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--muted)" strokeWidth="8" />
        <motion.circle
          cx="40" cy="40" r={r} fill="none" stroke="var(--primary)" strokeWidth="8"
          strokeDasharray={c} transform="rotate(-90 40 40)"
          animate={{ strokeDashoffset: c - (pct / 100) * c }}
          transition={{ type: "spring", stiffness: 80, damping: 15 }}
        />
        <text x="40" y="45" textAnchor="middle" fontFamily="Space Mono" fontWeight="700" fontSize="14" fill="var(--ink)">
          {Math.round(pct)}%
        </text>
      </svg>
      <span className="text-center text-xs font-bold uppercase">{label}</span>
    </div>
  );
}

export function Telemetry({ counts, selected, submitted }: { counts: Counts; selected: WaypointId[]; submitted: boolean }) {
  const mine = (id: WaypointId) => (!submitted && selected.includes(id) ? 1 : 0);
  const live = WAYPOINTS.map((w) => ({ w, n: counts[w.id] + mine(w.id) }));
  const max = Math.max(10, ...live.map((l) => l.n));
  const dinner = WAYPOINTS[1]!;
  const crew = counts.crew + (!submitted && selected.length ? 1 : 0);
  const totalCap = WAYPOINTS.reduce((a, w) => a + w.capacity, 0);
  const ready = (live.reduce((a, l) => a + l.n, 0) / totalCap) * 100;
  return (
    <section aria-labelledby="telemetry-title" className="tactile bg-card p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="telemetry-title" className="font-bold uppercase tracking-wide">Crew Telemetry</h2>
        <span className="flex items-center gap-1 font-mono text-xs">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" /> LIVE · {crew} explorers
        </span>
      </div>
      <div className="grid gap-2">
        {live.map(({ w, n }) => (
          <div key={w.id} className="grid grid-cols-[2rem_minmax(0,1fr)_2.5rem] items-center gap-2">
            <span className="font-mono text-sm font-bold">{w.num}</span>
            <div className="h-6 border-2 border-ink bg-muted">
              <motion.div
                className="h-full bg-primary"
                animate={{ width: `${(n / max) * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              />
            </div>
            <span className="text-right font-mono text-sm">{n}</span>
          </div>
        ))}
      </div>
      {!submitted && selected.length > 0 && (
        <p className="mt-2 font-mono text-[10px] text-muted-foreground">Counts include your unsaved picks.</p>
      )}
      <div className="mt-4 flex justify-around border-t-2 border-dashed border-ink pt-4">
        <Gauge label="Dinner seats claimed" value={((counts.w2 + mine("w2")) / dinner.capacity) * 100} />
        <Gauge label="Crew ready" value={ready} />
      </div>
    </section>
  );
}
