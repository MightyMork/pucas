// Card text check (run before every push, and for every new card): every Púca card front and back,
// and every help and Legend card, must keep all its text inside the card. Each card is held up big
// (the "My Púcas" view) with the phone's text at 100%, 115% and 130% (Android's font size setting),
// and the small cards on the My cards page are checked too.
// Also (brief H, pucas-v25): the front card in a real match, for every Púca, on your side and on Rua's, at 360, 390
// and 412 px with the same three text sizes: it must fit its space, never cover the turn strip, the team rows or the
// hand, and its name, Puff and each move's name and damage must show in full.
// Usage: node tools/cardfit.js            (needs Playwright; serves this folder on a free port)
//        NOFIT=1 node tools/cardfit.js    (turns the fitting off, to see what it would catch)
// Exit code 1 and a list of cards if any text runs off.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', json: 'application/json', webmanifest: 'application/json', woff2: 'font/woff2' };
const server = http.createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
});
const ymd = d => d.toISOString().slice(0, 10);
const fam = () => ({ app: 'donri', v: 1, cols: { settings: { family: { members: [{ name: 'Donnacha' }, { name: 'Mark', topic: 'x' }], u: 1 }, kids: { playMins: 30, pin: '', u: 1 }, 'puca-Donnacha': { starter: 'dabbit', xp: 600, u: 1 } }, chores: { c1: { lastDone: ymd(new Date()), lastBy: 'Donnacha', u: 1 } }, cards: {}, play: {}, points: {} } });
(async () => {
  await new Promise(r => server.listen(0, r)); const port = server.address().port;
  const { chromium } = require('playwright'); const browser = await chromium.launch();
  const bad = []; let checked = 0;
  for (const w of [360, 390, 412, 454]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await page.route(/graph\.microsoft\.com|login\.microsoftonline|ntfy\.sh|fonts\.g/, r => r.abort());
    await page.addInitScript(f => { localStorage.setItem('donri.cards.data', JSON.stringify(f)); localStorage.setItem('donri.cfg', JSON.stringify({ c: 't', d: 'd', i: 'i' })); localStorage.setItem('donri.tok', JSON.stringify({ at: 'a', rt: 'r', exp: Date.now() + 1e10 })); }, fam());
    await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(700);
    const ph = await page.$('[data-act="playhere"]'); if (ph) await ph.click();
    await page.evaluate(() => { kid = 'Donnacha'; R = 'home'; render(); testCards(); speak = () => {}; $('#ovl').innerHTML = ''; });
    await page.evaluate(() => document.fonts.ready);
    if (process.env.NOFIT) await page.evaluate(() => { fitCards = () => {}; }); /* to see the check catch a card that doesn't fit */
    for (const scale of [1, 1.15, 1.3]) {
      const r = await page.evaluate(scale => {
        const items = Object.keys(C).map(id => ({ k: 'puca', id })).concat(Object.keys(H).map(id => ({ k: 'help', id })));
        holdUp(items, 0, 'Check'); const out = [];
        document.querySelectorAll('#car .slide').forEach((sl, i) => {
          const it = items[i];
          sl.querySelectorAll('.tc > .in, .sb > .in, .hc > .in, .lc > .in').forEach(inn => {
            const els = [...inn.querySelectorAll('*')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
            const sizes = els.map(e => parseFloat(getComputedStyle(e).fontSize)); els.forEach((e, j) => e.style.fontSize = (sizes[j] * scale) + 'px');
            fitCards(inn.parentNode.parentNode, true);
            const side = inn.parentNode.classList.contains('sb') ? 'back' : 'front', z = (inn.querySelector(FIT_TEXT) || {}).style;
            if (!cardFits(inn)) { const r = inn.getBoundingClientRect(); const off = [...inn.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.height && (q.bottom > r.bottom + 1 || q.right > r.right + 1); }).map(e => (e.className || e.tagName) + ': ' + e.textContent.trim().slice(0, 30)).slice(0, 3);
              out.push({ card: it.id, side, off }); }
            out.push({ ok: 1, zoom: z && z.zoom ? +z.zoom : 1, card: it.id, side });
          });
        });
        $('#ovl').innerHTML = ''; return out;
      }, scale);
      checked += r.filter(x => x.ok).length;
      r.filter(x => !x.ok).forEach(x => bad.push(Object.assign({ w, scale }, x)));
      if (w === 454) { const z = r.filter(x => x.ok && x.zoom < 1); console.log(`text ${Math.round(scale * 100)}%: ${z.length} card sides shrank their text (smallest ${z.length ? Math.min(...z.map(x => x.zoom)) : 1})`); }
    }
    // the small cards on the My cards page, as drawn
    const grid = await page.evaluate(async () => { R = 'cards'; render(); await new Promise(r => setTimeout(r, 400)); fitCards();
      return [...document.querySelectorAll('.tc > .in, .sb > .in, .hc > .in, .lc > .in')].filter(inn => inn.getBoundingClientRect().height && !cardFits(inn)).map(inn => inn.querySelector('.nm, .hd b') && inn.querySelector('.nm, .hd b').textContent); });
    grid.forEach(n => bad.push({ w, where: 'My cards grid', card: n }));
    // the front card in a real match (brief H)
    if (w !== 454) for (const scale of [1, 1.15, 1.3]) {
      const r = await page.evaluate(scale => {
        const out = [], ids = Object.keys(C), fill = ['dabbit', 'sparkit', 'mossnub', 'cheepit'];
        const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        for (const id of ids) {
          const t = fill.filter(x => x !== id);
          M = P.newMatch({ mode: 'normal', kidTeam: [id, t[0], t[1]], ruaTeam: [id, t[1], t[2]], kidHelp: { oatcake: 2, honey: 1, wisp: 1 }, ruaHelp: { oatcake: 2 } });
          M.sides[0].manual = true; M.kind = 'normal'; matchCfg = { mode: 'normal', kt: [id], rt: [id], stage: 'donegal', mine: [null, null] }; R = 'match'; VIEW = 0; busy = false; evIdx = M.events.length;
          renderMatch();
          document.querySelectorAll('.arena > .pcw').forEach(pcw => { const els = [...pcw.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
            const sz = els.map(e => parseFloat(getComputedStyle(e).fontSize)); els.forEach((e, j) => e.style.fontSize = (sz[j] * scale) + 'px'); });
          fitLive();
          document.querySelectorAll('.arena > .pcw').forEach(pcw => {
            const side = pcw.classList.contains('mine') ? 'you' : 'Rua', ar = pcw.closest('.arena').getBoundingClientRect(), r = pcw.getBoundingClientRect(), why = [];
            if (r.top < ar.top - 1 || r.bottom > ar.bottom + 1) why.push(`card ${Math.round(r.height)}px tall in a ${Math.round(ar.height)}px space`);
            for (const sel of ['.now', '.hfan', '.shead2']) document.querySelectorAll('#app ' + sel).forEach(o => { if (over(r, o.getBoundingClientRect())) why.push('covers ' + sel); });
            const inn = pcw.querySelector('.tc.live > .in').getBoundingClientRect();
            pcw.querySelectorAll('.nm, .pf b, .mv b, .mv .p').forEach(e => { const q = e.getBoundingClientRect(); if (getComputedStyle(e).display === 'none' || !q.height) why.push('hidden: ' + e.className + ' ' + e.textContent.trim().slice(0, 16));
              else if (q.right > inn.right + 1 || q.left < inn.left - 1 || q.bottom > inn.bottom + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth) why.push('cut: ' + (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 16)); });
            out.push(why.length ? { card: id, side, why } : { ok: 1, step: +pcw.querySelector('.tc.live').dataset.fitstep || 0 });
          });
        }
        M = null; R = 'home'; render(); return out;
      }, scale);
      checked += r.filter(x => x.ok).length;
      r.filter(x => !x.ok).forEach(x => bad.push(Object.assign({ w, scale, where: 'front card in a match' }, x)));
      if (w === 360) { const sh = r.filter(x => x.ok && x.step); console.log(`match front card, text ${Math.round(scale * 100)}% at 360px: ${sh.length} of ${r.length} had to shorten (most: step ${sh.length ? Math.max(...sh.map(x => x.step)) : 0})`); }
    }
    if (errors.length) bad.push({ w, errors });
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(`checked ${checked} card sides`);
  if (bad.length) { console.log('TEXT RUNS OFF THESE CARDS:'); bad.forEach(b => console.log(JSON.stringify(b))); process.exit(1); }
  console.log('all card text fits');
})().catch(e => { console.error(e); process.exit(1); });
