// Hanken Grotesk, the one family of the jawad jalal pages (SIL OFL, src/fonts/OFL-HankenGrotesk.txt).
import localFont from "next/font/local";

export const inter = localFont({
  src: [{ path: "../../fonts/HankenGrotesk-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--f-jj",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
