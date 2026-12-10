"use client";

import { openModal, type ModalKind } from "./open";

export function Open({ kind, className, children }: { kind: ModalKind; className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => openModal(kind)}>
      {children}
    </button>
  );
}
