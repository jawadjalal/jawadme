// What every address of the desktop sends down: the machine, already on and showing the right window, with today's weather
// in it. Two small scripts travel in the page so nothing on the first screen waits for the program itself.

import { getBooking } from "@/components/felt/booking";
import { Desktop, type Boot } from "./Desktop";
import { draw, light } from "./early";
import { fitDock, fitScale, fitWindow } from "./fit";
import { getSky } from "./sky";
import { shape } from "./shape";

/** The server draws for a 1440 by 900 screen. This moves its window and its dock to where they belong on this one. */
const fit = (b: Boot) => {
  const { w, h, fixed, dx, top, mid } = shape(b.app, b.arg, b.pic);
  return `(function(D,W,S){var v={w:innerWidth,h:innerHeight},z=S(v),k=58,q=function(s){return document.querySelector(s)},n=q(".win"),d=q("nav.dock");v={w:v.w/z,h:v.h/z};document.documentElement.style.setProperty("--k",z);try{k=JSON.parse(localStorage.getItem("jawados")||"{}").dock||k}catch(e){}k=D(k,v);
if(n){var b=W(${JSON.stringify({ w, h, fixed, dx, top, mid })},0,v,k);n.style.width=b.w+"px";n.style.height=b.h+"px";n.style.transform="translate3d("+b.x+"px,"+b.y+"px,0)"}
if(d){var i=d.querySelectorAll(".dk"),r=d.querySelectorAll(".rule").length;k=Math.min(k,Math.floor((v.w-44-15*r)/i.length)-1);d.style.height=k+16+"px";i.forEach(function(e){e.style.width=k+1+"px"})}})(${fitDock},${fitWindow},${fitScale})`;
};

export async function Os({ boot }: { boot: Boot }) {
  const [booking, sky] = await Promise.all([getBooking(), getSky()]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `(${light})()` }} />
      <noscript><style>{".boot{display:none!important}.dock,.pdock,.icons,.pgrid{visibility:visible!important}"}</style></noscript>
      <Desktop boot={boot} booking={booking} sky={sky} />
      <script dangerouslySetInnerHTML={{ __html: `${fit(boot)};(${draw})()` }} />
    </>
  );
}
