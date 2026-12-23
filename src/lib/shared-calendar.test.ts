import { describe, expect, it } from "vitest";
import { STATIC_EVENTS, attendanceForMode, dayAfter, eventIcs, eventsOnDate, googleCalendarUrl, normalizeInviteCode, outlookCalendarUrl, type SharedEvent } from "./shared-calendar";

const boat: SharedEvent = { id: "abc", date: "2028-01-26", title: "Boat day", time: null, venue: "Marina", meetingPoint: null, mapsUrl: null, note: null, calendar: "Family", myStatus: null, awaitingHost: false };

describe("guest limits", () => {
  it("lets a join-straight-away guest in at once", () => expect(attendanceForMode("join")).toBe("joined"));
  it("turns a must-ask guest's tap into a request for Dame", () => expect(attendanceForMode("request")).toBe("requested"));
  it("refuses a look-only guest", () => expect(attendanceForMode("view")).toBeNull());
  it("reads an invitation code however it is typed", () => expect(normalizeInviteCode(" abcd-2345 ")).toBe("ABCD2345"));
});

describe("events by date", () => {
  it("shows an event only on its own full date", () => {
    expect(eventsOnDate(STATIC_EVENTS, 2028, 0, 26).map((e) => e.title)).toEqual(["Boat day"]);
    expect(eventsOnDate(STATIC_EVENTS, 2027, 0, 26)).toEqual([]);
    expect(eventsOnDate(STATIC_EVENTS, 2028, 0, 27)).toEqual([]);
  });
});

describe("saving an event to a guest's own calendar", () => {
  it("ends an all-day event on the following day, across month and year ends", () => {
    expect(dayAfter("2028-01-26")).toBe("2028-01-27");
    expect(dayAfter("2028-02-29")).toBe("2028-03-01");
    expect(dayAfter("2027-12-31")).toBe("2028-01-01");
  });
  it("builds Google and Outlook links for the event's date", () => {
    expect(googleCalendarUrl(boat)).toContain("dates=20280126%2F20280127");
    expect(googleCalendarUrl(boat)).toContain("text=Boat+day");
    const outlook = new URL(outlookCalendarUrl(boat)).searchParams;
    expect([outlook.get("startdt"), outlook.get("enddt"), outlook.get("allday")]).toEqual(["2028-01-26", "2028-01-27", "true"]);
  });
  it("builds an Apple calendar file as an all-day event", () => {
    const ics = eventIcs(boat, new Date("2027-01-01T00:00:00Z"));
    expect(ics).toContain("DTSTART;VALUE=DATE:20280126");
    expect(ics).toContain("DTEND;VALUE=DATE:20280127");
    expect(ics).toContain("SUMMARY:Boat day");
    expect(ics).toContain("LOCATION:Marina");
  });
});
