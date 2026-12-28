import { STARTUPS } from "./data.js";
import { NEEDS, icon, jugSvg } from "./glass.js";
import { counter, tide } from "./pour.js";

const B = "/pitcher", $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// kept in this browser only
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem("pitcher." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("pitcher." + k, JSON.stringify(v)); } catch {} } };
const all = () => { const m = mem.get("mine"); return m ? [m, ...STARTUPS] : STARTUPS; };
const by = (id) => all().find((s) => s.id === id);
const low = (n) => ({ Cofounder: "a cofounder" })[n] || n.toLowerCase();
// what somebody says when they offer, per need
const SAY = { Customers: "be a customer", Feedback: "give you feedback", Advisors: "advise you", Introductions: "introduce you to someone", Cofounder: "join as a cofounder", "Early hires": "join the team", Interns: "intern with you", Partners: "partner with you", Investment: "talk about investing" };
const HINT = { Customers: "What would you use it for, and when could you start?", Feedback: "What did you try, and what got in the way?", Advisors: "What have you done before that would help here?", Introductions: "Who would you introduce, and why them?", Cofounder: "What would you take off their plate?", "Early hires": "What would you build or run first?", Interns: "What do you want to learn, and when are you free?", Partners: "What would each side bring?", Investment: "What do you usually back, and at what stage?" };
const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const first = (s) => s.founder.split(" ")[0];
const logo = (s) => s.id === "pitcher" ? `<span class="logo jugl" aria-hidden="true">${jugSvg()}</span>` : s.logo ? `<img class="logo" src="${B}/logos/${s.id}.webp" alt="" width="60" height="60" loading="lazy">` : `<span class="logo ini" aria-hidden="true">${esc((s.name.match(/[A-Z]/g) || [s.name[0] || "?"]).slice(0, 2).join(""))}</span>`;
const gls = (s, on = [], size = 36) => { const w = [...s.needs.filter((n) => on.includes(n)), ...s.needs.filter((n) => !on.includes(n))].map((n, i) => (i ? low(n) : low(n)[0].toUpperCase() + low(n).slice(1))); return `<span class="gls">${w.length ? `<i>${s.needs.map((n) => icon(n, on.includes(n), size)).join("")}</i>` : ""}<small>${w.length ? w.join(", ") : "Nothing asked for yet"}</small></span>`; };
const n1 = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const meta = (s) => [s.stage, s.place].filter(Boolean).join(", ");
const row = (s, i, on) => `<li style="--i:${Math.min(i, 12)}"><a class="row" href="${B}/s/${s.id}">${logo(s)}<span><b>${esc(s.name)}</b><p>${esc(s.line)}</p>${meta(s) ? `<p class="meta">${esc(meta(s))}</p>` : ""}</span>${gls(s, on)}</a></li>`;
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3200); };
const pad = () => { const l = parseFloat(getComputedStyle($(".bar")).paddingLeft); return { l, r: l }; };
const countOf = (n) => all().filter((s) => s.needs.includes(n)).length;

let bin = [];
const keep = (c) => (bin.push(c), c);
const main = $("#main");

/* ---------- screens ---------- */
function home() {
  let pick = mem.get("pick", ["Customers"]);
  main.innerHTML = `<section class="stage hero"><div class="say wrap"><h1>Every startup needs something.</h1><p>Pick what you can bring, and see who's asking for it.</p></div></section><section id="who" aria-live="polite"></section>`;
  const draw = () => {
    const n = pick[0], hit = all().filter((s) => !n || s.needs.includes(n));
    $("#who").innerHTML = `<div class="head wrap"><h2>${n ? `${n1(hit.length, "startup needs", "startups need")} ${low(n)}` : `All ${hit.length} startups`}</h2>${hit.length > 7 ? `<a href="${B}/startups${n ? "?need=" + encodeURIComponent(n) : ""}">See ${n ? "all " + hit.length : "every one"}</a>` : ""}</div><ul class="rows enter">${hit.slice(0, 7).map((s, i) => row(s, i, pick)).join("")}</ul>`;
  };
  const c = keep(counter($(".hero"), { needs: NEEDS, pad, maxScale: 1.2, label: (n) => `<span>${n}</span><small>${countOf(n)}</small>`, onChange(p) { pick = p; mem.set("pick", p); draw(); } }));
  draw(); if (pick.length) { const t = setTimeout(() => c.set(pick, true), home.seen ? 0 : 650); bin.push({ destroy: () => clearTimeout(t) }); } home.seen = true;
}

