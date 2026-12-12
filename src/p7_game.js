// ---------------------------------------------------------------- game
var CUP_POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
var PREVIEWS = THEMES.map(function (th) { return resample(catmull(th.pts, 12), 12); });
function trophySprite(col) {
  return sprite([                               // an outlined, shaded cup: looped handles, stem, base with a plaque
    "..OOOOOOOOOOOO..",
    "..OWWLYYYYYYDO..",
    "OOOWLYYYYYYYDOOO",
    "O.OWLYYYYYYYDO.O",
    "O.OOLYYYYYYDOO.O",
    ".O.OLYYYYYYDO.O.",
    "..OOOLYYYYDOOO..",
    ".....OLYYDO.....",
    "......OYDO......",
    "......OYDO......",
    ".....OLYYDO.....",
    "....OWYYYYDO....",
    "...OOOOOOOOOO...",
    "...OKKKKKKKKO...",
    "...OKPPPPPPKO...",
    "...OOOOOOOOOO..."],
    { O: shade(col, 0.35), Y: col, W: mix(col, [255, 255, 255], 0.7), L: mix(col, [255, 255, 255], 0.35),
      D: shade(col, 0.7), K: [96, 62, 42], P: [232, 206, 130] });
}
// a little one for the cup tiles (gold / silver / bronze)
function miniTrophy(col) {
  return sprite(["..OOOOOOO..", "OOOWLYYDOOO", "O.OWLYYDO.O", ".O.OLYDO.O.", "..OOOYDOO..", "....OYO....", "....OYO....", "...OOOOO...", "...OKKKO...", "...OOOOO..."],
    { O: shade(col, 0.3), Y: col, W: mix(col, [255, 255, 255], 0.7), L: mix(col, [255, 255, 255], 0.35),
      D: shade(col, 0.7), K: [110, 72, 46] });
}
var STAR_ROWS = ["....O....", "...OYO...", "OOOOWYOOO", "OYWWYYYYO", ".OYWYYYO.", "..OYYYO..", ".OYYOYYO.", ".OYO.OYO.", ".O.....O."];   // 9px: room for 5 sharp points
var TROPHY_ICONS = CUPS.map(function (c) { return trophySprite(c.col); });
// cup emblems: each cup is the shape it's named after (our own pixel art),
// standing on a little trophy base
var CUP_SHAPES = {
  PIXEL: ["WWWW.YYYY.", "WYYD.YYYD.", "WYYD.YYYD.", "WDDD.YDDD.", "..........",
          "YYYY.WWWW.", "YYYD.WYYD.", "YYYD.WYYD.", "YDDD.WDDD."],
  STAR: ["....Y....", "...YWY...", "...YWY...", "YYYYWYYYY", ".YYWWYYD.", "..YYYYD..",
         "..YYDYY..", ".YYD.DYY.", ".YD...DY."],
  WILD: [".....YYYY", "...YYYYWY", "..YYYYWYD", ".YYYYWYD.", ".YYYWYYD.", ".YYWYYD..",
         ".YWYDD...", ".WDD.....", "K........"],
  SUNSET: ["..........", "....Y....", ".Y..Y..Y.", "..YYYYY..", ".YYYWYYY.", "YYYWWWYYY", "DDDDDDDDD",
           ".DDDDDDD.", "...DDD..."],
  CANDY: ["...YYY...", "..YWYYY..", ".YWYYYYY.", ".YYYWYYD.", ".YYYYYYD.", "..YYYYD..", "...YDD...",
          "....D....", "....D...."],
  BAMBOO: ["..Y...Y..", "..YW..YW.", "..YD..YD.", ".YYD.YYD.", "..YD..YD.", "..YW..YW.", "..YD..YD.",
           ".YYD.YYD.", "..YD..YD."],
  COMET: [".......YY", "......YWY", ".....YWWY", "....YYWYD", "..YYYYYD.", ".YYYYDD..", "YYYDD....",
          "YYD......", ".D......."],
  HOLIDAY: ["....YYY....", "..YYWYYYY..", ".YWYYYYYYY.", "YYYYYYYYYYY", "D....D....D", ".....D.....", ".....D.....", ".....D.....", "....DDD...."],
  GRID: ["...YYY...", ".YYWWWYY.", ".YW...DY.", "YW.YYY.DY", "YW.YWY.DY", "YW.YYY.DY", ".YW...DY.", ".YYDDDYY.", "...YYY..."],
  CODE: ["....Y....", "..Y.W.Y..", ".Y..Y..Y.", "Y...W...Y", ".Y..Y..Y.", "..Y.W.Y..", "....Y....", "...YYY...", "....D...."],
  TOUR: ["...YYY...", ".YYWYYY..", "YYWYYYYY.", "YWYYYYYYD", "YYYYYYYYD", ".YYYYYYD.", "..YYYYD..", "...YYD...", "....D...."],
  THUNDER: ["...YYYYY.", "..YYYYD..", "..YYYD...", ".YYYD....", ".WYYYYYY.", "...YYYD..",
            "..YYYD...", ".YYD.....", ".YD......"]
};
function cupSprite(cup) {
  var rows = CUP_SHAPES[cup.name.split(" ")[0]];
  if (!rows) { return trophySprite(cup.col); }
  var w = 0, i;
  for (i = 0; i < rows.length; i++) { w = Math.max(w, rows[i].length); }
  var pad = function (s, n) { var l = (n - s.length) >> 1; return new Array(l + 1).join(".") + s + new Array(n - s.length - l + 1).join("."); };
  rows = rows.map(function (r) { return pad(r, w); })
    .concat([pad("BB", w), pad("BBBB", w), pad("KKKKKK", w)]);
  return sprite(rows, { Y: cup.col, W: mix(cup.col, [255, 255, 255], 0.6), D: shade(cup.col, 0.6),
                        B: shade(cup.col, 0.8), K: [70, 50, 40] });
}
var CUP_COLS = 3, CUP_ROWS_SHOWN = 3, CUP_PAGE = 6;   // cup select: 2 rows of 3 to a page
var CUP_ICONS = CUPS.map(cupSprite);
var PLACE_TROPHY = [[255, 205, 40], [205, 210, 225], [205, 130, 60]].map(trophySprite);
var PLACE_MINI = [[255, 205, 40], [205, 210, 225], [205, 130, 60]].map(miniTrophy);
var RANK_STAR = sprite(STAR_ROWS, { O: [130, 74, 10], Y: [255, 210, 50], W: [255, 250, 200] });
var RANK_STAR_DIM = sprite(STAR_ROWS, { O: [34, 32, 56], Y: [66, 62, 96], W: [92, 88, 126] });
var RANK_NAMES = ["***", "**", "*", "A", "B", "C", "D"];
// cup rank from your points (40 = won all 4)
function cupRankOf(pts) {
  var cut = [40, 37, 34, 30, 25, 20];
  for (var r = 0; r < cut.length; r++) { if (pts >= cut[r]) { return r; } }
  return 6;
}
function drawRank(rank, cx, y) {               // stars, or a letter
  if (rank <= 2) {
    var n = 3 - rank;                             // 3 stars, the ones you got lit
    for (var s = 0; s < 3; s++) { blit(s < n ? RANK_STAR : RANK_STAR_DIM, cx - 10 + s * 10, y + 8, 1, false, 0); }
  } else { drawText(RANK_NAMES[rank], cx, y, [255, 240, 160], 1, "c"); }
}
// your best result in a cup at a cc: { p: place 0-7, r: rank 0-6 }
function cupBest(c, cc) {
  var S = statsLoad(), key = c + "_" + cc, b = S.cupRank && S.cupRank[key];
  if (b) { return b; }
  if (S.cups && S.cups[key] !== undefined) { return { p: S.cups[key], r: -1 }; }   // from before ranks
  return null;
}
var MODES = [
  { id: "gp", name: "GRAND PRIX", col: [255, 215, 40], info: "4-RACE CUPS FOR POINTS" },
  { id: "tt", name: "TIME TRIALS", col: [120, 220, 255], info: "SOLO + GHOST, 3 TURBOS" },
  { id: "vs", name: "VS RACE", col: [255, 120, 120], info: "ANY TRACK, ANY CC" },
  { id: "battle", name: "BATTLE", col: [200, 140, 255], info: "POP EVERYONE'S BALLOONS" },
  { id: "mission", name: "MISSIONS", col: [120, 255, 200], info: "CHALLENGES, THEN A BOSS" }];
// the title menu: four doors (everything else lives behind them)
var MAIN_MENU = [{ name: "SINGLE PLAYER", col: [255, 215, 40], info: "GRAND PRIX, TIME TRIALS, VS, BATTLE, MISSIONS" },
                 { name: "MULTIPLAYER", col: [255, 120, 120], info: "SPLIT-SCREEN, OR ONLINE WITH FRIENDS" },
                 { name: "MY GARAGE", col: [150, 240, 170], info: "NAME, SHOP, ACHIEVEMENTS, STATS" },
                 { name: "SETTINGS", col: [170, 200, 255], info: "SOUND, TILT STEERING, CRT FILTER" }];
var MULTI_MENU = [{ id: "gp", name: "GRAND PRIX", col: [255, 215, 40], info: "SPLIT-SCREEN CUPS" },
                  { id: "vs", name: "VS RACE", col: [255, 120, 120], info: "SPLIT-SCREEN, ANY TRACK" },
                  { id: "battle", name: "BATTLE", col: [200, 140, 255], info: "SPLIT-SCREEN BALLOON BATTLES" },
                  { id: "online", name: "ONLINE", col: [255, 170, 90], info: "RACE FRIENDS ON THEIR OWN PHONES" }];
var BACK_OF = { single: "title", multi: "title", players: "title", cc: "players", racers: "cc", karts: "racers", rules: "karts",
                cups: "karts", tracks: "cups", arenas: "karts", missions: "karts", stats: "title", settings: "title", binds: "settings" };

// ---- career stats, kept on this device
function statsLoad() {
  try { return JSON.parse(localStorage.getItem("pkgp_stats")) || {}; } catch (e) { return {}; }
}
(function () {                                   // one-off (testing): coin bank back to 0
  try {
    var S = JSON.parse(localStorage.getItem("pkgp_stats")) || {};
    if (!S.reset0) { S.bank = 0; S.reset0 = true; S.gift500 = true; localStorage.setItem("pkgp_stats", JSON.stringify(S)); }
  } catch (e) { }
})();
// a Grand Prix part-way through: saved between races, so you can carry on later
function cupSaveLoad() { try { return JSON.parse(localStorage.getItem("pkgp_cupsave") || "null"); } catch (e) { return null; } }
function cupSaveClear() { try { localStorage.removeItem("pkgp_cupsave"); } catch (e) { } }
// ---- save codes: your progress as text, to carry to another phone / browser
// (stats, unlocks, coins, settings, controls and time-trial times; not the ghost recordings)
function saveCodeMake() {
  var o = {};
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (!/^pkgp_(stats|settings|binds|tt_)/.test(key)) { continue; }
    var v = localStorage.getItem(key);
    if (/^pkgp_tt_/.test(key)) { try { var r = JSON.parse(v); delete r.path; v = JSON.stringify(r); } catch (e) { continue; } }
    o[key] = v;
  }
  var js = JSON.stringify(o), sum = 0;
  for (i = 0; i < js.length; i++) { sum = (sum * 31 + js.charCodeAt(i)) >>> 0; }
  return "PKGP1-" + sum.toString(36) + "-" + btoa(unescape(encodeURIComponent(js)));
}
function saveCodeRead(code) {
  var m = /^PKGP1-([0-9a-z]+)-([A-Za-z0-9+\/=]+)$/.exec(String(code || "").replace(/\s+/g, ""));
  if (!m) { return null; }
  try {
    var js = decodeURIComponent(escape(atob(m[2]))), sum = 0;
    for (var i = 0; i < js.length; i++) { sum = (sum * 31 + js.charCodeAt(i)) >>> 0; }
    if (sum.toString(36) !== m[1]) { return null; }
    return JSON.parse(js);
  } catch (e) { return null; }
}
function saveCodeCopy(g) {
  var code = saveCodeMake();
  var done = function (ok) { g.toast = { txt: ok ? "SAVE CODE COPIED - KEEP IT SOMEWHERE SAFE" : "COULDN'T COPY - TRY AGAIN", t: 3 }; };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(function () { done(true); }, function () { done(false); }); }
  else { try { window.prompt("Your save code - copy it:", code); done(true); } catch (e) { done(false); } }
}
function saveCodeLoad(g) {
  var use = function (code) {
    var o = saveCodeRead(code);
    if (!o) { g.toast = { txt: "THAT'S NOT A SAVE CODE", t: 3 }; return; }
    if (!window.confirm("Load this save? It replaces your progress on this device.")) { return; }
    for (var key in o) { if (/^pkgp_/.test(key)) { localStorage.setItem(key, o[key]); } }
    location.reload();
  };
  var ask = function () { try { use(window.prompt("Paste your save code:", "")); } catch (e) { } };
  if (navigator.clipboard && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(function (t) { if (saveCodeRead(t)) { use(t); } else { ask(); } }, ask);
  } else { ask(); }
}
function statsSave(s) { try { localStorage.setItem("pkgp_stats", JSON.stringify(s)); } catch (e) { } }
function statsAdd(s, key, n) { s[key] = (s[key] || 0) + n; }

// ---- saved Time Trial records (best time + ghost) per track
function ttKey(ti) { return "pkgp_tt_" + ti; }
function ttLoad(ti) {
  try { var v = localStorage.getItem(ttKey(ti)); return v ? JSON.parse(v) : null; }
  catch (e) { return null; }
}
function ttSave(ti, rec) {
  try { localStorage.setItem(ttKey(ti), JSON.stringify(rec)); } catch (e) { }
}

// ---- ghost codes: share a time trial run as text, race someone else's ghost
// Format: "PKG1" + z (deflated) or r (raw) + base64url of:
//   "PK" ver track racer kart | time ms u32 | lap ms u32 | n u16 | samples... | sum u16
// samples at 10 a second: the first is absolute (x*4 u16, y*4 u16, heading u8),
// then dx, dy (int8, quarter units) + heading; dx = -128 means absolute again.
function rivalKey(ti) { return "pkgp_rival_" + ti; }
function rivalLoad(ti) {
  try { var v = localStorage.getItem(rivalKey(ti)); return v ? JSON.parse(v) : null; } catch (e) { return null; }
}
function rivalSave(ti, rec) { try { localStorage.setItem(rivalKey(ti), JSON.stringify(rec)); } catch (e) { } }
function rivalClear(ti) { try { localStorage.removeItem(rivalKey(ti)); } catch (e) { } }
function b64url(bytes) {
  var s = "", i;
  for (i = 0; i < bytes.length; i += 8192) { s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); }
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function unb64url(str) {
  var s = atob(str.replace(/-/g, "+").replace(/_/g, "/")), out = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) { out[i] = s.charCodeAt(i); }
  return out;
}
function zipBytes(bytes, inflate) {          // deflate-raw where the browser has it
  var cs = inflate ? new DecompressionStream("deflate-raw") : new CompressionStream("deflate-raw");
  return new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer()
    .then(function (b) { return new Uint8Array(b); });
}
function ghostPack(ti, rec) {
  var path = rec.path, n = Math.ceil(path.length / 2), out = [], i;
  function u8(v) { out.push(v & 255); }
  function u16(v) { u8(v >> 8); u8(v); }
  function u32(v) { u16(Math.floor(v / 65536)); u16(v % 65536); }
  function hd(h) { return Math.round(((h % TAU) + TAU) % TAU / TAU * 256) & 255; }
  var ki = Math.max(0, KARTS.map(function (k) { return k.id; }).indexOf(rec.kart || RACERS[rec.ri][2]));
  u8(80); u8(75); u8(1); u8(ti); u8(rec.ri); u8(ki);
  u32(Math.round(rec.time * 1000)); u32(rec.lap === null || rec.lap === undefined ? 0xFFFFFFFF : Math.round(rec.lap * 1000));
  u16(n);
  var px = 0, py = 0;
  for (i = 0; i < n; i++) {
    var p = path[i * 2], qx = Math.round(p[0] * 4), qy = Math.round(p[1] * 4);
    var dx = qx - px, dy = qy - py;
    if (i === 0 || dx < -127 || dx > 127 || dy < -127 || dy > 127) {
      if (i > 0) { u8(128); }                 // -128: absolute position follows
      u16(qx); u16(qy);
    } else { u8(dx); u8(dy); }
    u8(hd(p[2])); px = qx; py = qy;
  }
  var sum = 0;
  for (i = 0; i < out.length; i++) { sum = (sum + out[i] * (i % 7 + 1)) % 65536; }
  u16(sum);
  return new Uint8Array(out);
}
function ghostUnpack(b) {
  var o = 0, i;
  function u8() { if (o >= b.length) { throw new Error("short"); } return b[o++]; }
  function s8() { var v = u8(); return v > 127 ? v - 256 : v; }
  function u16() { return (u8() << 8) | u8(); }
  function u32() { return u16() * 65536 + u16(); }
  var sum = 0;
  for (i = 0; i < b.length - 2; i++) { sum = (sum + b[i] * (i % 7 + 1)) % 65536; }
  if (((b[b.length - 2] << 8) | b[b.length - 1]) !== sum) { throw new Error("check"); }
  if (u8() !== 80 || u8() !== 75 || u8() !== 1) { throw new Error("head"); }
  var ti = u8(), ri = u8(), ki = u8(), time = u32() / 1000, lapR = u32();
  if (ti >= THEMES.length || ri >= RACERS.length || ki >= KARTS.length) { throw new Error("range"); }
  var n = u16(), pts = [], x = 0, y = 0;
  for (i = 0; i < n; i++) {
    if (i === 0) { x = u16(); y = u16(); }
    else {
      var dx = s8();
      if (dx === -128) { x = u16(); y = u16(); } else { x += dx; y += s8(); }
    }
    pts.push([x / 4, y / 4, u8() / 256 * TAU]);
  }
  var path = [];                                // back to 20 a second
  for (i = 0; i < pts.length; i++) {
    var a = pts[i], c = pts[i + 1];
    path.push([a[0], a[1], wrap(a[2])]);
    if (c) {
      var jump = Math.hypot(c[0] - a[0], c[1] - a[1]) > 40;
      path.push(jump ? [a[0], a[1], wrap(a[2])] :
                [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, wrap(a[2] + wrap(c[2] - a[2]) / 2)]);
    }
  }
  return { ti: ti, rec: { time: time, ri: ri, kart: KARTS[ki].id,
                          lap: lapR === 0xFFFFFFFF ? null : lapR / 1000, path: path } };
}
function ghostEncode(ti, rec) {
  var raw = ghostPack(ti, rec);
  if (typeof CompressionStream === "undefined") { return Promise.resolve("PKG1r" + b64url(raw)); }
  return zipBytes(raw, false).then(function (z) { return "PKG1z" + b64url(z); },
                                    function () { return "PKG1r" + b64url(raw); });
}
function ghostDecode(code) {
  code = String(code || "").replace(/\s+/g, "");
  var m = /PKG1([zr])([A-Za-z0-9_-]+)/.exec(code);
  if (!m) { return Promise.reject(new Error("That doesn't look like a ghost code.")); }
  var bytes;
  try { bytes = unb64url(m[2]); } catch (e) { return Promise.reject(new Error("The code is damaged.")); }
  var p = m[1] === "z" ?
    (typeof DecompressionStream === "undefined" ? Promise.reject(new Error("This browser can't open zipped codes.")) :
     zipBytes(bytes, true)) : Promise.resolve(bytes);
  return p.then(function (raw) {
    try { return ghostUnpack(raw); } catch (e) { throw new Error("The code is damaged or cut off."); }
  }, function (e) {
    throw new Error(/browser/.test(e && e.message) ? e.message : "The code is damaged or cut off.");
  });
}
function Game() {
  this.players = 1; this.sel = [0, 1, 2, 3]; this.mode = "gp"; this.cc = 1;
  this.cursor = 0; this.cupSel = 0; this.trackSel = 0; this.arenaSel = 0;
  this.t = 0; this.race = null; this.cup = null; this.track = null;
  this.r = null; this.trackIdx = 0; this.hot = []; this.ttNew = false;
  this.ttMem = {};                         // records if storage is blocked
  this.attract = 0; this.attAng = 0; this.loadPct = 0;
  this.kartSel = ["medium", "medium", "medium", "medium"];
  var last = Settings.get("last", null);     // last picks on this device
  if (last) {
    if (last.sel) { for (var ls = 0; ls < last.sel.length && ls < 4; ls++) { this.sel[ls] = last.sel[ls]; } }
    if (last.kart) { for (var lk = 0; lk < last.kart.length && lk < 4; lk++) { this.kartSel[lk] = last.kart[lk]; } }
    if (last.cc !== undefined) { this.cc = last.cc; }
  }
  this.boot = { t: 0, fly: -1, askT: -1 };     // the "presented by" card first
  this.loadTrack(0, "title");
}
// Boot card: black, just "PRESS TO START". On the press, the motorcycle
// fly-by plays and a red kart zooms across (loudest as it passes the middle),
// uncovering "PRESENTED BY NATEDREW" behind it.
var FLY_PEAK = 1.6;                                  // seconds into the fly-by sound where it's loudest
Game.prototype.bootStep = function (dt, inp) {
  var b = this.boot, m = inp.menu;
  b.t += dt;
  if (m.confirm || m.back || m.pause || m.left || m.right || m.up || m.down || this.tapped) {
    this.tapped = false;                    // (the tap / key itself switches the sound on)
    if (b.askT < 0) { b.askT = b.t; }
  }
  if (b.fly < 0 && b.askT >= 0 && Sfx.flyby()) { b.fly = b.t; }
  // pressed, but the sound never came on (blocked / no audio): carry on anyway
  if (b.fly < 0 && b.askT >= 0 && b.t - b.askT > 1.5) { Sfx.skipFlyby(); b.fly = b.t; }
  if (b.fly >= 0 && b.t - b.fly > 4.2 && this.state !== "loading") { this.boot = null; }
};
Game.prototype.drawBoot = function () {
  var b = this.boot, self = this, ox = OX;
  OX = 0; fillRect(0, 0, FBW, H, pk([0, 0, 0])); OX = ox;      // the whole screen, any shape
  if (b.fly < 0) {
    if (Math.floor(b.t * 2) % 2 === 0 || b.askT >= 0) {
      drawText(IS_TOUCH ? "TAP TO START" : "PRESS ANY BUTTON TO START", W / 2, 76, [220, 220, 240], 1, "c");
    }
    this.addHot(0, 0, W, H, function () { self.tapped = true; });
    return;
  }
  var tt = b.t - b.fly, kx = W / 2 + (tt - FLY_PEAK) * 210;      // the kart: right across, in the middle at the loud bit
  var fout = Math.max(0, Math.min(1, (4.2 - tt) / 0.6));
  var k = function (c) { return [c[0] * fout, c[1] * fout, c[2] * fout]; };
  drawText("PRESENTED BY", W / 2, 60, k([170, 170, 190]), 1, "c");
  drawText("NATEDREW", W / 2, 72, k([255, 255, 255]), 3, "c");
  if (kx < W + 30) {                                              // not uncovered yet: ahead of the kart stays black
    var cover = Math.max(0, Math.round(kx + 6));
    fillRect(cover, 50, W - cover + 40, 50, pk([0, 0, 0]));
    var near = Math.exp(-Math.pow((tt - FLY_PEAK) / 0.45, 2));  // bigger as it goes by
    var sc = 1.2 + 1.3 * near, fr = kartFrames(BOOT_KART_COL);
    for (var d = 1; d < 9; d++) {                                 // speed streaks behind
      var sx = kx - d * 9 * sc, sy = 84 + Math.sin(d * 1.7 + tt * 30) * 3;
      fillRect(Math.round(sx), Math.round(sy), Math.round(6 * sc), 1, pk([255, 255 - d * 20, 200 - d * 22]));
    }
    if (fr) { blit(fr[kartFrameIndex(Math.PI / 2, fr.n)], Math.round(kx), 90, sc, false, 0); }
  }
};
var BOOT_KART_COL = [226, 40, 44];
Game.prototype.loadTrack = function (idx, after) {
  this.trackIdx = idx; this.bgPending = -1; this.bgBuild = false; this.bgFade = 0;
  if (this.track && this.track.themeIdx === idx) {   // already built / building it (kart pictures still get made)
    this.r = null; this.loadPct = 0; this.state = "loading"; this.next = after;
    return;
  }
  this.track = new Track(idx);
  this.r = null; this.loadPct = 0;
  this.state = "loading"; this.next = after;
};
Game.prototype.afterLoad = function (after) {
  if (!this.r || this.r.track !== this.track) {
    this.r = new Renderer(this.track);
    this.attAng = this.track.ang[0]; this.attract = 0;
  }
  if (after === "netrace") { this.startNetClientRace(); }
  else if (after === "race") { this.startRace(); } else { this.state = after; }
  if (this.state === "race" && this.race && this.race.track === this.track) { this.warmJumps(); }
};
// Draw the jump views a few dozen times, hidden, behind the loading screen. Up in the air the
// camera rises and looks down into the void (lite mode), which normal driving never draws, so the
// browser used to get that code ready in the middle of the first jump: one big hitch per track.
var WARM_FRAMES = 60;
Game.prototype.warmJumps = function () {
  var rc = this.race, tr = this.track, N = tr.N, h = rc.humans[0];
  if (!h || !rc.views) { return; }
  var v = rc.views[h.player], spots = [], i;
  (tr.rampGeo || []).forEach(function (g) { spots.push(g.j); });
  (tr.flatPadGeo || []).forEach(function (g) { spots.push(g.j); });
  (tr.gaps || []).forEach(function (g) { spots.push(Math.floor((g[0] + g[1]) / 2 * N) % N); });
  for (i = 0; i < 4; i++) { spots.push(Math.floor((i + 0.5) / 4 * N)); }   // (plus a few spots anywhere: sky roads are void all round)
  var keep = { x: h.x, y: h.y, z: h.z, vz: h.vz, heading: h.heading, v: h.v },
      keepV = { camX: v.camX, camY: v.camY, camAng: v.camAng, fov: v.fov }, sound = rc.quiet;
  rc.quiet = true;
  try {
    for (var n = 0; n < WARM_FRAMES; n++) {
      var j = spots[n % spots.length], zz = [0, 6, 14, 24, 36][(n >> 1) % 5];
      h.x = tr.px[j]; h.y = tr.py[j]; h.heading = tr.ang[j]; h.z = zz; h.vz = 0; h.v = 150;
      v.camAng = tr.ang[j]; v.camX = h.x - Math.cos(v.camAng) * CAM_BACK; v.camY = h.y - Math.sin(v.camAng) * CAM_BACK;
      v.fov = (n & 1) ? 1.15 : 1;                     // boosting (wider view) and not
      this.render();
    }
  } catch (e) { }                                    // (only ever a warm-up: never let it stop the race)
  h.x = keep.x; h.y = keep.y; h.z = keep.z; h.vz = keep.vz; h.heading = keep.heading; h.v = keep.v;
  v.camX = keepV.camX; v.camY = keepV.camY; v.camAng = keepV.camAng; v.fov = keepV.fov;
  rc.quiet = sound; VOID_LITE = false; CAM_H = 18; CAM_LIFTED = false;
};
Game.prototype.ttRecord = function (ti) { return ttLoad(ti) || this.ttMem[ti] || null; };
Game.prototype.startRace = function () {
  if (Net.role === "host") { this.startNetHostRace(); return; }
  var ghost = this.mode === "tt" ? this.ttRecord(this.trackIdx) : null;
  var rival = this.mode === "tt" ? rivalLoad(this.trackIdx) : null;
  var rArgs = { humans: this.sel.slice(0, this.players),
                opts: { mode: this.mode, cc: this.cc, ghost: ghost, rival: rival,
                        karts: this.kartSel.slice(0, this.players),
                        grid: this.lastGrid && this.lastGrid.mode === this.mode ? this.lastGrid.ri : null,
                        rules: this.mode === "vs" || this.mode === "battle" ? this.houseRules() : null } };
  this.race = new Race(this.track, rArgs.humans, rArgs.opts);
  this.race.args = rArgs;
  this.race.humans[0].banner = profLoad().banner || "plain";   // your name banner (results, other screens' tags)
  this.race.humans[0].nameTxt = profName();
  if (this.players > 1) {                         // split-screen: names over each other's karts
    for (var hi = 0; hi < this.race.humans.length; hi++) { this.race.humans[hi].tag = hi === 0 ? profName() : "P" + (hi + 1); }
  }
  this.ttNew = false;
  this.state = "race";
};
// how many players the controls here can take: the touch buttons or the
// keyboard (2 on one keyboard), plus one per controller
Game.prototype.maxPlayers = function () { return Math.min(4, padCount() + (IS_TOUCH ? 1 : 2)); };
Game.prototype.canTwo = function () { return this.maxPlayers() > 1; };
Game.prototype.go = function (st) { this.state = st; this.cursor = 0; if (st === "title") { this.lastGrid = null; } };
Game.prototype.goBack = function () {
  if (this.netPick && (this.state === "racers" || this.state === "karts")) {
    if (this.state === "karts") { this.go("racers"); return; }
    this.netPick = false; this.go("lobby"); return;
  }
  if (Net.role === "host" && this.state === "cc") { this.go("lobby"); Net.hostLobby(this); return; }
  if (this.state === "lobby") { Net.leave(this); this.go("online"); this.cursor = 0; return; }   // back = leave the room
  if (this.state === "gift" || this.state === "invite") { this.go("lobby"); return; }
  if (this.state === "join") { this.go("online"); this.cursor = 1; return; }
  if (this.state === "online") { this.go("multi"); this.cursor = 3; Net.err = ""; return; }
  if (this.state === "rules") { if (this.rulesNet) { this.go("lobby"); Net.hostLobby(this); return; } }
  if (this.state === "chat") { this.go(this.chatFrom || "online"); this.cursor = this.chatFrom === "lobby" ? 0 : 2; return; }
  if (this.state === "pm") { this.go("chat"); this.chatTab = 1; return; }
  if (this.state === "hudedit") { if (typeof editing !== "undefined" && editing) { closeLayoutEditor(false); return; } this.go(this.hudBack || "settings"); return; }
  if (this.state === "type") { typeClose(); this.go(this.typeBack || "chat"); return; }
  if (this.state === "ghostpick") { this.go("pm"); return; }
  var b = BACK_OF[this.state];
  if ((b === "karts") && (this.mode === "vs" || this.mode === "battle") && this.state !== "rules") { b = "rules"; }
  if (b === "cc" && this.mode !== "gp" && this.mode !== "vs") { b = "players"; }
  if (b === "players" && !this.multi) { b = "single"; }        // single player: no players screen
  if (b === "title" && this.state === "players") { b = "multi"; }
  var from = this.state;
  if (b) { this.go(b); }
  if (b === "cups") { this.cursor = this.cupSel || 0; }       // back where you were
  if (b === "single") { this.cursor = Math.max(0, MODES.map(function (m) { return m.id; }).indexOf(this.mode)); }
  if (b === "multi") { this.cursor = Math.max(0, MULTI_MENU.map(function (m) { return m.id; }).indexOf(this.mode)); }
  if (b === "title") { this.cursor = from === "multi" ? 1 : 0; }
};

