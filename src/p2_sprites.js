// ---- clipping: world drawing stays inside its split-screen view
var CLIP = { x0: 0, y0: 0, x1: FBW, y1: H };
function setClip(x0, y0, x1, y1) {
  CLIP.x0 = x0; CLIP.y0 = y0; CLIP.x1 = x1; CLIP.y1 = y1;
}
function fillRectC(x, y, w, h, col) {
  x += OX; y += OY;
  var x0 = Math.max(CLIP.x0, x | 0), y0 = Math.max(CLIP.y0, y | 0);
  var x1 = Math.min(CLIP.x1, (x + w) | 0), y1 = Math.min(CLIP.y1, (y + h) | 0);
  for (var yy = y0; yy < y1; yy++) {
    for (var xx = x0; xx < x1; xx++) { fb[yy * FBW + xx] = col; }
  }
}
// solid triangle (screen space, OX/CLIP aware) - for the 3D ramp
function fillTri(x0, y0, x1, y1, x2, y2, col) {
  var t;
  if (y1 < y0) { t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; }
  if (y2 < y0) { t = x0; x0 = x2; x2 = t; t = y0; y0 = y2; y2 = t; }
  if (y2 < y1) { t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
  if (y2 - y0 < 0.01) { return; }
  var ya = Math.max(CLIP.y0, Math.ceil(y0 - 0.5)), yb = Math.min(CLIP.y1 - 1, Math.floor(y2 - 0.5));
  for (var y = ya; y <= yb; y++) {
    var yc = y + 0.5;
    var xa = x0 + (x2 - x0) * (yc - y0) / (y2 - y0), xb;
    if (yc < y1) { xb = y1 - y0 < 0.01 ? x1 : x0 + (x1 - x0) * (yc - y0) / (y1 - y0); }
    else { xb = y2 - y1 < 0.01 ? x1 : x1 + (x2 - x1) * (yc - y1) / (y2 - y1); }
    if (xa > xb) { t = xa; xa = xb; xb = t; }
    var sx = Math.max(CLIP.x0, Math.ceil(xa + OX - 0.5)), ex = Math.min(CLIP.x1 - 1, Math.floor(xb + OX - 0.5));
    var row = y * FBW;
    for (var x = sx; x <= ex; x++) { fb[row + x] = col; }
  }
}
function fillQuad(a, b, c, d, col) {
  fillTri(a[0], a[1], b[0], b[1], c[0], c[1], col);
  fillTri(a[0], a[1], c[0], c[1], d[0], d[1], col);
}
// a soft see-through round puff (smoke): colour col at strength a (0..1)
function puffC(cx, cy, r, col, a) {
  if (a <= 0.01 || r < 0.5) { return; }
  cx += OX; cy += OY;
  var y0 = Math.max(CLIP.y0, Math.floor(cy - r)), y1 = Math.min(CLIP.y1, Math.ceil(cy + r));
  var cr = col[0], cg = col[1], cb = col[2];
  for (var yy = y0; yy < y1; yy++) {
    var dy = (yy + 0.5 - cy) / r, hw = r * Math.sqrt(Math.max(0, 1 - dy * dy));
    var x0 = Math.max(CLIP.x0, Math.round(cx - hw)), x1 = Math.min(CLIP.x1, Math.round(cx + hw));
    var aa = a * (1 - dy * dy * 0.5);               // thinner at the top and bottom edge
    for (var xx = x0; xx < x1; xx++) {
      var i = yy * FBW + xx, c = fb[i];
      var r0 = c & 255, g0 = (c >> 8) & 255, b0 = (c >> 16) & 255;
      fb[i] = (0xFF000000 | (((b0 + (cb - b0) * aa) | 0) << 16) | (((g0 + (cg - g0) * aa) | 0) << 8) |
               ((r0 + (cr - r0) * aa) | 0)) >>> 0;
    }
  }
}
// pixel-art smoke puff: a chunky round blob in 3 greys (light top-left,
// shade bottom-right), faded with an ordered dither instead of see-through
var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
var SMOKE_COLS = [pk([238, 238, 242]), pk([206, 206, 214]), pk([168, 168, 180])];
function puffPix(cx, cy, r, op) {
  r = Math.max(1, Math.round(r));
  if (op <= 0.03) { return; }
  cx = Math.round(cx) + OX; cy = Math.round(cy) + OY;
  var th = op * 16, y0 = Math.max(CLIP.y0, cy - r), y1 = Math.min(CLIP.y1, cy + r + 1);
  for (var yy = y0; yy < y1; yy++) {
    var dy = yy - cy;
    for (var xx = Math.max(CLIP.x0, cx - r); xx < Math.min(CLIP.x1, cx + r + 1); xx++) {
      var dx = xx - cx, d2 = dx * dx + dy * dy;
      if (d2 > r * r + r * 0.6) { continue; }
      if (BAYER4[(xx & 3) + ((yy & 3) << 2)] >= th) { continue; }
      var tone = dx + dy;                            // light from the top left
      fb[yy * FBW + xx] = SMOKE_COLS[tone < -r * 0.5 ? 0 : tone < r * 0.6 ? 1 : 2];
    }
  }
}
// a pixel-art cartoon cloud (like DS kart drift smoke): a few round lobes,
// white on top, grey underneath, thinned out with a dither as it fades.
// u = age 0..1 (gets greyer)
function cloudPix(cx, cy, R, op, u, seed, tint) {
  if (op <= 0.03 || R < 1) { return; }
  var lobes = [[0, 0, 1], [-0.62, 0.22, 0.72], [0.6, 0.18, 0.76], [0.12 * Math.sin(seed), -0.5, 0.66]];
  var top, mid, low;
  if (tint) {                                       // dust / dirt / snow: the colour of the ground it came off
    top = mix(mix(tint, [255, 255, 255], 0.3), tint, u); mid = tint; low = shade(tint, 0.78 - u * 0.1);
  } else {
    top = mix([252, 252, 252], [196, 196, 204], u); mid = mix([226, 226, 232], [172, 172, 182], u);
    low = mix([196, 196, 206], [150, 150, 162], u);
  }
  var cTop = pk(top), cMid = pk(mid), cLow = pk(low), th = op * 16;
  var x0 = Math.max(CLIP.x0, Math.floor(cx - R * 1.45) + OX), x1 = Math.min(CLIP.x1, Math.ceil(cx + R * 1.45) + OX);
  var y0 = Math.max(CLIP.y0, Math.floor(cy - R * 1.2)), y1 = Math.min(CLIP.y1, Math.ceil(cy + R * 1.05));
  for (var yy = y0; yy < y1; yy++) {
    for (var xx = x0; xx < x1; xx++) {
      var px = xx - OX + 0.5 - cx, py = yy + 0.5 - cy, inside = false;
      for (var l = 0; l < 4; l++) {
        var dx = px - lobes[l][0] * R, dy = py - lobes[l][1] * R, rr = lobes[l][2] * R;
        if (dx * dx + dy * dy <= rr * rr) { inside = true; break; }
      }
      if (!inside) { continue; }
      if (BAYER4[(xx & 3) + ((yy & 3) << 2)] >= th) { continue; }
      var h = py / R;                                   // shade by height
      fb[yy * FBW + xx] = h < -0.25 ? cTop : h < 0.35 ? cMid : cLow;
    }
  }
}
function tintRectC(x, y, w, h, rgb, a) {           // see-through colour (domes, glows)
  x += OX; y += OY;
  var x0 = Math.max(CLIP.x0, x | 0), y0 = Math.max(CLIP.y0, y | 0);
  var x1 = Math.min(CLIP.x1, (x + w) | 0), y1 = Math.min(CLIP.y1, (y + h) | 0);
  var r = rgb[0] * a, g = rgb[1] * a, b = rgb[2] * a, k = 1 - a;
  for (var yy = y0; yy < y1; yy++) {
    for (var xx = x0; xx < x1; xx++) {
      var i = yy * FBW + xx, c = fb[i];
      fb[i] = (0xFF000000 | (Math.min(255, (c & 255) * k + r) << 0) | (Math.min(255, ((c >> 8) & 255) * k + g) << 8) |
               (Math.min(255, ((c >> 16) & 255) * k + b) << 16)) >>> 0;
    }
  }
}
function darkenRectC(x, y, w, h, keep) {
  x += OX; y += OY;
  var x0 = Math.max(CLIP.x0, x | 0), y0 = Math.max(CLIP.y0, y | 0);
  var x1 = Math.min(CLIP.x1, (x + w) | 0), y1 = Math.min(CLIP.y1, (y + h) | 0);
  for (var yy = y0; yy < y1; yy++) {
    for (var xx = x0; xx < x1; xx++) {
      var i = yy * FBW + xx, c = fb[i];
      fb[i] = (0xFF000000 | ((((c >> 16) & 255) * keep) << 16) |
               ((((c >> 8) & 255) * keep) << 8) | ((c & 255) * keep)) >>> 0;
    }
  }
}

// ---- more scenery (Star Cup). solid: false = karts drive through it.
SCENERY.crate = { size: 12, spr: sprite([
  "KKKKKKKKKK", "KOOOOOOOOK", "KOWOOOOWOK", "KOOWOOWOOK", "KOOOWWOOOK",
  "KOOOWWOOOK", "KOOWOOWOOK", "KOWOOOOWOK", "KOOOOOOOOK", "KKKKKKKKKK",
  "KDDDDDDDDK", "KDDDDDDDDK", "KKKKKKKKKK"],
  { K: [70, 40, 20], O: [210, 140, 60], W: [250, 200, 110], D: [150, 95, 40] }) };
SCENERY.balloon = { size: 9, solid: false, float: 16, spr: sprite([
  "..RRRR..", ".RRWRRR.", "RRWRRRRR", "RRRRRRRR", ".RRRRRR.", "..RRRR..",
  "...KK...", "...BB...", "...BB..."],
  { R: [230, 70, 70], W: [255, 210, 210], K: [60, 50, 50],
    B: [140, 90, 50] }) };
SCENERY.torch = { size: 7, spr: sprite([
  "..YO..", ".YOOR.", ".OORR.", "..RR..", ".GGGG.", "..GG..", "..GG..",
  "..GG..", "..GG..", ".GGGG.", "GGGGGG"],
  { Y: [255, 236, 120], O: [255, 150, 40], R: [220, 60, 30],
    G: [110, 100, 100] }) };
SCENERY.palm = { size: 14, spr: sprite([
  "..LL...LL...", ".LLGLLLGLL..", "LGG.LGL.GGL.", "G...LTL...G.",
  ".....T......", ".....T......", "....TT......", "....T.......",
  "....T.......", "...TT.......", "...TT.......", "..TTTT......"],
  { L: [110, 200, 90], G: [40, 130, 60], T: [140, 96, 56] }) };
SCENERY.crystal = { size: 8, spr: sprite([
  "...C....", "..CWC...", "..CWC.C.", ".CCWC.CW", ".CWCCCWC", "CCWCCCCC",
  "CWCCCWCC", ".DDDDDD."],
  { C: [140, 100, 255], W: [225, 210, 255], D: [60, 40, 100] }) };

// ---- items
var ORB_ROWS = ["..CCC..", ".CWWCC.", "CWWCCCC", "CCCCCCB", "CCCCCCB",
                ".CCCCB.", "..BBB.."];
var SEEKER_SPR = sprite(ORB_ROWS,
  { C: [80, 220, 255], W: [255, 255, 255], B: [30, 100, 200] });
var RED_SPR = sprite(ORB_ROWS,
  { C: [240, 50, 50], W: [255, 255, 255], B: [140, 20, 30] });
// tar slick: big, glossy, with a light rim so it shows up on any road
var OIL_SPR = sprite([
  "....OOOOOOOO....", "..OOKKKKKKKKOO..", ".OKKPPKKKKWKKKO.",
  "OKKKKKKKPPKKKKKO", ".OKKKKKKKKKKKKO.", "..OOOOOOOOOOOO.."],
  { O: [215, 215, 230], K: [18, 14, 28], P: [180, 90, 240],
    W: [255, 255, 255] });
var COMET_SPR = sprite([
  "....B....", "..B.L.B..", "...LWL...", ".BLWWWLB.", "BLWWWWWLB",
  ".BLWWWLB.", "...LWL...", "..B.L.B..", "....B...."],
  { B: [40, 90, 230], L: [110, 180, 255], W: [240, 250, 255] });
var SURGE_SPR = sprite([
  ".....Y.....", "....YWY....", "YYYYYWYYYYY", ".YYWWWWWYY.",
  "..YYWWWYY..", "..YYY.YYY..", ".YY.....YY."],
  { Y: [255, 210, 40], W: [255, 250, 200] });
var TURBO_SPR = sprite(["....YY....", "...YOOY...", "..YOOOOY..",
  ".YOOWWOOY.", "YOOWWWWOOY", "YYYOWWOYYY", "..YOWWOY..", "..YOOOOY..",
  "..YOOOOY..", "..YYYYYY.."],
  { Y: [255, 230, 80], O: [240, 120, 30], W: [255, 250, 220] });
var GOLD_SPR = sprite(["....YY....", "...YOOY...", "..YOOOOY..",
  ".YOOWWOOY.", "YOOWWWWOOY", "YYYOWWOYYY", "..YOWWOY..", "..YOOOOY..",
  "..YOOOOY..", "..YYYYYY.."],
  { Y: [255, 250, 200], O: [240, 190, 30], W: [255, 255, 255] });     // super turbo: gold
var BOMB_ROWS = [".....YF..", "....F....", "...GG....", "..KKKKK..",
                 ".KKWKKKK.", "KKWKKKKKK", "KKKKKKKKK", "KKKKKKKKK",
                 ".KKKKKKK.", "..KKKKK.."];
var BOMB_SPR = sprite(BOMB_ROWS, { Y: [255, 240, 120], F: [255, 130, 40],
  G: [150, 150, 160], K: [34, 30, 46], W: [200, 200, 220] });
var BOMB_RED = sprite(BOMB_ROWS, { Y: [255, 240, 120], F: [255, 130, 40],
  G: [150, 150, 160], K: [200, 40, 40], W: [255, 200, 200] });   // about to blow
// ghost: a sheet ghost with a wavy hem; zap: a lightning bolt; ink: a little squid
var GHOST_SPR = sprite([
  "...WWWWW...", "..WWWWWWW..", ".WWWWWWWWW.", ".WKKWWWKKWW", ".WKKWWWKKWW",
  "WWWWWWWWWWW", "WWWWPPPWWWW", "WWWWPPPWWWW", "WWWWWWWWWWW", "WWWWWWWWWWW",
  "WW.WWW.WWW.", "W...W...W.."],
  { W: [236, 236, 252], K: [40, 30, 70], P: [240, 120, 170] });
var ZAP_SPR = sprite([
  "......YYYY", ".....YWYY.", "....YWYY..", "...YWYY...", "..YWWYYYY.",
  ".YYYYYWY..", "....YWY...", "...YWY....", "..YWY.....", "..YY......", ".Y........"],
  { Y: [255, 210, 40], W: [255, 250, 210] });
var INK_SPR = sprite([
  "......OO......", ".....OHHO.....", "....OHWLPO....", "...OHWLLPPO...", "..OHLLPPPPDO..", ".OHLLPPPPPPDO.", ".OLPPPPPPPPDO.", "OLPWWKPPWWKPDO", "OLPWWKPPWWKPDO", "OPPPCPPPPCPPDO", ".OPPPPPPPPPDO.", "..ODDPPPPDDO..", ".OPDOPDDPODPO.", ".OPDOPDDPODPO.", "OPDO.ODDO.OPDO", "ODO..OPDO..ODO", ".O....OO....O."],
  { O: [58, 20, 78], H: [244, 190, 255], L: [214, 128, 240], P: [176, 90, 210], D: [118, 48, 158], W: [255, 255, 255], K: [24, 14, 34], C: [255, 130, 180] });
var ICONS = { GOLD: GOLD_SPR, GHOST: GHOST_SPR, ZAP: ZAP_SPR, INK: INK_SPR, TURBO: TURBO_SPR, TURBO3: TURBO_SPR, OIL: OIL_SPR,
              RED: RED_SPR, RED3: RED_SPR, SEEKER: SEEKER_SPR,
              COMET: COMET_SPR, SURGE: SURGE_SPR, BOMB: BOMB_SPR };
// fake item box: same colours, but the "?" is upside down (the tell)
var FAKE_FRAMES = [[255, 90, 90], [255, 200, 60], [120, 230, 90], [80, 200, 255],
 [170, 120, 255], [255, 120, 220]].map(function (c) {
  return sprite(BOX_ROWS.slice().reverse(), { Y: c, O: shade(c, 0.55), W: [255, 255, 255] });
});
// A-10: the last-place catch-up jet (our own pixel art). Seen from behind
// while it flies you up the track; the exhaust flickers.
var A10_ROWS = [".....D.....................D.....", ".....LD...................DL.....", ".....LD...EEEE.....EEEE...DL.....", "..LLLLLLLEOFFOE...EOFFOELLLLLLL..", ".....LD..EOYYOE.G.EOYYOE..DL.....", ".........EEEEGGGGGGGEEEE.........", "...........GGGGGGGGGGG...........", "LLLLLLLLLLGGGGGGGGGGGGGLLLLLLLLLL", "DDDDDDDDDDDGGGGDDDGGGGDDDDDDDDDDD", "......DD...DGGD.D.DGGD...DD......", "......KK....DD.....DD....KK......"];
var A10_SPR = [sprite(A10_ROWS, { L: [214, 222, 214], G: [150, 160, 150], D: [62, 68, 64], E: [60, 62, 66], O: [40, 40, 44], F: [255, 140, 40], Y: [255, 236, 120], K: [30, 30, 34] }), sprite(A10_ROWS, { L: [214, 222, 214], G: [150, 160, 150], D: [62, 68, 64], E: [60, 62, 66], O: [40, 40, 44], F: [255, 200, 80], Y: [255, 120, 40], K: [30, 30, 34] })];
// tilted copies for banking into turns (nearest-pixel rotation)
function rotSprite(s, ang) {
  var c = Math.cos(ang), sn = Math.sin(ang), W2 = Math.ceil(Math.abs(s.w * c) + Math.abs(s.h * sn)) + 2,
      H2 = Math.ceil(Math.abs(s.w * sn) + Math.abs(s.h * c)) + 2, px = new Uint32Array(W2 * H2), a = new Uint8Array(W2 * H2);
  for (var y = 0; y < H2; y++) {
    for (var x = 0; x < W2; x++) {
      var dx = x - W2 / 2 + 0.5, dy = y - H2 / 2 + 0.5;
      var sx = Math.floor(dx * c + dy * sn + s.w / 2), sy = Math.floor(-dx * sn + dy * c + s.h / 2);
      if (sx >= 0 && sy >= 0 && sx < s.w && sy < s.h && s.a[sy * s.w + sx]) {
        px[y * W2 + x] = s.px[sy * s.w + sx]; a[y * W2 + x] = 1;
      }
    }
  }
  return { w: W2, h: H2, px: px, a: a };
}
// The A-10 from behind, built from shapes (so it can be drawn cleanly at any
// bank angle): two big round engines high up with the canopy between them,
// the tail plane with a tall fin at each end, the long straight wings lower
// down, gear pods under the wings. Grey, with a dark outline.
var A10_COL = { K: [34, 36, 40], D: [86, 92, 96], G: [138, 146, 148], L: [186, 192, 192], W: [222, 226, 224],
                E: [52, 54, 58], I: [104, 108, 112], C: [110, 150, 176], H: [255, 150, 50], Y: [255, 226, 130] };
function a10Sprite(bank, flick) {
  var W = 67, Hh = 33, cxp = 33, cyp = 15, cb = Math.cos(bank), sb = Math.sin(bank);
  var px = new Uint32Array(W * Hh), al = new Uint8Array(W * Hh), C = {}, k;
  for (k in A10_COL) { C[k] = pk(A10_COL[k]); }
  var hot = flick ? C.Y : C.H, hot2 = flick ? C.H : C.Y;
  // what colour is the plane at model point (x, y)? (x right, y down, 0,0 = middle)
  function at(x, y) {
    var ax = Math.abs(x), r, c = 0;
    // wings: long and straight, further away (lower on screen), tips droop a touch
    var wy = 3.6 + (ax > 15 ? (ax - 15) * 0.1 : 0);
    if (ax < 31 && y >= wy && y < wy + 2.2 - (ax > 27 ? (ax - 27) * 0.2 : 0)) { c = y < wy + 1 ? C.L : C.D; }   // long, slimmer at the tips
    // gear pods under the wings, wheels below
    if (ax > 8 && ax < 11.2 && y >= 4.5 && y < 8.5) { c = ax < 9.2 ? C.G : C.D; }
    if (ax > 8.6 && ax < 10.6 && y >= 8.5 && y < 10.5) { c = C.K; }
    // the body, tapering to the tail cone
    var bw = y < 4 ? 3.3 : 3.3 - (y - 4) * 0.7;
    if (y > -4 && y < 7.5 && ax < bw) { c = x < -bw + 1.2 ? C.L : x > bw - 1 ? C.D : C.G; }
    // the canopy, peeking out between the engines
    r = Math.hypot(x / 1.7, (y + 6.2) / 1.4);
    if (r < 1) { c = r > 0.62 ? C.K : C.C; }
    // pylons holding the engines
    if (ax > 2.5 && ax < 4.6 && y > -4 && y < -0.5) { c = C.D; }
    // the two big round engines
    var ex = ax - 7.2, ey = y + 5.2; r = Math.hypot(ex, ey);
    if (r < 4.7) {
      c = r > 3.6 ? ((ex < -1 && ey < -1) ? C.L : C.G) : r > 2.6 ? C.E : r > 1.5 ? C.I : (r > 0.8 ? hot : hot2);
      if (r > 4.1 && ey > 1.5) { c = C.D; }
    }
    // the tail plane (nearest to us): a long bar...
    if (ax < 18.2 && y >= 1.2 && y < 2.8) { c = y < 2 ? C.W : C.D; }
    // ...with a tall fin at each end
    if (ax >= 17.2 && ax < 19.2 && y >= -9.5 && y < 5) { c = (x < 0 ? ax > 18.4 : ax < 18) ? C.L : C.G; if (y < -8.6) { c = C.D; } }
    return c;
  }
  for (var y = 0; y < Hh; y++) {
    for (var x = 0; x < W; x++) {
      var dx = x - cxp + 0.5, dy = y - cyp + 0.5;           // un-bank the pixel, then look it up
      var mx = dx * cb + dy * sb, my = -dx * sb + dy * cb;
      var c = at(mx, my);
      if (c) { px[y * W + x] = c; al[y * W + x] = 1; }
    }
  }
  var out = new Uint8Array(al);                               // dark outline around the edge
  for (y = 0; y < Hh; y++) {
    for (x = 0; x < W; x++) {
      if (al[y * W + x]) { continue; }
      if ((x > 0 && al[y * W + x - 1]) || (x < W - 1 && al[y * W + x + 1]) || (y > 0 && al[(y - 1) * W + x]) || (y < Hh - 1 && al[(y + 1) * W + x])) {
        px[y * W + x] = C.K; out[y * W + x] = 1;
      }
    }
  }
  return { w: W, h: Hh, px: px, a: out };
}
var A10_BANKS = [-3, -2, -1, 0, 1, 2, 3].map(function (b) {      // [bank][flicker]
  return [a10Sprite(b * 0.075, 0), a10Sprite(b * 0.075, 1)];
});
A10_SPR = A10_BANKS[3];
ICONS.A10 = sprite(["......G......", ".....GGG.....", ".....LGL.....", "LLLLLGGGLLLLL", "DDDDDGGGDDDDD", ".....GGG.....", "....EGGGE....", "..LLLGGGLLL..", "..DDD.Y.DDD.."], { L: [214, 222, 214], G: [150, 160, 150], D: [62, 68, 64], E: [60, 62, 66], O: [40, 40, 44], F: [255, 140, 40], Y: [255, 236, 120], K: [30, 30, 34] });
ICONS.OIL3 = OIL_SPR; ICONS.SEEK3 = SEEKER_SPR; ICONS.FAKE = FAKE_FRAMES[0];
var DRAG_SPR = { OIL: OIL_SPR, RED: RED_SPR, SEEKER: SEEKER_SPR, BOMB: BOMB_SPR,
                 OIL3: OIL_SPR, FAKE: FAKE_FRAMES[0] };

// Nearest-neighbour scaled sprite, anchored bottom-centre, clipped to CLIP.
// BLIT_SHEAR: lean a sprite (karts tipping at an edge). Each column is
// pushed down by this many pixels per pixel from the middle.
var BLIT_SHEAR = 0;
// a half-size copy of a sprite (each 2x2 block: kept if mostly filled, colours
// averaged) - used when it's drawn small, so far-off trees / karts stay solid
// shapes instead of losing random pixels
function halfSprite(spr) {
  var w = Math.ceil(spr.w / 2), h = Math.ceil(spr.h / 2), px = new Uint32Array(w * h), a = new Uint8Array(w * h);
  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var n = 0, r = 0, g = 0, b = 0;
      for (var dy = 0; dy < 2; dy++) {
        for (var dx = 0; dx < 2; dx++) {
          var sx = x * 2 + dx, sy = y * 2 + dy;
          if (sx >= spr.w || sy >= spr.h) { continue; }
          var i = sy * spr.w + sx;
          if (!spr.a[i]) { continue; }
          var c = spr.px[i]; n++; r += c & 255; g += (c >> 8) & 255; b += (c >> 16) & 255;
        }
      }
      if (n >= 2) {
        a[y * w + x] = 1;
        px[y * w + x] = (0xFF000000 | (((b / n) | 0) << 16) | (((g / n) | 0) << 8) | ((r / n) | 0)) >>> 0;
      }
    }
  }
  return { w: w, h: h, px: px, a: a };
}
// depth of the land at each screen pixel (raised boardwalks over water), so a boat out on the
// water can't be drawn over a bit of boardwalk that's nearer: blit skips pixels where
// ZOCC (land distance) < BLIT_Z (the sprite's distance). 0 = no check.
var ZOCC = null, BLIT_Z = 0;
var BLIT_HALF = false;                                  // draw see-through: half the sprite, half what's behind (the time trial ghost)
function half50(a, b) { return ((((a & 0xfefefe) >>> 1) + ((b & 0xfefefe) >>> 1)) | 0xff000000) >>> 0; }
function blit(spr, cx, bottom, scale, flip, lift, scaleY) {
  if (spr.s > 1) { scale /= spr.s; if (scaleY) { scaleY /= spr.s; } }   // upscaled sprites
  if (!BLIT_SHEAR && spr.w >= 6 && spr.h >= 6 && spr.w * scale < spr.w * 0.5 && (scaleY || scale) < 0.5) {
    var hs = spr.half || (spr.half = halfSprite(spr));     // drawn small: use the half-size copy
    blit(hs, cx, bottom, scale * spr.w / hs.w, flip, lift, scaleY ? scaleY * spr.h / hs.h : 0);
    return;
  }
  var tw = Math.max(1, Math.round(spr.w * scale));
  var th = Math.max(1, Math.round(spr.h * (scaleY || scale)));
  if (tw > 480 || th > 480) { return; }
  // round the anchor first, then offset by whole pixels: rounding "cx - tw/2"
  // made odd-width sprites (heavy karts) flip a pixel left/right every frame
  var x0 = Math.round(cx + OX) - (tw >> 1), y0 = Math.round(bottom - (lift || 0) + OY) - th;
  if (BLIT_SHEAR) {
    for (var cxx = Math.max(0, CLIP.x0 - x0); cxx < Math.min(tw, CLIP.x1 - x0); cxx++) {
      var colS = Math.floor(cxx * spr.w / tw), dyS = Math.round(BLIT_SHEAR * (cxx - tw / 2));
      if (flip) { colS = spr.w - 1 - colS; }
      for (var yS = 0; yS < th; yS++) {
        var yy = y0 + yS + dyS;
        if (yy < CLIP.y0 || yy >= CLIP.y1) { continue; }
        var iS = Math.floor(yS * spr.h / th) * spr.w + colS;
        if (spr.a[iS] && !(BLIT_FADE && BAYER4[(yy & 3) * 4 + ((x0 + cxx) & 3)] / 16 < BLIT_FADE)) { var oS = yy * FBW + x0 + cxx; fb[oS] = BLIT_HALF ? half50(fb[oS], spr.px[iS]) : spr.px[iS]; }
      }
    }
    return;
  }
  var sx0 = Math.max(0, CLIP.x0 - x0), sy0 = Math.max(0, CLIP.y0 - y0);
  var sx1 = Math.min(tw, CLIP.x1 - x0), sy1 = Math.min(th, CLIP.y1 - y0);
  for (var y = sy0; y < sy1; y++) {
    var row = Math.floor(y * spr.h / th) * spr.w, o = (y0 + y) * FBW + x0;
    for (var x = sx0; x < sx1; x++) {
      var col = Math.floor(x * spr.w / tw);
      if (flip) { col = spr.w - 1 - col; }
      var i = row + col;
      if (spr.a[i] && !(BLIT_Z && ZOCC[o + x] < BLIT_Z) && !(BLIT_FADE && BAYER4[((y0 + y) & 3) * 4 + ((x0 + x) & 3)] / 16 < BLIT_FADE)) { fb[o + x] = BLIT_HALF ? half50(fb[o + x], spr.px[i]) : spr.px[i]; }
    }
  }
}

