import { describe, expect, it } from "vitest";
import { currentCalendarMonth, invitationMonth, selectedCalendarEvent, shiftCalendarMonth } from "./beach-calendar";

describe("Life events calendar", () => {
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
  it("starts at the visitor's local current month and year", () => {
    expect(currentCalendarMonth(new Date(2026, 11, 23, 15, 42))).toEqual({ year: 2026, month: 11 });
    expect(currentCalendarMonth(new Date(2029, 5, 1))).toEqual({ year: 2029, month: 5 });
  });
  it("browses ahead across years and can return to the previous month", () => {
    expect(shiftCalendarMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftCalendarMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftCalendarMonth({ year: 2026, month: 11 }, 13)).toEqual({ year: 2028, month: 0 });
  });
  it("calculates the viewed month's grid, including leap years", () => {
    expect(invitationMonth(2028, 1)).toMatchObject({ days: 29, firstWeekday: 2 });
    expect(invitationMonth(2027, 1)).toMatchObject({ days: 28, firstWeekday: 1 });
  });
  it("shows events only on their actual month and year", () => {
    expect(selectedCalendarEvent(26, 2028, 0)?.title).toBe("Boat day");
    expect(selectedCalendarEvent(26, 2026, 11)).toBeNull();
    expect(selectedCalendarEvent(26, 2027, 0)).toBeNull();
    expect(selectedCalendarEvent(26, 2028, 1)).toBeNull();
  });
});