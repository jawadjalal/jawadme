"use client";

// The 15 minute event inline, through Cal's own embed so its ui settings apply. The ?src= tag rides into the config.
// Its box keeps the calendar's height from the first paint and a still ink plate with the call's name holds the space
// until Cal reports ready. If it has not loaded after 15 s (blocked, offline) the booking link and the email take its place.

import { useEffect, useRef, useState } from "react";
import { CAL_LINK, calApi, calConfig, cleanSrc } from "@/components/cal";

export function CalInline({ email, theme, tag }: { email: string; theme?: "light" | "dark"; tag?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [src, setSrc] = useState("direct");
  useEffect(() => {
    const el = host.current;
    if (!el || el.childElementCount) return;
    const src = cleanSrc(new URLSearchParams(location.search).get("src") ?? tag);
    setSrc(src);
    const api = calApi(src, theme === "light");
    api("inline", { elementOrSelector: el, calLink: CAL_LINK, config: theme ? { ...calConfig(src), theme } : calConfig(src) });
    api("on", { action: "linkReady", callback: () => setState("ready") });
    api("on", { action: "linkFailed", callback: () => setState("failed") });
    const t = window.setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), 15000);
    return () => window.clearTimeout(t);
  }, [theme, tag]);
  return (
    <div className="cal-box" data-state={state}>
      <div ref={host} className="cal-host" />
      {state === "loading" ? (
        <div className="cal-skel" aria-label="loading the calendar" role="status">
          <p>a 15 minute call</p>
        </div>
      ) : null}
      {state === "failed" ? (
        <p className="cal-note">
          the calendar did not load. <a href={"https://cal.com/" + CAL_LINK + "?src=" + src}>open it on cal.com</a> or email <a href={"mailto:" + email}>{email}</a>.
        </p>
      ) : null}
    </div>
  );
}
