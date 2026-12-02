import { describe, expect, it } from "vitest";
import { invitationMonth } from "./beach-calendar";

describe("Birthday calendar", () => {
  it("highlights Saturday January 29, 2028 in a complete January", () => {
    expect(invitationMonth()).toEqual({ firstWeekday: 6, days: 31, selectedDay: 29, year: 2028 });
    expect(new Date(2028, 0, 29).getDay()).toBe(6);
  });
});