// ---- clickable / tappable areas, rebuilt every frame by the menus
Game.prototype.addHot = function (x, y, w, h, fn, hover, vis) { this.hot.push([x, y, w, h, fn, hover, vis]); };
// mouse moving over a menu option highlights it
Game.prototype.hoverAt = function (x, y) {
  x -= this.hotOX || 0; y -= this.hotOY || 0;
  for (var i = this.hot.length - 1; i >= 0; i--) {
    var h = this.hot[i];
    if (x >= h[0] && x < h[0] + h[2] && y >= h[1] && y < h[1] + h[3]) {
      if (h[5]) { h[5](); }
      return;
    }
  }
};
Game.prototype.click = function (x, y) {
  x -= this.hotOX || 0; y -= this.hotOY || 0;   // screen -> menu layout
  for (var i = this.hot.length - 1; i >= 0; i--) {
    var h = this.hot[i];
    if (x >= h[0] && x < h[0] + h[2] && y >= h[1] && y < h[1] + h[3]) { h[4](); return; }
  }
};
Game.prototype.hotUnder = function (x, y) {
  x -= this.hotOX || 0; y -= this.hotOY || 0;
  for (var i = this.hot.length - 1; i >= 0; i--) {
    var h = this.hot[i];
    if (x >= h[0] && x < h[0] + h[2] && y >= h[1] && y < h[1] + h[3]) { return h; }
  }
  return null;
};
// sliders you can drag: fn gets 0..1 across the bar
Game.prototype.addDrag = function (x, y, w, h, fn) { (this.drags || (this.drags = [])).push([x, y, w, h, fn]); };
Game.prototype.dragAt = function (x) {
  var d = this.dragOn; if (!d) { return; }
  d[4](Math.max(0, Math.min(1, (x - (this.hotOX || 0) - d[0]) / d[2])));
};
Game.prototype.pressAt = function (x, y, touch) {
  this.dragOn = null;
  this.swipe0 = { x: x, y: y, st: this.state };          // (for swipes: cup pages)
  var lx = x - (this.hotOX || 0), ly = y - (this.hotOY || 0), ds = this.drags || [];
  for (var di = ds.length - 1; di >= 0; di--) {
    var d = ds[di];
    if (lx >= d[0] - 4 && lx < d[0] + d[2] + 4 && ly >= d[1] && ly < d[1] + d[3]) { this.dragOn = d; this.press = null; this.dragAt(x); return; }
  }
  var h = this.hotUnder(x, y);
  if (!h) { this.press = null; return; }
  this.press = { r: [h[0], h[1], h[2], h[3]], vis: h[6] || null, st: this.state, touch: touch, off: false, ox: this.hotOX || 0, oy: this.hotOY || 0 };
  if (!touch && h[5]) { h[5](); }                      // mouse: it's already lit by hovering
};
Game.prototype.pressMove = function (x, y) {
  if (this.dragOn) { this.dragAt(x); return; }
  var p = this.press; if (!p) { return; }
  var lx = x - (this.hotOX || 0), ly = y - (this.hotOY || 0);
  p.off = !(lx >= p.r[0] - 3 && lx < p.r[0] + p.r[2] + 3 && ly >= p.r[1] - 3 && ly < p.r[1] + p.r[3] + 3);
};
Game.prototype.pressUp = function (x, y) {
  if (this.dragOn) { this.dragOn = null; return; }
  var sw = this.swipe0; this.swipe0 = null;
  if (sw && sw.st === "cups" && this.state === "cups" && Math.abs(x - sw.x) > 28 && Math.abs(x - sw.x) > Math.abs(y - sw.y) * 1.5 &&
      sw.x - (this.hotOX || 0) < 104) {                     // swiped across the cup grid: flip the page
    var pgs = Math.ceil(CUPS.length / CUP_PAGE), pg0 = Math.floor(this.cursor / CUP_PAGE);
    var pg1 = Math.max(0, Math.min(pgs - 1, pg0 + (x < sw.x ? 1 : -1)));
    if (pg1 !== pg0) { this.cursor = pg1 * CUP_PAGE; this.cupSel = this.cursor; Sfx.play("select"); }
    this.press = null; return;
  }
  var p = this.press; this.press = null;
  if (!p || p.off || p.st !== this.state) { return; }      // slid off / the screen changed: nothing
  var h = this.hotUnder(x, y);
  if (!h || h[0] !== p.r[0] || h[1] !== p.r[1] || h[2] !== p.r[2] || h[3] !== p.r[3]) { return; }
  var key = this.state + ":" + p.r.join(",");
  if (p.touch && h[5] && this.tapKey !== key) {           // a list item, first tap: just pick it...
    var before = this.selSig();
    h[5](); this.tapKey = key;
    if (this.selSig() !== before) { return; }              // ...unless it was already the picked one: go
  }
  this.tapKey = null;
  h[4]();
};
// everything that says which thing is picked on a screen (to tell if a tap changed it)
Game.prototype.selSig = function () {
  var self = this;
  return ["cursor", "cupSel", "trackSel", "arenaSel", "lobSel", "rulesSel", "chatSel", "invSel", "setSel", "shopTab",
          "friendSel", "ghostSel", "pmSel", "bindSel", "achScroll", "invPick", "profSel"].map(function (k) { return self[k]; }).join("|") +
         "|" + this.sel.join(",") + "|" + this.kartSel.join(",") + "|" + (this.gift ? this.gift.sel : "");
};
Game.prototype.drawPress = function () {                  // the thing under your finger, lit while held
  var p = this.press;
  if (!p || p.off || p.st !== this.state) { return; }
  if (p.r[2] >= W - 2 && p.r[3] >= H - 2) { return; }      // whole-screen taps: nothing to light
  if (p.vis) { return; }                                     // buttons light themselves up
  var x = p.r[0] + (this.hotOX || 0) - (OX || 0), y = p.r[1] + (this.hotOY || 0) - (OY || 0);
  tintRectC(x, y, p.r[2], p.r[3], [255, 230, 90], 0.28);     // anything else: a warm glow over it
};
// is your finger (or the mouse button) down on this button right now?
Game.prototype.pressedOn = function (vx, vy, vw, vh) {
  var p = this.press;
  return !!(p && !p.off && p.st === this.state && p.vis && p.vis[0] === vx && p.vis[1] === vy && p.vis[2] === vw && p.vis[3] === vh);
};
Game.prototype.backButton = function (fn) {
  var dn = this.pressedOn(4, 4, 34, 13);                  // held: the button lights up
  fillRect(4, 4, 34, 13, pk(dn ? [255, 230, 90] : [255, 255, 255]));
  fillRect(5, 5, 32, 11, pk(dn ? [150, 120, 30] : [40, 34, 80]));
  drawText("BACK", 21, 8, [255, 255, 255], 1, "c");
  this.addHot(0, 0, 42, 20, fn, null, [4, 4, 34, 13]);
};
Game.prototype.button = function (x, y, w, label, col, fn) {   // big green-ish button
  var dn = this.pressedOn(x - 1, y - 1, w + 2, 14);
  fillRect(x - 1, y - 1, w + 2, 14, pk(dn ? [255, 255, 255] : col));
  fillRect(x, y, w, 12, pk(dn ? col : shade(col, 0.4)));         // held: the button lights up in its colour
  drawText(label, x + w / 2, y + 3, [255, 255, 255], 1, "c");               // (dark letters + outline = a black block)
  this.addHot(x - 2, y - 3, w + 4, 18, fn, null, [x - 1, y - 1, w + 2, 14]);
};

