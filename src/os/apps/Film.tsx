"use client";

// The film of this place, in a player.

import { useState } from "react";
import { track } from "@/lib/track";
import type { AppProps } from "../Desktop";
import { FILM } from "../film";
import { open } from "../store";
import { Bar } from "./ui";


export function Film(_: AppProps) {
  const [done, setDone] = useState(false);
  return (
    <div className="col film">
      <Bar title="Film" />
      <div className="screen">
        <video controls playsInline preload="none" poster={FILM.poster} width={FILM.w} height={FILM.h} onPlay={() => { setDone(false); track("film_play"); }} onEnded={() => setDone(true)}>
          <source src={FILM.src} type="video/mp4" />
        </video>
      </div>
      <footer className="cap">
        <p>{done ? "That’s the tour. Everything in it works." : "A tour of this website. Everything in it works."}</p>
        <button className="btn pri" onClick={() => { track("book_open", { src: "film" }); open("calendar"); }}><span>Book a call</span></button>
      </footer>
    </div>
  );
}