// ---- Wild Cup scenery
var ROUND_TREE = [
  "...ABBA.....", "..ABBAABBA..", ".ABACAABBAA.", "ABBAACABBAAB", "ABAABBAACABA",
  "BACAABBAABAA", ".ABBAACABBA.", "..AABBAABA..", "....DTTD....", ".....TT.....",
  ".....TT.....", "....TTTT...."];
SCENERY.maple = { size: 14, spr: sprite(ROUND_TREE,
  { A: [235, 140, 40], B: [200, 60, 30], C: [255, 205, 80], D: [90, 50, 30], T: [110, 70, 40] }) };
SCENERY.blossom = { size: 14, spr: sprite(ROUND_TREE,
  { A: [255, 175, 210], B: [235, 120, 170], C: [255, 240, 248], D: [100, 60, 50], T: [110, 70, 50] }) };
SCENERY.jungle = { size: 17, spr: sprite([
  "....LGGL......", "..LGGDGGGL....", ".LGDGGGGDGGL..", "LGGGGLGGGGDGL.", "GDGGGGGDGGGGGL",
  "GGGLGDGGGGLGDG", ".GDGGGGVGDGGG.", "..G.V.GTGV.GV.", "....V..TT..V..", ".......TT.....",
  ".......TT.....", "......TTTT...."],
  { L: [90, 170, 70], G: [40, 112, 48], D: [22, 72, 32], V: [70, 150, 60], T: [96, 64, 40] }) };
