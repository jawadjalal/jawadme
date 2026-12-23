"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { close, open } from "../store";
import type { AppProps } from "../Desktop";

export function Alert({ win }: AppProps) {
  const [no, setNo] = useState(0), lost = win.arg === "lost";
  const allow = () => { track("book_open", { src: "alert" }); close(win.id); open("calendar"); };
  return (
    <div className="alert" data-drag data-no={no || undefined} key={no}>
      {lost ? <img className="inked" src="/ink/m-pigeon.webp" alt="" width={76} height={76} /> : <span className="ic"><img src="/os/icons/calendar.webp" alt="" width={76} height={76} /><b className="date">15</b></span>}
      {lost ? (
        <>
          <h1>This page is gone.</h1>
          <p>I blame the pigeon. Everything else is still in the dock.</p>
        </>
      ) : no ? (
        <>
          <h1>Are you sure?</h1>
          <p>Have a look round first. The offer stays in the dock, under Calendar.</p>
        </>
      ) : (
        <>
          <h1>“Jawad” would like to access your ambition.</h1>
          <p>Jawad designs and builds things in London, and wants 15 minutes to hear what you&apos;re building.</p>
        </>
      )}
      <div>
        {no || lost ? <button className="btn big" onClick={() => close(win.id)}>Look round</button> : <button className="btn big" onClick={() => setNo(1)}>Don&apos;t Allow</button>}
        <button className="btn pri big" onClick={allow}><span>{lost ? "Book a call" : no ? "Fine, allow" : "Allow"}</span></button>
      </div>
    </div>
  );
}
