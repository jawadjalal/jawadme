"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Left and right step through the pieces. */
export function Keys({ prev, next }: { prev: string; next: string }) {
  const router = useRouter();
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key === "ArrowLeft") router.push(prev);
      if (e.key === "ArrowRight") router.push(next);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [router, prev, next]);
  return null;
}
