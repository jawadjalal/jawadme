// What every address of the desktop sends down: the machine, already showing the right window, with today's weather and
// the next free slots in it.

import { getBooking } from "@/components/felt/booking";
import { Desktop, type Boot } from "./Desktop";
import { getSky } from "./sky";

/** Before the first paint: is it dark over London? The same sum as sun.ts, small enough to sit in the page. */
const LIGHT = `(function(){var d=document.documentElement,t="auto";try{t=JSON.parse(localStorage.getItem("jawados")||"{}").theme||"auto";if(sessionStorage.getItem("booted"))d.dataset.booted="1"}catch(e){}
if(t==="auto"){var n=new Date(),R=Math.PI/180,k=(n-Date.UTC(n.getUTCFullYear(),0,0))/864e5,e=-23.44*Math.cos((k+10)/365*2*Math.PI)*R,l=51.5*R,h=n.getUTCHours()+n.getUTCMinutes()/60;t=Math.asin(Math.sin(l)*Math.sin(e)+Math.cos(l)*Math.cos(e)*Math.cos((h-12)*15*R))/R<-1?"night":"day"}
d.dataset.light=t})()`;

export async function Os({ boot }: { boot: Boot }) {
  const [booking, sky] = await Promise.all([getBooking(), getSky()]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: LIGHT }} />
      <noscript><style>{".boot{display:none!important}"}</style></noscript>
      <Desktop boot={boot} booking={booking} sky={sky} />
    </>
  );
}
