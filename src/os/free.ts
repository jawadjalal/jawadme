// The next free slot, in words. Slots come from Cal.com when the page is built and every half hour after.
import type { Booking } from "@/components/felt/booking";

const day = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);

export function nextFree({ slots }: Booking, now: Date) {
  const s = slots.find((x) => +new Date(x.iso) > +now + 5 * 60_000);
  if (!s) return null;
  const at = day(new Date(s.iso));
  return `${at === day(now) ? "today" : at === day(new Date(+now + 864e5)) ? "tomorrow" : s.day.replace(/ \w+$/, "")} at ${s.time}`;
}
