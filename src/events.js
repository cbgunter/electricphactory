// Season data for the landing page. To roll to a new season, bump SEASON and
// replace the arrays below. Dates are "MON D" strings; the year is SEASON.

export const SEASON = 2026;
// Shown while a season is over and the next schedule isn't posted yet.
export const NEXT_SCHEDULE_NOTE = "The 2027 schedule is coming in January.";

export const teamEvents = [
  { date: "MAR 22", name: "Opening Event at Town & Country", format: "Two-Man Scramble", hang: "March Madness at Farmers & Bankers Brewing", tag: "Team" },
  { date: "APR 12", name: "Magnolias & Makefield Madness", format: "Two-Man Alternate Shot", hang: "Masters Watch Party at Makefield Public House", tag: "Team" },
  { date: "MAY 30", name: "Rumble at the Rock (Manor)", format: "Two-Man Best Ball", hang: "TBD", tag: "Team" },
  { date: "JUN 13", name: "The Gamble at Jeffersonville", format: "Two-Man 20 Ball", hang: "Burgess Restaurant", tag: "Team" },
];

export const indivEvents = [
  { date: "APR 25", name: "The Battle at Broad Run", format: "Individual Quota", hang: "TBD", tag: "Individual" },
  { date: "MAY 3", name: "The Tussle at Glen Mills", format: "Individual Quota", hang: "TBD", tag: "Individual" },
  { date: "MAY 16", name: "PGA Pick 'Em at Paxon Hollow", format: "Pick-a-Pro + PGA Championship", hang: "Watch Party at Anthony's", tag: "Individual" },
  { date: "JUN 28", name: "The EP Open at Wyncote", format: "Pick-a-Pro + U.S. Open", hang: "Watch Party at The Terrace", tag: "Individual" },
];

export const specialEvents = [
  { date: "JUL", name: "The Steeplechase", sub: "Annual Roost Major at Jeffersonville — Regional Team selection, open to the public" },
  { date: "AUG 1–2", name: "Northeast Regionals", sub: "Bethpage Yellow & Green vs. RACDG NYC, Charm City, Boston Tee Party" },
  { date: "OCT 2", name: "Roost Club Championship", sub: "Sweetens Cove, Tennessee — Regional winners compete for eternal glory" },
  { date: "FALL", name: "EP Ryder Cup", sub: "Foursomes, four-ball, and singles over a full weekend" },
];

const MONTHS = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };

// Last day of an event, as a Date. "AUG 1–2" -> Aug 2. Returns null for vague dates ("FALL").
export function eventEnd(date, season = SEASON) {
  const [mon, day] = date.split(" ");
  if (!(mon in MONTHS) || !day) return null;
  const lastDay = parseInt(day.split("–").pop(), 10);
  return new Date(season, MONTHS[mon], lastDay, 23, 59, 59);
}

export function isPast(date, now = new Date()) {
  const end = eventEnd(date);
  return end ? end < now : false;
}

// Dated scored events, earliest first.
export const allEvents = [...teamEvents, ...indivEvents].sort(
  (a, b) => eventEnd(a.date) - eventEnd(b.date)
);

// The season, including the fall specials, is considered finished from Nov 1.
export function isSeasonOver(now = new Date()) {
  return now >= new Date(SEASON, 10, 1);
}
