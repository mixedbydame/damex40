import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { beachBaseUrl, beachLayers } from "@/lib/beach-layers";
import { beachPose, waterDisplacement } from "@/lib/beach-motion";

type Ripple = { x: number; y: number; born: number; strength: number };
const SIZE = 1024;

function waterOutline(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0, 310);
  ctx.lineTo(850, 303);
  ctx.lineTo(850, 350);
  ctx.bezierCurveTo(817, 415, 773, 456, 729, 492);
  ctx.bezierCurveTo(644, 469, 535, 466, 414, 443);
  ctx.lineTo(399, 422);
  ctx.lineTo(353, 415);
  ctx.lineTo(334, 387);
  ctx.lineTo(287, 355);
  ctx.lineTo(248, 341);
  ctx.lineTo(214, 344);
  ctx.lineTo(184, 367);
  ctx.lineTo(153, 408);
  ctx.lineTo(0, 409);
  ctx.closePath();
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Beach layer could not load"));
    image.src = url;
  });
}

export function BeachLife() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overrideRef = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(true);
  const preferenceRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx || !parent) return;

    let disposed = false;
    let frame = 0;
    let visible = true;
    let ready = false;
    let time = 0;
    let last = 0;
    let lastPointer = 0;
    let breeze = 0;
    const ripples: Ripple[] = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const colors = getComputedStyle(parent);
    const foam = colors.getPropertyValue("--beach-foam").trim();
    const shade = colors.getPropertyValue("--beach-water-shadow").trim();
    const shine = colors.getPropertyValue("--beach-reflection").trim();
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; });
    observer.observe(parent);
    const onVisibility = () => { last = 0; };
    document.addEventListener("visibilitychange", onVisibility);
    const isPlaying = () => overrideRef.current ?? !reduce.matches;
    const onPreference = () => {
      const active = isPlaying();
      setPlaying(active);
      canvas.dataset["paused"] = String(!active);
      // Pausing freezes the current frame rather than hiding the animation.
      canvas.style.opacity = ready && (active || overrideRef.current === false) ? "1" : "0";
    };
    preferenceRef.current = onPreference;
    onPreference();
    reduce.addEventListener("change", onPreference);

    const disturb = (event: PointerEvent) => {
      if (!isPlaying() || !ready) return;
      const rect = parent.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * SIZE;
      const y = (event.clientY - rect.top) / rect.height * SIZE;
      if (y < 210 || y > 690) breeze = Math.min(1, breeze + 0.15);
      waterOutline(ctx);
      // The drawing transform is restored after each frame: these are image coordinates.
      if (!ctx.isPointInPath(x, y)) return;
      if (event.type === "pointermove" && time - lastPointer < 0.14) return;
      lastPointer = time;
      ripples.push({ x, y, born: time, strength: event.type === "pointerdown" ? 1 : 0.55 });
      if (ripples.length > 18) ripples.shift();
      canvas.dataset["ripples"] = String(ripples.length);
    };
    parent.addEventListener("pointermove", disturb, { passive: true });
    parent.addEventListener("pointerdown", disturb, { passive: true });

    Promise.all([loadImage(beachBaseUrl), ...beachLayers.map(layer => loadImage(layer.url))])
      .then(images => {
        const base = images[0];
        if (disposed || !base) return;
        ready = true;
        canvas.dataset["ready"] = "true";
        onPreference();
        // Separate buffers let us warp only water, leaving the man, sand and props still.
        const sea = document.createElement("canvas");
        sea.width = SIZE; sea.height = SIZE;
        const seaCtx = sea.getContext("2d");
        const highlight = document.createElement("canvas");
        highlight.width = 160; highlight.height = 180;
        const shineCtx = highlight.getContext("2d");
        if (!seaCtx || !shineCtx) return;

        const draw = (stamp: number) => {
          if (disposed) return;
          frame = requestAnimationFrame(draw);
          if (!visible || document.hidden || !isPlaying()) { last = 0; return; }
          if (last && stamp - last < 32) return;
          time += last ? Math.min(0.08, (stamp - last) / 1000) : 0;
          last = stamp;
          breeze *= 0.97;
          ctx.clearRect(0, 0, SIZE, SIZE);
          ctx.drawImage(base, 0, 0, SIZE, SIZE);
          seaCtx.clearRect(0, 0, SIZE, SIZE);
          // Small staggered image cells preserve painted texture, with two crossing swells.
          for (let y = 298; y < 505; y += 4) {
            for (let x = 0; x < 860; x += 64) {
              const shift = waterDisplacement(time, x, y);
              seaCtx.drawImage(base, x, y, 66, 6, x + shift.x, y + shift.y, 66, 6);
            }
          }
          ctx.save();
          waterOutline(ctx); ctx.clip();
          ctx.drawImage(sea, 0, 0);
          // Breaking swells curve toward shore; foam spreads, dissolves, and reforms.
          for (let n = 0; n < 7; n++) {
            const cycle = (time * (0.071 + n * 0.0017) + n * 0.147) % 1;
            const y = 317 + cycle * 182;
            const opacity = Math.sin(cycle * Math.PI) * (0.11 + cycle * 0.23);
            ctx.beginPath();
            for (let x = 0; x < 860; x += 8) {
              const waveY = y + Math.sin(x * 0.012 + n * 2.1 + time * 0.2) * (3 + cycle * 5) + x * x * 0.000038;
              if (x === 0) ctx.moveTo(x, waveY); else ctx.lineTo(x, waveY);
            }
            ctx.globalAlpha = opacity;
            ctx.lineWidth = 1.3 + cycle * 3.5;
            ctx.strokeStyle = foam; ctx.stroke();
            ctx.globalAlpha = opacity * 0.35;
            ctx.lineWidth = 7 + cycle * 5; ctx.stroke();
          }
          for (let i = ripples.length - 1; i >= 0; i--) {
            const ripple = ripples[i];
            if (!ripple) continue;
            const age = time - ripple.born;
            if (age > 2.8) { ripples.splice(i, 1); continue; }
            for (let ring = 0; ring < 3; ring++) {
              const radius = age * 36 - ring * 12;
              if (radius <= 0) continue;
              ctx.beginPath();
              ctx.ellipse(ripple.x, ripple.y, radius, radius * 0.31, 0, 0, Math.PI * 2);
              ctx.globalAlpha = (1 - age / 2.8) * ripple.strength * 0.55;
              ctx.lineWidth = 1.4; ctx.strokeStyle = foam; ctx.stroke();
              ctx.globalAlpha *= 0.4;
              ctx.translate(0, 2); ctx.strokeStyle = shade; ctx.stroke(); ctx.translate(0, -2);
            }
          }
          ctx.restore();

          beachLayers.forEach((layer, index) => {
            const image = images[index + 1];
            if (!image) return;
            const pose = beachPose(layer.kind, time, layer.phase);
            ctx.save();
            ctx.translate(layer.anchorX + pose.x, layer.anchorY + pose.y);
            ctx.rotate(pose.angle * (1 + breeze * 0.3));
            ctx.translate(-layer.anchorX, -layer.anchorY);
            if (layer.kind === "palm" || layer.kind === "plant") {
              // Fronds flex progressively toward their tips instead of rotating rigidly.
              for (let row = 0; row < layer.height; row += 3) {
                const distance = layer.kind === "palm" ? row / layer.height : 1 - row / layer.height;
                const bend = pose.bend * distance * distance * (1 + breeze * 0.35);
                // Overlap scanlines to avoid antialiased seams when the layer rotates.
                const height = Math.min(4, layer.height - row);
                ctx.drawImage(image, 0, row, layer.width, height, layer.x + bend, layer.y + row, layer.width, height);
              }
            } else {
              ctx.drawImage(image, layer.x, layer.y);
              if (layer.kind === "balloon") {
                shineCtx.clearRect(0, 0, 160, 180);
                shineCtx.globalCompositeOperation = "source-over";
                shineCtx.drawImage(image, 0, 0);
                shineCtx.globalCompositeOperation = "source-atop";
                const gradient = shineCtx.createRadialGradient(layer.width * 0.3 - pose.x * 2, layer.height * 0.24, 0, layer.width * 0.3 - pose.x * 2, layer.height * 0.24, layer.width * 0.36);
                gradient.addColorStop(0, shine); gradient.addColorStop(1, "transparent");
                shineCtx.fillStyle = gradient;
                shineCtx.fillRect(0, 0, 160, 180);
                ctx.globalAlpha = 0.25;
                ctx.drawImage(highlight, layer.x, layer.y);
                ctx.globalAlpha = 1;
              }
            }
            ctx.restore();
          });
          canvas.dataset["time"] = time.toFixed(2);
        };
        frame = requestAnimationFrame(draw);
      }).catch(() => { /* Keep the original painting visible if any layer fails. */ });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener("change", onPreference);
      document.removeEventListener("visibilitychange", onVisibility);
      parent.removeEventListener("pointermove", disturb);
      parent.removeEventListener("pointerdown", disturb);
      preferenceRef.current = null;
    };
  }, []);

  return <>
    <canvas ref={canvasRef} width={SIZE} height={SIZE} aria-hidden="true" data-beach-life="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500" />
    <Button
      variant="outline"
      size="icon"
      aria-label={playing ? "Pause beach animation" : "Play beach animation"}
      title={playing ? "Pause beach animation" : "Play beach animation"}
      className="absolute bottom-3 right-3 z-10 bg-card/90"
      onClick={() => {
        overrideRef.current = !playing;
        preferenceRef.current?.();
      }}
    >{playing ? <Pause /> : <Play />}</Button>
  </>;
}