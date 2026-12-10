"use client";

export type ModalKind = "book" | "ambitious" | "yc";

/** Opens one of the call modals from anywhere on the page. The host listens; #book, #ambitious-call and #yc deep-link. */
export const HASH: Record<ModalKind, string> = { book: "#book", ambitious: "#ambitious-call", yc: "#yc" };

export function openModal(kind: ModalKind) {
  window.dispatchEvent(new CustomEvent<ModalKind>("jj:open", { detail: kind }));
}
