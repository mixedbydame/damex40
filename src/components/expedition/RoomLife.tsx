import { useEffect, useRef } from "react";
import base from "@/assets/room_base_v4.webp.asset.json";
import balloons from "@/assets/room_balloons_v3.webp.asset.json";
import plantL from "@/assets/room_plant_left.webp.asset.json";
import plantR from "@/assets/room_plant_right.webp.asset.json";
import { wind } from "./WindowView";

// Positions are % of the 1024px room image the layers were cut from.
const box = (x0: number, y0: number, x1: number, y1: number) => ({
  left: `${(x0 / 1024) * 100}%`,
  top: `${(y0 / 1024) * 100}%`,
  width: `${((x1 - x0) / 1024) * 100}%`,
  height: `${((y1 - y0) / 1024) * 100}%`,
});
const BALLOONS = box(866, 286, 1024, 552);
const PLANT_L = box(0, 250, 195, 665);
const PLANT_R = box(770, 795, 1024, 1024);
// Highlights on the window-facing (upper-left) side of each balloon, in % of the balloon layer.
const SHINES = [
  [61, 15],
  [28, 42],
  [67, 63],
];

function Layer({ src, style, origin, layerRef, shadowRef, shadow }: {
  src: string;
  style: React.CSSProperties;
  origin: string;
  layerRef: React.RefObject<HTMLDivElement | null>;
  shadowRef: React.RefObject<HTMLImageElement | null>;
  shadow: { x: number; y: number; blur: number; o: number };
}) {
  return (
    <div className="pointer-events-none absolute" style={style} aria-hidden>
      {/* soft cast shadow — light comes from the window on the left, so it falls right and down */}
      <img
        ref={shadowRef}
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full"
        style={{ filter: `brightness(0) blur(${shadow.blur}px)`, opacity: shadow.o, transform: `translate(${shadow.x}%, ${shadow.y}%)`, transformOrigin: origin }}
      />
      <div ref={layerRef} className="absolute inset-0" style={{ transformOrigin: origin }}>
        <img src={src} alt="" className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}

export function RoomBase() {
  return <img src={base.url} alt="Illustration of Dame relaxing on a sofa by a tall window, planning his 40th birthday expedition" fetchPriority="high" className="relative h-full w-full object-cover" />;
}

export function RoomLife() {
  const bal = useRef<HTMLDivElement>(null);
  const balSh = useRef<HTMLImageElement>(null);
  const shine = useRef<HTMLDivElement>(null);
  const pl = useRef<HTMLDivElement>(null);
  const plSh = useRef<HTMLImageElement>(null);
  const pr = useRef<HTMLDivElement>(null);
  const prSh = useRef<HTMLImageElement>(null);
  const dapple = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000 + 37;
      // balloons: slow drift from room air, tethered at the knots
      const r = 1.1 * Math.sin(t * 0.42) + 0.5 * Math.sin(t * 0.97 + 1.3);
      const bob = 0.6 * Math.sin(t * 0.7 + 0.4);
      bal.current?.style.setProperty("transform", `rotate(${r.toFixed(3)}deg) translateY(${bob.toFixed(2)}%)`);
      balSh.current?.style.setProperty("transform", `translate(${(6 + r * 0.6).toFixed(2)}%, ${(3 + bob).toFixed(2)}%) rotate(${(r * 0.9).toFixed(3)}deg)`);
      // the light stays put while the balloons turn, so highlights slide across the surface
      if (shine.current) {
        const dx = -r * 1.6, dy = -bob * 0.8;
        shine.current.style.background = SHINES.map(([x, y]) =>
          `radial-gradient(ellipse 9% 6% at ${(x! + dx).toFixed(2)}% ${(y! + dy).toFixed(2)}%, oklch(1 0 0 / 0.75), oklch(1 0 0 / 0.25) 45%, transparent 75%)`).join(",");
      }
      // indoor plants: barely-there sway from air movement, each with its own rhythm
      const a = wind(t, 0.23, 0.61, 0.8) * 0.4;
      pl.current?.style.setProperty("transform", `rotate(${a.toFixed(3)}deg) skewX(${(a * 0.6).toFixed(3)}deg)`);
      plSh.current?.style.setProperty("transform", `translate(5%, 2%) rotate(${(a * 1.1).toFixed(3)}deg)`);
      const b = wind(t + 11, 0.19, 0.53, 2.9) * 0.4;
      pr.current?.style.setProperty("transform", `rotate(${b.toFixed(3)}deg) skewX(${(-b * 0.5).toFixed(3)}deg)`);
      prSh.current?.style.setProperty("transform", `translate(4%, 2%) rotate(${(b * 1.1).toFixed(3)}deg)`);
      // palm shadows from outside, dancing in the window light on the floor
      const d = wind(t, 0.37, 0.91, 0.3);
      dapple.current?.style.setProperty("transform", `translate(${(d * 1.5).toFixed(2)}%, ${(d * 0.4).toFixed(2)}%) skewX(${(d * 2).toFixed(2)}deg)`);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const maskStyle = { maskImage: `url(${balloons.url})`, maskSize: "100% 100%", maskRepeat: "no-repeat" } as React.CSSProperties;

  return (
    <>
      <Layer src={plantR.url} style={PLANT_R} origin="51% 100%" layerRef={pr} shadowRef={prSh} shadow={{ x: 4, y: 2, blur: 5, o: 0.22 }} />
      <Layer src={plantL.url} style={PLANT_L} origin="23% 94%" layerRef={pl} shadowRef={plSh} shadow={{ x: 5, y: 2, blur: 5, o: 0.2 }} />
      <div className="pointer-events-none absolute" style={BALLOONS} aria-hidden>
        <img ref={balSh} src={balloons.url} alt="" className="absolute inset-0 h-full w-full" style={{ filter: "brightness(0) blur(6px)", opacity: 0.16, transformOrigin: "53% 94%" }} />
        <div ref={bal} className="absolute inset-0" style={{ transformOrigin: "53% 94%" }}>
          <img src={balloons.url} alt="" className="absolute inset-0 h-full w-full" />
          <div ref={shine} className="absolute inset-0 mix-blend-screen" style={maskStyle} />
        </div>
      </div>
      {/* daylight from the window: pool on the floor, cast down and to the right */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ maskImage: "radial-gradient(ellipse 30% 22% at 32% 86%, black 40%, transparent 100%)" }} aria-hidden>
        <div className="absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(160deg, oklch(1 0.04 85 / 0.55), oklch(1 0.03 85 / 0.2) 80%)" }} />
        <div ref={dapple} className="absolute inset-0 mix-blend-multiply" style={{ filter: "blur(6px)" }}>
          {[[12, 80, 9, 3, -20], [24, 88, 12, 3, 25], [36, 94, 10, 2.5, -10], [44, 98, 14, 3, 15], [20, 96, 7, 2, 40]].map(([x, y, w, h, rot], i) => (
            <span key={i} className="absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, transform: `rotate(${rot}deg)`, background: "oklch(0.55 0.05 60 / 0.35)" }} />
          ))}
        </div>
      </div>
      {/* window light washing the room from the left, falling off toward the far wall */}
      <div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(90deg, oklch(1 0.03 90 / 0.5) 0%, oklch(1 0.02 90 / 0.15) 40%, transparent 60%, oklch(0.3 0.03 60 / 0.35) 100%)" }} aria-hidden />
      {/* rim light on Dame's window-facing side */}
      <div className="pointer-events-none absolute mix-blend-screen" style={{ left: "18%", top: "26%", width: "20%", height: "30%", background: "radial-gradient(ellipse at 20% 40%, oklch(0.95 0.05 80 / 0.22), transparent 65%)" }} aria-hidden />

    </>
  );
}
