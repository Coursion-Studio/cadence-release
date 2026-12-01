(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const STATIC = new URLSearchParams(location.search).has("static");
  const calm = () => RM.matches || STATIC;
  const svg = (p, cls = "ic") => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true">${p}</svg>`;
  const I = {
    check: '<path d="m3.5 8.4 2.9 2.9 6.1-6.6"/>',
    video: '<rect x="1" y="4.2" width="9.6" height="7.6" rx="1.6" fill="currentColor" stroke="none"/><path d="m11.4 7 3.6-2.2v6.4L11.4 9z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="8" cy="8" r="2.6"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/>',
    list: '<circle cx="3.5" cy="4.5" r="1.7"/><circle cx="3.5" cy="11.5" r="1.7"/><path d="M7.5 4.5h6.5M7.5 11.5h6.5"/>',
    cake: '<path d="M2.5 13.5h11M3.5 13.5V9.5h9v4M5 9.5V7.5h6v2M8 7.5V5.5"/><path d="M8 2.2c.7.8.7 1.6 0 2.2-.7-.6-.7-1.4 0-2.2z" fill="currentColor"/>',
    mac: '<rect x="1.5" y="3" width="13" height="8.5" rx="1.6"/><path d="M5.5 13.5h5M8 11.5v2"/>',
    cal: '<rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.8v2.4M10.5 1.8v2.4"/><rect x="4.5" y="8.5" width="2.5" height="2.5" rx=".5" fill="currentColor" stroke="none"/>'
  };
  const CURSOR = '<svg class="dm-cursor" viewBox="0 0 15 22" aria-hidden="true"><path d="M0 0v17.2l4.5-4 3 8.8 2.7-1-3-8.4h7.8z" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  function cursorFor(root) {
    const c = root.querySelector(".dm-cursor");
    const place = (target, dx = 0.5, dy = 0.5) => {
      if (typeof target === "number") return [target, dx];
      const r = root.getBoundingClientRect(), t = target.getBoundingClientRect();
      const z = root.offsetWidth ? r.width / root.offsetWidth : 1;
      return [(t.left - r.left) / z + (t.width / z) * dx, (t.top - r.top) / z + (t.height / z) * dy];
    };
    return {
      show() { c.classList.add("on"); },
      hide() { c.classList.remove("on"); },
      jump(target, dx, dy) {
        const [x, y] = place(target, dx, dy);
        c.style.transition = "none";
        c.style.transform = `translate(${x}px, ${y}px)`;
        void c.offsetWidth;
        c.style.transition = "";
      },
      async to(target, w, dx, dy) {
        const [x, y] = place(target, dx, dy);
        c.style.transition = "transform 0.48s cubic-bezier(0.23, 1, 0.32, 1)";
        c.style.transform = `translate(${x}px, ${y}px)`;
        await w(500);
      }
    };
  }
  const press = async (btn, w) => { btn.classList.add("press"); await w(130); btn.classList.remove("press"); };
  function roll(el, text) {
    const old = el.lastElementChild;
    if (old && old.textContent === text) return;
    if (calm()) { el.innerHTML = `<span>${text}</span>`; return; }
    const next = document.createElement("span");
    next.textContent = text;
    next.className = "in";
    el.appendChild(next);
    if (old) { old.className = "out"; setTimeout(() => old.remove(), 360); }
  }

  const KINDS = {};

  KINDS.reply = (el, ctl) => {
    el.innerHTML = `<div class="dm-card">
      <span class="dm-kick">Invitation · Noor Haddad</span>
      <b class="dm-title">Launch kickoff</b>
      <span class="dm-sub">Wed, Oct 28 · 3:00 – 4:00 PM · Google Meet</span>
      <div class="dm-rbs"><button type="button" class="dm-rb accept" data-r="accept" tabindex="-1">Accept</button><button type="button" class="dm-rb maybe" data-r="maybe" tabindex="-1">Maybe</button><button type="button" class="dm-rb decline" data-r="decline" tabindex="-1">Decline</button></div>
      <p class="dm-rs"></p></div>${CURSOR}`;
    const rs = el.querySelector(".dm-rs"), btns = [...el.querySelectorAll(".dm-rb")];
    const cur = cursorFor(el);
    const WORD = { accept: "Accepted", maybe: "Maybe", decline: "Declined" };
    const base = () => { rs.className = "dm-rs"; rs.innerHTML = "From Noor Haddad · 4 invited"; };
    const choose = (k) => btns.forEach((b) => { b.classList.toggle("on", b.dataset.r === k); b.classList.toggle("off", !!k && b.dataset.r !== k); });
    const pending = (n) => { rs.className = "dm-rs live"; rs.innerHTML = `Sending in <b>${n}s</b> · <button type="button" class="dm-undo" data-undo tabindex="-1">Undo</button>`; };
    const sent = (k) => { rs.className = "dm-rs done"; rs.innerHTML = `${svg(I.check)}${WORD[k]} · sent to Noor Haddad`; };
    async function flow(k, w, btn) {
      if (btn) await press(btn, w);
      choose(k);
      for (let n = 8; n > 5; n--) { pending(n); await w(1000); }
      sent(k);
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-r]"), u = e.target.closest("[data-undo]");
      if (b) ctl.user(async (w) => { cur.hide(); await flow(b.dataset.r, w, null); });
      else if (u) ctl.user(() => { choose(null); base(); });
    });
    return {
      reset() { cur.hide(); cur.jump(250, 210); choose(null); base(); },
      async run(w) { await w(700); cur.show(); await cur.to(btns[0], w, 0.55, 0.6); await w(250); await flow("accept", w, btns[0]); await w(500); cur.hide(); await w(1600); },
      mid() { choose("accept"); pending(5); cur.show(); cur.jump(btns[0], 0.55, 0.6); }
    };
  };

  KINDS.join = (el, ctl) => {
    el.innerHTML = `<div class="dm-mb"><i class="ap"></i><b>Cadence</b><i></i><i></i><span class="sp"></span><span class="dm-mbi"><b>Design review</b> <em data-in>in <span class="rl" data-n><span>5</span></span>m</em><em> · </em><b class="rl" data-c><span>10:55</span></b></span></div>
      <div class="dm-card dm-prep show"><span class="dm-kick">Next <em data-k>· in 5m</em></span><b class="dm-title">Design review</b><span class="dm-sub">11:00 AM – 12:00 PM · Studio 2</span>
      <div class="dm-ppl"><i class="yes"></i><i class="yes"></i><i class="maybe"></i><span>Noor, Leo, Mira</span></div>
      <button type="button" class="dm-join" tabindex="-1">${svg(I.video)}Join Google Meet</button></div>
      <div class="dm-toast">Opening Google Meet…</div>${CURSOR}`;
    const q = (s) => el.querySelector(s);
    const mbi = q(".dm-mbi"), nEl = q("[data-n]"), cEl = q("[data-c]"), inEl = q("[data-in]"), kEl = q("[data-k]"), join = q(".dm-join"), toast = q(".dm-toast"), card = q(".dm-prep");
    const cur = cursorFor(el);
    function set(n) {
      const now = n <= 0;
      mbi.classList.toggle("now", now);
      inEl.hidden = now;
      roll(cEl, now ? "11:00" : `10:5${10 - n}`);
      if (!now) roll(nEl, String(n));
      kEl.textContent = now ? "· now" : `· in ${n}m`;
      join.classList.toggle("hot", n > 0 && n <= 2);
    }
    async function go(w) { await press(join, w); toast.classList.add("on"); await w(1600); toast.classList.remove("on"); }
    join.addEventListener("click", () => ctl.user(async (w) => { cur.hide(); await go(w); }));
    return {
      reset() { cur.hide(); cur.jump(250, 230); toast.classList.remove("on"); set(5); },
      async run(w) {
        for (let n = 4; n >= 0; n--) { await w(700); set(n); }
        await w(300); cur.show(); await cur.to(join, w, 0.5, 0.6); await w(200); await go(w); cur.hide(); await w(700);
      },
      mid() { set(2); }
    };
  };

  KINDS.life = (el, ctl) => {
    el.innerHTML = `<div class="dm-ag"><div class="dm-band"><span>Today</span><em class="dm-wx">${svg(I.sun)}18°C · Clear</em></div>
      <button type="button" class="dm-remh" tabindex="-1">${svg(I.list)}<span data-remc>2 reminders</span></button>
      <div class="dm-r" data-i="0"><button type="button" class="dm-tick blue" tabindex="-1" aria-label="Complete Send invoice">${svg(I.check)}</button><b>Send invoice</b><small>4:00 PM</small></div>
      <div class="dm-r" data-i="1"><button type="button" class="dm-tick green" tabindex="-1" aria-label="Complete Renew passport">${svg(I.check)}</button><b>Renew passport</b></div>
      <div class="dm-rows"><div class="dm-grow" data-bday><div><div class="dm-row"><i class="bar bday"></i><span class="t">All day</span><span class="ti">${svg(I.cake)}Ana’s birthday</span></div></div></div>
        <div class="dm-row"><i class="bar"></i><span class="t">11:00 AM</span><span class="ti">Design review</span></div>
        <div class="dm-row"><i class="bar life"></i><span class="t">12:45 PM</span><span class="ti">Lunch with Ana</span></div></div></div>`;
    const rows = [...el.querySelectorAll(".dm-r")], count = el.querySelector("[data-remc]"), bday = el.querySelector("[data-bday]"), wx = el.querySelector(".dm-wx");
    const tally = () => { const n = rows.filter((r) => !r.classList.contains("done")).length; count.textContent = n ? `${n} reminder${n > 1 ? "s" : ""}` : "All done"; };
    const tick = (i, on) => { rows[i].classList.toggle("done", on); tally(); };
    el.addEventListener("click", (e) => { const t = e.target.closest(".dm-tick"); if (t) ctl.user(() => { const r = t.closest(".dm-r"); tick(Number(r.dataset.i), !r.classList.contains("done")); }); });
    return {
      reset() { rows.forEach((r) => r.classList.remove("done")); tally(); bday.classList.remove("on"); wx.classList.remove("on"); },
      async run(w) { await w(700); tick(0, true); await w(900); tick(1, true); await w(600); bday.classList.add("on"); await w(900); wx.classList.add("on"); await w(1500); },
      mid() { tick(0, true); bday.classList.add("on"); }
    };
  };

  KINDS.phone = (el, ctl) => {
    const inv = (t, s, i) => `<div class="ph-inv" data-i="${i}"><div class="ph-inv-in"><div><b>${t}</b><small>${s}</small><div class="ph-rbs"><button type="button" class="a" data-r="accept" tabindex="-1">Accept</button><button type="button" data-r="maybe" tabindex="-1">Maybe</button><button type="button" data-r="decline" tabindex="-1">Decline</button></div></div><span class="ph-chip">${svg(I.check)}<span>Accepted</span></span></div></div>`;
    el.innerHTML = `<div class="ph">
      <div class="ph-sb"><b>9:41</b><span class="ph-sig"><i></i><i></i><i></i></span></div>
      <div class="ph-head"><span class="ph-date">Tuesday, Oct 27</span><h5>Today</h5></div>
      <div class="ph-hero"><span class="k">Next · in 20m</span><b>Design review</b><span>11:00 AM · Studio 2</span></div>
      <div class="ph-sec"><span>Inbox</span><em class="ph-n">2</em></div>
      ${inv("Roadmap sync", "11:30 AM · Priya Natarajan", 0)}
      ${inv("Launch kickoff", "Tomorrow 3 PM · Noor Haddad", 1)}
      <span class="ph-tap"></span></div>`;
    const rows = [...el.querySelectorAll(".ph-inv")], n = el.querySelector(".ph-n"), tap = el.querySelector(".ph-tap"), ph = el.querySelector(".ph");
    const WORD = { accept: "Accepted", maybe: "Maybe", decline: "Declined" };
    const tally = () => { const left = rows.filter((r) => !r.dataset.state).length; if (n.textContent !== String(left)) { n.textContent = String(left); n.classList.add("bump"); setTimeout(() => n.classList.remove("bump"), 400); } };
    const tapAt = (btn) => { const r = ph.getBoundingClientRect(), b = btn.getBoundingClientRect(); const z = ph.offsetWidth ? r.width / ph.offsetWidth : 1; tap.style.left = `${(b.left - r.left + b.width / 2) / z}px`; tap.style.top = `${(b.top - r.top + b.height / 2) / z}px`; tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go"); };
    async function answer(i, k, w, auto) {
      const row = rows[i], btn = row.querySelector(`[data-r="${k}"]`);
      if (auto) tapAt(btn);
      btn.classList.add("press"); await w(260); btn.classList.remove("press");
      row.querySelector(".ph-chip span").textContent = WORD[k];
      row.dataset.state = k; tally();
      await w(1100); row.classList.add("gone");
    }
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); if (!b) return; const row = b.closest(".ph-inv"); if (row.dataset.state) return; ctl.user((w) => answer(Number(row.dataset.i), b.dataset.r, w, false)); });
    return {
      reset() { rows.forEach((r) => { delete r.dataset.state; r.classList.remove("gone"); r.querySelectorAll(".press").forEach((b) => b.classList.remove("press")); }); tally(); },
      async run(w) { await w(900); await answer(0, "accept", w, true); await w(500); await answer(1, "maybe", w, true); await w(1200); },
      mid() { const row = rows[0]; row.querySelector('[data-r="accept"]').classList.add("press"); row.dataset.state = "accept"; tally(); }
    };
  };

  KINDS.accounts = (el, ctl) => {
    const row = (p, logo, name, mail) => `<div class="ac-row" data-p="${p}"><i class="ac-logo ${logo}">${logo === "g" ? "G" : logo === "i" ? "☁︎" : ""}</i><div><b>${name}</b><small>${mail}</small></div><button type="button" class="ac-btn" tabindex="-1">Connect</button><span class="ac-st busy"><i class="spin"></i><span>Signing in…</span></span><span class="ac-st on"><i class="dot"></i><span>Replies via ${name}</span></span></div>`;
    el.innerHTML = `<div class="dm-card"><span class="dm-kick">Accounts</span>
      ${row("google", "g", "Google", "example@coursion.studio")}
      ${row("ms", "m", "Microsoft 365", "team@coursion.studio")}
      <div class="ac-row" data-s="on"><i class="ac-logo i">☁︎</i><div><b>iCloud</b><small>On this Mac</small></div><span class="ac-st on"><i class="dot"></i><span>Connected</span></span></div>
      <div class="ac-row"><i class="ac-logo plus">+</i><div><b>Add account</b><small>Fastmail, Nextcloud, any CalDAV</small></div></div></div>${CURSOR}`;
    const rows = ["google", "ms"].map((p) => el.querySelector(`[data-p="${p}"]`));
    const cur = cursorFor(el);
    async function connect(r, w, withCursor) {
      const b = r.querySelector(".ac-btn");
      if (withCursor) { cur.show(); await cur.to(b, w, 0.5, 0.6); await w(150); }
      await press(b, w); r.dataset.s = "busy"; await w(1300); r.dataset.s = "on";
    }
    el.addEventListener("click", (e) => { const b = e.target.closest(".ac-btn"); if (b) ctl.user(async (w) => { cur.hide(); await connect(b.closest(".ac-row"), w, false); }); });
    return {
      reset() { cur.hide(); cur.jump(270, 220); rows.forEach((r) => delete r.dataset.s); },
      async run(w) { await w(500); await connect(rows[0], w, true); await w(200); await connect(rows[1], w, true); await w(300); cur.hide(); await w(1300); },
      mid() { rows[0].dataset.s = "on"; rows[1].dataset.s = "busy"; cur.show(); cur.jump(rows[1].querySelector(".ac-st.busy"), 0.5, 0.5); }
    };
  };

  KINDS.privacy = (el, ctl) => {
    el.innerHTML = `<div><div class="pv-row">
      <div class="pv-node"><i>${svg(I.mac, "")}</i><b>Your Mac</b></div>
      <div class="pv-line"><span class="pv-mid"><b>0</b><small>servers in between</small></span><span class="pv-pkt">${svg(I.check)}Accepted</span></div>
      <div class="pv-node" data-prov><i>${svg(I.cal, "")}</i><b>Google Calendar</b><small>Delivered</small></div>
    </div><p class="pv-cap">Device to provider. Nothing of ours in between.</p></div>`;
    const pkt = el.querySelector(".pv-pkt"), prov = el.querySelector("[data-prov]"), line = el.querySelector(".pv-line");
    let anim = null;
    const dist = () => line.offsetWidth + 28 - pkt.offsetWidth;
    return {
      reset() { if (anim) anim.cancel(); anim = null; pkt.style.opacity = "0"; pkt.style.transform = "translate(0, -50%)"; prov.classList.remove("hit"); },
      async run(w) {
        await w(600);
        pkt.style.opacity = "1";
        anim = pkt.animate([{ transform: "translate(0, -50%)" }, { transform: `translate(${dist()}px, -50%)` }], { duration: 1700, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" });
        await w(1700);
        prov.classList.add("hit"); pkt.style.opacity = "0";
        await w(1500);
      },
      mid() { pkt.style.opacity = "1"; pkt.style.transform = `translate(${dist() / 2}px, -50%)`; }
    };
  };

  function mount(el, auto = true) {
    const make = KINDS[el.dataset.demo];
    if (!make) return null;
    el.classList.add(`dm-k-${el.dataset.demo}`);
    const offset = (mount.n = (mount.n || 0) + 1) % 6 * 420;
    let gen = 0, looping = false, visible = false, idleT = 0, startT = 0, userGen = 0, api = null;
    const w = (ms) => new Promise((res) => { const g = gen; setTimeout(() => { if (g === gen) res(); }, ms); });
    async function loop() {
      if (looping) return;
      looping = true;
      const g = ++gen;
      while (g === gen) {
        api.reset(); await w(200); if (g !== gen) break;
        await api.run(w);
      }
    }
    const stop = () => { gen++; looping = false; clearTimeout(startT); };
    const start = () => { if (calm()) { api.reset(); api.mid(); return; } clearTimeout(startT); startT = setTimeout(loop, offset); };
    const ctl = {
      el, start, stop,
      user(fn) {
        stop(); clearTimeout(idleT);
        const ug = ++userGen, g = gen;
        const uw = (ms) => new Promise((res) => setTimeout(() => { if (ug === userGen && g === gen) res(); }, ms));
        fn(uw);
        idleT = setTimeout(() => { if ((visible || !auto) && ug === userGen) { api.reset(); start(); } }, 4000);
      }
    };
    api = make(el, ctl);
    api.reset();
    el.__demo = ctl;
    if (auto) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.3 }).observe(el);
      document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (visible) start(); });
    }
    if (calm()) api.mid();
    return ctl;
  }

  window.CadenceDemos = { mount, get: (el) => el.__demo, calm };
})();
