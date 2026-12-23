import { useSyncExternalStore } from "react";
export const useMedia = (q: string) =>
  useSyncExternalStore((f) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(q).matches, () => false);