// ---- choices shared by keys, controllers, clicks and taps
Game.prototype.pickMode = function (i) {
  this.mode = MODES[i].id;
  if (this.mode === "tt" || this.mode === "mission") { this.players = 1; this.go("racers"); }
  else if (this.canTwo()) { this.go("players"); this.cursor = this.players - 1; }
  else { this.players = 1; this.afterPlayers(); }
};
Game.prototype.afterPlayers = function () {
  for (var a = 1; a < this.players; a++) {         // everyone on a different driver
    while (this.sel.slice(0, a).indexOf(this.sel[a]) >= 0) { this.sel[a] = (this.sel[a] + 1) % N_RACERS; }
  }
  if (this.mode === "gp" || this.mode === "vs") { this.go("cc"); this.cursor = this.cc; }
  else { this.go("racers"); }
};
// drivers picked -> choose karts (each driver's last kart, or their usual one)
Game.prototype.toKarts = function () {
  for (var i = 0; i < this.players; i++) {
    var r = RACERS[this.sel[i]];
    this.kartSel[i] = Settings.get("kart_" + r[0], r[2]);
  }
  this.go("karts");
};
Game.prototype.stepKart = function (i, step) {
  if (this.reveal || this.buyAsk) { return; }
  var ids = KARTS.map(function (k) { return k.id; }), n = ids.indexOf(this.kartSel[i]);
  this.kartSel[i] = ids[(n + step + ids.length) % ids.length];
};
var silCache = new Map();
function silhouette(spr) {                       // same shape, one flat dark colour
  var s = silCache.get(spr);
  if (s) { return s; }
  var px = new Uint32Array(spr.px.length), c = pk([24, 20, 44]), e = pk([90, 80, 150]);
  for (var i = 0; i < px.length; i++) { px[i] = spr.a[i] ? c : 0; }
  for (var y = 0; y < spr.h; y++) {             // a faint rim so it reads on dark backgrounds
    for (var x = 0; x < spr.w; x++) {
      var k = y * spr.w + x;
      if (spr.a[k] && (x === 0 || !spr.a[k - 1] || x === spr.w - 1 || !spr.a[k + 1] ||
                       y === 0 || !spr.a[k - spr.w] || y === spr.h - 1 || !spr.a[k + spr.w])) { px[k] = e; }
    }
  }
  s = { w: spr.w, h: spr.h, px: px, a: spr.a, s: spr.s };
  silCache.set(spr, s);
  return s;
}
function kartOwned(id) {
  var kd = KARTS.filter(function (k) { return k.id === id; })[0];
  if (!kd || !kd.cost || TEST_UNLOCKS || kd.test) { return true; }
  var S = statsLoad();
  return !!(S.owned && S.owned[id]);
}
// a locked kart: buy it from the coin bank if you can afford it
Game.prototype.tryBuy = function (id) {
  var kd = KARTS.filter(function (k) { return k.id === id; })[0], S = statsLoad();
  if ((S.bank || 0) < kd.cost) { this.buyMsgT = 1.2; Sfx.play("hover", { rate: 0.6 }); return false; }
  S.bank -= kd.cost; S.owned = S.owned || {}; S.owned[id] = true; statsSave(S);
  Sfx.play("achieve");
  return true;
};
Game.prototype.answerBuy = function (yes) {
  var ba = this.buyAsk; this.buyAsk = null;
  if (!yes) { Sfx.play("select"); return; }
  if (!this.tryBuy(ba.id)) { return; }
  // sparks, a flash, then a puff of smoke that clears to show what you got
  this.reveal = { t: 0, pi: ba.pi, rot: Math.random() * TAU, sfx: 0,
                  pows: [0, 1, 2, 3, 4, 5].map(function (n) {
                    return { at: n * 0.07, x: rand(-14, 14), y: rand(-16, 4), rot: Math.random() * TAU };
                  }),
                  puffs: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
                    var a = n * TAU / 9 + rand(-0.3, 0.3);
                    return { a: a, d: rand(3, 9), r: rand(10, 14), seed: n * 1.7 };
                  }) };
};
// sparks + smoke over the kart picture during a reveal (cx = centre, by = ground line)
Game.prototype.drawReveal = function (cx, by, ks) {
  var R = this.reveal, t = R.t, i;
  for (i = 0; i < R.pows.length; i++) {            // a crackle of sparks...
    var p = R.pows[i], u = (t - p.at) / 0.32;
    if (u >= 0 && u < 1) { drawPow(cx + p.x, by - 22 + p.y, 1.6, u, p.rot, i % 2 === 1); }
  }
  var ub = (t - 0.42) / 0.45;                        // ...one big POW...
  if (ub >= 0 && ub < 1) { drawPow(cx, by - 20, 4.2, ub, R.rot, false); }
  if (t > 0.55 && t < 0.62) { fillRect(0, 0, W, H, pk([255, 255, 255])); }
  var us = (t - 0.55) / 1.6;                          // ...then smoke that drifts off and thins out
  if (us >= 0 && us < 1) {
    for (i = 0; i < R.puffs.length; i++) {
      var q = R.puffs[i], dd = q.d + us * 26, rr = q.r * (1 + us * 0.9);
      cloudPix(cx + Math.cos(q.a) * dd, by - 14 + Math.sin(q.a) * dd * 0.7 - us * 8, rr,
               Math.min(1, (1 - us) * 1.6), us, q.seed);
    }
  }
  if (!R.sfx && t > 0.42) { R.sfx = 1; Sfx.play("achieve"); }
};
Game.prototype.drawBuyAsk = function () {
  var self = this, ba = this.buyAsk, kd = KARTS.filter(function (k) { return k.id === ba.id; })[0];
  var bank = statsLoad().bank || 0;
  darkenRect(0, 0, W, H, 0.6);
  fillRect(30, 44, 180, 76, pk([30, 26, 70])); fillRect(31, 45, 178, 74, pk([46, 40, 100]));
  drawText("BUY THE MYSTERY KART?", W / 2, 52, [255, 230, 90], 1, "c");
  drawText(kd.cost + " COINS", W / 2, 66, [255, 255, 255], 2, "c");
  drawText("BANK " + bank + " - " + (bank - kd.cost) + " AFTER", W / 2, 84, [200, 200, 235], 1, "c");
  ["YES", "NO"].forEach(function (nm, i) {
    var x = W / 2 - 50 + i * 56, on = ba.sel === i;
    fillRect(x, 98, 44, 14, pk(on ? (i ? [200, 80, 80] : [90, 220, 110]) : [70, 64, 120]));
    drawText(nm, x + 22, 102, on ? [255, 255, 255] : [200, 200, 230], 1, "c");
    self.addHot(x, 98, 44, 14, function () { self.answerBuy(i === 0); }, function () { ba.sel = i; });
  });
};
Game.prototype.afterKarts = function () {
  if (this.reveal) { return; }
  for (var b = 0; b < this.players; b++) {
    if (!kartOwned(this.kartSel[b])) {                // a mystery kart: ask first
      var kd = KARTS.filter(function (k) { return k.id === this.kartSel[b]; }, this)[0];
      if ((statsLoad().bank || 0) < kd.cost) { this.buyMsgT = 1.2; Sfx.play("hover", { rate: 0.6 }); return; }
      this.buyAsk = { id: kd.id, pi: b, sel: 0 };
      return;
    }
  }
  for (var i = 0; i < this.players; i++) { Settings.set("kart_" + RACERS[this.sel[i]][0], this.kartSel[i]); }
  if (this.netPick) { this.netPickDone(); return; }   // online: back to the room
  Settings.set("last", { sel: this.sel.slice(), kart: this.kartSel.slice(), cc: this.cc });
  this.afterRacers();
};
Game.prototype.afterRacers = function () {
  if ((this.mode === "vs" || this.mode === "battle") && !this.rulesDone) { this.rulesOpen(false); return; }
  this.rulesDone = false;
  if (this.mode === "battle") { this.go("arenas"); this.cursor = this.arenaSel; }
  else if (this.mode === "mission") { this.go("missions"); this.cursor = this.missionSel || 0; }
  else { this.go("cups"); this.cursor = this.cupSel; }
};
Game.prototype.takenBy = function (ri, notMe) {    // is another player on this driver?
  for (var a = 0; a < this.players; a++) { if (a !== notMe && this.sel[a] === ri) { return true; } }
  if (this.netPick && Net.lobby) {                   // online: someone else in the room has them
    var me = Net.role === "host" ? 0 : Net.me;
    for (var o = 0; o < Net.lobby.length; o++) { if (o !== me && Net.lobby[o] === ri) { return true; } }
  }
  return false;
};
Game.prototype.stepRacer = function (i, step) {     // grid: +-1 across, +-4 down
  var s = (this.sel[i] + step + N_RACERS) % N_RACERS, tries = 0;
  while (this.takenBy(s, i) && tries++ < N_RACERS) {
    if (Math.abs(step) === 4) { return; }
    s = (s + step + N_RACERS) % N_RACERS;
  }
  this.sel[i] = s;
};
Game.prototype.openCup = function (c) {
  if (cupLocked(c)) { this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
  this.cupSel = c; this.trackSel = 0; this.go("tracks");
};
// a cup is locked until you've won the one before it (any engine class)
function cupLocked(c) {
  var by = CUPS[c].lockBy;
  if (by === undefined || TEST_CUPS) { return false; }
  var S = statsLoad();
  for (var e = 0; e < 3; e++) { if (S.cups && S.cups[by + "_" + e] === 0) { return false; } }
  return true;
}
Game.prototype.startTracks = function () {     // from the track list
  var cup = CUPS[this.cupSel];
  if (this.mode === "gp") {
    this.lastGrid = null;                          // a new cup: the usual grid (players at the back)
    cupSaveClear();                                // (starting a fresh cup drops any saved one)
    this.cup = { cup: this.cupSel, round: 0, pts: [], last: [] };
    for (var i = 0; i < N_RACERS; i++) { this.cup.pts.push(0); this.cup.last.push(0); }
    this.loadTrack(cup.tracks[0], "race");
  } else {
    this.cup = null;
    this.loadTrack(cup.tracks[this.trackSel], "race");
  }
};
Game.prototype.continueCup = function () {
  var cs = cupSaveLoad();
  if (!cs || !cs.cup || !CUPS[cs.cup.cup]) { cupSaveClear(); return; }
  this.cc = cs.cc; this.sel[0] = cs.sel[0]; this.kartSel[0] = cs.kartSel[0]; this.players = 1;
  this.cup = cs.cup; this.cupSel = cs.cup.cup; this.lastGrid = cs.lastGrid || null;
  this.loadTrack(CUPS[this.cup.cup].tracks[this.cup.round], "race");
};
Game.prototype.quitRace = function () {
  if (Net.role === "client") { Net.leave(this); this.race = null; this.go("online"); return; }
  if (Net.role === "host") { Net.toAll({ t: "wait" }); }
  this.cup = null;
  this.go(this.mode === "battle" ? "arenas" : "tracks");
  this.cursor = this.mode === "battle" ? this.arenaSel : this.trackSel;
};
// VS: after the results - another track, the same one again, or back to the menu
// (time trials: retry first, since that's what you usually want)
var AFTER_ITEMS = ["NEXT TRACK", "RETRY", "QUIT TO MENU"];
var AFTER_TT = ["RETRY", "CHANGE TRACK", "QUIT TO MENU"];
var AFTER_BATTLE = ["FIGHT AGAIN", "NEXT ARENA", "CHANGE ARENA", "QUIT TO MENU"];
Game.prototype.canReplay = function () {
  var rc = this.race;
  return !Net.role && rc && rc.rpRec && rc.rpRec.frames.length >= 10 && rc.args;
};
Game.prototype.afterItems = function () {
  if (Net.role === "client") { return ["LEAVE ROOM"]; }
  var L = (this.mode === "tt" ? AFTER_TT : this.mode === "battle" ? AFTER_BATTLE : AFTER_ITEMS).slice();
  if (this.canReplay()) { L.splice(L.length - 1, 0, "WATCH REPLAY"); }   // just above quit
  return L;
};
Game.prototype.afterChoose = function (n) {
  Sfx.play("select");
  var what = this.afterItems()[n];
  if (what === "NEXT TRACK") { this.quitRace(); this.cursor = this.trackSel = (this.trackSel + 1) % 4; }
  else if (what === "RETRY" || what === "FIGHT AGAIN") { this.startRace(); }
  else if (what === "NEXT ARENA") {
    this.arenaSel = (this.arenaSel + 1) % ARENAS.length; this.cup = null; this.loadTrack(ARENAS[this.arenaSel], "race");
  }
  else if (what === "CHANGE ARENA") { this.quitRace(); }
  else if (what === "CHANGE TRACK") { this.quitRace(); }
  else if (what === "WATCH REPLAY") { this.replayOpen(); }
  else if (what === "LEAVE ROOM") { Net.leave(this); this.race = null; this.go("online"); }
  else {
    if (Net.role) { Net.leave(this); }
    this.cup = null; this.go("title");
    this.cursor = Math.max(0, MODES.map(function (m) { return m.id; }).indexOf(this.mode));
  }
};
Game.prototype.drawAfter = function () {
  var self = this;
  darkenRect(0, 0, W, H, 0.55);
  drawText(Net.role === "client" ? "WAITING FOR THE HOST" : "WHAT NEXT?", W / 2, 30, [255, 230, 90], 2, "c");
  drawText(this.track.theme.name, W / 2, 48, [200, 200, 235], 1, "c");
  var AI = this.afterItems(), gap = AI.length > 4 ? 18 : 22;
  AI.forEach(function (o, i) {
    var on = i === self.cursor, y = (AI.length > 4 ? 64 : 70) + i * gap;
    if (on) { darkenRect(40, y - 5, 160, gap - 4 < 16 ? 16 : 18, 0.5); }
    drawText((on ? "> " : "  ") + o + (on ? " <" : "  "), W / 2, y, on ? [120, 240, 140] : [190, 190, 220], 1, "c");
    self.addHot(40, y - 5, 160, gap - 2, function () { self.afterChoose(i); }, function () { self.cursor = i; });
  });
};
Game.prototype.advance = function () {       // placing -> results -> standings -> ...
  if (this.state === "placing") { this.state = "coins"; return; }
  if (this.state === "coins") {
    if (this.cash) { this.cash.shown = this.cash.got; }       // skip the count-up
    this.state = "results"; return;
  }
  if (this.state === "results") {
    if (this.cup) { this.state = "standings"; }
    else if (this.mode === "vs" || this.mode === "tt" || this.mode === "battle") { this.startRewards(-1, "after"); }   // achievements, then what next?
    else { this.startRace(); }
  } else if (this.state === "standings") {
    if (this.cup.round < 3) {
      this.cup.round++;
      if (this.players === 1 && !Net.role) {         // save it: quit now and you can CONTINUE from the cup screen
        try {
          localStorage.setItem("pkgp_cupsave", JSON.stringify({ cup: this.cup, cc: this.cc, sel: this.sel.slice(0, 1),
            kartSel: this.kartSel.slice(0, 1), lastGrid: this.lastGrid }));
        } catch (e) { }
      }
      this.loadTrack(CUPS[this.cup.cup].tracks[this.cup.round], "race");
    } else { cupSaveClear(); this.recordCup(); this.state = "podium"; this.podSnd = false; this.rankSnd = 0; CONFETTI.length = 0; }   // the winners' circle
  } else if (this.state === "trophy") {
    if (!this.trophyMenu && this.stT > 2.5) { this.trophyMenu = true; this.cursor = 0; }
  }
};
var TROPHY_ITEMS = ["MAIN MENU", "RACE THIS CUP AGAIN", "WATCH REPLAY"];
Game.prototype.trophyItems = function () { return this.canReplay() ? TROPHY_ITEMS : TROPHY_ITEMS.slice(0, 2); };
Game.prototype.trophyChoose = function (n) {
  if (n === 2) { Sfx.play("select"); this.replayOpen(); return; }   // the last race again (the cup's end comes back after)
  var c = this.cup.cup;
  this.cup = null; this.trophySnd = false; this.trophyMenu = false;
  if (n === 1) { this.cupSel = c; this.mode = "gp"; this.startTracks(); }
  else { this.go("title"); }
};
Game.prototype.raceOver = function () {
  var res = this.race.results(), i;
  if ((this.mode === "gp" || this.mode === "vs") && !Net.role) {   // next race: line up the way you finished
    this.lastGrid = { mode: this.mode, ri: res.map(function (r) { return r[0].ri; }) };
  }
  if (this.cup) {
    for (i = 0; i < res.length; i++) {
      this.cup.last[res[i][0].ri] = CUP_POINTS[i];
      this.cup.pts[res[i][0].ri] += CUP_POINTS[i];
    }
  }
  this.recordStats(res);
  // coins you finished with go into your coin bank (saved on this device)
  var got = 0, S = statsLoad();
  if (this.mode !== "battle") { this.race.humans.forEach(function (h) { got += h.coins; }); }
  var from = S.bank || 0;
  S.bank = from + got; statsSave(S);
  this.cash = { got: got, from: from, t: 0, shown: 0 };
  if (this.mode === "tt") {
    var me = this.race.humans[0], old = this.ttRecord(this.trackIdx);
    if (me.finished && (!old || me.finishTime < old.time)) {
      var rec = { time: me.finishTime, ri: me.ri, lap: me.bestLap, path: this.race.rec,
                  kart: this.kartSel[0] };
      this.ttMem[this.trackIdx] = rec; ttSave(this.trackIdx, rec);
      this.ttNew = true;
      var S2 = statsLoad(); statsAdd(S2, "ttRecords", 1); statsSave(S2);
    }
  }
  // races: first your finishing place, then the full results
  this.state = this.mode === "gp" || this.mode === "vs" ? "placing" : "results";
};

// inp.menu = everyone's menu presses; inp.p[0/1] = each player's controls
// orbs in flight hum while they're near a player: seekers buzz, red orbs crackle
Game.prototype.orbSounds = function (rc) {
  var seek = 0, red = 0, i, j;
  if (rc && !rc.paused) {
    for (i = 0; i < rc.shots.length; i++) {
      var sh = rc.shots[i], v = rc.near(sh.x, sh.y);
      if (sh.type === "seek") { seek = Math.max(seek, v); } else { red = Math.max(red, v); }
    }
    for (j = 0; j < rc.humans.length; j++) {       // triple red orbs circling you
      var h = rc.humans[j];
      if (h.tri === "RED3") { red = Math.max(red, 0.45); }
    }
  }
  Sfx.loop("orbSeek", "buzz", seek * seek, 1);
  Sfx.loop("orbRed", "shock", red * red, 1);
};
Game.prototype.sounds = function () {
  var st = this.state, rc = this.race, i;
  // the demo and replays sound like a race: listen from the kart being watched
  var live = st === "race" || (st === "demo" && this.demoRace) || (st === "replay" && this.rp && !this.rp.paused);
  if (st === "demo" && this.demoRace) {
    rc = this.demoRace; rc.listener = rc.karts[this.demoFollow % rc.karts.length];
  }
  this.orbSounds(live ? rc : null);
  var menuish = st !== "race" && st !== "loading";
  var hl = st + "|" + this.cursor + "|" + this.sel.join(",") + "|" + this.kartSel.join(",") + "|" + this.cupSel + "|" +
           this.trackSel + "|" + this.arenaSel;
  if (this.lastSt !== undefined && st !== this.lastSt &&
      (this.lastSt !== "race" && this.lastSt !== "loading" ||
       (this.lastSt === "race" && (st === "tracks" || st === "arenas")))) {   // quit out
    Sfx.play("select");                     // picked something / went back
    this.hoverQuietT = this.t + 0.25;        // the new screen settling isn't a "move"
  } else if (menuish && this.lastHl !== undefined && hl !== this.lastHl && st === this.lastSt &&
             !(this.t < (this.hoverQuietT || 0))) {
    Sfx.play("hover");                      // highlight moved
  }
  this.lastSt = st; this.lastHl = hl;
  if (st !== "loading") {
    // race music waits for GO (quiet during the countdown)
    // race music only while racing; menu music everywhere else (incl. results)
    // (paused: menu music; the race song carries on from the same spot after)
    var quietSt = st === "placing" || st === "coins" || st === "results" || st === "after" || st === "standings" || st === "rewards";
    Sfx.setMusic(st === "race" ? (rc.paused || rc.state === "finish" ? "menu" :
                 rc.state === "intro" || rc.state === "countdown" ? null : "race") :
                 st === "demo" || (st === "replay" && this.rp && !this.rp.paused) ? "race" :
                 "menu");                      // (the after-race report: menu music, the track itself quiet)
  }
  if (this.race) { this.race.quiet = !live && st !== "loading"; }   // nothing from the track behind the report screens
  this.cpuEngines(live ? "race" : st, rc);
  for (i = 0; i < 4; i++) {
    var k = live && rc && (st === "demo" ? (i === 0 ? rc.listener : null) : rc.humans[i]);
    if (!k) {
      if (i === 0) { Sfx.starPower(false); }
      Sfx.engine(i, 0, false); Sfx.loop("screech" + i, "screech", 0); Sfx.loop("sparks" + i, "sparks", 0);
      Sfx.loop("alarm" + i, "alarm", 0);
      continue;
    }
    var spd = rc.state === "countdown" ? (k.rpm || 0) * 0.95 :
              Math.max(0, k.v) / BASE_SPEED + (k.boost > 0 || k.surge > 0 ? 0.05 : 0);
    if (i === 0) { Sfx.starPower(k.surge > 0 && !rc.paused && live); }   // the star tune
    Sfx.engine(i, spd, !k.out && k.fall <= 0 && !rc.paused && !(k.jet > 0));   // (quiet while flying the A-10)
    // drifting: tyre screech, plus electric crackle once the sparks are lit
    var sliding = (k.drift || k.burnout) && k.z <= 0 && !(k.hop > 0) && k.fall <= 0 && !rc.paused && rc.state === "race";   // (not while still in the hop)
    var sparking = sliding && k.charge >= 0.7;                 // once the sparks are lit, the tyres ease back
    var want = sparking ? 0.35 : 1;
    k.scrMul = k.scrMul === undefined ? 1 : k.scrMul + (want - k.scrMul) * Math.min(1, (1 / 60) * (sparking ? 2.5 : 6));   // ~0.6 s fade down
    if (!sliding) { k.scrMul = 1; }
    Sfx.loop("screech" + i, "screech", sliding ? (0.6 + 0.4 * Math.min(1, k.v / BASE_SPEED)) * k.scrMul : 0, 0.95 + 0.1 * i);
    Sfx.loop("sparks" + i, "sparks", sliding && k.charge >= 0.7 ? (k.charge >= 1.4 ? 1 : 0.7) : 0,
             k.charge >= MT_PURPLE ? 1.45 : k.charge >= 1.4 ? 1.25 : 1);   // (higher for each colour)
    // seeker homing in on you: alarm, louder and faster as it closes
    var sw = rc.state === "race" && !rc.paused ? k.seekWarn || 0 : 0;
    Sfx.loop("alarm" + i, "alarm", sw > 0 ? 0.45 + 0.55 * sw : 0, 1 + 0.25 * sw);
    if (st === "replay") { continue; }      // (a replay plays these from its recording, for the kart being watched)
    if (k.trickShine > 0.5 && k.chimed !== k.trickN) { k.chimed = k.trickN; Sfx.chime(k.trickN || 1); }   // a trick: ding! (higher for each one in a row)
    if (!(k.trickShine > 0) && !k.tricked) { k.chimed = 0; }
    if (k.sndBoost) {                       // flame whoosh, biggest for the turbo item
      var bw = { item: [1, 1], purple: [0.9, 0.98], orange: [0.8, 1.05], start: [0.9, 1], pad: [0.7, 1.05], blue: [0.55, 1.15] }[k.sndBoost] || [0.8, 1];
      Sfx.play("whoosh", { vol: bw[0], rate: bw[1] * rand(0.97, 1.03) });
      k.sndBoost = null;
    }
    if (k.sndHop) { k.sndHop = false; Sfx.play("hop", { rate: rand(0.95, 1.08) }); }
    if (k.sndHit) {                         // bumped into something: thud / thud + leaves / clang
      var hv = k.sndHitV || 1, hr = rand(0.94, 1.06);
      if (k.sndHit === "metal") { Sfx.play("metal", { vol: hv, rate: hr }); }
      else {
        Sfx.play("impact", { vol: hv, rate: hr });
        if (k.sndHit === "tree") { Sfx.play("leaves", { vol: 0.6 + 0.4 * hv, rate: rand(0.92, 1.1), delay: 0.03 }); }
      }
      k.sndHit = null; k.sndLand = false;
    }
    if (k.sndLand) {                        // a drift hop lands a little softer than a jump
      Sfx.play("thud", k.sndLand === "hop" ? { vol: 0.6, rate: 1.1 } : {});
      k.sndLand = false;
    }
  }
};
Game.prototype.update = function (dt, inp) {
  this.t += dt;
  this.sounds();
  if (this.boot) {                         // the "presented by" card (the title loads behind it)
    this.bootStep(dt, inp);
    if (this.state !== "loading") { return; }
    inp = { menu: new Controls(), nav: inp.nav, p: inp.p };
  }
  var st = this.state, m = inp.menu, i, n;
  if (st !== this.stSeen) { this.stSeen = st; this.stT = 0; this.trophyMenu = false; }
  this.stT += dt;
  var settled = this.stT > 0.6;              // result screens: no mashing straight through
  this.netTick(dt, inp);
  this.bgStep(dt);
  if (st !== "loading" && st !== "race" && st !== "results" && st !== "standings" && st !== "after" &&
      st !== "trophy") { this.attract += dt * 25; }
  this.buyMsgT = Math.max(0, (this.buyMsgT || 0) - dt);
  this.ghostMsgT = Math.max(0, (this.ghostMsgT || 0) - dt);
  if (Net.noteT > 0) { Net.noteT -= dt; }
  this.presT = (this.presT || 0) - dt;
  if (this.presT <= 0) { this.presT = 5; if (!Pres.peer && !Pres.tried) { presStart(); } }   // friends can see I'm on
  if (this.inviteStep(m)) { return; }                   // a friend's invite box is up
  if (this.profStep(dt, inp)) { return; }
  if (st === "after") {
    this.raceStep(dt, [new Controls(), new Controls()]);   // they keep driving behind
    var nAfter = this.afterItems().length;
    if (m.up) { this.cursor = (this.cursor + nAfter - 1) % nAfter; }
    if (m.down) { this.cursor = (this.cursor + 1) % nAfter; }
    if (m.confirm) { this.afterChoose(this.cursor); }
    else if (m.back) { this.cursor = nAfter - 1; }     // points at QUIT; still needs a confirm
    return;
  }
  var list = { title: MAIN_MENU.length, single: MODES.length, multi: MULTI_MENU.length, players: 4, cc: CCS.length, cups: CUPS.length,
               tracks: 4, arenas: ARENAS.length }[st];
  if (list) {                             // simple up/down lists
    if (st === "cups") {                  // a 4-wide grid of little square cups
      if (m.left) { this.cursor = (this.cursor + list - 1) % list; }
      if (m.right) { this.cursor = (this.cursor + 1) % list; }
      if (m.up) { this.cursor = (this.cursor + list - Math.min(CUP_COLS, list - 1)) % list; }
      if (m.down) { this.cursor = (this.cursor + Math.min(CUP_COLS, list - 1)) % list; }
    } else {
      if (m.up) { this.cursor = (this.cursor + list - 1) % list; }
      if (m.down) { this.cursor = (this.cursor + 1) % list; }
    }
    if (st === "tracks") { this.trackSel = this.cursor; }
    if (st === "arenas") { this.arenaSel = this.cursor; }
    if (st === "cups") { this.cupSel = this.cursor; }
    if (m.back) { this.goBack(); return; }
    if (m.confirm) { this.choose(this.cursor); }
    return;
  }
  if (st === "loading") {
    if (!this.track.ready) {
      this.loadPct = this.track.build();
    } else {                       // kart sprites: 4 frames per step
      var all = true, made = 0, cols = RACERS.map(function (r) { return [r[1]]; })
        .concat(SURGE_COLS.map(function (c) { return [c]; }));
      for (i = 0; i < this.players; i++) {              // players on a different model (bike)
        var pcl = CLASSES[this.kartSel[i]] || {}, pm = pcl.model;
        if (pcl.lightsModel) { cols.push([RACERS[this.sel[i]][1], pcl.lightsModel]); }
        if (pcl.gallop) { cols.push([RACERS[this.sel[i]][1], pcl.gallop]); }
        if (pm) {
          cols.push([RACERS[this.sel[i]][1], pm]);
          for (var sc2 = 0; sc2 < SURGE_COLS.length; sc2++) { cols.push([SURGE_COLS[sc2], pm]); }
        }
      }
      for (i = 0; i < cols.length; i++) {
        if (all && !kartFramesStep(cols[i][0], 8, cols[i][1])) { all = false; }
        made += kartFramesDone(cols[i][0], cols[i][1]);
      }
      this.loadPct = 0.9 + 0.1 * made / (cols.length * KART_FRAMES);
      if (all) { this.afterLoad(this.next); }
    }
  } else if (st === "racers") {
    for (i = 0; i < this.players; i++) {
      var pm = this.players === 1 ? inp.nav.any : inp.nav[i];   // 1P: any controls
      if (pm.left) { this.stepRacer(i, -1); }
      if (pm.right) { this.stepRacer(i, 1); }
      if (pm.up) { this.stepRacer(i, -4); }
      if (pm.down) { this.stepRacer(i, 4); }
    }
    if (m.back) { this.goBack(); }
    else if (m.confirm) { this.toKarts(); }
  } else if (st === "karts" && this.buyAsk) {       // "buy it?" yes / no
    var ba = this.buyAsk;
    if (m.left || m.right || m.up || m.down) { ba.sel = 1 - ba.sel; }
    if (m.back) { this.buyAsk = null; }
    else if (m.confirm) { this.answerBuy(ba.sel === 0); }
  } else if (st === "karts" && this.reveal) {       // the unveiling plays out
    this.reveal.t += dt;
    if (this.reveal.t > 2.6 || (this.reveal.t > 1.2 && (m.confirm || m.back))) { this.reveal = null; }
  } else if (st === "karts") {
    for (i = 0; i < this.players; i++) {
      var km = this.players === 1 ? inp.nav.any : inp.nav[i];
      if (km.left) { this.stepKart(i, -1); }
      if (km.right) { this.stepKart(i, 1); }
    }
    if (m.back) { this.goBack(); }
    else if (m.confirm) { this.afterKarts(); }
  } else if (st === "stats") {
    if (m.back || m.confirm) { this.garageBack(); }
  } else if (st === "settings") {
    if (this.settingsNav(m, false) === "back") { this.go("title"); this.cursor = 3; }
  } else if (st === "online" || st === "join" || st === "lobby") {
    this.netKeys(m);
  } else if (st === "gift") {
    this.giftKeys(m);
  } else if (st === "invite") {
    this.inviteKeys(m, dt);
  } else if (st === "rules") {
    this.rulesKeys(m);
  } else if (st === "hudedit") { this.hudEditKeys(m);
  } else if (st === "chat") { this.chatKeys(m);
  } else if (st === "pm") { this.pmKeys(m);
  } else if (st === "type") { this.typeKeys(m);
  } else if (st === "ghostpick") { this.ghostKeys(m);
  } else if (st === "binds") {
    this.bindKeys(m, dt);
  } else if (st === "race") {
    if (this.race.paused) { this.pauseMenu(m); this.raceStep(dt, inp.p); return; }
    // finished: cruise with the circling camera until any button
    if (this.race.waitPress && this.race.state === "finish") {
      var p0 = inp.p[0] || {}, any = m.confirm || m.back || m.pause ||
        (p0.itemDown && !this.prevAny) || (p0.drift && !this.prevDrift) || this.tapped;
      this.prevAny = !!p0.itemDown; this.prevDrift = !!p0.drift; this.tapped = false;
      if (any && this.race.finishT < 2.5) { this.race.done = true; }
      this.raceStep(dt, inp.p);
      if (this.race.done) { this.raceOver(); }
      return;
    }
    // the swing-round intro: Start / A / Enter / tap skips it (not pause)
    if ((m.confirm || m.pause || this.tapped) && this.race.state === "intro") {
      this.tapped = false; this.race.skipIntro(); this.raceStep(dt, inp.p); return;
    }
    this.tapped = false;
    this.race.karts.forEach(function (ek) { if (ek.emoteT > 0) { ek.emoteT -= dt; } });
    this.emoteIn(inp); this.sprayIn(inp, dt);
    if (m.back || m.pause) { this.setPause(true); return; }      // open the pause menu
    if (m.mapView) { this.toggleLiveMap(); }
    this.raceStep(dt, inp.p);
    if (this.race.done) { this.raceOver(); }
  } else if (st === "coins") {             // coins cash in to the bank
    this.raceStep(dt, [new Controls(), new Controls()]);
    if (m.confirm && settled) { this.advance(); }   // (back does nothing here: no surprise exits)
  } else if (st === "placing") {           // your finishing place, big
    this.raceStep(dt, [new Controls(), new Controls()]);
    if (m.confirm && settled) { this.advance(); }   // (back does nothing here: no surprise exits)
  } else if (st === "results") {
    this.raceStep(dt, [new Controls(), new Controls()]);   // everyone keeps driving behind
    if (m.pause && settled && this.race && this.race.rpRec) { this.replayOpen(); return; }   // START: watch the replay
    if (m.confirm && settled) { this.advance(); }   // (back does nothing here: no surprise exits)
  } else if (st === "replay") {
    this.replayStep(dt, m);
  } else if (st === "standings") {
    if (m.confirm && settled) { this.advance(); }
  } else if (st === "trophy") {               // the cup's over: pick what's next (no instant exit)
    if (this.trophyMenu) {
      var nT = this.trophyItems().length;
      if (m.up) { this.cursor = (this.cursor + nT - 1) % nT; }
      if (m.down) { this.cursor = (this.cursor + 1) % nT; }
      if (m.confirm) { this.trophyChoose(this.cursor); }
    } else if (m.confirm && this.stT > 2.5) { this.trophyMenu = true; this.cursor = 0; }
  }
};
Game.prototype.choose = function (n) {        // confirm on a list screen
  var st = this.state;
  if (st === "online") { this.onlinePick(n); return; }
  if (st === "title") {
    if (n === 0) { this.go("single"); this.cursor = Math.max(0, MODES.map(function (m) { return m.id; }).indexOf(this.mode)); }
    else if (n === 1) { this.go("multi"); this.cursor = 0; }
    else if (n === 2) { this.go("profile"); }
    else { this.go("settings"); this.setSel = 0; }
  }
  else if (st === "single") { this.multi = false; this.players = 1; this.mode = MODES[n].id; this.lastGrid = null;
    if (this.mode === "tt" || this.mode === "mission" || this.mode === "battle") { this.go("racers"); } else { this.afterPlayers(); } }
  else if (st === "multi") {
    if (n === 3) { this.go("online"); Net.err = ""; return; }
    if (!this.canTwo()) { this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }   // needs a second controller / keyboard half
    this.multi = true; this.mode = MULTI_MENU[n].id; this.lastGrid = null;
    this.go("players"); this.cursor = Math.max(1, this.players - 1);
  }
  else if (st === "players") {
    if (n + 1 > this.maxPlayers()) { this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }   // not enough controllers
    this.players = n + 1; this.afterPlayers();
  }
  else if (st === "cc") {
    if (CCS[n] && CCS[n].mirror && mirrorLocked()) { this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
    this.cc = n; this.go("racers");
  }
  else if (st === "cups") { this.openCup(n); }
  else if (st === "tracks") { this.trackSel = n; this.startTracks(); }
  else if (st === "arenas") {
    this.arenaSel = n; this.cup = null; this.loadTrack(ARENAS[n], "race");
  }
};
// list rows: click / tap once to highlight, again (or the GO button) to pick.
// Title / players / cc rows pick on the first click.
Game.prototype.rowHot = function (n, x, y, w, h, instant) {
  var self = this;
  var mark = function () {
    self.cursor = n;
    if (self.state === "tracks") { self.trackSel = n; }
    if (self.state === "arenas") { self.arenaSel = n; }
  };
  this.addHot(x, y, w, h, function () {
    if (instant || self.cursor === n) { self.choose(n); } else { mark(); }
  }, mark, instant ? [x, y, w, h] : undefined);     // (the big menus: no glowing box under your finger)
};

// Menus are laid out 240 wide and centred on wider (phone) screens; the
// race view and its HUD use the whole screen.
Game.prototype.render = function () {
  this.hotOX = OX = (FBW - 240) >> 1;
  this.hotOY = OY = (H - 160) >> 1;        // taller screens: menus in the middle
  sizeViews();
  this.renderInner();
  OX = 0; OY = 0;
};
// a wall right behind the kart: the camera is lifted up over it, looking down (sets CAM_H -
// put it back to 18 after drawing). The horizon moves up so the kart stays about where it was.
function camLiftView(vp, v) {
  var lift = Math.round((v.camLift || 0) * 12) / 12;
  CAM_LIFTED = lift > 0.25;
  if (lift <= 0) { return vp; }
  var cb = v.camBack || CAM_BACK, hMax = Math.min(44, 18 + (vp.horizon - vp.y0 - 3) * cb / vp.focal);
  CAM_H = Math.round(18 + (hMax - 18) * lift);
  var hz2 = Math.round(vp.horizon - (CAM_H - 18) * vp.focal / cb);
  return { x0: vp.x0, y0: vp.y0, w: vp.w, h: vp.h, horizon: Math.max(vp.y0 + 3, hz2), focal: vp.focal, key: vp.key };
}
Game.prototype.renderInner = function () {
  var st = this.state, self = this;
  this.hot = []; this.drags = [];
  setClip(0, 0, FBW, H);
  if (this.boot) { this.drawBoot(); return; }
  if (st === "loading") {
    var th = this.track.theme;
    fillRect(0, 0, W, H, pk([16, 16, 40]));
    drawText("PIXEL KART GP", W / 2, 40, [255, 200, 60], 3, "c");
    var sub = this.cup ? CUPS[this.cup.cup].name + " - RACE " + (this.cup.round + 1) + "/4" :
              this.next === "race" ? this.modeName() : "";
    drawText(sub, W / 2, 64, [220, 220, 255], 1, "c");
    drawText(th.name, W / 2, 76, th.kerbA, 2, "c");
    fillRect(60, 100, 120, 6, pk([60, 60, 90]));
    fillRect(60, 100, (120 * this.loadPct) | 0, 6, pk([90, 240, 110]));
    return;
  }
  var menus = { title: this.drawTitle, single: this.drawSingle, multi: this.drawMulti, players: this.drawPlayers, cc: this.drawCC,
                racers: this.drawRacers, karts: this.drawKarts, stats: this.drawStatsPage, settings: this.drawSettingsPage,
                online: this.drawOnline, join: this.drawJoin, lobby: this.drawLobby,
                cups: this.drawCups, tracks: this.drawTracks,
                arenas: this.drawArenas, profile: this.drawProfile, name: this.drawName, shop: this.drawShop,
                ach: this.drawAch, items: this.drawItems, kartstats: this.drawKartStats, trackrec: this.drawTrackRec,
                themes: this.drawThemes, friends: this.drawFriends, friend: this.drawFriend, gift: this.drawGift, binds: this.drawBinds, invite: this.drawInviteList, rules: this.drawRules, chat: this.drawChat, pm: this.drawPm, type: this.drawType, ghostpick: this.drawGhostPick, hudedit: this.drawHudEdit };
  if (st === "demo") { this.drawDemo(); return; }
  if (st === "podium") { this.drawPodium(); return; }
  if (menus[st]) { menus[st].call(this); this.drawToast(); this.drawInvite(); this.drawPress(); return; }
  if (st === "replay" && this.rp) {                 // watching a replay: one view, following whoever's picked
    var rcR = this.rp.rc, vR = rcR.views[0], vpR = viewsFor(1)[0];
    this.r.self = rcR.humans[0];
    TEXT_MIRROR = !!rcR.mirror;
    vpR = camLiftView(vpR, vR);
    this.r.world(vpR, vR.camX, vR.camY, vR.camAng, rcR, this.t);
    CAM_H = 18; CAM_LIFTED = false;
    TEXT_MIRROR = false; if (rcR.mirror) { fbFlipX(vpR.x0, vpR.y0, vpR.w, vpR.h); }
    this.r.self = null;
    OX = this.hotOX; OY = this.hotOY;
    this.drawReplayHud();
    return;
  }
  var rc = this.race, views = viewsFor(rc.humans.length), i;
  for (i = 0; i < rc.humans.length; i++) {
    var v = rc.views[rc.humans[i].player], vp = views[i], f = Math.round(vp.focal * (v.fov || 1));
    if (f !== vp.focal) {                   // wider view while boosting
      vp = { x0: vp.x0, y0: vp.y0, w: vp.w, h: vp.h, horizon: vp.horizon, focal: f, key: vp.key };
    }
    this.r.self = rc.humans[i];               // no place card over your own kart
    TEXT_MIRROR = !!rc.mirror;
    vp = camLiftView(vp, v);
    var kz = rc.humans[i].z || 0;             // up in the air off a jump: the camera rises with you (most of the way), so a big jump doesn't carry you off the top of the screen
    if (kz > 1 && rc.humans[i].fall <= 0) { CAM_H = Math.max(CAM_H, Math.round((18 + kz * 0.8) * 2) / 2); }
    VOID_LITE = false;                                           // (the in-air lite void is off: full detail all the time; the warm-up at loading covers the first-jump hitch)
    this.r.world(vp, v.camX, v.camY, v.camAng, rc, this.t);
    VOID_LITE = false;
    CAM_H = 18; CAM_LIFTED = false;
    speedLines(vp, rc.humans[i], v, this.t);
    itemScreenFX(vp, rc.humans[i], rc, this.t);
    TEXT_MIRROR = false; if (rc.mirror) { fbFlipX(vp.x0, vp.y0, vp.w, vp.h); }   // mirror mode: flip the picture
  }
  this.r.self = null;
  OX = 0; OY = 0;                            // screen coordinates for the dividers / HUD
  if (rc.humans.length >= 2) { fillRect(0, views[0].h, FBW, H - 2 * views[0].h, pk([10, 8, 24])); }      // dividers
  if (rc.humans.length >= 3) { fillRect(VIEW_QUAD[0].w, 0, FBW - 2 * VIEW_QUAD[0].w, H, pk([10, 8, 24])); }
  if (rc.humans.length === 3) { this.drawQuadMap(rc, VIEW_QUAD[3]); }    // 3 players: the map in the spare quarter
  OX = this.hotOX; OY = this.hotOY;
  if (st === "race") {
    var layW = W, layOX = OX, layOY = OY;
    W = FBW; OX = 0; OY = 0;                 // the HUD spans the full screen
    this.hotOY = 0; this.hotOX = 0;
    for (i = 0; i < rc.humans.length; i++) {
      if (rc.humans.length === 1) { this.drawHud(rc, 0); }
      else { this.drawHudSplit(rc, i, views[i]); }
    }
    if (rc.netWait) {                              // online: holding the start until everyone's loaded
      var nr = Net.clients.filter(function (c) { return c.readyId === rc.netId; }).length;
      darkenRect(0, H / 2 - 12, W, 22, 0.65);
      drawText("WAITING FOR PLAYERS TO LOAD... " + nr + "/" + Net.clients.length, W / 2, H / 2 - 8, [255, 230, 90], 1, "c");
      drawText("STARTS IN " + Math.max(0, Math.ceil(30 - (rc.netWaitT || 0))) + "S AT MOST", W / 2, H / 2 + 1, [200, 200, 235], 1, "c");
    }
    if (Net.role && (rc.netHost || rc.netClient)) {      // connection check: round trip, in ms
      var pg = rc.netHost ? Net.clients.reduce(function (a, c) { return Math.max(a, c.ping || 0); }, 0) : (Net.ping || 0);
      var stale = rc.netClient && Net.lastSnapAt && performance.now() - Net.lastSnapAt > 1500;
      if (rc.netClient) {                                  // updates arriving per second
        var nowS = performance.now();
        if (!rc.snapRateAt || nowS - rc.snapRateAt > 1000) { rc.snapRate = (rc.netSnapN || 0) - (rc.snapRate0 || 0); rc.snapRate0 = rc.netSnapN || 0; rc.snapRateAt = nowS; }
      }
      drawText(stale ? "CONNECTION LOST?" : "PING " + pg + "MS" + (rc.netClient ? " " + (rc.snapRate || 0) + "/S" : ""), 4, H - 8, stale || pg > 250 ? [255, 120, 120] : pg > 120 ? [255, 220, 120] : [150, 230, 150], 1);
    }
    if (rc.state === "intro" && !rc.paused) { this.hotOX = 0; this.addHot(0, 0, W, H, function () { self.tapped = true; }); }
    if (rc.paused) { this.hotOX = 0; this.hotOY = OY = (H - 160) >> 1; this.drawPause(); OY = 0; }
    else if (rc.waitPress && rc.state === "finish" && rc.finishT < 2.5) {   // victory lap
      if (Math.floor(this.t * 2) % 2 === 0) {
        darkenRect(0, H - 22, W, 12, 0.5);
        drawText(IS_TOUCH ? "TAP TO SEE RESULTS" : "PRESS ANY BUTTON FOR RESULTS", W / 2, H - 19, [255, 255, 255], 1, "c");
      }
      this.hotOX = 0;
      this.addHot(0, 0, W, H, function () { self.tapped = true; });
    }
    W = layW; OX = layOX; OY = layOY;
    return;
  }
  if (st === "placing") { this.drawPlacing(rc); }
  else if (st === "coins") { this.drawCoinReport(); }
  else if (st === "results") {
    this.drawResults(rc);
    if (rc.achievement) {                    // races-finished milestone
      darkenRect(0, 150, W, 10, 0.6);
      drawText("ACHIEVEMENT: " + rc.achievement, W / 2, 152, [255, 215, 60], 1, "c");
    }
  }
  else if (st === "standings") { this.drawStandings(); }
  else if (st === "rewards") { this.drawRewards(); return; }
  else if (st === "after") { this.drawAfter(); return; }
  else { this.drawTrophy(); }
  if (st === "trophy" && this.trophyMenu) {     // what next, after a cup
    var TI = this.trophyItems();
    darkenRect(60, 118, 120, 6 + TI.length * 14, 0.7);
    TI.forEach(function (t, n) {
      var y = 122 + n * 14, on = n === self.cursor;
      if (on) { darkenRect(62, y - 1, 116, 12, 0.6); }
      drawText((on ? "> " : "") + t + (on ? " <" : ""), W / 2, y + 2, on ? [255, 230, 90] : [200, 200, 230], 1, "c");
      self.addHot(60, y - 2, 120, 14, function () { self.cursor = n; self.trophyChoose(n); }, function () { self.cursor = n; });
    });
    return;
  }
  if (this.stT > 0.6) { this.addHot(0, 20, W, H - 20, function () { self.advance(); }); }   // tap to go on
};
Game.prototype.modeName = function () {
  for (var i = 0; i < MODES.length; i++) { if (MODES[i].id === this.mode) { return MODES[i].name; } }
  return "";
};
// ---- menu backgrounds: a fly-through of a random track (or the cup / track
// you're pointing at). Only one track fits in memory, so the next one is
// built a little each frame behind a still of the last one, then faded in.
var BG_MENUS = { chat: 1, pm: 1, type: 1, ghostpick: 1, rules: 1, invite: 1, binds: 1, gift: 1, profile: 1, name: 1, shop: 1, ach: 1, items: 1, kartstats: 1, trackrec: 1, online: 1, join: 1, lobby: 1, title: 1, players: 1, cc: 1, racers: 1, karts: 1, stats: 1, cups: 1, tracks: 1, arenas: 1 };
Game.prototype.bgWant = function () {
  var st = this.state;
  if (st === "cups") { return CUPS[this.cursor].tracks; }
  if (st === "tracks") { return [CUPS[this.cupSel].tracks[this.cursor]]; }
  if (st === "arenas") { return [ARENAS[this.cursor]]; }
  return null;                                  // anything
};
var BG_OUT = 0.45, BG_IN = 0.6;                 // fade out / in (seconds)
Game.prototype.bgStep = function (dt) {
  // (any screen showing the fly-through keeps it going - otherwise a screen change mid-fade left it black)
  var shown = BG_MENUS[this.state] || (this.bgSeen !== undefined && this.t - this.bgSeen < 0.5);
  if (!shown || this.boot || !this.track) { return; }
  if (this.state === "race" || this.state === "loading" || (this.race && this.race.track === this.track && !BG_MENUS[this.state])) { return; }   // never swap the track out from under a race (but back in the menus, an old race's track is fair game)
  var tr = this.track, want = this.bgWant();
  if (this.bgBuild && !tr.ready) {              // dark: building the next one
    if (want && want.indexOf(tr.themeIdx) < 0) { this.track = new Track(want[0]); this.r = null; return; }
    var t0 = performance.now();
    do { tr.build(); } while (!tr.ready && performance.now() - t0 < 11);
    if (tr.ready) {
      this.bgBuild = false; this.r = new Renderer(tr);
      this.attract = Math.random() * tr.N; this.attAng = tr.ang[Math.floor(this.attract) % tr.N];
      this.bgFade = 1; this.bgT = 0;
    }
    return;
  }
  if (!tr.ready || !this.r) { return; }
  if (this.bgPending >= 0) {                    // fading out, still moving
    this.bgOutT = (this.bgOutT || 0) + dt;
    if (want && want.indexOf(this.bgPending) < 0) { this.bgPending = want.indexOf(tr.themeIdx) >= 0 ? -1 : want[0]; }
    if (this.bgPending >= 0 && this.bgOutT >= BG_OUT) {   // dark now: swap tracks
      this.track = new Track(this.bgPending); this.r = null;
      this.bgPending = -1; this.bgBuild = true;
    }
    if (this.bgPending < 0 && !this.bgBuild) { this.bgFade = Math.min(1, this.bgOutT / BG_OUT); this.bgOutT = 0; }
    return;
  }
  this.bgT = (this.bgT || 0) + dt;
  this.bgFade = Math.max(0, (this.bgFade || 0) - dt / BG_IN);
  var cur = tr.themeIdx, next = -1;
  if (want) {
    var k = want.indexOf(cur);
    if (k < 0) { next = want[0]; }
    else if (want.length > 1 && this.bgT > 6) { next = want[(k + 1) % want.length]; }
  } else if (this.bgT > 9 || tr.theme.arena) {
    var pool = [];
    CUPS.forEach(function (c) { c.tracks.forEach(function (t) { if (t !== cur) { pool.push(t); } }); });
    next = pool[Math.floor(Math.random() * pool.length)];
  }
  if (next >= 0 && next !== cur) {             // start fading out from wherever the fade-in got to
    this.bgPending = next; this.bgOutT = (this.bgFade || 0) * BG_OUT;
  }
};
// how dark the fly-through is right now (0 = clear, 1 = black)
Game.prototype.bgDark = function () {
  if (this.bgBuild || !this.r || !this.track.ready) { return 1; }
  if (this.bgPending >= 0) { return Math.min(1, (this.bgOutT || 0) / BG_OUT); }
  return Math.max(0, Math.min(1, this.bgFade || 0));
};
Game.prototype.drawAttract = function (vp) {
  vp = vp || VIEW_FULL[0];
  this.bgSeen = this.t;
  var tr = this.track, i, xx, yy;
  var x0 = Math.max(0, vp.x0), y0 = Math.max(0, vp.y0), x1 = Math.min(FBW, vp.x0 + vp.w), y1 = Math.min(H, vp.y0 + vp.h);
  var dark = this.bgDark(), bgc = pk([8, 6, 20]);
  if (dark >= 1) {                              // between tracks: dark
    for (yy = y0; yy < y1; yy++) { for (xx = x0, i = yy * FBW + x0; xx < x1; xx++, i++) { fb[i] = bgc; } }
    return;
  }
  if (tr.theme.arena) {                         // arenas: a slow circle round the outside, looking in
    // (up high and looking down over the walls, so you see into it rather than the back of a wall)
    var A = tr.theme.arena, th0 = this.t * 0.12;
    var vpA = { x0: vp.x0, y0: vp.y0, w: vp.w, h: vp.h, horizon: vp.y0 + Math.round(vp.h * 0.16), focal: vp.focal, key: vp.key };
    CAM_H = 70;
    var orb = (A.view || 580) * 0.57;
    this.r.world(vpA, A.cx + Math.cos(th0) * orb, A.cy + Math.sin(th0) * orb, th0 + Math.PI, null, this.t);
    CAM_H = 18;
  } else {
    // glide smoothly between path points (snapping from one to the next made everything judder)
    var at0 = ((this.attract % tr.N) + tr.N) % tr.N, fr = at0 - Math.floor(at0);
    i = Math.floor(at0) % tr.N;
    var i2 = (i + 1) % tr.N, ax = tr.px[i] + (tr.px[i2] - tr.px[i]) * fr, ay = tr.py[i] + (tr.py[i2] - tr.py[i]) * fr;
    var adt = Math.min(0.1, Math.max(0, this.t - (this.attT || this.t))); this.attT = this.t;
    this.attAng += wrap(tr.ang[(i + 10) % tr.N] - this.attAng) * Math.min(1, adt * 3);   // (by time, not by frame)
    this.r.world(vp, ax - Math.cos(this.attAng) * 30,
                 ay - Math.sin(this.attAng) * 30, this.attAng, null, this.t);
  }
  setClip(0, 0, FBW, H);
  if (dark > 0) {                               // fading out / in
    var e = dark * dark * (3 - 2 * dark), b = Math.round((1 - e) * 256);
    for (yy = y0; yy < y1; yy++) for (xx = x0, i = yy * FBW + x0; xx < x1; xx++, i++) {
      var p = fb[i];
      fb[i] = 0xff000000 | ((((p & 0xff0000) * b) >>> 8) & 0xff0000) |
              ((((p & 0xff00) * b) >>> 8) & 0xff00) | ((((p & 0xff) * b) >>> 8) & 0xff);
    }
  }
};
// menu words with a thick dark outline and a drop shadow: they read over any track, no boxes needed
function outlText(s, x, y, col, size, align) {     // (the font's own outline, plus a drop shadow under it)
  drawText(s, x + 1, y + (size > 1 ? 2 : 1), [16, 12, 36], size, align);
  drawText(s, x, y, col, size, align);
}
Game.prototype.drawLogo = function () {
  var hue = [[255, 90, 90], [255, 200, 60], [120, 230, 90], [80, 200, 255]];
  var title = "PIXEL KART GP", x = W / 2 - (textW(title, 3) >> 1);
  for (var n = 0; n < title.length; n++) {
    outlText(title.charAt(n), x + n * 12,
             8 + Math.round(2 * Math.sin(this.t * 4 + n * 0.6)),
             hue[(n + Math.floor(this.t * 4)) % 4], 3);
  }
};
// a vertical menu of big options (title / players / cc)
Game.prototype.drawList = function (labels, cols, y0, gap, size) {
  var self = this;
  labels.forEach(function (o, i) {
    var on = i === self.cursor, y = y0 + i * gap;
    outlText(o, W / 2, y, on ? cols[i] : [235, 235, 250], size, "c");
    if (on) {                                                    // arrows either side, nudging in and out
      var hw = Math.round(textW(o, size) / 2), aw = textW(">", size), gp = 3 * size, bob = Math.round(Math.sin(self.t * 6) * 1.5);
      outlText(">", W / 2 - hw - gp - aw + bob, y, cols[i], size);       // the same gap both sides
      outlText("<", W / 2 + hw + gp - bob, y, cols[i], size);
    }
    self.rowHot(i, 30, y - Math.max(1, (gap - 5 * size) >> 1), 180, gap, true);
  });
};
Game.prototype.drawTitle = function () {
  this.drawAttract();
  this.drawLogo();
  this.drawList(MAIN_MENU.map(function (m) { return m.name; }), MAIN_MENU.map(function (m) { return m.col; }), 50, 18, 2);
  outlText((MAIN_MENU[this.cursor] || MAIN_MENU[0]).info, W / 2, 128, [255, 255, 255], 1, "c");
  if (!hasFocus) {
    outlText(IS_TOUCH ? "TAP A MODE" : "CLICK OR PRESS ENTER", W / 2, 146,
             [255, 120, 120], 1, "c");
  } else if (Math.floor(this.t * 2) % 2 === 0) {
    outlText(IS_TOUCH ? "TAP A MODE" : "UP/DOWN + " + K_OK + ", OR CLICK", W / 2, 146,
             [255, 255, 255], 1, "c");
  }
  outlText("V" + BUILD, W - 3, H - 9, [200, 200, 230], 1, "r");   // version (online players must match)
};
// SINGLE PLAYER / MULTIPLAYER: the modes behind each door
Game.prototype.drawModeMenu = function (title, L) {
  var self = this;
  this.drawAttract();
  outlText(title, W / 2, 12, [255, 230, 120], 2, "c");
  this.backButton(function () { self.goBack(); });
  this.drawList(L.map(function (m) { return m.name; }), L.map(function (m) { return m.col; }), 38, 17, 2);
  outlText((L[this.cursor] || L[0]).info, W / 2, 44 + L.length * 17, [255, 255, 255], 1, "c");
  if (this.buyMsgT > 0) { outlText("CONNECT A CONTROLLER FOR 2 PLAYERS", W / 2, 136, [255, 120, 120], 1, "c"); }
};
Game.prototype.drawSingle = function () { this.drawModeMenu("SINGLE PLAYER", MODES); };
Game.prototype.drawMulti = function () { this.drawModeMenu("MULTIPLAYER", MULTI_MENU); };
Game.prototype.menuBg = function (title, col, dim, noWorld) {
  if (noWorld) {                                // your garage theme behind it (a preview window draws the track)
    OX = 0; OY = 0;
    var Sg = profLoad();
    garagePaint(Sg.theme || "garage", this.t);
  } else { this.drawAttract(); }
  OX = this.hotOX; OY = this.hotOY;
  if (dim !== 0) { darkenRect(0, 0, W, H, dim === undefined ? 0.5 : dim); }
  (dim === 0 ? outlText : drawText)(title, W / 2, 8, col || [255, 230, 90], 2, "c");
  var self = this;
  this.backButton(function () { self.goBack(); });
};
Game.prototype.drawPlayers = function () {
  this.menuBg(this.modeName(), null, 0);
  var mx = this.maxPlayers(), cols = [];
  for (var n = 0; n < 4; n++) { cols.push(n < mx ? [255, 230, 90] : [120, 110, 150]); }
  this.drawList(["1 PLAYER", "2 PLAYERS", "3 PLAYERS", "4 PLAYERS"], cols, 40, 18, 2);
  outlText(this.buyMsgT > 0 ? "CONNECT MORE CONTROLLERS FOR THAT" :
           IS_TOUCH ? "MORE PLAYERS: 1 CONTROLLER EACH (YOU USE THE SCREEN)" :
           "KEYBOARD: 2 PLAYERS (WASD + ARROWS), +1 PER CONTROLLER",
           W / 2, 120, this.buyMsgT > 0 ? [255, 120, 120] : [255, 255, 255], 1, "c");
  outlText(mx + " PLAYER" + (mx > 1 ? "S" : "") + " READY NOW", W / 2, 132, [200, 200, 230], 1, "c");
};
Game.prototype.drawCC = function () {
  this.menuBg(this.modeName(), null, 0);
  outlText("CHOOSE ENGINE CLASS", W / 2, 30, [255, 255, 255], 1, "c");
  var ml = mirrorLocked();
  this.drawList(CCS.map(function (c) { return c.mirror && ml ? "MIRROR (LOCKED)" : c.name; }),
                CCS.map(function (c) { return c.mirror && ml ? [110, 100, 140] : c.col; }), 46, 20, 2);
  outlText(["RELAXED - SLOWER KARTS, EASIER CPUS", "QUICKER KARTS, SHARPER CPUS",
            "FULL SPEED, TOUGHEST CPUS", ml ? "WIN EVERY CUP AT 150CC TO OPEN" : "150CC WITH EVERY TRACK FLIPPED"][this.cursor] || "",
           W / 2, 132, this.cursor === 3 && ml && this.buyMsgT > 0 ? [255, 120, 120] : [220, 220, 255], 1, "c");
};
Game.prototype.drawStats = function (cls, x, y) {   // four little bars
  for (var s = 0; s < 4; s++) {
    drawText(STAT_NAMES[s], x, y + s * 8, [200, 200, 230], 1);
    for (var b = 0; b < 5; b++) {
      fillRect(x + 28 + b * 6, y + s * 8, 5, 5,
               pk(b < cls.bars[s] ? [120, 230, 120] : [60, 60, 90]));
    }
  }
};
// drivers: every character on one screen (4 x 2 grid)
Game.prototype.drawRacers = function () {
  var self = this, np = this.players, multi = np > 1;
  this.menuBg(multi ? "CHOOSE DRIVERS" : "CHOOSE YOUR DRIVER");
  var cw = 54, ch = 50, gx = (240 - 4 * cw) / 2 + 1, gy = 25;
  RACERS.forEach(function (racer, ri) {
    var x = gx + (ri % 4) * cw, y = gy + Math.floor(ri / 4) * ch, on = [];
    for (var a = 0; a < np; a++) { if (self.sel[a] === ri) { on.push(a); } }
    if (on.length) {                       // a frame in each picker's colour
      var sw = (cw - 2) / on.length;
      on.forEach(function (a, n) { fillRect(x + Math.round(n * sw), y, Math.ceil(sw), ch - 2, pk(PLAYER_COLS[a])); });
    }
    fillRect(x + 1, y + 1, cw - 4, ch - 4, pk(on.length ? [44, 38, 92] : [26, 22, 58]));
    var spin = on.length ? Math.PI + self.t * 1.6 : Math.PI + 0.5;
    var tf = kartFrames(racer[1])[kartFrameIndex(spin)];
    blit(tf, x + cw / 2 - 1, y + 30, 1.25, false, 0);
    drawText(racer[0], x + cw / 2 - 1, y + 37, racer[1], 1, "c");
    if (multi && on.length) { drawText(on.map(function (a) { return "P" + (a + 1); }).join(""), x + 4, y + 4, [255, 255, 255], 1); }
    self.addHot(x, y, cw - 2, ch - 2, function () {
      if (self.takenBy(ri, 0)) { return; }
      if (self.sel[0] === ri && !multi) { self.toKarts(); } else { self.sel[0] = ri; }
    }, function () { if (!self.takenBy(ri, 0)) { self.sel[0] = ri; } });
  });
  var r1 = RACERS[this.sel[0]];
  if (!multi) {
    drawText("USUAL KART: " + KARTS.filter(function (k) { return k.id === r1[2]; })[0].name,
             W / 2, 128, [220, 220, 255], 1, "c");
  } else if (IS_TOUCH) { drawText("P1: SCREEN    OTHERS: CONTROLLERS", W / 2, 128, [255, 240, 160], 1, "c"); }
  else { drawText(np > 2 ? "P1 WASD  P2 ARROWS  P3+ PADS" : "P1: WASD     P2: ARROWS", W / 2, 128, [255, 240, 160], 1, "c"); }
  this.button(W / 2 - 30, 143, 60, "NEXT", [90, 240, 110], function () { self.toKarts(); });
};
// karts: pick a body for your driver (sets the weight class + stats)
// 3-4 players: a small panel each
Game.prototype.drawKartsQuad = function () {
  var self = this;
  this.menuBg("CHOOSE KARTS");
  for (var i = 0; i < this.players; i++) {
    (function (pi) {
      var cx = pi % 2 ? 180 : 60, y0 = 22 + Math.floor(pi / 2) * 60, racer = RACERS[self.sel[pi]];
      var kid = self.kartSel[pi], cls = CLASSES[kid], kd = KARTS.filter(function (k) { return k.id === kid; })[0];
      darkenRect(cx - 58, y0, 116, 57, 0.35);
      fillRect(cx - 58, y0, 116, 1, pk(PLAYER_COLS[pi]));
      drawText("P" + (pi + 1) + " " + racer[0], cx, y0 + 3, PLAYER_COLS[pi], 1, "c");
      var rv = self.reveal && self.reveal.pi === pi ? self.reveal : null;
      var own = kartOwned(kid), mystery = kd.cost && (!own || (rv && rv.t < 0.55));
      var tfs = kartFrames(racer[1], cls.model), tf = tfs[kartFrameIndex(Math.PI + Math.sin(self.t + pi) * 1.2, tfs.n)];
      if (mystery) { tf = silhouette(tf); }
      var ks = 1.5 * cls.size;
      blit(tf, cx, y0 + 34 + (KSPR_H - KGY) * ks, ks, false, 0);
      if (rv) { self.drawReveal(cx, y0 + 34, ks); }
      if (mystery) { drawText("???", cx - 12, y0 + 46, [255, 220, 90], 1, "c"); drawAmt(cx - 4, y0 + 46, kd.cost, 0, "l", [255, 220, 90]); }
      else { drawText(kd.name, cx, y0 + 46, [255, 255, 255], 1, "c"); }
      drawText("<", cx - 46, y0 + 22, [255, 255, 255], 2, "c");
      drawText(">", cx + 46, y0 + 22, [255, 255, 255], 2, "c");
      self.addHot(cx - 58, y0 + 10, 30, 36, function () { self.stepKart(pi, -1); });
      self.addHot(cx + 28, y0 + 10, 30, 36, function () { self.stepKart(pi, 1); });
    })(i);
  }
  if (this.buyMsgT > 0) { drawText("NOT ENOUGH COINS IN THE BANK", W / 2, 136, [255, 120, 120], 1, "c"); }
  this.button(W / 2 - 30, 145, 60, "NEXT", [90, 240, 110], function () { self.afterKarts(); });
  if (this.buyAsk) { this.hot = []; this.drawBuyAsk(); }
};
// 3 players: the spare quarter shows the whole track with everyone on it
Game.prototype.drawQuadMap = function (rc, vp) {
  fillRect(vp.x0, vp.y0, vp.w, vp.h, pk([14, 12, 34]));
  var tr = this.track, s = Math.min(vp.w - 8, vp.h - 8) / 48, ox = vp.x0 + (vp.w - 48 * s) / 2, oy = vp.y0 + (vp.h - 48 * s) / 2;
  var road = pk([200, 200, 220]);
  for (var y = 0; y < 48; y++) {
    for (var x = 0; x < 48; x++) {
      if (tr.mini[y * 48 + x]) { fillRect(Math.floor(ox + x * s), Math.floor(oy + y * s), Math.ceil(s), Math.ceil(s), road); }
    }
  }
  var ms = tr.miniScale / s;
  for (var i = 0; i < rc.karts.length; i++) {
    var k = rc.karts[i], px = Math.floor(ox + k.x / ms), py = Math.floor(oy + k.y / ms);
    if (k.player >= 0) { fillRect(px - 2, py - 2, 5, 5, pk([255, 255, 255])); fillRect(px - 1, py - 1, 3, 3, pk(PLAYER_COLS[k.player])); }
    else { fillRect(px - 1, py - 1, 2, 2, pk(k.color)); }
  }
  drawText("MAP", vp.x0 + 4, vp.y0 + 3, [150, 150, 190], 1);
};
Game.prototype.drawKarts = function () {
  var self = this, two = this.players === 2, i;
  if (this.players > 2) { this.drawKartsQuad(); return; }
  this.menuBg(two ? "CHOOSE KARTS" : "CHOOSE YOUR KART");
  for (i = 0; i < this.players; i++) {
    (function (pi) {
      var cx = two ? (pi === 0 ? 62 : 178) : W / 2, racer = RACERS[self.sel[pi]];
      var kid = self.kartSel[pi], cls = CLASSES[kid];
      var kd = KARTS.filter(function (k) { return k.id === kid; })[0];
      drawText((two ? "P" + (pi + 1) + " " : "") + racer[0], cx, 26, racer[1], 1, "c");
      var rv = self.reveal && self.reveal.pi === pi ? self.reveal : null;
      var own = kartOwned(kid), mystery = kd.cost && (!own || (rv && rv.t < 0.55));
      var showM = cls.lightsModel && Math.floor(self.t / 1.4) % 2 ? cls.lightsModel :   // lights pop up and down
                  cls.gallop && Math.floor(self.t * 5) % 2 ? cls.gallop : cls.model;      // the horse trots on the spot
      var tfs = kartFrames(racer[1], showM), tf = tfs[kartFrameIndex(Math.PI + Math.sin(self.t + pi) * 1.2, tfs.n)];
      if (mystery) { tf = silhouette(tf); }               // a locked kart is a mystery shape
      var ks = 2.3 * cls.size;
      var shake = rv && rv.t < 0.55 ? Math.round(Math.sin(rv.t * 70) * 2 * rv.t / 0.55) : 0;
      blit(tf, cx + shake, 72 + (KSPR_H - KGY) * ks, ks, false, 0);
      if (rv) { self.drawReveal(cx, 72, ks); }
      if (rv && rv.t < 1.3) {
        // name + stats stay hidden until the smoke has cleared
      } else if (rv) {
        var pop = Math.min(1, (rv.t - 1.3) / 0.15);
        drawText(kd.name, cx, 78 - Math.round((1 - pop) * 5), [255, 255, 255], 2, "c");
        drawText("UNLOCKED!", cx, 91, Math.floor(rv.t * 8) % 2 ? [255, 230, 90] : [255, 255, 255], 1, "c");
        self.drawStats(cls, cx - 30, 101);
      } else if (mystery) {
        drawText("???", cx, 78, [255, 255, 255], 2, "c");
        drawText("MYSTERY - " + kd.cost + " COINS - BANK " + (statsLoad().bank || 0), cx, 91,
                 self.buyMsgT > 0 ? [255, 90, 90] : [255, 220, 90], 1, "c");
        for (var sq = 0; sq < 4; sq++) {
          drawText(STAT_NAMES[sq], cx - 30, 101 + sq * 8, [200, 200, 230], 1);
          drawText("? ? ? ? ?", cx - 2, 101 + sq * 8, [120, 120, 160], 1);
        }
        drawText("PRESS NEXT TO BUY", cx, 135, [200, 200, 235], 1, "c");
      } else {
        drawText(kd.name, cx, 78, [255, 255, 255], 2, "c");
        drawText(cls.label + (kid === racer[2] ? " - USUAL" : "") +
                 (kd.cost && (TEST_UNLOCKS || kd.test) ? " - TEST UNLOCK" : ""), cx, 91, [230, 230, 255], 1, "c");
        self.drawStats(cls, cx - 30, 101);
      }
      drawText("<", cx - 44, 48, [255, 255, 255], 3, "c");
      drawText(">", cx + 44, 48, [255, 255, 255], 3, "c");
      self.addHot(cx - 60, 32, 34, 44, function () { self.stepKart(pi, -1); });
      self.addHot(cx + 26, 32, 34, 44, function () { self.stepKart(pi, 1); });
    })(i);
  }
  this.button(W / 2 - 30, 145, 60, "NEXT", [90, 240, 110], function () { self.afterKarts(); });
  if (this.buyAsk) { this.hot = []; this.drawBuyAsk(); }
};
// ---- stats
Game.prototype.recordStats = function (res) {
  var S = statsLoad(), rc = this.race, self = this;
  rc.humans.forEach(function (k) {
    var place = -1;
    for (var j = 0; j < res.length; j++) { if (res[j][0] === k) { place = j; } }
    statsAdd(S, "races", 1);
    statsAdd(S, "m_" + self.mode, 1);
    if (k.finished && !rc.demo) {                    // this track's bests: place (races) and lap (any mode)
      S.trk = S.trk || {}; var tb = S.trk[self.trackIdx] || (S.trk[self.trackIdx] = {});
      if (self.mode !== "tt" && res.length > 1 && place >= 0 && (tb.p === undefined || place < tb.p)) { tb.p = place; }
      if (k.bestLap && (!tb.l || k.bestLap < tb.l)) { tb.l = Math.round(k.bestLap * 100) / 100; }
    }
    if (self.mode !== "tt" && res.length > 1) {
      if (place === 0) { statsAdd(S, self.mode === "battle" ? "battleWins" : "wins", 1); }
      if (self.mode !== "battle" && place >= 0 && place < 3) { statsAdd(S, "podiums", 1); }
    }
    if (k === rc.humans[0]) {                     // XP: more for a better place
      var xp = self.mode === "tt" ? 15 : self.mode === "battle" ? (place === 0 ? 50 : 20) :
               20 + Math.max(0, 7 - place) * 5;
      addXP(S, xp); self.lastXP = xp;
    }
    statsAdd(S, "items", k.nItems || 0); statsAdd(S, "hits", k.nHits || 0);
    statsAdd(S, "falls", k.nFalls || 0); statsAdd(S, "coins", k.nCoins || 0);
    statsAdd(S, "orange", k.nOrange || 0); statsAdd(S, "a10", k.nA10 || 0);
    if (Net.role) { statsAdd(S, "online", 1); }
    S.itemLog = S.itemLog || {};                 // the item collection: found / used / hits
    for (var it in (k.ilog || {})) {
      var have = S.itemLog[it] || (S.itemLog[it] = [0, 0, 0]);
      for (var q = 0; q < 3; q++) { have[q] += k.ilog[it][q]; }
    }
    if (self.mode === "gp" || self.mode === "vs") {     // kart records: races + wins
      S.kartWL = S.kartWL || {}; var kw = self.kartSel[k.player] || "medium", wl = S.kartWL[kw] || (S.kartWL[kw] = [0, 0]);
      wl[0]++; if (place === 0) { wl[1]++; }
    }
    S.chars = S.chars || {}; S.chars[k.name] = (S.chars[k.name] || 0) + 1;
    S.karts = S.karts || {}; var kn = self.kartSel[k.player] || "medium";
    S.karts[kn] = (S.karts[kn] || 0) + 1;
  });
  statsSave(S);
  netFriendResults(rc);                          // online: wins / losses against friends
};
Game.prototype.recordCup = function () {
  var S = statsLoad(), order = this.cupOrder(), best = 99;
  for (var i = 0; i < this.players; i++) { best = Math.min(best, order.indexOf(this.sel[i])); }
  S.cups = S.cups || {};
  var key = this.cup.cup + "_" + this.cc, old = S.cups[key];
  if (old === undefined || best < old) { S.cups[key] = best; }
  var pts = 0;                                  // the best human's points
  for (i = 0; i < this.players; i++) {
    if (order.indexOf(this.sel[i]) === best) { pts = Math.max(pts, this.cup.pts[this.sel[i]]); }
  }
  var rank = cupRankOf(pts), ob;
  this.cupRankNow = rank;
  S.cupRank = S.cupRank || {}; ob = S.cupRank[key];
  if (!ob || best < ob.p || (best === ob.p && rank < ob.r)) { S.cupRank[key] = { p: best, r: rank }; }
  if (best === 0) { statsAdd(S, "cupWins", 1); }
  if (rank === 0) { statsAdd(S, "star3", 1); }
  addXP(S, best === 0 ? 100 : 60);                // a whole cup: bonus XP
  statsSave(S);
};
function topKey(o) {
  var best = null;
  for (var k in o) { if (best === null || o[k] > o[best]) { best = k; } }
  return best;
}
Game.prototype.drawStatsPage = function () {
  var S = statsLoad(), self = this;
  this.garageBg("STATS", [150, 240, 170]);
  var fav = topKey(S.chars || {}), favK = topKey(S.karts || {});
  var favKN = favK ? KARTS.filter(function (k) { return k.id === favK; })[0].name : "-";
  var rows = [["RACES PLAYED", S.races || 0], ["RACE WINS", S.wins || 0],
    ["PODIUMS - TOP 3", S.podiums || 0], ["CUPS WON", S.cupWins || 0],
    ["BATTLES WON", S.battleWins || 0], ["ITEMS USED", S.items || 0],
    ["ITEM HITS", S.hits || 0], ["COINS GRABBED", S.coins || 0],
    ["FALLS OFF TRACK", S.falls || 0], ["COIN BANK", S.bank || 0], ["FAVOURITE DRIVER", fav || "-"],
    ["FAVOURITE KART", favKN]];
  rows.unshift(["LEVEL", levelOf(S.xp || 0).lv]);
  darkenRect(6, 22, 228, 66, 0.6);
  rows.forEach(function (r, n) {                 // two columns
    var col = n < 7 ? 0 : 1, y = 25 + (n % 7) * 9, x = col ? 122 : 10;
    drawText(r[0], x, y, [200, 200, 235], 1);
    drawText(String(r[1]).slice(0, 10), x + (col ? 108 : 104), y, [255, 240, 160], 1, "r");
  });
  // best cup finish per cup (any engine class): a little trophy each, in two rows
  darkenRect(6, 92, 228, 60, 0.6);
  CUPS.forEach(function (cup, c) {
    var best = 99, per = Math.ceil(CUPS.length / 2);
    for (var cc = 0; cc < 3; cc++) { var v = S.cups && S.cups[c + "_" + cc]; if (v !== undefined) { best = Math.min(best, v); } }
    var x = W / 2 + ((c % per) - (per - 1) / 2) * Math.min(52, 222 / per), y = 106 + Math.floor(c / per) * 28;
    if (best < 3) { blit(trophySprite([[255, 205, 40], [205, 210, 225], [205, 130, 60]][best]), x, y + 8, 1.4, false, 0); }
    else { fillRect(x - 5, y - 6, 10, 13, pk([50, 46, 80])); }
    drawText(cup.name.split(" ")[0], x, y + 10, cup.col, 1, "c");
  });
  this.addHot(0, 20, W, 140, function () { self.garageBack(); });
};
Game.prototype.drawPreview = function (idx, x0, y0, size) {
  var th = THEMES[idx], s = size / (th.map || 1024), i, x, y;
  fillRect(x0 - 1, y0 - 1, size + 2, size + 2, pk([240, 240, 255]));
  fillRect(x0, y0, size, size, pk(th.space ? [8, 4, 22] : th.voidAll ? voidColor(th.voidStyle, 0, 0, 99) : th.groundB));
  if (th.arena) {                                  // arena floor shape (zoomed in on the arena)
    var vw = th.arena.view || 580; s = size / vw; var ox0 = 512 - vw / 2;
    var fl = pk(th.road), kb = pk(th.kerbA), WSp = arenaWallSegs(th.arena), wc = pk([236, 236, 236]), gr = pk(th.groundB);
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        var wx = (x + 0.5) / s + ox0, wy = (y + 0.5) / s + ox0, onW = false;
        for (i = 0; i < WSp.length && !onW; i++) { if (segDist(wx, wy, WSp[i]) < 0.9 / s) { onW = true; } }
        if (onW) { fillRect(x0 + x, y0 + y, 1, 1, wc); continue; }
        if (th.arena.outline && !pointInPoly(wx, wy, th.arena.outline)) { fillRect(x0 + x, y0 + y, 1, 1, gr); continue; }
        var d = arenaDepthOf(th.arena, wx, wy);
        if (d > 0) { fillRect(x0 + x, y0 + y, 1, 1, d < 14 && !th.arena.outline ? kb : fl); }
      }
    }
    for (i = 0; i < th.arena.blocks.length; i++) {
      var b = th.arena.blocks[i];
      fillRect(x0 + (((b[0] - ox0) * s) | 0) - 1, y0 + (((b[1] - ox0) * s) | 0) - 1, 2, 2, pk([60, 40, 30]));
    }
    (th.arena.warps || []).forEach(function (w) {     // warp pads: a purple dot at each end
      w.forEach(function (e) { fillRect(x0 + (((e[0] - ox0) * s) | 0) - 1, y0 + (((e[1] - ox0) * s) | 0) - 1, 3, 3, pk([170, 110, 255])); });
    });
    (th.arena.jumps || []).concat((th.arena.pads || []).filter(function (p) { return p.kind === "jump"; })).forEach(function (r) {   // jumps: an orange dash pointing the way they go
      var ra = r.a * Math.PI / 180;
      for (var u = 0; u <= r.len + 20; u += 4) {
        var rx = r.x + Math.cos(ra) * u, ry = r.y + Math.sin(ra) * u;
        fillRect(x0 + (((rx - ox0) * s) | 0), y0 + (((ry - ox0) * s) | 0), 1, 1, pk(u > r.len ? [255, 240, 160] : [240, 110, 30]));
      }
    });
    return;
  }
  var pts = PREVIEWS[idx], road = pk(th.road), dot = size > 40 ? 2 : 1;
  for (i = 0; i < pts.length; i++) {
    fillRect(x0 + ((pts[i][0] * s) | 0), y0 + ((pts[i][1] * s) | 0), dot, dot, road);
  }
  fillRect(x0 + ((pts[0][0] * s) | 0) - 1, y0 + ((pts[0][1] * s) | 0) - 1,
           3, 3, pk([255, 255, 255]));
};
// Cup select: a grid of small cup boxes on the left; on the right the
// highlighted cup's box: a fly-through preview of each of its tracks in
// turn, with the track list under it.
var CUP_PREVIEW = { x0: 0, y0: 0, w: 132, h: 50, horizon: 16, focal: 66 };
Game.prototype.drawCups = function () {
  var self = this, nC = CUPS.length, gp = this.mode === "gp";
  this.menuBg("CHOOSE A CUP", null, 0.6, true);
  // ---- left: two pages of 6 cup tiles (tabs on top, swipe or arrows to flip)
  var cw = 29, ch = 36, gx = 4, gy = 37, gp2 = 4, page = Math.floor(this.cursor / CUP_PAGE), pages = Math.ceil(nC / CUP_PAGE);
  for (var pg = 0; pg < pages; pg++) {
    var tw = pages > 2 ? Math.floor(96 / pages) - 2 : 46;        // (three or more pages: narrower tabs, so they all fit left of the preview)
    var tx = gx + pg * (tw + 2), on = pg === page, lab = (pages > 2 ? "" : "CUPS ") + (pg * CUP_PAGE + 1) + "-" + Math.min(nC, (pg + 1) * CUP_PAGE);
    fillRect(tx, 24, tw, 10, pk(on ? [255, 230, 90] : [60, 58, 96]));
    fillRect(tx + 1, 25, tw - 2, on ? 9 : 8, pk(on ? [44, 40, 92] : [26, 24, 52]));
    drawText(lab, tx + tw / 2, 27, on ? [255, 240, 160] : [150, 150, 190], 1, "c");
    (function (pgN) {
      self.addHot(tx, 23, tw, 12, function () { if (Math.floor(self.cursor / CUP_PAGE) !== pgN) { self.cursor = pgN * CUP_PAGE; self.cupSel = self.cursor; } });
    })(pg);
  }
  CUPS.forEach(function (cup, c) {
    if (Math.floor(c / CUP_PAGE) !== page) { return; }
    var k = c % CUP_PAGE, x0 = gx + (k % CUP_COLS) * (cw + gp2), y0 = gy + Math.floor(k / CUP_COLS) * (ch + gp2), on = c === self.cursor;
    var bob = on ? Math.round(Math.sin(self.t * 4)) : 0, locked = cupLocked(c);
    fillRect(x0 - 1, y0 - 1, cw + 2, ch + 2, pk(on ? cup.col : [70, 70, 100]));
    fillRect(x0, y0, cw, ch, pk(on ? shade(cup.col, 0.3) : [28, 26, 56]));
    var ic = CUP_ICONS[c], isc = Math.min(1, 16 / Math.max(ic.w, ic.h));
    var bb = gp && !locked ? cupBest(c, self.cc) : null, hasT = bb && bb.p < 3;
    blit(ic, x0 + (hasT ? cw / 2 + 5 : cw / 2), y0 + 4 + ic.h * isc + bob, isc, false, 0);   // (moves over for a trophy)
    if (locked) {                                  // locked: a padlock, and what opens it
      darkenRect(x0, y0, cw, ch, 0.55);
      blit(LOCK_ICON, x0 + cw / 2, y0 + 19, 1, false, 0);
      if (cup.lockBy !== undefined) {
        drawText("WIN", x0 + cw / 2, y0 + 23, [255, 200, 120], 1, "c");
        drawText(CUPS[cup.lockBy].name.split(" ")[0], x0 + cw / 2, y0 + 30, [255, 200, 120], 1, "c");
      }
    } else if (gp) {
      if (hasT) { blit(PLACE_MINI[bb.p], x0 + 7, y0 + 12, 1, false, 0); }   // your best trophy, top left
      if (bb && bb.r >= 0) {                       // the rank along the bottom: 3 stars (lit for what you got), or a letter
        if (bb.r <= 2) { for (var st2 = 0; st2 < 3; st2++) { blit(st2 < 3 - bb.r ? RANK_STAR : RANK_STAR_DIM, x0 + cw / 2 - 9 + st2 * 9, y0 + ch - 2, 1, false, 0); } }
        else { drawText("RANK " + RANK_NAMES[bb.r], x0 + cw / 2, y0 + ch - 8, [255, 240, 160], 1, "c"); }
      } else if (!bb) { drawText("NEW", x0 + cw / 2, y0 + ch - 8, [140, 140, 180], 1, "c"); }
    }
    self.addHot(x0, y0, cw, ch, function () {
      if (self.cursor === c) { self.openCup(c); }            // tapped again: open it
      else { self.cursor = c; self.cupSel = c; }               // first tap: preview it
    }, function () { self.cursor = c; self.cupSel = c; });
  });
  // ---- under the grid: your overall progress
  if (gp) {
    var tro = 0, sta = 0, allC = nC * CCS.length;
    for (var cc = 0; cc < CCS.length; cc++) {
      for (var cu = 0; cu < nC; cu++) {
        var bq = cupBest(cu, cc);
        if (bq && bq.p < 3) { tro++; }
        if (bq && bq.r >= 0 && bq.r <= 2) { sta += 3 - bq.r; }
      }
    }
    blit(PLACE_MINI[0], gx + 6, 127, 1, false, 0);
    drawText("TROPHIES " + tro + "/" + allC, gx + 14, 120, [255, 230, 120], 1);
    blit(RANK_STAR, gx + 6, 139, 1, false, 0);
    drawText("STARS " + sta + "/" + allC * 3, gx + 14, 132, [255, 230, 120], 1);
  }
  // ---- right: the cup's box - name + your best, preview, tracks with your bests, how stars work
  var cup = CUPS[this.cursor], px = 104, py = 24, pw = 132, cur = this.track ? this.track.themeIdx : -1;
  fillRect(px - 1, py - 1, pw + 2, 125, pk(cup.col));
  fillRect(px, py, pw, 123, pk([22, 20, 52]));
  fillRect(px, py, pw, 11, pk(shade(cup.col, 0.45)));
  drawText(cup.name, px + 3, py + 3, cup.col, 1);
  var bt = gp ? cupBest(this.cursor, this.cc) : null;
  drawText(this.mode === "gp" || this.mode === "vs" ? CCS[this.cc].name : this.modeName(), px + 50 + textW(cup.name, 1) - 40, py + 3,
           [200, 200, 240], 1);
  if (gp && bt) {
    if (bt.r >= 0 && bt.r <= 2) { drawRank(bt.r, px + pw - 16, py + 1); }
    else if (bt.p < 3) { blit(PLACE_MINI[bt.p], px + pw - 8, py + 11, 1, false, 0); }
  }
  var vp = CUP_PREVIEW;
  vp.x0 = OX + px; vp.y0 = OY + py + 11; vp.w = pw; vp.h = 44; vp.horizon = vp.y0 + 15;
  var keepOX = OX, keepOY = OY;
  this.drawAttract(vp);
  OX = keepOX; OY = keepOY;
  var TB = statsLoad().trk || {};
  if (gp || this.mode === "vs") { drawText("BEST  LAP", px + pw - 3, py + 57, [130, 130, 170], 1, "r"); }
  for (var n = 0; n < 4; n++) {
    var ti = cup.tracks[n], y = py + 66 + n * 11, here = ti === cur, tb = TB[ti], tt = this.ttRecord(ti);
    if (here) { fillRect(px + 2, y - 2, pw - 4, 11, pk([70, 64, 140])); }
    fillRect(px + 6, y, 4, 6, pk(THEMES[ti].kerbA));   // the track's colour
    drawText(THEMES[ti].name, px + 14, y, here ? [255, 255, 255] : [170, 170, 210], 1);
    var lap = Math.min(tb && tb.l ? tb.l : 1e9, tt && tt.lap ? tt.lap : 1e9);
    if (lap < 1e9) { drawText(lap < 60 ? lap.toFixed(1) : fmtTime(lap), px + pw - 3, y, [160, 220, 255], 1, "r"); }
    if (tb && tb.p !== undefined) { drawText(PLACE[tb.p], px + pw - 22, y, PLACE_COL[Math.min(tb.p, PLACE_COL.length - 1)], 1, "r"); }
  }
  var hy = py + 112;                                // the bottom line: what opens it, or how stars are earned
  if (cupLocked(this.cursor) && CUPS[this.cursor].lockBy !== undefined) {
    drawText("LOCKED - WIN THE " + CUPS[CUPS[this.cursor].lockBy].name, px + pw / 2, hy, this.buyMsgT > 0 ? [255, 120, 120] : [255, 200, 120], 1, "c");
  } else if (TEST_CUPS && CUPS[this.cursor].lockBy !== undefined) {
    drawText("(LOCKED CUP - OPEN FOR TESTING)", px + pw / 2, hy, [255, 200, 120], 1, "c");
  } else if (gp) {
    var sx = px + 3;
    for (var rr = 0; rr < 3; rr++) {               // 3 stars 40 pts, 2 stars 37, 1 star 34
      for (var q = 0; q < 3 - rr; q++) { blit(RANK_STAR, sx + 4 + q * 10, hy + 8, 1, false, 0); }   // (a gap between each star)
      sx += (3 - rr) * 10 + 1;
      drawText(String([40, 37, 34][rr]), sx, hy, [230, 230, 255], 1); sx += 12;
    }
    drawText("PTS", sx, hy, [150, 150, 190], 1);
  }
  var csv = gp && this.players === 1 && !Net.role ? cupSaveLoad() : null;
  if (csv && csv.cup && CUPS[csv.cup.cup]) {          // a cup left part-way: carry on with it
    this.button(4, 143, 95, "CONTINUE " + CUPS[csv.cup.cup].name.split(" ")[0] + " R" + (csv.cup.round + 1), [90, 240, 110],
                function () { self.continueCup(); });
  } else {
    drawText(IS_TOUCH ? "TAP TO PREVIEW, AGAIN TO OPEN - SWIPE FOR MORE" : "ARROWS + " + K_OK + ", OR CLICK A CUP TWICE", W / 2, 151,
             [255, 240, 160], 1, "c");
  }
};
// The chosen cup's tracks, with the map of the highlighted one.
Game.prototype.drawTracks = function () {
  var self = this, cup = CUPS[this.cupSel], gp = this.mode === "gp";
  this.menuBg(cup.name, cup.col, 0.35);
  drawText(this.modeName() + (gp || this.mode === "vs" ? " - " + CCS[this.cc].name : ""),
           W / 2, 24, [220, 220, 255], 1, "c");
  darkenRect(4, 34, 150, 76, 0.5);
  darkenRect(158, 32, 74, 82, 0.5);
  for (var n = 0; n < 4; n++) {
    var y = 40 + n * 18, on = n === this.cursor, ti = cup.tracks[n];
    if (on) {
      fillRect(6, y - 4, 144, 15, pk([255, 255, 255]));
      fillRect(7, y - 3, 142, 13, pk([30, 30, 70]));
    }
    fillRect(12, y, 5, 7, pk(THEMES[ti].kerbA));
    drawText((gp ? (n + 1) + ". " : "") + THEMES[ti].name, 22, y + 1,
             on ? [255, 255, 255] : [170, 170, 200], 1);
    if (this.mode === "tt") {
      var rec = this.ttRecord(ti);
      drawText(rec ? fmtTime(rec.time) : "--:--.--", 146, y + 1,
               rec ? [140, 230, 255] : [110, 110, 140], 1, "r");
    }
    this.rowHot(n, 6, y - 4, 144, 17, false);
  }
  var sti = cup.tracks[this.cursor], th = THEMES[sti], tags = [];
  this.drawPreview(sti, 162, 36, 66);
  if (th.rain) { tags.push("RAIN"); }
  if (th.puddles) { tags.push("PUDDLES"); }
  if (th.cross) { tags.push("CROSSING"); }
  if (th.bumps) { tags.push("HILLS"); }
  if (th.bigRamps || th.jump) { tags.push("BIG AIR"); }
  if (th.ramps && !th.bigRamps) { tags.push("JUMPS"); }
  if (th.voidAll || th.voidRanges) { tags.push("DROPS"); }
  if (th.pads) { tags.push("BOOSTS"); }
  tags = tags.slice(0, 3);
  drawText(tags.length ? tags.join(" ") : "CLASSIC", 195, 106, [220, 220, 255], 1, "c");
  this.button(gp ? 70 : 90, 120, gp ? 100 : 60, gp ? "START CUP" : "RACE!",
              [90, 240, 110], function () { self.startTracks(); });
  if (this.mode === "tt") {                          // ghost codes
    var rv = rivalLoad(sti);
    drawText(rv ? "RIVAL " + fmtTime(rv.time) : "NO RIVAL", 195, 118,
             rv ? [255, 150, 230] : [120, 120, 150], 1, "c");
    this.button(8, 140, 70, "SHARE GHOST", [120, 200, 255], function () { self.shareGhost(sti); });
    this.button(84, 140, 70, "LOAD GHOST", [255, 150, 230], function () { self.loadGhost(sti); });
    if (rv) { this.button(160, 140, 72, "CLEAR RIVAL", [200, 110, 110], function () { rivalClear(sti); }); }
    if (this.ghostMsgT > 0) {
      darkenRect(0, 126, W, 11, 0.7);
      drawText(this.ghostMsg, W / 2, 128, [255, 240, 160], 1, "c");
    }
    return;
  }
  drawText(gp ? "ALL 4 TRACKS, IN ORDER" : (IS_TOUCH ? "TAP A TRACK, THEN RACE!" :
           "CLICK TWICE OR " + K_OK + " TO RACE"), W / 2, 142, [255, 240, 160], 1, "c");
};
Game.prototype.ghostNote = function (msg) { this.ghostMsg = msg; this.ghostMsgT = 3; };
Game.prototype.shareGhost = function (ti) {
  var rec = this.ttRecord(ti), self = this;
  if (!rec || !rec.path || !rec.path.length) { this.ghostNote("SET A TIME ON THIS TRACK FIRST"); return; }
  ghostEncode(ti, rec).then(function (code) {
    openGhostPanel({ mode: "share", code: code, title: THEMES[ti].name + " - " + fmtTime(rec.time) });
  }, function () { self.ghostNote("COULDN'T MAKE A CODE"); });
};
Game.prototype.loadGhost = function () {
  var self = this;
  openGhostPanel({ mode: "load", onCode: function (code, done) {
    ghostDecode(code).then(function (g) {
      rivalSave(g.ti, g.rec);
      // jump to that track so you can race it straight away
      for (var c = 0; c < CUPS.length; c++) {
        var tn = CUPS[c].tracks.indexOf(g.ti);
        if (tn >= 0) { self.cupSel = c; self.trackSel = tn; self.cursor = tn; }
      }
      self.ghostNote("RIVAL LOADED: " + THEMES[g.ti].name);
      done(null);
    }, function (e) { done(e.message || "That code didn't work."); });
  } });
};
Game.prototype.drawArenas = function () {
  var self = this;
  this.menuBg("BATTLE ARENA", [200, 140, 255]);
  var gapA = ARENAS.length > 8 ? 10 : ARENAS.length > 7 ? 11 : ARENAS.length > 6 ? 12 : 14;            // (more arenas: rows a bit closer, so the rules still fit)
  for (var n = 0; n < ARENAS.length; n++) {
    var y = 38 + n * gapA, on = n === this.cursor, th = THEMES[ARENAS[n]];
    if (on) {                                        // (the bar sits round the whole line of text)
      fillRect(6, y - 2, 144, gapA, pk([255, 255, 255]));
      fillRect(7, y - 1, 142, gapA - 2, pk([30, 30, 70]));
    }
    fillRect(12, y, 5, 7, pk(th.kerbA));
    drawText(th.name, 22, y + 1, on ? [255, 255, 255] : [170, 170, 200], 1);
    this.rowHot(n, 6, y - 3, 144, gapA, false);
  }
  this.drawPreview(ARENAS[this.cursor], 162, 36, 66);
  var iy = 38 + ARENAS.length * gapA + 2;              // the rules, under the list (clear of it)
  drawText("1 BALLOON + 5 SPARES - 2:30 - LAST ONE LEFT", W / 2, iy + 1, [255, 200, 220], 1, "c");
  this.button(165, 110, 60, "FIGHT!", [255, 140, 200], function () { self.choose(self.cursor); });
  drawText("LESS BALLOONS UP = BETTER ITEMS - BOOST TO STEAL", W / 2, Math.max(136, iy + 11), [255, 240, 160], 1, "c");
};
Game.prototype.cupOrder = function () {
  var pts = this.cup.pts, order = [];
  for (var i = 0; i < N_RACERS; i++) { order.push(i); }
  return order.sort(function (a, b) { return pts[b] - pts[a]; });
};
Game.prototype.isHuman = function (ri) {
  return this.sel.slice(0, this.players).indexOf(ri);
};
function humanName(g, hp) { return hp === 0 ? profName() : "P" + (hp + 1); }
Game.prototype.drawStandings = function () {
  var cup = this.cup, order = this.cupOrder();
  darkenRect(0, 0, W, H, 0.3);
  drawText("CUP STANDINGS", W / 2, 6, [255, 230, 90], 2, "c");
  drawText(CUPS[cup.cup].name + " " + CCS[this.cc].name + " - AFTER RACE " +
           (cup.round + 1) + " OF 4", W / 2, 20, [220, 220, 255], 1, "c");
  var st = this.stT || 0, shown = 0;
  for (var n = N_RACERS - 1; n >= 0; n--) {          // revealed from the bottom up, 1st place last
    var at = 0.05 + (N_RACERS - 1 - n) * 0.07, u = (st - at) / 0.1;
    if (u < 0) { continue; }
    shown++;
    var ri = order[n], y = 32 + n * 11, racer = RACERS[ri], hp = this.isHuman(ri), sl = u < 1 ? Math.round((1 - u) * (1 - u) * 60) : 0;
    var col = hp >= 0 ? [255, 255, 120] : [235, 235, 245];
    if (hp >= 0) { drawBanner(hp === 0 ? (profLoad().banner || "plain") : "plain", 67 + sl, y - 2, 86, 10, this.t); }
    drawText(PLACE[n], 40 + sl, y, PLACE_COL[n], 1);
    fillRect(58 + sl, y - 1, 7, 7, pk(racer[1]));
    drawText(hp >= 0 ? humanName(this, hp) + " (" + racer[0] + ")" : racer[0], 70 + sl, y, col, 1);
    drawText("+" + cup.last[ri], 160 + sl, y, [140, 230, 140], 1);
    drawText(String(cup.pts[ri]), 200 + sl, y, col, 1, "r");
    if (n === 0 && u >= 1 && !this.standWin) { this.standWin = true; Sfx.play("achieve", { vol: 0.5 }); }
  }
  if (shown !== this.standShown) { if (shown > (this.standShown || 0)) { Sfx.play("hover", { rate: 1 + shown * 0.08, vol: 0.5 }); } this.standShown = shown; }
  if (st < 0.2) { this.standWin = false; }
  if (Math.floor(this.t * 2) % 2 === 0) {
    drawText(K_OK + " OR TAP" + (cup.round < 3 ? " - NEXT RACE" : " - AWARDS"),
             W / 2, 124, [255, 255, 255], 1, "c");
  }
  if (cup.round < 3) {
    drawText("NEXT: " + THEMES[CUPS[cup.cup].tracks[cup.round + 1]].name, W / 2,
             136, [200, 200, 230], 1, "c");
  }
};
Game.prototype.drawTrophy = function () {
  var order = this.cupOrder(), best = 99, i, places = [];
  darkenRect(0, 0, W, H, 0.35);
  drawText(CUPS[this.cup.cup].name + " " + CCS[this.cc].name, W / 2, 8, [255, 230, 90], 2, "c");
  for (i = 0; i < this.players; i++) {
    places.push(order.indexOf(this.sel[i]));
    best = Math.min(best, places[i]);
  }
  if (!this.trophySnd) { this.trophySnd = true; Sfx.play(best < 3 ? "achieve" : "lose"); }
  if (best < 3) {
    var cols = [[255, 205, 40], [205, 210, 225], [205, 130, 60]];
    blit(trophySprite(cols[best]), W / 2, 78 + Math.sin(this.t * 3) * 2, 3, false, 0);
  } else {
    drawText(PLACE[best] + " PLACE", W / 2, 46, PLACE_COL[best], 3, "c");
    drawText("KEEP PRACTISING YOUR DRIFTS!", W / 2, 72, [220, 220, 255], 1, "c");
  }
  for (i = 0; i < this.players; i++) {
    var r = RACERS[this.sel[i]], p = places[i];
    drawText((this.players >= 2 ? "P" + (i + 1) + " " : "") + r[0] + " - " +
             PLACE[p] + " - " + this.cup.pts[this.sel[i]] + " PTS",
             W / 2, 92 + i * 12, r[1], 1, "c");
  }
  if (this.players === 1 && best < 3 && !this.trophyMenu) {
    drawText(["YOU WIN THE CUP!", "2ND PLACE!", "3RD PLACE!"][best], W / 2, 112,
             PLACE_COL[best], 2, "c");
  }
  if (this.cupRankNow !== undefined && !this.trophyMenu) {
    var ry = this.players === 1 ? 128 : 92 + this.players * 12 + 2;
    drawText("RANK", W / 2 - 8, ry, [220, 220, 255], 1, "r");
    drawRank(this.cupRankNow, W / 2 + 14, ry);
  } else if (this.cupRankNow !== undefined) {      // (with the menu up: the rank stays, top right)
    drawText("RANK", W - 34, 26, [220, 220, 255], 1, "r");
    drawRank(this.cupRankNow, W - 16, 24);
  }
  if (Math.floor(this.t * 2) % 2 === 0 && !this.trophyMenu) {
    drawText(K_OK + " OR TAP - TITLE", W / 2, 140, [255, 255, 255], 1, "c");
  }
};
// HUD item boxes: the main slot, plus a small box for the item held behind
// the roulette is in time with the roll sound: the picture changes on each
// blip while it spins, and the box flashes on the 4 "got it" blips
var ROLL_BLIPS = [0.022, 0.503, 0.836, 1.299, 1.618, 2.103],
    GOT_BLIPS = [0.057, 0.394, 0.743, 1.09], BLIP_RATE = 1.19;
