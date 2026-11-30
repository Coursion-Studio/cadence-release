(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const MODE = new URLSearchParams(location.search).has("static") ? "static" : "";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  $$(".dm[data-demo]").forEach((el) => window.CadenceDemos.mount(el, el.dataset.auto !== "off"));

  $$('[data-stage="inbox"]').forEach((section) => {
    const box = $(".ibx", section), list = $(".ibx-list", box), count = $(".ibx-count", box);
    const INVITES = [
      { title: "Design review", when: "Today 2:00 – 3:00 PM", who: "Maya Chen", n: 6, via: "Google", clash: true },
      { title: "Q4 planning", when: "Fri 9:00 AM – 12:00 PM", who: "Jonas Weber", n: 12, via: "Microsoft 365" },
      { title: "Dinner with the Okafors", when: "Sat 7:30 – 10:00 PM", who: "Ada Okafor", n: 4, via: "iCloud" }
    ];
    const WORD = { accept: "Accepted", maybe: "Maybe", decline: "Declined" };
    let rows = [], inView = false;
    const calm = () => RM.matches || MODE;
    function build() {
      list.innerHTML = "";
      rows = INVITES.map((inv, i) => {
        const li = document.createElement("li");
        li.className = "ibx-row"; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === 0)); li.tabIndex = i === 0 ? 0 : -1;
        li.innerHTML = `<div class="ibx-in"><span class="ibx-dot" aria-hidden="true"></span><div class="ibx-tx"><span class="ibx-t"><span>${inv.title}</span>${inv.clash ? '<em class="ibx-clash">double-booked</em>' : ""}</span><span class="ibx-m">${inv.when} · ${inv.who} · ${inv.n} invited</span></div><div class="ibx-act"><div class="ibx-btns"><button type="button" class="ibx-btn accept" data-r="accept">Accept<kbd>A</kbd></button><button type="button" class="ibx-btn" data-r="maybe">Maybe<kbd>M</kbd></button><button type="button" class="ibx-btn" data-r="decline">Decline<kbd>D</kbd></button></div><div class="ibx-state"><span class="ibx-chip"><span class="ibx-word"></span><span class="sub"></span></span><button type="button" class="ibx-undo">Undo</button></div></div></div>`;
        const row = { li, inv, state: null, timers: [] };
        li.addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); select(row, !b); if (b) reply(row, b.dataset.r); if (e.target.closest(".ibx-undo")) undo(row); });
        list.appendChild(li);
        return row;
      });
      box.classList.remove("empty"); tally();
    }
    const open = () => rows.filter((r) => !r.state);
    const visible = () => rows.filter((r) => !r.li.classList.contains("gone"));
    function tally() { const n = open().length; if (count.textContent !== String(n)) { count.textContent = String(n); count.classList.add("bump"); setTimeout(() => count.classList.remove("bump"), 240); } }
    function select(row, focus) { rows.forEach((r) => { const on = r === row; r.li.setAttribute("aria-selected", String(on)); r.li.tabIndex = on ? 0 : -1; }); if (focus && row) row.li.focus({ preventScroll: true }); }
    const selected = () => rows.find((r) => r.li.getAttribute("aria-selected") === "true");
    function label(row, sub) { $(".ibx-word", row.li).textContent = WORD[row.state]; $(".ibx-chip .sub", row.li).textContent = sub; }
    function reply(row, kind) {
      if (!row || row.state) return;
      row.state = kind; row.li.dataset.state = kind; label(row, `· sent through ${row.inv.via}`); tally();
      if (calm()) { label(row, "· confirmed"); return; }
      row.timers.push(setTimeout(() => label(row, "· confirmed"), 1100));
      row.timers.push(setTimeout(() => retire(row), 2600));
    }
    function undo(row) { if (!row.state) return; row.timers.forEach(clearTimeout); row.timers = []; row.state = null; delete row.li.dataset.state; select(row, true); tally(); }
    function retire(row) { row.li.classList.add("gone"); const next = visible().find((r) => !r.state); if (selected() === row) select(next, document.activeElement === row.li); if (!visible().length) setTimeout(() => box.classList.add("empty"), 280); }
    $(".ibx-reset", box).addEventListener("click", () => { build(); select(rows[0], true); });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.3 }).observe(section);
    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const inside = box.contains(document.activeElement);
      if (!inView && !inside) return;
      const map = { a: "accept", m: "maybe", d: "decline" }[e.key.toLowerCase()];
      if (map) { const row = selected(); if (row && !row.state) { e.preventDefault(); reply(row, map); } return; }
      if (!inside || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
      const vis = visible(), at = vis.indexOf(selected());
      const to = vis[Math.max(0, Math.min(vis.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))];
      if (to) { e.preventDefault(); select(to, true); }
    });
    build();
    if (MODE) reply(rows[0], "accept");
  });

  $$(".brew[data-cmd]").forEach((btn) => {
    const state = $(".brew-state", btn);
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(btn.dataset.cmd); state.textContent = "Copied"; } catch (_) { state.textContent = "Press ⌘C"; }
      setTimeout(() => (state.textContent = "Copy"), 1800);
    });
  });

  const spy = $$(".bar nav a[href^='#']");
  if (spy.length) {
    const map = new Map(spy.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      spy.forEach((a) => a.classList.remove("on"));
      map.get(e.target.id)?.classList.add("on");
    }), { rootMargin: "-40% 0px -55% 0px" });
    map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  const rise = $$(".ft, .sec-head, .ibx, .get-band .container > *");
  if (RM.matches || MODE || !("IntersectionObserver" in window)) rise.forEach((el) => el.classList.add("in"));
  else {
    $$(".ft-grid").forEach((g) => $$(".ft", g).forEach((el, i) => el.style.setProperty("--i", String(i % 3))));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    }), { threshold: 0.18 });
    rise.forEach((el) => io.observe(el));
    setTimeout(() => rise.forEach((el) => el.classList.add("in")), 8000);
  }
})();