SCENERY.moonrock = { size: 9, spr: sprite([
  "...GGGG...", ".GGLLGGGG.", "GGLLGGDGGG", "GLGGGGGDGG", "GGGGDGGGGD", ".DGGGGGDD.",
  "..DDDDDD.."],
  { G: [150, 150, 160], L: [205, 205, 215], D: [88, 88, 100] }) };
// ghosts drifting over the dark water (boardwalk), tyre stacks (dirt derby)
SCENERY.ghost = { size: 10, solid: false, float: 14, spr: sprite([
  "...WWWW...", "..WWWWWW..", ".WWWWWWWW.", ".WDDWWDDW.", "WWDDWWDDWW", "WWWWWWWWWW",
  "WWWWMMWWWW", "WWWWMMWWWW", "WWWWWWWWWW", "WSWWWWWWSW", "W.WSWWSW.W", "...W..W..."],
  { W: [235, 240, 255], S: [180, 190, 230], D: [30, 30, 60], M: [60, 40, 90] }) };
SCENERY.tyres = { size: 9, spr: sprite([
  "..DDDDDD..", ".DGGGGGGD.", "DGLGGGGLGD", "DDDDDDDDDD", ".DGGGGGGD.", "DGLGGGGLGD",
  "DDDDDDDDDD", ".DGGGGGGD.", "DGLGGGGLGD", "DDDDDDDDDD"],
  { D: [20, 20, 24], G: [48, 48, 54], L: [110, 110, 118] }) };
