// Hanken Grotesk sets the pages; Shantell Sans (a marker hand by the artist Shantell Martin) is Jawad talking in the
// margin. Both SIL OFL, licences in src/fonts.
import localFont from "next/font/local";

export const inter = localFont({
  src: [{ path: "../../fonts/HankenGrotesk-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--f-jj",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const hand = localFont({
  src: [{ path: "../../fonts/ShantellSans-wght.woff2", weight: "300 800", style: "normal" }],
  variable: "--f-hand",
  display: "swap",
  preload: false,
  fallback: ["Comic Sans MS", "cursive"],
});
