// The 15 minute call's real state, read from Cal.com's public API when the page is built and every 30 minutes after:
// its length, where it happens, and the next free slots this week. Falls back to the plain link if Cal is down.
import BOOKING from "@/content/booking.json";
import { BOOK } from "./copy";

export type Booking = { minutes: number; where: "meet" | "video"; /** how many minutes ahead a call has to be booked */ notice: number; /** the first of each day */ slots: Slot[]; /** the next few, one after another */ soon: Slot[]; /** no calls before this day, yyyy-mm-dd, while he is away */ from?: string };
export type Slot = { iso: string; day: string; time: string };

const [USER, EVENT] = new URL(BOOK).pathname.slice(1).split("/");
const FALLBACK: Booking = { minutes: 15, where: "video", notice: 120, slots: [], soon: [], from: BOOKING.from };

export async function getBooking(): Promise<Booking> {
  try {
    const now = new Date(), away = new Date(`${BOOKING.from || "2000-01-01"}T00:00:00Z`), start = away > now ? away : now, end = new Date(start.getTime() + 7 * 864e5);
    const d = (x: Date) => x.toISOString().slice(0, 10);
    const opt = { next: { revalidate: 1800 } } as RequestInit;
    const [ev, sl] = await Promise.all([
      fetch(`https://api.cal.com/v2/event-types?username=${USER}&eventSlug=${EVENT}`, { ...opt, headers: { "cal-api-version": "2024-06-14" } }).then((r) => r.json()),
      fetch(`https://api.cal.com/v2/slots?eventTypeSlug=${EVENT}&username=${USER}&start=${d(start)}&end=${d(end)}&timeZone=Europe/London`, { ...opt, headers: { "cal-api-version": "2024-09-04" } }).then((r) => r.json()),
    ]);
    const e = Array.isArray(ev?.data) ? ev.data[0] : ev?.data;
    const where = JSON.stringify(e?.locations ?? "").includes("google-meet") ? "meet" : "video";
    const all: string[] = Object.values((sl?.data ?? {}) as Record<string, { start: string }[]>).flat().map((s) => s.start);
    const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
    const time = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Europe/London" });
    const said = (iso: string): Slot => ({ iso, day: day.format(new Date(iso)), time: time.format(new Date(iso)).replace(":00", "").replace(" ", "") });
    const ahead = all.filter((iso) => new Date(iso) > start);
    // one slot per day, the first, so the chips read as days to pick from
    const seen = new Set<string>();
    const slots = ahead.filter((iso) => (seen.has(iso.slice(0, 10)) ? false : (seen.add(iso.slice(0, 10)), true))).slice(0, 4).map(said);
    return { minutes: e?.lengthInMinutes ?? 15, where, notice: e?.minimumBookingNotice ?? 120, slots, soon: ahead.slice(0, 8).map(said), from: BOOKING.from };
  } catch {
    return FALLBACK;
  }
}

/** A booking link that opens Cal on the slot's day. */
export const dayLink = (iso: string) => `${BOOK}?date=${iso.slice(0, 10)}&month=${iso.slice(0, 7)}`;
