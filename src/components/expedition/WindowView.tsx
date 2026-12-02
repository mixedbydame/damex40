import { useEffect, useRef } from "react";

// Animated beach view behind the window glass. viewBox is 300 x 710 (window aspect).
const PALMS = [
  { x: 60, base: 640, h: 500, lean: -8, f1: 0.37, f2: 0.91, amp: 4.5, phase: 0.3, scale: 1, far: false },
  { x: 205, base: 660, h: 580, lean: 6, f1: 0.29, f2: 0.73, amp: 3.2, phase: 2.1, scale: 1.15, far: false },
  { x: 275, base: 600, h: 430, lean: 12, f1: 0.45, f2: 1.13, amp: 5.5, phase: 4.4, scale: 0.75, far: false },
];
const FRONDS = [-165, -138, -112, -86, -60, -34, -8, 18, 44, 70, 98];

// Pinnate frond: curved midrib with tapered leaflets on both sides, pointing toward the tip.
function frondPaths(len: number, droop: number) {
  const pt = (t: number) => {
    const cx = len * 0.48, cy = -len * 0.2;
    return [2 * (1 - t) * t * cx + t * t * len, 2 * (1 - t) * t * cy + t * t * droop] as const;
  };
  let rib = "M 0 0";
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(i / 12); rib += ` L ${x.toFixed(1)} ${y.toFixed(1)}`; }
  let light = "", dark = "";
  const n = 17;
  for (let i = 1; i <= n; i++) {
    const t = 0.06 + (i / n) * 0.92;
    const [x, y] = pt(t);
    const [x2, y2] = pt(Math.min(1, t + 0.02));
    const ang = Math.atan2(y2 - y, x2 - x);
    const l = len * 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 3;
    for (const side of [-1, 1]) {
      const a = ang + side * 0.75 + (side > 0 ? 0.35 : 0) * t; // lower leaflets droop more
      const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l + (side > 0 ? l * 0.25 : 0);
      const mx = (x + ex) / 2 + Math.cos(ang) * 2, my = (y + ey) / 2 + Math.sin(ang) * 2;
      const w = 1.6;
      const d = ` M ${x.toFixed(1)} ${y.toFixed(1)} Q ${(mx - w).toFixed(1)} ${(my - w).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q ${(mx + w).toFixed(1)} ${(my + w).toFixed(1)} ${(x + Math.cos(ang) * 3).toFixed(1)} ${(y + Math.sin(ang) * 3).toFixed(1)} Z`;
      if (side < 0) light += d; else dark += d;
    }
  }
  return { rib, light, dark };
}
const FROND = frondPaths(88, 18);

function trunkPoint(p: { x: number; base: number; h: number }, t: number) {
  const x0 = p.x, y0 = p.base, cx = p.x + 18, cy = p.base - p.h / 2, x1 = p.x + 2, y1 = p.base - p.h;
  return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1] as const;
}
const CLOUDS = [
  { y: 70, speed: 3.2, s: 1.1, start: 20 },
  { y: 140, speed: 2.1, s: 0.8, start: 180 },
  { y: 40, speed: 1.6, s: 1.4, start: 320 },
  { y: 210, speed: 2.7, s: 0.7, start: 420 },
];

