import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import beach from "@/assets/dame_hammock_playa_rincon.png.asset.json";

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
    { id: "sign", label: "Beach sign — see the itinerary", x: 81, y: 13, w: 18, h: 10, action: () => onGo("itinerary") },
    { id: "worldmap", label: "World map — open the route", x: 83, y: 23, w: 16, h: 13, action: () => onGo("map") },
    { id: "sea", label: "Playa Rincón", x: 42, y: 29, w: 36, h: 14, action: () => setNote("Playa Rincón, Dominican Republic — 40 years of adventures, one horizon left to chase.") },
    { id: "phone", label: "Phone — lock in your RSVP", x: 35, y: 40, w: 5, h: 6, action: onRsvp },
    { id: "balloons", label: "Balloons — crew stats", x: 85, y: 37, w: 14, h: 21, action: () => onGo("stats") },
    { id: "castle", label: "Sandcastle — countdown", x: 81, y: 66, w: 18, h: 17, action: () => setNote(countdown || "Counting down…") },
    { id: "treasure", label: "Treasure map — open the route", x: 10, y: 77, w: 34, h: 16, action: () => onGo("map") },
    { id: "compass", label: "Compass", x: 44, y: 81, w: 8, h: 9, action: () => setNote("Bearing set: due north to Dame's 40th.") },
  ];

  return (
    <section aria-label="Dame on Playa Rincón — click things to explore" className="mx-auto max-w-7xl px-4 sm:px-8">
      <div className="tactile relative mx-auto aspect-square w-full max-w-3xl overflow-hidden bg-card">
        <img src={beach.url} alt="Illustration of Dame relaxing in a hammock between palm trees on Playa Rincón, Dominican Republic" fetchPriority="high" className="relative h-full w-full object-cover" />
        <SeaShimmer />
        <PhoneGlow />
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
      <p className="mt-2 text-center font-mono text-xs text-muted-foreground">Tap the glowing dots to explore the beach</p>
    </section>
  );
}

// Sunlight glinting on the sea: soft bright bands drifting slowly across the water.
function SeaShimmer() {
  return (
    <div className="pointer-events-none absolute overflow-hidden mix-blend-screen" style={{ left: "3%", top: "30%", width: "80%", height: "20%", maskImage: "linear-gradient(180deg, transparent, black 30%, black 70%, transparent)" }} aria-hidden>
      <div className="sea-glint absolute inset-y-0 -left-1/2 w-[200%]" />
      <div className="sea-glint sea-glint-slow absolute inset-y-0 -left-1/2 w-[200%]" />
    </div>
  );
}

type Screen = "on" | "dim" | "off";
function PhoneGlow() {
  const [screen, setScreen] = useState<Screen>("off");
  useEffect(() => {
    let dimT: ReturnType<typeof setTimeout> | undefined;
    let offT: ReturnType<typeof setTimeout> | undefined;
    const wake = () => {
      setScreen("on");
      clearTimeout(dimT);
      clearTimeout(offT);
      dimT = setTimeout(() => setScreen("dim"), 2500);
      offT = setTimeout(() => setScreen("off"), 5000);
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("wheel", wake, { passive: true });
    window.addEventListener("touchmove", wake, { passive: true });
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("wheel", wake);
      window.removeEventListener("touchmove", wake);
      clearTimeout(dimT);
      clearTimeout(offT);
    };
  }, []);
  const o = screen === "on" ? 1 : screen === "dim" ? 0.35 : 0;
  return (
    <div className="pointer-events-none absolute inset-0" style={{ opacity: o, transition: `opacity ${screen === "on" ? 150 : 900}ms ease-out` }} aria-hidden>
      <div
        className="absolute mix-blend-screen"
        style={{
          left: "22%", top: "32%", width: "24%", height: "22%",
          background: "radial-gradient(closest-side at 65% 55%, oklch(0.85 0.06 230 / 0.5), oklch(0.85 0.06 230 / 0.12) 55%, oklch(0.85 0.06 230 / 0) 100%)",
          filter: "blur(6px)",
        }}
      />
      <div className="absolute mix-blend-screen" style={{ left: "35.8%", top: "42%", width: "2.8%", height: "1%", background: "oklch(0.9 0.05 230 / 0.8)", filter: "blur(2px)", transform: "rotate(6deg)" }} />
    </div>
  );
}
