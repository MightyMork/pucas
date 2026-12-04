/* Púcas battle effects and moments (pucas-v24). Visual only: engine.js is untouched, and nothing here changes a match.
   Every move gets an effect from three layers: its type's default (in the type's gem colours), a size from its cost
   and stage, and, for the best moves, a recipe of its own. The effect starts from the right part of the Púca
   (mouth, tail, paws, back) and works for either side of the board. Reduced motion: nothing here runs.
   Also here: guard, heal, gem, help card and puffed-out touches, the Mythic arrival, the Legend cards, pack opening,
   the 2D Punt flip and the place backgrounds, matched to the effects lab Mark approved on 4 Dec 2026.
   Effects: pixelfx by patch-gg (MIT), bundled in fx/pfx.js. */
(function () {
  "use strict";
  const X = window.PFX; if (!X) return;
  const { createFrame, clearFrame, createFx, composite, fx: F } = X;
  /* Some pixelfx effects (heal, shield, landing) are made for the lab's stand-in knight and repaint its pixels.
     Our Púcas are pictures, not that knight: keep its shape (the effect reads it) but give it no pixels to draw. */
  const DUMMY = {};
  const noDummy = (mod, opt) => {
    const k = mod && mod.meta && mod.meta.actor; if (!k || (opt && opt.actor)) return opt;
    if (!DUMMY[k]) { try { const f = createFx(mod, { x: 0, y: 0 }), a = f.options && f.options.actor; DUMMY[k] = a ? Object.assign({}, a, { pixels: null }) : null; } catch (e) { DUMMY[k] = null; } }
    return DUMMY[k] ? Object.assign({}, opt, { actor: DUMMY[k] }) : opt;
  };
  const $ = s => document.querySelector(s);
  const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  let SPEED = 1; /* the gallery's 0.5x */
  const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; /* effects never touch Math.random */
  const T = () => window.PUCAS.TYPES, CARD = id => window.PUCAS.CARDS[id];
  const curMatch = () => { try { return M; } catch (e) { return null; } }; /* the game's match: a top-level let, so not on window */

  /* ---------- colours ---------- */
  function ramp(hex) { /* an 8-step ramp from any colour (lab.js) */
    const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], out = [];
    for (let i = 0; i < 8; i++) { const k = i / 7, m = k < .7 ? k / .7 : 1, w = k < .7 ? 0 : (k - .7) / .3;
      const v = c.map(x => Math.round(x * (.12 + .88 * m) * (1 - w) + 255 * w)); out.push("#" + v.map(x => x.toString(16).padStart(2, "0")).join("")); }
    return out;
  }
  const GOLD = ["#2a1a04", "#5a3a08", "#8a5a10", "#c08a20", "#e8b840", "#ffd870", "#fff2c0", "#ffffff"];
  const GREEN = ["#06140a", "#0c2a14", "#164a22", "#2a7a32", "#4fae46", "#8fd86a", "#d2f7a8", "#ffffff"];
  const STONE = ["#1d1a20", "#3a363e", "#5e5a62", "#8a868c", "#b6b2b6", "#dcd8da", "#ffffff"];
  const APPLE = ["#24080a", "#5a1216", "#9a2026", "#d23a34", "#f2785a", "#ffc8a0", "#ffffff"];
  const EMBER = ["#2a0a06", "#5a160c", "#a02a12", "#e2561c", "#ff9a3a", "#ffd27a", "#fff2c8", "#ffffff"];
  /* the eight gem palettes: every effect of a type uses its gem's colours */
  const GEMP = {
    wave: ["#04101e", "#0a2444", "#123e72", "#1e62a8", "#3a8cd8", "#7cc0f0", "#c8ecff", "#ffffff"],     /* Sapphire */
    hearth: EMBER,                                                                                      /* Ruby, as embers */
    moss: GREEN,                                                                                        /* Emerald */
    stone: ["#1d1a20", "#3a363e", "#5e5a62", "#8a868c", "#b6b2b6", "#dcd8da", "#f4f0ee", "#ffffff"],   /* Quartz */
    storm: ["#1a2030", "#34405a", "#5a6a88", "#8a9ab8", "#bcc8de", "#e2eaf6", "#f6f9ff", "#ffffff"],   /* Pearl */
    bog: ["#1a0e04", "#3a2208", "#6a4010", "#a0661c", "#d0902c", "#ecb850", "#f8dc94", "#fff4d8"],     /* Amber: bog water, never green */
    glimmer: ["#1a1030", "#3a2460", "#6a48a0", "#9a74d0", "#c8a6f0", "#a8f0e8", "#f0e4ff", "#ffffff"], /* Opal */
    star: ["#101828", "#28384e", "#50688a", "#88a8cc", "#c0daf2", "#e8f6ff", "#fff8d8", "#ffffff"]     /* Diamond */
  };
  const pal = t => GEMP[t] || GOLD;
  const muted = p => p.map(h => { const n = parseInt(h.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], g = (c[0] + c[1] + c[2]) / 3;
    return "#" + c.map(x => Math.round(x * .45 + g * .55).toString(16).padStart(2, "0")).join(""); });

  /* ---------- pixel layers ----------
     A layer is one canvas and one animation loop that stops when nothing is playing. Each effect pixel is
     `scale` screen pixels. host: an element to sit inside (absolute), or nothing for the whole screen (fixed). */
  const LAYERS = [];
  function Layer(o) {
    const cv = document.createElement("canvas"); cv.className = "pfx " + (o.cls || ""); cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d"); let fr = null, img = null, list = [], extra = [], run = false, last = 0;
    const L = { cv, scale: o.scale || 2, W: 0, H: 0, host: null, ft: [] };
    L.mount = host => {
      if (host) { if (cv.parentNode !== host) host.appendChild(cv); }
      else if (!cv.isConnected) { if (o.back) { const w = $("#wild"); (w && w.parentNode || document.body).insertBefore(cv, w ? w.nextSibling : document.body.firstChild); } else document.body.appendChild(cv); }
      L.host = host || null; L.size(); return L;
    };
    L.box = () => L.host ? L.host.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    L.size = () => { const b = L.box(); if (o.dyn) L.scale = o.dyn(); const w = Math.max(1, Math.ceil(b.width / L.scale)), h = Math.max(1, Math.ceil(b.height / L.scale));
      if (w !== L.W || h !== L.H) { L.W = cv.width = w; L.H = cv.height = h; fr = createFrame(w, h); img = new ImageData(w, h); } };
    function tick(now) {
      const t0 = performance.now(), dt = Math.min(.05, (now - last) / 1000) * SPEED; last = now;
      if (!cv.isConnected) { list = []; extra = []; run = false; return; }
      clearFrame(fr);
      for (const f of list) { f.update(dt); if (f.follow) f.follow(f, dt); f.draw(fr); }
      list = list.filter(f => !f.done() && !f.dead && !(f.cut && f.t > f.cut));
      const t1 = performance.now(); composite(fr, img.data, null); const t2 = performance.now(); ctx.putImageData(img, 0, 0);
      if (window.__fxProf) window.__fxProf.push([t1 - t0, t2 - t1, performance.now() - t2, L.W * L.H, list.length]);
      for (const e of extra) { e.t += dt; e.draw(ctx, Math.min(e.t, e.dur)); }
      extra = extra.filter(e => e.t < e.dur);
      if (o.keep) o.keep(ctx, L); /* the Puff numbers, the what-now line and the numbers stay clear */
      L.ft.push(performance.now() - t0); if (L.ft.length > 600) L.ft.shift();
      if (list.length || extra.length) requestAnimationFrame(tick); else { run = false; ctx.clearRect(0, 0, L.W, L.H); }
    }
    L.go = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
    L.add = (mod, opt, life) => { const f = createFx(mod, noDummy(mod, opt)); list.push(f); if (life) setTimeout(() => { try { f.stop(); } catch (e) {} setTimeout(() => f.dead = 1, 900); }, life / SPEED); L.go(); return f; };
    L.cut = (mod, opt, cut) => { const f = createFx(mod, noDummy(mod, opt)); f.cut = cut; list.push(f); L.go(); return f; };
    L.draw = (dur, fn) => { extra.push({ t: 0, dur, draw: fn }); L.go(); };
    L.clear = () => { list.forEach(f => f.dead = 1); extra = []; };
    L.busy = () => !!(list.length || extra.length);
    /* a point on an element, in this layer's pixels */
    L.at = (el, ax = .5, ay = .5) => { const r = el.getBoundingClientRect(), b = L.box(); return { x: (r.left - b.left + r.width * ax) / L.scale, y: (r.top - b.top + r.height * ay) / L.scale, w: r.width / L.scale, h: r.height / L.scale }; };
    LAYERS.push(L);
    return L;
  }
  const forget = L => { const i = LAYERS.indexOf(L); if (i >= 0) LAYERS.splice(i, 1); };
  /* the battle layer sits in the battle mat, above the cards; turn banners and sheets stay on top */
  const KEEP = "#mat .tc .pf, #mat .now, #mat .bignum, #mat .leftpop b, #mat .float, .turnpill, #mat .wcard .pf, #mat .wtag";
  function keepClear(ctx, L) { const b = L.box(); document.querySelectorAll(KEEP).forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return;
    ctx.clearRect(Math.floor((r.left - b.left) / L.scale) - 1, Math.floor((r.top - b.top) / L.scale) - 1, Math.ceil(r.width / L.scale) + 2, Math.ceil(r.height / L.scale) + 2); }); }
  const BAT = Layer({ cls: "pfx-bat", scale: 2, keep: keepClear });
  const FRONT = Layer({ cls: "pfx-front", scale: 3 });                                  /* moments: over everything */
  const BACK = Layer({ cls: "pfx-back", back: true, dyn: () => Math.max(2, innerHeight / 240) });  /* sunbursts and skies: behind the page */
  const AMB = Layer({ cls: "pfx-amb", back: true, dyn: () => Math.max(2, innerHeight / 240) });   /* place backgrounds */
  const shake = (el, px = 8, ms = 380) => el && el.animate && el.animate([0, 1, 2, 3, 4, 5].map(i => ({ transform: `translate(${i % 2 ? px : -px}px,${i % 3 ? -px / 2 : px / 2}px)` })).concat([{ transform: "none" }]), { duration: ms / SPEED, easing: "ease-out" });

  /* ---------- where each Púca's effects start: fractions of its sprite box, as drawn (facing right) ----------
     mouth: breath, song, howls, pecks; tail: tail moves; paws: pounces and throws; back: stones, thorns and spines.
     They are mirrored for whichever way the sprite is turned on the board. */
  const ANCH = {
    dabbit: { mouth: [.5, .32], paws: [.5, .52], tail: [.2, .85] }, splashtail: { mouth: [.55, .33], paws: [.55, .6], tail: [.1, .75] }, dobharchu: { mouth: [.5, .3], paws: [.5, .55], tail: [.1, .75] },
    sparkit: { mouth: [.3, .42], paws: [.35, .9], tail: [.85, .5] }, emberbrush: { mouth: [.62, .35], paws: [.6, .9], tail: [.1, .3] }, cruachan: { mouth: [.25, .35], paws: [.3, .9], tail: [.85, .6] },
    mossnub: { mouth: [.35, .48], paws: [.4, .7], back: [.65, .4] }, thornback: { mouth: [.3, .6], paws: [.3, .85], back: [.7, .4] }, whitethorn: { mouth: [.3, .55], paws: [.3, .85], back: [.7, .4] },
    hopsy: { mouth: [.5, .55], paws: [.5, .85] }, moonhopper: { mouth: [.7, .35], paws: [.55, .9] }, gealach: { mouth: [.65, .35], paws: [.6, .9] },
    cairnie: { mouth: [.85, .5], paws: [.5, .9], back: [.3, .3] }, cairnback: { mouth: [.85, .3], paws: [.5, .9], back: [.3, .3] }, brocmor: { mouth: [.65, .3], paws: [.5, .9], back: [.4, .3] },
    bogbop: { mouth: [.5, .45], paws: [.5, .9] }, bogbellow: { mouth: [.5, .5], paws: [.5, .9] }, monog: { mouth: [.55, .35], paws: [.5, .9] },
    puffle: { mouth: [.5, .55], paws: [.25, .55] }, gustbeak: { mouth: [.8, .4], paws: [.4, .6] }, toirni: { mouth: [.8, .4], paws: [.4, .6] },
    cubbit: { mouth: [.8, .45], paws: [.7, .85] }, cavegrumble: { mouth: [.8, .25], paws: [.7, .5], back: [.4, .35] }, mathuin: { mouth: [.8, .4], paws: [.7, .9], back: [.4, .2] },
    splishy: { mouth: [.7, .6], back: [.45, .25], tail: [.1, .7] }, surfspin: { mouth: [.8, .55], back: [.5, .2], tail: [.1, .75] }, deilf: { mouth: [.7, .6], back: [.45, .25], tail: [.15, .8] },
    scampit: { mouth: [.8, .3], paws: [.5, .9], tail: [.1, .7] }, branchdash: { mouth: [.9, .3], paws: [.6, .9], tail: [.1, .2] }, catcrainn: { mouth: [.8, .4], paws: [.6, .9], tail: [.2, .2] },
    cheepit: { mouth: [.85, .4], paws: [.4, .6] }, hollybreast: { mouth: [.9, .35], paws: [.5, .55] }, spideog: { mouth: [.9, .25], paws: [.3, .6] },
    tiptail: { mouth: [.85, .45], tail: [.1, .2] }, wallsinger: { mouth: [.95, .25], tail: [.1, .3] }, dreoilin: { mouth: [.9, .4], tail: [.1, .4] },
    howlit: { mouth: [.8, .45], paws: [.5, .9], tail: [.15, .8] }, silverhowl: { mouth: [.95, .3], paws: [.5, .9], tail: [.1, .6] }, faolchu: { mouth: [.85, .4], paws: [.5, .9], tail: [.1, .75] },
    mactire: { mouth: [.9, .3], paws: [.55, .9], tail: [.15, .4] }, mor: { mouth: [.9, .45], paws: [.5, .9], back: [.6, .15] },
    /* Batch 3 (pucas-v25) */
    moobit: { mouth: [.85, .4], paws: [.5, .92], back: [.5, .3] }, heatherhorn: { mouth: [.85, .4], paws: [.6, .9], back: [.4, .35] }, donncuailnge: { mouth: [.85, .45], paws: [.5, .92], back: [.35, .3] },
    basky: { mouth: [.75, .62], back: [.45, .25], tail: [.1, .4] }, wideyawn: { mouth: [.88, .62], back: [.5, .2], tail: [.1, .4] }, liamhan: { mouth: [.9, .62], back: [.55, .2], tail: [.1, .4] }
  };
  const ANCH_DEF = { mouth: [.7, .4], paws: [.55, .9], tail: [.2, .6], back: [.45, .3], body: [.5, .55] };
  const anchorOf = (id, part) => (ANCH[id] && ANCH[id][part]) || ANCH_DEF[part] || ANCH_DEF.body;
  function turned(el) { let s = 1; for (let e = el, i = 0; e && i < 4; e = e.parentElement, i++) { const t = getComputedStyle(e).transform; if (t && t !== "none") { const a = parseFloat(t.slice(t.indexOf("(") + 1)); if (a < 0) s = -s; } } return s < 0; }
  function spot(L, el, id, part) { let [ax, ay] = anchorOf(id, part); if (turned(el)) ax = 1 - ax; return L.at(el, ax, ay); }

  /* ---------- small pixel drawings: thrown things, rings, streaks ---------- */
  function lob(L, A, D, kind, dur, arc = 26, sz = 1) {
    L.draw(dur, (c, t) => {
      const k = Math.min(1, t / dur), x = Math.round(A.x + (D.x - A.x) * k), y = Math.round(A.y + (D.y - A.y) * k - Math.sin(k * Math.PI) * arc), spin = Math.floor(t * 14) % 2;
      const R = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + Math.round(dx * sz), y + Math.round(dy * sz), Math.max(1, Math.round(w * sz)), Math.max(1, Math.round(h * sz))); };
      if (kind === "apple") { R(-4, -3, 8, 7, "#3a0c0e"); R(-3, -4, 6, 9, "#3a0c0e"); R(-3, -2, 6, 5, "#d23a34"); R(-2, -3, 4, 7, "#d23a34"); R(-2, -2, 1, 2, "#ff9a80"); R(0, -6, 1, 2, "#6a3a1a"); R(spin ? 1 : -2, -6, 2, 1, "#5fc04a"); }
      else if (kind === "mud") { R(-3, -2, 7, 5, "#3a2208"); R(-2, -3, 5, 7, "#3a2208"); R(-2, -2, 5, 4, "#a0661c"); R(-1, -2, 2, 1, "#ecb850"); }
      else if (kind === "cone") { R(-3, -4, 6, 9, "#3a2010"); R(-2, -3, 4, 7, "#8a5a2a"); R(-2, -2 + spin, 4, 1, "#c08a4a"); R(-1, 1 - spin, 2, 1, "#c08a4a"); }
      else if (kind === "sliotar") { for (let i = 1; i < 7; i++) { const kk = Math.max(0, k - i * .03), tx = A.x + (D.x - A.x) * kk, ty = A.y + (D.y - A.y) * kk - Math.sin(kk * Math.PI) * arc; c.fillStyle = `rgba(255,236,170,${.5 - i * .07})`; c.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); }
        R(-3, -2, 6, 5, "#3a2a14"); R(-2, -3, 4, 7, "#3a2a14"); R(-2, -2, 4, 4, "#f2e6c6"); R(-2, spin ? 0 : -1, 4, 1, "#b89a60"); }
      else if (kind === "snow") { R(-2, -2, 5, 5, "#e8f0ff"); R(-1, -3, 3, 7, "#e8f0ff"); R(0, -1, 1, 1, "#ffffff"); }
      else { R(-3, -2, 6, 5, "#2a2630"); R(-2, -3, 4, 7, "#2a2630"); R(-2, -2, 4, 3, "#8a868c"); R(-1 + spin, -2, 1, 1, "#dcd8da"); } /* a pebble or a stone */
    });
  }
  /* sound rings: a croak, a howl, a song or clicks, from the mouth towards the other Púca */
  function rings(L, A, D, col, n = 3, gap = 260, life = 1.1, note = false) {
    const ang = Math.atan2(D.y - A.y, D.x - A.x), reach = Math.hypot(D.x - A.x, D.y - A.y);
    for (let i = 0; i < n; i++) setTimeout(() => L.draw(life, (c, t) => {
      const k = t / life, r = 3 + k * reach * .9, a = 1 - k, cx = A.x + Math.cos(ang) * r * .55, cy = A.y + Math.sin(ang) * r * .55;
      c.globalAlpha = a; c.fillStyle = col;
      for (let j = 0; j < 40; j++) { const an = ang - .9 + (j / 39) * 1.8; c.fillRect(Math.round(cx + Math.cos(an) * r * .35), Math.round(cy + Math.sin(an) * r * .35), 1, 1); }
      if (note) { const nx = Math.round(cx + Math.cos(ang + 1.6) * 6), ny = Math.round(cy + Math.sin(ang + 1.6) * 6 - k * 8); c.fillRect(nx, ny, 2, 2); c.fillRect(nx + 1, ny - 4, 1, 4); c.fillRect(nx + 2, ny - 4, 2, 1); }
      c.globalAlpha = 1; }), i * gap / SPEED);
  }
  /* a soft glowing orb with a short trail (glimmer, star, wisp light) */
  function orb(L, A, D, p, dur, r = 2) {
    L.draw(dur, (c, t) => { const k = Math.min(1, t / dur), e = k * k * (3 - 2 * k);
      for (let i = 6; i >= 0; i--) { const kk = Math.max(0, e - i * .04), x = A.x + (D.x - A.x) * kk, y = A.y + (D.y - A.y) * kk - Math.sin(kk * Math.PI) * 10;
        c.globalAlpha = i ? .5 - i * .06 : 1; c.fillStyle = i ? p[5] : p[7]; const s = i ? 1 : r; c.fillRect(Math.round(x) - (s >> 1), Math.round(y) - (s >> 1), s + (i ? 0 : 1), s + (i ? 0 : 1)); }
      c.globalAlpha = 1; });
  }
  /* a run or a dive: bright streaks from the attacker to the other Púca */
  function streak(L, A, D, p, dur, n = 4) {
    L.draw(dur, (c, t) => { const k = Math.min(1, t / dur);
      for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 3, nx = -(D.y - A.y), ny = D.x - A.x, l = Math.hypot(nx, ny) || 1;
        const ox = nx / l * off, oy = ny / l * off, k0 = Math.max(0, k - .25 - i * .05), k1 = Math.min(1, k + .02 - i * .03);
        c.strokeStyle = i % 2 ? p[5] : p[6]; c.globalAlpha = .85 - i * .12; c.lineWidth = 1; c.beginPath();
        c.moveTo(Math.round(A.x + (D.x - A.x) * k0 + ox), Math.round(A.y + (D.y - A.y) * k0 + oy)); c.lineTo(Math.round(A.x + (D.x - A.x) * k1 + ox), Math.round(A.y + (D.y - A.y) * k1 + oy)); c.stroke(); }
      c.globalAlpha = 1; });
  }
  const travel = (f, A, D, dur) => { f.follow = g => { const k = Math.min(1, g.t / dur); g.options.x = A.x + (D.x - A.x) * k; g.options.y = A.y + (D.y - A.y) * k; }; };

  /* ---------- the recipes ----------
     Each one returns when the move lands, so the game's own hit shake, damage number and Puff drain follow on time.
     c: { L, A(part), D, Dfoot, tier (0 baby to 3 Mythic), big, p (gem palette), ang, dist } */
  const R = {};
  /* approved for 001 to 003 on 4 Dec 2026: kept exactly as in the card-board prototype */
  R["Pebble Toss"] = async c => { const A = c.A("paws"), D = c.D; lob(c.L, A, D, "pebble", .42); await sleep(420); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: STONE, warm: "#dcd8da", height: 14 }); c.L.cut(F.splash, { x: D.x, y: D.y + D.h * .35, stone: false }, 1.4); };
  R["Splash"] = async c => { const D = c.D; c.L.add(F.wave, { x: D.x - 10, y: D.y + D.h * .45 }); await sleep(1150); c.L.add(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }); };
  /* Pounce: Mark may ask for something softer, so the claw is one swappable line (CLAW_SOFT = a soft paw-print burst) */
  const CLAW_SOFT = false;
  R["Pounce"] = async c => { const D = c.D; await sleep(160);
    if (CLAW_SOFT) c.L.add(F.collect, { x: D.x, y: D.y + 6, palette: EMBER }); else c.L.add(F.claw, { x: D.x - 20, y: D.y + 18, palette: EMBER });
    await sleep(200); c.L.add(F.spark, { x: D.x - 12, y: D.y + 6 }); };
  R["Ember Flick"] = async c => { const A = c.A("tail"), D = c.D, ang = Math.atan2(D.y - A.y, D.x - A.x), dur = .5;
    const fb = c.L.add(F.fireball, { x: A.x, y: A.y, angle: ang, radius: 6 }); travel(fb, A, D, dur);
    await sleep(dur * 1000); fb.stop(); c.L.add(F.spark, { x: D.x - 10, y: D.y + 6, palette: EMBER }); c.L.add(F.thud, { x: D.x, y: D.y + 8, palette: EMBER, warm: "#ffb060", height: 16 }); };
  R["Apple Bonk"] = async c => { const A = c.A("paws"), D = c.D; lob(c.L, A, D, "apple", .45); await sleep(450); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: APPLE, warm: "#ffc8a0", height: 16 }); };
  R["Roll Up"] = async c => { const A = c.A("body"), D = c.D;
    const sh = c.L.add(F.shield, { x: A.x, y: A.y + 20, palette: GREEN, radius: Math.max(22, Math.round(A.h * .45)) }); setTimeout(() => sh.stop(), 2200 / SPEED);
    await sleep(250); c.L.add(F.thorns, { x: D.x - 110, y: D.y + D.h * .42 }); await sleep(700); };

  /* the best of the rest: each one comes from what the animal can really do */
  R["Pebble Sling"] = async c => { const A = c.A("paws"), D = c.D; lob(c.L, A, D, "pebble", .34, 18, 1.2); await sleep(340); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: STONE, warm: "#dcd8da", height: 16 }); c.L.cut(F.ripples, { x: D.x, y: D.y + D.h * .4 }, 1.2); };
  R["Squirt"] = async c => { const A = c.A("back"), D = c.D, ang = Math.atan2(D.y - A.y, D.x - A.x);
    const j = c.L.add(F.jet, { x: A.x, y: A.y, angle: ang, length: Math.min(118, Math.round(c.dist * .9)) }); setTimeout(() => j.stop(), 520 / SPEED);
    await sleep(420); c.L.cut(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }, 1.1); };
  R["Happy Clicks"] = async c => { rings(c.L, c.A("mouth"), c.D, "#bfe8ff", 3, 170, .8); await sleep(560); c.L.add(F.spark, { x: c.D.x, y: c.D.y + 4, palette: pal("wave") }); };
  R["Harbour Song"] = async c => { rings(c.L, c.A("mouth"), c.D, "#d8f4ff", 3, 220, 1, true); await sleep(700); c.L.add(F.spark, { x: c.D.x, y: c.D.y + 4, palette: pal("wave") }); };
  R["Croak"] = async c => { rings(c.L, c.A("mouth"), c.D, "#ecb850", 2, 200, .7); await sleep(480); c.L.add(F.thud, { x: c.D.x, y: c.D.y + 6, palette: pal("bog"), warm: "#f8dc94", height: 12 }); };
  R["Big Croak"] = async c => { rings(c.L, c.A("mouth"), c.D, "#ecb850", 4, 160, .8); await sleep(620); c.L.add(F.thud, { x: c.D.x, y: c.D.y + 6, palette: pal("bog"), warm: "#f8dc94", height: 18 }); };
  R["Bog Splat"] = async c => { const A = c.A("mouth"), D = c.D; lob(c.L, A, D, "mud", .44, 22, 1.2); await sleep(440);
    c.L.cut(F.puddle, { x: D.x, y: D.y + D.h * .45, palette: muted(pal("bog")).map((x, i) => i > 4 ? pal("bog")[i] : x), sheen: ["#3a2208", "#a0661c", "#ecb850", "#fff4d8"], width: 26 }, 1.5); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: pal("bog"), warm: "#f8dc94", height: 14 }); };
  R["Mud Wave"] = async c => { const D = c.D; c.L.add(F.wave, { x: D.x - 10, y: D.y + D.h * .45, palette: ramp("#b0803a") }); await sleep(1150); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: pal("bog"), warm: "#f8dc94", height: 18 }); };
  R["Gust"] = async c => { const D = c.D; c.L.cut(F.gust, { x: D.x, y: D.y + D.h * .45, palette: pal("storm"), height: 40 + c.tier * 14 }, 1.1); await sleep(520); c.L.cut(F.feathers, { x: D.x, y: D.y }, 1); };
  R["Thunder Dive"] = async c => { const D = c.D, top = { x: D.x - 20, y: Math.max(2, D.y - 70) }; streak(c.L, top, D, pal("storm"), .45, 5); await sleep(300);
    c.L.cut(F.bolt, { x: D.x, y: D.y + D.h * .45, palette: pal("storm"), sparks: ["#ffffff", "#e2eaf6", "#bcc8de", "#8a9ab8"] }, 1.4); await sleep(480); c.L.add(F.zap, { x: D.x, y: D.y, palette: pal("storm") }); c.L.cut(F.feathers, { x: D.x, y: D.y }, .9); };
  R["Peck"] = async c => { const A = c.A("mouth"), D = c.D; streak(c.L, A, D, pal("storm"), .22, 2); await sleep(220); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: pal("storm"), height: 12 }); };
  R["Starlight Rain"] = async c => { const D = c.D; c.L.cut(F.starfall, { x: D.x, y: D.y + D.h * .45, palette: pal("glimmer") }, 1.6); await sleep(900); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: pal("glimmer") }); };
  R["Petal Storm"] = async c => { const D = c.D; c.L.cut(F.leafstorm, { x: D.x, y: D.y + D.h * .45, palette: ["#3a1020", "#7a2a48", "#c85a80", "#f29ab4", "#ffd2e0", "#fff4f8", "#ffffff", "#ffffff"] }, 1.6); await sleep(700); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: ramp("#f29ab4") }); };
  const stomp = async (c, big) => { const D = c.D, mat = $("#mat"); c.L.cut(F.quake, { x: D.x, y: D.y + D.h * .5, palette: STONE.concat("#ffffff"), glow: ["#4a3a2a", "#8a7050", "#c8a878", "#f0dcb0", "#fff8e8"], reach: big ? 118 : 80 }, 1.7);
    setTimeout(() => shake(mat, big ? 6 : 4, 700), 200 / SPEED); await sleep(520); c.L.cut(F.spike, { x: D.x, y: D.y + D.h * .5, height: big ? 46 : 34 }, 1.2); await sleep(300); };
  R["Landslide"] = c => stomp(c, false); R["Burren Quake"] = c => stomp(c, true); R["Ancient Stomp"] = c => stomp(c, true);
  const howl = async (c, col) => { rings(c.L, c.A("mouth"), c.D, col, 3, 220, 1.1); await sleep(700); c.L.add(F.spark, { x: c.D.x, y: c.D.y + 4, palette: c.p }); };
  R["Little Howl"] = c => howl(c, "#e8dcff"); R["Moon Howl"] = c => howl(c, "#f0e4ff"); R["Wall Song"] = c => howl(c, "#f0dcb0"); R["Loud Trill"] = c => howl(c, "#f6e8c8"); R["Hearth Song"] = c => howl(c, "#ffd27a");
  R["Thorn Poke"] = async c => { const D = c.D; c.L.cut(F.thorns, { x: D.x - 70, y: D.y + D.h * .42, count: 3 }, 1.2); await sleep(520); };
  const tailFire = async (c, n) => { const A = c.A("tail"), D = c.D; for (let i = 0; i < n; i++) { const fb = c.L.add(F.fireball, { x: A.x, y: A.y, angle: Math.atan2(D.y - A.y, D.x - A.x), radius: 4 + c.tier }); travel(fb, A, { x: D.x + (i - (n - 1) / 2) * 8, y: D.y }, .46); setTimeout(() => fb.stop(), 460 / SPEED); await sleep(110); }
    await sleep(460 - 110); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: EMBER }); };
  R["Fire Tail Flash"] = c => tailFire(c, 2); R["Ember Glow Rush"] = c => tailFire(c, 3); R["Turf Fire"] = c => tailFire(c, 3);
  const run = async c => { const A = c.A("body"), D = c.D; streak(c.L, A, D, c.p, .4, 5); await sleep(400); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: c.p }); };
  R["Silver Run"] = run; R["Starlight Chase"] = run; R["Hill Run"] = run; R["Glow Dash"] = run; R["Silver Ruff"] = run;
  R["Holly Hop"] = async c => { const D = c.D; await sleep(200); c.L.add(F.collect, { x: D.x, y: D.y + 8, palette: ["#0a2010", "#1a4a20", "#2f7a2a", "#c42a1a", "#ff5a4a", "#ffd0c8", "#ffffff", "#ffffff"] }); await sleep(250); };
  /* Batch 3 (pucas-v25): the cows moo, munch and charge; the basking sharks gulp, glide and sweep */
  const CLOVER = ["#0a2010", "#1a4a20", "#2f7a2a", "#5aa83a", "#9ad860", "#e8f8c8", "#ffffff", "#ffffff"], SEA = ["#06202a", "#0c3a4a", "#1a6a80", "#3a9ab0", "#7ac8d8", "#c8eef4", "#ffffff", "#ffffff"];
  R["Little Moo"] = async c => { rings(c.L, c.A("mouth"), c.D, "#f6e2c0", 2, 220, .8, true); await sleep(520); c.L.add(F.spark, { x: c.D.x, y: c.D.y + 4, palette: STONE, height: 10 }); };
  R["Clover Munch"] = async c => { const D = c.D; await sleep(150); c.L.add(F.collect, { x: D.x, y: D.y + 8, palette: CLOVER }); await sleep(300); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: STONE, warm: "#dcd8da", height: 12 }); };
  R["Horn Nudge"] = async c => { const A = c.A("mouth"), D = c.D; streak(c.L, A, D, c.p, .3, 3); await sleep(320); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: STONE, warm: "#dcd8da", height: 14 }); };
  R["Hill Charge"] = async c => { const A = c.A("body"), D = c.D; streak(c.L, A, D, c.p, .4, 5); await sleep(400); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: STONE.concat("#ffffff") }); c.L.add(F.thud, { x: D.x, y: D.y + 8, palette: STONE, warm: "#dcd8da", height: 18 }); };
  R["Mighty Bellow"] = async c => { rings(c.L, c.A("mouth"), c.D, "#f0dcb0", 4, 170, 1.0); await sleep(680); c.L.add(F.thud, { x: c.D.x, y: c.D.y + 6, palette: STONE, warm: "#f0dcb0", height: 18 }); };
  R["Brown Bull Rush"] = async c => { const A = c.A("body"), D = c.D; streak(c.L, A, D, ramp("#8a5a3a"), .45, 6); await sleep(450); return stomp(c, true); };
  R["Bubble Gulp"] = async c => { const D = c.D; c.L.cut(F.bubbles, { x: D.x, y: D.y + D.h * .4, palette: SEA }, 1.1); await sleep(520); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: SEA, height: 10 }); };
  R["Fin Glide"] = async c => { const A = c.A("body"), D = c.D; streak(c.L, A, D, SEA, .4, 4); await sleep(420); c.L.cut(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }, 1); };
  R["Big Gulp"] = async c => { const A = c.A("mouth"), D = c.D; c.L.cut(F.ripples, { x: A.x, y: A.y + A.h * .4 }, 1.1); c.L.cut(F.bubbles, { x: D.x, y: D.y + D.h * .4, palette: SEA }, 1.4); await sleep(700); c.L.add(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }); };

  /* the type defaults: a small move is one effect; a big move is a charge-up, the strike, then an impact spark.
     Baby, young, grown and Mythic each get a step bigger. */
  const DEF = {
    wave: async c => { const A = c.A("mouth"), D = c.D;
      if (!c.big) { const j = c.L.add(F.jet, { x: A.x, y: A.y, angle: Math.atan2(D.y - A.y, D.x - A.x), length: Math.min(118, Math.round(c.dist * .9)) }); setTimeout(() => j.stop(), 480 / SPEED); await sleep(400); c.L.cut(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }, 1); return; }
      if (c.tier >= 2) c.L.cut(F.ripples, { x: A.x, y: A.y + A.h * .4 }, 1.2);
      c.L.add(F.wave, { x: D.x - 10, y: D.y + D.h * .45 }); await sleep(1150); c.L.add(F.splash, { x: D.x, y: D.y + D.h * .3, stone: false }); },
    hearth: async c => { const A = c.A("mouth"), D = c.D, dur = .46;
      if (c.big) { c.L.cut(F.charge, { x: A.x, y: A.y + 6, palette: EMBER }, .5); await sleep(380); }
      const fb = c.L.add(F.fireball, { x: A.x, y: A.y, angle: Math.atan2(D.y - A.y, D.x - A.x), radius: 4 + c.tier + (c.big ? 1 : 0) }); travel(fb, A, D, dur);
      await sleep(dur * 1000); fb.stop(); c.L.add(F.spark, { x: D.x - 8, y: D.y + 6, palette: EMBER }); if (c.big) c.L.add(F.thud, { x: D.x, y: D.y + 8, palette: EMBER, warm: "#ffb060", height: 14 + c.tier * 2 }); },
    moss: async c => { const D = c.D;
      if (!c.big) { c.L.cut(F.thorns, { x: D.x - 70, y: D.y + D.h * .42, count: 3 + c.tier }, 1.2); await sleep(520); return; }
      c.L.cut(F.leafstorm, { x: c.A("body").x, y: c.A("body").y + 10 }, .7); await sleep(300);
      c.L.cut(F.spores, { x: D.x, y: D.y + D.h * .45, palette: GREEN, cap: ["#1a2a10", "#2f4a1a", "#4a7a2a", "#7ab03a", "#a8d86a", "#d8f4a8"] }, 1.4); await sleep(650); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: GREEN }); },
    stone: async c => { const A = c.A("paws"), D = c.D;
      if (!c.big) { lob(c.L, A, D, "pebble", .42, 24, 1 + c.tier * .2); await sleep(420); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: STONE, warm: "#dcd8da", height: 14 }); return; }
      if (c.tier >= 2) return stomp(c, c.tier >= 3);
      lob(c.L, c.A("back"), D, "pebble", .5, 34, 1.6); await sleep(500); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: STONE.concat("#ffffff") }); c.L.add(F.thud, { x: D.x, y: D.y + 8, palette: STONE, warm: "#dcd8da", height: 18 }); },
    storm: async c => { const D = c.D;
      if (!c.big) { c.L.cut(F.gust, { x: D.x, y: D.y + D.h * .45, palette: pal("storm"), height: 36 + c.tier * 12 }, .9); await sleep(450); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: pal("storm") }); return; }
      c.L.cut(F.bolt, { x: D.x, y: D.y + D.h * .45, palette: pal("storm"), sparks: ["#ffffff", "#e2eaf6", "#bcc8de", "#8a9ab8"] }, 1.4); await sleep(780); c.L.add(F.zap, { x: D.x, y: D.y, palette: pal("storm") }); },
    bog: async c => { const A = c.A("mouth"), D = c.D, P = pal("bog");
      if (!c.big) { lob(c.L, A, D, "mud", .44, 22); await sleep(440); c.L.add(F.thud, { x: D.x, y: D.y + 6, palette: P, warm: "#f8dc94", height: 14 }); return; }
      c.L.cut(F.puddle, { x: D.x, y: D.y + D.h * .45, palette: P, sheen: ["#3a2208", "#a0661c", "#ecb850", "#fff4d8"], width: 30 + c.tier * 6 }, 1.6);
      c.L.cut(F.bubbles, { x: D.x, y: D.y + D.h * .4, palette: P }, 1.4); await sleep(700); c.L.add(F.thud, { x: D.x, y: D.y + 8, palette: P, warm: "#f8dc94", height: 16 + c.tier * 2 }); },
    glimmer: async c => { const A = c.A("mouth"), D = c.D, P = pal("glimmer");
      if (!c.big) { orb(c.L, A, D, P, .45); await sleep(450); c.L.add(F.spark, { x: D.x, y: D.y + 4, palette: P }); return; }
      c.L.cut(F.charge, { x: A.x, y: A.y + 6, palette: P }, .55); await sleep(420); orb(c.L, A, D, P, .4, 3); await sleep(400);
      c.L.cut(F.mana, { x: D.x, y: D.y + D.h * .2, palette: P }, 1.1); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: P }); },
    star: async c => { const A = c.A("mouth"), D = c.D, P = pal("star");
      if (!c.big) { orb(c.L, A, D, P, .45); await sleep(450); c.L.add(F.collect, { x: D.x, y: D.y + 6, palette: P }); return; }
      c.L.cut(F.starfall, { x: D.x, y: D.y + D.h * .45, palette: P }, 1.6); await sleep(900); c.L.add(F.crit, { x: D.x, y: D.y + 6, palette: P }); }
  };
  /* guard, heal and mist moves add their own touch to the strike */
  async function addOns(c, mv, e) {
    const A = c.A("body");
    if (mv.fx === "guard" && e.move !== "Roll Up") { const sh = c.L.add(F.shield, { x: A.x, y: A.y + 20, palette: c.p, radius: Math.max(20, Math.round(A.h * .45)) }); setTimeout(() => sh.stop(), 2000 / SPEED); }
    if (mv.fx === "mist") setTimeout(() => c.L.add(F.fog, { x: c.D.x, y: c.D.y + c.D.h * .5, palette: ramp("#c8d0d8") }, 1500), 500 / SPEED);
  }
  const RECIPE_NAME = m => R[m] ? m : null;

  /* called from showEvent in place of the old type-coloured blob; false means "no effect here, play the old one" */
  window.pucasFx = async function (e, host, aEl, dEl) {
    if (still() || !host || !aEl || !dEl) return false;
    const a = CARD(e.who), d = CARD(e.target); if (!a || !d) return false;
    const mv = window.PUCAS.movesOf ? (a.moves[e.mi] || a.moves[0]) : a.moves[e.mi];
    const L = BAT.mount(host), D0 = spot(L, dEl, e.target, "body"), A0 = spot(L, aEl, e.who, "body");
    const c = { L, e, D: D0, A: part => part === "body" ? A0 : spot(L, aEl, e.who, part), tier: Math.min(3, a.rarity >= 5 ? 3 : a.stage - 1), big: e.mi === 1, p: pal(a.type), type: a.type, dist: Math.hypot(D0.x - A0.x, D0.y - A0.y) };
    const careful = T()[d.type] && T()[d.type].beats.indexOf(a.type) >= 0;
    addOns(c, mv, e);
    try { await (R[e.move] || DEF[a.type] || DEF.stone)(c); } catch (err) { return true; }
    /* strong hits: a bigger impact spark; careful hits: a smaller, muted one */
    if (e.strong) c.L.add(F.crit, { x: D0.x, y: D0.y + 4, palette: c.p });
    else if (careful) c.L.add(F.spark, { x: D0.x, y: D0.y + 4, palette: muted(c.p), height: 10 });
    if (e.heal) setTimeout(() => L.add(F.heal, { x: A0.x, y: A0.y + A0.h * .45, palette: c.p.slice(0, 7).concat("#ffffff") }), 200 / SPEED);
    if (e.drew) setTimeout(() => L.add(F.collect, { x: A0.x, y: A0.y, palette: GOLD }), 300 / SPEED);
    return true;
  };
  /* for the report and the gallery: which recipe a move uses and where it starts */
  window.pucasFxInfo = function (id, mi) { const a = CARD(id), m = a.moves[mi]; return { recipe: RECIPE_NAME(m.n) ? "own" : "type default", from: recipeFrom(m.n, a.type, mi) }; };
  function recipeFrom(name, type, mi) {
    const own = { "Pebble Toss": "paws", "Splash": "target", "Pounce": "target (paws)", "Ember Flick": "tail", "Apple Bonk": "paws", "Roll Up": "whole body", "Pebble Sling": "paws", "Squirt": "blowhole", "Happy Clicks": "mouth", "Harbour Song": "mouth",
      "Croak": "mouth", "Big Croak": "mouth", "Bog Splat": "mouth", "Mud Wave": "target", "Gust": "target (wings)", "Thunder Dive": "from above", "Peck": "beak", "Starlight Rain": "from above", "Petal Storm": "target", "Landslide": "ground", "Burren Quake": "ground",
      "Ancient Stomp": "ground", "Little Howl": "mouth", "Moon Howl": "mouth", "Wall Song": "mouth", "Loud Trill": "mouth", "Hearth Song": "mouth", "Thorn Poke": "ground", "Fire Tail Flash": "tail", "Ember Glow Rush": "tail", "Turf Fire": "tail",
      "Silver Run": "whole body", "Starlight Chase": "whole body", "Hill Run": "whole body", "Glow Dash": "whole body", "Silver Ruff": "whole body", "Holly Hop": "target",
      "Little Moo": "mouth", "Clover Munch": "target", "Horn Nudge": "horns", "Hill Charge": "whole body", "Mighty Bellow": "mouth", "Brown Bull Rush": "whole body, then ground",
      "Bubble Gulp": "target", "Fin Glide": "whole body", "Big Gulp": "mouth" };
    if (own[name]) return own[name];
    return { wave: mi ? "target" : "mouth", hearth: "mouth", moss: mi ? "whole body" : "ground", stone: mi ? "back" : "paws", storm: "target", bog: mi ? "target" : "mouth", glimmer: "mouth", star: mi ? "from above" : "mouth" }[type] || "mouth";
  }
  window.pucasFxRecipes = () => Object.keys(R);

  /* ---------- part 5: the other in-match touches ---------- */
  window.pucasPoof = function (side, id) { /* puffed out: a soft poof in its type colour, never a death */
    const host = $("#mat"), el = $("#spr" + side), a = CARD(id); if (still() || !host || !el || !a) return;
    const L = BAT.mount(host), p = spot(L, el, id, "body"), P = pal(a.type);
    L.add(F.poof, { x: p.x, y: p.y + p.h * .45, palette: P.slice(2, 7).concat("#ffffff"), stars: [P[5], P[6], "#ffffff"] });
  };
  window.pucasGem = function (el, type) { /* a gem card dropped into a socket: it spins in, with a small sparkle */
    const host = $("#mat"); if (still() || !host || !el) return;
    const L = BAT.mount(host), r = L.at(el), P = pal(type);
    const g = L.add(F.gem, { x: r.x, y: r.y + 6, palette: P }); setTimeout(() => g.stop(), 520 / SPEED);
    setTimeout(() => L.add(F.collect, { x: r.x, y: r.y + 4, palette: P }), 380 / SPEED);
  };
  const HEALS = { oatcake: 1, honey: 1, berries: 1, fish: 1, apple: 1, carrot: 1, sodabread: 1 };
  window.pucasHelp = function (e) { /* help cards: each with an effect that matches the card */
    const host = $("#mat"); if (still() || !host || !window.PUCAS.HELP[e.card]) return;
    const L = BAT.mount(host), me = $("#spr" + e.side), foe = $("#spr" + (1 - e.side)); if (!me) return;
    const m = curMatch(), mine = m && m.sides[e.side], fid = mine && mine.mons[mine.front] && mine.mons[mine.front].id, oid = m && m.sides[1 - e.side].mons[m.sides[1 - e.side].front].id;
    const A = spot(L, me, fid, "body"), D = foe ? spot(L, foe, oid, "body") : A, k = e.card;
    if (HEALS[k]) L.add(F.heal, { x: A.x, y: A.y + A.h * .45, palette: k === "apple" ? APPLE.concat("#ffffff") : GOLD });
    else if (k === "wisp") { L.add(F.wisp, { x: A.x, y: A.y }, 1200); setTimeout(() => L.add(F.collect, { x: A.x, y: A.y, palette: pal("glimmer") }), 700 / SPEED); }
    else if (k === "mist") L.add(F.fog, { x: D.x, y: D.y + D.h * .5, palette: ramp("#c8d0d8") }, 1800);
    else if (k === "water") L.cut(F.splash, { x: A.x, y: A.y + A.h * .3, stone: false }, 1.3);
    else if (k === "den") { const sh = L.add(F.shield, { x: A.x, y: A.y + 20, palette: ramp("#b08a5a"), radius: Math.max(20, Math.round(A.h * .45)) }); setTimeout(() => sh.stop(), 1600 / SPEED); }
    else if (k === "tune") rings(L, A, D, "#fff2c0", 3, 220, 1.1, true);
    else if (k === "pebble") L.add(F.spark, { x: A.x, y: A.y, palette: STONE, height: 12 });
    else if (k === "feather") L.cut(F.feathers, { x: D.x, y: D.y }, 1.2);
    else if (k === "bubble") pucasBubbleUp(e.side);
    else if (k === "pinecone") { lob(L, A, D, "cone", .42); setTimeout(() => L.add(F.thud, { x: D.x, y: D.y + 6, palette: ramp("#8a5a2a"), warm: "#c08a4a", height: 12 }), 420 / SPEED); }
  };

  /* pucas-v25: the Glencar Bubble. It floats up round the front Púca, then pops with a sparkle. */
  window.pucasBubbleUp = function (side) {
    const host = $("#mat"), el = $("#spr" + side), m = curMatch(); if (still() || !host || !el || !m) return;
    const s = m.sides[side], id = s.mons[s.front].id, L = BAT.mount(host), A = spot(L, el, id, "body");
    L.cut(F.bubbles, { x: A.x, y: A.y + A.h * .45, palette: SEA }, 1.2); setTimeout(() => L.add(F.collect, { x: A.x, y: A.y, palette: SEA }), 450 / SPEED);
  };
  window.pucasBubblePop = function (side, id) {
    const host = $("#mat"), el = $("#spr" + side); if (still() || !host || !el) return;
    const L = BAT.mount(host), A = spot(L, el, id, "body");
    L.add(F.collect, { x: A.x, y: A.y, palette: SEA }); L.add(F.spark, { x: A.x, y: A.y - 4, palette: ["#ffffff", "#e8fbff", "#c8eef4", "#7ac8d8", "#3a9ab0", "#ffffff", "#ffffff", "#ffffff"], height: 14 });
  };

  /* ---------- part 6.1: Mythic arrival (lab screen 1) ----------
     Each Mythic has its own sky and ground. Future Mythics follow the same pattern: see SKY_PLAN in the v24 report. */
  const SKY = {
    mactire: (B, Fr, st, P) => { B.add(F.aurora, { x: B.W / 2, y: B.H * .62 }, 6000); B.add(F.stars, { x: B.W / 2, y: B.H * .45 }, 6000);
      for (let i = 0; i < 3; i++) setTimeout(() => howlRing(Fr, Fr.at(st, .5, .18), P), (300 + i * 420) / SPEED); },
    mor: (B, Fr, st, P) => { B.add(F.fog, { x: B.W / 2, y: B.H - 10, palette: ramp("#d8a040") }, 6500); B.add(F.fog, { x: B.W / 2, y: B.H - 120, palette: ramp("#b88a3a") }, 6500);
      const g = Fr.at(st, .5, .9); Fr.add(F.quake, { x: g.x, y: g.y + 4 }); setTimeout(() => shake(st, 6, 900), 200 / SPEED);
      Fr.add(F.bubbles, { x: g.x - 50, y: g.y + 8, palette: ramp("#e0a848") }, 3000); Fr.add(F.bubbles, { x: g.x + 50, y: g.y + 8, palette: ramp("#e0a848") }, 3000); }
  };
  function howlRing(L, p, P) { L.draw(1.2, (c, t) => { const r = 4 + t * 70, a = 1 - t / 1.2; c.globalAlpha = a; c.fillStyle = P[6];
    for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2; if (Math.sin(an) > .25) continue; c.fillRect(Math.round(p.x + Math.cos(an) * r), Math.round(p.y + Math.sin(an) * r * .55), 1, 1); } c.globalAlpha = 1; }); }
  const MYTH_SAY = { mactire: "A Mythic Púca! Mac Tíre, the grey wolf, runs in Wild Éire again.", mor: "A Mythic Púca! Mór, the giant elk, has woken up to meet you." };
  /* plays inside the game's own overlay; resolves when it is done or tapped. sub: the v23 line ("…hears the call!") */
  window.pucasMythic = async function (e, ov, cardHTML, sub) {
    if (still() || !ov) return false;
    const id = e.who, c = CARD(id), P = ramp(T()[c.type].col);
    ov.innerHTML = `<div class="mythx" role="dialog" aria-label="${c.name} comes to help"><div class="mx-dim"></div><div class="mx-stage" id="mxst"><div class="mx-slot" id="mxslot"></div><div class="mx-banner" id="mxban"></div><p class="mx-sub" id="mxsub">${sub}</p></div><div class="gm-skip">Tap to carry on</div></div>`;
    const root = ov.querySelector(".mythx"), st = $("#mxst"), slot = $("#mxslot"), ban = $("#mxban"), dim = root.querySelector(".mx-dim");
    let skip = false, wake = null; root.onclick = () => { skip = true; if (wake) wake(); };
    const pause = ms => skip ? Promise.resolve() : new Promise(r => { wake = r; setTimeout(r, ms / SPEED); });
    /* the sky goes between the darkness and the card (in the game the board would hide a canvas behind the page) */
    const sky = Layer({ cls: "pfx-under", dyn: () => Math.max(2, innerHeight / 240) }); sky.mount(root); root.insertBefore(sky.cv, st); FRONT.mount();
    dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 / SPEED, fill: "forwards" });
    try { speak(id === "mactire" ? "Listen... something old is waking." : id === "mor" ? "The bog is stirring..." : `${c.name} is coming...`); } catch (x) {}
    (SKY[id] || SKY.mactire)(sky, FRONT, st, P);
    await pause(700);
    if (!skip) { const g = FRONT.at(st, .5, .9); FRONT.add(F.runes, { x: g.x, y: g.y, palette: P }, 3600); }
    await pause(1500);
    slot.innerHTML = cardHTML;
    if (!skip) slot.animate([{ transform: "translateY(-115vh) scale(1.08)" }, { transform: "translateY(0) scale(1.08)", offset: .82 }, { transform: "translateY(10px) scale(1.12,.94)", offset: .9 }, { transform: "none" }], { duration: 620 / SPEED, easing: "cubic-bezier(.55,0,.9,.5)" });
    await pause(500);
    if (!skip) { const lp = FRONT.at(slot, .5, .98); FRONT.add(F.landing, { x: lp.x, y: lp.y, palette: P }); FRONT.add(F.crit, { x: lp.x, y: lp.y - lp.h * .45, palette: P }); shake(document.body, 10, 420); }
    ban.textContent = "A Mythic Púca!"; ban.classList.add("on"); $("#mxsub").classList.add("on");
    try { speak(MYTH_SAY[id] || `A Mythic Púca! ${c.name} comes to help.`); } catch (x) {}
    await pause(2600);
    if (!skip) await new Promise(r => { const a = dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900 / SPEED, fill: "forwards" }); a.onfinish = r; setTimeout(r, 1000 / SPEED); });
    FRONT.clear(); sky.clear(); forget(sky); ov.innerHTML = "";
    return true;
  };

  /* ---------- part 6.2: the Legend cards (lab screen 2) ----------
     The card lifts and grows with a gold sunburst behind it; then what the card does, made visible. */
  window.pucasLegend = async function (e, holdEl) {
    if (still() || !holdEl) return false;
    const card = holdEl.querySelector(".slide .flip3d") || holdEl.querySelector(".slide"); if (!card) return false;
    holdEl.style.background = "color-mix(in srgb, var(--rg-ink, #141110) 50%, transparent)"; /* so the board shows through, as in the lab */
    const under = Layer({ cls: "pfx-under", scale: 3 }); under.mount(holdEl); under.cv.style.zIndex = 0; holdEl.insertBefore(under.cv, holdEl.firstChild);
    card.style.position = "relative"; card.style.zIndex = 1;
    card.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-46px) scale(1.12)" }], { duration: 520 / SPEED, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "forwards" });
    await sleep(380); const c0 = under.at(card, .5, .45), sb = under.add(F.sun, { x: c0.x, y: c0.y, palette: GOLD }, 2400);
    await sleep(700);
    FRONT.mount();
    const other = 1 - e.side, foeEl = $("#spr" + other), meEl = $("#spr" + e.side);
    if (e.card === "setanta" && foeEl) { /* a cream sliotar with its ridge arcs to the other Púca: a gold crit, a shake, −50 */
      const a = FRONT.at(card, .5, .3), d = FRONT.at(foeEl, .5, .45); lob(FRONT, a, d, "sliotar", .55, 30); await sleep(550);
      FRONT.add(F.crit, { x: d.x, y: d.y + 10, palette: GOLD }); shake(foeEl.closest(".tc") || foeEl, 9, 420); foeEl.animate([{ filter: "brightness(2.4)" }, { filter: "none" }], { duration: 300 });
      await sleep(600);
    } else if (e.card === "hound" && meEl) { /* the great hound's guard: a big calm shield and a paw-print ring */
      const p = FRONT.at(meEl, .5, .6); const sh = FRONT.add(F.shield, { x: p.x, y: p.y + 14, palette: ramp("#c8a878"), radius: Math.max(18, Math.round(p.h * .7)) }); setTimeout(() => sh.stop(), 1800 / SPEED);
      howlRing(FRONT, { x: p.x, y: p.y + p.h * .4 }, GOLD); await sleep(900);
    } else if (e.card === "conchobar") { /* the king cheers: a gold burst on every one of your Púcas */
      const els = [meEl].concat([...document.querySelectorAll(`.wcard[data-side="${e.side}"]`)]).filter(Boolean);
      els.forEach((el, i) => setTimeout(() => { const p = FRONT.at(el, .5, .5); FRONT.add(F.collect, { x: p.x, y: p.y + 6, palette: GOLD }); }, i * 140 / SPEED));
      const top = FRONT.at(card, .5, .1); FRONT.add(F.firework, { x: top.x, y: top.y, palette: GOLD, core: GOLD }); await sleep(900);
    } else if (e.card === "gigi" && meEl) { /* Gigi's Rest Well: warm sparkles rise, and a soft glow */
      const p = FRONT.at(meEl, .5, .6); FRONT.add(F.heal, { x: p.x, y: p.y + p.h * .4, palette: GOLD }); FRONT.add(F.heal, { x: p.x - 10, y: p.y + p.h * .4, palette: ramp("#ffb070") }); await sleep(900);
    }
    card.animate([{ opacity: 1, transform: "translateY(-46px) scale(1.12)" }, { opacity: 0, transform: "translateY(-90px) scale(.9)" }], { duration: 600 / SPEED, fill: "forwards" });
    try { sb.stop(); } catch (x) {}
    await sleep(600); forget(under);
    return true;
  };

  /* ---------- part 6.3: pack opening (lab screen 3) ---------- */
  window.pucasPackOpen = async function (p) {
    if (still() || !p) return false;
    BACK.mount(); FRONT.mount();
    p.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: `rotate(${i % 2 ? 4 : -4}deg) scale(${1 + i * .015})` })).concat([{ transform: "scale(1.12)" }]), { duration: 520 / SPEED });
    const c = BACK.at(p, .5, .45); BACK.add(F.sun, { x: c.x, y: c.y, palette: GOLD }, 1300);
    await sleep(520); const pi = p.querySelector(".pimg"); if (pi) pi.src = "img/pack-open.png";
    const f = FRONT.at(p, .5, .55); FRONT.add(F.collect, { x: f.x, y: f.y + 16, palette: GOLD }); FRONT.add(F.collect, { x: f.x, y: f.y - 20, palette: GOLD });
    await sleep(380);
    return true;
  };
  window.pucasPackFlip = function (el, g) {
    if (still() || !el) return;
    const P0 = window.PUCAS, isP = g.k === "puca", big = (isP && P0.CARDS[g.id].rarity >= 4) || (!isP && P0.HELP[g.id] && P0.HELP[g.id].legend);
    const P = isP ? ramp(T()[P0.CARDS[g.id].type].col) : GOLD;
    BACK.mount(); FRONT.mount();
    setTimeout(() => { const p = FRONT.at(el, .5, .5);
      FRONT.add(F.collect, { x: p.x, y: p.y + p.h * .42, palette: P });
      if (big) { const b = BACK.at(el, .5, .5); BACK.add(F.sun, { x: b.x, y: b.y, palette: P }, 1800); FRONT.add(F.firework, { x: p.x, y: p.y + p.h * .2, palette: P }); shake(el, 4, 300); }
    }, 260 / SPEED);
  };

  /* ---------- part 6.4: the Punt flip, in 2D (lab screen 4) ----------
     It jumps about 110 px and turns by squashing to nothing and swapping harp and hare each half-turn, in about 1.45 s,
     with gold glints and a few falling sparkles; it lands on the result with a squash-and-bounce and a gold burst. */
  window.pucasPunt = async function (c, hare, flips, blips) {
    if (!c) return;
    const wrap = c.parentElement; if (wrap) wrap.style.perspective = "none";
    c.style.transition = "none"; c.style.transformStyle = "flat"; c.classList.remove("hare");
    if (still()) { c.classList.toggle("hare", hare); await sleep(300); return; }
    FRONT.mount();
    const T0 = performance.now(), DUR = 1450;
    const spin = () => { if (!c.isConnected) return; const k = Math.min(1, (performance.now() - T0) * SPEED / DUR), ph = k * flips * Math.PI;
      const up = -110 * 4 * k * (1 - k), sq = Math.max(.06, Math.abs(Math.cos(ph)));
      c.classList.toggle("hare", Math.floor(k * flips + .5) % 2 === 1);
      c.style.transform = `translateY(${up}px) scaleY(${sq.toFixed(3)})`; if (k < 1) requestAnimationFrame(spin); else c.style.transform = "none"; };
    requestAnimationFrame(spin);
    const glint = setInterval(() => { if (!c.isConnected) return clearInterval(glint);
      const p = FRONT.at(c, .5 + (rnd() - .5) * .7, .5 + (rnd() - .5) * .7);
      FRONT.draw(.4, (x, t) => { const s = Math.round(3 * Math.sin(t / .4 * Math.PI)); x.fillStyle = "#fff6d0"; x.fillRect(Math.round(p.x) - s, Math.round(p.y), s * 2 + 1, 1); x.fillRect(Math.round(p.x), Math.round(p.y) - s, 1, s * 2 + 1); x.fillStyle = "#ffffff"; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); });
      const q = FRONT.at(c, .5, .5), dx = (rnd() - .5) * 20; FRONT.draw(.5, (x, t) => { x.fillStyle = `rgba(255,214,110,${Math.max(0, .7 - t * 1.4)})`; x.fillRect(Math.round(q.x + dx), Math.round(q.y + t * 30), 1, 1); }); }, 70 / SPEED);
    await blips(); /* the same six blips as before, about 1 s */
    await sleep(450); clearInterval(glint); c.classList.toggle("hare", hare); c.style.transform = "none";
    c.animate([{ transform: "scale(1.12,.9)" }, { transform: "scale(.96,1.05)" }, { transform: "none" }], { duration: 320 / SPEED, easing: "cubic-bezier(.34,1.56,.64,1)" });
    const q = FRONT.at(c, .5, .5); FRONT.add(F.collect, { x: q.x, y: q.y + 18, palette: GOLD });
  };

  /* ---------- part 6.5: place backgrounds (lab screen 5, the subtle version) ----------
     Only light, mist, glints and weather, in each painting's own colours (sky, acc and land from regions.js),
     on a canvas behind the page at 55% with a screen blend, masked to the sky. */
  const fogs = (L, col) => L.add(F.fog, { x: L.W / 2, y: L.H * .62, palette: ramp(col) });
  const beams = (L, col) => L.add(F.rays, { x: L.W / 2, y: L.H * .62, palette: ramp(col).slice(1) });
  const motes = (L, col) => L.add(F.flies, { x: L.W / 2, y: L.H * .62, palette: ramp(col).slice(2), grass: ["#000000", "#000000", "#000000", "#000000", "#000000", "#000000"] });
  const leafs = (L, Rg) => L.add(F.leaves, { x: L.W / 2, y: L.H * .55, palette: ramp(Rg.acc).slice(2), reds: ramp(Rg.land).slice(2), golds: ramp(Rg.acc).slice(2) });
  const AMBS = {
    donegal: ["A soft sea mist drifting over the rock pools", (L, Rg) => fogs(L, Rg.sky)],
    roscommon: ["A few warm embers floating up from the cave fire", (L, Rg) => motes(L, Rg.acc)],
    leitrim: ["The odd leaf drifting down through the Old Woods", (L, Rg) => leafs(L, Rg)],
    kildare: ["Slow sunbeams across the open plains", (L, Rg) => beams(L, Rg.acc)],
    monaghan: ["Light on the drumlins, with a few glints over the lakes", (L, Rg) => { beams(L, Rg.acc); motes(L, Rg.sky); }],
    offaly: ["Amber bog mist and a few fireflies", (L, Rg) => { fogs(L, Rg.acc); motes(L, Rg.acc); }],
    antrim: ["Sea mist rolling past the stepping stones", (L, Rg) => fogs(L, Rg.sky)],
    carlow: ["Now and then a shooting star over Brownshill", (L, Rg) => L.add(F.stars, { x: L.W / 2, y: L.H * .5, palette: ramp(Rg.acc).slice(2), sky: ramp(Rg.sky).slice(3) })],
    galway: ["Sunlight moving over the heather", (L, Rg) => beams(L, Rg.acc)],
    mayo: ["Soft rain blowing in off the Atlantic", (L, Rg) => L.add(F.rain, { x: L.W / 2, y: L.H * .6, palette: ramp(Rg.sky), density: .45 })],
    sligo: ["Mist and light on the table mountain", (L, Rg) => { fogs(L, Rg.sky); beams(L, Rg.acc); }],
    meath: ["Morning light reaching into the passage tomb", (L, Rg) => beams(L, Rg.acc)],
    clare: ["Tiny glints of light over the Burren's flowers", (L, Rg) => motes(L, Rg.acc)],
    kerry: ["Sea mist and sunlight over Dingle harbour", (L, Rg) => { fogs(L, Rg.sky); beams(L, Rg.acc); }],
    laois: ["Leaves and a few fireflies in the Slieve Bloom woods", (L, Rg) => { leafs(L, Rg); motes(L, Rg.acc); }],
    dublin: ["Holly leaves drifting down, and winter light over Howth Head", (L, Rg) => { leafs(L, Rg); beams(L, Rg.sky); }],
    louth: ["Clouds moving over the Cooley Mountains, and light on the heather", (L, Rg) => { fogs(L, Rg.sky); beams(L, Rg.acc); }]
  };
  let ambKey = null;
  window.pucasAmb = function (key) { /* true: the canvas has this place (the small CSS particles stay off) */
    const Rg = (window.__REGIONS__ || {})[key];
    if (still() || !Rg || !AMBS[key]) { AMB.clear(); ambKey = null; return false; }
    AMB.mount(); AMB.size();
    if (ambKey !== key) { AMB.clear(); ambKey = key; AMBS[key][1](AMB, Rg); }
    return true;
  };
  window.pucasAmbList = AMBS;
  document.addEventListener("visibilitychange", () => { if (document.hidden) { AMB.clear(); ambKey = null; } else if (window.WILD && WILD.cur) window.pucasAmb(WILD.cur); });
  addEventListener("resize", () => LAYERS.forEach(L => L.cv.isConnected && L.size()));

  /* for the gallery and the tests */
  window.pucasFxSpeed = s => { SPEED = s || 1; };
  window.pucasFxLayers = { BAT, FRONT, BACK, AMB };
})();
