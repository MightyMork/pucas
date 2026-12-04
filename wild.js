/* Wild Éire region engine (prototype). The background is the painted region itself, full screen,
   with parallax (far sky and near ground move at different speeds), a few drifting particles that suit
   the place, and a colour palette taken from the painting. Menus rotate through the regions; a match
   shows its own stage. A new expansion only needs new paintings: the colours follow automatically. */
(function () {
  "use strict";
  const RG = window.__REGIONS__ || {}, KEYS = Object.keys(RG);
  const PART = { donegal: "spray", roscommon: "ember", leitrim: "leaf", kildare: "pollen", monaghan: "pollen", offaly: "firefly", antrim: "spray", carlow: "star",
    galway: "firefly", mayo: "spray", sligo: "leaf", meath: "pollen", clare: "pollen", kerry: "spray", laois: "leaf", dublin: "leaf", louth: "pollen" };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { ["sky", "land", "ground", "acc", "ink", "acct", "acctx"].forEach(n => CSS.registerProperty({ name: "--rg-" + n, syntax: "<color>", inherits: true, initialValue: "#000" })); } catch (e) {}
  const lum = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v < .04 ? v / 12.9 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const root = document.createElement("div"); root.id = "wild"; root.setAttribute("aria-hidden", "true");
  root.innerHTML = `<div class="wslot"><i class="wfar"></i><i class="wnear"></i></div><div class="wslot"><i class="wfar"></i><i class="wnear"></i></div><div class="wpart"></div><i class="wveil"></i>`;
  document.body.prepend(root);
  const slots = [...root.querySelectorAll(".wslot")], part = root.querySelector(".wpart");
  let cur = null, which = 0, lock = false;
  function particles(type, key) {
    part.innerHTML = ""; if (still()) return;
    /* pucas-v24: soft light, mist and weather on a canvas behind the page (fx/pucas-fx.js) instead of these particles */
    const amb = !!(window.pucasAmb && !window.__ambOff && pucasAmb(key)); root.classList.toggle("pfx-on", amb); if (amb) return;
    for (let i = 0; i < 12; i++) { const p = document.createElement("i"); p.className = "wp " + type; p.style.left = (Math.random() * 100) + "%"; p.style.top = (20 + Math.random() * 75) + "%";
      p.style.animationDelay = (-Math.random() * 9) + "s"; p.style.animationDuration = (6 + Math.random() * 6) + "s"; part.appendChild(p); }
  }
  /* every painting is fetched and decoded up front, so a change never shows a half-loaded picture */
  const cache = {};
  const load = src => cache[src] || (cache[src] = new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(ok); im.src = src; }));
  const idle = window.requestIdleCallback || (f => setTimeout(f, 400));
  idle(() => KEYS.forEach(k => load(RG[k].img)));
  const DUR = 900;
  let busy = false, pending = null, paused = false;
  /* soft swap for the names and the particles instead of a hard jump */
  function swapText(sel, txt) { document.querySelectorAll(sel).forEach(e => { if (e.textContent === txt) return; if (!e.animate || still() || !e.textContent) { e.textContent = txt; return; }
    e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }).onfinish = () => { e.textContent = txt; e.animate([{ opacity: 0, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" }); }; }); }
  function set(key, instant) {
    if (!RG[key]) return;
    if (busy) { pending = key; return; }
    if (key === cur) return;
    cur = key; const r = RG[key]; busy = true;
    /* colours glide (registered properties, see wild.css), names fade, particles fade */
    const st = document.documentElement.style;
    st.setProperty("--rg-sky", r.sky); st.setProperty("--rg-land", r.land); st.setProperty("--rg-ground", r.ground); st.setProperty("--rg-acc", r.acc); st.setProperty("--rg-ink", r.ink);
    { /* readable colours: button text picks dark or light, whichever reads better; if neither reaches 4.5:1 the
         button colour is nudged lighter. Accent used as TEXT on the dark plates gets its own lighter copy. */
      const mix = (h, w, t) => "#" + [0, 2, 4].map(i => Math.round(parseInt(h.substr(1 + i, 2), 16) * (1 - t) + parseInt(w.substr(1 + i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
      const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      let acc = r.acc, t = 0; while (Math.max(cr(acc, "#1b1410"), cr(acc, "#fffaf0")) < 4.6 && t < .6) { t += .04; acc = mix(r.acc, "#ffffff", t); }
      st.setProperty("--rg-acc", acc); st.setProperty("--rg-acct", cr(acc, "#1b1410") >= cr(acc, "#fffaf0") ? "#1b1410" : "#fffaf0");
      let tx = acc, u = 0; while (cr(tx, r.ink) < 4.6 && u < 1) { u += .05; tx = mix(acc, "#fffaf0", u); } st.setProperty("--rg-acctx", tx); }
    swapText(".rg-ga", r.ga); swapText(".rg-place", r.place);
    document.querySelectorAll("[data-rg]").forEach(e => e.classList.toggle("on", e.dataset.rg === key));
    part.style.opacity = 0;
    window.dispatchEvent(new CustomEvent("region", { detail: key }));
    load(r.img).then(() => {
      const on = slots[1 - which], off = slots[which]; which = 1 - which;
      on.querySelectorAll("i").forEach(x => { x.style.backgroundImage = `url(${r.img})`; });
      /* the new picture fades in ON TOP of the old one, which stays fully visible underneath until it is covered:
         no dark dip in the middle, which is what made the old crossfade flash */
      off.style.zIndex = 0; on.style.zIndex = 1;
      on.style.transition = "none"; on.style.opacity = 0; on.style.transform = "scale(1.04)";
      const finish = () => { off.style.opacity = 0; particles(PART[key] || "pollen", key); part.style.opacity = 1; busy = false;
        if (pending) { const p = pending; pending = null; if (p !== cur) set(p); } };
      if (instant || still()) { on.style.opacity = 1; on.style.transform = "none"; return finish(); }
      requestAnimationFrame(() => requestAnimationFrame(() => { on.style.transition = ""; on.style.opacity = 1; on.style.transform = "none"; setTimeout(finish, DUR + 40); }));
    });
  }
  const step = d => { const i = KEYS.indexOf(cur); set(KEYS[(i + d + KEYS.length) % KEYS.length]); };
  /* which region now: a match shows its stage; the menus start at your Púca's home and rotate */
  function sync() {
    const inMatch = (R === "match" || R === "result") && typeof matchCfg !== "undefined" && matchCfg && matchCfg.stage;
    /* set-up shows the place you picked (Mark, 3 Dec 2026): the background changes as soon as you tap a place */
    let setupStage = null; try { if (R === "setup" && kid) setupStage = deck().stage; } catch (e) {}
    lock = !!inMatch || !!setupStage;
    if (inMatch) return set(matchCfg.stage);
    if (setupStage && RG[setupStage]) return set(setupStage);
    if (!cur) { let k = "donegal"; try { if (kid) k = HOME_STAGE[K().puca] || k; } catch (e) {} set(k, true); }
    else set(cur);
    document.querySelectorAll(".rg-ga").forEach(e => e.textContent = RG[cur].ga);
    document.querySelectorAll(".rg-place").forEach(e => e.textContent = RG[cur].place);
    document.querySelectorAll("[data-rg]").forEach(e => e.classList.toggle("on", e.dataset.rg === cur));
  }
  setInterval(() => { if (!lock && !paused && R !== "cards" && R !== "packs" && !document.hidden && !still() && !document.querySelector(".hold,.ov,.growm,.winm,.hand-over")) step(1); }, 18000);
  /* parallax: far layer barely moves, near layer a little more, on page scroll and a slow idle sway.
     Whole pixels only: half-pixel moves made the pixel art shimmer. It no longer follows the finger,
     which dragged the painting around while you swiped. */
  const t0 = performance.now(); let last = "";
  (function frame(t) {
    const calm = typeof R !== "undefined" && (R === "cards" || R === "packs");
    let k;
    if (calm || still()) k = "0,0,0,0";
    else { const y = scrollY, sway = Math.sin((t - t0) / 7000); k = [Math.round(sway * 2), Math.round(-y * .04), Math.round(sway * 6), Math.round(-y * .16)].join(); }
    if (k !== last) { last = k; const [fx, fy, nx, ny] = k.split(",");
      slots.forEach(s => { s.querySelector(".wfar").style.transform = `translate3d(${fx}px,${fy}px,0) scale(1.08)`; s.querySelector(".wnear").style.transform = `translate3d(${nx}px,${ny}px,0) scale(1.16)`; }); }
    requestAnimationFrame(frame);
  })(t0);
  document.addEventListener("click", e => { const b = e.target.closest("[data-rgstep],[data-rg]"); if (!b) return; if (b.dataset.rgstep) step(+b.dataset.rgstep); else set(b.dataset.rg); if (window.SFX) try { SFX.tap(); } catch (x) {} });
  const m0 = window.renderMatch; if (m0) window.renderMatch = function () { m0.apply(this, arguments); if (!lock) sync(); };
  const r0 = window.render; window.render = function () { r0.apply(this, arguments); sync(); };
  window.WILD = { set, step, pause(v) { paused = !!v; }, get paused() { return paused; }, get cur() { return cur; }, RG, KEYS };
})();
