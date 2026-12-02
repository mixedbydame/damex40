import { describe, expect, it } from "vitest";
import { CELEBRATION_DAYS } from "./party";

describe("Confirmed celebration dates", () => {
  it("schedules Boat day on January 26, 2028 with its location still TBD", () => {
    expect(CELEBRATION_DAYS.find(event => event.title === "Boat day")).toMatchObject({ day: 26, date: "2028-01-26", weekday: "Wednesday", venue: null, meetingPoint: null });
  });
  it("schedules OcoaBay Wine tour/day on January 28, 2028", () => {
    expect(CELEBRATION_DAYS.find(event => event.title === "OcoaBay Wine tour/day")).toMatchObject({ day: 28, date: "2028-01-28", weekday: "Friday", venue: "OcoaBay" });
  });
  it("schedules Birthday Celebration on January 29, 2028", () => {
    expect(CELEBRATION_DAYS.find(event => event.title === "Birthday Celebration")).toMatchObject({ day: 29, date: "2028-01-29", weekday: "Saturday" });
  });
});