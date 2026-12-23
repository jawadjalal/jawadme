"use client";

import { useEffect, useState } from "react";

/** The time where Jawad is. Empty until the page is in the browser, so the server's clock never shows. */
export function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);
  return <>{t ? `It's ${t} in London.` : "London."}</>;
}