function startups() {
  const q = new URLSearchParams(location.search); let need = NEEDS.includes(q.get("need")) ? q.get("need") : "", text = "", place = "", stage = "";
  const places = [...new Set(all().map((s) => s.place).filter(Boolean))].sort();
  main.innerHTML = `<section class="stage need tall" style="height:var(--dirh)"><div class="ask wrap"><h1 style="font-size:clamp(42px,5.6vw,80px);letter-spacing:-.04em">Startups</h1></div></section>
  <form class="dir wrap" role="search"><input class="field" type="search" placeholder="Name, idea or founder" aria-label="Search startups"><select class="field" name="place" aria-label="Place"><option value="">Anywhere</option>${places.map((p) => `<option>${esc(p)}</option>`).join("")}</select><select class="field" name="stage" aria-label="Stage"><option value="">Any stage</option><option>Idea</option><option>Pre seed</option><option>Seed</option></select></form><section id="who" aria-live="polite"></section>`;
  const draw = () => {
    const hit = all().filter((s) => (!need || s.needs.includes(need)) && (!place || s.place === place) && (!stage || s.stage === stage) && (!text || [s.name, s.line, s.founder, s.ind].join(" ").toLowerCase().includes(text)));
    history.replaceState(history.state, "", B + "/startups" + (need ? "?need=" + encodeURIComponent(need) : ""));
    $("#who").innerHTML = hit.length ? `<div class="head wrap"><h2>${need ? `${n1(hit.length, "needs", "need")} ${low(need)}` : n1(hit.length, "startup", "startups")}</h2></div><ul class="rows enter">${hit.map((s, i) => row(s, i, [need])).join("")}</ul>` : `<div class="none"><h2>Nobody matches all of that.</h2><p>Try a different place or stage, or empty the glass you picked.</p><button class="btn alt" type="button" id="clear">Clear everything</button></div>`;
    const x = $("#clear"); if (x) x.onclick = () => { need = text = place = stage = ""; f.reset(); c.set([], true); draw(); };
  };
  const f = $(".dir"); f.onsubmit = (e) => e.preventDefault(); $("input", f).oninput = (e) => { text = e.target.value.trim().toLowerCase(); draw(); }; f.place.onchange = (e) => { place = e.target.value; draw(); }; f.stage.onchange = (e) => { stage = e.target.value; draw(); };
  const c = keep(counter($(".need"), { needs: NEEDS, pad, maxScale: .9, label: (n) => `<span>${n}</span><small>${countOf(n)}</small>`, onChange(p) { need = p[0] || ""; draw(); } }));
  draw(); if (need) c.set([need], true);
}

