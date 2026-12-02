export type BeachKind = "palm" | "plant" | "balloon" | "boat";

// Several incommensurate frequencies prevent a short, repeated sway cycle.
export function beachWind(seconds: number, phase: number) {
  const rate = 0.63 + phase * 0.047;
  const breeze = Math.sin(seconds * rate + phase) * 0.55;
  const gust = Math.sin(seconds * 0.217 + phase * 1.9) * 0.3;
  const flutter = Math.sin(seconds * (1.47 + phase * 0.031) + phase * 2.7) * 0.15;
  return breeze + gust + flutter;
}

export function beachPose(kind: BeachKind, seconds: number, phase: number) {
  const wind = beachWind(seconds, phase);
  if (kind === "boat") {
    return {
      x: Math.sin(seconds * (0.19 + phase * 0.013) + phase) * 2.6,
      y: Math.sin(seconds * (1.08 + phase * 0.041) + phase) * 1.65 + wind * 0.45,
      angle: Math.sin(seconds * (0.87 + phase * 0.027) + phase * 1.3) * 0.018,
      bend: 0,
    };
  }
  if (kind === "balloon") {
    return {
      x: wind * 2.3,
      y: Math.sin(seconds * (0.71 + phase * 0.033) + phase * 1.7) * 1.5,
      angle: beachWind(seconds - 0.7, phase) * 0.045,
      bend: 0,
    };
  }
  return { x: 0, y: 0, angle: wind * (kind === "palm" ? 0.009 : 0.005), bend: wind * (kind === "palm" ? 5.8 : 3.7) };
}

export function waterDisplacement(seconds: number, x: number, y: number) {
  const depth = Math.max(0, Math.min(1, (y - 300) / 200));
  return {
    x: Math.sin(y * 0.065 - seconds * 0.83 + x * 0.007) * (0.5 + depth * 1.1),
    y: Math.sin(x * 0.026 + seconds * 0.67 + y * 0.04) * (0.35 + depth * 1.3),
  };
}