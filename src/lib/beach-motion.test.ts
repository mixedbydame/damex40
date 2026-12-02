import { describe, expect, it } from "vitest";
import { beachPose, waterDisplacement } from "./beach-motion";

describe("independent natural beach motion", () => {
  it("palms can bend in opposite directions in the same breeze", () => {
    const palms = [0.3, 2.7, 4.9, 1.6, 5.2, 3.4].map(phase => beachPose("palm", 10, phase).bend);
    expect(palms.some(bend => bend > 0)).toBe(true);
    expect(palms.some(bend => bend < 0)).toBe(true);
    expect(new Set(palms).size).toBe(6);
  });
  it("all three balloons have independent, bounded motion", () => {
    const poses = [0.9, 3.5, 5.4].map(phase => beachPose("balloon", 12, phase));
    expect(new Set(poses.map(pose => pose.angle)).size).toBe(3);
    for (const pose of poses) expect(Math.abs(pose.angle)).toBeLessThanOrEqual(0.045);
  });
  it("the two boats do not bob and rock in lockstep", () => {
    const left = beachPose("boat", 7, 1.1);
    const right = beachPose("boat", 7, 4.3);
    expect(left.y).not.toBe(right.y);
    expect(left.angle).not.toBe(right.angle);
  });
  it("water varies across the bay and evolves with time", () => {
    const start = waterDisplacement(0, 400, 400);
    expect(waterDisplacement(3, 400, 400)).not.toEqual(start);
    expect(waterDisplacement(0, 600, 450)).not.toEqual(start);
  });
});