function startup(id) {
  const s = by(id); if (!s) return lost();
  document.title = s.name + " on Pitcher, redrawn";
  const fol = () => mem.get("follow", []).includes(id), mine = id === "mine";
  const who = s.founder2 ? `${s.founder} and ${s.founder2}` : s.founder;
  const [lead, ...rest] = s.pitch || [];
  const facts = [["Customer", s.customer], ["How it makes money", s.model], ["Team", s.team], ["On Pitcher since", s.since]].filter((f) => f[1]);
  const alike = STARTUPS.filter((o) => o.id !== id && o.needs.length).map((o) => [o, (o.ind && o.ind === s.ind ? 3 : 0) + (o.place && o.place === s.place ? 2 : 0) + o.needs.filter((n) => s.needs.includes(n)).length * .1]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
  main.innerHTML = `<article><header class="sup wrap"><div class="top">${logo(s)}<h1>${esc(s.name)}</h1></div><p class="line">${esc(s.line)}</p>
  <div class="by"><button class="btn alt sm" id="follow" aria-pressed="${fol()}">${fol() ? "Following" : "Follow"}</button>${s.site ? `<a class="btn alt sm" href="https://${s.site}" target="_blank" rel="noopener">${esc(s.site)}</a>` : ""}<span>${esc(who)}${meta(s) ? `<span class="soft">, ${esc(meta(s))}</span>` : ""}</span></div></header>
  ${s.needs.length ? `<section class="stage need ${s.needs.length > 4 ? "tall" : ""}" aria-label="What ${esc(s.name)} needs"><h2 class="ask wrap">${mine ? "This is what people will see you need." : `What could you bring ${esc(first(s))}?`}</h2></section><section class="offer wrap" aria-live="polite"></section>` : `<div class="sup" style="height:44px;padding:0"></div>`}
  <div class="body wrap"><div class="pitch">${s.progress ? `<p class="lead">${esc(s.progress)}</p>` : ""}${lead ? `<p class="${s.progress ? "" : "lead"}">${esc(lead)}</p>` : ""}${rest.map((p) => `<p>${esc(p)}</p>`).join("")}${s.note && s.needs.length ? `<h3>Who they want to hear from</h3><p>${esc(s.note)}</p>` : ""}${s.problem ? `<h3>The problem</h3><p>${esc(s.problem)}</p>` : ""}${s.solution ? `<h3>What they built</h3><p>${esc(s.solution)}</p>` : ""}${s.sofar?.length ? `<h3>So far</h3><ul>${s.sofar.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}${!lead && !s.problem && !s.progress ? `<p class="lead">${mine ? "Your pitch goes here." : `${esc(first(s))} hasn't written the long version yet.`}</p><p>${mine ? "A name and a line is enough to be found. Add the rest when you like." : "One line is enough to be on Pitcher. Follow, and you'll hear when there's more."}</p>` : ""}</div>
  <aside><dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}${s.changes ? `<div><dt>What changed</dt>${s.changes.map(([d, t]) => `<dd>${d}: ${esc(t)}</dd>`).join("")}</div>` : ""}</dl></aside></div>
  ${mine ? "" : `<section class="asks wrap"><h2>Ask ${esc(first(s))} something</h2><form><input class="field" name="q" required maxlength="200" aria-label="Your question" placeholder="Questions and answers stay on this page, in the open"><button class="btn">Ask</button></form></section>`}
  <section><div class="head wrap" style="padding-top:20px"><h2>More like this</h2></div><ul class="rows">${alike.map((o, i) => row(o, i, [])).join("")}</ul></section></article>`;
  $("#follow").onclick = (e) => { let f = mem.get("follow", []); f = fol() ? f.filter((x) => x !== id) : [...f, id]; mem.set("follow", f); e.currentTarget.setAttribute("aria-pressed", fol()); e.currentTarget.textContent = fol() ? "Following" : "Follow"; toast(fol() ? `You'll hear when ${s.name} changes something.` : `Stopped following ${s.name}.`); };
  const ask = $(".asks form"); if (ask) ask.onsubmit = (e) => { e.preventDefault(); mem.set("asked", [{ id, q: ask.q.value.trim() }, ...mem.get("asked", [])]); go(B + "/questions"); toast("Asked. Saved in this browser only."); };
  if (!s.needs.length) return;
  const slot = $(".offer"), show = (n) => {
    if (!n || mine) return (slot.innerHTML = "");
    slot.innerHTML = `<form><div><h2>${esc(first(s))}, I could ${SAY[n]}.</h2><p class="soft">${esc(first(s))} sees who you are and decides whether to answer. Nobody's email address is shown.</p></div><div><textarea class="field" rows="4" required aria-label="Your message" placeholder="${esc(HINT[n])}"></textarea><div class="go"><button class="btn">Send to ${esc(first(s))}</button></div></div></form>`;
    $("form", slot).onsubmit = (e) => { e.preventDefault(); mem.set("sent", [{ id, n, t: $("textarea", slot).value.trim() }, ...mem.get("sent", [])]); slot.innerHTML = `<div class="done"><h2>That's what sending looks like.</h2><p>This is a design concept, so ${esc(first(s))} didn't get anything. To reach them for real, <a href="https://trypitcher.co/s/${s.id === "pitcher" ? "pitcher-7qi98" : s.id}" target="_blank" rel="noopener">open ${esc(s.name)} on trypitcher.co</a>.</p></div>`; };
  };
  const st = $(".need"); keep(counter(st, { needs: s.needs, pad, labelH: innerWidth < 860 ? 52 : 74, cell: 176, maxScale: 1.32, jugScale: 1.02, jugAfter: true, name: `What ${s.name} needs`, onChange: (p) => show(p[0]) }));
}

function people() {
  let can = mem.get("can", []);
  main.innerHTML = `<section class="stage need tall" style="height:var(--dirh)"><div class="ask wrap"><h1 style="font-size:clamp(38px,5.6vw,80px);letter-spacing:-.04em">Who could use you?</h1></div></section><section id="who" aria-live="polite"></section>`;
  const draw = () => {
    const m = (s) => s.needs.filter((n) => can.includes(n)), l = all().filter((s) => (can.length ? m(s).length : s.needs.length)).sort((a, b) => m(b).length - m(a).length);
    $("#who").innerHTML = `<div class="head wrap"><h2>${can.length ? `${n1(l.length, "founder needs", "founders need")} ${can.length > 1 ? "at least one of those" : low(can[0])}` : "Fill every glass you can"}</h2></div><ul class="pp enter">${l.map((s, i) => `<li style="--i:${Math.min(i, 12)}"><a href="${B}/s/${s.id}"><b>${esc(s.founder)}</b><p><strong>${esc(s.name)}</strong></p><p style="margin-top:2px">${esc(s.line)}</p>${gls(s, can, 32)}</a></li>`).join("")}</ul>`;
  };
  const c = keep(counter($(".need"), { needs: NEEDS, multi: true, pad, maxScale: .9, selected: can, name: "What you could bring", label: (n) => `<span>${n}</span>`, onChange(p) { can = p; mem.set("can", p); draw(); } }));
  draw();
}

const FAQ = [
  ["Is it free?", "Yes. Your startup's page is free, and so is an account for anyone who reads it, follows it or contacts your team. You do not need to be raising either: investment is one need among nine."],
  ["Who will see my page?", "Anyone with the link, signed in or not, and anyone browsing the startups on Pitcher, where the list can be filtered by what each startup needs: someone looking to advise finds the startups asking for advisors."],
  ["How is this different from Product Hunt, BetaList, Wellfound or Crunchbase?", "Product Hunt and BetaList are built around launching a product to early adopters. Wellfound is built for hiring. Crunchbase is a database of companies, strongest once a company has raised a round. A Pitcher page is written by the founders, stays up after launch day, and says what the company needs now, so the people who can help can answer it."],
  ["Do you raise money for startups or take a cut?", "No. Pitcher is not an investing platform. It does not process investments, sell securities, give investment advice, broker deals or guarantee funding, and it takes no cut of anything that comes from your page."],
  ["What if my company already has a page?", "If a cofounder made it, ask them to invite you. They add your email address in the Team section of the page, and you accept from the link they send you, signed in with that address."],
];
function questions() {
  const asked = mem.get("asked", []).filter((a) => by(a.id)), P = by("pitcher");
  main.innerHTML = `<header class="title wrap"><h1>Ask it in the open.</h1><p>One good question helps everybody who was wondering the same thing.</p></header><div class="qa wrap"><div>${asked.map((a) => `<details open><summary>${esc(a.q)}</summary><div class="a"><div class="who">${logo(by(a.id))}<span>For ${esc(by(a.id).founder)}, ${esc(by(a.id).name)}</span></div><p class="soft">No answer yet. This one lives in your browser, so ${esc(first(by(a.id)))} hasn't seen it.</p></div></details>`).join("")}${FAQ.map(([q, a], i) => `<details ${i === 0 && !asked.length ? "open" : ""}><summary>${q}</summary><div class="a"><div class="who">${logo(P)}<span>Answered by Pitcher</span></div><p>${a}</p></div></details>`).join("")}</div>
  <aside class="side"><h2 style="font-size:26px">Ask a founder</h2><form><select class="field" name="id" aria-label="Who to ask">${STARTUPS.map((s) => `<option value="${s.id}">${esc(first(s) === s.name.split(" ")[0] ? s.name : `${first(s)}, ${s.name}`)}</option>`).join("")}</select><textarea class="field" name="q" rows="4" required maxlength="200" aria-label="Your question" placeholder="What would you like to know?"></textarea><button class="btn">Ask</button></form></aside></div>`;
  const f = $(".side form"); f.onsubmit = (e) => { e.preventDefault(); mem.set("asked", [{ id: f.elements.id.value, q: f.q.value.trim() }, ...asked]); questions(); toast("Asked. Saved in this browser only."); scrollTo({ top: 0 }); };
}

function add() {
  const d = Object.assign({ name: "", line: "", place: "", stage: "Idea", founder: "You", needs: [] }, mem.get("mine"), sessionStorage.line ? { line: sessionStorage.line } : {}); delete sessionStorage.line;
  main.innerHTML = `<header class="title wrap"><h1>Add your startup.</h1><p>A name and one line is enough. Add the rest when you like.</p></header>
  <div class="make wrap"><form><div class="f"><label for="nm">What's it called?</label><input class="field big" id="nm" maxlength="40" required autocomplete="off" value="${esc(d.name)}" placeholder="Name"></div>
  <div class="f"><label for="ln">Say what it does, in one line</label><textarea class="field" id="ln" rows="2" maxlength="140" required placeholder="It helps who, do what?">${esc(d.line)}</textarea><small><span id="left"></span></small></div>
  <div class="f two"><div><label for="pl">Where are you?</label><input class="field" id="pl" maxlength="50" value="${esc(d.place)}" placeholder="City, or Remote"></div><fieldset><legend>How far along?</legend><div class="seg">${["Idea", "Pre seed", "Seed"].map((x) => `<label><input type="radio" name="stage" value="${x}" ${d.stage === x ? "checked" : ""}>${x}</label>`).join("")}</div></fieldset></div>
  <div class="f"><fieldset><legend>What do you need right now?</legend><div class="stage mini"></div><small>Startups on Pitcher ask for three on average. Fewer reads as clearer.</small></fieldset></div>
  <div class="f"><button class="btn">Publish the page</button></div></form>
  <aside class="live" aria-label="Your page, live"><div class="up"></div><div class="low"></div></aside></div>
  <section class="ai wrap"><div><h2>Or let your AI write the draft.</h2><p class="soft" style="margin-top:10px">Point Claude, ChatGPT, Cursor or Codex at this address and ask it to draft your page. It can't publish. Only you can.</p></div><div class="copy"><span>https://trypitcher.co/api/mcp</span><button class="btn" type="button">Copy</button></div></section>
  <section class="keep wrap"><h2>It stays yours.</h2><ul>${[["You publish it", "Nothing goes live until you press the button, and you can change it whenever you like."], ["Your email stays hidden", "People reach you through the page. You see who they are and pick whom to answer."], ["Your deck stays where it is", "A deck, a video or a demo is a link to wherever you keep it."], ["Counts, never names", "You see how often your page was opened. Nobody sees who opened it."]].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ul></section>`;
  const live = () => {
    $("#left").textContent = `${140 - d.line.length} characters left`;
    $(".live .up").innerHTML = `${logo({ ...d, logo: false, name: d.name || "?" })}<h2 class="${d.name ? "" : "ph"}">${esc(d.name || "Your startup")}</h2><p class="l ${d.line ? "" : "ph"}">${esc(d.line || "The one line people will remember.")}</p><p class="m">${esc([d.stage, d.place].filter(Boolean).join(", "))}</p><div class="shelf">${d.needs.map((n) => icon(n, false, d.needs.length > 5 ? 44 : 64)).join("")}</div>`;
    $(".live .low").innerHTML = `<p class="names">${d.needs.length ? "Needs " + esc(list(d.needs.map(low))) : `<span class="soft">Pick a glass and it lands here.</span>`}</p>`;
  };
  $("#nm").oninput = (e) => { d.name = e.target.value.trim(); live(); }; $("#ln").oninput = (e) => { d.line = e.target.value.replace(/\s+/g, " ").trim(); live(); }; $("#pl").oninput = (e) => { d.place = e.target.value.trim(); live(); };
  $$(".seg input").forEach((i) => (i.onchange = () => { d.stage = i.value; live(); }));
  keep(counter($(".mini"), { needs: NEEDS, multi: true, selected: d.needs, shelves: true, maxScale: .82, pad: () => ({ l: 12, r: 12 }), labelH: 36, name: "What you need", label: (n) => `<span>${n}</span>`, onChange(p, n, on) { d.needs = on ? [...d.needs, n] : d.needs.filter((x) => x !== n); live(); } }));
  $(".copy button").onclick = async (e) => { try { await navigator.clipboard.writeText("https://trypitcher.co/api/mcp"); e.target.textContent = "Copied"; } catch { toast("Select the address and copy it."); } };
  $(".make form").onsubmit = (e) => { e.preventDefault(); if (!d.name || !d.line) return; mem.set("mine", { ...d, id: "mine", since: "today" }); go(B + "/s/mine"); toast("Published, but only in your browser. It's a concept."); };
  live();
}

function following() {
  const f = mem.get("follow", []).map(by).filter(Boolean), sent = mem.get("sent", []).filter((x) => by(x.id)), day = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const l = (f.length ? f : STARTUPS).filter((s) => s.edited).sort((a, b) => b.edited.localeCompare(a.edited)).slice(0, 8);
  main.innerHTML = `<header class="title wrap"><h1>${f.length ? "What changed." : "Follow a few."}</h1><p>${f.length ? `You follow ${esc(list(f.map((s) => s.name)))}.` : "You'll see here when their page changes. These were edited most recently."}</p></header><div class="qa wrap"><ul class="news">${l.map((s) => `<li><a href="${B}/s/${s.id}">${logo(s)}<span><b>${esc(s.name)}</b> edited their page<br><span class="soft">${day(s.edited)}</span></span></a></li>`).join("") || `<li><p>None of them has changed anything lately.</p></li>`}</ul><aside class="side"><h2 style="font-size:26px">What you offered</h2>${sent.length ? `<ul class="news">${sent.slice(0, 6).map((x) => `<li><a href="${B}/s/${x.id}">${icon(x.n, true, 40)}<span><b>${esc(by(x.id).name)}</b><br><span class="soft">${x.n}</span></span></a></li>`).join("")}</ul>` : `<p style="margin:10px 0 18px">Nothing yet. Pick a glass on any startup's page and say what you'd bring.</p><a class="btn" href="${B}/startups">Find a startup</a>`}</aside></div>`;
}

function join() {
  main.innerHTML = `<header class="title wrap"><h1>Which one are you?</h1><p>You can be both. Most people are, sooner or later.</p></header><div class="doors wrap"><a class="door" href="${B}/add"><h2>I'm building</h2><p>Put up one page that says what it is and what you need.</p><span class="art">${["Customers", "Partners", "Cofounder", "Feedback"].map((n) => icon(n, false, 92)).join("")}</span></a><a class="door r" href="${B}/people"><h2>I can help</h2><p>Say what you could bring. See which founders are asking for it.</p><span class="art">${jugSvg("jug")}</span></a></div><p class="wrap soft">On the real thing, Google or an email link signs you in here. This concept skips it, and asks for nothing.</p>`;
}
function about() {
  main.innerHTML = `<header class="title wrap"><h1>One page per startup.</h1></header><div class="txt wrap" style="max-width:none"><div style="max-width:62ch"><p>Early founders are hard to find before there's a funding round, a launch or a job post. What they're building and what they need is spread across a deck, a few posts and private conversations.</p><p>Pitcher gives each one a page: what it is, who's behind it, how far it's come, and what it needs right now. Anyone can read it. The founder decides whom to answer.</p><p>It isn't an investing platform, an accelerator or a pitch competition. It takes no fee and no cut.</p><p>Pitcher was started by Anthony Wang and Elizabeth (Ellie) Wang in Athens, Georgia. This version is a redesign by <a href="https://jawadjalal.com">Jawad Jalal</a>, made without being asked. The real one is at <a href="https://trypitcher.co">trypitcher.co</a>.</p></div></div>`;
}
function lost() { main.innerHTML = `<header class="title wrap"><h1>Nothing in this glass.</h1><p>That page doesn't exist, or it moved.</p></header><div class="wrap" style="padding-block:40px"><a class="btn" href="${B}/startups">See every startup</a></div>`; }

/* ---------- shell ---------- */
const R = { "": home, startups, people, questions, add, following, join, about };
const TITLE = { "": "Pitcher, redrawn", startups: "Startups", people: "Who could use you?", questions: "Questions", add: "Add your startup", following: "Following", join: "Join", about: "About" };
const NAV = [["startups", "Startups"], ["people", "People"], ["questions", "Questions"], ["following", "Following"]];
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { startups: S('<path d="M5 4h14l-2 16H7z"/><path d="M6 11h12"/>'), people: S('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'), questions: S('<path d="M4 4h16v12h-9l-5 4v-4H4z"/>'), following: S('<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>'), add: S('<path d="M12 5v14M5 12h14"/>') };
$("#top").innerHTML = `<div class="bar"><a class="brand" href="${B}" aria-label="Pitcher home">${jugSvg()}Pitcher</a><nav aria-label="Main">${NAV.map(([p, t]) => `<a href="${B}/${p}" data-p="${p}">${t}</a>`).join("")}</nav><button class="findb" type="button" aria-label="Search">${S('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>')}<span>Search</span></button><a class="btn sm" href="${B}/join">Join</a></div>`;
document.body.insertAdjacentHTML("beforeend", `<nav class="tabs" aria-label="Sections">${[NAV[0], NAV[1], ["add", "Add yours"], NAV[2], NAV[3]].map(([p, t]) => `<a href="${B}/${p}" data-p="${p}">${IC[p]}${t}</a>`).join("")}</nav>`);
$("#foot").innerHTML = `<div class="sea wrap"><div id="cta"><h2>What are you building?</h2><form><input class="field" name="l" maxlength="140" required aria-label="Your startup in one line" placeholder="Say it in one line" autocomplete="off"><button class="btn">Make the page</button></form></div><div class="end"><a href="${B}/about">About</a><a href="https://trypitcher.co/guidelines">Community rules</a><a href="https://trypitcher.co/programs">For programs</a><a href="https://trypitcher.co/privacy">Privacy</a><p>An unofficial redesign by <a href="https://jawadjalal.com">Jawad Jalal</a>. The startups are real, copied from their public pages on <a href="https://trypitcher.co">trypitcher.co</a> on 28 December 2026. Nothing you send here goes anywhere.</p></div></div>`;
$("#foot form").onsubmit = (e) => { e.preventDefault(); sessionStorage.line = e.target.l.value.trim(); e.target.reset(); go(B + "/add"); };
tide($("#foot"));

function render() {
  bin.forEach((c) => c.destroy()); bin = [];
  const [p, id] = location.pathname.replace(/^\/pitcher\/?/, "").replace(/\/$/, "").split("/");
  document.title = TITLE[p] ? (p ? TITLE[p] + " | Pitcher, redrawn" : TITLE[p]) : "Pitcher, redrawn";
  if (p === "s") startup(decodeURIComponent(id || "")); else (Object.hasOwn(R, p) ? R[p] : lost)();
  $$("[data-p]").forEach((a) => (a.dataset.p === p || (p === "s" && a.dataset.p === "startups") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  $("#cta").hidden = p === "add";
}
function go(url, push = true) {
  if (push) { history.replaceState({ y: scrollY }, ""); history.pushState({}, "", url); }
  render(); scrollTo(0, push ? 0 : history.state?.y || 0); if (push) main.focus({ preventScroll: true });
}
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
addEventListener("popstate", () => go(null, false));
addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin || !(a.pathname === B || a.pathname.startsWith(B + "/"))) return; e.preventDefault(); $("#find").close(); go(a.href); });

/* search */
const D = $("#find"); D.innerHTML = `<input type="search" aria-label="Search startups, founders and needs" placeholder="A name, an idea, a place" autocomplete="off"><ul></ul>`; let at = 0;
const seek = () => { const q = $("input", D).value.trim().toLowerCase(), hit = all().filter((s) => !q || q.split(/\s+/).every((w) => [s.name, s.line, s.founder, s.place, s.ind, s.needs.join(" ")].join(" ").toLowerCase().includes(w))).slice(0, 8); at = 0; $("ul", D).innerHTML = hit.length ? hit.map((s, i) => `<li><a class="${i ? "" : "on"}" href="${B}/s/${s.id}">${logo(s)}<div><b>${esc(s.name)}</b><p>${esc(s.line)}</p></div></a></li>`).join("") : `<li class="no">Nothing by that name. Try a city, or something they'd need.</li>`; };
const find = () => { $("input", D).value = ""; seek(); D.showModal(); };
$(".findb").onclick = find; $("input", D).oninput = seek; D.onclick = (e) => e.target === D && D.close();
D.onkeydown = (e) => { const l = $$("a", D); if (!l.length) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[at].classList.remove("on"); at = (at + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length; l[at].classList.add("on"); l[at].scrollIntoView({ block: "nearest" }); } if (e.key === "Enter") { e.preventDefault(); l[at].click(); } };
addEventListener("keydown", (e) => { if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); if (!D.open) find(); } });
document.fonts.ready.then(() => dispatchEvent(new Event("resize")));
render();
