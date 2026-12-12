// =============================================================== HUD layout
// Where the race HUD goes, and how big: the lap/time/coins block, the item box,
// your place and the minimap. Defaults match the old fixed spots; HUD LAYOUT in
// Settings lets you drag them anywhere and resize them (pinch, or - / +).
// Saved as fractions of the screen, so it fits any screen shape.
var HUD_IDS = ["lap", "item", "place", "map"];
var HUD_NAMES = { lap: "LAP + TIME", item: "ITEM BOX", place: "PLACE", map: "MAP" };
var HUD_STEPS = { lap: [1, 2, 3], item: [12, 16, 20, 24, 28], place: [2, 3, 4, 5], map: [1, 1.5, 2, 2.5] };
function hudDefault(id) {
  var dy = TOUCH_FULL ? 15 : 0;
  // (worked out on the whole screen, then shifted into whatever coordinates are being drawn in)
  if (id === "lap") { return { x: 4 - OX, y: 4 + dy, s: 2 }; }
  if (id === "item") { return { x: (FBW >> 1) - OX, y: 12, s: 16 }; }
  if (id === "place") { return { x: FBW - 5 - OX, y: TOUCH_FULL ? 34 : H - 20, s: 3 }; }
  return { x: 4 - OX, y: TOUCH_FULL ? 51 : H - 53, s: 1 };   // map: its top-left corner (phones: under the coins)
}
function hudAt(id) {                                    // { x, y, s } in screen (menu) coordinates
  var C = Settings.get("hud", null), c = C && C[id];
  if (!c) { return hudDefault(id); }
  return { x: c.fx * FBW - OX, y: c.fy * H, s: c.s };
}
function hudSet(id, x, y, s) {
  var C = Settings.get("hud", null) || {}, o = C[id] && C[id].o;
  C[id] = { fx: (x + OX) / FBW, fy: y / H, s: s };
  if (o !== undefined && o < 1) { C[id].o = o; }
  Settings.set("hud", C);
}
function hudOpacity(id) { var C = Settings.get("hud", null), c = C && C[id]; return c && c.o !== undefined ? c.o : 1; }
function hudSetOpacity(id, o) {
  var h = hudAt(id); hudSet(id, h.x, h.y, h.s);
  var C = Settings.get("hud", null); C[id].o = o; Settings.set("hud", C);
}
// see-through HUD items: remember what's under one, draw it, then mix the two
var HUD_SNAP = null;
function hudFadeBegin(id) {
  HUD_SNAP = null;
  var o = hudOpacity(id); if (o >= 0.99) { return; }
  var b = hudBox(id), x0 = Math.max(0, Math.floor(b[0] + OX)), y0 = Math.max(0, Math.floor(b[1]));
  var x1 = Math.min(FBW, Math.ceil(b[0] + b[2] + OX)), y1 = Math.min(H, Math.ceil(b[1] + b[3]));
  if (x1 <= x0 || y1 <= y0) { return; }
  var w = x1 - x0, buf = new Uint32Array(w * (y1 - y0));
  for (var y = y0; y < y1; y++) { buf.set(fb.subarray(y * FBW + x0, y * FBW + x1), (y - y0) * w); }
  HUD_SNAP = { x0: x0, y0: y0, x1: x1, y1: y1, w: w, buf: buf, o: o };
}
function hudFadeEnd() {
  var S = HUD_SNAP; if (!S) { return; }
  HUD_SNAP = null;
  var a = S.o, ia = 1 - a;
  for (var y = S.y0; y < S.y1; y++) {
    for (var x = S.x0; x < S.x1; x++) {
      var i = y * FBW + x, n = fb[i], o = S.buf[(y - S.y0) * S.w + x - S.x0];
      if (n === o) { continue; }
      fb[i] = (0xFF000000 | ((((n >> 16) & 255) * a + ((o >> 16) & 255) * ia) << 16) |
               ((((n >> 8) & 255) * a + ((o >> 8) & 255) * ia) << 8) | (((n & 255) * a + (o & 255) * ia) | 0)) >>> 0;
    }
  }
}
function hudLap(lap, time, HL, game, p) {
  var ls = HL.s;
  drawText("LAP " + lap + "/" + LAPS, HL.x, HL.y, [255, 255, 255], ls);
  drawText(time, HL.x, HL.y + 7 * ls - 1, [255, 240, 160], Math.max(1, ls - 1));
  if (p) { game.drawCoins(p, HL.x, HL.y + 7 * ls + 5 * Math.max(1, ls - 1) + 4); }
}
var MINI_MIRROR = false;
// speed lines: white streaks rushing out from the middle of the view while you boost
// (stronger for bigger boosts), only round the edges so the road stays clear
var SPEED_AMT = { blue: 0.45, orange: 0.65, purple: 0.85, pad: 0.75, start: 0.8, draft: 0.35, item: 1, star: 0.7 };
function speedLines(vp, k, v, t) {
  var want = 0;
  if (k && k.state !== "out" && (k.boost > 0 || k.surge > 0) && k.v > 60) {
    want = (SPEED_AMT[k.surge > 0 ? "star" : k.boostKind] || 0.6) * Math.min(1, k.boost > 0 ? k.boost * 3 + 0.3 : 1);
  }
  v.speedL = (v.speedL || 0) + (want - (v.speedL || 0)) * (want > (v.speedL || 0) ? 0.35 : 0.12);
  var amt = v.speedL;
  if (amt < 0.05) { return; }
  var cx = vp.x0 + vp.w / 2, cy = vp.y0 + vp.h * 0.42, R = Math.hypot(vp.w, vp.h) * 0.5;
  var n = Math.round(10 + 22 * amt), frame = Math.floor(t * 30), cl = pk([255, 255, 255]), cd = pk([210, 230, 255]);
  for (var i = 0; i < n; i++) {
    var h1 = ghash(i * 13 + frame, i * 7 + 3), h2 = ghash(i * 5 + 11, frame * 3 + i), h3 = ghash(frame, i * 17);
    var a = h1 * TAU, r0 = R * (0.62 + h2 * 0.22), len = R * (0.12 + 0.3 * amt) * (0.5 + h3 * 0.7);
    var ca = Math.cos(a), sa = Math.sin(a) * 0.8, steps = Math.max(2, Math.round(len));
    for (var s = 0; s < steps; s += 1) {
      var rr = r0 + s, px = (cx + ca * rr) | 0, py = (cy + sa * rr) | 0;
      if (px < vp.x0 || py < vp.y0 || px >= vp.x0 + vp.w || py >= vp.y0 + vp.h) { break; }
      if (s / steps < 0.25 && (s & 1)) { continue; }          // the inner end thins out
      fb[py * FBW + px] = s / steps > 0.6 ? cl : cd;
    }
  }
}
// flip part of the screen left-right (mirror mode)
function fbFlipX(x0, y0, w, h) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0);
  var x1 = Math.min(FBW, x0 + w) | 0, y1 = Math.min(H, y0 + h) | 0;
  for (var y = y0; y < y1; y++) {
    var a = y * FBW + x0, b = y * FBW + x1 - 1;
    while (a < b) { var t = fb[a]; fb[a] = fb[b]; fb[b] = t; a++; b--; }
  }
}
function drawMiniMap(r, tr, mx, my, ms) {               // the track outline, scaled (nearest pixel)
  var outc = pk([16, 16, 32]), road = pk([210, 210, 225]), S = Math.round(48 * ms), x, y;
  var ox = OX, x0 = mx + ox, y0 = my;
  for (y = -1; y <= S; y++) {
    var yy = y0 + y; if (yy < 0 || yy >= H) { continue; }
    var sy = Math.min(47, Math.max(0, Math.floor(y / ms)));
    for (x = -1; x <= S; x++) {
      var xx = x0 + x; if (xx < 0 || xx >= FBW) { continue; }
      var sx = Math.min(47, Math.max(0, Math.floor(x / ms)));
      if (MINI_MIRROR) { sx = 47 - sx; }
      if (tr && tr.mini[sy * 48 + sx] && x >= 0 && y >= 0 && x < S && y < S) { fb[yy * FBW + xx] = road; continue; }
      if (r && r.miniOut) {                             // the dark outline around the road
        var oy = Math.min(49, Math.max(0, Math.floor((y + ms) / ms))), oxx = Math.min(49, Math.max(0, Math.floor((x + ms) / ms)));
        if (MINI_MIRROR) { oxx = 49 - oxx; }
        if (r.miniOut[oy * 50 + oxx]) { fb[yy * FBW + xx] = outc; }
      }
    }
  }
}
// DS-style map: tap the minimap and it becomes a live top-down view of the
// track around you (north up, follows you), with the karts, item boxes, tar and
// shots on it. Taps go: whole-track map -> live, turning with you -> live,
// north up -> whole-track map. (N on a keyboard.)
var LIVE_Z = 4;                                         // world pixels per screen pixel
function liveMapSize(ms) { return Math.max(60, Math.round(48 * ms * 1.25)); }
// where the panel goes: [x, y, width, height]. Kept on screen, clear of the
// lap / time / coins block above it and the steering pad below it (on phones),
// trimming its height (not its width) when there isn't room.
var PAD_TOP = { t: -1, y: null };
function padTopY() {                                    // the steering pad's top edge, in game pixels (checked twice a second)
  var now = performance.now();
  if (now - PAD_TOP.t < 500) { return PAD_TOP.y; }
  PAD_TOP.t = now; PAD_TOP.y = null;
  try {
    var tc = document.getElementById("touch"), pd = document.getElementById("pad");
    if (tc && pd && !tc.classList.contains("off") && pd.offsetParent !== null) {
      var r = canvas.getBoundingClientRect(), q = pd.getBoundingClientRect();
      PAD_TOP.y = { y: (q.top - r.top) * H / canvas.clientHeight, x0: (q.left - r.left) * FBW / canvas.clientWidth, x1: (q.right - r.left) * FBW / canvas.clientWidth };
    }
  } catch (e) { }
  return PAD_TOP.y;
}
function liveMapAt(HM, S) {
  var w = S, h = S, x = Math.max(-OX + 2, Math.min(FBW - OX - w - 2, HM.x)), y = HM.y;
  var HL = hudAt("lap"), ls = HL.s, lapB = HL.y + 7 * ls + 5 * Math.max(1, ls - 1) + 4 + 9;
  if (x < HL.x + 34 * ls && x + w > HL.x && HM.y >= HL.y && y < lapB) { y = lapB; }   // under the coins, not over them
  var bot = H - 2, pt = padTopY();
  if (pt && x + OX < pt.x1 && x + OX + w > pt.x0 && pt.y > y + 30) { bot = Math.min(bot, Math.floor(pt.y) - 3); }
  if (y + h > bot) { h = Math.max(32, bot - y); if (y + h > H - 2) { y = H - 2 - h; } }
  return [x, Math.max(2, y), w, h];
}
function drawLiveMap(rc, tr, p, mx, my, S, SH, t, turn) {
  // turn: the view turns with your kart (your heading is up, you sit low to see more ahead);
  // otherwise north is up and you're in the middle
  var x0 = mx + OX, y0 = my, h = S >> 1, mir = rc.mirror ? -1 : 1;
  var mips = tr.mips, tex = mips && mips[1] ? mips[1] : tr.tex, sh = mips && mips[1] ? 1 : 0, MS = MAP >> sh;
  var kindA = tr.kind, th = tr.theme, WV = typeof WAVES !== "undefined" ? WAVES[th.voidStyle] : null;
  var sl = th.skyLow || [20, 20, 40], voidC = pk([sl[0] * 0.35, sl[1] * 0.35, sl[2] * 0.45]);
  var wt = (t * 6) | 0, cx = p.x, cy = p.y, x, y;
  var hy = turn ? Math.round(SH * 0.64) : SH >> 1;              // where you sit on the panel
  // screen right / screen down, in world pixels per panel pixel
  var ang = turn ? (p.heading || 0) : -Math.PI / 2;
  var Fx = Math.cos(ang), Fy = Math.sin(ang);              // ahead (screen up)
  var Rx = -Fy * mir, Ry = Fx * mir;                      // screen right
  if (!turn) { Rx = mir; Ry = 0; Fx = 0; Fy = -1; }
  var rX = Rx * LIVE_Z, rY = Ry * LIVE_Z, dX = -Fx * LIVE_Z, dY = -Fy * LIVE_Z;
  fillRect(mx - 1, my - 1, S + 2, SH + 2, pk([16, 16, 32]));
  for (y = 0; y < SH; y++) {
    var yy = y0 + y; if (yy < 0 || yy >= H) { continue; }
    var row = yy * FBW, wxr = cx + (y - hy) * dX - h * rX, wyr = cy + (y - hy) * dY - h * rY;
    for (x = 0; x < S; x++) {
      var xx = x0 + x; if (xx < 0 || xx >= FBW) { continue; }
      var wx = (wxr + x * rX) | 0, wy = (wyr + x * rY) | 0, cc;
      if (wx < 0 || wy < 0 || wx >= MAP || wy >= MAP) { cc = voidC; }
      else if (kindA[wy * MAP + wx] === K_VOID) {
        cc = WV ? WV.pal[CAUSTIC[(((wy >> 1) + wt) & 127) * 128 + ((wx >> 1) & 127)]] : voidC;
      } else { cc = tex[(wy >> sh) * MS + (wx >> sh)]; }
      fb[row + xx] = cc;
    }
  }
  var at = function (ox, oy) {
    var ex = ox - cx, ey = oy - cy;
    return [mx + h + Math.round((ex * Rx + ey * Ry) / LIVE_Z), my + hy - Math.round((ex * Fx + ey * Fy) / LIVE_Z)];
  };
  var nose = function (a) {                                // a heading, turned onto the panel
    var ax = Math.cos(a), ay = Math.sin(a);
    return [Math.round((ax * Rx + ay * Ry) * 3), -Math.round((ax * Fx + ay * Fy) * 3)];
  };
  var inside = function (q, m) { return q[0] >= mx + m && q[1] >= my + m && q[0] < mx + S - m && q[1] < my + SH - m; };
  var i, q;
  for (i = 0; i < rc.boxes.length && !rc.noItems; i++) {         // item boxes
    var b = rc.boxes[i]; if (b[2] > 0) { continue; }
    q = at(b[0], b[1]); if (!inside(q, 2)) { continue; }
    fillRect(q[0] - 2, q[1] - 2, 5, 5, pk([40, 30, 10])); fillRect(q[0] - 1, q[1] - 1, 3, 3, pk(Math.floor(t * 4 + i) % 2 ? [255, 220, 70] : [255, 150, 230]));
  }
  for (i = 0; i < rc.oils.length; i++) {                          // tar
    q = at(rc.oils[i].x, rc.oils[i].y); if (inside(q, 2)) { fillRect(q[0] - 1, q[1] - 1, 3, 3, pk([30, 20, 30])); }
  }
  for (i = 0; i < rc.shots.length; i++) {                         // orbs
    var so = rc.shots[i]; q = at(so.x, so.y); if (!inside(q, 2)) { continue; }
    fillRect(q[0] - 1, q[1] - 1, 3, 3, pk(so.type === "seek" ? [80, 140, 255] : so.type === "green" ? [80, 230, 90] : [255, 60, 60]));
    fillRect(q[0], q[1], 1, 1, pk([255, 255, 255]));
  }
  var ks = rc.karts.slice().sort(function (a, b2) { return (a === p) - (b2 === p); });
  if (rc.ghostKart && rc.ghostKart.on) { ks.unshift(rc.ghostKart); }
  if (rc.rivalKart && rc.rivalKart.on) { ks.unshift(rc.rivalKart); }
  for (i = 0; i < ks.length; i++) {                               // karts: a dot with a nose
    var k = ks[i], me = k === p, col = k.rival ? [255, 150, 230] : k.ghost ? [200, 200, 230] : k.color;
    if (k.fall > 0 && !me) { continue; }
    q = at(k.x, k.y); if (!inside(q, 3)) { continue; }
    var nz = nose(k.heading), nx = nz[0], ny = nz[1];
    if (me) { fillRect(q[0] - 3, q[1] - 3, 7, 7, Math.floor(t * 6) % 2 ? pk([255, 255, 255]) : pk([16, 16, 32])); }
    else { fillRect(q[0] - 2, q[1] - 2, 5, 5, pk([16, 16, 32])); }
    fillRect(q[0] - (me ? 2 : 1), q[1] - (me ? 2 : 1), me ? 5 : 3, me ? 5 : 3, pk(col));
    fillRect(q[0] + nx, q[1] + ny, 1, 1, pk([255, 255, 255]));
  }
  if (rc.comets) {
    for (i = 0; i < rc.comets.length; i++) { q = at(rc.comets[i].x, rc.comets[i].y); if (inside(q, 2)) { fillRect(q[0] - 1, q[1] - 1, 3, 3, pk([80, 140, 255])); } }
  }
}
// the boxes you grab in the editor
function hudBox(id) {
  var h = hudAt(id);
  if (id === "lap") { var ls = h.s; return [h.x - 2, h.y - 2, textW("LAP 3/3", ls) + 4, 7 * ls + 5 * Math.max(1, ls - 1) + 18]; }
  if (id === "item") { return [h.x - h.s / 2 - 3, h.y - h.s / 2 - 3, h.s + 6, h.s + 6]; }
  if (id === "place") { var pw = textW("1ST", h.s); return [h.x - pw - 2, h.y - 2, pw + 4, 7 * h.s + 4]; }
  return [h.x - 2, h.y - 2, Math.round(48 * h.s) + 4, Math.round(48 * h.s) + 4];
}
function hudStep(id, d) { hudOX(function () { hudStep0(id, d); }); }
function hudStep0(id, d) {                              // a size step up or down
  var h = hudAt(id), st = HUD_STEPS[id], i = 0, bd = 1e9;
  st.forEach(function (v, j) { if (Math.abs(v - h.s) < bd) { bd = Math.abs(v - h.s); i = j; } });
  i = Math.max(0, Math.min(st.length - 1, i + d));
  hudSet(id, h.x, h.y, st[i]);
}

