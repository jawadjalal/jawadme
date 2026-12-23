"use client";
import { ACCENT } from "@/lib/accent";



import { track } from "@/lib/track";
import { BOOK } from "./felt/copy";

type Fn = (...args: unknown[]) => void;
type Queue = Fn & { q: unknown[] };
type Cal = Queue & { ns: Record<string, Queue>; loaded?: boolean };

export const CAL_LINK = new URL(BOOK).pathname.replace(/^\//, "");
export const NS = "call";
export const THEME = {
  theme: "light",
  layout: "month_view",
  styles: { branding: { brandColor: ACCENT.paper } },
  cssVarsPerTheme: {
    light: { "cal-brand": ACCENT.paper, "cal-brand-emphasis": "#0b0b0b", "cal-brand-text": "#f8e3c2", "cal-bg": "#e6e5e1", "cal-bg-muted": "#dcdbd6", "cal-bg-emphasis": "#d6d5d0", "cal-bg-subtle": "#dcdbd6", "cal-border": "#c9c8c2", "cal-border-emphasis": "#0b0b0b", "cal-border-subtle": "#d6d5d0", "cal-border-booker": "#c9c8c2", "cal-text": "#0b0b0b", "cal-text-emphasis": "#0b0b0b", "cal-text-subtle": "#66655f", "cal-text-muted": "#66655f" },
    // /cal's dark calendar, in the home page's tokens
    dark: { "cal-brand": "#ededef", "cal-brand-emphasis": "#ffffff", "cal-brand-text": "#0a0a0b", "cal-bg": "#0a0a0b", "cal-bg-muted": "#151517", "cal-bg-emphasis": "#1b1b1e", "cal-bg-subtle": "#151517", "cal-border": "#232326", "cal-border-emphasis": "#ededef", "cal-border-subtle": "#1b1b1e", "cal-border-booker": "#1b1b1e", "cal-text": "#ededef", "cal-text-emphasis": "#ffffff", "cal-text-subtle": "#a4a4aa", "cal-text-muted": "#8b8b92" },
  },
} as const;

/** The jawad jalal modals' calendar: white, one tone step off it for the day cells, brand blue. Its own namespace, so the site's light theme is untouched. */
export const MODAL_NS = "callm";
export const MODAL_THEME = {
  ...THEME,
  styles: { branding: { brandColor: "#1E50FF" } },
  cssVarsPerTheme: {
    light: { "cal-brand": "#1E50FF", "cal-brand-emphasis": "#0F2FB3", "cal-brand-text": "#ffffff", "cal-bg": "#FFFFFF", "cal-bg-muted": "#F4F4F5", "cal-bg-emphasis": "#E9EAEE", "cal-bg-subtle": "#F4F4F5", "cal-border": "#E4E5E8", "cal-border-emphasis": "#0A0A0B", "cal-border-subtle": "#E4E5E8", "cal-border-booker": "#E4E5E8", "cal-text": "#0A0A0B", "cal-text-emphasis": "#0A0A0B", "cal-text-subtle": "#6E7178", "cal-text-muted": "#6E7178" },
    dark: THEME.cssVarsPerTheme.dark,
  },
} as const;

/** A channel tag from a query string or a caller: lower-case letters, digits and dashes, else "direct". */
export function cleanSrc(v: string | null | undefined) {
  return v && /^[a-z0-9-]{1,40}$/.test(v) ? v : "direct";
}

/** The embed config for one channel. */
export const calConfig = (src: string) => ({ layout: THEME.layout, theme: THEME.theme, src, "metadata[src]": src });

let current = "direct";

export const trackBooking = (event: "book_open" | "booked", src: string) => track(event, { src });

/** Cal.com's documented loader, typed: calls queue until embed.js arrives and replays them. */
export function loadCal(): Cal {
  const w = window as unknown as { Cal?: Cal };
  if (w.Cal) return w.Cal;
  const queue = (): Queue => {
    const f = ((...a: unknown[]) => {
      f.q.push(a);
    }) as Queue;
    f.q = [];
    return f;
  };
  const cal = ((...ar: unknown[]): void => {
    if (!cal.loaded) {
      const s = document.createElement("script");
      s.src = "https://app.cal.com/embed/embed.js";
      s.async = true;
      document.head.appendChild(s);
      cal.loaded = true;
    }
    if (ar[0] === "init" && typeof ar[1] === "string") {
      const name = ar[1];
      cal.ns[name] = cal.ns[name] || queue();
      cal.ns[name].q.push(ar);
      cal.q.push(["initNamespace", name]);
      return;
    }
    cal.q.push(ar);
  }) as unknown as Cal;
  cal.q = [];
  cal.ns = {};
  w.Cal = cal;
  return cal;
}

/** The "call" namespace (or the modal one), set up once per page with its theme and the booked event. */
const wired: Record<string, boolean> = {};
export function calApi(src: string, modal = false) {
  current = src;
  const Cal = loadCal();
  const ns = modal ? MODAL_NS : NS;
  if (!wired[ns]) {
    wired[ns] = true;
    Cal("init", ns, { origin: "https://cal.com" });
    const api = Cal.ns[ns];
    api("ui", { hideEventTypeDetails: true, ...(modal ? MODAL_THEME : THEME) });
    api("on", { action: "bookingSuccessfulV2", callback: () => trackBooking("booked", current) });
  }
  return Cal.ns[ns];
}

export const openBooking = (src: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  trackBooking("book_open", src);
};

/** The link every CTA uses: /cal with its channel. */
export const callHref = (src: string) => `/cal?src=${src}`;