SCENERY.rainpine = { size: 14, spr: sprite(PINE_ROWS,
  { L: [70, 120, 100], G: [40, 92, 70], D: [20, 50, 40], T: [80, 60, 46] }) };
SCENERY.barrier = { size: 8, spr: sprite([
  ".DDDDDD.", "DRRRRRRD", "DWWWWWWD", "DRRRRRRD", ".DDDDDD.", "DGGGGGGD", "DLGGGGLD", ".DDDDDD."],
  { D: [20, 20, 24], R: [220, 50, 40], W: [240, 240, 240], G: [48, 48, 54], L: [110, 110, 118] }) };
// ---- city scenery (figure eight): built from code so they stay crisp
function buildingSprite(kind) {
  var rows = [], x, y, w, h;
  if (kind === "tower") {                     // office tower: windows in a grid
    w = 14; h = 26;
    for (y = 0; y < h; y++) {
      var r = "";
      for (x = 0; x < w; x++) {
        var edge = x === 0 || x === w - 1;
        if (y === 0) { r += "R"; }
        else if (y < 2) { r += edge ? "E" : "R"; }
        else if (y >= h - 3 && x >= 5 && x <= 8) { r += "K"; }                 // doors
        else if (!edge && y % 3 !== 1 && x % 3 !== 0 && y < h - 3) { r += ((x * 7 + y * 3) % 11 < 3) ? "L" : "W"; }
        else { r += edge ? "E" : "B"; }
      }
      rows.push(r);
    }
    return sprite(rows, { R: [70, 76, 96], E: [88, 96, 120], B: [150, 160, 182],
                          W: [80, 120, 170], L: [255, 230, 140], K: [40, 40, 52] });
  }
  if (kind === "house") {                     // little house with a pitched roof
    return sprite([
      ".......RR.......", "......RRRR......", ".....RRRRRR.....", "....RRRRRRRR....",
      "...RRRRRRRRRR...", "..RRRRRRRRRRRR..", ".RRRRRRRRRRRRRR.", "..WWWWWWWWWWWW..",
      "..WGGWWWWWWGGW..", "..WGGWWKKWWGGW..", "..WWWWWKKWWWWW..", "..WWWWWKKWWWWW..",
      "..SSSSSSSSSSSS.."],
      { R: [196, 70, 56], W: [236, 222, 190], G: [110, 170, 220], K: [96, 60, 40], S: [120, 110, 100] });
  }
  // grandstand: stepped tiers full of crowd, roof on top
  w = 24; h = 12;
  for (y = 0; y < h; y++) {
    var s = "";
    for (x = 0; x < w; x++) {
      if (y < 2) { s += "R"; }
      else if (y === 2) { s += x % 4 === 0 ? "P" : "."; }
      else if (y < h - 1) { s += (x + y) % 2 ? "CDEF".charAt((x * 3 + y * 5) % 4) : "T"; }
      else { s += "S"; }
    }
    rows.push(s);
  }
  return sprite(rows, { R: [60, 66, 90], P: [150, 150, 160], T: [110, 116, 136],
                        C: [240, 90, 80], D: [90, 160, 240], E: [250, 220, 90], F: [240, 240, 240],
                        S: [80, 84, 100] });
}
SCENERY.tower = { size: 22, spr: buildingSprite("tower") };
SCENERY.house = { size: 18, spr: buildingSprite("house") };
SCENERY.stand = { size: 30, spr: buildingSprite("stand") };
// The A-10 from any side (for the orbiting finish camera and other karts
// seeing you fly by): a small 3D model made of simple shapes, turned and
// drawn into a sprite, lit from the upper left. Same build as the rear view.
var A10_3D = {};
function a10At(x, y, z) {               // part at model point (x right, y forward/nose, z up), or null
  var ax = Math.abs(x), r;
  // canopy bubble
  r = Math.hypot(x / 2.2, (y - 16) / 4.2, (z - 3.4) / 2.4);
  if (r < 1) { return ["C", 0, (y - 16) / 4.2, (z - 3.4) / 2.4]; }
  // engines: two round pods high on the back, behind the wings
  var ex = ax - 7.2, ez = z - 5.2;
  if (y > -16 && y < -5) {
    r = Math.hypot(ex, ez);
    var er = 4.3 - (y < -14 ? (-14 - y) * 0.5 : 0);
    if (r < er) {
      if (y < -14.6 && r < er - 1.2) { return [r < 1.6 ? "Y" : "H", 0, -1, 0]; }   // hot exhaust
      if (y > -6 && r < er - 1.1) { return ["E", 0, 1, 0]; }                    // intake
      return ["G", (x < 0 ? -ex : ex) / r * (x < 0 ? -1 : 1), 0, ez / r];
    }
  }
  if (ax > 3 && ax < 5 && y > -12 && y < -8 && z > 1 && z < 2.5) { return ["D", 0, 0, 1]; }   // pylons
  // fuselage
  var fr = y > 20 ? 3.4 * Math.sqrt(Math.max(0, 1 - (y - 20) / 9)) : y < -14 ? 3.4 - (-14 - y) * 0.2 : 3.4;
  if (y > -27 && y < 29 && fr > 0.3) {
    r = Math.hypot(x / fr, z / (fr * 1.05));
    if (r < 1) { return [y > 26.5 ? "D" : "G", x / fr, 0, z / fr]; }
  }
  // wings: long, straight, low; tips rise a touch
  var wz = -2.4 + (ax > 15 ? (ax - 15) * 0.08 : 0), chord = ax > 27 ? 8 - (ax - 27) * 0.8 : 10;
  if (ax < 31 && y > -2 && y < -2 + chord && z > wz - 0.8 && z < wz + 0.8) { return ["L", 0, 0, 1]; }
  // gear pods under the wings
  if (ax > 8.4 && ax < 11 && y > 0 && y < 11 && z > -4.6 && z < -2.4) { return ["D", 0, 0, -1]; }
  // tail plane and the two tall fins
  if (ax < 18.4 && y > -26 && y < -20 && z > -0.6 && z < 0.6) { return ["W", 0, 0, 1]; }
  if (ax > 17.2 && ax < 19.2 && y > -28 && y < -19 - (z > 6 ? (z - 6) * 0.3 : 0) && z > -3.5 && z < 12) {
    return ["L", x < 0 ? -1 : 1, 0, 0];
  }
  return null;
}
var A10_TONES = { G: [[96, 102, 106], [138, 146, 148], [186, 192, 192]], L: [[110, 116, 118], [168, 174, 172], [214, 220, 218]],
                  W: [[120, 124, 124], [190, 194, 192], [226, 230, 228]], D: [[60, 64, 68], [86, 92, 96], [110, 116, 120]],
                  E: [[40, 42, 46], [52, 54, 58], [70, 72, 76]], C: [[70, 110, 140], [110, 150, 176], [190, 225, 240]],
                  H: [[255, 150, 50], [255, 150, 50], [255, 150, 50]], Y: [[255, 226, 130], [255, 226, 130], [255, 226, 130]] };
