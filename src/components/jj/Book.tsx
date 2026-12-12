"use client";

import { trackBooking } from "@/components/cal";
import { BOOK } from "@/components/felt/copy";

/** Book a call: straight to his cal.com page in a new tab, counted as book_open with where it was clicked. */
export function Book({ src, className, onGo }: { src: string; className?: string; onGo?: () => void }) {
  return (
    <a
      href={BOOK}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => {
        trackBooking("book_open", src);
        onGo?.();
      }}
    >
      Book a call
    </a>
  );
}
