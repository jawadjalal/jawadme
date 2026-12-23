import localFont from "next/font/local";

/** On a Mac the system face sets everything, and it should: this is a Mac. Everyone else gets Inter. */
export const ui = localFont({ src: [{ path: "../fonts/Inter-300_700.woff2", weight: "300 700", style: "normal" }], variable: "--f-ui", display: "swap", preload: false });
/** Shantell Sans, for what is written by hand. SIL OFL, licence in src/fonts. */
export const hand = localFont({ src: [{ path: "../fonts/ShantellSans-500.woff2", weight: "500", style: "normal" }], variable: "--f-hand", display: "swap", preload: false, fallback: ["system-ui", "sans-serif"] });
