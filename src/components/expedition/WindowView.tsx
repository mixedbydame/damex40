import { useEffect, useRef } from "react";

// Animated beach view behind the window glass. viewBox is 300 x 710 (window aspect).
const PALMS = [
  { x: 60, base: 640, h: 500, lean: -8, f1: 0.37, f2: 0.91, amp: 4.5, phase: 0.3, scale: 1 },
  { x: 205, base: 660, h: 580, lean: 6, f1: 0.29, f2: 0.73, amp: 3.2, phase: 2.1, scale: 1.15 },
  { x: 275, base: 600, h: 430, lean: 12, f1: 0.45, f2: 1.13, amp: 5.5, phase: 4.4, scale: 0.75 },
];
const FRONDS = [-150, -115, -80, -45, -10, 25, 60, 95];
const CLOUDS = [
  { y: 70, speed: 3.2, s: 1.1, start: 20 },
  { y: 140, speed: 2.1, s: 0.8, start: 180 },
  { y: 40, speed: 1.6, s: 1.4, start: 320 },
  { y: 210, speed: 2.7, s: 0.7, start: 420 },
];

function wind(t: number, f1: number, f2: number, phase: number) {
  // gusty, irregular: sum of incommensurate sines plus slow gust envelope
  const gust = 0.6 + 0.4 * Math.sin(t * 0.11 + phase) * Math.sin(t * 0.047 + phase * 1.7);
  return gust * (Math.sin(t * f1 + phase) + 0.45 * Math.sin(t * f2 + phase * 2.3) + 0.2 * Math.sin(t * 2.7 + phase));
}

function Cloud({ s }: { s: number }) {
  return (
    <g transform={`scale(${s})`} fill="var(--card)" opacity="0.92">
      <ellipse cx="0" cy="0" rx="46" ry="16" />
      <ellipse data-puff cx="-20" cy="-10" rx="22" ry="16" />
      <ellipse data-puff cx="10" cy="-16" rx="26" ry="20" />
      <ellipse data-puff cx="34" cy="-6" rx="18" ry="12" />
    </g>
  );
}

export function WindowView() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palms = Array.from(root.querySelectorAll<SVGGElement>("[data-palm]"));
    const clouds = Array.from(root.querySelectorAll<SVGGElement>("[data-cloud]"));
    const waves = Array.from(root.querySelectorAll<SVGPathElement>("[data-wave]"));
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000 + 37;
      palms.forEach((g, i) => {
        const p = PALMS[i]!;
        const w = wind(t, p.f1, p.f2, p.phase);
        g.querySelector("[data-trunk]")?.setAttribute("transform", `rotate(${p.lean + w * p.amp * 0.4} ${p.x} ${p.base})`);
        g.querySelectorAll<SVGGElement>("[data-frond]").forEach((fr, j) => {
          const local = wind(t + j * 0.37, p.f1 * 1.8, p.f2 * 1.6, p.phase + j);
          fr.setAttribute("transform", `rotate(${FRONDS[j]! + w * p.amp * 1.6 + local * 5})`);
        });
      });
      clouds.forEach((g, i) => {
        const c = CLOUDS[i]!;
        const x = ((c.start + t * c.speed) % 480) - 90;
        const breathe = 1 + 0.06 * Math.sin(t * 0.13 + i * 2);
        g.setAttribute("transform", `translate(${x} ${c.y + Math.sin(t * 0.05 + i) * 4}) scale(${breathe} ${2 - breathe})`);
        g.querySelectorAll<SVGEllipseElement>("[data-puff]").forEach((e, j) => {
          const k = 1 + 0.15 * Math.sin(t * (0.09 + j * 0.03) + i + j * 1.9);
          e.setAttribute("transform", `scale(${k})`);
        });
      });
      waves.forEach((p, i) => {
        const speed = [9, 14, 20, 6][i] ?? 10;
        const dx = -((t * speed) % 120);
        const bob = Math.sin(t * (0.6 + i * 0.17) + i) * (1.5 + i);
        p.setAttribute("transform", `translate(${dx} ${bob})`);
      });
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const wavePath = (y: number, amp: number) => {
    let d = `M -120 ${y}`;
    for (let x = -120; x < 480; x += 60) d += ` q 30 ${-amp} 60 0`;
    return d + ` L 480 710 L -120 710 Z`;
  };

  return (
    <svg ref={svg} viewBox="0 0 300 710" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.72 0.07 230)" />
          <stop offset="1" stopColor="oklch(0.9 0.04 80)" />
        </linearGradient>
      </defs>
      <rect width="300" height="710" fill="url(#sky)" />
      {CLOUDS.map((c, i) => (
        <g key={i} data-cloud>
          <Cloud s={c.s} />
        </g>
      ))}
      <path data-wave d={wavePath(400, 3)} fill="oklch(0.55 0.08 215)" />
      <path data-wave d={wavePath(430, 5)} fill="oklch(0.6 0.09 200)" />
      <path data-wave d={wavePath(470, 7)} fill="oklch(0.67 0.08 190)" />
      <path d="M -10 560 Q 150 520 310 545 L 310 710 L -10 710 Z" fill="oklch(0.84 0.06 80)" />
      <path data-wave d={wavePath(540, 4)} fill="oklch(0.95 0.02 90)" opacity="0.55" />
      <path d="M -10 590 Q 150 560 310 580 L 310 710 L -10 710 Z" fill="oklch(0.82 0.06 78)" />
      {PALMS.map((p, i) => (
        <g key={i} data-palm>
          <g data-trunk>
            <path
              d={`M ${p.x - 7 * p.scale} ${p.base} Q ${p.x + 18} ${p.base - p.h / 2} ${p.x} ${p.base - p.h} L ${p.x + 5} ${p.base - p.h} Q ${p.x + 26} ${p.base - p.h / 2} ${p.x + 7 * p.scale} ${p.base} Z`}
              fill="oklch(0.45 0.05 60)"
              stroke="var(--ink)"
              strokeWidth="1.2"
            />
            <g transform={`translate(${p.x + 2} ${p.base - p.h}) scale(${p.scale})`}>
              {FRONDS.map((_, j) => (
                <g key={j} data-frond>
                  <path d="M 0 0 Q 40 -14 84 6 Q 44 -2 0 6 Z" fill={j % 2 ? "oklch(0.5 0.08 150)" : "oklch(0.44 0.07 155)"} stroke="var(--ink)" strokeWidth="0.8" />
                </g>
              ))}
              <circle r="5" fill="oklch(0.4 0.05 60)" />
            </g>
          </g>
        </g>
      ))}
      <rect width="300" height="710" fill="oklch(1 0 0)" opacity="0.06" />
    </svg>
  );
}
