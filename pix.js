/* Púcas pixel icons (prototype). Every emoji in the game is swapped for one of these 16x16
   pixel drawings, and the eight type icons are redrawn as 12x12 pixel art.
   One function does it (swapEmoji), so the real app needs only this file and a few CSS lines. */
(function () {
  "use strict";
  const PAL = {
    k: "#1f1428", w: "#ffffff", y: "#f6c945", Y: "#b7801c", l: "#fff1b0", r: "#e6474f", R: "#8f1d33",
    g: "#4fc16b", G: "#1f7a3e", m: "#a6ec8a", b: "#4a8fe0", B: "#1d4a8f", c: "#a8ecff", p: "#b58cf0", P: "#5c3a8f",
    s: "#ffc48a", S: "#d98a52", o: "#ff9a3c", O: "#b85a12", n: "#a5693a", N: "#5a3418", e: "#c9c4d8", E: "#6c6680", t: "#5fd0c0", q: "#ffa3a3"
  };
  const I = {
    strong: ["................", ".......kk.......", "......kmmk......", ".....kmmmgk.....", "....kmmmgggk....", "...kmmmggggGk...",
      "..kmmggggggGGk..", ".kkkkkggggGkkkk.", ".....kmgggGk....", ".....kmgggGk....", ".....kmgggGk....", ".....kmgggGk....",
      ".....kmgggGk....", ".....kGGGGGk....", ".....kkkkkkk....", "................"],
    sleep: ["................", ".kkkkkkkk.......", ".kppppppk.......", ".kkkkkppk.......", "....kppk........", "...kppk.........",
      "..kppkkkk.......", ".kppppppk.kkkkkk", ".kkkkkkkk.kppppk", "..........kkkpk.", "..........kkpk..", ".........kpkkk..",
      ".........kppppk.", ".........kkkkkk.", "................", "................"],
    gem: ["................", "................", "...kkkkkkkkkk...", "..kwwccbccbbBk..", ".kwccbbcbbccbBk.", ".kkkkkkkkkkkkkk.",
      ".kccbbbcbbbccBk.", "..kcbbbcbbbcBk..", "...kcbbcbbcBk...", "....kcbcbcBk....", ".....kcbcBk.....", "......kcBk......",
      ".......kk.......", "................", "................", "................"],
    shield: ["................", ".kkkkkkkkkkkkkk.", ".keeeeeeeeeeeEk.", ".kebbbbbbbbbbEk.", ".kebbbwbbbbbbEk.", ".kebbwwbbbbbbEk.",
      ".kebbbbbbbbbbEk.", ".kebbbbbbbbbBEk.", "..kebbbbbbbBEk..", "..kebbbbbbbBEk..", "...kebbbbbBEk...", "....kebbbBEk....",
      ".....kebBEk.....", "......keEk......", ".......kk.......", "................"],
    mist: ["................", "................", "..kkkkkkkkk.....", ".kweeeeeeeek....", "..kkkkkkkkk.....", "................",
      ".....kkkkkkkkkk.", "....kweeeeeeeeek", ".....kkkkkkkkkk.", "................", ".kkkkkkkkkkk....", "kweeeeeeeeeek...",
      ".kkkkkkkkkkk....", "................", "................", "................"],
    sparkle: ["................", "......k.........", ".....kyk........", ".....kyk........", "....kyyyk.......", ".kkkyywyykkk....",
      "kyyyywwwyyyyk...", ".kkkyywyykkk..k.", "....kyyyk....kyk", ".....kyk....kywk", ".....kyk...kywwy", "......k.....kywk",
      ".............kyk", "..............k.", "................", "................"],
    star: ["................", ".......kk.......", "......kyyk......", "......kyyk......", ".....kyyyyk.....", "kkkkkkywyykkkkkk",
      "kyyyyyywyyyyyyYk", ".kyyyyyyyyyyyYk.", "..kyyyyyyyyyYk..", "...kyyyyyyyYk...", "...kyyyyyyyYk...", "..kyyyyYkyyyYk..",
      "..kyyYkk.kkyYk..", ".kyYkk.....kkYk.", ".kkk.........kk.", "................"],
    hourglass: ["................", "..kkkkkkkkkkkk..", "..kNnnnnnnnnNk..", "...kcyyyyyyck...", "...kcyyyyyyck...", "....kcyyyyck....",
      ".....kcyyck.....", "......kyyk......", "......kcck......", ".....kcyyck.....", "....kcccyyck....", "...kccyyyyyck...",
      "...kcyyyyyyck...", "..kNnnnnnnnnNk..", "..kkkkkkkkkkkk..", "................"],
    timer: ["......kkkk......", ".......kk.......", ".....kkkkkk.....", "...kkwwwwwwkk...", "..kwwwwkwwwwwk..", ".kwwwwwkwwwwwek.",
      ".kwwwwwkwwwwwek.", "kwwwwwwkwwwwwwek", "kwwwwwwkkkkwwwek", "kwwwwwwwwwwwwwek", ".kwwwwwwwwwwwek.", ".keewwwwwwwweek.",
      "..keeewwwweeek..", "...kkeeeeeekk...", ".....kkkkkk.....", "................"],
    card: ["................", "...kkkkkkkkkk...", "...kwwwwwwwwk...", "...kwkkkkkkwk...", "...kwkpppPkwk...", "...kwkpwpPkwk...",
      "...kwkppyPkwk...", "...kwkpyyyPkw...", "...kwkppyPkwk...", "...kwkpppPkwk...", "...kwkPPPPkwk...", "...kwkkkkkkwk...",
      "...kwwwwwwwwk...", "...kkkkkkkkkk...", "................", "................"],
    check: ["................", "................", "............kkk.", "...........kmGk.", "..........kmGk..", ".........kmGk...",
      "..kkk...kmGk....", ".kmmGk.kmGk.....", "..kmmGkmGk......", "...kmmmGk.......", "....kmGk........", ".....kk.........",
      "................", "................", "................", "................"],
    hand: ["................", "......kk........", "....kkssk.kk....", "...kssksk.ksk...", "...ksksskksk....", "...ksksksksk.kk.",
      "...ksssssssk.ksk", "..kksssssssskssk", ".kssksssssssssk.", ".ksssksssssssk..", "..kssssssssssk..", "...kssssssssSk..",
      "....kSsssssSk...", ".....kkkkkkk....", "................", "................"],
    sprout: ["................", "................", "..kkk.....kkk...", ".kgmgk...kgmgk..", ".kggmgk.kgmggk..", "..kggGkkkGggk...",
      "...kkkGkGkkk....", ".......kGk......", ".......kGk......", ".......kGk......", "....kkkkkkkkk...", "...knnnnnnnnnk..",
      "...kNnnnnnnnNk..", "....kNNNNNNNk...", ".....kkkkkkk....", "................"],
    egg: ["................", "......kkkk......", ".....kwwwek.....", "....kwwwwwek....", "...kwwwwwwwek...", "...kwwgwwwwek...",
      "..kwwgggwwwwek..", "..kwwwgwwwgwek..", "..kwwwwwwgggek..", "..kwwwwwwwgeek..", "..kewwwwwwweek..", "...keewwwweek...",
      "....keeeeeek....", ".....kkkkkk.....", "................", "................"],
    tree: ["......kkkk......", "....kkgmmgkk....", "...kgggmmgggk...", "..kgggggggmggk..", ".kggmgggggggggk.", ".kgggggGggmgggk.",
      ".kggggGgggggggk.", "..kgggggggggGk..", "...kGgggGggGk...", "....kkkNnkkk....", "......kNnk......", "......kNnk......",
      "......kNnk......", ".....kNnnnk.....", "....kkkkkkkk....", "................"],
    clover: ["................", "....kkk..kkk....", "...kgmgk.kgmgk..", "...kggggkggggk..", "....kgggggggk...", "..kk.kgggggk.kk.",
      ".kgmgkkgggkkgmgk", ".kgggggg.gggggk.", "..kkgggkkkgggkk.", "....kkk.kG.kk...", ".........kGk....", "..........kGk...",
      "...........kk...", "................", "................", "................"],
    trophy: ["................", "..kkkkkkkkkkkk..", ".kkyllyyyyyyYkk.", "kykylyyyyyyyYkyk", "kyk.kyyyyyyYk.yk", ".kyykyyyyyyYkyk.",
      "..kkkyyyyyyYkk..", "....kyyyyyYk....", ".....kyyyYk.....", "......kyYk......", "......kyYk......", ".....kkkkkk.....",
      "....kNnnnnnNk...", "....kNNNNNNNk...", "....kkkkkkkkk...", "................"],
    burst: ["................", ".k.....k.....k..", ".kk...kok...kk..", "..kokkooookkok..", "..kooooyyoooook.", "...koyyyyyyyok..",
      ".kkooyyllyyyok..", "kooyyylllyyyook.", ".kkooyyllyyyokk.", "..kooyyyyyyook..", "..koooyyyooook..", ".kokkoooookkok..",
      ".kk...kok...kk..", ".k.....k.....k..", "................", "................"],
    hound: ["................", "..kk......kk....", ".kNNk....kNNk...", ".kNnnkkkknnNk...", "..knnnnnnnnk....", "..knwknnkwnk....",
      "..knkknnkkknk...", "..knnnnnnnnnk...", "...knnkkknnk....", "...knnnkknnk..k.", "..knnnnnnnnnk.kk", ".knnnnnnnnnnnkk.",
      ".knnknnnnnknnk..", ".knnk.kkk.knnk..", ".kkk.......kkk..", "................"],
    book: ["................", "................", ".kkkkkk..kkkkkk.", "kwwwwwwkkwwwwwwk", "kwkkkkwkkwkkkkwk", "kwwwwwwkkwwwwwwk",
      "kwkkkkwkkwkkkkwk", "kwwwwwwkkwwwwwwk", "kwkkkwwkkwkkkkwk", "kwwwwwwkkwwwwwwk", "kRRRRRRkkRRRRRRk", ".kkkkkkkkkkkkkk.",
      "................", "................", "................", "................"],
    bear: ["................", "..kkk......kkk..", ".knNnk....knNnk.", ".knnnkkkkkknnnk.", "..knnnnnnnnnnk..", ".knnnnnnnnnnnnk.",
      ".knnkknnnnkknnk.", ".knnwknnnnwknnk.", ".knnnnnsssnnnnk.", ".knnnnskkksnnnk.", "..knnnnsssnnnk..", "...kknnnnnnkk...",
      ".....kkkkkk.....", "................", "................", "................"],
    lock: ["................", ".....kkkkkk.....", "....keeeeeek....", "...keEkkkkEek...", "...kek....kek...", "...kek....kek...",
      "..kkkkkkkkkkkk..", "..kyyyyyyyyyYk..", "..kyyyykkyyyYk..", "..kyyyykkyyyYk..", "..kyyyyykyyyYk..", "..kyyyyyyyyyYk..",
      "..kYYYYYYYYYYk..", "..kkkkkkkkkkkk..", "................", "................"],
    peace: ["................", "...kk....kk.....", "..kssk..kssk....", "..kssk..kssk....", "..kssk.kssk.....", "...kssksssk.....",
      "...ksssssskk....", "..kkssssssssk...", ".kssksssssssk...", ".ksssssssssk....", "..ksssssssSk....", "...kssssssSk....",
      "....kSSSSSk.....", ".....kkkkk......", "................", "................"],
    scroll: ["................", "..kkkkkkkkkkk...", ".klllllllllllk..", ".kklkkkkkkkkllk.", "..klllllllllllk.", "..kllkkkkkkkllk.",
      "..klllllllllllk.", "..kllkkkkkkkllk.", "..klllllllllllk.", "..kllkkkkkllllk.", "..klllllllllllkk", ".kllllllllllllk.",
      "..kkkkkkkkkkkk..", "................", "................", "................"],
    shuffle: ["................", "................", "...........k....", "kkkk.......kk...", "kwwwk...kkkkwk..", "kkkkwk.kwwwwwwk.",
      "....kwkwkkkkwk..", ".....kwk....kk..", "....kwkwk..k....", "kkkkwk.kwkkk.k..", "kwwwk...kwwwwwk.", "kkkk.....kkkkwk.",
      "............kk..", "............k...", "................", "................"],
    swap: ["................", "....kkkkkkk.....", "...kgggggggkk...", "..kgkkkkkkkggk..", "..kgk.....kkgk..", ".kkgkk...kgggggk",
      "kgggggk...kgggk.", ".kgggk.....kgk..", "..kgk.....kgggk.", ".kgggk...kgggggk", "kgggggk...kkgkk.", "..kgkk.....kgk..",
      "..kggkkkkkkkgk..", "...kkgggggggk...", ".....kkkkkkk....", "................"],
    phone: ["................", "....kkkkkkkk....", "...kEEEEEEEEk...", "...kEbbbbbbEk...", "...kEbccbbbEk...", "...kEbcbbbbEk...",
      "...kEbbbbbbEk...", "...kEbbbbbbEk...", "...kEbbbbbbEk...", "...kEbbbbbbEk...", "...kEbbbbbbEk...", "...kEEEEEEEEk...",
      "...kEEEkkEEEk...", "...kEEEEEEEEk...", "....kkkkkkkk....", "................"],
    gear: ["................", "......kkkk......", "..kk..keek..kk..", ".keek.keek.keek.", "..keekeeeekeek..", "...keeeeeeeek...",
      "kkkeeeEkkEeeekkk", "keeeeekk.keeeeek", "keeeeek...keeeek", "kkkeeek..keeekkk", "...keeekkeeek...", "..keekeeeekeek..",
      ".keek.keek.keek.", "..kk..keek..kk..", "......kkkk......", "................"],
    play: ["................", "...kk...........", "...kyk..........", "...kyyk.........", "...kyyyk........", "...kyyyyk.......",
      "...kyyyyyk......", "...kyyyyyyk.....", "...kyyyyyYk.....", "...kyyyyYk......", "...kyyyYk.......", "...kyyYk........",
      "...kyYk.........", "...kYk..........", "...kk...........", "................"],
    note: ["................", "........kkkkk...", "........kyyyyk..", "........kykkyk..", "........kyk.k...", "........kyk.....",
      "........kyk.....", "........kyk.....", "........kyk.....", "....kkkkkyk.....", "...kyyyyyyk.....", "...kyyyyyyk.....",
      "...kyyyyyk......", "....kkkkk.......", "................", "................"],
    up: ["................", ".......kk.......", "......kmmk......", ".....kmmmmk.....", "....kmmmmmmk....", "...kmmmmmmmmk...",
      "..kkkkgmmgkkkk..", ".....kgmmgk.....", ".....kgmmgk.....", ".....kgmmgk.....", ".....kgmmgk.....", ".....kgGGgk.....",
      ".....kkkkkk.....", "................", "................", "................"],
    plus: ["................", "................", "......kkkk......", "......kmmk......", "......kmmk......", "......kmmk......",
      "..kkkkkmmkkkkk..", "..kmmmmmmmmmmk..", "..kmmmmmmmmmGk..", "..kkkkkmGkkkkk..", "......kmGk......", "......kmGk......",
      "......kmGk......", "......kkkk......", "................", "................"],
    cross: ["................", "................", "..kkk......kkk..", "..kwwk....kwwk..", "...kwwk..kwwk...", "....kwwkkwwk....",
      ".....kwwwwk.....", "......kwwk......", ".....kwwwwk.....", "....kwwkkwwk....", "...kwwk..kwwk...", "..kwwk....kwwk..",
      "..kkk......kkk..", "................", "................", "................"],
    clap: ["................", "..k.......k.....", "...k.kk..k......", ".....kssk.......", "..kkksssk.kk....", ".ksssssskksk....",
      ".kssssssssk.....", "..kssssssssk....", "..ksssssssssk...", "...ksssssssssk..", "...kssssssSSk...", "....kSsssSSk....",
      ".....kkkkkk.....", "................", "................", "................"],
    even: ["................", "................", ".......kk.......", "......kyyk......", "...kkkkyykkkk...", "..kyyyyyyyyyYk..",
      "...kkkkyykkkk...", "..k...kyyk...k..", ".kyk..kyyk..kyk.", "kyyyk.kyyk.kyyyk", "kYYYk.kyyk.kYYYk", ".kkk..kyyk..kkk.",
      "......kyyk......", "....kkYYYYkk....", "....kkkkkkkk....", "................"]
  };

  /* the game's own button icons, redrawn in the same outlined pixel style */
  I.back = ["................", "................", "......kk........", ".....kyk........", "....kyyk........", "...kyyykkkkkkkk.",
    "..kyyyyyyyyyyyk.", ".kyyywyyyyyyyyk.", "..kyyyyyyyyyyyk.", "...kyyYkkkkkkkk.", "....kyYk........", ".....kYk........",
    "......kk........", "................", "................", "................"];
  I.next = I.back.map(r => r.split("").reverse().join(""));
  I.help = ["................", "....kkkkkkk.....", "...kyyyyyyyk....", "..kyyykkkyyyk...", "..kyyk...kyyk...", "..kkkk...kyyk...",
    "........kyyk....", ".......kyyk.....", "......kyyk......", "......kyyk......", "......kkkk......", "................",
    "......kkkk......", "......kyyk......", "......kkkk......", "................"];
  I.say = ["................", "................", "......kk...l....", ".....kwk....l...", "....kwwk..l..l..", "kkkkwwwk...l.l..",
    "kwwwwwwk.l..l.l.", "kwwwwwwk.l..l.l.", "kwwwwwwk.l..l.l.", "kkkkwwwk...l.l..", "....kwwk..l..l..", ".....kwk....l...",
    "......kk...l....", "................", "................", "................"];
  I.player = ["................", "..kkkk....kkkk..", ".kllllk..kttttk.", ".kllllk..kttttk.", "..kkkk....kkkk..", ".kllllk..kttttk.",
    "kllllllkkttttttk", "kllllllkkttttttk", "kkkkkkkkkkkkkkkk", "................", "..kyk......kyk..", ".kyyykkkkkkyyyk.",
    "kyyyyyyyyyyyyyyk", ".kyyykkkkkkyyyk.", "..kyk......kyk..", "................"];
  I.pouch = ["................", "................", "......kkkk......", ".....knnnnk.....", "......kyyk......", "....kknnnnkk....",
    "...knnnnnnnnk...", "..knnnkkkknnnk..", "..knnkgmmgknnk..", ".knnnkggggknnnk.", ".knnnnkggknnnnk.", ".knnnnnkknnnnnk.",
    ".kNnnnnnnnnnnNk.", "..kNNnnnnnnNNk..", "...kkkkkkkkkk...", "................"];
  (() => { const F = c => [".kkkkk.", `k${c}${c}${c}${c}${c}k`, `k${c}k${c}k${c}k`, `k${c}${c}${c}${c}${c}k`, `k${c}kkk${c}k`, ".kkkkk.", `k${c}${c}${c}${c}${c}k`, "kkkkkkk"];
    const L = F("t"), Rr = F("o"); I.friend = ["................", "................", "................", "................"].concat(L.map((r, i) => r + ".." + Rr[i])).concat(["................", "................", "................", "................"]); })();
  I.careful = I.strong.slice().reverse().map(r => r.replace(/m/g, "q").replace(/g/g, "r").replace(/G/g, "R"));
  /* emoji and glyphs -> icon name */
  const MAP = { "💪": "strong", "😟": "careful", "💤": "sleep", "💎": "gem", "🛡": "shield", "🌫": "mist", "✨": "sparkle", "⭐": "star", "★": "star",
    "⏳": "hourglass", "⏱": "timer", "🃏": "card", "✅": "check", "✓": "check", "✋": "hand", "🌱": "sprout", "🥚": "egg", "🌳": "tree", "🍀": "clover",
    "🏆": "trophy", "💥": "burst", "🐕": "hound", "📖": "book", "🐻": "bear", "🔒": "lock", "✌": "peace", "📜": "scroll", "🔀": "shuffle", "🔄": "swap",
    "📲": "phone", "⚙": "gear", "▶": "play", "♪": "note", "↑": "sprout", "＋": "plus", "✕": "cross", "👏": "clap", "🤝": "even", "✦": "sparkle" };
  const SAY = { strong: "strong", careful: "careful", sprout: "grow", sleep: "asleep", gem: "gem", shield: "shield", mist: "mist", star: "star", hourglass: "waiting", timer: "time",
    check: "done", hand: "no target", trophy: "trophy", even: "even" };
  function svg(rows, pal) {
    const h = rows.length, w = rows[0].length; let r = "";
    rows.forEach((row, y) => { let x = 0; while (x < w) { const ch = row[x]; if (ch === "." || !pal[ch]) { x++; continue; } let e = x; while (e < w && row[e] === ch) e++; r += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${pal[ch]}"/>`; x = e; } });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${r}</svg>`;
  }
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  let css = ".pi{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.24em;background:center/contain no-repeat;image-rendering:pixelated;flex:none;font-style:normal}\n";
  Object.keys(I).forEach(n => { css += `.pi-${n}{background-image:${uri(svg(I[n], PAL))}}\n`; });
  const psv = n => svg(I[n], PAL).replace("<svg ", '<svg aria-hidden="true" ');
  if (typeof PX !== "undefined") Object.assign(PX, { back: psv("back"), next: psv("next"), help: psv("help"), close: psv("cross"), lock: psv("lock"), swap: psv("player"), save: psv("pouch"), friend: psv("friend") });
  window.PIXI = { svg: n => svg(I[n], PAL), uri: n => uri(svg(I[n], PAL)), names: Object.keys(I) };

  /* the eight type icons, 12x12, dark ink with one light highlight */
  const TI = {
    wave: ["............", "............", "..kk....kk..", ".kwkk..kwkk.", "kk..kkkk..kk", "............", "..kk....kk..", ".kwkk..kwkk.", "kk..kkkk..kk", "............", "............", "............"],
    hearth: [".....k......", ".....kk.....", "....kkk.....", "....kkkk....", "...kkkkk.k..", "..kkkkkkkk..", "..kkkwkkkk..", ".kkkwwkkkkk.", ".kkkwwwkkkk.", ".kkwwwwwkkk.", "..kkwwwkkk..", "...kkkkkk..."],
    moss: ["..........kk", ".......kkkkk", ".....kkkkkkk", "....kkkkkwkk", "...kkkkkwkkk", "..kkkkkwkkkk", "..kkkkwkkkk.", ".kkkkwkkkk..", ".kkkwkkkk...", ".kkwkkkk....", ".kwkk.......", "kw.........."],
    storm: ["....kkk.....", "..kkkkkkk...", ".kkwwkkkkkk.", "kkkkkkkkkkkk", "kkkkkkkkkkkk", ".kkkkkkkkkk.", ".....kk.....", "....kk......", "...kkkkk....", ".....kk.....", "....kk......", "...k........"],
    stone: ["............", "............", "....kkkk....", "...kwwkkk...", "..kwkkkkkk..", ".kkkkkkkkkk.", ".kkkkkkwkkk.", "kkkkkkwkkkkk", "kkkkkkkkkkkk", "kkkkkkkkkkkk", ".kkkkkkkkkk.", "............"],
    bog: [".....kk.....", ".....kk.....", "..k..kk..k..", ".kk..kk..kk.", ".kk..kk..kk.", ".kk...k..kk.", "..k...k..k..", "..k...k..k..", "..k...k..k..", ".kkkkkkkkkk.", "kkwwkkwwkkkk", ".kkkkkkkkkk."],
    glimmer: [".....k......", ".....k......", "....kkk.....", "...kkwkk....", ".kkkkwkkkk..", "kkwwwwwwwkk.", ".kkkkwkkkk..", "...kkwkk....", "....kkk.....", ".....k......", ".....k......", "............"],
    star: [".....kk.....", ".....kk.....", "....kkkk....", "kkkkkwkkkkkk", ".kkkkwkkkkk.", "..kkkkkkkk..", "...kkkkkk...", "...kkkkkk...", "..kkk..kkk..", "..kk....kk..", ".k......k...", "............"]
  };
  const INK = { wave: "#10251f", hearth: "#2a1208", moss: "#16240b", storm: "#1a2a3a", stone: "#2a2620", bog: "#2a1c0a", glimmer: "#2a1a3e", star: "#3a3214" };
  if (typeof TICON !== "undefined") Object.keys(TI).forEach(k => { TICON[k] = svg(TI[k], { k: INK[k], w: "#ffffffcc" }).replace("<svg ", '<svg aria-hidden="true" '); });
  window.TYPE_PX = k => TICON[k];

  const st = document.createElement("style"); st.id = "pixcss"; st.textContent = css; document.head.appendChild(st);

  /* swap emoji in any new text for pixel icons */
  const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length);
  const RX = new RegExp("(" + KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\uFE0F?", "g");
  const TEST = new RegExp(RX.source);
  function swapNode(t) {
    const s = t.nodeValue; if (!s || !TEST.test(s)) return;
    const p = t.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName)) return;
    const f = document.createDocumentFragment(); let last = 0; RX.lastIndex = 0; let m;
    while ((m = RX.exec(s))) {
      if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
      const n = MAP[m[1]], i = document.createElement("i"); i.className = "pi pi-" + n;
      if (SAY[n]) { i.setAttribute("role", "img"); i.setAttribute("aria-label", SAY[n]); } else i.setAttribute("aria-hidden", "true");
      f.appendChild(i); last = RX.lastIndex;
    }
    if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(f, t);
  }
  let walk = function (root) {
    if (root.nodeType === 3) return swapNode(root);
    if (root.nodeType !== 1) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n; while ((n = tw.nextNode())) list.push(n); list.forEach(swapNode);
    root.querySelectorAll && root.querySelectorAll("[aria-label]").forEach(el => { const a = el.getAttribute("aria-label"); if (TEST.test(a)) el.setAttribute("aria-label", a.replace(RX, "").replace(/\s+/g, " ").trim()); });
  }
  function swapIcons(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('[data-act="sndopen"] svg:not(.pxi)').forEach(v => { v.outerHTML = psv("note").replace("<svg ", '<svg class="pxi" '); });
    root.querySelectorAll('.say svg:not(.pxi),.say-ic svg:not(.pxi)').forEach(v => { v.outerHTML = psv("say").replace("<svg ", '<svg class="pxi" '); });
  }
  const walk0 = walk; walk = function (root) { walk0(root); if (root.nodeType === 1) swapIcons(root.parentNode || root); };
  window.swapEmoji = walk;
  new MutationObserver(ms => ms.forEach(m => { if (m.type === "characterData") swapNode(m.target); else m.addedNodes.forEach(walk); }))
    .observe(document.body, { childList: true, subtree: true, characterData: true });

  /* spoken text never reads emoji names aloud */
  if (window.speak) { const sp = window.speak; window.speak = t => sp(String(t).replace(RX, "").replace(/\s+/g, " ").trim()); }

  /* the real Púcas logo (drawn by Claude, 13 Nov) in place of the stand-in text */
  const LOGO = '<img class="logoimg" src="img/pucas-logo.png" alt="Púcas">';
  if (window.cback) { const cb0 = window.cback; window.cback = () => cb0().replace('<div class="logo">PÚCAS</div>', LOGO); }
  if (window.whoHTML) { const w0 = window.whoHTML; window.whoHTML = () => w0().replace("<h1>Púcas</h1>", `<h1 class="logoh">${LOGO}</h1>`); }
  /* gem cards show their type, so it is easy to match them to a Púca */
  const hcard0 = window.hcard;
  window.hcard = function (k) {
    const h = H[k]; let out = hcard0(k);
    if (!h || !h.gem) return out;
    const t = T[h.gem];
    out = out.replace('<div class="hc notch">', `<div class="hc notch gemc" style="--tcol:${t.col};--tdark:${t.dark}">`)
      .replace(/<div class="kind">GEM CARD<\/div>/, `<div class="kind gk"><span class="gtb" style="background:${t.col}">${TICON[h.gem]}</span><span>${t.name} gem</span></div>`)
      .replace(/(<div class="pic">)/, `$1<span class="gcorner" style="background:${t.col}" aria-hidden="true">${TICON[h.gem]}</span>`);
    return out;
  };
})();
