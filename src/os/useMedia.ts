import { useSyncExternalStore } from "react";
export const useMedia = (q: string) =>
  useSyncExternalStore((f) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(q).matches, () => false);
/** A phone held either way up. The same rule is in os.css. */
const PHONE = "(max-width: 760px), (max-height: 500px) and (pointer: coarse)";
/** A phone, or not, or null while nobody can tell: on the server, and until the page has been picked up. */
export const usePhone = () => useSyncExternalStore<boolean | null>((f) => { const m = matchMedia(PHONE); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(PHONE).matches, () => null);
