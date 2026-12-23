// Small drawn things: the glyphs in toolbars and menus, the pigeon, the traffic lights.

const G = {
  search: "M7.1 2.2c2.8-.1 4.9 2 4.8 4.7 0 2.8-2.1 4.9-4.8 4.9-2.8 0-4.9-2.2-4.8-4.9 0-2.6 2.1-4.6 4.8-4.7M10.7 10.4l3.4 3.5",
  control: "M4.6 2.6h6.7c3.6.2 3.5 4.9 0 5H4.7c-3.4-.1-3.5-4.8-.1-5M4.7 9h6.6c3.6 0 3.5 4.8 0 4.9H4.6C1.2 13.9 1.2 9.1 4.7 9M4.8 4.1c1.4 0 1.4 2.1 0 2.1s-1.4-2.1 0-2.1M11.2 10.4c1.4 0 1.4 2.1 0 2.1s-1.4-2.1 0-2.1",
  pen: "M2.4 13.7l.9-3.6 7.7-7.7c1.5-1 3.3.9 2.4 2.4l-7.7 7.8-3.3 1.1M9.5 3.9l2.5 2.5",
  back: "M10.2 2.7 5 8l5.3 5.2",
  fwd: "M5.8 2.7 11 8l-5.3 5.2",
  grid: "M2.5 2.6h4.3v4.2H2.6zM9.3 2.5h4.1v4.3H9.2zM2.5 9.3h4.3v4.1H2.6zM9.2 9.2h4.3v4.2H9.3z",
  list: "M2.4 4.1h.4M5.4 4h8.2M2.4 8h.4M5.4 8.1h8.2M2.4 12h.4M5.4 12h8.2",
  gallery: "M2.6 2.8h10.8v6.7H2.5zM2.6 12.6h2.1M6.9 12.7H9M11.2 12.6h2.2",
  close: "M3.6 3.5l8.8 9M12.5 3.6l-9 8.8",
  plus: "M8 2.8v10.4M2.8 8h10.5",
  out: "M6.2 3.6H3.1v9.3h9.3V9.8M9 2.8h4.3v4.3M13 3.1 7.4 8.7",
  info: "M8 1.9c3.4 0 6.1 2.6 6.1 6.1S11.4 14.1 8 14.1 1.9 11.4 1.9 8 4.6 1.9 8 1.9M8 7.3v3.6M8 4.9v.2",
  arrow: "M3 2.4 12.7 8 8.4 9.1 6.2 13z",
  hand: "M4.8 8.6V4.4c0-1.2 1.6-1.2 1.6 0V3.2c0-1.2 1.7-1.2 1.7 0v1c0-1.2 1.6-1.1 1.6 0v1c0-1 1.6-1 1.6.1v4.3c0 2.6-1.6 4.4-3.9 4.4-2 0-3-1-4-2.7L2.6 9.1c-.5-1 .7-1.7 1.4-.9z",
  send: "M8 13.4V2.9M3.4 7.3 8 2.7l4.6 4.7",
  sun: "M8 5.1c3.9 0 3.9 5.8 0 5.8s-3.9-5.8 0-5.8M8 1.4v1.5M8 13.2v1.4M1.4 8h1.4M13.2 8h1.4M3.4 3.3l1 1M11.7 11.6l1 1M12.7 3.4l-1 1M4.4 11.6l-1 1.1",
  moon: "M12.9 9.8C9.1 11.3 5 7.6 6.2 3.1 2.9 4.3 1.9 8.2 3.9 11c2.3 3.1 7.2 2.6 9-1.2z",
  rain: "M4.4 8.9c-2.8-.2-2.8-3.8-.1-4 .8-3 5.3-3.1 6.2-.1 3.6-.3 3.7 4 .7 4.1M5 11.1l-.8 2.4M8.2 11l-.8 2.5M11.4 11.1l-.8 2.4",
  cloud: "M4.4 11.9c-3-.2-3-4.3-.1-4.5.8-3.6 5.5-3.6 6.4-.4 3.7-.3 3.8 4.7.6 4.9z",
  folder: "M1.9 12.9V3.6h4l1.3 1.5h6.9v7.8z",
  doc: "M3.4 1.9h6l3.3 3.2v9H3.4zM9.2 2v3.3h3.4",
  bin: "M3 4.5h10M6.2 4.3V2.6h3.6v1.7M4.1 4.6l.7 9h6.5l.7-9",
  tick: "M2.9 8.6l3.3 3.6 7-8.5",
  fold: "M2.2 5.4 8 11.1l5.8-5.8",
  side: "M2.1 3h11.8v10H2.1zM6 3.1v9.8",
  gear: "M8 5.6c3.2 0 3.2 4.8 0 4.8S4.8 5.6 8 5.6M8 1.6v2M8 12.4v2M1.6 8h2M12.4 8h2M3.5 3.5l1.4 1.4M11.1 11.1l1.4 1.4M12.5 3.5l-1.4 1.4M4.9 11.1l-1.4 1.4",
} as const;
export type GlyphName = keyof typeof G;
export function Glyph({ n, s = 16, w = 1.35 }: { n: GlyphName; s?: number; w?: number }) {
  return (
    <svg className="glyph" width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={G[n]} />
    </svg>
  );
}

