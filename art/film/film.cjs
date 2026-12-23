// node film.cjs <from> <to> <outdir> [every]   steps the page's own clock one frame at a time, against a built site on :3200
const {chromium}=require('playwright');const fs=require('fs');
const [,,A,Z,out,every=1,scale=2]=process.argv;const from=+A,to=+Z,W=1440,H=810,F=1000/60;fs.mkdirSync(out,{recursive:true});
(async()=>{
const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+scale});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await p.addInitScript(()=>{ if(window!==top)return;
 let seed=11;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const real={st:setTimeout.bind(window),now:performance.now.bind(performance)};let t=0,id=1;const T=new Map();let R=new Map();const D=Date,base=D.UTC(new D().getUTCFullYear(),new D().getUTCMonth(),new D().getUTCDate(),12,20,0);
 performance.now=()=>t;window.Date=class extends D{constructor(...a){a.length?super(...a):super(base+t)}static now(){return base+t}};
 window.setTimeout=(f,ms=0,...a)=>{T.set(++id,{f:()=>f(...a),at:t+Math.max(0,+ms||0)});return id};window.clearTimeout=window.clearInterval=i=>void T.delete(i);
 window.setInterval=(f,ms=0,...a)=>{T.set(++id,{f:()=>f(...a),at:t+Math.max(4,+ms||0),every:Math.max(4,+ms||0)});return id};
 window.requestAnimationFrame=f=>{R.set(++id,f);return id};window.cancelAnimationFrame=i=>void R.delete(i);
 const seen=new WeakMap();
 window.__step=dt=>{t+=dt;for(const [k,x] of [...T])if(x.at<=t&&T.has(k)){if(x.every)x.at+=x.every;else T.delete(k);try{x.f()}catch(e){console.error(e)}}
  const q=R;R=new Map();for(const f of q.values())try{f(t)}catch(e){console.error(e)}
  window.__anim(dt)};
 window.__anim=dt=>{for(const a of document.getAnimations()){if(!seen.has(a)){a.pause();seen.set(a,a.currentTime&&a.currentTime<40?0:(a.currentTime||0));a.currentTime=seen.get(a);if(!dt)continue}
   const e=a.effect?.getComputedTiming().endTime??0,n=(seen.get(a)||0)+dt;seen.set(a,n);if(n>=e&&e!==Infinity){try{a.finish()}catch{}}else a.currentTime=n}};
});
let n=0,mx=W*.62,my=H+40,down=0,cam={x:W/2,y:H/2,z:1},track=[],events=[];
const ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
let tasks=[];
const ev=(name,extra={})=>events.push({n,name,...extra});
const frame=async(speed=1)=>{
  tasks=tasks.filter(k=>{k.t=Math.min(1,k.t+1/k.n);k.f(k.e(k.t));return k.t<1});
  if(scroller){await p.evaluate(([s,v])=>{const e=document.querySelector(s);if(e)e.scrollTop=v},[scroller.s,scroller.v])}
  await p.mouse.move(mx,my);
  await p.evaluate(dt=>__step(dt),F*speed);await p.evaluate(()=>__anim(0));
  track.push([+mx.toFixed(1),+my.toFixed(1),down,+cam.x.toFixed(2),+cam.y.toFixed(2),+cam.z.toFixed(4)]);
  if(n>=from&&n<to&&n%every===0)await p.screenshot({path:`${out}/${String(n).padStart(5,'0')}.jpg`,type:'jpeg',quality:93});
  n++;
};
let scroller=null;
const hold=async(s,speed)=>{for(let i=0;i<Math.round(s*60);i++)await frame(speed)};
const mouse=(x,y,s)=>{const a=mx,b0=my,bow=Math.min(60,Math.hypot(x-a,y-b0)*.1);tasks.push({t:0,n:s*60,e:ease,f:k=>{mx=a+(x-a)*k;my=b0+(y-b0)*k-Math.sin(k*Math.PI)*bow}})};
const camera=(x,y,z,s)=>{const o={...cam};tasks.push({t:0,n:s*60,e:ease,f:k=>{cam={x:o.x+(x-o.x)*k,y:o.y+(y-o.y)*k,z:Math.exp(Math.log(o.z)+(Math.log(z)-Math.log(o.z))*k)}}})};
const scroll=(sel,to_,s)=>{const o=scroller&&scroller.s===sel?scroller.v:0;scroller={s:sel,v:o};const me=scroller;tasks.push({t:0,n:s*60,e:ease,f:k=>{me.v=o+(to_-o)*k}});ev('scroll',{len:Math.round(s*60)})};
const box=async(sel,i=0)=>await p.locator(sel).nth(i).boundingBox();
const mid=async(sel,i=0)=>{const r=await box(sel,i);return [r.x+r.width/2,r.y+r.height/2]};
const press=async()=>{ev('click');down=1;await p.mouse.down();await frame();await frame();await frame();await p.mouse.up();down=0};
const quiet=ms=>new Promise(r=>setTimeout(r,ms));
const mark=s=>console.log(n,s);
const reach=async(sel,s=.7,i=0)=>{const g=await mid(sel,i);mouse(g[0]+3,g[1]+4,s);await hold(s+.12);return g};
const shut=async app=>{await reach(`[data-app-win=${app}] [aria-label=Close]`,.45);ev('close');await press();await hold(.28)};
await p.goto('http://localhost:3200/');await quiet(2500);
// 1 the pen draws London
mark('open');ev('pen',{len:170});cam={x:W*.215,y:H*.62,z:2.05};await hold(.45);camera(W/2,H/2,1.0,1.8);await hold(2.25);
// 2 the question, and the calendar it grows into
mark('popup');let q=await mid('.alert');ev('paper');camera(q[0],q[1]+6,1.55,1.1);mouse(q[0]+250,q[1]+170,.9);await hold(1.35);
let g=await mid('.alert .pri');mouse(g[0]+16,g[1]+6,.55);await hold(.7);await press();ev('open');
mark('calendar');camera(W/2+10,H/2,1.12,.85);await hold(.8);mouse(980,470,.7);
for(let i=0;i<60&&!(await p.locator('.times[data-ready]').count());i++)await quiet(200);await quiet(500);
await hold(1.5);camera(W/2,H/2,1,.8);await shut('calendar');
// 3 the work, on one wall
mark('work');await reach('[data-app=photos]');await press();ev('open');await quiet(500);await hold(.9);
camera(W/2,H/2-30,1.28,1.3);await reach('.hang a[href="/w/outpace-board"], .hang a',.9,4);await hold(.5);await press();ev('open');await quiet(400);await hold(.9);
for(let i=0;i<2;i++){await reach('[data-app-win=preview] [aria-label=Next]',i?.15:.5);await press();await quiet(300);await hold(.5)}
camera(W/2,H/2,1,.9);await shut('preview');await shut('photos');
// 4 the blog: a post with things to press
mark('blog');await reach('[data-app=blog]');await press();ev('open');await quiet(500);await hold(1.0);
await reach('.front a[href="/blog/i-redrew-macos-in-ink"]',.8);camera(W/2,H/2-20,1.25,1.2);await press();await quiet(600);await hold(.9);
const top=async sel=>p.evaluate(([a,b])=>document.querySelector(b).getBoundingClientRect().top-document.querySelector(a).getBoundingClientRect().top+document.querySelector(a).scrollTop,['.jpost',sel]);
mouse(1100,500,.6);scroll('.jpost',(await top('.p-pen'))-60,1.5);await quiet(300);await hold(3.6);
scroll('.jpost',(await top('.p-dock'))-130,1.4);await hold(1.5);
const d=await box('.stage-dock');mouse(d.x+40,d.y+d.height-34,.5);await hold(.6);mouse(d.x+d.width-40,d.y+d.height-34,1.5);await hold(1.65);
scroll('.jpost',(await top('.p-sun'))-90,1.3);await quiet(300);await hold(1.4);await hold(3.0);
camera(W/2,H/2,1,.9);await shut('blog');scroller=null;
// 5 the app I don't use any more
mark('figma');await reach('[data-app=figma]',.8);await press();ev('open');await quiet(from>n+400||to<n?50:400);
mouse(1120,430,1.0);await hold(.6);camera(W/2-25,H/2-25,1.16,1.3);await hold(2.6,1.35);
const fz=await mid('[data-f=outpace-board]');camera(fz[0]+110,fz[1]-5,1.7,1.3);await hold(2.0,1.35);
mark('joke');await hold(2.5);
camera(W/2,H/2,1,1);await reach('[data-app-win=figma] [aria-label=Minimise]',.6);ev('close');await press();await hold(.5);
// 6 the sun goes down
mark('sun');g=await mid('.grip');mouse(g[0],g[1],.7);camera(W*.62,H*.42,1.18,1.2);await hold(.9);down=1;await p.mouse.down();ev('grab');await hold(.15);mouse(g[0]+36,H*.60,1.4);await hold(1.15);
ev('dusk',{len:100});for(let i=0;i<24;i++){await frame();await quiet(12)}down=0;await p.mouse.up();
camera(W/2,H/2,1,1.6);mouse(W*.62,H+40,1.2);await hold(2.0);
mark('end');ev('title');await hold(2.6);fs.writeFileSync(`${out}/track.json`,JSON.stringify({track,events}));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
