import { useEffect, useState } from "react";
import { localClockAngles } from "@/lib/local-clock";

export function GuestClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  const angles = now ? localClockAngles(now) : null;
  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="guest-clock" role="img" aria-label={now ? `Your local time: ${now.toLocaleTimeString()}` : "Wall clock"} data-local-clock={now?.getTime()}>
    {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 === 0 ? "M50 5V10" : "M50 5V7"} transform={`rotate(${i * 6} 50 50)`} className="clock-tick" />)}
    {Array.from({ length: 12 }, (_, i) => {
      const angle = (i + 1) * Math.PI / 6;
      return <text key={i} x={50 + Math.sin(angle) * 33} y={50 - Math.cos(angle) * 33 + 3} textAnchor="middle" className="clock-number">{i + 1}</text>;
    })}
    {angles && <>
      <path d="M50 53V28" transform={`rotate(${angles.hour} 50 50)`} className="clock-hour" />
      <path d="M50 55V16" transform={`rotate(${angles.minute} 50 50)`} className="clock-minute" />
      <path d="M50 59V12" transform={`rotate(${angles.second} 50 50)`} className="clock-second" />
      <circle cx="50" cy="50" r="2.4" className="clock-hub" />
    </>}
  </svg>;
}