var A10_PTS = null, A10_YAW_SIGN = 1;
function a10Points() {                  // the model's surface points (built once)
  var out = [], S = 0.45;
  for (var mx = -32; mx <= 32; mx += S) {
    for (var my = -29; my <= 30; my += S) {
      for (var mz = -6; mz <= 13; mz += S) {
        var part = a10At(mx, my, mz);
        if (!part) { continue; }
        if (a10At(mx + 0.9, my, mz) && a10At(mx - 0.9, my, mz) && a10At(mx, my, mz + 0.9) &&
            a10At(mx, my, mz - 0.9) && a10At(mx, my + 0.9, mz) && a10At(mx, my - 0.9, mz)) { continue; }
        out.push([mx, my, mz, part[0], part[1], part[2], part[3]]);
      }
    }
  }
  return out;
}
function a10Turned(yaw, bank, flick) {
  var key = yaw.toFixed(3) + "," + bank.toFixed(3) + "," + flick;
  if (A10_3D[key]) { return A10_3D[key]; }
  var W = 76, Hh = 46, cxp = 38, cyp = 24, P = 0.32, cp = Math.cos(P), sp = Math.sin(P);
  var cy = Math.cos(yaw), sy = Math.sin(yaw), cb = Math.cos(bank), sb = Math.sin(bank);
  var px = new Uint32Array(W * Hh), al = new Uint8Array(W * Hh), zb = new Float32Array(W * Hh).fill(1e9);
  var L = [-0.5, 0.25, 0.83];              // light: from the upper left, a bit from behind
  var pts = A10_PTS || (A10_PTS = a10Points());
  for (var q = 0; q < pts.length; q++) {
    var pt = pts[q], mx = pt[0], my = pt[1], mz = pt[2], c = pt[3];
    if (flick && (c === "H" || c === "Y")) { c = c === "H" ? "Y" : "H"; }
    // bank (roll round the nose line), then turn
    var bx = mx * cb - mz * sb, bz = mx * sb + mz * cb;
    var nx = pt[4] * cb - pt[6] * sb, nz = pt[4] * sb + pt[6] * cb, ny = pt[5];
    var X = bx * cy + my * sy, Y = -bx * sy + my * cy;
    var NX = nx * cy + ny * sy, NY = -nx * sy + ny * cy;
    var d = Y * cp - bz * sp, su = bz * cp + Y * sp;
    var ix = Math.round(cxp + X), iy = Math.round(cyp - su);
    if (ix < 0 || iy < 0 || ix >= W || iy >= Hh) { continue; }
    var o = iy * W + ix;
    if (d >= zb[o]) { continue; }
    zb[o] = d;
    var lit = NX * L[0] + nz * L[2] - NY * 0.2;
    px[o] = pk(A10_TONES[c][lit > 0.45 ? 2 : lit > -0.1 ? 1 : 0]); al[o] = 1;
  }
  var out = new Uint8Array(al), K = pk([34, 36, 40]);
  for (var y = 0; y < Hh; y++) {
    for (var x = 0; x < W; x++) {
      if (al[y * W + x]) { continue; }
      if ((x > 0 && al[y * W + x - 1]) || (x < W - 1 && al[y * W + x + 1]) || (y > 0 && al[(y - 1) * W + x]) || (y < Hh - 1 && al[(y + 1) * W + x])) {
        px[y * W + x] = K; out[y * W + x] = 1;
      }
    }
  }
  return (A10_3D[key] = { w: W, h: Hh, px: px, a: out });
}
// ---- raceway scenery (figure eight): floodlights, signboards, flag poles
SCENERY.lights = { size: 8, spr: sprite([
  "WYWYWYW", "YWYWYWY", "KKKKKKK", "...G...", "...G...", "...G...", "...G...", "...G...", "...G...",
  "...G...", "...G...", "...G...", "...G...", "...G...", "...G...", "...G...", "...G...", "...G...",
  "...G...", "..GGG..", ".KKKKK."],
  { W: [255, 255, 230], Y: [255, 220, 120], K: [50, 52, 60], G: [140, 144, 156] }) };
SCENERY.billboard = { size: 24, spr: sprite([
  "KKKKKKKKKKKKKKKKKK", "KRRRRRRRRRRRRRRRRK", "KRWWWRRYYYYRRWWWRK", "KRWWWRRYYYYRRWWWRK",
  "KRRRRRRRRRRRRRRRRK", "KBBBBBBBBBBBBBBBBK", "KBWBWBWBWBWBWBWBBK", "KKKKKKKKKKKKKKKKKK",
  "...G..........G...", "...G..........G...", "...G..........G...", "..GGG........GGG.."],
  { K: [36, 36, 44], R: [220, 60, 50], W: [250, 250, 250], Y: [255, 210, 60], B: [40, 80, 170], G: [120, 124, 134] }) };
SCENERY.flagpole = { size: 9, spr: sprite([
  "GWKWKWK", "GKWKWKW", "GWKWKWK", "GKWKWKW", "G......", "G......", "G......", "G......",
  "G......", "G......", "G......", "G......", "G......", "GG....."],
  { G: [170, 172, 180], W: [250, 250, 250], K: [30, 30, 34] }) };
// ---- SUNSET CUP / CANDY CUP scenery
SCENERY.acacia = { size: 20, spr: sprite([
  "....AABBAAABBBAA....", "..ABBBAABBBBAABBBA..", "ABBBBCBBBBBBCBBBBBBA", ".DDDDDDDDDDDDDDDDDD.",
  "......T.....T.......", ".......T...T........", "........T.T.........", ".........TT.........",
  ".........TT.........", ".........TT.........", ".........TT.........", "........TTTT........"],
  { A: [150, 170, 70], B: [110, 140, 50], C: [180, 200, 90], D: [70, 90, 36], T: [96, 66, 40] }) };
SCENERY.canyonrock = { size: 12, spr: sprite([
  "..LLLLLL..", ".LLRRRRLL.", ".LRRRRRRD.", ".RRRRRRDD.", "..RRRRRD..", "..RRRRDD..",
  "..LRRRDD..", "..RRRRRD..", ".LRRRRRDD.", ".RRRRRRRD.", "LRRRRRRRDD", "RRRRRRRRDD"],
  { L: [236, 150, 100], R: [196, 100, 64], D: [140, 66, 44] }) };
SCENERY.wreck = { size: 20, solid: false, sink: 14, far: 50, spr: sprite([
  "........M...........", "......SSMSS.........", ".....SSSMSSS........", "......SSMSS.....F...",
  "........M.......M...", "........M.......M...", "..HHHHHHHHHHHHHHHH..", "...HKHHKHHKHHKHHH...",
  "....HHHHHHHHHHHH....", "WWWWWWWWWWWWWWWWWWWW"],
  { M: [100, 70, 44], S: [236, 228, 206], F: [30, 30, 34], H: [120, 80, 48], K: [60, 40, 26], W: [200, 230, 250] }) };
SCENERY.banner = { size: 9, spr: sprite([
  "Y.......", "PRRRRR..", "PRRYRRR.", "PRRRRR..", "PRRRR...", "P.......", "P.......", "P.......",
  "P.......", "P.......", "P.......", "PP......"],
  { P: [110, 90, 70], R: [200, 40, 50], Y: [255, 210, 60] }) };
