import { describe, expect, it } from "vitest";
import { localClockAngles } from "./local-clock";

describe("Guest wall clock", () => {
  it("uses device-local time including seconds instead of a fixed Brooklyn time", () => {
    expect(localClockAngles(new Date(2026, 11, 2, 15, 30, 30))).toEqual({
      hour: 105.25, minute: 183, second: 180,
    });
  });
});