// Card text check (run before every push, and for every new card): every Púca card front and back,
// and every help and Legend card, must keep all its text inside the card. Each card is held up big
// (the "My Púcas" view) with the phone's text at 100%, 115% and 130% (Android's font size setting),
// and the small cards on the My cards page are checked too.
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
  for (const w of [360, 412, 454]) {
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
    if (errors.length) bad.push({ w, errors });
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(`checked ${checked} card sides`);
  if (bad.length) { console.log('TEXT RUNS OFF THESE CARDS:'); bad.forEach(b => console.log(JSON.stringify(b))); process.exit(1); }
  console.log('all card text fits');
})().catch(e => { console.error(e); process.exit(1); });
