import { useSyncExternalStore } from "react";
export const useMedia = (q: string) =>
  useSyncExternalStore((f) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(q).matches, () => false);
/** A phone, or not, or null while nobody can tell: on the server, and until the page has been picked up. */
export const usePhone = () => useSyncExternalStore<boolean | null>((f) => { const m = matchMedia("(max-width: 760px)"); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia("(max-width: 760px)").matches, () => null);
