(() => {
  "use strict";
  const root = document.querySelector(".hd.tour");
  if (!root) return;
  const hs = root.closest(".hs") || root;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const Q = new URLSearchParams(location.search);
  const calm = () => RM.matches || Q.has("static") || document.documentElement.classList.contains("static");
  const W = 588, H = 540;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, t0, d) => clamp((t - t0) / d, 0, 1);
  const eo = (p) => 1 - Math.pow(1 - p, 3);
  function springFn(response, damping) {
    const w0 = (2 * Math.PI) / response, z = Math.min(damping, 0.999), wd = w0 * Math.sqrt(1 - z * z);
    const x = (t) => 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
    let settle = 0;
    for (let t = 0; t < 3; t += 0.002) if (Math.abs(1 - x(t)) > 0.001) settle = t;
    return (t) => (t <= 0 ? 0 : t >= settle ? 1 : x(t));
  }
  const SP = springFn(0.45, 0.85);
  const SK = springFn(0.3, 0.7);
  const SS = springFn(0.32, 0.9);
  const sp = (t, t0, a, b, fn = SP) => lerp(a, b, fn(t - t0));

  const I = {
    chevD: '<path d="M4.5 6.5 8 10l3.5-3.5"/>',
    chevL: '<path d="M10 3.5 5.5 8l4.5 4.5"/>',
    chevR: '<path d="M6 3.5 10.5 8 6 12.5"/>',
    search: '<circle cx="7" cy="7" r="4.3"/><path d="m10.3 10.3 3.4 3.4"/>',
    plus: '<path d="M8 2.8v10.4M2.8 8h10.4"/>',
    gear: '<circle cx="8" cy="8" r="2.1"/><circle cx="8" cy="8" r="4.6"/><path d="M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8M3.5 3.5l1.3 1.3M11.2 11.2l1.3 1.3M3.5 12.5l1.3-1.3M11.2 4.8l1.3-1.3"/>',
    video: '<rect x="1" y="4.2" width="9.6" height="7.6" rx="1.6" fill="currentColor" stroke="none"/><path d="m11.4 7 3.6-2.2v6.4L11.4 9z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="8" cy="8" r="2.6"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/>',
    list: '<circle cx="3.5" cy="4.5" r="1.7"/><circle cx="3.5" cy="11.5" r="1.7"/><path d="M7.5 4.5h6.5M7.5 11.5h6.5"/>',
    cake: '<path d="M2.5 13.5h11M3.5 13.5V9.5h9v4M5 9.5V7.5h6v2M8 7.5V5.5"/><path d="M8 2.2c.7.8.7 1.6 0 2.2-.7-.6-.7-1.4 0-2.2z" fill="currentColor"/>',
    late: '<circle cx="7" cy="8" r="5.2"/><path d="M7 5.2V8l1.8 1.2"/><circle cx="12.4" cy="12.4" r="2.1" fill="currentColor" stroke="none"/>',
    glass: '<path d="M4 2h8M4 14h8M5 2c0 3.2 3 4 3 6s-3 2.8-3 6M11 2c0 3.2-3 4-3 6s3 2.8 3 6"/>',
    check: '<path d="m3.5 8.4 2.9 2.9 6.1-6.6"/>',
    pin: '<path d="M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14z"/><circle cx="8" cy="6.5" r="1.5"/>',
    side: '<rect x="1.8" y="3" width="12.4" height="10" rx="2"/><path d="M6 3v10"/>',
    cal: '<rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.8v2.4M10.5 1.8v2.4"/>',
    spark: '<path d="M8 2.5v3M8 10.5v3M2.5 8h3M10.5 8h3M4.1 4.1l1.5 1.5M10.4 10.4l1.5 1.5M4.1 11.9l1.5-1.5M10.4 5.6l1.5-1.5"/>'
  };
  const ico = (k, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true">${I[k]}</svg>`;

  const row = (id, time, title, k, extra = "") => `<button type="button" class="pn-row" data-r="${id}" tabindex="-1"><i class="pn-bar k-${k}"></i><span class="pn-t">${time}</span><span class="pn-ti">${title}</span>${extra}</button>`;
  const grow = (id, inner) => `<div class="tg" data-g="${id}"><div>${inner}</div></div>`;
  const DAYS = [["S", 25, 0], ["M", 26, 2], ["T", 27, 5], ["W", 28, 3], ["T", 29, 2], ["F", 30, 1], ["S", 31, 0]];
  const strip = () => DAYS.map(([w, d, n]) => `<span class="pn-day${d === 27 ? " today" : ""}${d < 27 ? " pastd" : ""}"><span class="wd">${w}</span><span class="dn">${d}</span><span class="lm">${n ? `<i class="ld" style="width:${Math.min(14, 4 + n * 2)}px"></i>` : ""}${d === 27 ? '<i class="iv" data-iv></i>' : ""}</span></span>`).join("");

  const MAIN = `<div class="pn-pages">
    <div class="pn-main">
      <div class="pn-top">
        <div class="pn-head"><button type="button" class="pn-month" tabindex="-1">October 2026${ico("chevD")}</button><span class="pn-tools"><button type="button" tabindex="-1">${ico("chevL")}</button><button type="button" tabindex="-1">${ico("chevR")}</button><button type="button" tabindex="-1">${ico("search")}</button><button type="button" tabindex="-1" data-t="plus">${ico("plus")}</button><button type="button" tabindex="-1">${ico("gear")}</button></span></div>
        <div class="pn-strip">${strip()}</div>
        <button type="button" class="pn-ctx" tabindex="-1"><span class="rl tctx-wx"><span>${ico("sun", "pn-wx")}</span></span><span class="rl tctx"><span>3 meetings · Ana’s birthday</span></span>${ico("chevR", "pn-ctx-c")}</button>
      </div>
      <div class="pn-agenda"><div class="pn-agenda-in">
        <div class="pn-band today"><span>Today</span></div>
        <div class="pn-sec">
          <div class="pn-rem" data-t="rem"><button type="button" class="pn-rem-h" tabindex="-1" data-t="remh">${ico("list", "pn-rem-i")}<span class="trem">2 reminders</span>${ico("chevD", "pn-rem-c")}</button><div class="pn-rem-b trb"><div>
            <div class="pn-r" data-t="r1"><button type="button" class="pn-tick blue" tabindex="-1" data-t="tick1">${ico("check")}</button><span class="pn-r-t"><b>Send invoice</b><small>4:00 PM</small></span><i class="pn-cdot blue"></i></div>
            <div class="pn-r"><button type="button" class="pn-tick green" tabindex="-1">${ico("check")}</button><span class="pn-r-t"><b>Renew passport</b></span><i class="pn-cdot green"></i></div></div></div></div>
          ${grow("bday", row("bday", "All day", `${ico("cake", "pn-cake")}Ana’s birthday`, "bday"))}
          <button type="button" class="pn-next near" tabindex="-1" data-t="next"><span class="pn-next-h"><b>Next</b>${ico("chevR")}</span><span class="pn-next-t">Design review</span><span class="pn-next-w"><span>11:00 AM – 12:00 PM</span><em class="tnext">in 5m</em></span><span class="pn-next-l">Studio 2</span></button>
          ${row("roadmap", "11:30 AM", "Roadmap sync", "work", ico("video", "pn-vid"))}
          ${row("lunch", "12:45 PM", "Lunch with Ana", "life")}
          ${row("mira", "2:00 PM", "1:1 with Mira", "work", ico("video", "pn-vid"))}
          ${grow("budget", row("budget", "3:00 PM", "Budget check-in", "inv", `<i class="pn-dot"></i>${ico("video", "pn-vid")}`))}
          ${row("pickup", "3:45 PM", "School pickup", "life")}
        </div>
        <div class="pn-band"><span>Tomorrow</span></div>
        <div class="pn-sec">
          ${row("interviews", "10:00 AM", "Customer interviews", "work", ico("video", "pn-vid"))}
          ${grow("lunch2", row("lunch2", "1:00 PM", "Lunch with Ana", "life"))}
          ${row("dentist", "1:30 PM", "Dentist", "life")}
          <button type="button" class="pn-more" tabindex="-1">1 more tomorrow</button>
        </div>
      </div></div>
    </div>
    <div class="pn-sub"><div class="pn-pg">
      <button type="button" class="pn-back" tabindex="-1">${ico("chevL")}Back</button>
      <h3>Budget check-in</h3>
      <p class="pn-sub2">3:00 PM – 3:30 PM · 30 min</p>
      <p class="pn-in">in 4h 4m</p>
      <button type="button" class="pn-join" tabindex="-1">${ico("video")}Join Google Meet</button>
      <div class="pn-rbox"><div class="pn-reply"><button type="button" class="pn-rb accept" tabindex="-1" data-t="accept">Accept</button><button type="button" class="pn-rb maybe" tabindex="-1">Maybe</button><button type="button" class="pn-rb decline" tabindex="-1">Decline</button></div><p class="pn-rs trs">From Sam Lee</p></div>
      <h4>People · 2</h4><ul class="pn-ppl"><li><i class="pd yes"></i>Sam Lee<small>organizer</small></li><li><i class="pd none"></i>Mira Solheim</li></ul>
    </div></div>
  </div>`;

  const PREP = `<div class="pn-pg tprep">
    <p class="pn-kick">${ico("glass")}Next · <em class="tprepin">in 5m</em></p>
    <h3>Design review</h3>
    <p class="pn-sub2">11:00 AM – 12:00 PM · 1h</p>
    <p class="pn-loc">${ico("pin")}Studio 2</p>
    <button type="button" class="pn-join" tabindex="-1" data-t="join">${ico("video")}Join Google Meet</button>
    <h4>People · 3</h4><ul class="pn-ppl"><li><i class="pd yes"></i>Noor Haddad<small>organizer</small></li><li><i class="pd yes"></i>Leo Park</li><li><i class="pd maybe"></i>Mira Solheim</li></ul>
    <h4>Notes</h4><p class="pn-notes">Bring the panel prototypes.</p>
    <button type="button" class="pn-link" tabindex="-1">${ico("late")}<span>Running late</span></button>
  </div><div class="ttoast">Opening Google Meet…</div>`;

  const QA = `<div class="qa-row">${ico("spark", "qa-ic")}<span class="qa-tx"><span class="qa-ph">Lunch with Ana tomorrow 1pm</span><span class="qa-typed"></span><i class="qa-caret"></i></span><kbd class="qa-key">return</kbd></div>
    <div class="qa-rule"></div>
    <div class="qa-st"><span class="qa-pv">${ico("cal")}<b class="qa-pvt">New event</b></span><span class="qa-cal"><i></i>Life${ico("chevD")}</span><span class="qa-ok">${ico("check")}Added<em>· Tomorrow 1:00 PM</em><u>Undo</u></span></div>`;

  const HRS = 9, HH = 46;
  const WDAYS = [["Mon", 26], ["Tue", 27], ["Wed", 28], ["Thu", 29], ["Fri", 30]];
  const EVW = [
    [0, 10, 11, "Planning", "work", "10:00 – 11:00"], [0, 13, 14, "Lunch", "life", "1:00 – 2:00 PM"],
    [1, 9.5, 10.25, "Team standup", "work", "9:30 – 10:15"], [1, 11, 12, "Design review", "work", "11:00 – 12:00", "l", "design"], [1, 11.5, 12.25, "Roadmap sync", "work", "11:30 – 12:15", "r", "roadmap"], [1, 12.75, 13.75, "Lunch with Ana", "life", "12:45 – 1:45"], [1, 14, 14.5, "1:1 with Mira", "work", "2:00 – 2:30"],
    [2, 10, 11, "Customer interviews", "work", "10:00 – 11:00"], [2, 13.5, 14.25, "Dentist", "life", "1:30 – 2:15"],
    [3, 9, 11, "Deep work", "self", "9:00 – 11:00"], [3, 14, 15, "Hiring sync", "work", "2:00 – 3:00"],
    [4, 9.5, 10, "Weekly review", "work", "9:30 – 10:00"], [4, 12, 13, "Lunch with Sam", "life", "12:00 – 1:00"]
  ];
  const chip = (e) => `<div class="wn-ev ${e[4]}${e[6] ? ` ${e[6]}` : ""}" data-d="${e[0]}"${e[7] ? ` data-e="${e[7]}"` : ""} style="top:${(e[1] - HRS) * HH + 1}px;height:${(e[2] - e[1]) * HH - 2}px">${e[3]}${e[2] - e[1] >= 0.75 ? `<small>${e[5]}</small>` : ""}${e[6] ? '<i class="wn-ring"></i>' : ""}</div>`;
  const WIN = `<div class="wn">
    <div class="wn-tb"><span class="wn-tl"><i></i><i></i><i></i></span><button type="button" tabindex="-1">${ico("side")}</button><span class="wn-nav"><button type="button" tabindex="-1">${ico("chevL")}</button><button type="button" tabindex="-1">${ico("chevR")}</button><button type="button" class="wn-today" tabindex="-1">Today</button></span><b class="wn-title">Oct 26 – 30, 2026</b><span class="wn-seg"><span>Day</span><span class="on">Week</span><span>Month</span></span><span class="wn-tools"><button type="button" tabindex="-1">${ico("search")}</button><button type="button" tabindex="-1">${ico("plus")}</button></span></div>
    <div class="wn-days"><span></span>${WDAYS.map(([w, d]) => `<span class="wn-day${d === 27 ? " today" : ""}"><small>${w}</small><b>${d}</b></span>`).join("")}</div>
    <div class="wn-allday"><small>all day</small><span></span><span></span><span></span><span></span><span><i class="wn-ad">Mom’s birthday</i></span></div>
    <div class="wn-grid"><div class="wn-hours">${[10, 11, 12, 13, 14].map((h) => `<span style="top:${(h - HRS) * HH}px">${h === 12 ? "12 PM" : h > 12 ? `${h - 12} PM` : `${h} AM`}</span>`).join("")}</div>
      <div class="wn-cols">${WDAYS.map(([, d], i) => `<div class="wn-col${d === 27 ? " today" : ""}">${EVW.filter((e) => e[0] === i).map(chip).join("")}${d === 27 ? `<i class="wn-now" style="top:${(10.97 - HRS) * HH}px"></i><span class="wn-pill" data-t="pill" style="top:${(12.25 - HRS) * HH + 3}px">double-booked</span>` : ""}</div>`).join("")}</div>
    </div>
    <div class="cp"><div class="cp-h tcph">double-booked<span>11:30 – 12:00</span><kbd>← → · D</kbd></div>
      <div class="cp-cols">
        <div class="cp-col"><i class="cp-bar"></i><div class="cp-tx"><b class="cp-t">Design review</b><span class="cp-s">11:00 – 12:00</span><span class="cp-o">overlaps 11:30 – 12:00</span><span class="cp-d">Studio 2 · 3 people</span><button type="button" class="cp-btn" tabindex="-1">Decline</button></div></div>
        <div class="cp-col focus" data-t="cpr"><i class="cp-bar"></i><div class="cp-tx"><b class="cp-t">Roadmap sync</b><span class="cp-s">11:30 – 12:15</span><span class="cp-o">overlaps 11:30 – 12:00</span><span class="cp-d">Google Meet · from Priya Natarajan</span><button type="button" class="cp-btn" tabindex="-1" data-t="decl">Decline</button><span class="cp-rs">Sending in <b class="tcprs">8s</b> · <u>Undo</u></span></div></div>
      </div></div>
  </div>`;

  const PHONE = `<div class="ph-sb"><b>11:00</b><span class="ph-sig"><i></i><i></i><i></i></span></div>
    <div class="ph-di"><div class="di-in"><div class="di-top">${ico("video")}<b>Design review</b><span class="di-cd"><span class="tdicd">59:58</span><small>left</small></span></div><div class="di-bot"><span>Ends 12:00 PM</span><b class="di-join">${ico("video")}Join</b></div></div></div>
    <div class="ph-head"><span class="ph-date">Tuesday, Oct 27</span><h5>Today</h5></div>
    <div class="ph-hero"><span class="k">Next <em>· now</em></span><b>Design review</b><span>11:00 AM – 12:00 PM · Studio 2</span><button type="button" class="ph-join" tabindex="-1" data-t="pjoin">${ico("video")}Join Google Meet</button></div>
    <div class="ph-sec"><span>Inbox</span><em class="ph-n">1</em></div>
    <div class="ph-inv"><div class="ph-inv-in"><div><b>Launch kickoff</b><small>Tomorrow 3:00 PM · Noor Haddad</small><div class="ph-rbs"><button type="button" class="a" tabindex="-1">Accept</button><button type="button" tabindex="-1">Maybe</button><button type="button" tabindex="-1">Decline</button></div></div></div></div>
    <span class="ph-tap"></span>`;

  root.innerHTML = `<div class="ts" aria-hidden="true">
    <div class="tm">
      <div class="hd-wall"><i class="dusk"></i><i class="hd-sun"></i><i class="stars"></i><i class="morn"></i><svg class="hd-hills" viewBox="0 0 800 220" preserveAspectRatio="none"><path class="hl1" d="M0 120 C140 60 260 70 400 110 S660 150 800 90 V220 H0z"/><path class="hl2" d="M0 170 C160 120 320 130 460 160 S700 190 800 150 V220 H0z"/></svg></div>
      <div class="hd-bar"><span class="hd-bar-l"><i class="hd-apple"></i><b>Cadence</b><i style="width:26px"></i><i style="width:30px"></i><i style="width:24px"></i></span><span class="hd-bar-r"><i class="hd-ico"></i><i class="hd-ico"></i><span class="hd-item on" data-t="item"><b>Design review</b> <span class="hd-in tmin"><span class="rl tin"><span>in</span></span> <span class="rl tn"><span>6</span></span><span class="tmu">m</span></span> <span class="hd-sep">·</span> <b class="rl tk"><span>10:54</span></b><i class="hd-badge"></i></span></span></div>
      <div class="tp pn"><div class="tl" data-l="prep">${PREP}</div><div class="tl" data-l="main">${MAIN}</div><div class="tl" data-l="win">${WIN}</div></div>
      <div class="qa pn">${QA}</div>
    </div>
    <div class="ph tph">${PHONE}</div>
    <svg class="tcur" viewBox="0 0 15 22"><path d="M0 0v17.2l4.5-4 3 8.8 2.7-1-3-8.4h7.8z" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>
  </div>`;

  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
  const ts = $(".ts"), tm = $(".tm"), tp = $(".tp"), cur = $(".tcur"), qa = $(".qa"), phone = $(".tph");
  const L = { prep: $('[data-l="prep"]'), main: $('[data-l="main"]'), win: $('[data-l="win"]') };
  const T = Object.fromEntries($$("[data-t]").map((el) => [el.dataset.t, el]));
  const G = Object.fromEntries($$("[data-g]").map((el) => [el.dataset.g, el]));

  const cache = new WeakMap();
  const st = (el, prop, val) => { let c = cache.get(el); if (!c) cache.set(el, (c = {})); if (c[prop] !== val) { c[prop] = val; el.style[prop] = val; } };
  const tx = (el, text) => { if (el.__tx !== text) { el.__tx = text; el.textContent = text; } };
  const cls = (el, name, on) => el.classList.toggle(name, !!on);
  const show = (el, p) => { st(el, "opacity", String(+p.toFixed(3))); st(el, "visibility", p > 0.001 ? "visible" : "hidden"); };
  const press = (el, lt, t0, scale = 0.95, d = 0.14) => st(el, "transform", lt >= t0 && lt < t0 + d ? `scale(${scale})` : "");
  const pop = (el, lt, t0, d = 0.3) => { const p = SK(lt - t0); show(el, prog(lt, t0, 0.18)); st(el, "transform", `translate(-50%, ${lerp(16, 0, p)}px)`); if (d && lt > t0 + d) { show(el, 1 - prog(lt, t0 + d, 0.25)); } };
  const growTo = (el, lt, t0, h, slide = 36) => { const p = SP(lt - t0); st(el, "height", `${(h * p).toFixed(1)}px`); st(el, "opacity", String(prog(lt, t0 + 0.08, 0.3).toFixed(3))); st(el.firstElementChild, "transform", `translateX(${(slide * (1 - p)).toFixed(1)}px)`); };
  function roll(el, text, since) {
    const spans = el.children;
    if (el.__cur !== text) {
      el.__prev = el.__cur; el.__cur = text;
      el.innerHTML = `<span>${el.__prev ?? text}</span><span>${text}</span>`;
    }
    const p = SP(since), q = eo(prog(since, 0, 0.3));
    if (spans.length < 2) return;
    st(spans[0], "transform", `translateY(${(-100 * q).toFixed(1)}%)`); st(spans[0], "opacity", String((1 - q).toFixed(3)));
    st(spans[1], "transform", `translateY(${(100 * (1 - p)).toFixed(1)}%)`); st(spans[1], "opacity", String(prog(since, 0, 0.2).toFixed(3)));
  }
  let k = 1;
  function pt(el, dx = 0.5, dy = 0.5) {
    const r = ts.getBoundingClientRect(), b = el.getBoundingClientRect();
    return [(b.left - r.left) / k + (b.width / k) * dx, (b.top - r.top) / k + (b.height / k) * dy];
  }

  const PANEL = { x: 268, y: 36, w: 308, h: 472, o: 1 };
  const PREPG = { ...PANEL, h: 352 };
  const WING = { x: 16, y: 56, w: 556, h: 392, o: 1 };
  const MAC0 = { s: 1, x: 0 }, MAC1 = { s: 0.84, x: -22 };
  const PH0 = { x: 650, o: 0 }, PH1 = { x: 372, o: 1 };
  const blend = (a, b, p) => { const o = {}; for (const key in b) o[key] = lerp(a[key], b[key], p); return o; };
  const TYPED = "Lunch with Ana tomorrow 1pm";

  const CH = [
    {
      id: "join", n: "01", title: "Next meeting, one-click Join", line: "The menu bar counts down; at five minutes the panel opens and Join leads.",
      dur: 5.6, key: 3.25, layer: "prep",
      geom: (lt) => ({ ...PREPG, o: lt < 1.15 ? 0 : SK(lt - 1.15) }),
      mac: () => MAC0, phone: () => PH0,
      mins: (lt) => (lt < 1.0 ? 6 : 5), tick: (lt) => lt - 1.0,
      moves: [{ at: 0, to: [470, 470], d: 0, show: false }, { at: 2.0, to: [430, 420], d: 0, show: true }, { at: 2.2, to: () => pt(T.join, 0.55, 0.55), d: 0.65 }, { at: 3.1, press: T.join }, { at: 4.9, to: [330, 430], d: 0.5 }],
      render(lt) {
        press(T.join, lt, 3.1, 0.96);
        const toast = $(".ttoast", L.prep);
        if (lt >= 3.3) pop(toast, lt, 3.3, 1.5); else show(toast, 0);
        tx($(".tprepin", L.prep), "in 5m");
      }
    },
    {
      id: "reply", n: "02", title: "Answer invites in place", line: "Accept, Maybe or Decline right in the panel, with eight seconds to undo.",
      dur: 6.0, key: 4.7, layer: "main",
      geom: (lt) => ({ ...PANEL, h: sp(lt, 2.05, 472, 336) }), mac: () => MAC0, phone: () => PH0,
      mins: () => 4, tick: (lt) => lt,
      moves: [{ at: 1.3, to: () => pt(G.budget, 0.42, 0.5), d: 0.55 }, { at: 2.0, press: G.budget.querySelector(".pn-row") }, { at: 2.8, to: () => pt(T.accept, 0.5, 0.55), d: 0.5 }, { at: 3.4, press: T.accept }, { at: 5.4, to: [520, 300], d: 0.5 }],
      render(lt) {
        baseMain(lt, { budget: "grow" });
        badge(lt >= 0.5 ? SK(lt - 0.5) : 0);
        growTo(G.budget, lt, 0.7, 32);
        const r = G.budget.querySelector(".pn-row");
        cls(r, "on", lt >= 2.0 && lt < 2.5);
        press(r, lt, 2.0, 0.985);
        pushMain(lt >= 2.05 ? SP(lt - 2.05) : 0);
        const on = lt >= 3.4;
        cls(T.accept, "on", on);
        T.accept.parentElement.querySelectorAll(".pn-rb:not(.accept)").forEach((b) => cls(b, "off", on));
        press(T.accept, lt, 3.4, 0.94);
        const rs = $(".trs", L.main);
        if (on) { const n = 8 - Math.floor(lt - 3.45); rs.className = "pn-rs trs live"; if (rs.__n !== n) { rs.__n = n; rs.innerHTML = `Sending in <b>${n}s</b> · <button type="button" class="pn-undo" tabindex="-1">Undo</button>`; } }
        else { rs.className = "pn-rs trs"; tx(rs, "From Sam Lee"); rs.__n = null; }
      }
    },
    {
      id: "quick", n: "03", title: "Quick add in plain words", line: "Type it like you’d say it, press Return, and it lands on the right day.",
      dur: 6.4, key: 3.45, layer: "main",
      geom: (lt) => ({ ...PANEL, h: sp(lt, 0, 336, 472), o: lt < 1.2 ? 1 : lt < 4.5 ? sp(lt, 1.2, 1, 0.42, SS) : sp(lt, 4.5, 0.42, 1, SS) }),
      mac: () => MAC0, phone: () => PH0,
      mins: () => 3, tick: (lt) => lt,
      moves: [{ at: 0.55, to: () => pt(T.plus, 0.5, 0.55), d: 0.5 }, { at: 1.1, press: T.plus }, { at: 1.35, to: [548, 330], d: 0.55 }],
      render(lt) {
        baseMain(lt, { budget: true, accepted: true, push: 1 - SP(lt) });
        press(T.plus, lt, 1.1, 0.88);
        const open = lt >= 1.2 && lt < 4.45;
        const p = lt < 1.2 ? 0 : lt < 4.45 ? SK(lt - 1.2) : 1 - prog(lt, 4.45, 0.3);
        show(qa, open ? prog(lt, 1.2, 0.2) : lt >= 4.45 ? 1 - prog(lt, 4.45, 0.25) : 0);
        st(qa, "transform", `translateY(${lerp(-10, 0, p).toFixed(1)}px) scale(${lerp(0.97, 1, p).toFixed(4)})`);
        const n = clamp(Math.floor((lt - 1.5) / 0.068), 0, TYPED.length);
        const typed = TYPED.slice(0, n);
        tx($(".qa-typed", qa), typed);
        show($(".qa-ph", qa), n === 0 ? 1 : 0);
        show($(".qa-caret", qa), open && Math.floor(lt * 2) % 2 === 0 ? 1 : 0);
        const pv = $(".qa-pvt", qa);
        tx(pv, n >= TYPED.length ? "Tomorrow 1:00 PM" : n >= 23 ? "Tomorrow" : "New event");
        const keyEl = $(".qa-key", qa);
        const kp = lt >= 3.55 && lt < 4.1 ? 1 : 0;
        show(keyEl, kp ? 1 - prog(lt, 3.85, 0.25) : 0);
        st(keyEl, "transform", `scale(${lerp(0.9, 1, SK(lt - 3.55)).toFixed(3)})`);
        const done = lt >= 3.65;
        show($(".qa-pv", qa), done ? 0 : 1); show($(".qa-cal", qa), done ? 0 : 1);
        show($(".qa-ok", qa), done ? prog(lt, 3.65, 0.25) : 0);
        st($(".qa-ok .ic", qa), "transform", `scale(${lerp(0.4, 1, SK(lt - 3.65)).toFixed(3)})`);
        scrollAgenda(lt >= 4.5 ? -150 * SP(lt - 4.5) : 0);
        growTo(G.lunch2, lt, 4.75, 32);
      }
    },
    {
      id: "clash", n: "04", title: "See the clash before it bites", line: "Double-bookings outline themselves in the week; open both, decline one.",
      dur: 6.4, key: 4.55, layer: "win",
      geom: () => WING, mac: () => MAC0, phone: () => PH0,
      mins: () => 2, tick: (lt) => lt,
      moves: [{ at: 2.1, to: () => pt(T.pill, 0.5, 0.55), d: 0.6 }, { at: 2.8, press: T.pill }, { at: 3.5, to: () => pt(T.decl, 0.5, 0.55), d: 0.55 }, { at: 4.1, press: T.decl }, { at: 5.6, to: [300, 470], d: 0.5 }],
      render(lt) {
        if (lt > 0.4) baseMain(lt, { budget: true, accepted: true, lunch2: true, declined: lt >= 4.1 });
        $$(".wn-ev", L.win).forEach((e, i) => { const t0 = 0.75 + Number(e.dataset.d) * 0.08 + (i % 3) * 0.04; const p = SP(lt - t0); st(e, "opacity", String(prog(lt, t0, 0.25).toFixed(3))); st(e, "transform", `translateY(${(8 * (1 - p)).toFixed(1)}px)`); });
        const ring = lt >= 1.6 ? 0.55 + 0.45 * Math.sin((lt - 1.6) * 5) : 0;
        $$(".wn-ring", L.win).forEach((r) => st(r, "opacity", String(ring.toFixed(3))));
        const pill = T.pill, pp = SK(lt - 1.85);
        show(pill, lt >= 1.85 ? prog(lt, 1.85, 0.15) : 0);
        st(pill, "transform", `translateX(-50%) scale(${lt >= 2.8 && lt < 2.94 ? 0.92 : lerp(0.6, 1, pp).toFixed(3)})`);
        cls(pill, "hot", lt >= 2.7);
        const cp = $(".cp", L.win), cq = SK(lt - 2.85);
        show(cp, lt >= 2.85 ? prog(lt, 2.85, 0.16) : 0);
        st(cp, "transform", `translateY(${lerp(-8, 0, cq).toFixed(1)}px) scale(${lerp(0.96, 1, cq).toFixed(4)})`);
        const dec = lt >= 4.1;
        cls(T.decl, "on", dec); press(T.decl, lt, 4.1, 0.94);
        cls(T.cpr, "declined", dec);
        cls($('[data-e="roadmap"]', L.win), "declined", dec);
        tx($(".tcprs", L.win), `${8 - Math.floor(Math.max(0, lt - 4.15))}s`);
        const h = $(".tcph", L.win);
        cls(h, "resolved", dec); if (h.firstChild) h.firstChild.textContent = dec ? "resolved" : "double-booked";
      }
    },
    {
      id: "life", n: "05", title: "Work and life together", line: "Reminders tick off beside meetings; birthdays and weather share the day.",
      dur: 5.8, key: 4.3, layer: "main",
      geom: () => PANEL, mac: () => MAC0, phone: () => PH0,
      mins: () => 1, tick: (lt) => lt,
      moves: [{ at: 0.9, to: () => pt(T.remh, 0.3, 0.5), d: 0.55 }, { at: 1.5, press: T.remh }, { at: 2.1, to: () => pt(T.tick1, 0.5, 0.5), d: 0.45 }, { at: 2.6, press: T.tick1 }, { at: 4.6, to: [420, 500], d: 0.6 }, { at: 5.3, to: [420, 500], d: 0, show: false }],
      render(lt) {
        baseMain(lt, { budget: true, accepted: true, lunch2: true, declined: true });
        remOpen(lt >= 1.5 ? SP(lt - 1.5) : 0);
        press(T.remh, lt, 1.5, 0.985);
        const done = lt >= 2.6;
        cls(T.r1, "done", done); press(T.tick1, lt, 2.6, 0.86);
        st(T.tick1.firstElementChild, "transform", done ? `scale(${lerp(0.5, 1, SK(lt - 2.62)).toFixed(3)})` : "");
        tx($(".trem", L.main), done ? "1 reminder" : "2 reminders");
        growTo(G.bday, lt, 3.1, 32);
        ctx(lt >= 3.8 ? lt - 3.8 : -1);
      }
    },
    {
      id: "phone", n: "06", title: "On iPhone too", line: "The same Next card in your pocket, plus a Live Activity with Join. Coming soon.",
      dur: 6.0, key: 3.3, layer: "main",
      geom: () => PANEL, mac: () => MAC1, phone: () => PH1,
      mins: () => 0, tick: (lt) => lt,
      moves: [{ at: 0, to: [420, 500], d: 0, show: false }],
      render(lt) {
        baseMain(lt, { budget: true, accepted: true, lunch2: true, bday: true, declined: true, rem: 1, tick: true, weather: true, now: true });
        const di = $(".ph-di", phone), ip = SP(lt - 1.3);
        st(di, "width", `${lerp(74, 176, ip).toFixed(1)}px`); st(di, "height", `${lerp(24, 74, ip).toFixed(1)}px`);
        show($(".di-in", phone), prog(lt, 1.45, 0.3));
        tx($(".tdicd", phone), `59:${String(58 - Math.floor(lt)).padStart(2, "0")}`);
        const tap = $(".ph-tap", phone);
        if (lt >= 2.4 && lt < 3.0) { const [x, y] = pt(T.pjoin, 0.5, 0.5), r = phoneLocal(x, y), q = prog(lt, 2.4, 0.5); st(tap, "left", `${r[0].toFixed(1)}px`); st(tap, "top", `${r[1].toFixed(1)}px`); show(tap, 0.8 * (1 - q)); st(tap, "transform", `translate(-50%, -50%) scale(${lerp(0.4, 1.3, eo(q)).toFixed(3)})`); } else show(tap, 0);
        press(T.pjoin, lt, 2.45, 0.94, 0.25);
      }
    }
  ];
  const n = CH.length;
  const START = []; let TOTAL = 0;
  CH.forEach((c) => { START.push(TOTAL); TOTAL += c.dur; });

  function badge(p) { const b = $(".hd-badge"); st(b, "transform", `scale(${p.toFixed(3)})`); st(b, "opacity", p > 0 ? "1" : "0"); }
  function pushMain(p) {
    const m = $(".pn-main", L.main), s = $(".pn-sub", L.main);
    st(m, "transform", `translateX(${(-72 * p).toFixed(1)}px)`); st(m, "opacity", String((1 - 0.6 * p).toFixed(3)));
    st(s, "transform", `translateX(${(100 * (1 - p)).toFixed(2)}%)`); st(s, "visibility", p > 0.001 ? "visible" : "hidden");
  }
  function accepted(on) {
    const r = G.budget.querySelector(".pn-row");
    r.querySelector(".pn-bar").className = `pn-bar ${on ? "k-work" : "k-inv"}`;
    const dot = r.querySelector(".pn-dot"); if (dot) st(dot, "display", on ? "none" : "");
    const iv = $("[data-iv]", L.main); if (iv) st(iv, "display", on ? "none" : "");
    cls(T.accept, "on", on); T.accept.parentElement.querySelectorAll(".pn-rb:not(.accept)").forEach((b) => cls(b, "off", on));
    const rs = $(".trs", L.main); if (on) { rs.className = "pn-rs trs done"; if (rs.__n !== "done") { rs.__n = "done"; rs.innerHTML = `${ico("check")}Accepted · sent to Sam Lee`; } }
  }
  function baseMain(lt, s) {
    const far = (v) => (v ? -1 : 99);
    growTo(G.bday, lt, far(s.bday), 32, 0);
    growTo(G.lunch2, lt, far(s.lunch2), 32, 0);
    if (s.budget !== "grow") growTo(G.budget, lt, far(s.budget), 32, 0);
    accepted(!!s.accepted);
    remOpen(s.rem ? 1 : 0);
    cls(T.r1, "done", !!s.tick); st(T.tick1.firstElementChild, "transform", ""); tx($(".trem", L.main), s.tick ? "1 reminder" : "2 reminders");
    cls($('[data-r="roadmap"]', L.main), "declined", !!s.declined);
    ctx(s.weather ? 9 : -1);
    scrollAgenda(s.scroll || 0);
    pushMain(s.push || 0);
    badge(0);
  }
  function scrollAgenda(y) { st($(".pn-agenda-in", L.main), "transform", `translateY(${y.toFixed(1)}px)`); }
  function remOpen(p) { st($(".trb", L.main), "height", `${(68 * p).toFixed(1)}px`); st($(".pn-rem-c", L.main), "transform", `rotate(${(180 * p).toFixed(1)}deg)`); cls($(".pn-rem", L.main), "open", p > 0.5); }
  function ctx(since) {
    const w = $(".tctx-wx", L.main), c = $(".tctx", L.main);
    if (since < 0) { roll(w, `<span class="tctx-empty"></span>`, 9); roll(c, "3 meetings · Ana’s birthday", 9); st(w, "width", "0px"); return; }
    st(w, "width", "");
    roll(w, ico("sun", "pn-wx"), since); roll(c, "18°C · 3 meetings · Ana’s birthday", since);
  }
  function phoneLocal(x, y) { const r = phone.getBoundingClientRect(), s = ts.getBoundingClientRect(); const px = (r.left - s.left) / k, py = (r.top - s.top) / k; return [x - px, y - py]; }

  const rail = document.querySelector(".tr"), capN = document.querySelector(".tc-n"), capIn = document.querySelector(".tc-in"), capT = document.querySelector(".tc-t"), capL = document.querySelector(".tc-l");
  if (rail && !rail.children.length) rail.innerHTML = CH.map((c, i) => `<button type="button" class="tr-seg" role="tab" aria-label="Chapter ${i + 1}: ${c.title}" aria-selected="false"><span class="tr-bar"><i class="tr-fill"></i></span></button>`).join("");
  const segs = rail ? Array.from(rail.children) : [];

  function cursorAt(t, i, lt) {
    const c = CH[i], prev = CH[(i - 1 + n) % n];
    let moves = c.moves.filter((m) => m.at <= lt);
    let last = moves.length ? moves[moves.length - 1] : null;
    const lastPos = (ch) => { const ms = ch.moves.filter((m) => m.to); return ms.length ? ms[ms.length - 1] : null; };
    const res = (to) => (typeof to === "function" ? to() : to);
    let visible = true, pos;
    const posMoves = moves.filter((m) => m.to);
    const pm = posMoves.length ? posMoves[posMoves.length - 1] : null;
    const fromMove = posMoves.length > 1 ? posMoves[posMoves.length - 2] : lastPos(prev);
    if (!pm) { const lp = lastPos(prev); pos = lp ? res(lp.to) : [W / 2, H / 2]; visible = lp ? lp.show !== false : false; }
    else { const a = fromMove ? res(fromMove.to) : res(pm.to), b = res(pm.to), p = pm.d ? eo(prog(lt, pm.at, pm.d)) : 1; pos = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]; visible = pm.show !== false; }
    for (const m of moves) if (m.show !== undefined) visible = m.show;
    const pressing = moves.some((m) => m.press && lt >= m.at && lt < m.at + 0.14);
    const hideForPhone = c.id === "phone";
    show(cur, visible && !hideForPhone ? 1 : 0);
    st(cur, "transform", `translate(${pos[0].toFixed(1)}px, ${pos[1].toFixed(1)}px) scale(${pressing ? 0.88 : 1})`);
  }

  let lastI = -1;
  function render(t) {
    t = ((t % TOTAL) + TOTAL) % TOTAL;
    st(ts, "opacity", String(Math.min(prog(t, 0, 0.45), 1 - prog(t, TOTAL - 0.45, 0.45)).toFixed(3)));
    let i = 0; while (i < n - 1 && t >= START[i + 1]) i++;
    const c = CH[i], prev = CH[(i - 1 + n) % n], lt = t - START[i];
    const p = SP(lt);
    const g = blend(prev.geom(prev.dur), c.geom(lt), p);
    st(tp, "transform", `translate(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px) scale(${(0.94 + 0.06 * g.o).toFixed(4)})`);
    st(tp, "width", `${g.w.toFixed(1)}px`); st(tp, "height", `${g.h.toFixed(1)}px`);
    st(tp, "opacity", String(clamp(g.o, 0, 1).toFixed(3)));
    const m = blend(prev.mac(prev.dur), c.mac(lt), p);
    st(tm, "transform", `translate(${m.x.toFixed(1)}px, 0) scale(${m.s.toFixed(4)})`);
    const ph = blend(prev.phone(prev.dur), c.phone(lt), p);
    st(phone, "transform", `translate(${ph.x.toFixed(1)}px, 60px)`); show(phone, ph.o);
    for (const key in L) {
      const el = L[key];
      if (key === c.layer) show(el, c.layer === prev.layer ? 1 : prog(lt, 0.1, 0.3));
      else if (key === prev.layer && lt < 0.35) show(el, 1 - prog(lt, 0, 0.25));
      else show(el, 0);
    }
    if (prev.layer !== c.layer && lt < 0.35) prev.render(prev.dur);
    c.render(lt);
    if (i !== 2) show(qa, 0);
    const mins = c.mins(lt), since = c.tick(lt);
    const item = T.item;
    cls(item, "now", mins === 0);
    roll($(".tin"), mins === 0 ? "now" : "in", since);
    roll($(".tn"), mins === 0 ? "" : String(mins), since);
    st($(".tmu"), "display", mins === 0 ? "none" : "");
    roll($(".tk"), mins === 0 ? "11:00" : `10:5${10 - mins}`, since);
    tx($(".tnext", L.main), mins === 0 ? "now" : `in ${mins}m`);
    cursorAt(t, i, lt);
    segs.forEach((s, j) => { const f = j < i ? 1 : j > i ? 0 : lt / c.dur; st(s.firstElementChild.firstElementChild, "transform", `scaleX(${f.toFixed(4)})`); s.setAttribute("aria-selected", String(j === i)); });
    if (capN) {
      if (lastI !== i) { lastI = i; tx(capN, `${c.n} / 0${n}`); tx(capT, c.title); capL.innerHTML = c.line; }
      const q = prog(lt, 0.05, 0.3), e = eo(q);
      st(capIn, "opacity", String(q.toFixed(3))); st(capIn, "transform", `translateY(${(8 * (1 - e)).toFixed(1)}px)`);
    }
  }

  function fit() { k = root.clientWidth / W; ts.style.transform = `scale(${k})`; }
  fit();
  new ResizeObserver(fit).observe(root);

  let playing = false, base = 0, t0 = 0, hover = false, visible = true;
  const now = () => (playing ? base + (performance.now() - t0) / 1000 : base);
  function play() { if (playing || calm() || !visible || document.hidden || hover) return; playing = true; t0 = performance.now(); requestAnimationFrame(tick); }
  function pause() { if (!playing) return; base = now(); playing = false; }
  function tick() { if (!playing) return; let t = now(); if (t >= TOTAL) { base -= TOTAL; t -= TOTAL; } render(t); requestAnimationFrame(tick); }
  function seek(t, fade = true) {
    if (fade && !calm()) ts.animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.4 }, { opacity: 1 }], { duration: 320, easing: "ease-in-out" });
    base = t; t0 = performance.now(); render(t);
  }
  segs.forEach((s, j) => s.addEventListener("click", () => { seek(START[j] + (calm() ? CH[j].key : 0)); hover = false; play(); }));
  root.addEventListener("pointerenter", () => { hover = true; pause(); });
  root.addEventListener("pointerleave", () => { hover = false; play(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }, { threshold: 0.2 }).observe(root);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  RM.addEventListener("change", () => { if (calm()) { pause(); seek(START[0] + CH[0].key, false); } else play(); });

  if (calm()) seek(START[0] + CH[0].key, false);
  else { render(0); play(); }
  window.CadenceTour = { seek: (i) => seek(START[i] + (calm() ? CH[i].key : 0)), render, chapters: CH, total: TOTAL, starts: START };
})();
