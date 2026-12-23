// Where the sun is over London, from the date and the hour. Good to a few minutes, which is all a drawing needs.

const RAD = Math.PI / 180;

/** The hour in London, as a decimal, and how far its clocks are ahead of the sun's. */
export function london(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", hour: "numeric", minute: "numeric", day: "numeric" }).formatToParts(d).map((x) => [x.type, +x.value]));
  const hour = p.hour + p.minute / 60, utc = d.getUTCHours() + d.getUTCMinutes() / 60;
  return { hour, ahead: Math.round((hour - utc + 24) % 24) % 24, day: p.day };
}

/** Degrees above the horizon at an hour of the day. */
export function height(hour: number, ahead = 0, d = new Date()) {
  const n = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const tilt = -23.44 * Math.cos(((n + 10) / 365) * 2 * Math.PI) * RAD, lat = 51.5 * RAD;
  return Math.asin(Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos((hour - ahead - 12) * 15 * RAD)) / RAD;
}
export const isNight = (hour: number, ahead = 0) => height(hour, ahead) < -1;

/** First light and last light, to the quarter hour. */
export function edges(ahead = 0) {
  let up = 12 + ahead, down = 12 + ahead;
  while (up > 0 && !isNight(up, ahead)) up -= 0.05;
  while (down < 24 && !isNight(down, ahead)) down += 0.05;
  return { up, down };
}
export const clock = (h: number) => `${String(Math.floor(((h % 24) + 24) % 24)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60 + 1e-6)).padStart(2, "0")}`;
