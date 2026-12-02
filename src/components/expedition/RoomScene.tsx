import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import room from "@/assets/dame_living_room.png.asset.json";

type Spot = { id: string; label: string; x: number; y: number; w: number; h: number; action: () => void };

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return "";
  const diff = new Date(2028, 0, 29, 19, 0).getTime() - now;
  if (diff <= 0) return "It's expedition day!";
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  return `${d} days, ${h} hours until departure`;
}

export function RoomScene({ onGo, onRsvp }: { onGo: (id: "itinerary" | "map" | "stats") => void; onRsvp: () => void }) {
  const [note, setNote] = useState<string | null>(null);
  const countdown = useCountdown();
  const spots: Spot[] = [
    { id: "clock", label: "Wall clock", x: 4, y: 4, w: 15, h: 16, action: () => setNote(countdown || "Counting down…") },
    { id: "window", label: "Window", x: 25, y: 1, w: 73, h: 15, action: () => setNote("40 years of adventures, one horizon left to chase.") },
    { id: "calendar", label: "Calendar — see the itinerary", x: 49, y: 19, w: 14, h: 17, action: () => onGo("itinerary") },
    { id: "worldmap", label: "World map — open the route", x: 72, y: 19, w: 21, h: 16, action: () => onGo("map") },
    { id: "phone", label: "Phone — lock in your RSVP", x: 33, y: 32, w: 7, h: 8, action: onRsvp },
    { id: "pug", label: "Sleeping pug", x: 2, y: 69, w: 15, h: 11, action: () => setNote("Shh… the expedition pug is saving energy for the after-party.") },
    { id: "balloons", label: "Balloons — crew stats", x: 85, y: 29, w: 15, h: 52, action: () => onGo("stats") },
    { id: "treasure", label: "Treasure map — open the route", x: 9, y: 82, w: 35, h: 16, action: () => onGo("map") },
    { id: "compass", label: "Compass", x: 43, y: 86, w: 9, h: 9, action: () => setNote("Bearing set: due north to Dame's 40th.") },
  ];
  return (
    <section aria-label="Dame's living room — click things to explore" className="mx-auto max-w-7xl px-4 sm:px-8">
      <div className="tactile relative mx-auto aspect-square w-full max-w-3xl overflow-hidden bg-card">
        <img src={room.url} alt="Illustration of Dame relaxing on a sofa, planning his 40th birthday expedition" fetchPriority="high" className="h-full w-full object-cover" />
        {spots.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label={s.label}
            title={s.label}
            onClick={s.action}
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }}
            className="group absolute rounded-md outline-hidden transition-colors hover:bg-note-on/20 focus-visible:ring-4 focus-visible:ring-primary"
          >
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center">
              <span className="absolute h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative h-2.5 w-2.5 rounded-full border border-ink bg-primary" />
            </span>
            <span className="tactile pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap bg-card px-2 py-0.5 font-mono text-[10px] font-bold group-hover:block group-focus-visible:block">
              {s.label}
            </span>
          </button>
        ))}
        <AnimatePresence>
          {note && (
            <motion.button
              type="button"
              onClick={() => setNote(null)}
              initial={{ y: 30, opacity: 0, rotate: -2 }}
              animate={{ y: 0, opacity: 1, rotate: -1 }}
              exit={{ y: 30, opacity: 0 }}
              className="tactile absolute bottom-4 left-1/2 w-[85%] max-w-sm -translate-x-1/2 bg-note-on p-3 text-left"
            >
              <span className="block font-mono text-[10px] uppercase">Field note · tap to close</span>
              <span className="font-bold">{note}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-2 text-center font-mono text-xs text-muted-foreground">Tap the glowing dots to explore the room</p>
    </section>
  );
}
