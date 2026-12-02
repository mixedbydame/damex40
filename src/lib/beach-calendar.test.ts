import { describe, expect, it } from "vitest";
import { invitationMonth, selectedCalendarEvent } from "./beach-calendar";

describe("Birthday calendar", () => {
  it("shows no event before a date is selected", () => {
    expect(selectedCalendarEvent(null)).toBeNull();
  });
  it("returns only the selected date's event", () => {
    expect(selectedCalendarEvent(26)?.date).toBe("2028-01-26");
    expect(selectedCalendarEvent(28)?.date).toBe("2028-01-28");
    expect(selectedCalendarEvent(29)?.date).toBe("2028-01-29");
    expect(selectedCalendarEvent(27)).toBeNull();
  });
  it("highlights Saturday January 29, 2028 in a complete January", () => {
    expect(invitationMonth()).toEqual({ firstWeekday: 6, days: 31, selectedDay: 29, year: 2028 });
    expect(new Date(2028, 0, 29).getDay()).toBe(6);
  });
});