function blipsPassed(list, age) {
  var n = 0, last = -9;
  for (var i = 0; i < list.length; i++) { var bt = list[i] / BLIP_RATE; if (age >= bt) { n++; last = bt; } }
  return [n, age - last];
}
// squid ink: a scatter of splats, each its own shape - a lumpy body, pointed arms with
// a drop at the tip, and teardrops flung off - built once per hit, then oozed down the screen
var INK_SPLATS = {};
function inkSplat(r, R) {
  var arms = [], drops = [], q, ext = R * 2.9, S = Math.ceil(ext * 2) + 2, c = S / 2;
  var ph = [r() * TAU, r() * TAU, r() * TAU], am = [0.12 + r() * 0.1, 0.08 + r() * 0.08, 0.05 + r() * 0.06];
  var nA = 5 + ((r() * 7) | 0);
  for (q = 0; q < nA; q++) {
    var aa = (q + r() * 0.7) / nA * TAU, L = R * (1.15 + r() * 1.1);
    arms.push([Math.cos(aa), Math.sin(aa), L, R * (0.16 + r() * 0.18), R * (0.12 + r() * 0.14)]);
  }
  var nD = 2 + ((r() * 4) | 0);
  for (q = 0; q < nD; q++) {
    var da = r() * TAU, dd = R * (2.0 + r() * 0.8);
    drops.push([c + Math.cos(da) * dd, c + Math.sin(da) * dd, Math.cos(da), Math.sin(da), R * (0.1 + r() * 0.12)]);
  }
  var M = new Uint8Array(S * S), x, y;
  for (y = 0; y < S; y++) {
    for (x = 0; x < S; x++) {
      var dx = x - c, dy = y - c, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx), inside = false;
      var br = R * (0.72 + am[0] * Math.sin(3 * an + ph[0]) + am[1] * Math.sin(5 * an + ph[1]) + am[2] * Math.sin(8 * an + ph[2]));
      if (d < br) { inside = true; }
      for (q = 0; q < arms.length && !inside; q++) {
        var A = arms[q], t = dx * A[0] + dy * A[1], pp = Math.abs(-dx * A[1] + dy * A[0]);
        if (t > 0 && t < A[2] * 0.9 && pp < A[3] * (1 - t / A[2])) { inside = true; }
        var ux = t - A[2], tipR = A[4];
        if (!inside && (ux * ux) / (tipR * tipR * 1.8) + (pp * pp) / (tipR * tipR * 0.8) < 1) { inside = true; }
      }
      for (q = 0; q < drops.length && !inside; q++) {
        var D = drops[q], ex = x - D[0], ey = y - D[1], tr = ex * D[2] + ey * D[3], tp = Math.abs(-ex * D[3] + ey * D[2]);
        if (tr > -D[4] * 2.2 && tr < 0 && tp < D[4] * (1 + tr / (D[4] * 2.2))) { inside = true; }
        else if ((tr * tr) / (D[4] * D[4] * 1.3) + (tp * tp) / (D[4] * D[4]) < 1) { inside = true; }
      }
      if (inside) { M[y * S + x] = 1; }
    }
  }
  return { M: M, S: S };
}
function inkSet(seed, w, h) {
  var key = seed + ":" + w + "x" + h;
  if (INK_SPLATS[key]) { return INK_SPLATS[key]; }
  var r = rng(seed), list = [], n;
  var add = function (cx, cy, R) {
    var sp = inkSplat(r, R), drips = [];
    var nd = R > h * 0.04 ? 1 + ((r() * 3) | 0) : (r() < 0.4 ? 1 : 0);
    for (var q = 0; q < nd; q++) { drips.push([(r() - 0.5) * R * 1.2, h * (0.08 + r() * 0.3) * Math.min(1.3, R / (h * 0.1) + 0.3), h * (0.03 + r() * 0.05), 1 + (R > h * 0.06 ? 1 : 0)]); }
    list.push({ x: cx, y: cy, R: R, sp: sp, v: h * (0.012 + r() * 0.035), d: drips, at: r() * 0.15 });
  };
  add(w * (0.4 + r() * 0.2), h * (0.35 + r() * 0.15), h * 0.15);
  for (n = 0; n < 11; n++) { add(w * (0.05 + r() * 0.9), h * (0.08 + r() * 0.75), h * (0.05 + r() * 0.06)); }
  for (n = 0; n < 16; n++) { add(r() * w, r() * h * 0.9, h * (0.018 + r() * 0.018)); }
  INK_SPLATS = {}; INK_SPLATS[key] = list;
  return list;
}
// lightning flash, squid ink over your view, and "STOLEN!" when a ghost takes your item
function itemScreenFX(vp, p, rc, t) {
  var x0 = vp.x0, y0 = vp.y0, w = vp.w, h = vp.h, i, xx, yy;
  if (p.inkIn > 0) {                                     // warning: the squid drops in, "!" flashing
    var wu = 1 - p.inkIn / INK_WARN, sOX = OX, sOY = OY; OX = 0; OY = 0;
    var wsc = Math.max(2, Math.round(h / 62)), wy = Math.round(y0 + 8 + (h * 0.42) * Math.min(1, wu * 1.4) + INK_SPR.h * wsc);
    blit(INK_SPR, x0 + w / 2, wy + Math.round(Math.sin(t * 16) * 2), wsc, false, 0);
    if (Math.floor(t * 8) % 2) { drawText("!", x0 + w / 2 + INK_SPR.w * wsc / 2 + 4, wy - INK_SPR.h * wsc, [255, 80, 80], 2); }
    OX = sOX; OY = sOY;
  }
  if (p.ink > 0) {
    var el = INK_T - p.ink, ink = pk([14, 10, 20]);
    var slide = p.ink < INK_SLIDE ? 1 - p.ink / INK_SLIDE : 0, sOff = slide * slide * h * 1.3;   // the end: everything slides off
    var L = inkSet(p.inkSeed || 1, w, h);
    for (var si = 0; si < L.length; si++) {
      var Sp = L[si], age = el - Sp.at;
      if (age < 0) { continue; }
      var pop = Math.min(1, age / 0.1), scl = 0.4 + 0.6 * pop;
      var ooze = Sp.v * age * (1 + age * 0.06) + sOff * (0.8 + 0.4 * ((si * 37) % 10) / 10);   // oozing down, a bit faster as it goes
      var M = Sp.sp.M, S = Sp.sp.S, half = S / 2, ccx = x0 + Sp.x, ccy = y0 + Sp.y + ooze;
      var ex0 = Math.max(x0, (ccx - half * scl) | 0), ex1 = Math.min(x0 + w, Math.ceil(ccx + half * scl));
      var ey0 = Math.max(y0, (ccy - half * scl) | 0), ey1 = Math.min(y0 + h, Math.ceil(ccy + half * scl));
      for (yy = ey0; yy < ey1; yy++) {
        var my = (half + (yy - ccy) / scl) | 0;
        if (my < 0 || my >= S) { continue; }
        for (xx = ex0; xx < ex1; xx++) {
          var mx = (half + (xx - ccx) / scl) | 0;
          if (mx >= 0 && mx < S && M[my * S + mx]) { fb[yy * FBW + xx] = ink; }
        }
      }
      for (var dq = 0; dq < Sp.d.length && pop >= 1; dq++) {      // drips growing down from it, a bulb at the end
        var Dd = Sp.d[dq], dx3 = Math.round(ccx + Dd[0]), dTop = Math.round(ccy + Sp.R * 0.4);
        var dLen = Math.min(Dd[1], Dd[2] * age * 1.6), dW = Dd[3];
        for (yy = Math.max(y0, dTop); yy < Math.min(y0 + h, dTop + dLen); yy++) {
          for (var dw = 0; dw < dW; dw++) { var xd = dx3 + dw; if (xd >= x0 && xd < x0 + w) { fb[yy * FBW + xd] = ink; } }
        }
        var bY = dTop + dLen, bR = dW + 0.8;
        for (yy = Math.max(y0, (bY - bR) | 0); yy < Math.min(y0 + h, bY + bR + 1); yy++) {
          for (xx = Math.max(x0, (dx3 - bR) | 0); xx < Math.min(x0 + w, dx3 + bR + 1); xx++) {
            var bx3 = xx - dx3 - (dW - 1) / 2, by3 = (yy - bY) * 0.8;
            if (bx3 * bx3 + by3 * by3 <= bR * bR) { fb[yy * FBW + xx] = ink; }
          }
        }
      }
    }
  }
}
var AIM_SHOW = { RED: 1, RED3: 1, SEEKER: 1, SEEK3: 1, OIL: 1, OIL3: 1, BOMB: 1, FAKE: 1 };
Game.prototype.itemIcon = function (k, cx, cy, size) {
  var flash = false, name;
  if (k.roll > 0) {
    var rb = blipsPassed(ROLL_BLIPS, k.rollAge || 0);
    name = ITEMS[((k.rollSeed || 0) + rb[0] * 5) % ITEMS.length];
    flash = rb[1] < 0.07;
  } else {
    name = k.item;
    if (!name && k.tri === "TURBO3" && k.triN > 0) { name = "TURBO3"; }
    if (!name && k.tri === "GOLD") { name = "GOLD"; }   // triple boost: the ones left stay in the box
    if (k.player >= 0 && k.gotAge < 1.2) { var gb = blipsPassed(GOT_BLIPS, k.gotAge); flash = gb[0] > 0 && gb[1] < 0.09; }
  }
  fillRect(cx - size / 2 - 1, cy - size / 2 - 1, size + 2, size + 2, pk([240, 240, 255]));
  fillRect(cx - size / 2, cy - size / 2, size, size, pk([24, 24, 56]));
  if (flash) { name = null; }               // the item itself blinks off on each blip
  if (name) {
    var icon = ICONS[name], s = (size - 4) / Math.max(icon.w, icon.h);
    blit(icon, cx, cy + size / 2 - 2 - (size - 4 - icon.h * s) / 2, s, false, 0);
    if (TRIPLES[name] && k.roll <= 0 && (!k.tri || (name === "TURBO3" && !k.item))) {   // a triple still in the box (boosts: how many left)
      drawText("X" + (k.tri === "TURBO3" && !k.item ? k.triN : 3), cx + size / 2 + 2, cy + size / 2 - 5, [255, 255, 255], 1);
    }
  }
  if (k.tri === "GOLD" && k.goldT > 0 && !k.item && k.roll <= 0) {     // super turbo: the time left
    var gf = k.goldT / (k.goldT0 || 1), bw = size;
    fillRect(cx - bw / 2, cy + size / 2 + 2, bw, 3, pk([40, 30, 10]));
    fillRect(cx - bw / 2, cy + size / 2 + 2, Math.max(1, Math.round(bw * gf)), 3, pk(k.goldT < 1 && Math.floor(this.t * 10) % 2 ? [255, 255, 255] : [255, 200, 40]));
  }
  var gS = size / 13, gh = GHOST_SPR.h * gS;
  if (k.stolenT > 0 && k.player >= 0 && k.stolenItem) {     // a ghost swoops in, grabs your item and floats off with it
    var su = 1 - k.stolenT / GHOST_SNATCH, sIc = ICONS[k.stolenItem], sIs = (size - 4) / Math.max(sIc.w, sIc.h);
    var gx, gy, carry = su > 0.38;
    if (su < 0.25) { var a0 = su / 0.25; gx = cx + size * (1.8 - 1.25 * a0 * (2 - a0)); gy = cy - size * 0.1; }
    else if (su < 0.38) { gx = cx + size * 0.55 - (su - 0.25) / 0.13 * size * 0.35; gy = cy - size * 0.1; }
    else { var v0 = (su - 0.38) / 0.62; gx = cx + size * (0.2 + v0 * 2.4); gy = cy - size * (0.1 + v0 * 0.9) + Math.sin(v0 * 12) * size * 0.08; }
    if (!carry) { blit(sIc, cx, cy + size / 2 - 2 - (size - 4 - sIc.h * sIs) / 2, sIs, false, 0); }   // still in your box
    var fadeG = su > 0.8 && Math.floor(this.t * 30) % 2;
    if (!fadeG) {
      if (carry) { blit(sIc, gx - size * 0.05, gy + gh * 0.95, sIs * 0.7, false, 0); }      // dangling from the ghost
      blit(GHOST_SPR, gx, gy + gh / 2, gS, true, 0);
    }
    if (Math.floor(k.stolenT * 8) % 2) { drawText("STOLEN!", cx, cy + size / 2 + 3, [255, 140, 200], 1, "c"); }
  }
  if (k.incomingT > 0 && k.player >= 0 && k.incoming) {      // your ghost floats back in carrying what it took
    var iv = 1 - k.incomingT / GHOST_CARRY, iIc = ICONS[k.incoming], iIs = (size - 4) / Math.max(iIc.w, iIc.h);
    var ie = iv * (2 - iv), igx = cx + size * 2.2 * (1 - ie), igy = cy - size * (1.0 * (1 - ie) + 0.1) + Math.sin(iv * 10) * size * 0.06;
    if (iv < 0.85) {
      blit(iIc, igx - size * 0.05, igy + gh * 0.95, iIs * 0.7, false, 0);
      blit(GHOST_SPR, igx, igy + gh / 2, gS, false, 0);
    } else {
      blit(iIc, cx, cy + size / 2 - 2 - (size - 4 - iIc.h * iIs) / 2, iIs, false, 0);       // dropped in
      if (Math.floor(this.t * 30) % 2) { blit(GHOST_SPR, igx + (iv - 0.85) * size * 4, igy - (iv - 0.85) * size * 3 + gh / 2, gS, false, 0); }
    }
  }
  // (items already out - held behind, or orbs circling / tar trailing - are left out: you can see them)
};
// your place on the HUD: it changes once the new place has held for a moment (no flicker
// when two karts swap back and forth), and the number gives a little hop when it does
var PLACE_HOLD = 0.35, PLACE_HOP = 0.32;
Game.prototype.placeShown = function (k, r) {
  var now = this.t, dt = Math.min(0.1, Math.max(0, now - (k.hudPT === undefined ? now : k.hudPT)));
  k.hudPT = now;
  if (k.hudPlace === undefined || r < 0) { k.hudPlace = r; k.hudWait = 0; k.hudHop = 0; }
  if (r !== k.hudPlace) {
    k.hudWait += dt;
    if (k.hudWait >= PLACE_HOLD) { k.hudPlace = r; k.hudWait = 0; k.hudHop = PLACE_HOP; }
  } else { k.hudWait = 0; }
  k.hudHop = Math.max(0, (k.hudHop || 0) - dt);
  var u = 1 - k.hudHop / PLACE_HOP, lift = k.hudHop > 0 ? Math.sin(Math.PI * u) * 4 : 0;
  return [k.hudPlace, lift];
};
Game.prototype.drawBalloons = function (k, x, y, size) {   // HUD balloons (+ the spares, + one being blown up)
  for (var n = 0; n < BAL_MAX; n++) {
    var on = n < k.balloons, bx = x + n * (size + 3);
    fillRect(bx, y, size, size + 1, pk(on ? balloonCol(this.race, k, n) : [50, 50, 70]));
    if (!on && n === k.balloons && k.airT > 0) {         // filling up from the bottom
      var fh = Math.round((size + 1) * k.airT);
      fillRect(bx, y + size + 1 - fh, size, fh, pk(mix(k.color, [50, 50, 70], 0.35)));
    }
    if (on) { fillRect(bx + 1, y + 1, Math.max(1, size >> 2), Math.max(1, size >> 2), pk([255, 255, 255])); }
    fillRect(bx + (size >> 1), y + size + 1, 1, 3, pk(on ? [230, 230, 230] : [70, 70, 90]));
  }
  if (k.spares > 0) { drawText("+" + k.spares, x + BAL_MAX * (size + 3) + 1, y + Math.max(0, (size - 6) >> 1), [220, 220, 240], 1); }
};
Game.prototype.drawScoreboard = function (rc, x, y, across) {   // everyone's balloons (across: one column each)
  for (var i = 0; i < rc.allKarts.length; i++) {
    var k = rc.allKarts[i], yy = y + i * 8;
    if (across) {
      var xx = x + i * 8;
      fillRect(xx, y, 6, 5, pk(k.out ? [70, 70, 90] : k.color));
      for (var b2 = 0; b2 < 3; b2++) { fillRect(xx + 1, y + 7 + b2 * 4, 4, 3, pk(b2 < k.balloons ? balloonCol(rc, k, b2) : [55, 55, 75])); }
      continue;
    }
    fillRect(x, yy, 5, 5, pk(k.out ? [70, 70, 90] : k.color));
    for (var b = 0; b < 3; b++) {
      fillRect(x + 8 + b * 5, yy + 1, 3, 3, pk(b < k.balloons ? balloonCol(rc, k, b) : [55, 55, 75]));
    }
  }
};
// before "3": no HUD at all, just the intro card / READY?
Game.prototype.hudQuiet = function (rc) { return rc.state === "intro" || (rc.state === "countdown" && rc.count > 3); };
function liveMapMode() {                                 // 0 whole-track map, 1 live (turns with you), 2 live (north up)
  var v = Settings.get("liveMap", 0);
  return v === true ? 1 : v === 2 ? 2 : v === 1 ? 1 : 0;
}
Game.prototype.toggleLiveMap = function () {             // whole-track map <-> live top-down view
  Settings.set("liveMap", (liveMapMode() + 1) % 3); Sfx.play("select");
};
Game.prototype.drawHud = function (rc, pi) {
  var p = rc.humans[pi], v = rc.views[p.player], white = [255, 255, 255];
  if (this.hudQuiet(rc)) { this.drawCountdown(rc, v, p, 34, 6, VIEW_FULL[0]); return; }
  if (rc.mode === "battle") {
    var left = Math.max(0, rc.timeLimit - rc.time);
    var by0 = TOUCH_FULL ? 15 : 0, sy0 = TOUCH_FULL ? 34 : 3;   // clear of phone buttons
    drawText(fmtTime(left).slice(0, -3), 4, 4 + by0, left < 20 ? [255, 120, 120] : white, 2);
    this.drawBalloons(p, 5, 19 + by0, 6);
    if (p.spares > 0 && p.balloons < BAL_MAX && rc.time < 15 && !p.out && rc.state === "race") {   // the first time: how to blow one up
      drawText("HOLD " + (IS_TOUCH ? "AIR UP" : keyLabel((KEYS_ALL.air || [])[0])) + ": +1 BALLOON", 56, 22 + by0, [255, 230, 150], 1);   // (beside the balloons: clear of the map)
    }
    this.itemIcon(p, W / 2, 12, 16);
    if (rc.mission && rc.mission.type === "boss") { }  // (a boss fight: nobody else's balloons to show)
    else if (TOUCH_FULL) {                                 // phones: a row beside the item box, clear of the side buttons
      var nSB = rc.allKarts.length, sbx = W / 2 + 14;
      darkenRect(sbx, 3, nSB * 8 + 2, 22, 0.5);
      this.drawScoreboard(rc, sbx + 2, 5, true);
    } else {
      darkenRect(W - 28, sy0, 26, rc.allKarts.length * 8 + 2, 0.5);
      this.drawScoreboard(rc, W - 26, sy0 + 2);
    }
    if (p.out && rc.state !== "finish") {
      darkenRect(0, 60, W, 30, 0.5);
      drawText("OUT!", W / 2, 66, [255, 120, 120], 3, "c");
    }
  } else {
    // full-screen phone: nudge the HUD clear of the floating buttons (or wherever you've put it)
    var dy = TOUCH_FULL ? 15 : 0, HL = hudAt("lap");
    hudFadeBegin("lap"); hudLap(rc.lapOf(p), fmtTime(p.finished ? p.finishTime : rc.time), HL, this, p); hudFadeEnd();
    if (p.trickPop > 0 || p.comboT > 0) {   // landed an air trick: pops up, then stays up while the combo's alive (blinking as it runs out)
      var tN = p.trickPop > 0 ? p.trickN : (p.comboN || p.trickN), tBlink = p.trickPop <= 0 && p.comboT < 0.5;
      if (!tBlink || Math.floor(this.t * 10) % 2) {
        var tY = dy + (rc.humans.length >= 2 ? 20 : 44) - Math.round((0.6 - Math.max(0, p.trickPop)) * 12), vB = rc.views[p.player];
        if (vB && vB.bannerT > 0 && vB.banner) {              // a LAP / FINAL LAP / NEW RECORD banner's up: the trick goes underneath it
          var bY = (rc.humans.length >= 2 ? 26 : 32) + (rc.mission && rc.state === "race" ? 22 : 0), bH = rc.humans.length >= 2 ? 7 : 14;
          tY = Math.max(tY, bY + bH + 4);
        }
        drawText(tN > 1 ? "TRICK X" + tN + "!" : "TRICK!", FBW / 2, tY,
                 p.trickPop > 0 ? (Math.floor(this.t * 16) % 2 ? [255, 200, 60] : [255, 255, 255]) : [255, 210, 80], 2, "c");
      }
    }
    if (p.draftT > 0.25) {          // slipstream wind lines
      var dn = Math.min(1, p.draftT / DRAFT_T), wc = pk([235, 245, 255]);
      for (var wl = 0; wl < 6; wl++) {
        var wy = dy + 40 + ((wl * 37 + Math.floor(this.t * 90)) % 80), wlen = (6 + wl % 3 * 4) * dn;
        var wx = wl % 2 ? 6 + (wl * 13) % 30 : FBW - 6 - (wl * 13) % 30 - wlen;
        fillRect(wx | 0, wy, Math.max(1, wlen | 0), 1, wc);
      }
    }
    var HI = hudAt("item");
    hudFadeBegin("item"); this.itemIcon(p, HI.x, HI.y, HI.s); hudFadeEnd();
    if (rc.mode === "tt") {
      var rec = this.ttRecord(this.trackIdx);
      drawText("BEST " + (rec ? fmtTime(rec.time) : "--:--.--"), W - 4, 4,
               [140, 230, 255], 1, "r");
      if (rc.ghostKart) { drawText("GHOST", W - 4, 14, [200, 200, 230], 1, "r"); }
      if (rc.rival) {
        drawText("RIVAL " + fmtTime(rc.rival.time), W - 4, rc.ghostKart ? 24 : 14, [255, 150, 230], 1, "r");
      }
    } else {
      var pb = this.placeShown(p, rc.ranked.indexOf(p)), r = pb[0], HP = hudAt("place");
      hudFadeBegin("place"); drawText(PLACE[r], HP.x, HP.y - Math.round(pb[1] * HP.s), PLACE_COL[r], HP.s, "r");
      if (rc.teams) {                                 // team race: which side you're on, under your place
        var tnm = p.team ? "BLUE TEAM" : "RED TEAM", tw3 = textW(tnm, 1);
        fillRect(HP.x - tw3 - 3, HP.y + 7 * HP.s + 1, tw3 + 4, 9, pk(TEAM_COLS[p.team || 0]));
        drawText(tnm, HP.x - 1, HP.y + 7 * HP.s + 2, [255, 255, 255], 1, "r");
      }
      hudFadeEnd();
    }
  }
  // minimap (wherever and however big you've set it)
  var HM = hudAt("map"), ms = HM.s, mx = HM.x, my = HM.y, tr = this.track, self = this;
  hudFadeBegin("map");
  var LMM = liveMapMode();
  if (LMM) {                                            // the live top-down view (tap for the next kind)
    var LS = liveMapSize(ms), LA = liveMapAt(HM, LS);
    drawLiveMap(rc, tr, p, LA[0], LA[1], LA[2], LA[3], rc.t, LMM === 1);
    this.addHot(LA[0] - 2, LA[1] - 2, LA[2] + 4, LA[3] + 4, function () { self.toggleLiveMap(); });
    hudFadeEnd();
    this.seekerWarning(rc, p, VIEW_FULL[0]);
    this.drawCountdown(rc, v, p, 34, 6, VIEW_FULL[0]);
    return;
  }
  var MS0 = Math.round(48 * ms);
  this.addHot(mx - 3, my - 3, MS0 + 6, MS0 + 6, function () { self.toggleLiveMap(); });
  MINI_MIRROR = !!rc.mirror;
  drawMiniMap(this.r, tr, mx, my, ms);
  MINI_MIRROR = false;
  var ks = rc.karts.slice().sort(function (a, b) { return (a === p) - (b === p); });
  if (rc.ghostKart && rc.ghostKart.on) { ks.unshift(rc.ghostKart); }
  if (rc.rivalKart && rc.rivalKart.on) { ks.unshift(rc.rivalKart); }
  var dot = Math.max(2, Math.round(2 * ms));
  for (var i = 0; i < ks.length; i++) {
    var k = ks[i];
    var px = mx + Math.floor((rc.mirror ? MAP - k.x : k.x) / tr.miniScale * ms), py = my + Math.floor(k.y / tr.miniScale * ms);
    if (k === p) {
      fillRect(px - dot, py - dot, dot * 2, dot * 2, Math.floor(rc.t * 6) % 2 ? pk(white) : pk(k.color));
    }
    fillRect(px - (dot >> 1), py - (dot >> 1), dot, dot, pk(k.rival ? [255, 150, 230] : k.ghost ? [200, 200, 230] : k.color));
  }
  for (i = 0; i < rc.comets.length; i++) {        // incoming comet
    var cm = rc.comets[i];
    fillRect(mx + Math.floor((rc.mirror ? MAP - cm.x : cm.x) / tr.miniScale * ms) - 1,
             my + Math.floor(cm.y / tr.miniScale * ms) - 1, 3, 3, pk([80, 140, 255]));
  }
  hudFadeEnd();
  this.seekerWarning(rc, p, VIEW_FULL[0]);
  this.drawCountdown(rc, v, p, 34, 6, VIEW_FULL[0]);
};
// flashing warning while a seeker is homing in on this player
Game.prototype.seekerWarning = function (rc, p, vp) {
  var w = p.seekWarn || 0;
  if (w <= 0 || Math.floor(rc.t * (4 + 8 * w)) % 2) { return; }
  var big = vp.h > 100, y = vp.y0 + (big ? 22 : 14);
  fillRect((vp.x0 + vp.w / 2) - (big ? 34 : 26), y - 2, big ? 68 : 52, big ? 11 : 9, pk([200, 20, 30]));
  drawText("SEEKER!", (vp.x0 + vp.w / 2), y, [255, 255, 255], 1, "c");
};
Game.prototype.drawHudSplit = function (rc, pi, vp) {
  var p = rc.humans[pi], v = rc.views[p.player], y0 = vp.y0, x0 = vp.x0, xr = vp.x0 + vp.w, cx = x0 + vp.w / 2;
  if (this.hudQuiet(rc)) { this.drawCountdown(rc, v, p, y0 + 14, 3, vp); return; }
  drawText("P" + (pi + 1), x0 + 3, y0 + 3, PLAYER_COLS[pi], 1);
  if (rc.mode === "battle") {
    drawText(fmtTime(Math.max(0, rc.timeLimit - rc.time)).slice(0, -3), x0 + 15, y0 + 3,
             [255, 255, 255], 1);
    this.drawBalloons(p, x0 + 4, y0 + 13, 4);
    if (p.out && rc.state !== "finish") { drawText("OUT!", cx, y0 + 32, [255, 120, 120], 2, "c"); }
  } else {
    drawText((vp.w < 160 ? "" : "LAP ") + rc.lapOf(p) + "/" + LAPS, x0 + 15, y0 + 3, [255, 255, 255], 1);
    var pb2 = this.placeShown(p, rc.ranked.indexOf(p)), r = pb2[0];
    drawText(PLACE[r], xr - 4, y0 + vp.h - 13 - Math.round(pb2[1] * 2), PLACE_COL[r], 2, "r");
  }
  this.itemIcon(p, xr - (vp.w < 160 ? 14 : 24), y0 + 10, vp.w < 160 ? 12 : 14);
  this.seekerWarning(rc, p, vp);
  this.drawCountdown(rc, v, p, y0 + 14, 3, vp);
};
var CONFETTI_COLS = [[255, 80, 90], [255, 210, 60], [90, 220, 120], [80, 170, 255], [240, 120, 230], [255, 255, 255]];
Game.prototype.drawBattleEnd = function (rc, v, p, vp) {
  var won = rc.battleWon(p), t = v.orbitT || 0, VX = vp.x0 + vp.w / 2, big = vp.h > 100;
  if (t < 0.9) { return; }                          // (the camera swings round first)
  var u = t - 0.9;
  if (won) {
    for (var n = 0; n < (big ? 90 : 45); n++) {      // confetti: tumbling bits falling from the top
      var h1 = (n * 73.13) % 1, h2 = (n * 37.71 + 0.3) % 1, h3 = (n * 51.97 + 0.6) % 1;
      var fy = (u * (34 + h2 * 30) + h3 * vp.h * 0.4) - 8;
      if (fy > vp.h + 4) { fy = (fy % (vp.h + 12)) - 8; }
      var fx = vp.x0 + h1 * vp.w + Math.sin(u * (2 + h2 * 3) + n) * 5;
      var flip = Math.abs(Math.sin(u * (5 + h3 * 6) + n));
      var wv = flip > 0.5 ? 2 : 1, hv = flip > 0.5 ? 1 : 2;
      fillRect(Math.round(fx), Math.round(vp.y0 + fy), wv, hv, pk(CONFETTI_COLS[n % CONFETTI_COLS.length]));
    }
  } else {
    darkenRect(vp.x0, vp.y0, vp.w, vp.h, 1 - Math.min(0.4, u * 0.6));   // (darkenRect keeps this much of the light)
  }
  var pop = Math.min(1, u / 0.25), sc = big ? (pop < 1 ? 2 : 3) : (pop < 1 ? 1 : 2);
  var txt = won ? (rc.teams ? "TEAM VICTORY!" : "VICTORY!") : "YOU LOSE";
  var col = won ? [255, 220, 80] : [255, 110, 110];
  if (rc.teams && txt.length * 6 * sc > vp.w - 8) { sc = Math.max(1, sc - 1); }
  drawText(txt, VX, vp.y0 + (big ? 22 : 12), col, sc, "c");
  if (rc.endWhy && u > 0.5) { drawText(rc.endWhy, VX, vp.y0 + (big ? 48 : 28), [230, 230, 250], 1, "c"); }
};
Game.prototype.drawCountdown = function (rc, v, p, y, big, vp) {
  var VX = vp.x0 + vp.w / 2, narrow = vp.w < 160;
  if (rc.state === "intro") {
    var a = vp.h > 100, cy = vp.y0 + (a ? 30 : 12);
    darkenRect(vp.x0, cy - 4, vp.w, a ? 46 : 30, 0.45);
    var ttl = rc.mission ? rc.mission.name : this.track.theme.name, tsc = a ? 3 : narrow ? 1 : 2;   // missions: the mission's title, not the track's
    while (tsc > 1 && ttl.length * 6 * tsc > vp.w - 8) { tsc--; }
    drawText(ttl, VX, cy, this.track.theme.kerbA, tsc, "c");
    drawText(rc.mission ? rc.mission.goal : this.cup ? CUPS[this.cup.cup].name + " - RACE " + (this.cup.round + 1) + "/4" :
             this.modeName(), VX, cy + (a ? 24 : 16), [255, 230, 90], 1, "c");
    if (Math.floor(rc.t * 2) % 2 === 0) {
      drawText(narrow ? "START TO SKIP" : "START / " + K_OK + " TO SKIP", VX, cy + (a ? 34 : 24), [255, 255, 255], 1, "c");
    }
    return;
  }
  if (rc.state === "countdown") {
    var num = Math.ceil(rc.count);
    if (num > 3) {                                   // READY?
      drawText("READY?", VX, y + (big > 3 ? 6 : 2), [255, 255, 255], Math.max(2, big - 2), "c");
    } else {
      var cc = [[255, 80, 80], [255, 200, 60], [255, 255, 120]];
      drawText(String(num), VX, y, cc[Math.max(0, Math.min(2, 3 - num))], big, "c");
    }
  } else if (rc.go > 0) {
    drawText(rc.mode === "battle" ? "FIGHT!" : "GO!", VX, y, [90, 240, 110], big, "c");
  }
  if (rc.mode === "battle" && rc.state === "finish" && p.podium) { this.drawBattleEnd(rc, v, p, vp); }
  if (v.bannerT > 0 && v.banner && Math.floor(rc.t * 6) % 3) {
    drawText(v.banner, VX, vp.y0 + (vp.h > 100 ? 32 : 26) + (rc.mission && rc.state === "race" ? 22 : 0), [255, 230, 90],   // (missions: under the goal box)
             vp.h > 100 ? 2 : 1, "c");
  }
  if (p.wrong > 0.8 && rc.mode !== "battle" && Math.floor(rc.t * 4) % 2) {
    drawText("WRONG WAY", VX, vp.y0 + vp.h / 2, [255, 70, 70],
             vp.h > 100 ? 2 : 1, "c");
  }
};
function resName(k, rc) {                          // a player shows their name (and racer)
  var nm = k.tag || k.nameTxt;
  var base = nm && nm !== k.name ? nm + " (" + k.name + ")" : k.name;
  if (textW(base, 1) > 100) { base = nm || k.name; }
  return base + (rc.humans.length >= 2 && k.player >= 0 && !k.tag ? " P" + (k.player + 1) : "");
}
Game.prototype.drawResults = function (rc) {
  darkenRect(0, 0, W, H, 0.4);
  var res = rc.results(), n, k, y, col;
  if (rc.mode === "tt") {
    var me = rc.humans[0], rec = this.ttRecord(this.trackIdx);
    drawText("TIME TRIAL", W / 2, 8, [140, 230, 255], 2, "c");
    drawText(this.track.theme.name, W / 2, 26, [220, 220, 255], 1, "c");
    drawText(me.finished ? fmtTime(me.finishTime) : "--:--.--", W / 2, 44, [255, 255, 255], 3, "c");
    if (me.bestLap !== null) {
      drawText("BEST LAP  " + fmtTime(me.bestLap), W / 2, 74, [160, 220, 255], 1, "c");
    }
    this.drawCashIn(W / 2 + 40, 112);
    if (this.ttNew && Math.floor(this.t * 4) % 2) {
      drawText("NEW RECORD!", W / 2, 88, [255, 230, 90], 2, "c");
    } else if (!this.ttNew && rec) {
      drawText("RECORD " + fmtTime(rec.time), W / 2, 92, [200, 200, 230], 1, "c");
    }
    if (rc.rival) {                                  // how you did against the loaded ghost
      var dv = me.finished ? me.finishTime - rc.rival.time : null;
      drawText(dv === null ? "RIVAL " + fmtTime(rc.rival.time) :
               dv < 0 ? "BEAT THE RIVAL BY " + (-dv).toFixed(2) + "S" :
               "RIVAL WAS " + dv.toFixed(2) + "S FASTER", W / 2, 102,
               dv !== null && dv < 0 ? [120, 240, 140] : [255, 150, 230], 1, "c");
    }
  } else if (rc.mode === "battle") {
    drawText("BATTLE RESULTS", W / 2, 6, [200, 140, 255], 2, "c");
    for (n = 0; n < res.length; n++) {
      k = res[n][0]; y = 26 + n * 12;
      col = k.player >= 0 ? [255, 255, 120] : [235, 235, 245];
      drawText(PLACE[n], 50, y, PLACE_COL[n], 1);
      if (k.banner) { drawBanner(k.banner, 77, y - 2, 80, 10, this.t); }
      if (rc.teams) { fillRect(66, y - 2, 11, 9, pk(TEAM_COLS[k.team])); }
      fillRect(68, y - 1, 7, 7, pk(k.color));
      drawText(resName(k, rc), 80, y, col, 1);
      this.drawBalloons(k, 160, y - 1, 5);
    }
    if (rc.endWhy) {                            // how it ended (time up wins on balloons left)
      drawText(rc.endWhy + (rc.endWhy === "TIME UP!" ? " MOST BALLOONS WINS" : ""), W / 2, 28 + res.length * 12, [255, 200, 120], 1, "c");
    }
  } else {
    drawText("RESULTS", W / 2, 6, [255, 230, 90], 2, "c");
    for (n = 0; n < res.length; n++) {
      k = res[n][0]; y = 24 + n * 11;
      col = k.player >= 0 ? [255, 255, 120] : [235, 235, 245];
      drawText(PLACE[n], 40, y, PLACE_COL[n], 1);
      if (k.banner) { drawBanner(k.banner, 67, y - 2, 104, 10, this.t); }   // a player's name banner
      if (rc.teams) { fillRect(56, y - 2, 11, 9, pk(TEAM_COLS[k.team])); }
      fillRect(58, y - 1, 7, 7, pk(k.color));
      drawText(resName(k, rc), 70, y, col, 1);
      if (this.cup) {                         // grand prix: time + the points it earned
        drawText(fmtTime(res[n][1]), 178, y, col, 1, "r");
        drawText("+" + CUP_POINTS[n], 210, y, k.player >= 0 ? [255, 230, 90] : [170, 200, 255], 1, "r");
      } else { drawText(fmtTime(res[n][1]), 200, y, col, 1, "r"); }
    }
    var bl = rc.humans[0].bestLap;
    if (bl !== null) {
      drawText("BEST LAP " + fmtTime(bl), 40, 113, [160, 220, 255], 1);
    }

  }
  if (rc.rpRec && rc.rpRec.frames.length > 10 && rc.args) {     // watch it back
    var selfR = this;
    this.button(W - 62, 4, 58, "REPLAY", [255, 120, 120], function () { selfR.replayOpen(); });
    if (!IS_TOUCH) { drawText("START: REPLAY", W - 33, 20, [255, 160, 160], 1, "c"); }
  }
  if (rc.teams) {                                   // team mode: the score, and who won
    var ts = rc.teamScores(), ty = 123;
    darkenRect(30, ty - 2, 180, 10, 0.4);
    drawText(TEAM_NAMES[0] + " " + ts.sc[0], W / 2 - 34, ty, TEAM_COLS[0], 1, "r");
    drawText("-", W / 2 - 28, ty, [220, 220, 240], 1, "c");
    drawText(ts.sc[1] + " " + TEAM_NAMES[1], W / 2 - 22, ty, TEAM_COLS[1], 1);
    drawText(TEAM_NAMES[ts.win] + " TEAM WINS!", W / 2 + 76, ty, TEAM_COLS[ts.win], 1, "r");
  }
  if (Math.floor(this.t * 2) % 2 === 0) {
    drawText(K_OK + " OR TAP" + (this.cup ? " - CUP STANDINGS" :
             rc.mode === "battle" ? " - WHAT NEXT?" : rc.mode === "tt" ? " - TRY AGAIN" :
             " - RACE AGAIN"), W / 2, 132, [255, 255, 255], 1, "c");
  }
  if (!this.cup) {
    drawText(K_BACK + (rc.mode === "battle" ? " - ARENAS" : " - TRACK LIST"), W / 2, 144,
             [200, 200, 220], 1, "c");
  }
};

