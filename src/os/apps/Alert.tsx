"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { close, open } from "../store";
import type { AppProps } from "../Desktop";

export function Alert({ win }: AppProps) {
  const [no, setNo] = useState(0);
  const allow = () => { track("book_open", { src: "alert" }); close(win.id); open("calendar"); };
  return (
    <div className="alert" data-drag data-no={no || undefined} key={no}>
      <img src="/os/icons/finder.webp" alt="" width={76} height={76} />
      {no ? (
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
        {no ? <button className="btn big" onClick={() => close(win.id)}>Look round</button> : <button className="btn big" onClick={() => setNo(1)}>Don&apos;t Allow</button>}
        <button className="btn pri big" onClick={allow}><span>{no ? "Fine, allow" : "Allow"}</span></button>
      </div>
    </div>
  );
}
