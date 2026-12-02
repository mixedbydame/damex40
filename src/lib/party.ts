export type Waypoint = {
  id: "w1" | "w2" | "w3";
  num: string;
  name: string;
  time: string;
  start: string; // local ISO without zone
  end: string;
  venue: string;
  address: string;
  dress: string;
  lat: number;
  lng: number;
  x: number; // map position, 0-100
  y: number;
  capacity: number;
};

export const PARTY = {
  honoree: "Dame",
  age: 40,
  title: "Dame's 40th Expedition",
  dateLabel: "Saturday, January 29, 2028",
  year: 2028,
  month: 0, // January
  day: 29,
};

export type CelebrationDay = {
  day: number;
  date: string;
  weekday: string;
  title: string;
  venue: string | null;
  time: string | null;
  meetingPoint: string | null;
  mapsUrl?: string;
};

export const CELEBRATION_DAYS: CelebrationDay[] = [
  { day: 26, date: "2028-01-26", weekday: "Wednesday", title: "Boat day", venue: null, time: null, meetingPoint: null },
  { day: 28, date: "2028-01-28", weekday: "Friday", title: "OcoaBay Wine tour/day", venue: "OcoaBay", time: null, meetingPoint: null },
  { day: 29, date: "2028-01-29", weekday: "Saturday", title: "Birthday Celebration", venue: null, time: null, meetingPoint: null },
];

export const WAYPOINTS: Waypoint[] = [
  {
    id: "w1",
    num: "01",
    name: "Sunset Rooftop Basecamp",
    time: "7:00 PM",
    start: "20280129T190000",
    end: "20280129T210000",
    venue: "The Lookout Rooftop",
    address: "Venue address coming soon",
    dress: "Golden-hour linen & field jackets",
    lat: 40.7411,
    lng: -73.9897,
    x: 22,
    y: 58,
    capacity: 60,
  },
  {
    id: "w2",
    num: "02",
    name: "Main Expedition Dinner",
    time: "9:30 PM",
    start: "20280129T213000",
    end: "20280129T233000",
    venue: "Compass & Kettle",
    address: "Venue address coming soon",
    dress: "Smart explorer — earth tones",
    lat: 40.7265,
    lng: -73.9815,
    x: 55,
    y: 32,
    capacity: 40,
  },
  {
    id: "w3",
    num: "03",
    name: "Late-Night Lounge Outpost",
    time: "12:00 AM",
    start: "20280130T000000",
    end: "20280130T020000",
    venue: "The Lantern Lounge",
    address: "Venue address coming soon",
    dress: "Anything you can dance in",
    lat: 40.7183,
    lng: -73.9573,
    x: 80,
    y: 64,
    capacity: 50,
  },
];

export type WaypointId = Waypoint["id"];
export const WAYPOINT_IDS = WAYPOINTS.map((w) => w.id);

export function buildIcs(name: string, selected: WaypointId[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const events = WAYPOINTS.filter((w) => selected.includes(w.id)).map(
    (w) =>
      [
        "BEGIN:VEVENT",
        `UID:${w.id}-${stamp}@expedition`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${w.start}`,
        `DTEND:${w.end}`,
        `SUMMARY:${PARTY.title} — ${w.name}`,
        `LOCATION:${w.venue}`,
        `DESCRIPTION:Explorer: ${name}. Dress code: ${w.dress}`,
        "END:VEVENT",
      ].join("\r\n"),
  );
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Expedition//EN", ...events, "END:VCALENDAR"].join("\r\n");
}
