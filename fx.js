/* Púcas motion layer (prototype). Same timings as v21 so the match flow is unchanged;
   every moment is rebuilt to the v21 grow/win standard: anticipation, a clear hit, follow-through,
   pixel particles that obey gravity, and colours from the theme. Reduced motion: quiet fades only. */
(function () {
  "use strict";
  const EO = "cubic-bezier(0.23, 1, 0.32, 1)", EIO = "cubic-bezier(0.77, 0, 0.175, 1)", POP = "cubic-bezier(0.34, 1.56, 0.64, 1)";
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const A = (el, kf, o) => { if (!el || !el.animate) return null; try { return el.animate(kf, o); } catch (e) { return null; } };
  const R = () => REDUCE();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const later = (fn, ms) => setTimeout(fn, ms);

  /* pixel particles: fly out, then fall with gravity */
  window.burst = function (host, x, y, col, n, dist) {
    if (R() || !host) return;
    for (let i = 0; i < n; i++) {
      const p = fxEl("px-part", host, x, y, col), a = (i / n) * Math.PI * 2 + rnd(-.3, .3), d = dist * rnd(.5, 1.1), s = Math.round(rnd(4, 9));
      p.style.width = p.style.height = s + "px";
      if (i % 4 === 0) p.style.background = "#fff";
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d * .8, fall = rnd(26, 60), dur = rnd(620, 900);
      A(p, [{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: .45, easing: "cubic-bezier(.2,.6,.4,1)" },
        { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy + fall}px)) scale(.5)`, opacity: 0 }],
        { duration: dur, easing: EO, fill: "forwards" });
      later(() => p.remove(), dur + 40);
    }
  };
  /* a stepped pixel ring plus a soft flash */
  window.ringAt = function (host, x, y, col) {
    if (R() || !host) return;
    const r = fxEl("px-ring", host, x, y, col), f = fxEl("px-flash", host, x, y, col);
    A(r, [{ transform: "translate(-50%,-50%) rotate(45deg) scale(.3)", opacity: 1 }, { transform: "translate(-50%,-50%) rotate(45deg) scale(3.2)", opacity: 0 }], { duration: 520, easing: "steps(7,end)", fill: "forwards" });
    A(f, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: .9 }, { transform: "translate(-50%,-50%) scale(2.4)", opacity: 0 }], { duration: 380, easing: EO, fill: "forwards" });
    later(() => { r.remove(); f.remove(); }, 560);
  };
  /* damage and heal numbers: each digit pops in turn, the number wobbles, then floats away */
  window.bigNum = function (side, text, cls) {
    const host = $("#mat"), a = $("#spr" + side); if (!host || !a) return; const p = spot(a, host);
    const strong = cls === "strong", heal = cls === "heal";
    const e = fxEl("bignum2 " + (cls || ""), host, p.x, p.y - 12, null, [...String(text)].map(c => `<b>${esc(c)}</b>`).join("") + (strong ? `<small><i class="pi pi-strong"></i> Strong!</small>` : ""));
    if (R()) { A(e, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1250, fill: "forwards" }); later(() => e.remove(), 1300); return; }
    [...e.querySelectorAll("b")].forEach((b, i) => A(b, [{ transform: "translateY(18px) scale(.3)", opacity: 0 }, { transform: "translateY(-6px) scale(1.35)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: 340, delay: i * 55, easing: POP, fill: "both" }));
    const sm = e.querySelector("small"); if (sm) A(sm, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 200, easing: POP, fill: "both" });
    A(e, [{ transform: "translate(-50%,-50%) rotate(0deg)" }, { transform: `translate(-50%,-58%) rotate(${heal ? 0 : strong ? -6 : -3}deg)`, offset: .3 }, { transform: "translate(-50%,-62%) rotate(2deg)", offset: .5 },
      { transform: "translate(-50%,-64%) rotate(0deg)", opacity: 1, offset: .72 }, { transform: "translate(-50%,-140%)", opacity: 0 }], { duration: 1250, easing: "ease-out", fill: "forwards" });
    if (strong) { const fl = document.createElement("i"); fl.className = "screenflash"; host.appendChild(fl); A(fl, [{ opacity: .55 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }); later(() => fl.remove(), 300); }
    later(() => e.remove(), 1300);
  };
  /* turn banner: the ribbon wipes in, letters hop in one by one, sparkles at the ends, then it wipes away */
  window.banner = function (text, cls) {
    const mat = $("#mat"); if (!mat) return; const mr = mat.getBoundingClientRect();
    const e = document.createElement("div"); e.className = "banner2 " + (cls || "");
    e.innerHTML = `<div class="bn-rib"><span class="bn-t">${[...text].map(c => `<span>${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</span></div>`;
    e.style.top = (mr.top + mr.height * .46) + "px"; document.body.appendChild(e);
    const rib = e.querySelector(".bn-rib"), ls = [...e.querySelectorAll(".bn-t span")];
    if (R()) { A(e, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 3140, fill: "forwards" }); later(() => e.remove(), 3190); return; }
    A(rib, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 300, easing: EO, fill: "both" });
    ls.forEach((s, i) => A(s, [{ transform: "translateY(26px) scale(.5)", opacity: 0 }, { transform: "translateY(-8px) scale(1.18)", opacity: 1, offset: .65 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 140 + i * 38, easing: POP, fill: "both" }));
    later(() => { const r = rib.getBoundingClientRect(); [r.left + 18, r.right - 18].forEach(x => { for (let k = 0; k < 5; k++) { const s = document.createElement("i"); s.className = "pi pi-sparkle bn-sp"; s.style.left = x + "px"; s.style.top = (r.top + r.height / 2) + "px"; e.appendChild(s);
      A(s, [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: `translate(calc(-50% + ${rnd(-40, 40)}px),calc(-50% + ${rnd(-34, 34)}px)) scale(1.1)`, opacity: 1, offset: .4 }, { transform: `translate(calc(-50% + ${rnd(-50, 50)}px),calc(-50% + ${rnd(-10, 50)}px)) scale(.6)`, opacity: 0 }], { duration: 900, delay: k * 60, easing: EO, fill: "both" }); } }); }, 420);
    later(() => { ls.forEach((s, i) => A(s, [{ transform: "none", opacity: 1 }, { transform: "translateY(-14px)", opacity: 0 }], { duration: 200, delay: i * 14, easing: "ease-in", fill: "forwards" }));
      A(rib, [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }], { duration: 260, delay: 120, easing: EIO, fill: "forwards" }); }, 2700);
    later(() => e.remove(), 3190);
  };
  /* attacks: the type icon flies in an arc with a trail that matches its type, and lands with a pixel blast */
  const TRAIL = { wave: { g: 1, c: ["#a8ecff", "#3fb7a6", "#fff"] }, hearth: { g: -1, c: ["#ffd166", "#ef7a3a", "#e6474f"] }, moss: { g: .6, c: ["#a6ec8a", "#8bbf52", "#4fc16b"], spin: 1 },
    storm: { g: 0, c: ["#ffffff", "#8fb6d9", "#fff1b0"], jit: 1 }, stone: { g: 1.6, c: ["#a9a39a", "#6c6680", "#d9d4cc"] }, bog: { g: -.6, c: ["#e0b26a", "#b0803a", "#fff1b0"], round: 1 },
    glimmer: { g: 0, c: ["#e8d4ff", "#b98ae0", "#fff"], tw: 1 }, star: { g: 0, c: ["#fff1b0", "#e9d57a", "#fff"], tw: 1 } };
  window.projectile = async function (fromSide, toSide, type) {
    const host = $("#mat"), a = $("#spr" + fromSide), d = $("#spr" + toSide); if (!host || !a || !d || R()) return;
    const P0 = spot(a, host), P2 = spot(d, host), col = T[type].col, tr = TRAIL[type] || TRAIL.star;
    const P1 = { x: (P0.x + P2.x) / 2 + (fromSide === VIEW ? 70 : -70), y: Math.min(P0.y, P2.y) + (P2.y - P0.y) * .5 };
    const p = fxEl("proj2", host, P0.x, P0.y, col, TICON[type]);
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = 1 - t; pts.push({ x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x, y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y }); }
    /* wind-up: the orb swells where the attacker is */
    await (A(p, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.5)", opacity: 1, offset: .7 }, { transform: "translate(-50%,-50%) scale(1.2)", opacity: 1 }], { duration: 160, easing: EO, fill: "forwards" }) || {}).finished;
    const run = A(p, pts.map((q, i) => ({ transform: `translate(calc(-50% + ${q.x - P0.x}px),calc(-50% + ${q.y - P0.y}px)) scale(${1.2 - i * .02}) rotate(${i * 36}deg)` })), { duration: 380, easing: "cubic-bezier(.45,0,.85,.55)", fill: "forwards" });
    const tick = setInterval(() => {
      if (!p.isConnected) return clearInterval(tick); const q = spot(p, host);
      for (let k = 0; k < 2; k++) {
        const t = fxEl("px-part trail", host, q.x + rnd(-6, 6), q.y + rnd(-6, 6), tr.c[(Math.random() * 3) | 0]), s = Math.round(rnd(3, 7)); t.style.width = t.style.height = s + "px"; if (tr.round) t.style.borderRadius = "50%";
        const gy = tr.g * rnd(16, 34), jx = tr.jit ? rnd(-14, 14) : rnd(-5, 5);
        A(t, [{ transform: "translate(-50%,-50%) rotate(0deg) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${jx}px),calc(-50% + ${gy}px)) rotate(${tr.spin ? 180 : 0}deg) scale(${tr.tw ? 1.6 : .3})`, opacity: 0 }], { duration: rnd(320, 520), easing: "ease-out", fill: "forwards" });
        later(() => t.remove(), 560);
      }
    }, 30);
    if (run) { try { await run.finished; } catch (e) {} }
    clearInterval(tick); p.remove();
    /* impact: a short white pop and a square shock ring */
    const im = fxEl("impact", host, P2.x, P2.y, col);
    A(im, [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1.6)", opacity: .9, offset: .35 }, { transform: "translate(-50%,-50%) scale(2.2)", opacity: 0 }], { duration: 300, easing: EO, fill: "forwards" });
    later(() => im.remove(), 320);
  };
  /* a gem drops into its socket: spins down, squashes as it lands, then sparkles */
  window.dropGem = function (el, col) {
    const host = $("#mat"); if (!el || !host) return;
    if (R()) { A(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); return; }
    A(el, [{ transform: "translateY(-120px) scale(2.4) rotate(-220deg)", opacity: 0 }, { transform: "translateY(-60px) scale(2) rotate(-90deg)", opacity: 1, offset: .35 },
      { transform: "translateY(0) scale(1.5,.8) rotate(0deg)", opacity: 1, offset: .62, easing: "ease-out" }, { transform: "translateY(-6px) scale(.9,1.2)", offset: .78 }, { transform: "none", opacity: 1 }],
      { duration: 700, easing: "cubic-bezier(.55,0,.75,.4)" });
    later(() => {
      const p = spot(el, host); burst(host, p.x, p.y, col, 12, 50); ringAt(host, p.x, p.y, col);
      for (let k = 0; k < 4; k++) { const s = fxEl("pi pi-sparkle gsp", host, p.x, p.y); A(s, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: `translate(calc(-50% + ${rnd(-34, 34)}px),calc(-50% + ${rnd(-40, -8)}px)) scale(1)`, opacity: 1, offset: .5 }, { transform: `translate(calc(-50% + ${rnd(-40, 40)}px),calc(-50% + ${rnd(-56, -20)}px)) scale(.4)`, opacity: 0 }], { duration: 760, delay: k * 70, easing: EO, fill: "both" }); later(() => s.remove(), 1000); }
      const art = el.closest(".art"); if (art) { const g = document.createElement("i"); g.className = "artglow"; g.style.setProperty("--c", col); art.appendChild(g); A(g, [{ opacity: .7 }, { opacity: 0 }], { duration: 520, easing: "ease-out", fill: "forwards" }); later(() => g.remove(), 560); }
    }, 430);
  };
  /* a Púca comes out front: dropped in with a little bounce and two dust puffs */
  window.enterCard = function (side) {
    const c = $(side === VIEW ? "#kA" : "#rA"), host = $("#mat"); if (!c) return; const dir = side === VIEW ? 1 : -1;
    if (R()) { A(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); return; }
    A(c, [{ transform: `translate(${dir * -40}px,${dir * -30}px) rotate(${dir * -8}deg) scale(.75)`, opacity: 0 }, { transform: "translate(0,4px) rotate(1deg) scale(1.03,.97)", opacity: 1, offset: .62 },
      { transform: "translate(0,-3px) rotate(-.5deg) scale(.99,1.02)", offset: .82 }, { transform: "none", opacity: 1 }], { duration: 720, easing: EO });
    later(() => { if (!host) return; const r = c.getBoundingClientRect(), b = host.getBoundingClientRect(), y = (side === VIEW ? r.bottom : r.top + r.height * .9) - b.top - 6;
      [r.left - b.left + 18, r.right - b.left - 18].forEach((x, k) => { for (let i = 0; i < 4; i++) { const d = fxEl("dust", host, x, y); A(d, [{ transform: "translate(-50%,-50%) scale(.4)", opacity: .9 }, { transform: `translate(calc(-50% + ${(k ? 1 : -1) * rnd(14, 40)}px),calc(-50% - ${rnd(4, 18)}px)) scale(${rnd(1.2, 2)})`, opacity: 0 }], { duration: rnd(420, 640), easing: EO, fill: "forwards" }); later(() => d.remove(), 700); } });
      const p = spot(c, host); burst(host, p.x, p.y, T[C[P.front(M.sides[side]).id].type].col, 12, 90); }, 430);
  };
  /* new cards: dealt face down from the deck, then each one flips over with a shine */
  window.drawPop = async function (got) {
    const ov = $("#ovl"); if (!ov) return;
    const title = `New card${got.length > 1 ? "s" : ""}!`;
    ov.innerHTML = `<div class="drawpop dp2" data-act="skipdraw"><h2 aria-label="${title}">${[...title].map(c => `<span>${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</h2><div class="dcards">${got.map(k => `<div class="dc2"><div class="dflip"><div class="dfb">${cback()}</div><div class="dff">${C[k] ? tcard(k) : hcard(k)}<i class="dshine"></i></div></div>${P.isBaby(k) ? '<span class="growrib">NEW FRIEND ＋</span>' : C[k] ? '<span class="growrib">GROW ↑</span>' : ""}</div>`).join("")}</div><p class="sub">They go into your hand.</p></div>`;
    SFX.card(); speak("New card" + (got.length > 1 ? "s" : "") + "! " + got.map(k => C[k] ? C[k].name : H[k].name).join(" and "));
    const root = ov.querySelector(".dp2"), cards = [...root.querySelectorAll(".dc2")];
    if (R()) root.classList.add("still");
    else {
      [...root.querySelectorAll("h2 span")].forEach((s, i) => A(s, [{ transform: "translateY(-30px) rotate(-10deg)", opacity: 0 }, { transform: "translateY(4px) rotate(3deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 420, delay: i * 40, easing: POP, fill: "both" }));
      cards.forEach((c, i) => {
        const f = c.querySelector(".dflip"), rib = c.querySelector(".growrib"), sh = c.querySelector(".dshine");
        A(c, [{ transform: `translate(${(cards.length - 1) / 2 * 60 - i * 60}px,240px) rotate(${-12 + i * 8}deg) scale(.5)`, opacity: 0 }, { transform: "translate(0,-10px) rotate(0) scale(1.04)", opacity: 1, offset: .75 }, { transform: "none", opacity: 1 }], { duration: 520, delay: 120 + i * 180, easing: EO, fill: "both" });
        A(f, [{ transform: "rotateY(180deg)" }, { transform: "rotateY(180deg)", offset: .45 }, { transform: "rotateY(-12deg)", offset: .85 }, { transform: "rotateY(0deg)" }], { duration: 900, delay: 120 + i * 180, easing: EIO, fill: "both" });
        if (sh) A(sh, [{ transform: "translateX(-120%) skewX(-18deg)", opacity: 0 }, { transform: "translateX(-120%) skewX(-18deg)", opacity: 1, offset: .01 }, { transform: "translateX(220%) skewX(-18deg)", opacity: 1 }], { duration: 520, delay: 960 + i * 180, easing: "ease-in-out", fill: "both" });
        if (rib) A(rib, [{ transform: "scaleX(0)", opacity: 0 }, { transform: "scaleX(1.08)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 340, delay: 1000 + i * 180, easing: POP, fill: "both" });
        later(() => { const r = c.getBoundingClientRect(); burst(root, r.left + r.width / 2, r.top + r.height / 2, css("--fx-a") || "#e3b23c", 10, 90); }, 900 + i * 180);
      });
    }
    await new Promise(r => { const t = setTimeout(r, 2280); root.onclick = () => { clearTimeout(t); r(); }; });
    if (!R()) await (A(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }) || {}).finished;
    ov.innerHTML = "";
  };
  /* "2 Púcas left": slammed down with a squash, sparkles and a little board bump */
  window.popText = function (text, cls) {
    const host = $("#mat"); if (!host) return null;
    const e = document.createElement("div"); e.className = "leftpop " + (cls || ""); e.innerHTML = `<b>${esc(text)}</b>`; host.appendChild(e);
    const b = e.firstChild;
    if (R()) A(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    else {
      A(b, [{ transform: "scale(2.4) rotate(-6deg)", opacity: 0 }, { transform: "scale(.9,1.1) rotate(1deg)", opacity: 1, offset: .45 }, { transform: "scale(1.06,.95) rotate(-1deg)", offset: .7 }, { transform: "none", opacity: 1 }], { duration: 520, easing: EO });
      A(host, [{ translate: "0 0" }, { translate: "0 5px" }, { translate: "0 -2px" }, { translate: "0 0" }], { duration: 300, delay: 200 });
      later(() => { const r = b.getBoundingClientRect(), hb = host.getBoundingClientRect(); burst(host, r.left - hb.left + r.width / 2, r.top - hb.top + r.height / 2, cls === "r" ? "#d8b8ff" : (css("--fx-a") || "#e3b23c"), 14, 120); }, 230);
      later(() => { if (e.isConnected) A(b, [{ transform: "none", opacity: 1 }, { transform: "translateY(-10px) scale(.96)", opacity: 0 }], { duration: 240, easing: "ease-in", fill: "forwards" }); }, 2120);
    }
    setTimeout(() => e.remove(), 2400); return e;
  };
  /* sleepy Zs drift up, swaying */
  window.zzz = function (card, n) {
    const host = $("#mat"); if (!host || !card || R()) return; const p = spot(card, host);
    for (let i = 0; i < n; i++) {
      const z = document.createElement("i"); z.className = "zzz2"; z.textContent = i % 2 ? "z" : "Z"; z.style.left = (p.x - 18 + i * 18) + "px"; z.style.top = (p.y - 26) + "px"; host.appendChild(z);
      A(z, [{ transform: "translate(0,0) scale(.5)", opacity: 0 }, { transform: "translate(8px,-20px) scale(1)", opacity: 1, offset: .25 }, { transform: "translate(-6px,-44px) scale(1.1)", opacity: 1, offset: .6 }, { transform: "translate(12px,-72px) scale(1.2)", opacity: 0 }],
        { duration: 2200, delay: i * 380, easing: "ease-in-out", fill: "both" });
      setTimeout(() => z.remove(), 2700 + i * 380);
    }
  };
  /* confetti: chunky pixel squares and twinkling stars in the theme's colours */
  window.confetti = function () {
    if (R()) return;
    const c = document.createElement("div"); c.className = "confetti px-conf"; const cols = (css("--fx-conf") || "#E3B23C,#3fb7a6,#ef7a3a,#8bbf52,#F2E28B,#b98ae0").split(",");
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < 56; i++) {
      const p = document.createElement("i"); const star = i % 7 === 0; p.className = star ? "pi pi-star" : ""; const s = star ? 22 : Math.round(rnd(6, 12));
      p.style.cssText = `left:${rnd(0, W)}px;width:${s}px;height:${star ? s : s * rnd(.6, 1.2)}px;${star ? "" : "background:" + cols[i % cols.length]}`; c.appendChild(p);
      const dx = rnd(-60, 60), dur = rnd(1800, 3000);
      A(p, [{ transform: "translate(0,-20px) rotate(0)" }, { transform: `translate(${dx}px,${H * .5}px) rotate(${rnd(180, 540)}deg)`, offset: .5 }, { transform: `translate(${-dx}px,${H + 40}px) rotate(${rnd(540, 900)}deg)` }], { duration: dur, delay: rnd(0, 700), easing: "linear", fill: "both" });
    }
    document.body.appendChild(c); setTimeout(() => c.remove(), 3900);
  };
  /* the "puffed out" stamp lands with a puff of dust */
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1 || !n.classList || !n.classList.contains("stamp") || R()) return;
    const host = $("#mat"); if (!host) return;
    later(() => { const p = spot(n, host); for (let i = 0; i < 10; i++) { const d = fxEl("dust", host, p.x + rnd(-50, 50), p.y + 14); A(d, [{ transform: "translate(-50%,-50%) scale(.4)", opacity: .9 }, { transform: `translate(calc(-50% + ${rnd(-30, 30)}px),calc(-50% - ${rnd(6, 26)}px)) scale(${rnd(1.4, 2.4)})`, opacity: 0 }], { duration: rnd(500, 800), easing: EO, fill: "forwards" }); later(() => d.remove(), 850); }
      A(host, [{ translate: "0 0" }, { translate: "0 4px" }, { translate: "0 0" }], { duration: 220 }); }, 200);
  }))).observe(document.body, { childList: true, subtree: true });
})();