export function Pigeon({ s = 17 }: { s?: number }) {
  return (
    <svg className="glyph" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M1.6 18.9c2.3-1.5 4.7-3.4 6.4-5.6 1.5-3 3.9-4.2 5.6-5.3.3-2.9 1.7-5 4.2-5 1.8 0 3 1.1 3.3 2.6l2.1 1.1-2.2.7c-.2 1.5.4 2.9.2 5-.4 3.3-2.7 5.5-5.8 6l.3 2.7h1.5v1h-2.6l-.4-3.5h-1.3l.2 2.5h1.5v1h-2.6l-.4-3.6c-1.3-.1-2.5-.4-3.5-.8-2 1-4.2 1.5-6.1 1.9z" />
      <path fill="none" stroke="var(--paper)" strokeWidth="1.1" strokeLinecap="round" d="M9.2 14.7c2.4.6 4.7.1 6.4-1.700M18.3 5.7v.1" />
    </svg>
  );
}

/** The three lights: a circle and one quick go with a coloured pencil, the only colour in the furniture. */
const SCRIBBLE = ["M2.6 6.9 6.5 2.500M2.9 9.3 9.2 2.900M5 10.2l5.3-5.400M8 10l2.2-2.3", "M2.5 6.3 5.8 2.700M2.8 8.9l6-6.300M4.5 10.3l6-6M7.5 10.3l2.9-3", "M2.6 7.2 7 2.500M3 9.5 9.5 3.100M5.3 10.3l5.2-5.200M8.3 9.9l1.9-2"];
const MARK = ["M4.3 4.4l4.3 4.300M8.7 4.3 4.3 8.7", "M3.9 6.5h5.2", "M6.5 3.9v5.200M3.9 6.5h5.2"];
export function Light({ i }: { i: 0 | 1 | 2 }) {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" strokeLinecap="round" aria-hidden="true">
      <path className="lt-fill" d="M6.5 1.3c3 0 5.2 2.2 5.2 5.2s-2.2 5.2-5.2 5.2-5.2-2.2-5.2-5.2 2.2-5.2 5.2-5.2" />
      <path className="lt-hatch" d={SCRIBBLE[i]} strokeWidth="2" />
      <path className="lt-ring" d="M6.3 1.2c3-.1 5.4 2.2 5.5 5.2 0 3-2.2 5.4-5.2 5.4-3.1 0-5.4-2.2-5.4-5.2 0-2.9 2.1-5.2 5.1-5.3l.8.1" strokeWidth="1.1" />
      <path className="lt-mark" d={MARK[i]} strokeWidth="1.4" />
    </svg>
  );
}
