(() => {
  "use strict";
  const html = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, el = document) => el.querySelector(s);
  const tt = $(".tt");
  if (!tt) return;
  let tth = 0;
  function paintToggle() {
    const light = html.dataset.theme === "light";
    tt.setAttribute("aria-pressed", String(light));
    tt.setAttribute("aria-label", light ? "Switch to the Night theme" : "Switch to the Day theme");
    $(".lbl", tt).textContent = light ? "Day" : "Night";
  }
  function setTheme(t, animate) {
    if (animate && !RM.matches) {
      html.classList.add("theming");
      clearTimeout(tth);
      tth = setTimeout(() => html.classList.remove("theming"), 1000);
    }
    html.dataset.theme = t;
    try { localStorage.setItem("cadence-theme", t); } catch (_) {}
    paintToggle();
  }
  function wipe(t) {
    const r = tt.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(t, false));
    vt.ready.then(() => {
      html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 760, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards", pseudoElement: "::view-transition-new(root)" });
    });
  }
  const next = () => (html.dataset.theme === "light" ? "dark" : "light");
  tt.addEventListener("click", () => (document.startViewTransition && !RM.matches ? wipe(next()) : setTheme(next(), true)));
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("cadence-theme"); } catch (_) {}
    if (!saved) setTheme(e.matches ? "light" : "dark", true);
  });
  paintToggle();
  new MutationObserver(paintToggle).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
})();