SCENERY.lollipop = { size: 11, spr: sprite([
  "..PPPPP..", ".PWWPPWP.", "PWPPWWPPW", "PPWPPPWPP", "PWPPWPPWP", ".PPWWPPP.", "..PPPPP..",
  "....S....", "....S....", "....S....", "....S....", "....S....", "...SSS..."],
  { P: [255, 90, 160], W: [255, 240, 250], S: [250, 250, 245] }) };
SCENERY.candycane = { size: 7, spr: sprite([
  ".RWR.", "W...R", "R...W", "....R", "....W", "....R", "....W", "....R", "....W", "....R", "....W", "...RW"],
  { R: [230, 40, 60], W: [255, 255, 255] }) };
SCENERY.gumdrop = { size: 10, spr: sprite([
  "...GGG...", "..GLGGG..", ".GLGGGGG.", ".GGGGGGG.", "GGGGGGGGD", "GGGGGGGDD", "DDDDDDDDD"],
  { G: [120, 220, 120], L: [220, 255, 220], D: [70, 160, 80] }) };
SCENERY.mushroom = { size: 18, spr: sprite([
  "....RRRRRRRR....", "..RRWWRRRRWWRR..", ".RRRWWRRRRWWRRR.", "RRRRRRRWWRRRRRRR", "RWWRRRRWWRRRRWWR",
  "DDDDDDDDDDDDDDDD", ".....SSSSSS.....", ".....SSSSSL.....", ".....SSSSSL.....", ".....SSSSSL.....",
  "....SSSSSSLL...."],
  { R: [220, 50, 50], W: [255, 250, 245], D: [150, 30, 36], S: [240, 230, 210], L: [200, 186, 160] }) };
SCENERY.mushroomb = { size: 12, spr: sprite([
  "...BBBBBB...", ".BBYBBBBYBB.", "BBBBBBYBBBBB", "DDDDDDDDDDDD", "....SSSL....", "....SSSL....", "...SSSSLL..."],
  { B: [90, 120, 230], Y: [255, 240, 140], D: [50, 70, 160], S: [240, 230, 210], L: [200, 186, 160] }) };
SCENERY.drum = { size: 8, spr: sprite([
  ".KKKKKK.", "KYYYYYYK", "KGGGGGGK", "KYKYYKYK", "KYYKKYYK", "KYKYYKYK", "KGGGGGGK", "KYYYYYYK", ".KKKKKK."],
  { K: [40, 40, 44], Y: [240, 200, 40], G: [120, 230, 60] }) };
SCENERY.tank = { size: 18, spr: sprite([
  "......PP..........", "......PP..........", "...MMMMMMMMMMM....", "..MLLLLLLLLLLLM...", "..MLMMMMMMMMMLM...",
  "..MLMGGGGGGGMLM...", "..MLMGGGGGGGMLMPPP", "..MLMMMMMMMMMLM..P", "..MLLLLLLLLLLLM..P", "..MMMMMMMMMMMMM..P",
  "..K..K....K..K...P"],
  { M: [110, 116, 124], L: [160, 166, 174], G: [120, 230, 60], K: [50, 52, 58], P: [80, 84, 92] }) };
SCENERY.iceberg = { size: 14, spr: sprite([
  ".....W.......", "....WWL......", "...WWWLL.....", "...WWWWLB..W.", "..WWWWWLLBWWL",
  ".WWWWWWWLLBWL", ".WWWWWWLLLLBL", "WWWWWWWWLLLLB", "WWWWWWWWLLLLB"],
  { W: [240, 250, 255], L: [170, 210, 240], B: [110, 160, 220] }) };
// ---- TOUR CUP scenery
SCENERY.umbrella = { size: 12, spr: sprite([
  ".....RWR.....", "...RRWWWRR...", ".RRRWWWWWRRR.", "RRRRWWWWWRRRR", "K...K.K.K...K", "......T......",
  "......T......", "......T......", "......T......", "...SSSTSSS...", "..SSSSSSSSS.."],
  { R: [240, 70, 70], W: [250, 248, 240], K: [150, 40, 40], T: [120, 110, 100], S: [226, 196, 130] }) };
SCENERY.beachhut = { size: 16, spr: sprite([
  "......TT......", ".....TYYT.....", "....TYYTYT....", "...TYTYYTYT...", "..TYYTYTYYTT..", ".TYTYYTYTYYTT.", "TTTTTTTTTTTTTT", ".D.BBBBBBBB.D.", ".D.BLLBBKKB.D.", ".D.BLLBBKKB.D.", ".D.BBBBBKKB.D.", ".D.BBBBBKKB.D.", "DDDDDDDDDDDDDD", ".D..........D."],
  { T: [150, 110, 50], Y: [214, 176, 92], B: [176, 120, 70], L: [90, 60, 36], K: [70, 46, 28], D: [120, 84, 50] }) };   // a thatched tiki hut on stilts
SCENERY.hydrant = { size: 6, spr: sprite([
  "..RR..", ".RRRR.", ".YYYY.", "RRRRRR", ".RLRR.", ".RLRR.", ".RRRR.", ".RRRR.", "KKKKKK"],
  { R: [220, 40, 40], L: [255, 120, 110], Y: [255, 220, 60], K: [70, 60, 60] }) };
SCENERY.igloo = { size: 16, spr: sprite([
  ".....WWWW.....", "...WWLWWLWW...", "..WLWWWWWWLW..", ".WWWWLWWLWWWW.", ".WLWWWWWWWWLW.", "WWWWLWWWWLWWWW",
  "WLWWWWKKWWWWLW", "WWWWLKKKKLWWWW", "BBBBBKKKKBBBBB"],
  { W: [245, 250, 255], L: [190, 210, 235], K: [40, 50, 80], B: [170, 200, 230] }) };
SCENERY.starbit = { size: 9, solid: false, float: 16, spr: sprite([
  "....Y....", "....Y....", "...YWY...", "YYYWWWYYY", ".YWWWWWY.", "..YWWWY..", "..YY.YY..", ".YY...YY.", ".Y.....Y."],
  { Y: [255, 220, 80], W: [255, 250, 210] }) };
// ---- BAMBOO CUP / COMET CUP scenery
SCENERY.bamboo = { size: 10, spr: sprite([
  "..L....L..", ".LGL..LGL.", "..G.L..G..", "..GLGL.G.L", "..G.G..GLG", "..D.G..D.G", "..G.D..G.G", "..G.G..G.D",
  "..G.G..G.G", "..D.G..D.G", "..G.G..G.G", "..G.D..G.G", "..G.G..G.D", "..G.G..G.G", "..D.G..D.G", "..G.G..G.G"],
  { G: [110, 180, 70], D: [70, 120, 46], L: [150, 210, 90] }) };
SCENERY.lantern = { size: 8, spr: sprite([
  "..KKK..", ".RRRRR.", "RRYRYRR", "RRRRRRR", "RRYRYRR", ".RRRRR.", "..KKK..", "...K...", "...K...", "...K...", "...K...", "..KKK.."],
  { K: [50, 40, 40], R: [220, 50, 40], Y: [255, 210, 100] }) };
SCENERY.cypress = { size: 14, spr: sprite([
  "....GGGG....", "..GGMGGGMG..", ".GMGGGGGGGM.", "GGGGMGGGGMGG", ".M..GGG...M.", ".M...T....M.", "....TT......",
  "....TT......", "...TTTT.....", "..TT..TT...."],
  { G: [80, 110, 60], M: [150, 160, 120], T: [90, 74, 56] }) };
SCENERY.tent = { size: 18, spr: sprite([
  ".......Y.......", "......RWR......", ".....RWRWR.....", "....RWRWRWR....", "...RWRWRWRWR...", "..RWRWRWRWRWR..",
  ".RWRWRWRWRWRWR.", "RRRRRRRRRRRRRRR", ".W.W.KKKKK.W.W.", ".W.W.KKKKK.W.W.", ".W.W.KKKKK.W.W."],
  { R: [220, 50, 60], W: [250, 245, 240], Y: [255, 210, 60], K: [60, 30, 40] }) };
SCENERY.roundtree = { size: 12, spr: sprite([                 // a round, lollipop-shaped tree on a thin trunk (classic circuits)
  "...DGGGD...", ".DGLLLGGGD.", "DGLLLLLGGGD", "DGLLLLGGGGD", "DGGLLGGGGDD", "DGGGGGGGGDD", "DGGGGGGGGDD", ".DGGGGGGDD.",
  "..DDGGGDD..", "....DTD....", ".....T.....", ".....T.....", ".....T.....", "....TTT...."],
  { G: [96, 204, 92], L: [168, 238, 128], D: [44, 140, 74], T: [214, 150, 64] }) };
SCENERY.cow = { size: 9, spr: sprite([                          // a cow grazing out in the field (side on)
  "..............", "..E........E..", "..WWWW.......W", ".WWKWWKKWWWW.W", "PWWWWKKKWWKWW.", "PPWWWWWWWKKWW.", "..WWKKWWWWWWW.",
  "...WWWWWWPPWW.", "...W.W....W.W.", "...W.W....W.W.", "...K.K....K.K."],
  { W: [246, 244, 236], K: [40, 38, 40], P: [236, 160, 170], E: [230, 214, 170] }) };