// ---------------------------------------------------------------- settings
// one list, used on its own page (from the title) and inside the pause menu
Game.prototype.setItems = function (inPause) {
  var a = [{ n: "MUSIC", vol: "music" }, { n: "EFFECTS", vol: "sfx" },
           { n: "DRAW DIST", rng: "draw", lo: 0.3, hi: 1.6, step: 0.1, def: 1 }];
  if (TILT_OK) { a.push({ n: "TILT STEERING", tog: "tilt" }); }
  a.push({ n: "STEER ASSIST", tog: "assist" });
  a.push({ n: "SMOOTH DISTANCE", tog: "smoothfar", def: true });
  a.push({ n: "CRT FILTER", tog: "crt" });
  a.push({ n: "FPS COUNTER", tog: "fps" });
  if (!inPause) {
    a.push({ n: "CONTROLS", act: "binds" }); a.push({ n: "HUD LAYOUT", act: "hud" });
    a.push({ n: "SAVE CODE", pair: [["COPY", "savecode"], ["LOAD", "loadcode"]] });
  }
  if (inPause && IS_TOUCH) { a.push({ n: "MOVE BUTTONS", act: "layout" }); }
  a.push({ n: "BACK", act: "back" });
  return a;
};
function setOn(key) { return key === "fps" ? !!DEBUG_PERF : !!Settings.get(key, key === "smoothfar"); }
Game.prototype.setToggle = function (key) {
  var on = !setOn(key);
  if (key === "tilt") { setTilt(on); }
  else if (key === "fps") { DEBUG_PERF = on; Settings.set("fps", on); }
  else { Settings.set(key, on); if (key === "crt") { applyCRT(); } }
};
// returns "back" when the player leaves the list
Game.prototype.settingsNav = function (m, inPause) {
  var items = this.setItems(inPause), n = items.length;
  this.setSel = Math.min(this.setSel || 0, n - 1);
  if (m.up) { this.setSel = (this.setSel + n - 1) % n; }
  if (m.down) { this.setSel = (this.setSel + 1) % n; }
  var it = items[this.setSel];
  if (it.vol && (m.left || m.right)) { this.nudgeVolume(it.vol, m.right ? 0.1 : -0.1); }
  if (it.rng && (m.left || m.right)) { this.nudgeRange(it, m.right ? 1 : -1); }
  if (it.tog && (m.left || m.right)) { this.setToggle(it.tog); }
  if (it.pair && (m.left || m.right)) { this.pairSide = m.right ? 1 : 0; }
  if (m.back || m.pause) { return "back"; }
  if (m.confirm) { return this.setDo(it.pair ? { act: it.pair[this.pairSide || 0][1] } : it); }
  return null;
};
Game.prototype.setDo = function (it) {
  if (it.tog) { this.setToggle(it.tog); }
  else if (it.act === "layout") { openLayoutEditor(); }
  else if (it.act === "hud") { if (IS_TOUCH) { openLayoutEditor(); } else { this.hudEditOpen("settings"); } }
  else if (it.act === "binds") { this.go("binds"); this.bindRow = 0; this.bindCol = 0; this.bindWait = null; }
  else if (it.act === "savecode") { saveCodeCopy(this); }
  else if (it.act === "loadcode") { saveCodeLoad(this); }
  else if (it.act === "back") { return "back"; }
  return null;
};
// draws the list in a box; onBack runs for the BACK row when tapped
Game.prototype.drawSettingsList = function (inPause, x0, y0, w, gap, onBack) {
  var self = this, items = this.setItems(inPause);
  items.forEach(function (it, n) {
    var y = y0 + n * gap, on = n === self.setSel;
    if (on) { fillRect(x0 + 2, y - 4, w - 4, gap - 1, pk([60, 54, 120])); }
    var tc = on ? [255, 255, 255] : [190, 190, 220];
    if (it.vol) {                              // slider: tap left / right half
      var v = Settings.get(it.vol, 1), bx = x0 + w - 70, bw = 62;
      drawText(it.n, x0 + 8, y, tc, 1);
      fillRect(bx, y + 1, bw, 4, pk([70, 70, 110]));
      fillRect(bx, y + 1, Math.round(bw * v), 4, pk(it.vol === "music" ? [120, 200, 255] : [255, 200, 90]));
      fillRect(bx + Math.round(bw * v) - 1, y - 1, 3, 8, pk([255, 255, 255]));
      self.addHot(x0, y - 4, bx - x0, gap, function () { self.setSel = n; }, function () { self.setSel = n; });
      self.addDrag(bx, y - 4, bw, gap, function (f) {        // slide the bar with a finger or the mouse
        self.setSel = n; self.nudgeVolume(it.vol, Math.round(f * 20) / 20 - Settings.get(it.vol, 1));
      });
    } else if (it.rng) {                       // a number slider (draw distance)
      var rv = Settings.get(it.rng, it.def), rx = x0 + w - 70, rw = 62, rf = (rv - it.lo) / (it.hi - it.lo);
      drawText(it.n, x0 + 8, y, tc, 1);
      drawText(rv.toFixed(1) + "X", rx - 4, y, [200, 220, 255], 1, "r");
      fillRect(rx, y + 1, rw, 4, pk([70, 70, 110]));
      fillRect(rx, y + 1, Math.round(rw * rf), 4, pk([150, 230, 160]));
      fillRect(rx + Math.round(rw * rf) - 1, y - 1, 3, 8, pk([255, 255, 255]));
      self.addHot(x0, y - 4, rx - x0 - 20, gap, function () { self.setSel = n; }, function () { self.setSel = n; });
      self.addDrag(rx, y - 4, rw, gap, function (f) {
        self.setSel = n; var want = it.lo + f * (it.hi - it.lo);
        var steps = Math.round((want - Settings.get(it.rng, it.def)) / it.step);
        if (steps) { self.nudgeRange(it, steps); }
      });
    } else if (it.tog) {                       // on / off switch
      var o = setOn(it.tog);
      drawText(it.n, x0 + 8, y, tc, 1);
      fillRect(x0 + w - 34, y - 2, 26, 10, pk(o ? [60, 170, 80] : [80, 70, 110]));
      fillRect(x0 + w - 34 + (o ? 14 : 1), y - 1, 11, 8, pk([255, 255, 255]));
      drawText(o ? "ON" : "OFF", x0 + w - 40, y, o ? [140, 255, 150] : [170, 160, 200], 1, "r");
      self.addHot(x0, y - 4, w, gap, function () { self.setSel = n; self.setToggle(it.tog); }, function () { self.setSel = n; });
    } else if (it.pair) {                       // two buttons on one row (save code: copy / load)
      drawText(it.n, x0 + 8, y, tc, 1);
      it.pair.forEach(function (pp, q) {
        var bx2 = x0 + w - 66 + q * 33, hi = on && (self.pairSide || 0) === q;
        fillRect(bx2, y - 2, 30, 10, pk(hi ? [255, 230, 90] : [90, 84, 140]));
        fillRect(bx2 + 1, y - 1, 28, 8, pk([30, 26, 66]));
        drawText(pp[0], bx2 + 15, y, hi ? [255, 240, 160] : [200, 200, 230], 1, "c");
        self.addHot(bx2, y - 4, 30, gap, function () { self.setSel = n; self.pairSide = q; self.setDo({ act: pp[1] }); },
                    function () { self.setSel = n; self.pairSide = q; });
      });
    } else {
      drawText(it.n, x0 + w / 2, y, tc, 1, "c");
      self.addHot(x0, y - 4, w, gap, function () {
        self.setSel = n; if (self.setDo(it) === "back") { onBack(); }
      }, function () { self.setSel = n; });
    }
  });
  var cur = items[this.setSel] || {};
  if (cur.rng === "draw") {
    drawText("LOWER - FASTER ON OLD PHONES. 1.0X IS NORMAL", x0 + w / 2, y0 + items.length * gap + 2, [255, 230, 140], 1, "c");
  }
  if (cur.tog === "tilt") {
    drawText(tiltStatus(),
             x0 + w / 2, y0 + items.length * gap + 2, [255, 230, 140], 1, "c");
  }
};
Game.prototype.drawSettingsPage = function () {
  var self = this;
  this.menuBg("SETTINGS", [170, 200, 255]);
  var nS = this.setItems(false).length, gS = nS > 10 ? 10 : nS > 8 ? 12 : 15;
  darkenRect(40, 28, 160, 8 + nS * gS, 0.55);   // (draw distance takes a row)
  this.drawSettingsList(false, 40, 34, 160, gS, function () { self.go("title"); self.cursor = 3; });
};

