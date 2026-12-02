import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import palm from "@/assets/beach-palm-crown.png.asset.json";
import boat from "@/assets/beach-fishing-boat.png.asset.json";
import balloon from "@/assets/beach-tethered-balloon.png.asset.json";
import { beachPose } from "@/lib/beach-motion";

export function BeachAmbient() {
  const layerRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [override, setOverride] = useState<boolean | null>(null);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(override ?? preference.matches);
    update(); preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [override]);
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || paused) return;
    const elements = Array.from(layer.querySelectorAll<HTMLElement>("[data-motion-kind]"));
    let frame = 0, last = 0, time = Number(layer.dataset["time"] ?? 0);
    const draw = (stamp: number) => {
      frame = requestAnimationFrame(draw);
      if (document.hidden) { last = 0; return; }
      time += last ? Math.min((stamp - last) / 1000, .05) : 0; last = stamp;
      for (const [i, element] of elements.entries()) {
        const kind = element.dataset["motionKind"];
        if (kind !== "palm" && kind !== "boat" && kind !== "balloon") continue;
        const pose = beachPose(kind, time, i * 1.79 + .4);
        // Rigid isolated layers only: never sample, stretch, or warp the painting.
        element.style.transform = `translate(${pose.x * .5}px,${pose.y * .5}px) rotate(${pose.angle * 180 / Math.PI}deg)`;
      }
      layer.dataset["time"] = time.toFixed(2);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [paused]);
  return <>
    <div ref={layerRef} aria-hidden="true" className={`beach-ambient pointer-events-none absolute inset-0 ${paused ? "ambient-paused" : ""}`}>
      <div className="beach-water"><div className="water-gleam" /><svg viewBox="0 0 1000 220" preserveAspectRatio="none" className="h-full w-full">{Array.from({length: 5},(_,i) => <path key={i} className={`wave wave-${i}`} d={`M-100 ${26+i*32} Q80 ${14+i*32} 240 ${29+i*32} T570 ${24+i*32} T1080 ${31+i*32}`} />)}</svg></div>
      <img src={palm.url} alt="" data-motion-kind="palm" className="ambient-palm palm-left" />
      <img src={palm.url} alt="" data-motion-kind="palm" className="ambient-palm palm-right" />
      <img src={boat.url} alt="" data-motion-kind="boat" className="ambient-boat boat-one" />
      <img src={boat.url} alt="" data-motion-kind="boat" className="ambient-boat boat-two" />
      <img src={balloon.url} alt="" data-motion-kind="balloon" className="ambient-balloon balloon-one" />
      <img src={balloon.url} alt="" data-motion-kind="balloon" className="ambient-balloon balloon-two" />
    </div>
    <Button variant="secondary" size="icon" className="beach-motion-control absolute bottom-3 left-3 z-20 h-11 w-11 rounded-full bg-note-off/90" aria-label={paused ? "Play beach animation" : "Pause beach animation"} title={paused ? "Play beach animation" : "Pause beach animation"} onClick={() => setOverride(!paused)}>{paused ? <Play /> : <Pause />}</Button>
  </>;
}