export function wind(t: number, f1: number, f2: number, phase: number) {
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
    const shrubs = Array.from(root.querySelectorAll<SVGGElement>("[data-shrub]"));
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
          const flex = 1 + 0.04 * local;
          fr.setAttribute("transform", `rotate(${FRONDS[j]! + w * p.amp * 1.6 + local * 5}) scale(1 ${flex.toFixed(3)})`);
        });
      });
      shrubs.forEach((g, i) => {
        const w = wind(t + i * 3.1, 0.6, 1.4, i * 1.7);
        const bx = [18, 120, 240][i]!, by = 600 + i * 8;
        g.setAttribute("transform", `translate(${bx} ${by}) skewX(${(w * 3).toFixed(2)})`);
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
        <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(0.58 0.05 70)" />
          <stop offset="0.5" stopColor="oklch(0.47 0.05 60)" />
          <stop offset="1" stopColor="oklch(0.36 0.04 55)" />
        </linearGradient>
      </defs>
      <rect width="300" height="710" fill="url(#sky)" />
      {CLOUDS.map((c, i) => (
        <g key={i} data-cloud>
          <Cloud s={c.s} />
        </g>
      ))}
      <path d="M 110 420 Q 150 404 200 410 Q 230 414 250 422 Z" fill="oklch(0.62 0.05 150)" opacity="0.8" />
      <path data-wave d={wavePath(400, 3)} fill="oklch(0.55 0.08 215)" />
      <path data-wave d={wavePath(430, 5)} fill="oklch(0.6 0.09 200)" />
      <path data-wave d={wavePath(470, 7)} fill="oklch(0.67 0.08 190)" />
      <path d="M -10 560 Q 150 520 310 545 L 310 710 L -10 710 Z" fill="oklch(0.84 0.06 80)" />
      <path data-wave d={wavePath(540, 4)} fill="oklch(0.95 0.02 90)" opacity="0.55" />
      <path d="M -10 590 Q 150 560 310 580 L 310 710 L -10 710 Z" fill="oklch(0.82 0.06 78)" />
      {PALMS.map((p, i) => {
        const far = p.far;
        const ink = far ? "oklch(0.55 0.04 200)" : "var(--ink)";
        const rings = Array.from({ length: far ? 0 : 26 }, (_, r) => trunkPoint(p, 0.04 + r / 27));
        const palm = (
          <g key={i} data-palm opacity={far ? 0.75 : 1}>
            <g data-trunk>
              <path
                d={`M ${p.x - 7 * p.scale} ${p.base} Q ${p.x + 18} ${p.base - p.h / 2} ${p.x} ${p.base - p.h} L ${p.x + 5} ${p.base - p.h} Q ${p.x + 26} ${p.base - p.h / 2} ${p.x + 7 * p.scale} ${p.base} Z`}
                fill={far ? "oklch(0.6 0.03 90)" : "url(#trunk)"}
                stroke={ink}
                strokeWidth={far ? 0.4 : 1.2}
              />
              {rings.map(([rx, ry], r) => (
                <path key={r} d={`M ${rx - 5 * p.scale} ${ry} q ${6 * p.scale} ${2.5} ${12 * p.scale} ${-0.5}`} stroke="oklch(0.32 0.04 55)" strokeWidth="0.9" fill="none" opacity="0.7" />
              ))}
              <g transform={`translate(${p.x + 2} ${p.base - p.h}) scale(${p.scale})`}>
                {FRONDS.map((_, j) => (
                  <g key={j} data-frond>
                    <path d={FROND.dark} fill={far ? "oklch(0.55 0.05 160)" : "oklch(0.38 0.08 152)"} stroke={far ? "none" : "oklch(0.25 0.05 150)"} strokeWidth="0.3" />
                    <path d={FROND.light} fill={far ? "oklch(0.6 0.05 160)" : j % 2 ? "oklch(0.56 0.1 140)" : "oklch(0.5 0.09 145)"} stroke={far ? "none" : "oklch(0.28 0.05 150)"} strokeWidth="0.3" />
                    <path d={FROND.rib} fill="none" stroke={far ? "oklch(0.5 0.04 120)" : "oklch(0.62 0.07 100)"} strokeWidth="1.3" strokeLinecap="round" />
                  </g>
                ))}
                {!far && (
                  <g>
                    <circle cx="-4" cy="7" r="5.5" fill="oklch(0.42 0.07 70)" stroke="var(--ink)" strokeWidth="0.6" />
                    <circle cx="5" cy="8" r="5.5" fill="oklch(0.38 0.06 65)" stroke="var(--ink)" strokeWidth="0.6" />
                    <circle cx="0" cy="13" r="5" fill="oklch(0.45 0.08 85)" stroke="var(--ink)" strokeWidth="0.6" />
                    <circle cx="-5.5" cy="5.5" r="1.4" fill="oklch(0.8 0.05 85)" opacity="0.6" />
                  </g>
                )}
                <circle r="5" fill="oklch(0.4 0.05 60)" />
              </g>
            </g>
          </g>
        );
        return palm;
      })}
      {/* beach shrubs */}
      {[18, 120, 240].map((bx, i) => (
        <g key={`b${i}`} data-shrub transform={`translate(${bx} ${600 + i * 8})`}>
          {Array.from({ length: 9 }, (_, k) => (
            <ellipse key={k} cx={(k - 4) * 7} cy={-Math.abs(k - 4) * -1.5 - 6} rx="9" ry="5" transform={`rotate(${(k - 4) * 14} ${(k - 4) * 7} -6)`} fill={k % 2 ? "oklch(0.5 0.09 145)" : "oklch(0.42 0.08 150)"} stroke="oklch(0.28 0.05 150)" strokeWidth="0.4" />
          ))}
        </g>
      ))}
      <rect width="300" height="710" fill="oklch(1 0 0)" opacity="0.06" />
    </svg>
  );
}