// ---------------------------------------------------------------- pause menu
var PAUSE_ITEMS = ["RESUME", "RESTART", "QUIT", "SETTINGS"];
function pauseVol(n) { return null; }
Game.prototype.setPause = function (on) {
  var rc = this.race;
  rc.paused = on;
  this.pm = { sel: 0, ask: null, yes: 0 };
  if (rc.state === "intro") {               // the pre-race pad pauses / carries on too
    if (on) { if (rc.introSnd) { try { rc.introSnd.stop(); } catch (e) { } rc.introSnd = null; } }
    else { rc.introSnd = Sfx.play("ready", { offset: Math.min(7.8, rc.introT) }); }
  }
};
Game.prototype.pauseDo = function (n) {
  var pm = this.pm;
  if (n === 0) { this.setPause(false); }
  else if (n === 1 || n === 2) { pm.ask = n; pm.yes = 0; }      // "are you sure?"
  else if (PAUSE_ITEMS[n] === "SETTINGS") { pm.page = "set"; this.setSel = 0; }
  else if (PAUSE_ITEMS[n] === "SMOKE") { this.setPause(false); openSmokePanel(); }   // live tuning
  pm.sel = n;
};
Game.prototype.pauseAnswer = function (yes) {
  var pm = this.pm, what = pm.ask;
  pm.ask = null;
  if (!yes) { return; }
  this.race.paused = false;
  if (what === 1 && this.race.netClient) { return; }
  if (what === 1) { this.startRace(); }                          // restart this race
  else { this.quitRace(); }                                      // quit to the track list
};
Game.prototype.pauseMenu = function (m) {
  var pm = this.pm || (this.pm = { sel: 0, ask: null, yes: 0 });
  if (pm.page === "set") {
    if (this.settingsNav(m, true) === "back") { pm.page = null; }
    return;
  }
  if (pm.ask) {
    if (m.left || m.right || m.up || m.down) { pm.yes = 1 - pm.yes; }
    if (m.confirm) { this.pauseAnswer(pm.yes === 1); }
    else if (m.back) { pm.ask = null; }
    return;
  }
  if (m.up) { pm.sel = (pm.sel + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length; }
  if (m.down) { pm.sel = (pm.sel + 1) % PAUSE_ITEMS.length; }
  if (pauseVol(pm.sel) && (m.left || m.right)) { this.nudgeVolume(pauseVol(pm.sel), m.right ? 0.1 : -0.1); }
  if (m.pause || m.back) { this.setPause(false); return; }
  if (m.confirm) { this.pauseDo(pm.sel); }
};
Game.prototype.nudgeRange = function (it, dir) {
  var v = Settings.get(it.rng, it.def) + dir * it.step;
  Settings.set(it.rng, Math.max(it.lo, Math.min(it.hi, Math.round(v * 10) / 10)));
};
Game.prototype.nudgeVolume = function (which, d) {
  var v = Settings.get(which, 1);
  v = Math.max(0, Math.min(1, Math.round((v + d) * 10) / 10));
  Settings.set(which, v);
  Sfx.setVolumes(Settings.get("music", 1), Settings.get("sfx", 1));
};
Game.prototype.drawPause = function () {
  var self = this, pm = this.pm || (this.pm = { sel: 0, ask: null, yes: 0 });
  var cx = W / 2, x0 = cx - 70;
  if (typeof editing !== "undefined" && editing) {   // moving buttons: keep the view clear
    drawText("DRAG A BUTTON TO MOVE IT", cx, 70, [255, 255, 255], 1, "c");
    return;
  }
  darkenRect(0, 0, W, H, 0.45);
  if (pm.page === "set") {                   // settings: a taller panel, so every row (BACK too) fits inside it
    var nSet = this.setItems(true).length, gS = Math.min(13, Math.floor(118 / nSet));
    fillRect(x0 - 2, 3, 144, 154, pk([255, 255, 255]));
    fillRect(x0, 5, 140, 150, pk([26, 22, 60]));
    drawText("SETTINGS", cx, 9, [170, 200, 255], 2, "c");
    this.drawSettingsList(true, x0, 28, 140, gS, function () { pm.page = null; });
    return;
  }
  fillRect(x0 - 2, 14, 144, 134, pk([255, 255, 255]));
  fillRect(x0, 16, 140, 130, pk([26, 22, 60]));
  drawText("PAUSED", cx, 22, [255, 230, 90], 2, "c");
  PAUSE_ITEMS.forEach(function (name, n) {
    var y = 46 + n * 20, on = n === pm.sel && !pm.ask;
    if (on) { fillRect(x0 + 4, y - 4, 132, 15, pk([60, 54, 120])); }
    if (!pauseVol(n)) {
      drawText(name, cx, y, on ? [255, 255, 255] : [190, 190, 220], 1, "c");
      self.addHot(x0 + 4, y - 4, 132, 17, function () { self.pauseDo(n); }, function () { pm.sel = n; });
    } else {                                 // volume slider: tap left / right half
      var which = pauseVol(n), v = Settings.get(which, 1);
      drawText(name, x0 + 10, y, on ? [255, 255, 255] : [190, 190, 220], 1);
      var bx = x0 + 62, bw = 64;
      fillRect(bx, y + 1, bw, 4, pk([70, 70, 110]));
      fillRect(bx, y + 1, Math.round(bw * v), 4, pk(which === "music" ? [120, 200, 255] : [255, 200, 90]));
      fillRect(bx + Math.round(bw * v) - 1, y - 1, 3, 8, pk([255, 255, 255]));
      self.addHot(x0 + 4, y - 4, 66, 17, function () { pm.sel = n; self.nudgeVolume(which, -0.1); }, function () { pm.sel = n; });
      self.addHot(x0 + 70, y - 4, 66, 17, function () { pm.sel = n; self.nudgeVolume(which, 0.1); }, function () { pm.sel = n; });
    }
  });
  if (pm.ask) {
    darkenRect(0, 0, W, H, 0.6);
    fillRect(cx - 62, 54, 124, 52, pk([255, 255, 255]));
    fillRect(cx - 60, 56, 120, 48, pk([60, 20, 30]));
    drawText((pm.ask === 1 ? "RESTART" : "QUIT") + " - ARE YOU SURE?", cx, 62, [255, 230, 90], 1, "c");
    ["NO", "YES"].forEach(function (label, yv) {
      var bx = cx - 50 + yv * 54, on = pm.yes === yv;
      fillRect(bx, 80, 46, 16, pk(on ? [255, 255, 255] : [120, 90, 100]));
      fillRect(bx + 1, 81, 44, 14, pk(on ? (yv ? [200, 60, 60] : [60, 140, 70]) : [70, 40, 50]));
      drawText(label, bx + 23, 85, [255, 255, 255], 1, "c");
      self.addHot(bx - 2, 76, 50, 24, function () { self.pauseAnswer(yv === 1); }, function () { pm.yes = yv; });
    });
  }
};

// coin counter: gold coin + "x7" (flashes when you lose some)
Game.prototype.drawCoins = function (k, x, y) {
  if (k.coinFlash === undefined) { k.coinFlash = 0; }
  if (k.coinsLost) { k.coinFlash = 1; k.coinsLost = 0; }
  k.coinFlash = Math.max(0, k.coinFlash - 1 / 60);
  var flash = k.coinFlash > 0 && Math.floor(this.t * 12) % 2;
  fillRect(x, y, 5, 7, pk([255, 205, 40])); fillRect(x + 1, y + 1, 2, 5, pk([255, 245, 160]));
  drawText("X" + k.coins, x + 8, y + 1, flash ? [255, 170, 60] : k.coins >= COIN_MAX ? [255, 70, 70] : [255, 255, 255], 1);
};

// results: coins tick across into the bank, one chime per coin
Game.prototype.drawCashIn = function (xr, y) {
  var c = this.cash;
  if (!c) { return; }
  c.t += 1 / 60;
  var want = Math.min(c.got, Math.max(0, Math.floor((c.t - 0.6) * 10)));
  while (c.shown < want) { c.shown++; Sfx.coin(c.shown); }
  var left = c.got - c.shown, bank = c.from + c.shown;
  var txt = "+" + left + "  BANK " + bank;
  var w = textW(txt, 1);
  fillRect(xr - w - 9, y - 1, 5, 7, pk([255, 205, 40])); fillRect(xr - w - 8, y, 2, 5, pk([255, 245, 160]));
  drawText(txt, xr, y, left > 0 ? [255, 230, 90] : [255, 255, 255], 1, "r");
};

// after a race: your place, big, before the full results
Game.prototype.drawPlacing = function (rc) {
  var res = rc.results(), self = this, two = rc.humans.length >= 2;
  darkenRect(0, 0, W, H, 0.25);
  rc.humans.forEach(function (h, i) {
    var place = 0;
    for (var n = 0; n < res.length; n++) { if (res[n][0] === h) { place = n; } }
    var cx = two ? (i ? 180 : 60) : W / 2, big = two ? 3 : 5;
    var bob = Math.round(Math.sin(self.t * 4 + i) * 2);
    if (two) { drawText("P" + (i + 1), cx, 18, i ? [120, 200, 255] : [255, 140, 140], 1, "c"); }
    drawText(PLACE[place], cx, (two ? 40 : 34) + bob, PLACE_COL[place], big, "c");
    drawText(h.name, cx, two ? 72 : 82, h.color, 2, "c");
    if (self.cup) {
      drawText("+" + CUP_POINTS[place] + " POINTS", cx, two ? 90 : 100, [255, 240, 160], two ? 1 : 2, "c");
    } else if (place === 0 && Math.floor(self.t * 6) % 2) {
      drawText("WINNER!", cx, 100, [255, 230, 90], 2, "c");
    }
  });
  if (Math.floor(this.t * 2) % 2 === 0) {
    drawText(IS_TOUCH ? "TAP TO CONTINUE" : K_OK + " TO CONTINUE", W / 2, 136, [255, 255, 255], 1, "c");
  }
};

// after the placing: your coins hop off the big coin into the coin bank
// (drawn like the bank in the menus' top corner), which bounces as each lands
Game.prototype.drawCoinReport = function () {
  var c = this.cash || { got: 0, from: 0, t: 0, shown: 0 };
  darkenRect(0, 0, W, H, 0.35);
  drawText("COINS", W / 2, 14, [255, 215, 60], 3, "c");
  c.t += 1 / 60;
  var want = Math.min(c.got, Math.max(0, Math.floor((c.t - 0.7) * 8)));
  c.fly = c.fly || []; c.landed = c.landed || 0;
  while (c.shown < want) { c.shown++; c.fly.push({ t: 0, sx: rand(-4, 4) }); }
  var left = c.got - c.shown, bank = c.from + c.landed;
  // the big spinning coin, and "x N" beside it
  var cw = Math.abs(Math.cos(this.t * 4)), cs = 26, cx = W / 2 - 22, cy = 48;
  fillRect(Math.round(cx - cs * cw / 2), cy, Math.max(2, Math.round(cs * cw)), cs, pk([255, 205, 40]));
  if (cw > 0.4) { fillRect(Math.round(cx - cs * cw / 4), cy + 4, Math.max(1, Math.round(cs * cw / 2)), cs - 8, pk([255, 245, 160])); }
  drawText("X" + left, cx + 18, cy + 6, left > 0 ? [255, 230, 90] : [170, 170, 200], 2);
  // the bank: a coin picture and the total, like the corner bank - it hops when a coin drops in
  this.bankPop = Math.max(0, (this.bankPop || 0) - 1 / 60);
  var bt = String(bank), bw = textW(bt, 2) + 14, bx = W / 2 - bw / 2;
  var hop = this.bankPop > 0 ? Math.round(Math.sin(this.bankPop / 0.18 * Math.PI) * 3) : 0, by = 98 - hop;
  fillRect(bx - 4, by - 3, bw + 8, 20, pk([255, 205, 40])); fillRect(bx - 3, by - 2, bw + 6, 18, pk([30, 26, 60]));
  blit(COIN_ICON, bx + 4, by + 11, 2, false, 0);
  drawText(bt, bx + 13, by + 1, this.bankPop > 0 ? [255, 255, 255] : [255, 230, 120], 2);
  for (var fi = c.fly.length - 1; fi >= 0; fi--) {               // coins hopping across into it
    var fl = c.fly[fi]; fl.t += 1 / 60;
    var fu = Math.min(1, fl.t / 0.42), fe = fu * fu * (3 - 2 * fu);
    var tx = bx + 4, ty = by + 7;
    var fx = cx + fl.sx + (tx - cx - fl.sx) * fe, fy = cy + 13 + (ty - cy - 13) * fe - Math.sin(Math.PI * fu) * 14;
    if (fu >= 1) { c.fly.splice(fi, 1); c.landed++; Sfx.coin(c.landed); this.bankPop = 0.18; continue; }
    blit(COIN_ICON, Math.round(fx), Math.round(fy), 1.4, false, 0);
  }
  if (c.got === 0) { drawText("NO COINS THIS TIME", W / 2, 126, [200, 200, 230], 1, "c"); }
  if (Math.floor(this.t * 2) % 2 === 0) {
    drawText(IS_TOUCH ? "TAP TO CONTINUE" : K_OK + " TO CONTINUE", W / 2, 142, [255, 255, 255], 1, "c");
  }
};

// CPU engines: the 3 CPUs nearest a player get their own engine sound,
// louder the closer they are, pitched by their speed (heavier karts lower).
var CPU_ENG_SLOTS = 3, CPU_ENG_RANGE = 260;
Game.prototype.cpuEngines = function (st, rc) {
  var slots = this.engSlots || (this.engSlots = []), i, j;
  var racing = st === "race" && rc && !rc.paused &&
               rc.state !== "intro";
  var want = [];
  if (racing) {
    for (i = 0; i < rc.karts.length; i++) {
      var k = rc.karts[i];
      if ((k.player >= 0 && !rc.listener) || k.out || k.fall > 0) { continue; }
      var d = 1e9;
      var LS = rc.listener ? [rc.listener] : rc.humans;
      if (k === rc.listener) { continue; }
      for (j = 0; j < LS.length; j++) { d = Math.min(d, Math.hypot(LS[j].x - k.x, LS[j].y - k.y)); }
      if (d < CPU_ENG_RANGE) { want.push([d, k]); }
    }
    want.sort(function (a, b) { return a[0] - b[0]; });
    want = want.slice(0, CPU_ENG_SLOTS);
  }
  // keep a kart in the same slot while it stays near (no jumps in the sound)
  var keep = want.map(function (w) { return w[1]; });
  for (i = 0; i < CPU_ENG_SLOTS; i++) { if (slots[i] && keep.indexOf(slots[i]) < 0) { slots[i] = null; } }
  keep.forEach(function (k) {
    if (slots.indexOf(k) >= 0) { return; }
    for (var s = 0; s < CPU_ENG_SLOTS; s++) { if (!slots[s]) { slots[s] = k; return; } }
  });
  for (i = 0; i < CPU_ENG_SLOTS; i++) {
    var ck = slots[i];
    if (!ck || ck.jet > 0) { Sfx.engine(10 + i, 0, false); continue; }
    var dd = 1e9;
    var LS2 = rc.listener ? [rc.listener] : rc.humans;
    for (j = 0; j < LS2.length; j++) { dd = Math.min(dd, Math.hypot(LS2[j].x - ck.x, LS2[j].y - ck.y)); }
    var v = 1 - dd / CPU_ENG_RANGE;
    var spd = Math.max(0, ck.v) / BASE_SPEED + (ck.boost > 0 ? 0.05 : 0);
    Sfx.engine(10 + i, Math.max(0.35, spd), true, 1.15 * v * v, 1 / Math.pow(ck.weight, 0.18));
  }
};

// ---- house rules (VS and battle, and online rooms): CPUs, teams, CPU level, items
Game.prototype.houseRules = function () {
  var r = Settings.get("rules", null) || {};
  return { cpus: r.cpus !== false, teams: !!r.teams, cpuLv: r.cpuLv === undefined ? 1 : r.cpuLv,
           items: ITEM_SETS[r.items] ? r.items : "all" };
};
Game.prototype.rulesOpen = function (net) {
  this.rulesNet = !!net; this.rulesSel = 0; this.go("rules");
};
Game.prototype.rulesRows = function () {
  var r = this.houseRules();
  return [["CPU RACERS", r.cpus ? "ON" : "OFF"], ["TEAMS", r.teams ? "RED VS BLUE" : "OFF"],
          ["CPU LEVEL", ["EASY", "NORMAL", "HARD"][r.cpuLv]], ["ITEMS", ITEM_SETS[r.items].name]];
};
Game.prototype.rulesNudge = function (row, d) {
  var r = this.houseRules();
  if (row === 0) { r.cpus = !r.cpus; }
  else if (row === 1) { r.teams = !r.teams; }
  else if (row === 2) { r.cpuLv = (r.cpuLv + d + 3) % 3; }
  else if (row === 3) { var n = ITEM_SET_IDS.indexOf(r.items); r.items = ITEM_SET_IDS[(n + d + ITEM_SET_IDS.length) % ITEM_SET_IDS.length]; }
  Settings.set("rules", r);
  if (this.rulesNet && Net.role === "host") { Net.hostLobby(this); }
};
Game.prototype.rulesNext = function () {
  if (this.rulesNet) { this.go("lobby"); Net.hostLobby(this); return; }
  this.rulesDone = true; this.afterRacers();
};
Game.prototype.drawRules = function () {
  var self = this, rows = this.rulesRows();
  this.menuBg("HOUSE RULES", [255, 200, 90]);
  drawText(this.rulesNet ? "FOR EVERYONE IN THE ROOM" : this.mode === "battle" ? "BATTLE" : "VS RACE", W / 2, 24, [200, 200, 235], 1, "c");
  darkenRect(24, 34, 192, 80, 0.55);
  rows.forEach(function (r, n) {
    var y = 40 + n * 18, on = self.rulesSel === n;
    if (on) { fillRect(26, y - 4, 188, 15, pk([60, 54, 120])); }
    drawText(r[0], 34, y, [200, 200, 235], 1);
    drawText("< " + r[1] + " >", 160, y, on ? [255, 230, 90] : [255, 255, 255], 1, "c");
    self.addHot(110, y - 4, 50, 15, function () { self.rulesSel = n; self.rulesNudge(n, -1); });
    self.addHot(160, y - 4, 54, 15, function () { self.rulesSel = n; self.rulesNudge(n, 1); });
    self.addHot(26, y - 4, 84, 15, function () { self.rulesSel = n; self.rulesNudge(n, 1); }, function () { self.rulesSel = n; });
  });
  var lbl = this.rulesNet ? "DONE" : "NEXT";
  this.button(90, 122, 60, lbl, this.rulesSel === 4 ? [90, 240, 110] : [70, 180, 90], function () { self.rulesNext(); });
  var hint = this.houseRules();
  if (!hint.cpus && this.mode === "battle" && !this.rulesNet && this.players < 2) { drawText("1 PLAYER: CPUS STAY IN", W / 2, 142, [255, 200, 120], 1, "c"); }
};
Game.prototype.rulesKeys = function (m) {
  if (m.up) { this.rulesSel = (this.rulesSel + 4) % 5; }
  if (m.down) { this.rulesSel = (this.rulesSel + 1) % 5; }
  if (this.rulesSel < 4) { if (m.left) { this.rulesNudge(this.rulesSel, -1); } if (m.right) { this.rulesNudge(this.rulesSel, 1); } }
  if (m.back) { this.goBack(); }
  else if (m.confirm) { if (this.rulesSel === 4) { this.rulesNext(); } else { this.rulesSel = 4; } }
};
