"use client";

// Parts of a section rise into place the first time they scroll in. Anything already on screen at load,
// a reader without script and anyone on reduced motion get the finished page.

import { useEffect } from "react";

export function Rise() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>(".jj [data-r]")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    els.forEach((el) => el.classList.add("r-pre"));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.remove("r-pre");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