// ---- the editor (Settings > HUD LAYOUT)
Game.prototype.hudEditOpen = function (back) {
  this.hudBack = back || "settings"; this.hudSel = "map"; this.go("hudedit");
  if (!this.hudTrack) {                                 // a track for the sample minimap
    try { this.hudTrack = this.track || null; } catch (e) { }
  }
};
Game.prototype.drawHudEdit = function () {
  var self = this;
  this.menuBg("", [255, 255, 255]);
  darkenRect(0, 0, W, H, 0.25);
  // the sample HUD
  hudFadeBegin("lap"); hudLap(2, "1:23.45", hudAt("lap"), this, { coins: 5, coinFlash: 0, coinsLost: 0 }); hudFadeEnd();
  hudFadeBegin("item");
  var HI = hudAt("item");
  fillRect(HI.x - HI.s / 2 - 1, HI.y - HI.s / 2 - 1, HI.s + 2, HI.s + 2, pk([240, 240, 255]));
  fillRect(HI.x - HI.s / 2, HI.y - HI.s / 2, HI.s, HI.s, pk([24, 24, 56]));
  var ic = ICONS.RED, isc = (HI.s - 4) / Math.max(ic.w, ic.h);
  blit(ic, HI.x, HI.y + HI.s / 2 - 2 - (HI.s - 4 - ic.h * isc) / 2, isc, false, 0);
  hudFadeEnd();
  hudFadeBegin("place"); var HP = hudAt("place"); drawText("1ST", HP.x, HP.y, PLACE_COL[0], HP.s, "r"); hudFadeEnd();
  var HM = hudAt("map"), tr = this.hudTrack;
  hudFadeBegin("map");
  if (tr && tr.mini) { drawMiniMap(this.r, tr, HM.x, HM.y, HM.s); }
  else { var ms = Math.round(48 * HM.s); fillRect(HM.x, HM.y, ms, ms, pk([60, 60, 90])); drawText("MAP", HM.x + ms / 2, HM.y + ms / 2 - 3, [255, 255, 255], 1, "c"); }
  hudFadeEnd();
  // boxes: the picked one bright
  HUD_IDS.forEach(function (id) {
    var b = hudBox(id), on = id === self.hudSel, c = pk(on ? [255, 230, 90] : [140, 140, 180]);
    if (!on && Math.floor(self.t * 2) % 2) { return; }
    fillRect(b[0], b[1], b[2], 1, c); fillRect(b[0], b[1] + b[3] - 1, b[2], 1, c);
    fillRect(b[0], b[1], 1, b[3], c); fillRect(b[0] + b[2] - 1, b[1], 1, b[3], c);
  });
  if (this.hudHtml) { return; }                         // (the phone editor's own slider bar is in charge)
  // the bar: along the bottom (or the top, if the thing you're moving is down there)
  var BY = HUD_BAR_Y();
  darkenRect(0, BY, W, 24, 0.8);
  var cyc = function (d) { var i = HUD_IDS.indexOf(self.hudSel); self.hudSel = HUD_IDS[(i + d + HUD_IDS.length) % HUD_IDS.length]; };
  this.button(2, BY + 5, 14, "<", [255, 230, 90], function () { cyc(-1); });
  drawText(HUD_NAMES[this.hudSel], 50, BY + 9, [255, 230, 90], 1, "c");
  this.button(84, BY + 5, 14, ">", [255, 230, 90], function () { cyc(1); });
  // size: a slider you can drag (or tap a spot on), as well as pinching
  var st = HUD_STEPS[this.hudSel], cur = hudAt(this.hudSel).s, ci = 0;
  st.forEach(function (v, j) { if (Math.abs(v - cur) < Math.abs(st[ci] - cur)) { ci = j; } });
  var SX = 104, SW = W - SX - 96;
  drawText("SIZE", SX, BY + 2, [200, 200, 235], 1);
  fillRect(SX, BY + 14, SW, 3, pk([70, 70, 110]));
  st.forEach(function (v, j) { fillRect(SX + Math.round(j / (st.length - 1) * (SW - 1)), BY + 12, 1, 7, pk([150, 150, 190])); });
  var kx = SX + Math.round(ci / (st.length - 1) * (SW - 1));
  fillRect(kx - 2, BY + 10, 5, 11, pk([255, 230, 90]));
  this.addDrag(SX - 4, BY, SW + 8, 24, function (f) {
    hudOX(function () {
      var j = Math.round(f * (st.length - 1)), h = hudAt(self.hudSel);
      if (st[j] !== h.s) { hudSet(self.hudSel, h.x, h.y, st[j]); }
    });
  });
  this.button(W - 92, BY + 5, 40, "RESET", [255, 150, 120], function () { Settings.set("hud", null); });
  this.button(W - 48, BY + 5, 46, "DONE", [90, 240, 110], function () { self.go(self.hudBack || "settings"); });
  var hint = IS_TOUCH ? "DRAG TO MOVE - PINCH OR SLIDER TO RESIZE" : "DRAG TO MOVE - ARROWS PICK - +/- SIZE";
  drawText(hint, W / 2, BY === 0 ? 27 : BY - 9, [220, 220, 255], 1, "c");
};
Game.prototype.hudEditKeys = function (m) {
  var i = HUD_IDS.indexOf(this.hudSel);
  if (m.up || m.left) { this.hudSel = HUD_IDS[(i + HUD_IDS.length - 1) % HUD_IDS.length]; }
  if (m.down || m.right) { this.hudSel = HUD_IDS[(i + 1) % HUD_IDS.length]; }
  if (m.back || m.confirm) { this.go(this.hudBack || "settings"); }
};
function HUD_BAR_Y() {
  // bottom of the screen, unless the picked item is down there - then the top
  var b = game && game.hudSel ? hudBox(game.hudSel) : null;
  return b && b[1] + b[3] > H - 30 ? 0 : H - 24;
}
// pointers in the editor: one finger drags a box, two fingers pinch its size
var HUDP = { pts: {}, drag: null, pinch: null };
// touches arrive between frames, when the drawing offset (OX) may be anything:
// do the editor's sums in the same offset the editor is drawn with
function hudOX(fn) {
  var o = OX; OX = game ? game.hotOX || 0 : 0;
  try { return fn(); } finally { OX = o; }
}
function hudEditDown(id, x, y) { return hudOX(function () { return hudEditDown0(id, x, y); }); }
function hudEditDown0(id, x, y) {
  if (!game || game.state !== "hudedit") { return false; }
  if (!game.hudHtml && y >= HUD_BAR_Y() && y < HUD_BAR_Y() + 24) { return false; }   // the bar's buttons and slider work as normal
  HUDP.pts[id] = [x, y];
  var n = Object.keys(HUDP.pts).length;
  if (n === 1) {
    var lx = x - (game.hotOX || 0), ly = y, hit = null;
    for (var i = HUD_IDS.length - 1; i >= 0; i--) {
      var b = hudBox(HUD_IDS[i]);
      if (lx >= b[0] - 4 && lx < b[0] + b[2] + 4 && ly >= b[1] - 4 && ly < b[1] + b[3] + 4) { hit = HUD_IDS[i]; break; }
    }
    if (hit) { game.hudSel = hit; layoutPickHud(hit); var h = hudAt(hit); HUDP.drag = { id: hit, sx: x, sy: y, hx: h.x, hy: h.y, s: h.s }; }
  } else if (n === 2 && game.hudSel) {
    var ks = Object.keys(HUDP.pts), a = HUDP.pts[ks[0]], b2 = HUDP.pts[ks[1]], h2 = hudAt(game.hudSel);
    HUDP.drag = null; HUDP.pinch = { d0: Math.hypot(a[0] - b2[0], a[1] - b2[1]) || 1, s0: h2.s, id: game.hudSel };
  }
  return true;
}
function hudEditMove(id, x, y) { return hudOX(function () { return hudEditMove0(id, x, y); }); }
function hudEditMove0(id, x, y) {
  if (!HUDP.pts[id]) { return false; }
  HUDP.pts[id] = [x, y];
  if (HUDP.pinch) {
    var ks = Object.keys(HUDP.pts); if (ks.length < 2) { return true; }
    var a = HUDP.pts[ks[0]], b = HUDP.pts[ks[1]], P = HUDP.pinch, want = P.s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / P.d0;
    var st = HUD_STEPS[P.id], best = st[0];
    st.forEach(function (v) { if (Math.abs(v - want) < Math.abs(best - want)) { best = v; } });
    var h = hudAt(P.id); if (best !== h.s) { hudSet(P.id, h.x, h.y, best); if (editing && editing.show) { editing.show(); } }
  } else if (HUDP.drag) {
    var D = HUDP.drag;
    hudSet(D.id, Math.round(D.hx + x - D.sx), Math.round(D.hy + y - D.sy), D.s);
  }
  return true;
}
function hudEditUp(id) {
  if (!HUDP.pts[id]) { return false; }
  delete HUDP.pts[id];
  if (!Object.keys(HUDP.pts).length) { HUDP.drag = null; HUDP.pinch = null; }
  return true;
}