SCENERY.haybale = { size: 9, spr: sprite([                     // a round hay bale on its side
  "...YYYYY...", ".YYLYYYLYY.", "YYLYYYYYLYY", "YLYYDDDYYLY", "YYYDYYYDYYY", "YYYDYDYDYYY", "YYYDYYYDYYY", "YLYYDDDYYLY",
  "YYLYYYYYLYY", ".YYLYYYLYY.", "...YYYYY..."],
  { Y: [222, 186, 92], L: [244, 214, 130], D: [176, 140, 62] }) };
SCENERY.silo = { size: 22, spr: sprite([                        // a tall grain silo with a domed cap
  "...GGGGG...", "..GLLLLLG..", ".GLLLLLLLG.", "GGGGGGGGGGG", "WWLWWWWWDWW", "WWLWWWWWDWW", "DDDDDDDDDDD", "WWLWWWWWDWW",
  "WWLWWWWWDWW", "DDDDDDDDDDD", "WWLWWWWWDWW", "WWLWWWWWDWW", "DDDDDDDDDDD", "WWLWWWWWDWW", "WWLWWWWWDWW", "DDDDDDDDDDD",
  "WWLWWWWWDWW", "WWLWWWKKDWW", "WWLWWWKKDWW", "KKKKKKKKKKK"],
  { G: [150, 160, 172], L: [214, 220, 228], W: [196, 202, 212], D: [140, 146, 158], K: [70, 70, 78] }) };
SCENERY.scarecrow = { size: 12, spr: sprite([                   // straw hat, patched shirt, arms out
  "....YYY....", "..YYYYYYY..", "....SSS....", "....SKS....", "....SSS....", "BBBBBBBBBBB", "Y.BBRBBBB.Y", "..BBBBRBB..",
  "...BBBBB...", ".....T.....", ".....T.....", ".....T.....", ".....T.....", "....TTT...."],
  { Y: [230, 196, 90], S: [236, 214, 160], K: [40, 30, 20], B: [70, 110, 190], R: [200, 60, 50], T: [120, 86, 52] }) };
SCENERY.snowman = { size: 9, spr: sprite([
  "..KKK..", "..KKK..", ".KKKKK.", ".WWWWW.", ".WKWKW.", ".WWOWW.", "..WWW..", ".WWWWW.", "WWWKWWW", "WWWWWWW",
  ".WWKWW.", "WWWWWWW", "WWWWWWW", ".WWWWW."],
  { K: [30, 30, 36], W: [245, 248, 255], O: [255, 140, 40] }) };
SCENERY.drone = { size: 9, solid: false, float: 18, spr: sprite([
  "KK.....KK", "GGG...GGG", ".K.KKK.K.", "..KGRGK..", "...KKK..."],
  { K: [40, 40, 50], G: [160, 170, 190], R: [255, 60, 60] }) };
SCENERY.satellite = { size: 16, solid: false, float: 20, spr: sprite([
  "BBBB.....BBBB", "BLBB..W..BLBB", "BBBBGGGGGBBBB", "BBLB.GYG.BBLB", "BBBB..G..BBBB"],
  { B: [40, 70, 160], L: [90, 140, 230], G: [190, 190, 200], W: [250, 250, 250], Y: [255, 200, 60] }) };
SCENERY.obsidian = { size: 10, spr: sprite([
  "...KK....", "..KPK..K.", ".KPKKK.KK", ".KKKRKKPK", "KPKKKKKKK", "KKKRKKKRK", "KKKKKKKKK"],
  { K: [30, 24, 36], P: [90, 70, 110], R: [230, 80, 20] }) };
SCENERY.balloonstand = { size: 10, spr: sprite([
  ".R..B..Y.", "RRRBBBYYY", ".R..B..Y.", "..K.K.K..", "...KKK...", "....K....", "....K....", ".WWWWWWW.",
  ".WRRRRRW.", ".WWWWWWW.", ".K.....K."],
  { R: [240, 60, 80], B: [80, 160, 255], Y: [255, 220, 60], K: [60, 60, 70], W: [245, 240, 230] }) };
// ---- ROOFTOP RUN: roof clutter
SCENERY.acunit = { size: 14, spr: sprite([
  "KKKKKKKKKKKK", "KLLLLLLLLLLK", "KLKKKKKLGGLK", "KLKDKDKLGGLK", "KLKKKKKLLLLK", "KLKDKDKLGGLK", "KLKKKKKLGGLK",
  "KLLLLLLLLLLK", "KKKKKKKKKKKK", ".K........K."],
  { K: [40, 42, 50], L: [170, 176, 186], D: [90, 94, 104], G: [120, 126, 136] }) };
SCENERY.watertower = { size: 16, spr: sprite([
  "....RRRRRR....", "...RRRRRRRR...", "..WWWWWWWWWW..", "..WDWWDWWDWW..", "..WDWWDWWDWW..", "..WDWWDWWDWW..",
  "..WWWWWWWWWW..", "..KKKKKKKKKK..", "..K.K....K.K..", "..KK.K..K.KK..", "..K..KKKK..K..", "..K.K....K.K..",
  "..KK......KK..", "..K........K.."],
  { R: [150, 70, 50], W: [150, 110, 76], D: [110, 80, 56], K: [50, 50, 58] }) };
SCENERY.neonsign = { size: 20, spr: sprite([
  "KKKKKKKKKKKKKKKKKK", "KPPPPPPPPPPPPPPPPK", "KP.CC.C..C.CCC..PK", "KP.C..C..C..C...PK", "KP.CC.CC.C..C...PK",
  "KP.C..C.CC..C...PK", "KP.CC.C..C..C...PK", "KPPPPPPPPPPPPPPPPK", "KKKKKKKKKKKKKKKKKK", "...K..........K...",
  "...K..........K...", "..KKK........KKK.."],
  { K: [30, 26, 40], P: [255, 80, 200], C: [100, 240, 255] }) };
SCENERY.antenna = { size: 9, spr: sprite([
  "....R....", "....K....", "KKKKKKKKK", "....K....", ".KKKKKKK.", "....K....", "..KKKKK..", "....K....",
  "....K....", "....K....", "....K....", "....K....", "...KKK...", "..GGGGG.."],
  { K: [70, 74, 84], R: [255, 50, 50], G: [110, 114, 124] }) };
SCENERY.vent = { size: 9, spr: sprite([
  ".KKKKKK.", "KGGGGGGK", "K.K..K.K", ".KGGGGK.", "..KGGK..", "..KGGK..", "..KGGK..", ".KKKKKK."],
  { K: [50, 52, 60], G: [150, 156, 166] }) };
// ---- ORBIT STATION: a launch base on the moon
SCENERY.fueltank = { size: 14, spr: sprite([
  "...WWWWWW...", "..WWWWWWWW..", ".WLWWWWWWWW.", ".WLWWWWWWWW.", ".RRRRRRRRRR.", ".WLWWWWWWWW.", ".WLWWWWWWWW.",
  ".WLWWWWWWWW.", ".RRRRRRRRRR.", ".WLWWWWWWWW.", "..WWWWWWWW..", ".KK..KK..KK.", ".K....K...K."],
  { W: [226, 230, 238], L: [255, 255, 255], R: [220, 60, 50], K: [70, 74, 84] }) };
SCENERY.radar = { size: 16, spr: sprite([
  "..WW..........", ".WLWW.........", "WLLWWW.....R..", "WLLLWWW...K...", ".WLLWWWW.K....", "..WLLWWWWK....",
  "...WWWWWWW....", "....WWWWWW....", "......GG......", "......GG......", ".....GGGG.....", "....KKKKKK...."],
  { W: [200, 206, 218], L: [240, 244, 250], G: [120, 126, 140], K: [60, 64, 74], R: [255, 60, 60] }) };
SCENERY.rocket = { size: 12, spr: sprite([
  ".....R.....", "....RRR....", "....WWW....", "...WWCWW...", "...WWWWW...", "...WWWWW...", "...WBWWW...",
  "...WBWWW...", "...WWWWW...", "...WWWWW...", "..RWWWWWR..", ".RRWWWWWRR.", ".RR.KKK.RR.", "....YOY....",
  "G.G.....G.G", "GGGGGGGGGGG"],
  { R: [220, 50, 50], W: [236, 240, 246], C: [90, 180, 255], B: [60, 90, 180], K: [60, 60, 70], Y: [255, 230, 120],
    O: [255, 140, 40], G: [110, 114, 126] }) };
SCENERY.crate = { size: 9, spr: sprite([
  "KKKKKKKK", "KYYYYYYK", "KYKYYKYK", "KYYKKYYK", "KYYKKYYK", "KYKYYKYK", "KYYYYYYK", "KKKKKKKK"],
  { K: [60, 56, 50], Y: [230, 180, 60] }) };
SCENERY.beacon = { size: 6, spr: sprite([
  ".CC.", "CWWC", ".CC.", ".GG.", ".GG.", ".GG.", ".GG.", ".GG.", "GGGG"],
  { C: [80, 220, 255], W: [240, 255, 255], G: [120, 126, 140] }) };
// ---- RUNWAY RUSH: the control tower and windsocks
SCENERY.ctower = { size: 20, spr: sprite([
  "....RR....", "....KK....", ".KKKKKKKK.", "KCCCCCCCCK", "KCLCCCCLCK", "KCCCCCCCCK", ".KKKKKKKK.",
  "..WWWWWW..", "...WWDW...", "...WWDW...", "...WWDW...", "...WWDW...", "...WWDW...", "...WWDW...",
  "...WWDW...", "...WWDW...", "..WWWWDW..", ".GGGGGGGG."],
  { K: [50, 56, 70], C: [110, 180, 236], L: [210, 236, 255], W: [236, 236, 240], D: [186, 186, 196], R: [255, 60, 60], G: [120, 120, 128] }) };
