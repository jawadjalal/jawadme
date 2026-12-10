// Inter, the one family of the jawad jalal pages.
import localFont from "next/font/local";

export const inter = localFont({
  src: [{ path: "../../fonts/Inter-300_700.woff2", weight: "300 700", style: "normal" }],
  variable: "--f-jj",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
