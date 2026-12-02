import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import room from "@/assets/dame_room_window.webp.asset.json";
import { WindowView } from "./WindowView";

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
    { id: "clock", label: "Wall clock — countdown", x: 39, y: 4, w: 16, h: 17, action: () => setNote(countdown || "Counting down…") },
    { id: "window", label: "Window", x: 4, y: 2, w: 27, h: 22, action: () => setNote("40 years of adventures, one horizon left to chase.") },
    { id: "calendar", label: "Calendar — see the itinerary", x: 58, y: 17, w: 13, h: 15, action: () => onGo("itinerary") },
    { id: "worldmap", label: "World map — open the route", x: 76, y: 17, w: 20, h: 14, action: () => onGo("map") },
    { id: "phone", label: "Phone — lock in your RSVP", x: 35, y: 34, w: 6, h: 7, action: onRsvp },
    { id: "balloons", label: "Balloons — crew stats", x: 86, y: 29, w: 14, h: 52, action: () => onGo("stats") },
    { id: "treasure", label: "Treasure map — open the route", x: 9, y: 82, w: 34, h: 16, action: () => onGo("map") },
    { id: "compass", label: "Compass", x: 43, y: 85, w: 9, h: 9, action: () => setNote("Bearing set: due north to Dame's 40th.") },
  ];

  return (
    <section aria-label="Dame's living room — click things to explore" className="mx-auto max-w-7xl px-4 sm:px-8">
      <div className="tactile relative mx-auto aspect-square w-full max-w-3xl overflow-hidden bg-card">
        <div className="absolute" style={{ left: "2.5%", top: 0, width: "30%", height: "69.5%" }}>
          <WindowView />
        </div>
        <img src={room.url} alt="Illustration of Dame relaxing on a sofa by a tall window, planning his 40th birthday expedition" fetchPriority="high" className="relative h-full w-full object-cover" />
        <ClockHands />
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
      <p className="mt-2 text-center font-mono text-xs text-muted-foreground">Tap the glowing dots to explore the room</p>
    </section>
  );
}

function ClockHands() {
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => {
    setT(new Date());
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  if (!t) return null;
  const s = t.getSeconds();
  const m = t.getMinutes() + s / 60;
  const h = (t.getHours() % 12) + m / 60;
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="pointer-events-none absolute"
      style={{ left: "40.3%", top: "6.2%", width: "13%", height: "13%" }}
      aria-label={`Clock showing ${t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`}
      role="img"
    >
      <line y2="-42" transform={`rotate(${h * 30})`} stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
      <line y2="-64" transform={`rotate(${m * 6})`} stroke="var(--ink)" strokeWidth="4.5" strokeLinecap="round" />
      <line y1="12" y2="-70" transform={`rotate(${s * 6})`} stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
      <circle r="6" fill="var(--ink)" />
    </svg>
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
          left: "18%", top: "24%", width: "26%", height: "22%",
          background: "radial-gradient(closest-side at 65% 55%, oklch(0.85 0.06 230 / 0.5), oklch(0.85 0.06 230 / 0.12) 55%, oklch(0.85 0.06 230 / 0) 100%)",
          filter: "blur(6px)",
        }}
      />
      <div className="absolute mix-blend-screen" style={{ left: "35.6%", top: "35.2%", width: "4.2%", height: "1%", background: "oklch(0.9 0.05 230 / 0.8)", filter: "blur(2px)", transform: "rotate(6deg)" }} />
    </div>
  );
}
