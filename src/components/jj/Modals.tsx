"use client";

// The three call modals. Book a call is the plain one; the ambitious one is the same calendar framed for the
// /ambitious page; the YC one pitches hypJam's offer first and swaps to the calendar on Book a call.
// Any button calls openModal(kind); #book, #ambitious-call and #yc open them from a link.

import { useCallback, useEffect, useRef, useState } from "react";
import { CalInline } from "@/components/ds/CalInline";
import { YC } from "@/content/jj";
import { IDENTITY } from "@/lib/profile";
import { HASH, type ModalKind } from "./open";

const KINDS = Object.keys(HASH) as ModalKind[];
const fromHash = () => KINDS.find((k) => HASH[k] === location.hash) ?? null;

export function Modals() {
  const [kind, setKind] = useState<ModalKind | null>(null);
  const [ycBook, setYcBook] = useState(false);
  const last = useRef<Element | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const open = useCallback((k: ModalKind) => {
    last.current = document.activeElement;
    setYcBook(false);
    setKind(k);
    if (location.hash !== HASH[k]) history.replaceState(null, "", HASH[k]);
  }, []);
  const close = useCallback(() => {
    setKind(null);
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (last.current instanceof HTMLElement) last.current.focus();
  }, []);

  useEffect(() => {
    const k = fromHash();
    if (k) open(k);
    const onOpen = (e: Event) => open((e as CustomEvent<ModalKind>).detail);
    const onHash = () => {
      const h = fromHash();
      if (h) open(h);
    };
    addEventListener("jj:open", onOpen);
    addEventListener("hashchange", onHash);
    return () => {
      removeEventListener("jj:open", onOpen);
      removeEventListener("hashchange", onHash);
    };
  }, [open]);

  useEffect(() => {
    if (!kind) return;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [kind, close]);

  if (!kind) return null;
  const label = kind === "yc" ? "hypJam for YC" : kind === "ambitious" ? "For ambitious people" : "Book a call";
  const booking = kind !== "yc" || ycBook;

  return (
    <div className="md" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={"mb mb-" + kind + (booking ? " is-book" : "")} role="dialog" aria-modal="true" aria-labelledby="md-h">
        <div className="mq">
          <div className="mtop">
            <span>{label}</span>
            <button ref={closeRef} type="button" className="mx" onClick={close} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          {kind === "yc" && !ycBook ? <YcOffer onBook={() => setYcBook(true)} /> : <Booking kind={kind} />}
        </div>
        <Aside kind={kind} booking={booking} />
      </div>
    </div>
  );
}

function Booking({ kind }: { kind: ModalKind }) {
  const head =
    kind === "ambitious"
      ? { h: "Tell me what you're building.", p: "Bring the hard part. I'll tell you what I'd do." }
      : kind === "yc"
        ? { h: "Book a call about hypJam.", p: "Put " + YC.code + " in the booking note and the 10% is yours." }
        : { h: "Book a call.", p: "15 minutes on video. Pick a time." };
  return (
    <div className="mbody">
      <h3 id="md-h">{head.h}</h3>
      <p className="lede">{head.p}</p>
      <div className="calwrap">
        <CalInline email={IDENTITY.email} theme="light" tag={kind === "book" ? "home" : kind} />
      </div>
      <p className="mail">
        Or email <a href={"mailto:" + IDENTITY.email}>{IDENTITY.email}</a>
      </p>
    </div>
  );
}

function YcOffer({ onBook }: { onBook: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(YC.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="mbody yc">
      <h3 id="md-h">Are you a YC founder?</h3>
      <p className="lede">hypJam gets creators posting about your product. YC companies get 10% off.</p>
      <ul className="pts">
        {YC.points.map((p) => (
          <li key={p}>
            <svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 5.2l2 2 4-4.2" stroke="currentColor" strokeWidth="1.3" fill="none" />
            </svg>
            {p}
          </li>
        ))}
      </ul>
      <div className="code">
        <span className="k">Your code</span>
        <span className="v">{YC.code}</span>
        <span className="n">Put it in your booking note.</span>
      </div>
      <div className="mfoot">
        <button type="button" className="btn sec" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy " + YC.code}
        </button>
        <button type="button" className="btn pri" onClick={onBook}>
          Book a call
        </button>
      </div>
    </div>
  );
}

function Aside({ kind, booking }: { kind: ModalKind; booking: boolean }) {
  if (kind === "yc" && !booking)
    return (
      <aside className="mp mp-yc">
        <span className="gr" />
        <img className="shot" src="/jj/panels/hj-botcheck.jpg" alt="hypJam's bot check, with sample data" />
        <p className="cap">Every post gets a bot check before anyone is paid.</p>
        <img className="wm" src="/jj/hypjam-white.svg" alt="hypJam" />
      </aside>
    );
  const rows =
    kind === "ambitious"
      ? [["You", "Building something"], ["Bring", "Where it's stuck"], ["You leave with", "What I'd do"]]
      : [["Length", "15 minutes"], ["Where", "Video"], ["With", "Jawad Jalal"]];
  return (
    <aside className="mp">
      <span className="gr" />
      <img className="face" src="/design/jawad-memoji.webp" alt="" width={56} height={56} />
      <h4>{kind === "ambitious" ? "Ambitious people only" : "Jawad Jalal"}</h4>
      <ul>
        {rows.map(([k, v]) => (
          <li key={k}>
            <span>{k}</span>
            <span>{v}</span>
          </li>
        ))}
      </ul>
      <p className="sig">Founder of hypJam. 15, in London.</p>
    </aside>
  );
}
