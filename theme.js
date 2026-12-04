/* W1 Field Guide: the region painting is the home screen. Your Púca stands in it; you flick
   between places with the arrows (or wait and it wanders on its own). A big Play button,
   two quick options, and a tab bar along the bottom like a modern phone game. */
(function () {
  "use strict";
  const nav = (act, label, ic, extra) => `<button class="w1-tab" ${act}><span class="ti">${ic}</span><span>${label}</span>${extra || ""}</button>`;
  window.homeHTML = function () {
    const k = K(), id = myId(), d = deck(), little = k.mode === "little";
    setTimeout(newPlaces, 0);
    const waiting = S.requests.find(r => r.kid === kid && r.status === "waiting");
    const badge = d.ready ? `<span class="badge">${d.ready}</span>` : waiting ? '<span class="badge">⏳</span>' : "";
    const sw = S.device === "family" ? `<button class="pxb sm" data-act="who" aria-label="Switch player">${PX.swap}</button>` : `<button class="pxb sm" data-act="lock" aria-label="Grown-ups">${PX.lock}</button>`;
    const main = little ? `<button class="btn w1-play" data-act="play" data-m="little">▶ Play with Rua</button>` : `<button class="btn w1-play" data-act="setup" data-m="normal"><span>▶ Play a match</span><small>3 Púcas each</small></button>`;
    const quick = little ? [[`data-act="setup" data-m="normal"`, "Big-kid match"], [`data-act="setup" data-m="quick"`, "Quick match"]] : [[`data-act="setup" data-m="quick"`, "Quick match"], [`data-act="play" data-m="little"`, "Little match"]];
    return `<div class="w1-top"><button data-act="avatars" aria-label="Change my avatar">${avatarHTML(kid)}</button><div class="grow"><h1>${kid}</h1><div class="w1-lv">Level ${level(kid)} · <span class="gem"></span> ${k.gems} gems</div></div>
      <button class="pxb sm" data-act="howto" aria-label="How to play">${PX.help}</button><button class="pxb sm" data-act="sndopen" aria-label="Sound and music">${ICON_SND}</button>${sw}</div>
    <div class="w1-strip" id="pcstrip" role="listbox" aria-label="Choose a place">${pins().filter(key => WILD.RG[key]).map(key => { const r = WILD.RG[key], on = key === WILD.cur; return `<button class="w1-pc${on ? " on" : ""}" data-pc="${key}" role="option" aria-selected="${on}" aria-label="${r.ga}, ${r.place}"><i style="background-image:url(${r.img})"></i><span>${r.ga}</span></button>`; }).join("")}<button class="w1-pc w1-more" data-act="places" aria-label="More places"><i></i><span>More places</span><b aria-hidden="true">＋</b></button></div>
    <p class="w1-place" aria-live="polite"><span class="rg-place">${(WILD.RG[WILD.cur] || {}).place || ""}</span></p>
    <div class="w1-stage"><span class="w1-shadow"></span><img class="w1-puca" src="${img(id, "happy")}" alt="${C[id].name}"></div>
    <div class="w1-plate"><b>${C[id].name}</b><span>leads your deck</span><button class="chip tchip" data-act="timer" aria-label="Playtime: ${k.minsLeft} minutes left today. Grown-ups can add time.">⏱ ${k.minsLeft} min <span class="tlk">${PX.lock}</span></button></div>
    ${main}<div class="w1-quick">${quick.map(([a, l]) => `<button class="btn alt small" ${a}>${l}</button>`).join("")}</div>
    <nav class="w1-nav" aria-label="More">${nav(`data-act="go" data-r="cards"`, "My cards", PIX.cards)}${nav(`data-act="go" data-r="packs"`, "Packs", PIX.pack, badge)}${nav(`data-act="hvh"`, "Friend", PX.friend)}${nav(`data-act="howto"`, "Help", PX.help)}</nav>`;
  };
  /* Postcard strip. While your finger is on it only the cards move (they grow as they reach the middle);
     the background changes once, when the strip comes to rest. Picking a place keeps it: no more wandering. */
  let auto = false, raf = 0;
  const strip = () => document.getElementById("pcstrip");
  function look(s) { const mid = s.scrollLeft + s.clientWidth / 2;
    s.querySelectorAll(".w1-pc").forEach(c => { const d = Math.min(Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / (c.offsetWidth + 10), 1);
      c.style.transform = `translateY(${(d * 10).toFixed(1)}px) scale(${(1 - d * .14).toFixed(3)})`; c.style.opacity = (1 - d * .4).toFixed(2); }); }
  function nearest(s) { const mid = s.scrollLeft + s.clientWidth / 2; let best = null, d = 1e9;
    s.querySelectorAll(".w1-pc[data-pc]").forEach(c => { const m = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (m < d) { d = m; best = c; } }); return best && best.dataset.pc; }
  function center(key, smooth) { const s = strip(), c = s && s.querySelector(`[data-pc="${key}"]`); if (!c) return;
    const left = c.offsetLeft - (s.clientWidth - c.offsetWidth) / 2; if (Math.abs(s.scrollLeft - left) < 2) return look(s);
    auto = true; s.scrollTo({ left, behavior: smooth && !REDUCE() ? "smooth" : "auto" }); if (!smooth || REDUCE()) { look(s); auto = false; } }
  function settle(s) { clearTimeout(s._t); if (auto) { auto = false; return; } const k = nearest(s); if (k && k !== WILD.cur) { WILD.pause(true); WILD.set(k); } }
  document.addEventListener("scroll", e => { const s = e.target; if (!s || s.id !== "pcstrip") return;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => look(s));
    clearTimeout(s._t); s._t = setTimeout(() => settle(s), "onscrollend" in window ? 600 : 160); }, true);
  document.addEventListener("scrollend", e => { if (e.target && e.target.id === "pcstrip") settle(e.target); }, true);
  ["pointerdown", "touchstart", "wheel"].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest("#pcstrip")) auto = false; }, { passive: true, capture: true }));
  document.addEventListener("click", e => { const c = e.target.closest("[data-pc]"); if (!c) return; WILD.pause(true); WILD.set(c.dataset.pc); center(c.dataset.pc, true); });
  addEventListener("region", e => {
    document.querySelectorAll(".w1-pc").forEach(c => { const on = c.dataset.pc === e.detail; c.classList.toggle("on", on); c.setAttribute("aria-selected", on); });
    const s = strip(); if (s && nearest(s) !== e.detail) center(e.detail, true);
  });
  const r0 = window.render; window.render = function () { r0.apply(this, arguments); if (R === "home") requestAnimationFrame(() => center(WILD.cur, false)); };
  addEventListener("resize", () => { const s = strip(); if (s) center(WILD.cur, false); });
  addEventListener("region", () => { const p = document.querySelector(".w1-puca"); if (p && p.animate && !REDUCE()) p.animate([{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-26px) scale(.94,1.06)", offset: .45 }, { transform: "translateY(0) scale(1.08,.92)", offset: .8 }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,.7,.2,1)" }); });
})();