SCENERY.windsock = { size: 8, spr: sprite([
  "GOOWWOOW..", "GOOWWOOWWO", "GOOWWOOW..", "G.........", "G.........", "G.........", "G.........",
  "G.........", "G.........", "GG........"],
  { G: [150, 150, 160], O: [255, 120, 30], W: [250, 250, 250] }) };
// ---- jungle ruins: old carved stone with moss and vines
var RUIN_PAL = { L: [196, 190, 156], S: [152, 148, 120], D: [104, 100, 82], K: [60, 58, 48],
                 M: [86, 150, 66], m: [48, 104, 44], V: [36, 120, 52] };
SCENERY.pillar = { size: 14, spr: sprite([
  "..LMmM..", ".LSSSMD.", ".LSSSSD.", "LLLLLLDD", ".LSKSSD.", ".LSKSVD.", ".LSKSVD.", ".LSSSVD.",
  ".LSKSSD.", ".LSKSSD.", ".MSKSSD.", ".mSSSSD.", ".LSKSVD.", ".LSKSVD.", "LLLLLLDD", "SSSSSSDD"], RUIN_PAL) };
SCENERY.ruinarch = { size: 22, spr: sprite([
  ".....MmMM...........", "LLLLLLLLLLLLLLLLL...", "SKSKSKSKSKSKSKSSD...", "SSSSSSSSSSSSSSSSDD..",
  ".LSD.........LSDV...", ".LSD.........LSDV...", ".LSDV........LSD....", ".LKDV........LKD....",
  ".LSD.........LSD....", ".LSD.........LSDm...", ".MKD.........LKDM...", ".mSD.........LSD....",
  ".LSD.........LSD..LD", "LLSDD.......LLSDD.SD", "SSSSD.......SSSSDLSD", "SSSSD.......SSSSDSSD"], RUIN_PAL) };
SCENERY.stonehead = { size: 16, spr: sprite([
  "...MmMMm....", "..LLLLLLLD..", ".LSSSSSSSDD.", ".LSKKSSKKSD.", ".LSLKSSLKSD.", ".LSSSSSSSSD.",
  ".LSSSDDSSSD.", ".LSSSKKSSSD.", ".MSSSSSSSSD.", ".mSKKKKKKSD.", ".LSSSSSSSSD.", "LLSSSSSSSSDD",
  "SSSSSSSSSSDD", "SDSDSDSDSDDD"], RUIN_PAL) };
SCENERY.ruinblock = { size: 14, spr: sprite([
  "......MmM.....", ".....LLLLD....", ".....LSKSD....", "..MMmLSSSDLLD.", ".LLLLLDDDDLSD.",
  ".LSKSSD..LLSSD", ".LSSSSDLLLSSSD", "LLLSSSDSSSSSDD"], RUIN_PAL) };
// ---- Grid Cup: glowing pylons, data cubes, towers, prisms
var GRID_PAL = { C: [80, 240, 255], c: [30, 130, 170], W: [230, 255, 255], K: [8, 12, 26], k: [18, 26, 50], D: [40, 60, 100] };
SCENERY.lightpylon = { size: 16, spr: sprite([
  "..W..", ".WCW.", "..C..", ".kCk.", ".kCk.", ".kck.", ".kCk.", ".kCk.", ".kck.", ".kCk.", ".kCk.", ".kck.",
  ".kCk.", ".kCk.", "kkCkk", "KCCCK"], GRID_PAL) };
SCENERY.datacube = { size: 12, spr: sprite([
  "...CCCCCC.", "..C.....CC", ".C.....C.C", "CCCCCCCW.C", "C.kkkkkC.C", "C.kWkkkC.C", "C.kkkkkC.C",
  "C.kkkkkC.C", "C.kkkkkCC.", "C.kkkkkC..", "CCCCCCCC.."], GRID_PAL) };
SCENERY.gridtower = { size: 24, spr: sprite([
  "....W....", "....C....", "...kCk...", "..KkCkK..", "..KkkkK..", "..CCCCC..", "..KkkkK..", "..KkWkK..",
  "..KkkkK..", "..CCCCC..", ".KKkkkKK.", ".KkkkkkK.", ".KkkWkkK.", ".KkkkkkK.", ".CCCCCCC.", ".KkkkkkK.",
  ".KkkkkkK.", "KKkkWkkKK", "KkkkkkkkK", "KkkkkkkkK", "CCCCCCCCC", "KKKKKKKKK"], GRID_PAL) };
SCENERY.prism = { size: 12, spr: sprite([
  "....W....", "....C....", "...CcC...", "...CkC...", "..CckcC..", "..CkkkC..", ".CckWkcC.", ".CkkkkkC.",
  "CckkkkkcC", "CCCCCCCCC"], GRID_PAL) };
// ---- Code Cup: server racks, terminals, columns of falling symbols
var CODE_PAL = { G: [60, 255, 120], g: [20, 140, 60], h: [10, 70, 30], K: [6, 10, 8], k: [20, 26, 24], s: [50, 58, 56],
  S: [90, 100, 96], R: [255, 70, 60], W: [210, 255, 220] };
// amber retro-terminal versions (ROOT ACCESS)
var AMBER_PAL = { G: [255, 190, 60], g: [170, 100, 20], h: [90, 50, 10], K: [10, 7, 4], k: [26, 20, 14], s: [58, 52, 46],
  S: [100, 92, 84], R: [255, 90, 50], W: [255, 236, 190] };
// circuit-board parts (MAINFRAME): a chip on its pins, a capacitor
SCENERY.chip = { size: 10, spr: sprite([
  ".KKKKKKKKK.", "sKkkkkkkkKs", ".KkWkkkkkK.", "sKkkkkkkkKs", ".KkkkkkkkK.", "sKkkkGGkkKs", ".KKKKKKKKK.", ".s.s...s.s."],
  { K: [24, 24, 30], k: [44, 44, 52], W: [200, 200, 214], G: [90, 210, 255], s: [190, 194, 204] }) };
SCENERY.capacitor = { size: 13, spr: sprite([
  ".sSSSs.", "sSWWSSs", "bBBBBbb", "WBBBBbb", "WBBBBbb", "bBBBBbb", "bBBBBbb", "WBBBBbb", "bBBBBbb", "bBBBBbb", "sbbbbbs", ".s...s.", ".s...s."],
  { B: [50, 100, 210], b: [26, 56, 140], W: [210, 226, 255], S: [190, 194, 204], s: [120, 124, 134] }) };
SCENERY.serverrack = { size: 16, spr: sprite([
  "SSSSSSSSS", "SkkkkkkkS", "SkGkgkkkS", "SkkkkkRkS", "SsssssssS", "SkkkkkkkS", "SkgkGkkkS", "SkkkkkGkS", "SsssssssS",
  "SkkkkkkkS", "SkGkkgkkS", "SkkkkkkkS", "SsssssssS", "SkkkkkkkS", "SkgkkGkkS", "SkkkkkgkS", "SSSSSSSSS", ".s.....s."], CODE_PAL) };
SCENERY.amberrack = { size: 16, spr: sprite([
  "SSSSSSSSS", "SkkkkkkkS", "SkGkgkkkS", "SkkkkkRkS", "SsssssssS", "SkkkkkkkS", "SkgkGkkkS", "SkkkkkGkS", "SsssssssS",
  "SkkkkkkkS", "SkGkkgkkS", "SkkkkkkkS", "SsssssssS", "SkkkkkkkS", "SkgkkGkkS", "SkkkkkgkS", "SSSSSSSSS", ".s.....s."], AMBER_PAL) };
SCENERY.terminal = { size: 11, spr: sprite([
  "SSSSSSSSS", "SKKKKKKKS", "SKGGgKKKS", "SKKKKKKKS", "SKGgGGKKS", "SKKKKKKKS", "SKGKKKKKS", "SSSSSSSSS",
  "...sss...", "..sssss..", ".SSSSSSS."], CODE_PAL) };
SCENERY.amberterm = { size: 11, spr: sprite([
  "SSSSSSSSS", "SKKKKKKKS", "SKGGgKKKS", "SKKKKKKKS", "SKGgGGKKS", "SKKKKKKKS", "SKGKKKKKS", "SSSSSSSSS",
  "...sss...", "..sssss..", ".SSSSSSS."], AMBER_PAL) };
SCENERY.codepillar = { size: 22, spr: sprite([
  "kkkkkk", "kWkkhk", "kGkkkk", "kgkGkk", "khkgkG", "kkkhkg", "kGkkkh", "kgkkkk", "khkWkk", "kkkGkG", "kkkgkg",
  "kGkhkh", "kgkkkk", "khkkWk", "kkkkGk", "kWkkgk", "kGkkhk", "kgkkkk", "khkkkk", "ssssss"], CODE_PAL) };
SCENERY.amberpillar = { size: 22, spr: sprite([
  "kkkkkk", "kWkkhk", "kGkkkk", "kgkGkk", "khkgkG", "kkkhkg", "kGkkkh", "kgkkkk", "khkWkk", "kkkGkG", "kkkgkg",
  "kGkhkh", "kgkkkk", "khkkWk", "kkkkGk", "kWkkgk", "kGkkhk", "kgkkkk", "khkkkk", "ssssss"], AMBER_PAL) };
