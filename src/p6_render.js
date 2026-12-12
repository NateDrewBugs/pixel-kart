// ----------------------------------------------------------- renderer
// Draws the world into a "view" (full screen, or half for split-screen).
// Smaller copies of the track picture (1/2, 1/4, 1/8, 1/16 size). Far-off
// ground reads from a smaller copy, so each screen pixel shows the average of
// the patch it covers instead of one random dot (no shimmering / noise).
// Pixels pick between two sizes with a dither pattern, so there are no lines.
function buildMips(tex, size) {
  var out = [tex], src = tex, n = size;
  for (var L = 1; L <= 4; L++) {
    var m = n >> 1, dst = new Uint32Array(m * m);
    for (var y = 0; y < m; y++) {
      var r0 = (y * 2) * n, r1 = r0 + n;
      for (var x = 0; x < m; x++) {
        var a = src[r0 + x * 2], b = src[r0 + x * 2 + 1], c = src[r1 + x * 2], d = src[r1 + x * 2 + 1];
        var rr = ((a & 255) + (b & 255) + (c & 255) + (d & 255) + 2) >> 2;
        var gg = (((a >> 8) & 255) + ((b >> 8) & 255) + ((c >> 8) & 255) + ((d >> 8) & 255) + 2) >> 2;
        var bb = (((a >> 16) & 255) + ((b >> 16) & 255) + ((c >> 16) & 255) + ((d >> 16) & 255) + 2) >> 2;
        dst[y * m + x] = (0xFF000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      }
    }
    out.push(dst); src = dst; n = m;
  }
  return out;
}
function smoothFar() { return Settings.get("smoothfar", true); }
function Renderer(track) {
  if (!track.mips && track.tex) { track.mips = buildMips(track.tex, MAP); }
  this.track = track;
  var th = track.theme, i;
  this.theme = th;
  this.scenery = SCENERY[th.scenery];
  this.stars = [];
  if (th.stars) {
    var sr = rng(99), P = Math.round(TAU * 120);
    for (i = 0; i < 70; i++) {
      this.stars.push([(sr() * P) | 0, sr() * 0.75,
                       sr() < 0.25 ? pk([255, 220, 255]) : pk([200, 220, 255])]);
    }
  }
  this.backdrop = typeof buildBackdrop === "function" ? buildBackdrop(th) : null;   // the horizon (per track)
  this.far = this.profile(Math.round(TAU * 120), 10, 7, 3, [2, 3, 5, 9, 14]);
  this.nearP = this.profile(Math.round(TAU * 120 * 1.3), 4, 2.5, 11,
                            [4, 7, 13, 23]);
  this.miniOut = new Uint8Array(50 * 50);
  for (var y = 0; y < 48; y++) {
    for (var x = 0; x < 48; x++) {
      if (track.mini[y * 48 + x]) {
        for (var dy = 0; dy < 3; dy++) {
          for (var dx = 0; dx < 3; dx++) {
            this.miniOut[(y + dy) * 50 + x + dx] = 1;
          }
        }
      }
    }
  }
  if (typeof groundAt === "function") {           // a 256x256 tile of this track's ground, for off the map
    var GTt = groundTones(th); this.gTile = new Uint32Array(256 * 256);
    for (var gy = 0; gy < 256; gy++) { for (var gx = 0; gx < 256; gx++) { this.gTile[gy * 256 + gx] = groundAt(th, GTt, gx, gy); } }
  }
  this.cols = { ga: pk(th.groundA), gb: pk(th.groundB), far: pk(th.far),
                snow: pk(th.cap), near: pk(th.near) };
  // sky-track drop below the map edge: a repeating cloud tile
  this.voidTile = null;
  if (track.voidAll) {
    this.voidTile = new Uint32Array(128 * 128);
    for (y = 0; y < 128; y++) {
      for (x = 0; x < 128; x++) {
        this.voidTile[y * 128 + x] = pk(voidColor(th.space ? "space" : th.voidStyle, x * 2, y * 2, 99));
      }
    }
  }
  this.vcache = {};
}
Renderer.prototype.profile = function (P, base, amp, seed, harm) {
  var r = rng(seed), h = new Int32Array(P), ph = [], am = [], i, k;
  for (k = 0; k < harm.length; k++) {
    am.push(amp * (0.4 + 0.6 * r()) * (5 / (harm[k] + 3)));
    ph.push(r() * TAU);
  }
  for (i = 0; i < P; i++) {
    var v = base, xx = i / P * TAU;
    for (k = 0; k < harm.length; k++) { v += am[k] * Math.sin(harm[k] * xx + ph[k]); }
    h[i] = Math.max(1, v | 0);
  }
  return h;
};
// draw distance (Settings > DRAW DISTANCE): scales the fog, and how far
// away trees / karts / items / rails / ramps are still drawn
function drawDist() { return Settings.get("draw", 1); }
Renderer.prototype.viewData = function (vp) {   // per-view lookup tables
  var DD = drawDist();
  var key = vp.y0 + "," + vp.h + "," + vp.horizon + "," + vp.focal + "," + vp.w + "," + DD + "," + CAM_H;
  var d = this.vcache[key];
  if (d) { return d; }
  var NR = vp.y0 + vp.h - vp.horizon - 1, i, th = this.theme;
  d = { NR: NR, Z: new Float64Array(NR), FOG: new Float64Array(NR),
        LAT: new Float64Array(vp.w), sky: [] };
  for (i = 0; i < NR; i++) {
    d.Z[i] = CAM_H * vp.focal / (i + 1);
    d.FOG[i] = Math.max(0, Math.min(DD < 1 ? 0.95 : 0.75, (d.Z[i] - 250 * DD) / (700 * DD)));
  }
  d.SPD = new Float64Array(vp.w);
  for (i = 0; i < vp.w; i++) { d.LAT[i] = (i - vp.w / 2 + 0.5) / vp.focal; d.SPD[i] = Math.sqrt(1 + d.LAT[i] * d.LAT[i]); }
  var skyRows = vp.horizon - vp.y0;
  for (i = 0; i <= skyRows; i++) {
    d.sky.push(pk(mix(th.skyTop, th.skyLow, i / Math.max(1, skyRows))));
  }
  this.vcache[key] = d;
  return d;
};
var CAM_LIFTED = false;                  // (set while drawing a view whose camera is lifted over a wall)
var VOID_LITE = false;
var SKYBOX_COL = null, EDGE_N = null, EDGE_T = null;
// the skybox is a flat picture, the GBA way: turning slides it sideways (every column the same speed, at the
// same rate as the mountains on other tracks - no bending), and going up in a jump slides it down a little
function skyboxCols(SB, vp, ang) {
  if (!SKYBOX_COL || SKYBOX_COL.length < FBW) { SKYBOX_COL = new Int32Array(FBW); }
  var k = SB.w / (2 * Math.PI * vp.focal), o = ang * vp.focal - vp.w / 2;
  for (var x = 0; x < vp.w; x++) { SKYBOX_COL[x] = ((Math.floor((o + x) * k) % SB.w) + SB.w) % SB.w; }
  return SKYBOX_COL;
}
function skyboxShift() { return Math.max(0, Math.min(24, Math.round((CAM_H - 18) * 0.5))); }
// rows of the picture, counted down from the horizon (0 = just under it; -1 = just above it)
function skyboxRow(SB, v) { return v >= 0 ? Math.min(v, SB.h - 1) : SB.pxUp ? SB.h + Math.min(-v - 1, SB.h - 1) : 0; }
// the picture under the edge, all the way round (built once per track): [style] haunt = black with a few dim
// stars and a faint mist near the horizon; space = the galaxy (stars and purple / blue gas clouds)
Renderer.prototype.edgeCols = function (th) {           // the deck side's colours: [lip, face, lower face]
  if (!this._edc) { var E = th.edgeCols || [[150, 128, 96], [92, 74, 54], [56, 44, 32]]; this._edc = [pk(E[0]), pk(E[1]), pk(E[2])]; }
  return this._edc;
};
Renderer.prototype.skyboxFor = function (th) {
  if (this._sbx && this._sbx.name === th.name) { return this._sbx; }
  var W = 1024, H = 200, px = new Int32Array(W * H * (th.skyboxSky ? 2 : 1)), low = th.skyLow || [20, 16, 30], x, y;
  var wrapN = function (xx, yy, sc) { var t = xx / W; return gn(xx + W, yy, sc) * (1 - t) + gn(xx, yy, sc) * t; };   // (noise that joins up all the way round)
  for (var yy = 0; yy < H * (th.skyboxSky ? 2 : 1); yy++) {
    y = !th.skyboxSky ? yy : yy < H ? 500 + yy : 499 - (yy - H);   // (all the way round: one picture running on up past the horizon, so the halves meet)
    var haze = th.skyboxSky ? 0 : Math.max(0, 1 - y / 14);                    // into the horizon's colour just under the edge of the world
    for (x = 0; x < W; x++) {
      var col, h = ghash(x, y), dq = BAYER4[(y & 3) * 4 + (x & 3)] / 16;
      if (th.skyboxVoid === "space") {
        if (h < 0.004) { col = [255, 255, 255]; } else if (h < 0.008) { col = [190, 210, 255]; } else if (h < 0.010) { col = [255, 210, 160]; }
        else {
          var nb = wrapN(x, y * 2, 70) + (dq - 0.5) * 0.08, band = Math.sin(x / W * Math.PI * 4 + 1.3) * 0.08;   // gas clouds, a little brighter in two broad streaks
          nb += band;
          col = nb > 0.68 ? [96, 40, 132] : nb > 0.62 ? [70, 24, 96] : nb > 0.56 ? [44, 14, 70] : nb < 0.34 ? [12, 30, 74] : nb < 0.39 ? [10, 18, 48] : [8, 4, 22];
        }
      } else {                                             // the black pit under the pier
        col = h < 0.0025 ? [70, 62, 92] : h < 0.004 ? [44, 40, 60] : [8, 6, 12];
        var mist = wrapN(x, y * 3, 90);
        if (y < 40 && mist + (dq - 0.5) * 0.1 > 0.62 - (40 - y) / 200) { col = [18, 14, 26]; }
      }
      if (haze > 0) {                                      // into the horizon colour in three flat steps (no dither: it crawled)
        var hs = haze > 0.66 ? 0.75 : haze > 0.33 ? 0.5 : 0.25;
        col = [col[0] + (low[0] - col[0]) * hs, col[1] + (low[1] - col[1]) * hs, col[2] + (low[2] - col[2]) * hs];
      }
      px[yy * W + x] = pk(col);
    }
  }
  this._sbx = { name: th.name, w: W, h: H, px: px, pxUp: !!th.skyboxSky };
  return this._sbx;
};
var DBG_FULL_VOID = false;                // (testing: never use the lite void)
Renderer.prototype.world = function (vp, cx, cy, ang, race, t) {
  this.race = race; this.zapQ = null;
  var D = this.viewData(vp), C = this.cols;
  this.vp = vp; this.cx = cx; this.cy = cy;
  this.c = Math.cos(ang); this.s = Math.sin(ang);
  var c = this.c, s = this.s, x, y, X;
  setClip(vp.x0, vp.y0, vp.x0 + vp.w, vp.y0 + vp.h);
  // sky and parallax mountains (scaled to the view)
  var Pf = this.far.length, Pn = this.nearP.length, fs = vp.focal / 120;
  var shF = (ang * 120) | 0, shN = (ang * 120 * 1.3) | 0, hz = vp.horizon;
  if (this.theme.skyboxSky) {                     // all space, no horizon: the skybox goes on up above too
    var SBU = this.skyboxFor(this.theme), SBCU = skyboxCols(SBU, vp, ang), shU = skyboxShift();
    for (y = vp.y0; y <= hz; y++) {
      var ru = skyboxRow(SBU, y - hz - 1 - shU), rbU = y * FBW + vp.x0;
      for (x = 0; x < vp.w; x++) { fb[rbU + x] = SBU.px[ru * SBU.w + SBCU[x]]; }
    }
  } else if (CAM_LIFTED) {                               // camera lifted up over a wall, looking down: just sky above
    for (y = vp.y0; y <= hz; y++) { var scL = D.sky[Math.min(D.sky.length - 1, y - vp.y0)], rbL = y * FBW + vp.x0; for (x = 0; x < vp.w; x++) { fb[rbL + x] = scL; } }
  } else {
  var BDL = this.backdrop;
    if (BDL) {                                     // this track's own horizon: sky, stars, then the layers
      for (y = vp.y0; y <= hz; y++) { var sc0 = D.sky[y - vp.y0], rb = y * FBW + vp.x0; for (x = 0; x < vp.w; x++) { fb[rb + x] = sc0; } }
      for (var si0 = 0; si0 < this.stars.length; si0++) {
        var st0 = this.stars[si0], stx0 = ((((st0[0] - shF) % Pf) + Pf) % Pf) * fs;
        var sty0 = vp.y0 + ((hz - vp.y0 - 16 * fs) * st0[1]) | 0;
        if (stx0 < vp.w && (Math.floor(t * 3 + si0) % 7) !== 0) { fb[sty0 * FBW + vp.x0 + (stx0 | 0)] = st0[2]; }
      }
      for (var li = 0; li < BDL.length; li++) {
        var Lr = BDL[li], LP = Lr.P, LH = Lr.H, lpx = Lr.px, shL = (ang * 120 * Lr.speed) | 0;
        var yTop = Math.max(vp.y0, Math.ceil(hz - LH * fs + 1));
        for (y = yTop; y <= hz; y++) {
          var ry = ((hz - y) / fs) | 0;
          if (ry >= LH) { continue; }
          var rowO = (LH - 1 - ry) * LP, rb2 = y * FBW + vp.x0;
          for (x = 0; x < vp.w; x++) {
            var cpx = lpx[rowO + ((((x / fs) | 0) + shL) % LP + LP) % LP];
            if (cpx) { fb[rb2 + x] = cpx; }
          }
        }
      }
    }
    for (x = 0; !BDL && x < vp.w; x++) {
      var sx = (x / fs) | 0;
      var hf = (this.far[((sx + shF) % Pf + Pf) % Pf] * fs) | 0;
      var hn = (this.nearP[((sx + shN) % Pn + Pn) % Pn] * fs) | 0;
      X = vp.x0 + x;
      for (y = vp.y0; y <= hz; y++) {
        var col = D.sky[y - vp.y0];
        if (y > hz - hf) { col = (y <= hz - hf + 2 && hf > 13 * fs) ? C.snow : C.far; }
        if (y > hz - hn) { col = C.near; }
        fb[y * FBW + X] = col;
      }
    }
    for (var si = 0; !BDL && si < this.stars.length; si++) {
      var st = this.stars[si];
      var stx = ((((st[0] - shF) % Pf) + Pf) % Pf) * fs;
      var sty = vp.y0 + ((hz - vp.y0 - 16 * fs) * st[1]) | 0;
      if (stx < vp.w && (Math.floor(t * 3 + si) % 7) !== 0) {
        fb[sty * FBW + vp.x0 + (stx | 0)] = st[2];
      }
    }
  }
  // Mode 7 ground
  var low = this.theme.skyLow, tex = this.track.tex, vt = this.voidTile;
  var mips = this.track.mips, useMip = !!mips && smoothFar();
  var gtile = this.gTile;
  var hr = low[0], hg = low[1], hb = low[2];
  // Raised track over water / lava: the liquid is drawn as a second floor
  // SINK units lower, so it slides by slower (parallax). Where that lower
  // floor would be under the track, you're looking at the cliff face.
  // look down past the edge into the void (the space road too: open space under the colour road)
  var CL = this.theme.flatVoid ? null : this.theme.voidStyle === "chasm" ? chasmLook(this.theme) :
           CLIFF_LOOK[this.theme.space ? "space" : this.theme.terrain === "isles" ? "isles" : this.theme.voidStyle], kindA = this.track.kind, distA = this.track.dist;
  // far below: clouds (the sky tracks) or, under the colour road, the same puffs as glowing space gas
  var CTILE = CLOUDS, CPAL = this.theme.space ? NEBULA_PAL : CLOUD_PAL;
  var sinkK = CL ? (CAM_H + CL.sink) / CAM_H : 1;
  var landD = this.track.landDist;
  // a skybox below the edge (the haunted pier, the colour road): the void is a picture as far away as the sky,
  // so it only turns with the camera - no ground under it to work out, just a lookup per pixel
  var SBX = this.theme.skyboxVoid ? this.skyboxFor(this.theme) : null, SBC = SBX ? skyboxCols(SBX, vp, ang) : null, SBS = SBX ? skyboxShift() : 0;
  // the track's thickness over a skybox: a band hanging under each edge, as tall as the deck is thick at that
  // distance, darkening as it goes down (per column: no looking down into the void needed)
  var EDT = SBX && this.theme.edgeThick ? this.theme.edgeThick * vp.focal : 0, EDN = null;
  var EDC = EDT ? this.edgeCols(this.theme) : null, EDT0 = null; var NOE = this.track.noEdge || null;
  if (EDT) { if (!EDGE_N || EDGE_N.length < FBW) { EDGE_N = new Float32Array(FBW); EDGE_T = new Float32Array(FBW); } EDN = EDGE_N; EDN.fill(0); EDT0 = EDGE_T; }
  var WV = CL ? WAVES[this.theme.voidStyle] : null;
  var wA = WV ? (t * WV.sp * 60) | 0 : 0, wB = WV ? (t * WV.sp * 47) | 0 : 0;
  var wF = WV ? (t * WV.sp * 150) | 0 : 0, wS = WV ? (t * WV.sp * 3) | 0 : 0;
  // caustic water: wobbly cells with light edges; foam at the shore that
  // laps in and out; a darker version in the shade under a boardwalk
  var waterCol = function (px, py, shade, foam) {
    var ux = (px + wS + ((SINT[(py * 11 + wA) & 1023] * 2.2) | 0)) & 127;
    var uy = (py + ((SINT[(px * 11 + wB) & 1023] * 2.2) | 0)) & 127;
    var P = shade ? WV.sh : WV.pal;
    if (foam) {
      var ld = landD[py * MAP + px];
      if (ld < 6) {
        var fw = 1.4 + 1.3 * SINT[(wF + px * 5 + py * 7) & 1023];
        if (ld <= fw) { return P[3]; }
        if (ld <= fw + 1.5) { return P[2]; }
      }
    }
    var v = CAUSTIC[uy * 128 + ux];
    if (v === 2 && farW > 0) {                                  // far off: the thin edges fade out gradually
      var bt = BAYER4[(r & 3) * 4 + (x & 3)] / 16;               //   (dithered by distance, no hard line)
      if (bt < farW) { v = bt < farW - 1 ? 0 : 1; }
    }
    return P[v];
  };
  var farW = 0;
  if (!landD) { CL = null; }
  var SKYM = this.theme.voidStyle === "sky" && CL;
  var ITS_MAX = SKYM ? 24 : VOID_LITE ? 32 : 70;          // (in the air: a shorter walk too)                      // (the sky / space roads: a shorter walk is plenty)
  var stl = SKYM ? {} : this.track.stilts, DECK = CL ? (SKYM ? 2.5 : 2.2) / CL.sink : 0;
  var skyFogC = this.theme.skyLow, drift = (t * (this.theme.space ? 1.5 : 5)) | 0;
  // a spot on the cloud layer, faded into the haze with distance
  var cloudCol = function (wx, wy, dist) {
    var v = CTILE[((((wy + drift) >> 2) & 255) << 8) | (((wx + (drift >> 1)) >> 2) & 255)];
    var c0 = CPAL[v], fz = Math.min(0.8, dist / 2600);
    return pk([c0[0] + (skyFogC[0] - c0[0]) * fz, c0[1] + (skyFogC[1] - c0[1]) * fz, c0[2] + (skyFogC[2] - c0[2]) * fz]);
  };
  var CPK = SKYM ? (function () {                    // pre-mixed (5 shades x 16 haze steps)
    var a = [];
    for (var hz2 = 0; hz2 < 16; hz2++) { for (var v = 0; v < 5; v++) {
      var c0 = CPAL[v], fz = hz2 / 15 * (CPAL === NEBULA_PAL ? 0.55 : 0.8);
      a.push(pk([c0[0] + (skyFogC[0] - c0[0]) * fz, c0[1] + (skyFogC[1] - c0[1]) * fz, c0[2] + (skyFogC[2] - c0[2]) * fz]));
    } }
    return a;
  })() : null;
  var DEP = (this.theme.terrain === "beach" || this.theme.terrain === "island") && this.track.depth ? this.track.depth : null;
  var coarseA = this.track.coarseD, distR = this.track.distR || 60, landR = this.track.landR || KERB_R + 1;
  var zo = null;                                    // land depth per pixel (only over water: see blit)
  if (CL && (stl || this.track.theme.arena)) {    // (arenas too: the boss falling off the edge is hidden behind the ring)
    if (!ZOCC || ZOCC.length !== FBW * H) { ZOCC = new Float32Array(FBW * H); }
    zo = ZOCC; zo.fill(1e9);
  }
  this.zoccOn = !!zo;
  // open water / open sky (the sight line found no land) per column, this row and the row above:
  // an odd pixel whose neighbours (left, above, above-right) all saw open liquid skips its walk
  if (!OPEN_A || OPEN_A.length < vp.w + 1) { OPEN_A = new Uint8Array(FBW + 1); OPEN_B = new Uint8Array(FBW + 1); }
  var opPrev = OPEN_A, opCur = OPEN_B; opPrev.fill(0);
  if (!VOID_A || VOID_A.length < FBW + 1) { VOID_A = new Uint8Array(FBW + 1); VOID_B = new Uint8Array(FBW + 1); }
  var vPrev = VOID_A, vCur = VOID_B; vCur.fill(0);
  for (var r = 0; r < D.NR; r++) {
    var opT = opPrev; opPrev = opCur; opCur = opT; opCur.fill(0);
    var vT = vPrev; vPrev = vCur; vCur = vT;
    var z = D.Z[r], f = D.FOG[r], base = (hz + 1 + r) * FBW + vp.x0;
    var mipF = useMip ? Math.max(0, Math.min(3.99, Math.log2(z / vp.focal * 1.15))) : 0;   // texels per pixel
    var bx = cx + c * z, by = cy + s * z;
    var z2 = z * sinkK, bx2 = cx + c * z2, by2 = cy + s * z2;
    farW = Math.max(0, Math.min(2, (z2 - 90) / 220));          // 0 near .. 2 far, smoothly
    var mipV = useMip && CL && CL.rock ? Math.max(0, Math.min(3.99, Math.log2(z2 / vp.focal * 1.15))) : 0;   // (the chasm floor's smoothing: once a row)
    var bisN = VOID_LITE ? 1 : farW < 0.5 ? 5 : farW < 1.2 ? 3 : 2;
    var lastV = false, edH = EDT ? Math.min(40, EDT / z) : 0, edRow = edH >= 1.5 ? 1e5 + edH : 0;   // (the deck side's height in pixels at this row's distance; far off, under a pixel and a half, none - it only smeared)
    for (x = 0; x < vp.w; x++) {
      var L = z * D.LAT[x];
      var ix = Math.floor(bx - s * L), iy = Math.floor(by + c * L), cc;
      var inMap = ix >= 0 && ix < MAP && iy >= 0 && iy < MAP;
      if (SBX && (!inMap || kindA[iy * MAP + ix] === K_VOID)) {
        if (EDN && EDN[x] >= 1 && r > 0) {                    // the deck's side under its edge (whole pixels only)
          // flat colours, not copied from the boards above: copying smeared the planks' lines down the side and
          // they swam as you drove. A light lip, the face, and the bottom third darker.
          var fresh = EDN[x] >= 1e5;
          if (fresh) { EDN[x] -= 1e5; EDT0[x] = EDN[x]; }
          var fr = 1 - EDN[x] / EDT0[x];                       // how far down the side (0 top .. 1 bottom)
          fb[base + x] = fresh ? EDC[0] : fr > 0.62 ? EDC[2] : EDC[1]; EDN[x] -= 1; continue;
        }
        fb[base + x] = SBX.px[skyboxRow(SBX, r - SBS) * SBX.w + SBC[x]]; continue;
      }
      if (EDN) { EDN[x] = NOE && NOE[iy * MAP + ix] ? 0 : edRow; }   // (the plank bridge: no side)                             // (land here: if the next row down is void, the side starts)
      var isV = CL && (inMap ? kindA[iy * MAP + ix] === K_VOID : SKYM);
      if (isV && (r & 1) && vPrev[x] && farW > (SKYM || VOID_LITE ? -1 : 1.2)) {         // (and far enough off, every other row too)
        cc = fb[base + x - FBW]; if (zo) { zo[base + x] = zo[base + x - FBW]; } opCur[x] = opPrev[x]; vCur[x] = 1;
        lastV = true; fb[base + x] = cc; continue;
      }
      vCur[x] = isV ? 1 : 0;
      if (isV && VOID_LITE && (x % 3) && x > 0 && vCur[x - 1]) {          // in the air: one pixel in three across, the rest copied
        cc = fb[base + x - 1]; if (zo) { zo[base + x] = zo[base + x - 1]; } opCur[x] = opCur[x - 1];
        vCur[x] = 1; lastV = true; fb[base + x] = cc; continue;
      }
      if (isV && (x & 1) && lastV && (SKYM || farW > 0.6)) {   // looking down into the void, far off: every other pixel is plenty
        cc = fb[base + x - 1]; if (zo) { zo[base + x] = zo[base + x - 1]; } opCur[x] = opCur[x - 1];
        lastV = false; fb[base + x] = cc; continue;
      }
      lastV = isV;
      if (isV) {
        // Look down past the edge: walk the sight line from where it crosses
        // the road's height (z) to where it reaches the liquid (z2). If it
        // runs into any land on the way, that's the side of that land - so a
        // far bit of track can never be seen through.
        var LX = c - s * D.LAT[x], LY = s + c * D.LAT[x], spd = D.SPD[x];
        var tt = z, hitT = -1, gx, gy, gi, gd, post = 0, under = false, its = 0, tPrev = z;
        if ((x & 1) && r > 0 && opCur[x - 1] && opPrev[x] && opPrev[x + 1]) { tt = z2; }   // (open all round: no walk needed)
        var tEx = 1e9;                                          // where this sight line leaves the map (a rocky canyon: that's a wall too)
        if (CL.rock) {
          tEx = Math.min(LX > 0 ? (MAP - 0.5 - cx) / LX : LX < 0 ? (0.5 - cx) / LX : 1e9, LY > 0 ? (MAP - 0.5 - cy) / LY : LY < 0 ? (0.5 - cy) / LY : 1e9);
        }
        var tEnd = Math.min(z2, tEx);
        while (tt < tEnd && its++ < ITS_MAX) {
          gx = (cx + LX * tt) | 0; gy = (cy + LY * tt) | 0;
          if (gx < 0 || gx >= MAP || gy < 0 || gy >= MAP) { break; }
          gi = gy * MAP + gx;
          if (kindA[gi] !== K_VOID) {
            if (CL.rock && tt > tPrev) {                         // pin down exactly where the wall's edge is (the big steps landed anywhere
              var lo = tPrev, hi = tt;                           // up to a few pixels past it, so the bands on the wall jittered and smeared)
              for (var bs = 0; bs < bisN; bs++) {
                var mid = (lo + hi) * 0.5, mx = (cx + LX * mid) | 0, my = (cy + LY * mid) | 0;
                if (mx >= 0 && mx < MAP && my >= 0 && my < MAP && kindA[my * MAP + mx] !== K_VOID) { hi = mid; } else { lo = mid; }
              }
              tt = hi; gx = (cx + LX * tt) | 0; gy = (cy + LY * tt) | 0;
            }
            if (!stl || (tt - z) / (z2 - z) < DECK) { hitT = tt; break; }   // the side of the land / the deck
            under = true;                                        // under a boardwalk: look between the stilts
            if (stl[gi]) { post = stl[gi]; hitT = tt; break; }
            // (sky road: nothing under it, so jump to where the road's edge must be)
            tt += (SKYM && distA ? Math.max(1.2, KERB_R - distA[gi] - 1) : 0.9) / spd; continue;
          }
          tPrev = tt; tt += Math.max(VOID_LITE ? 2.4 : 1.2, landD[gi] - 1) / spd;      // chessboard distance: safe step (at least ~a pixel: edges are 1-2 px wide anyway)
        }
        if (hitT < 0 && (!under || SKYM)) { opCur[x] = 1; }
        if (hitT < 0 && tEx < z2 && tEx > z) { hitT = tEx; gx = (cx + LX * tEx) | 0; gy = (cy + LY * tEx) | 0; }   // the map's edge: canyon wall (still counts as open for the skipping)
        if (hitT >= 0) {
          var fh = (hitT - z) / (z2 - z);
          var wetL = WV ? 1 - (0.06 + 0.05 * SINT[(wF + ((gx + gy) * 6)) & 1023]) : 2;   // the water lapping up the side
          if (post) {                                                  // a stilt, darker lower down
            cc = post === 2 && fh < 0.75 ? CL.post : CL.postD;
            if (((fh * 9) | 0) === 4) { cc = CL.strata; }               // cross brace
            if (fh > wetL) { cc = WV.sh[2]; }
          } else if (stl) {                                            // the deck's edge beam
            cc = fh < DECK * 0.35 ? CL.lip : CL.face;
          } else {                                                     // the side of the track further on
            if (CL.panel) {                                            // a built wall in the track's own colours: panels,
              var pc = (gx + gy) % 12, pb = (fh * 8) | 0;             // glowing strips, fading into the dark at the bottom
              cc = fh < 0.05 ? CL.lip : pc === 0 ? CL.faceD : (pb & 1) ? CL.faceM : CL.face;
              if ((pb === 1 || pb === 4) && (fh * 8) % 1 < 0.22 && pc > 2 && pc < 10) { cc = CL.strata; }
              if (fh > 0.55 && BAYER4[(r & 3) * 4 + (x & 3)] / 16 < (fh - 0.55) / 0.35) { cc = CL.deep; }
            } else if (CL.rock) {                                     // layered rock: wavy bands, cracks, darker down low
              // (smooth, wide bands that sway gently along the wall - no per-pixel cracks: those shimmered when moving)
              // plain rock: a light lip, then face, then a darker lower half (any pattern on these walls aliased when moving)
              var band = (fh * 6) | 0;                                  // layers of rock, straight along the wall (steady now the edge is found exactly)
              cc = fh < 0.04 ? CL.lip : band % 2 ? CL.faceM : CL.face;
              if ((fh * 6) % 1 < 0.12 && fh > 0.1) { cc = CL.strata; }
              if (fh > 0.6 && BAYER4[(r & 3) * 4 + (x & 3)] / 16 < (fh - 0.6) / 0.4) { cc = CL.deep; }    // into the shadow at the bottom
            } else {
            cc = fh < 0.12 ? CL.lip : (((gx + gy) & 3) ? CL.face : CL.faceD);
            if (fh > 0.3 && ((fh * 7) | 0) % 3 === 0) { cc = CL.strata; }
            }
            if (fh > wetL) { cc = WV.pal[3]; } else if (fh > wetL - 0.05) { cc = CL.faceD; }   // foam on the wall, wet rock above
          }
        } else {
          var wx = (cx + LX * z2) | 0, wy = (cy + LY * z2) | 0;
          if (SKYM) {                                                  // the clouds, far below
            var hzI = Math.min(15, (z2 / 2600 * 15 / 0.8 * 0.8) | 0);
            cc = CPK[hzI * 5 + CTILE[((((wy + drift) >> 2) & 255) << 8) | (((wx + (drift >> 1)) >> 2) & 255)]];
          } else if (wx >= 0 && wx < MAP && wy >= 0 && wy < MAP) {
            var wi = wy * MAP + wx;
            if (stl) {                                                 // boardwalk: open water, or in the deck's shade
              var shd = under || kindA[wi] !== K_VOID || distA[wi] - KERB_R < 3;
              cc = WV ? waterCol(wx, wy, shd, false) : kindA[wi] === K_VOID ? tex[wi] : (CL.deep || CL.faceD);   // (no liquid: the pit's dark floor - not the boards' texture over again)
            } else if (kindA[wi] === K_VOID) {
              if (WV) { cc = waterCol(wx, wy, false, true); }       // the liquid, right up to the walls
              else if (useMip && CL.rock) {                          // the floor far down: smoothed with distance like the ground is
                var mL2 = (mipV + BAYER4[(r & 3) * 4 + (x & 3)] / 16) | 0;
                cc = mL2 ? mips[mL2][(wy >> mL2) * (MAP >> mL2) + (wx >> mL2)] : tex[wi];
              } else { cc = tex[wi]; }
            } else { cc = CL.rock ? CL.deep : CL.faceD; }              // (only at the very foot of a wall)
          } else { cc = CL.rock ? (z2 > vp.focal * 1.8 ? CL.floorMid : pk(chasmFloor(this.theme.chasmRock, wx, wy))) : vt ? vt[((wy >> 1) & 127) * 128 + ((wx >> 1) & 127)] : (CL.deep || CL.face); }   // (past the edge of the map: the same floor carries on)
        }
      }
      else if (inMap) {
        if (mipF > 0) {                                 // far off: a smaller copy (dithered between two)
          var mL = (mipF + BAYER4[(r & 3) * 4 + (x & 3)] / 16) | 0;
          cc = mL ? mips[mL][(iy >> mL) * (MAP >> mL) + (ix >> mL)] : tex[iy * MAP + ix];
        } else { cc = tex[iy * MAP + ix]; }
        if (DEP && mipF < 1.6) {                        // the sea, live: tide in and out, waves, smooth depth
          var dpw = DEP[iy * MAP + ix];
          if (dpw) { cc = beachWaterCol(dpw, ix, iy, x, r, t); }
        }
      }
      else if (vt) { cc = vt[((iy >> 1) & 127) * 128 + ((ix >> 1) & 127)]; }
      else { cc = gtile[((iy & 255) << 8) | (ix & 255)]; }      // off the map: more of the same ground
      if (zo) {                                     // how far away the land is here (water: nothing)
        if (CL && (inMap ? kindA[iy * MAP + ix] === K_VOID : SKYM)) { if (hitT >= 0) { zo[base + x] = hitT; } }
        else { zo[base + x] = z; }
      }
      if (f > 0) {
        var rr = cc & 255, gg = (cc >> 8) & 255, bb = (cc >> 16) & 255;
        rr = (rr + (hr - rr) * f) | 0; gg = (gg + (hg - gg) * f) | 0;
        bb = (bb + (hb - bb) * f) | 0;
        cc = (0xFF000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      }
      fb[base + x] = cc;
    }
  }
  this.sprites(race, t);
  if (this.theme.rain) { this.rainFx(vp, t, ang); }
  else if (this.theme.snowFall) { this.snowFx(vp, t, ang); }
  setClip(0, 0, FBW, H);
};
var OPEN_A = null, OPEN_B = null, VOID_A = null, VOID_B = null;
// a sine table for the water (1024 steps a turn), and how each liquid moves
var SINT = (function () { var a = new Float32Array(1024); for (var i = 0; i < 1024; i++) { a[i] = Math.sin(i / 1024 * TAU); } return a; })();
// A 128x128 tiling caustic pattern: cells (two tones) with light edges
var CAUSTIC = (function () {
  var N = 8, S = 16, pts = [], i, j, x, y, rnd = rng(4242);
  for (j = 0; j < N; j++) { for (i = 0; i < N; i++) { pts.push([i * S + 2 + rnd() * (S - 4), j * S + 2 + rnd() * (S - 4), rnd()]); } }
  var T = new Uint8Array(128 * 128);
  for (y = 0; y < 128; y++) {
    for (x = 0; x < 128; x++) {
      var d1 = 1e9, d2 = 1e9, b1 = 0, cx0 = (x / S) | 0, cy0 = (y / S) | 0;
      for (j = -2; j <= 2; j++) {
        for (i = -2; i <= 2; i++) {
          var ci = ((cx0 + i) % N + N) % N, cj = ((cy0 + j) % N + N) % N, p = pts[cj * N + ci];
          var px = p[0] + (cx0 + i - ci) * S, py = p[1] + (cy0 + j - cj) * S;
          var d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
          if (d < d1) { d2 = d1; d1 = d; b1 = p[2]; } else if (d < d2) { d2 = d; }
        }
      }
      T[y * 128 + x] = d2 - d1 < 1.5 ? 2 : (b1 < 0.45 || (d1 < 4.5 && b1 < 0.8)) ? 1 : 0;
    }
  }
  return T;
})();
var WAVES = (function () {
  var m = {
    water: { sp: 1.6, pal: [[34, 104, 196], [56, 136, 222], [150, 212, 252], [236, 246, 255]] },
    lakewater: { sp: 1.2, pal: [[30, 70, 140], [48, 104, 184], [150, 170, 210], [250, 200, 160]] },
    icewater: { sp: 0.7, pal: [[18, 52, 112], [30, 78, 150], [96, 156, 214], [214, 234, 252]] },
    night: { sp: 1.1, pal: [[14, 22, 60], [22, 34, 82], [62, 88, 152], [116, 136, 190]] },
    swamp: { sp: 0.5, pal: [[34, 58, 56], [46, 76, 68], [118, 156, 108], [170, 190, 130]] },
    toxic: { sp: 0.7, pal: [[40, 110, 30], [80, 170, 40], [170, 240, 80], [230, 255, 170]] },
    lava:  { sp: 0.45, pal: [[160, 36, 12], [204, 66, 18], [255, 186, 70], [255, 236, 150]] }
  };
  for (var k in m) {
    var p = m[k].pal;
    m[k].sh = p.map(function (c) { return pk(mix(c, [4, 6, 16], k === "lava" ? 0.3 : 0.5)); });
    m[k].pal = p.map(function (c) { return pk(c); });
  }
  return m;
})();
// cliff faces under raised tracks: how far down the liquid is, and the rock colours
var CLIFF_LOOK = (function () {
  var m = {
    water: { sink: 14, face: [104, 92, 78], faceD: [84, 74, 62], strata: [70, 62, 52] },
    // icy water (holes in the ice, a creek through the snow): walls of packed snow and ice down to dark cold water
    // the lake under the boardwalk: dark wet timber going down to the water (so a hole in the planks reads as a hole)
    // the haunted pier: a deep black pit, the pier's dark beams and stilts going down into it
    haunt: { sink: 34, face: [66, 54, 40], faceD: [40, 32, 26], strata: [52, 42, 32], post: [92, 76, 56], postD: [56, 46, 34], deep: [10, 8, 14] },
    lakewater: { sink: 10, face: [58, 48, 38], faceD: [38, 32, 26], strata: [76, 62, 46] },
    icewater: { sink: 9, face: [212, 226, 244], faceD: [168, 190, 222], strata: [140, 176, 220] },
    // sandy islands: barely above the waves, sand all the way down to the surf
    isles: { sink: 5, face: [214, 192, 140], faceD: [190, 168, 120], strata: [236, 244, 250] },
    lava:  { sink: 15, face: [64, 46, 42], faceD: [48, 34, 32], strata: [120, 40, 20] },
    swamp: { sink: 11, face: [84, 74, 54], faceD: [66, 58, 42], strata: [52, 46, 34] },
    toxic: { sink: 12, face: [96, 100, 108], faceD: [72, 76, 84], strata: [200, 170, 40] },
    night: { sink: 13, face: [92, 66, 42], faceD: [52, 38, 26], strata: [44, 32, 22],
             post: [84, 62, 42], postD: [56, 40, 28], shade: [10, 14, 34], shadeD: [14, 20, 44] },
    pit:   { sink: 40, face: [112, 84, 58], faceD: [84, 62, 42], strata: [64, 46, 30] },
    // the purple chasm: sheer dark walls dropping a long way, a faint glow far down
    chasm: { sink: 70, face: [62, 46, 96], faceD: [42, 30, 70], strata: [96, 70, 150] },
    mud:   { sink: 10, face: [110, 82, 52], faceD: [90, 66, 42], strata: [74, 54, 34] },
    // the sky track: a thin floating road, clouds far, far below
    sky:   { sink: 170, face: [118, 128, 160], faceD: [96, 104, 136], strata: [150, 164, 196] },
    // the colour road: a thin glowing ribbon, nothing but stars far below
    space: { sink: 170, face: [70, 40, 120], faceD: [46, 26, 86], strata: [140, 90, 220] }
  };
  for (var k in m) {
    ["post", "postD", "shade", "shadeD", "deep"].forEach(function (q) { if (m[k][q]) { m[k][q] = pk(m[k][q]); } });
    m[k].lip = pk(mix(m[k].face, [255, 255, 255], 0.25)); m[k].face = pk(m[k].face); m[k].faceD = pk(m[k].faceD); m[k].strata = pk(m[k].strata); }
  return m;
})();
// the chasm's walls take the track's own colours (road, ground, glow), so each
// track's drop looks like part of it; only the bottom fades into the purple dark
function chasmLook(th) {
  if (th._chasm) { return th._chasm; }
  if (th.chasmRock) {                                   // a natural chasm: layered rock walls, the track's own rock colours
    var CR = th.chasmRock;
    th._chasm = { sink: 70, rock: true, face: pk(CR.face), faceM: pk(shade(CR.face, 0.9)), faceD: pk(CR.faceD), strata: pk(CR.strata),
                  lip: pk(mix(CR.face, [255, 255, 255], 0.2)), deep: pk(CR.floor[2]), floorMid: pk(CR.floor[1]) };
    return th._chasm;
  }
  var face = mix(mix(th.road, th.groundA, 0.35), [255, 255, 255], 0.13), acc = th.accent || th.edge || mix(face, [255, 255, 255], 0.4);
  var L = { sink: 70, panel: true, face: pk(face), faceM: pk(shade(face, 0.86)), faceD: pk(shade(face, 0.6)),
            strata: pk(mix(acc, face, 0.3)), lip: pk(mix(th.edge || acc, face, 0.25)), deep: pk([24, 16, 40]) };
  th._chasm = L;
  return L;
}
// Puffy pixel clouds for the layer far below the sky track: bright tops,
// blue-grey undersides, on clear sky (256x256, tiles)
var CLOUDS = (function () {
  var N = 256, T = new Uint8Array(N * N), rnd = rng(777), blobs = [], i, x, y;
  for (i = 0; i < 26; i++) {                          // clusters of round puffs, wider than tall
    var cx = rnd() * N, cy = rnd() * N, n = 4 + (rnd() * 6 | 0), wdt = 18 + rnd() * 30;
    for (var j = 0; j < n; j++) {
      blobs.push([cx + (rnd() - 0.5) * wdt * 1.6, cy + (rnd() - 0.5) * wdt * 0.6, 7 + rnd() * 11]);
    }
  }
  var H = new Float32Array(N * N);
  for (i = 0; i < blobs.length; i++) {
    var b = blobs[i];
    for (y = -b[2] | 0; y <= b[2]; y++) {
      for (x = -b[2] | 0; x <= b[2]; x++) {
        var d = (x * x + y * y) / (b[2] * b[2]);
        if (d > 1) { continue; }
        var px = ((b[0] + x) % N + N) % N | 0, py = ((b[1] + y) % N + N) % N | 0;
        var hgt = Math.sqrt(1 - d) * b[2];
        if (hgt > H[py * N + px]) { H[py * N + px] = hgt; }
      }
    }
  }
  for (y = 0; y < N; y++) {
    for (x = 0; x < N; x++) {
      var h0 = H[y * N + x];
      if (h0 <= 0) { T[y * N + x] = 0; continue; }
      var lit = h0 - H[((y + 2) % N) * N + ((x + 2) % N)];   // light from the top left
      T[y * N + x] = h0 < 2.5 ? 2 : lit > 1.2 ? 4 : lit > -0.6 ? 3 : 2;   // 2 shade .. 4 bright
      if (h0 < 1.2) { T[y * N + x] = 1; }                // thin wispy edge
    }
  }
  return T;
})();
var CLOUD_PAL = [[86, 150, 232], [150, 196, 246], [176, 204, 240], [226, 238, 252], [255, 255, 255]];
var NEBULA_PAL = [[10, 6, 30], [62, 28, 112], [112, 50, 172], [186, 104, 228], [255, 196, 250]];   // deep space, then the gas clouds
// ...and for the space road: deep space, two shades of coloured gas, dim and bright stars
var STAR_PAL = [[6, 3, 20], [30, 12, 60], [56, 22, 96], [150, 150, 210], [255, 255, 255]];
var STARFIELD = (function () {
  var N = 256, T = new Uint8Array(N * N), rnd = rng(4242), x, y;
  for (y = 0; y < N; y++) {
    for (x = 0; x < N; x++) {
      var g = gn(x * 3, y * 3, 160), d = BAYER4[(y & 3) * 4 + (x & 3)] / 16 * 0.06;
      T[y * N + x] = g + d > 0.64 ? 2 : g + d > 0.57 ? 1 : 0;
    }
  }
  for (var i = 0; i < 700; i++) { T[((rnd() * N) | 0) * N + ((rnd() * N) | 0)] = rnd() < 0.25 ? 4 : 3; }
  return T;
})();
// Rain: slanted streaks over the view, plus the odd lightning flash
Renderer.prototype.rainFx = function (vp, t, ang) {
  var w = vp.w, h = vp.h, n = (w * h / 260) | 0, i, k;
  var flash = t % 9.3, lit = flash < 0.07 || (flash > 0.16 && flash < 0.22);
  if (lit) {                                     // brighten the whole view a moment
    for (var y = vp.y0; y < vp.y0 + h; y++) {
      var b = y * FBW + vp.x0;
      for (var x = 0; x < w; x++) {
        var c = fb[b + x], r = c & 255, g = (c >> 8) & 255, bl = (c >> 16) & 255;
        r = (r + (255 - r) * 0.45) | 0; g = (g + (255 - g) * 0.45) | 0; bl = (bl + (255 - bl) * 0.5) | 0;
        fb[b + x] = (0xFF000000 | (bl << 16) | (g << 8) | r) >>> 0;
      }
    }
  }
  var drift = ang * 60;                          // streaks slide as you turn
  for (i = 0; i < n; i++) {
    var hx = ((i * 2654435761) >>> 0) / 4294967296, hy = ((i * 40503 + 977) * 2246822519 >>> 0) / 4294967296;
    var spd = 260 + hx * 160, len = 3 + ((hx * 7) | 0) % 4;
    var sx = vp.x0 + (((hx * w * 7 + t * spd * 0.25 - drift) % w) + w) % w;
    var sy = vp.y0 + (((hy * h + t * spd) % h) + h) % h;
    sx |= 0; sy |= 0;
    for (k = 0; k < len; k++) {
      var px = sx - (k >> 1), py = sy - k;
      if (px < vp.x0 || px >= vp.x0 + w || py < vp.y0) { break; }
      var o = py * FBW + px, c2 = fb[o];
      var r2 = ((c2 & 255) + 190) >> 1, g2 = (((c2 >> 8) & 255) + 205) >> 1, b2 = (((c2 >> 16) & 255) + 230) >> 1;
      fb[o] = (0xFF000000 | (b2 << 16) | (g2 << 8) | r2) >>> 0;
    }
  }
};
// falling snow: soft flakes, some big and near, drifting and swaying, sliding as you turn
Renderer.prototype.snowFx = function (vp, t, ang) {
  var w = vp.w, h = vp.h, n = (w * h / 320) | 0, drift = ang * 50, wc = pk([250, 252, 255]), wd = pk([214, 224, 240]);
  for (var i = 0; i < n; i++) {
    var hx = ((i * 2654435761) >>> 0) / 4294967296, hy = ((i * 40503 + 977) * 2246822519 >>> 0) / 4294967296;
    var big = hx > 0.82, spd = big ? 34 + hy * 14 : 16 + hy * 12;
    var sx = vp.x0 + ((((hx * w * 13 + Math.sin(t * (0.8 + hy) + i) * (big ? 5 : 3) - drift * (big ? 1.4 : 0.8)) % w) + w) % w | 0);
    var sy = vp.y0 + (((hy * h + t * spd) % h) + h) % h | 0;
    if (big) {
      if (sx + 1 < vp.x0 + w && sy + 1 < vp.y0 + h) { var o = sy * FBW + sx; fb[o] = wc; fb[o + 1] = wd; fb[o + FBW] = wd; fb[o + FBW + 1] = wc; }
    } else { fb[sy * FBW + sx] = hy > 0.5 ? wc : wd; }
  }
};
Renderer.prototype.farZ = 900;
Renderer.prototype.project = function (x, y) {
  var vp = this.vp, dx = x - this.cx, dy = y - this.cy;
  var z = dx * this.c + dy * this.s;
  if (z < 4 || z > this.farZ) { return null; }
  var lx = -dx * this.s + dy * this.c;
  if (Math.abs(lx) > z * (vp.w / 2 / vp.focal) * 1.15 + 20) { return null; }
  return [vp.x0 + vp.w / 2 + lx * vp.focal / z,
          vp.horizon + CAM_H * vp.focal / z, z];
};
// project a point at height h above the ground
Renderer.prototype.project3 = function (x, y, h) {
  var p = this.project(x, y);
  if (!p) { return null; }
  p[1] -= h * this.vp.focal / p[2];
  return p;
};
// world point (x, y, height) -> camera space [across, depth, height]
Renderer.prototype.cam3 = function (p) {
  var dx = p[0] - this.cx, dy = p[1] - this.cy;
  return [-dx * this.s + dy * this.c, dx * this.c + dy * this.s, p[2]];
};
// boundary fence look per track: style + 4 colours (a, b, cap/light, dark)
var FENCE_STYLES = {
  "LIGHT GRID":   ["neon", [80, 240, 255], [30, 120, 160], 0, [6, 10, 24]],
  "DATA HIGHWAY": ["neon", [255, 150, 40], [80, 240, 255], 0, [10, 8, 20]],
  "PULSE CIRCUIT": ["neon", [255, 80, 220], [80, 240, 255], 0, [14, 6, 24]],
  "VECTOR VOID":  ["neon", [220, 240, 255], [80, 160, 255], 0, [8, 10, 26]],
  "CODE RAIN":    ["neon", [60, 255, 120], [20, 120, 50], 0, [4, 12, 6]],
  "MAINFRAME":    ["metal", [90, 210, 255], [30, 34, 40], [220, 245, 255], [60, 66, 76]],
  "ROOT ACCESS":  ["neon", [255, 176, 40], [255, 230, 180], 0, [12, 8, 4]],
  "KERNEL PANIC": ["neon", [255, 70, 60], [60, 255, 120], 0, [16, 4, 6]],
  "MEADOW RING":  ["wood", [150, 108, 66]],
  "FROST FIELDS": ["wood", [196, 64, 48], [168, 52, 40], [224, 92, 70], [110, 40, 30]],
  "COWBELL FIELDS": ["wood", [244, 242, 234], [220, 216, 206], [252, 252, 248], [160, 154, 140]],
  "BARNYARD RUN": ["wood", [236, 230, 214], [214, 206, 188], [250, 248, 240], [150, 140, 120]],
  "FROST PEAK":   ["slats", [240, 110, 40], [240, 110, 40], [255, 255, 255], [90, 90, 100]],
  "DUNE RUN":     ["rope", [214, 190, 140], 0, 0, [120, 84, 52]],
  "NEON NIGHT":   ["neon", [90, 240, 255], [255, 80, 220], 0, [24, 18, 44]],
  "SAND POOLS":   ["stone", [214, 186, 130], [196, 168, 116], [240, 222, 180], [150, 120, 80]],
  "BRICK CROSS":  ["stone", [170, 76, 58], [150, 64, 50], [220, 210, 200], [100, 44, 36]],
  "BALLOON ISLES": ["wood", [150, 110, 70]],
  "SKY CITADEL":  ["stone", [150, 154, 186], [126, 130, 166], [214, 218, 240], [80, 82, 110]],
  "HARBOR BASE":  ["metal", [236, 192, 40], [52, 52, 58], [250, 230, 140], [90, 90, 100]],
  "RING ROCK":    ["stone", [150, 154, 166], [130, 134, 148], [210, 214, 224], [90, 92, 104]],
  "LAVA KEEP":    ["stone", [70, 52, 52], [58, 42, 44], [96, 76, 74], [40, 28, 30]],
  "CORAL COAST":  ["bamboo", [200, 180, 110], [180, 160, 92], 0, [120, 90, 60]],
  "CRYSTAL CAVE": ["stone", [80, 64, 110], [68, 54, 96], [150, 120, 210], [44, 34, 70]],
  "AUTUMN ACRES": ["hay", [222, 186, 96], [204, 168, 80], [236, 206, 120]],
  "CHERRY HILLS": ["bamboo", [150, 190, 90], [130, 172, 78], 0, [90, 70, 50]],
  "JUNGLE RUINS": ["stone", [110, 118, 92], [96, 108, 84], [70, 120, 60], [60, 66, 52]],
  "MOON BASE":    ["metal", [230, 200, 60], [40, 40, 46], [255, 80, 60], [120, 124, 136]],
  "RAINY RIDGE":  ["stone", [104, 108, 112], [92, 96, 100], [124, 128, 132], [64, 66, 70]],
  "DIRT DERBY":   ["hay", [214, 180, 90], [196, 162, 76], [230, 200, 116]],
  "FIGURE EIGHT": ["hedge", [50, 120, 56], [44, 108, 50], [70, 150, 70]],
  "SAVANNA RUN":  ["wood", [140, 100, 60]],
  "CANYON RUSH":  ["rope", [220, 170, 120], 0, 0, [120, 70, 44]],
  "CASTLE ROAD":  ["stone", [140, 136, 130], [124, 120, 116], [170, 166, 160], [90, 88, 86]],
  "CANDY LANE":   ["slats", [255, 120, 170], [255, 255, 255], [255, 255, 255], [180, 70, 110]],
  "MUSHROOM GROVE": ["wood", [130, 96, 64]],
  "TOXIC WORKS":  ["metal", [240, 200, 40], [40, 40, 46], [120, 230, 60], [110, 114, 124]],
  "GLACIER PASS": ["slats", [80, 160, 240], [80, 160, 240], [255, 255, 255], [70, 90, 120]],
  "BAMBOO GROVE": ["bamboo", [150, 190, 90], [130, 172, 78], 0, [90, 70, 50]],
  "TEMPLE GARDEN": ["wood", [180, 50, 40]],
  "BAYOU":        ["wood", [110, 90, 66]],
  "DUSTY MINE":   ["wood", [130, 90, 54]],
  "RUNWAY RUSH":  ["slats", [60, 110, 220], [60, 110, 220], [255, 255, 255], [90, 90, 100]],
  "CLASSIC CIRCUIT": ["blocks", [228, 52, 44], [48, 92, 230], [250, 214, 52], [250, 250, 250]],
  "PEBBLE PARK":  ["slats", [230, 50, 40], [230, 50, 40], [255, 255, 255], [90, 90, 100]],
  "FAIRGROUND":   ["slats", [255, 80, 100], [255, 230, 80], [255, 255, 255], [120, 60, 70]],
  "AURORA TUNDRA": ["slats", [80, 220, 170], [80, 220, 170], [240, 250, 255], [50, 70, 90]],
  "ROOFTOP RUN":  ["metal", [255, 220, 80], [40, 40, 48], [255, 120, 200], [96, 96, 110]],
  "ORBIT STATION": ["metal", [80, 220, 255], [200, 204, 216], [255, 255, 255], [110, 116, 132]],
  "VOLCANO PEAK": ["stone", [60, 46, 46], [50, 38, 40], [90, 70, 70], [34, 24, 26]]
};
function fenceStyle(th) {
  var f = FENCE_STYLES[th.name] || ["wood", [150, 108, 66]], a = f[1];
  return { kind: f[0], a: pk(a), b: pk(f[2] || shade(a, 0.86)), c: pk(f[3] || mix(a, [255, 255, 255], 0.2)),
           d: pk(f[4] || shade(a, 0.62)) };
}
// fill a world-space polygon, clipped at the near plane (never pops in/out)
Renderer.prototype.polyW = function (pts, col) {
  var vp = this.vp, NEAR = 2, i, c = [], out = [];
  for (i = 0; i < pts.length; i++) { c.push(this.cam3(pts[i])); }
  for (i = 0; i < c.length; i++) {
    var a = c[i], b = c[(i + 1) % c.length], ina = a[1] >= NEAR, inb = b[1] >= NEAR;
    if (ina) { out.push(a); }
    if (ina !== inb) {
      var t = (NEAR - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * t, NEAR, a[2] + (b[2] - a[2]) * t]);
    }
  }
  if (out.length < 3) { return; }
  var sp = [];
  for (i = 0; i < out.length; i++) {
    var q = out[i], k = vp.focal / q[1];
    sp.push([vp.x0 + vp.w / 2 + q[0] * k, vp.horizon + (CAM_H - q[2]) * k]);
  }
  for (i = 1; i < sp.length - 1; i++) {
    fillTri(sp[0][0], sp[0][1], sp[i][0], sp[i][1], sp[i + 1][0], sp[i + 1][1], col);
  }
};
// The big sloped ramp: a solid wedge, drawn face by face (only faces we can see)
Renderer.prototype.drawJump = function (J) {
  var self = this, W = J.w, L = J.len, H = J.h, s, i;
  var nx = -J.dy, ny = J.dx;
  function P(a, c, h) { return [J.x + J.dx * a + nx * c, J.y + J.dy * a + ny * c, h]; }
  var cl = [this.cx - J.x, this.cy - J.y];
  var camA = cl[0] * J.dx + cl[1] * J.dy, camC = cl[0] * nx + cl[1] * ny;
  var STEP = 3, nS = Math.ceil(L / STEP);
  // sides
  for (var side = -1; side <= 1; side += 2) {
    if (camC * side <= W) { continue; }
    for (i = 0; i < nS; i++) {
      var a0 = i * STEP, a1 = Math.min(L, a0 + STEP);
      var q0 = P(a0, side * W, 0), q1 = P(a1, side * W, 0), q2 = P(a1, side * W, jumpHeight(J, a1)), q3 = P(a0, side * W, jumpHeight(J, a0));
      { self.polyW([q0, q1, q2, q3], pk(i & 1 ? [150, 70, 20] : [130, 60, 18])); }
    }
  }
  // back wall (under the lip), seen from beyond the top
  var BA = J.land ? 0 : L;
  if (J.land ? camA < 0 : camA > L) {
    for (s = -W; s < W; s += 6) {
      var b0 = P(BA, s, 0), b1 = P(BA, Math.min(W, s + 6), 0), b2 = P(BA, Math.min(W, s + 6), H), b3 = P(BA, s, H);
      { self.polyW([b0, b1, b2, b3], pk(((s + W) / 6) & 1 ? [96, 44, 14] : [78, 34, 10])); }
    }
  }
  // the slope: chevron stripes up the ramp, white rails at the sides
  if (CAM_H > jumpHeight(J, camA) - 0.5) {
    for (i = nS - 1; i >= 0; i--) {
      var c0 = i * STEP, c1 = Math.min(L, c0 + STEP), h0 = jumpHeight(J, c0), h1 = jumpHeight(J, c1);
      var strips = [[-W, -W + 3, [250, 250, 250]], [-W + 3, W - 3, null], [W - 3, W, [250, 250, 250]]];
      for (var sj = 0; sj < 3; sj++) {
        var x0 = strips[sj][0], x1 = strips[sj][1];
        var t0 = P(c0, x0, h0), t1 = P(c0, x1, h0), t2 = P(c1, x1, h1), t3 = P(c1, x0, h1);
        var col = strips[sj][2] || ((i & 1) ? [255, 200, 50] : [236, 104, 24]);
        if (i === (J.land ? 0 : nS - 1) && !strips[sj][2]) { col = [255, 255, 255]; }   // the lip
        self.polyW([t0, t1, t2, t3], pk(col));
      }
    }
  }
  this.drawJumpWalls(J);
};
// concrete guard walls each side of a ramp (a slanted nose funnels you in)
Renderer.prototype.drawJumpWalls = function (J) {
  if (J.noWalls) { return; }                   // (arena ramps stand free)
  var self = this, nx = -J.dy, ny = J.dx, Hw = J.wallH, i;
  function P(a, c, h) { return [J.x + J.dx * a + nx * c, J.y + J.dy * a + ny * c, h]; }
  var cl = [this.cx - J.x, this.cy - J.y];
  var camA = cl[0] * J.dx + cl[1] * J.dy, camC = cl[0] * nx + cl[1] * ny;
  for (var side = -1; side <= 1; side += 2) {
    // footprint (along, |across|): nose -> inner front -> inner back -> outer back
    var fp = [[J.wallFrom, J.wallOut], [0, J.wallIn], [J.wallTo, J.wallIn], [J.wallTo, J.wallOut]];
    var cc = camC * side;                        // camera across, on this wall's side
    for (var e = 0; e < 4; e++) {
      var p0 = fp[e], p1 = fp[(e + 1) % 4];
      // outward normal of this edge (footprint goes clockwise in (a, c))
      var ea = p1[0] - p0[0], ec = p1[1] - p0[1];
      var na = ec, nc = -ea;
      if (e === 3) { na = 0; nc = 1; }           // the outer face
      var see = (camA - p0[0]) * na + (cc - p0[1]) * nc;
      if (e === 3) { see = cc - J.wallOut; }
      if (see <= 0) { continue; }
      var segs = Math.max(1, Math.ceil(Math.hypot(ea, ec) / 4));
      for (i = 0; i < segs; i++) {
        var a0 = p0[0] + ea * i / segs, c0 = p0[1] + ec * i / segs;
        var a1 = p0[0] + ea * (i + 1) / segs, c1 = p0[1] + ec * (i + 1) / segs;
        var q0 = P(a0, side * c0, 0), q1 = P(a1, side * c1, 0), q2 = P(a1, side * c1, Hw), q3 = P(a0, side * c0, Hw);
        {
          var shade = e === 1 ? [150, 150, 160] : e === 0 ? [170, 170, 180] : e === 2 ? [110, 110, 120] : [128, 128, 138];
          if ((i & 1) && e === 1) { shade = [138, 138, 148]; }
          self.polyW([q0, q1, q2, q3], pk(shade));
        }
      }
    }
    // top, in strips (red/white caps)
    for (var a = J.wallFrom; a < J.wallTo; a += 3) {
      var b = Math.min(J.wallTo, a + 3);
      var t0 = P(a, side * jumpWallIn(J, a), Hw), t1 = P(b, side * jumpWallIn(J, b), Hw),
          t2 = P(b, side * J.wallOut, Hw), t3 = P(a, side * J.wallOut, Hw);
      {
        self.polyW([t0, t1, t2, t3], pk(((a - J.wallFrom) / 3 | 0) & 1 ? [230, 40, 40] : [245, 245, 245]));
      }
    }
  }
};
// A take-off ramp: a striped wedge that rises to a lip, with solid sides
Renderer.prototype.drawDirtJump = function (G) {
  var nx = -G.ty, ny = G.tx, R0 = this.track.theme.road;
  var P = function (al, ac) { return [G.x + G.tx * al + nx * ac, G.y + G.ty * al + ny * ac, dirtHumpH(G, al, Math.abs(ac))]; };
  var camAl = (this.cx - G.x) * G.tx + (this.cy - G.y) * G.ty;
  var AL = [], q, ACR = [-G.w, -G.w + 2.5, -G.w + 5, -15.5, -10.5, 10.5, 15.5, G.w - 5, G.w - 2.5, G.w];
  for (q = 0; q <= 7; q++) { AL.push(-G.up + G.up * Math.sin(q / 7 * Math.PI / 2)); }      // (finer near the crest)
  AL[7] = -1.2; AL.push(0.6);                                                                 // the crest band
  for (q = 1; q <= 3; q++) { AL.push(0.6 + (G.down - 0.6) * q / 3); }
  var shade = function (a0, a1) {                         // the run up gets lighter as it rises (in the sun), the crest catches the light, the back's in shadow
    var am = (a0 + a1) / 2;
    if (am > 0.6) { return -34; }
    if (am > -1.2) { return 34; }
    return 4 + 22 * dirtHumpH(G, am, 0) / G.h;
  };
  var nA = AL.length - 1, back = camAl < 0;             // far faces first (seen from in front: the back slope first)
  for (var qq = 0; qq < nA; qq++) {
    q = back ? nA - 1 - qq : qq;
    var a0 = AL[q], a1 = AL[q + 1], l = shade(a0, a1);
    for (var c = 0; c + 1 < ACR.length; c++) {
      var rut = 0, edge = c === 0 || c === ACR.length - 2 ? -10 : 0, lc = l + rut + edge;
      this.polyW([P(a0, ACR[c]), P(a0, ACR[c + 1]), P(a1, ACR[c + 1]), P(a1, ACR[c])], pk([R0[0] + lc, R0[1] + lc * 0.85, R0[2] + lc * 0.6]));
    }
  }
};
// a farm ramp: a plain wedge - boards (white planks) or hay - a few big faces, so it stays clean
Renderer.prototype.drawFarmRamp = function (G, P) {
  var w = G.w, k, n = G.style === "hay" ? 4 : 6, hay = G.style === "hay";
  var H = function (al) { return G.h * (al - G.from) / (G.to - G.from); };
  var cx = this.cx - G.x, cy = this.cy - G.y, camAc = -cx * G.ty + cy * G.tx - (G.off || 0), camAl = cx * G.tx + cy * G.ty;
  var snow = G.style === "snow", padS = G.style === "pad";   // (pad: a little yellow jump board)
  var SIDE = hay ? [196, 158, 70] : snow ? [186, 204, 230] : [150, 108, 66], SIDE2 = hay ? [176, 140, 60] : snow ? [164, 184, 214] : [126, 88, 52];
  for (var sd = -1; sd <= 1; sd += 2) {                   // the side faces we can see
    if (camAc * sd < w) { continue; }
    this.polyW([P(G.from, sd * w, 0), P(G.to, sd * w, 0), P(G.to, sd * w, G.h), P(G.to, sd * w, H(G.to))], pk(SIDE));
  }
  if (camAl > G.to) { this.polyW([P(G.to, -w, 0), P(G.to, w, 0), P(G.to, w, G.h), P(G.to, -w, G.h)], pk(SIDE2)); return; }
  for (k = 0; k < n; k++) {                               // the slope: boards across it (or bales)
    var b0 = G.from + (G.to - G.from) * k / n, b1 = G.from + (G.to - G.from) * (k + 1) / n;
    var col = padS ? (k & 1 ? [214, 200, 120] : [196, 182, 104]) : hay ? (k & 1 ? [230, 196, 100] : [214, 178, 86]) : snow ? (k & 1 ? [240, 246, 254] : [224, 234, 248]) : (k & 1 ? [244, 240, 228] : [226, 220, 204]);
    if (k === n - 1) { col = padS ? [250, 240, 90] : hay ? [244, 214, 130] : snow ? [150, 200, 240] : [252, 250, 244]; }   // (snow: an icy lip)
    this.polyW([P(b0, -w, H(b0)), P(b0, w, H(b0)), P(b1, w, H(b1)), P(b1, -w, H(b1))], pk(col));
  }
  if (hay) {                                              // twine bands down the bales
    for (var tw = -w + 6; tw < w - 3; tw += 12) {
      this.polyW([P(G.from, tw, 0.05), P(G.from, tw + 1.2, 0.05), P(G.to, tw + 1.2, G.h + 0.05), P(G.to, tw, G.h + 0.05)], pk([150, 110, 50]));
    }
  } else if (!snow) {                                     // dark edges either side
    this.polyW([P(G.from, -w, 0.05), P(G.from, -w + 1.5, 0.05), P(G.to, -w + 1.5, G.h + 0.05), P(G.to, -w, G.h + 0.05)], pk([120, 84, 50]));
    this.polyW([P(G.from, w - 1.5, 0.05), P(G.from, w, 0.05), P(G.to, w, G.h + 0.05), P(G.to, w - 1.5, G.h + 0.05)], pk([120, 84, 50]));
  }
};
Renderer.prototype.drawRamp = function (G) {
  var self = this, nx = -G.ty, ny = G.tx, cam = this.cam3([G.x, G.y, 0]), OFF = G.off || 0;
  var P = function (al, ac, h) { return [G.x + G.tx * al + nx * (ac + OFF), G.y + G.ty * al + ny * (ac + OFF), h]; };
  if (G.style) { return this.drawFarmRamp(G, P); }
  var H = function (al) { return G.h * (al - G.from) / (G.to - G.from); };
  var n = 6, a, k, w = G.w;
  // which side faces can we see? (the camera's sideways offset from the ramp)
  var cx = this.cx - G.x, cy = this.cy - G.y, camAc = -cx * G.ty + cy * G.tx, camAl = cx * G.tx + cy * G.ty;
  for (var sd = -1; sd <= 1; sd += 2) {                 // the side walls (only the ones facing us)
    if (camAc * sd < w) { continue; }
    for (k = 0; k < n; k++) {
      var a0 = G.from + (G.to - G.from) * k / n, a1 = G.from + (G.to - G.from) * (k + 1) / n;
      self.polyW([P(a0, sd * w, 0), P(a1, sd * w, 0), P(a1, sd * w, H(a1)), P(a0, sd * w, H(a0))],
                 pk(k & 1 ? [150, 60, 24] : [120, 46, 18]));
    }
  }
  if (camAl > G.to) {                                   // seen from beyond: the lip's back face
    self.polyW([P(G.to, -w, 0), P(G.to, w, 0), P(G.to, w, G.h), P(G.to, -w, G.h)], pk([90, 36, 16]));
    return;
  }
  for (k = 0; k < n; k++) {                             // the sloped top: hazard stripes running up it
    var b0 = G.from + (G.to - G.from) * k / n, b1 = G.from + (G.to - G.from) * (k + 1) / n;
    var cols = k === n - 1 ? [255, 236, 150] : (k & 1) ? [250, 150, 40] : [214, 86, 22];
    self.polyW([P(b0, -w, H(b0)), P(b0, w, H(b0)), P(b1, w, H(b1)), P(b1, -w, H(b1))], pk(cols));
    // white rails along both edges
    self.polyW([P(b0, -w, H(b0)), P(b0, -w + 2, H(b0)), P(b1, -w + 2, H(b1)), P(b1, -w, H(b1))], pk([245, 245, 245]));
    self.polyW([P(b0, w - 2, H(b0)), P(b0, w, H(b0)), P(b1, w, H(b1)), P(b1, w - 2, H(b1))], pk([245, 245, 245]));
  }
  // chevrons pointing up the ramp
  for (k = 0; k < 2; k++) {
    var c0 = G.from + 4 + k * 5.5, hh = 0.05;
    for (var sd2 = -1; sd2 <= 1; sd2 += 2) {
      self.polyW([P(c0, sd2 * 1, H(c0) + hh), P(c0 + 2.6, 0, H(c0 + 2.6) + hh), P(c0 + 2.6, sd2 * 7, H(c0 + 2.6) + hh), P(c0, sd2 * 8, H(c0) + hh)],
                 pk([255, 245, 220]));
    }
  }
};
Renderer.prototype.sprites = function (race, t) {
  var list = [], tr = this.track, i, n, self = this, DD = drawDist();
  this.farZ = 900 * DD;
  function add(kind, obj, x, y, extra) {
    var p = self.project(x, y);
    if (p) { list.push([p, kind, obj, extra]); }
  }
  if (tr.railSegs) {                      // guard rails: each short piece sorted with everything else
    for (i = 0; i < tr.railSegs.length; i++) {
      var rg = tr.railSegs[i], rm = this.cam3([(rg[0] + rg[2]) / 2, (rg[1] + rg[3]) / 2, 0]);
      if (rm[1] < 1 || rm[1] > 420 * DD || Math.abs(rm[0]) > rm[1] * (this.vp.w / this.vp.focal) * 0.6 + 12) { continue; }
      list.push([[0, 0, rm[1] + 0.5], "rail", rg]);
    }
  }
  if (tr.boundSegs) {                     // the boundary fence, piece by piece
    var BS = tr.boundSegs, wv = this.vp.w / this.vp.focal, self2 = this;
    // far off, a few pieces in a row are drawn as one longer one (they're tiny there; it was a lot of drawing).
    // A piece is only left out when the first piece of its group really did draw it (same detail, on screen) -
    // otherwise it draws itself (that used to leave gaps where the detail level changed, or the group's first piece was off screen)
    var fLod = function (k) {
      var g = BS[k], m3 = self2.cam3([(g[0] + g[2]) / 2, (g[1] + g[3]) / 2, 0]);
      if (m3[1] < 1 || m3[1] > 420 * DD) { return 0; }
      var lo = m3[1] > 260 * DD ? 4 : m3[1] > 140 * DD ? 2 : 1;
      if (Math.abs(m3[0]) > m3[1] * wv * 0.6 + 14 + (lo - 1) * 14) { return 0; }
      return lo;
    };
    var contig = function (k) { var nb2 = BS[k], pb2 = BS[k - 1]; return Math.abs(nb2[0] - pb2[2]) < 0.01 && Math.abs(nb2[1] - pb2[3]) < 0.01; };
    for (i = 0; i < BS.length; i++) {
      var bg = BS[i], lod = fLod(i);
      if (!lod) { continue; }
      if (lod > 1 && i % lod) {
        var g0 = i - i % lod, covered = fLod(g0) === lod;
        for (var lq0 = g0 + 1; covered && lq0 <= i; lq0++) { covered = contig(lq0); }
        if (covered) { continue; }
        lod = 1;
      }
      if (lod > 1) {
        var last = i;
        for (var lq = 1; lq < lod && i + lq < BS.length && contig(i + lq); lq++) { last = i + lq; }
        if (last > i) { var eg = BS[last]; bg = [bg[0], bg[1], eg[2], eg[3], bg[4], bg[5]]; }
      }
      var bm = this.cam3([(bg[0] + bg[2]) / 2, (bg[1] + bg[3]) / 2, 0]);
      list.push([[0, 0, Math.max(1, bm[1]) + 0.5], "fence", bg]);
    }
  }
  for (i = 0; tr.dirtGeo && i < tr.dirtGeo.length; i++) {   // dirt jumps, sorted by their far end (karts on them draw over)
    var DG = tr.dirtGeo[i], dl = this.cam3([DG.x + DG.tx * DG.down, DG.y + DG.ty * DG.down, 0]);
    var db = this.cam3([DG.x - DG.tx * DG.up, DG.y - DG.ty * DG.up, 0]), dz = Math.max(dl[1], db[1]);
    if (dz > 1 && Math.min(dl[1], db[1]) < 600 * DD) { list.push([[0, 0, dz + 0.5], "dirtjump", DG]); }
  }
  for (i = 0; tr.rampGeo && i < tr.rampGeo.length; i++) {   // take-off wedges, sorted by their lip
    var RG = tr.rampGeo[i], rl = this.cam3([RG.x + RG.tx * RG.to, RG.y + RG.ty * RG.to, 0]);
    var rb = this.cam3([RG.x + RG.tx * RG.from, RG.y + RG.ty * RG.from, 0]);
    var rz = Math.max(rl[1], rb[1]);
    if (rz > 1 && Math.min(rl[1], rb[1]) < 600 * DD) { list.push([[0, 0, rz + 0.5], "ramp", RG]); }
  }
  for (i = 0; i < tr.jumps.length; i++) {   // sort each ramp by its far end so karts on it draw over it
    var Jj = tr.jumps[i], ja = this.cam3([Jj.x, Jj.y, 0]), jb = this.cam3([Jj.x + Jj.dx * Jj.len, Jj.y + Jj.dy * Jj.len, 0]);
    var jz = Math.max(ja[1], jb[1]);
    if (jz > 2 && jz < 950 * DD) { list.push([[0, 0, jz + 1], "jump", Jj]); }
  }
  for (i = 0; i < tr.trees.length; i++) { add("tree", i, tr.trees[i][0], tr.trees[i][1]); }
  if (tr.theme.barn || tr.theme.over) {                   // the barn, bridges, gates: face by face (sorted with the karts: drive through)
    var BP = tr.barnP || (tr.barnP = (tr.theme.barn ? barnParts(tr.theme.barn) : []).concat(overParts(tr)));
    for (i = 0; i < BP.length; i++) {
      var bq = BP[i], bz = 0, bmin = 1e9;
      for (var bk = 0; bk < bq.p.length; bk++) { var bc = this.cam3(bq.p[bk]); bz += bc[1]; bmin = Math.min(bmin, bc[1]); }
      bz /= bq.p.length;
      if (bmin > 700 * DD || Math.max(bz, bmin) < 1) { continue; }
      var bpx = this.cx - bq.p[0][0], bpy = this.cy - bq.p[0][1], bph = CAM_H - bq.p[0][2];
      var face = !bq.n || bpx * bq.n[0] + bpy * bq.n[1] + bph * bq.n[2] > 0;
      list.push([[0, 0, Math.max(0.6, bz) + bq.b], "barn", { p: bq.p, c: face ? bq.o : bq.i }]);
    }
  }
  var boxes = race ? race.boxes : tr.boxSpots.map(function (b) { return [b[0], b[1], 0]; });
  for (i = 0; i < boxes.length; i++) {
    if (boxes[i][2] <= 0 && !(race && race.noItems)) { add("box", boxes[i], boxes[i][0], boxes[i][1]); }
    else if (boxes[i][2] > BOX_T - 0.7 && boxes[i][2] <= BOX_T) { add("shards", boxes[i], boxes[i][0], boxes[i][1]); }   // just smashed
  }
  for (i = 0; race && race.coinList && i < race.coinList.length; i++) {
    if (race.coinList[i][2] <= 0) { add("coin", i, race.coinList[i][0], race.coinList[i][1]); }
  }
  if (race && race.ms) { missionSprites(race, add); }        // mission things: gates, crates, coins, the boss
  for (i = 0; race && race.smoke && i < race.smoke.length; i++) {
    add("smoke", race.smoke[i], race.smoke[i].x, race.smoke[i].y);
  }
  for (i = 0; race && race.loose && i < race.loose.length; i++) {
    add("loose", race.loose[i], race.loose[i].x, race.loose[i].y);
  }
  if (race) {
    for (i = 0; i < race.oils.length; i++) {
      var o = race.oils[i], p = Math.min(1, o.age / o.dur);
      add("oil", o, o.sx + (o.x - o.sx) * p, o.sy + (o.y - o.sy) * p);
    }
    for (i = 0; i < race.shots.length; i++) { add("shot", race.shots[i], race.shots[i].x, race.shots[i].y); }
    for (i = 0; i < race.comets.length; i++) { add("comet", race.comets[i], race.comets[i].x, race.comets[i].y); }
    for (i = 0; i < race.blasts.length; i++) {
      var nb = list.length;
      add("blast", race.blasts[i], race.blasts[i].x, race.blasts[i].y);
      if (race.blasts[i].col === "stars" && list.length > nb) { list[nb][3] = list[nb][0][2] - 12; }   // in front of the kart that hit
      else if (race.blasts[i].dome && list.length > nb) { list[nb][3] = list[nb][0][2] - race.blasts[i].dome * 0.95; }   // swallows karts inside it
    }
    for (i = 0; i < race.bombs.length; i++) { add("bomb", race.bombs[i], race.bombs[i].x, race.bombs[i].y); }
    for (i = 0; i < race.splashes.length; i++) { add("splash", race.splashes[i], race.splashes[i].x, race.splashes[i].y); }
    for (i = 0; i < race.coinFly.length; i++) { add("loose", race.coinFly[i], race.coinFly[i].x, race.coinFly[i].y); }
    for (i = 0; i < race.debris.length; i++) { add("debris", race.debris[i], race.debris[i].x, race.debris[i].y); }
    if (race.hazards && race.hazards.length) {
      var HZ = hazList(race);
      for (i = 0; i < HZ.length; i++) { add("haz", HZ[i], HZ[i].x, HZ[i].y); }
    }
    if (race.ghostKart && race.ghostKart.on) { add("kart", race.ghostKart, race.ghostKart.x, race.ghostKart.y); }
    if (race.rivalKart && race.rivalKart.on) { add("kart", race.rivalKart, race.rivalKart.x, race.rivalKart.y); }
    for (i = 0; i < race.karts.length; i++) {
      var k = race.karts[i];
      if (k.endHide) { continue; }
      add("kart", k, k.x, k.y);
      if (k.fall > 0) { continue; }
      if (k.tri === "OIL3") {                          // spare tar trailing behind
        for (n = 0; n < k.triN; n++) {
          var tb = 7.5 + n * 4.5;              // a little train of tar blobs
          var tpt = trailPoint(k, tb);
          // follows the kart's path, and wags side to side (more at the back)
          var wag = Math.sin(t * 7 - n * 1.3) * (0.8 + n * 0.9) + k.steerVis * n * 1.2;
          add("tail", k, tpt[0] - Math.sin(tpt[2]) * wag, tpt[1] + Math.cos(tpt[2]) * wag, n);
        }
      }
      if (ORBITERS[k.tri]) {                           // orbiting orbs / seekers
        for (n = 0; n < k.triN; n++) {
          var a = k.orbitA + n * TAU / 3;
          add("orbit", k, k.x + Math.cos(a) * ORBIT_R, k.y + Math.sin(a) * ORBIT_R);
        }
      }
      if (k.held && DRAG_SPR[k.held]) {                 // held at the back
        var hpt = heldPoint(k);                         // rides a little way behind
        add("drag", k, hpt[0], hpt[1]);
      }
    }
  }
  list.sort(function (a, b) { return (b[3] !== undefined ? b[3] : b[0][2]) - (a[3] !== undefined ? a[3] : a[0][2]); });
  var f = this.vp.focal;
  for (i = 0; i < list.length; i++) {
    var pr = list[i][0], ob = list[i][2], kk = f / pr[2], sx = pr[0], sy = pr[1];
    switch (list[i][1]) {
      case "jump":
        this.drawJump(ob);
        break;
      case "ramp": this.drawRamp(ob); break;
      case "dirtjump": this.drawDirtJump(ob); break;
      case "barn": this.polyW(ob.p, ob.c); break;
      case "rail": {                          // highway guard rail: a W-beam on posts
        var nxr = -(ob[3] - ob[1]), nyr = ob[2] - ob[0], nl = Math.hypot(nxr, nyr) || 1;
        nxr /= nl; nyr /= nl;
        var outx = ob[4] > 0 ? nxr : -nxr, outy = ob[4] > 0 ? nyr : -nyr;   // away from the road
        if ((ob[5] & 3) === 0) {                // a post every other piece, just behind the beam
          var pxp = ob[0] + outx * 0.9, pyp = ob[1] + outy * 0.9, dxp = (ob[2] - ob[0]) / nl * 0.7, dyp = (ob[3] - ob[1]) / nl * 0.7;
          this.polyW([[pxp - dxp, pyp - dyp, 0], [pxp + dxp, pyp + dyp, 0], [pxp + dxp, pyp + dyp, RAIL_H - 0.3], [pxp - dxp, pyp - dyp, RAIL_H - 0.3]],
                     pk(this.theme.railPost || [70, 72, 82]));
        }
        var a0 = ob[0], a1 = ob[1], b0 = ob[2], b1 = ob[3];
        var band = function (z0, z1, col) {
          self.polyW([[a0, a1, z0], [b0, b1, z0], [b0, b1, z1], [a0, a1, z1]], pk(col));
        };
        var RC = this.theme.railCol || [[150, 156, 170], [96, 102, 116], [196, 202, 214], [236, 240, 248]];
        band(RAIL_H * 0.46, RAIL_H * 0.6, RC[0]);   // lower ridge
        band(RAIL_H * 0.6, RAIL_H * 0.76, RC[1]);   // the groove in the middle
        band(RAIL_H * 0.76, RAIL_H * 0.92, RC[2]);  // upper ridge (catches the light)
        band(RAIL_H * 0.92, RAIL_H, RC[3]);         // rolled top edge
        break;
      }
      case "fence": {                         // the boundary, in this track's own style
        var FS = this.fenceSt || (this.fenceSt = fenceStyle(this.theme));
        var fdx = ob[2] - ob[0], fdy = ob[3] - ob[1], fl = Math.hypot(fdx, fdy) || 1, ux = fdx / fl, uy = fdy / fl;
        var fb0 = ob[0], fb1 = ob[1], fc0 = ob[2], fc1 = ob[3], alt = ob[5] & 1;
        var fband = function (z0, z1, col) { self.polyW([[fb0, fb1, z0], [fc0, fc1, z0], [fc0, fc1, z1], [fb0, fb1, z1]], col); };
        var stake = function (u, w, h, col) {      // an upright piece at u (0..1 along this piece)
          var sx2 = fb0 + fdx * u, sy2 = fb1 + fdy * u;
          self.polyW([[sx2 - ux * w, sy2 - uy * w, 0], [sx2 + ux * w, sy2 + uy * w, 0], [sx2 + ux * w, sy2 + uy * w, h], [sx2 - ux * w, sy2 - uy * w, h]], col);
        };
        switch (FS.kind) {
          case "stone":                         // a low dry-stone wall with a cap
            fband(0, 3.4, alt ? FS.a : FS.b); fband(1.6, 1.9, FS.d); fband(3.4, 4.0, FS.c);
            break;
          case "neon":                          // dark barrier with two glowing strips
            if (ob[5] % 4 === 0) { stake(0, 0.5, 4.4, FS.d); }
            fband(0, 0.8, FS.d); fband(1.4, 1.8, FS.b); fband(3.4, 3.9, FS.a);
            break;
          case "metal":                         // crash barrier, hazard stripes, lit posts
            if (ob[5] % 4 === 0) { stake(0, 0.45, 4.2, FS.d); stake(0, 0.5, 4.8, FS.c); }
            fband(1.4, 3.0, alt ? FS.a : FS.b); fband(3.0, 3.3, FS.d);
            break;
          case "bamboo":                        // a row of canes, tied with a band
            stake(0.15, 0.32, 4.6, FS.a); stake(0.5, 0.32, 4.1, FS.b); stake(0.85, 0.32, 4.4, FS.a);
            fband(2.8, 3.2, FS.d);
            break;
          case "slats":                         // snow fence: orange slats on two wires
            stake(0.2, 0.3, 4.0, FS.a); stake(0.6, 0.3, 4.0, FS.a);
            if (ob[5] % 5 === 0) { stake(0, 0.5, 4.6, FS.d); }
            fband(1.0, 1.15, FS.d); fband(3.2, 3.35, FS.d);
            break;
          case "blocks":                        // a low wall of coloured blocks: red, blue, yellow (the classic circuits' border)
            var bcol = [FS.a, FS.b, FS.c][ob[5] % 3];
            fband(0, 2.2, bcol); fband(2.2, 2.6, FS.d);
            break;
          case "hay":                           // hay bales
            fband(0, 2.6, alt ? FS.a : FS.b); fband(2.6, 3.0, FS.c);
            break;
          case "rope":                          // posts with a sagging rope
            if (ob[5] % 3 === 0) { stake(0, 0.5, 4.2, FS.d); }
            fband(2.6, 2.9, FS.a);
            break;
          case "hedge":                         // a trimmed hedge
            fband(0, 3.8, alt ? FS.a : FS.b); fband(3.8, 4.3, FS.c);
            break;
          default:                              // wooden post-and-rail
            if (ob[5] % 3 === 0) { stake(0, 0.8, 5.2, FS.d); }
            fband(1.4, 2.4, FS.b); fband(3.4, 4.6, FS.a);
        }
        break;
      }
      case "tree":
        var sc = this.track.trees[ob][3] ? SCENERY[this.track.trees[ob][3]] : this.scenery;
        if (sc.sink && this.zoccOn) { BLIT_Z = pr[2] - 4; }   // a boat: hidden behind nearer boardwalk
        blit(sc.spr, sx, sy, sc.size * kk / sc.spr.w, false,
             sc.float ? (sc.float + Math.sin(t * 1.5 + ob * 1.7) * 1.5) * kk :
             sc.sink ? -sc.sink * kk : 0);         // boats sit down on the water, not up at the dock
        BLIT_Z = 0;
        break;
      case "haz": this.drawHaz(ob, sx, sy, kk, t); break;
      case "mobj": missionDraw(this, ob, sx, sy, kk, t); BLIT_FADE = 0; BLIT_HALF = false; BLIT_Z = 0; break;
      case "shards": {                         // a smashed item box: glassy bits flying out and falling
        var sa2 = BOX_T - ob[2], seed = (ob[0] * 7 + ob[1] * 13) | 0;
        var SH_C = [[255, 230, 80], [255, 160, 40], [255, 255, 255], [140, 210, 255], [255, 120, 200]];
        for (n = 0; n < 14; n++) {
          var an2 = n * 2.4 + seed * 0.37, sp2 = 14 + ((n * 37 + seed) % 11) * 2.2, vz2 = 26 + ((n * 53 + seed) % 7) * 6;
          var hz2 = 3 + vz2 * sa2 - 70 * sa2 * sa2;
          if (hz2 < 0) { hz2 = 0; }
          var ssz = Math.max(1, Math.round((1.8 - sa2 * 1.6) * kk * (n % 3 ? 1 : 1.5)));
          if (sa2 > 0.65) { break; }
          fillRectC(Math.round(sx + Math.cos(an2) * sp2 * sa2 * kk), Math.round(sy - hz2 * kk + Math.sin(an2) * sp2 * sa2 * kk * 0.35),
                    ssz, ssz, pk(SH_C[n % 5]));
        }
        if (sa2 < 0.12) {                      // the flash as it breaks
          var fr2 = Math.round((5 + sa2 * 40) * kk);
          tintRectC(sx - fr2, sy - 3 * kk - fr2 * 0.6, fr2 * 2, fr2 * 1.2, [255, 255, 230], 0.6 * (1 - sa2 / 0.12));
        }
        break;
      }
      case "box":
        groundShadow(sx, sy, 5.5 * kk);
        blit(BOX_FRAMES[Math.floor(t * 8) % BOX_FRAMES.length], sx, sy,
             6 * kk / 8, false, (2.5 + Math.sin(t * 4 + ob[0])) * kk);
        break;
      case "oil":
        var pp = Math.min(1, ob.age / ob.dur);
        var arc = Math.sin(Math.PI * pp) * ob.hgt * kk * (pp < 1 ? 1 : 0);
        if (ob.fake) {       // looks like a box... but the "?" is upside down
          groundShadow(sx, sy, 5.5 * kk);
          blit(FAKE_FRAMES[0], sx, sy,                           // (a dropped fake: plain red, no colour cycling)
               6 * kk / 8, false, arc + (2.5 + Math.sin(t * 4)) * kk);
          break;
        }
        if (arc > 0.5) { groundShadow(sx, sy, 10 * kk * Math.max(0.5, 1 - arc / (ob.hgt * kk) * 0.5)); }
        blit(OIL_SPR, sx, sy, 13 * kk / 16, false, arc);
        break;
      case "shot":
        groundShadow(sx, sy, 4 * kk);
        blit(ob.spr, sx, sy, 5 * kk / 7, false, 1.5 * kk);
        break;
      case "orbit":
        groundShadow(sx, sy, 3.6 * kk);
        blit(ob.tri === "SEEK3" ? SEEKER_SPR : RED_SPR, sx, sy, 4 * kk / 7, false, (2 + ob.z + (ob.rampLift || 0)) * kk);
        break;
      case "coin":           // spinning gold coin (square-ish, chunky pixels)
      case "loose":          // ...or one that spilled out of a kart
        if (typeof ob !== "number" && ob.land) {        // dropped into the kart: a quick twinkle
          var su2 = ob.st / 0.35, cyS = sy - (ob.z + 2) * kk;
          for (n = 0; n < 4; n++) {
            var aS = n * Math.PI / 2 + 0.6 + su2 * 1.5, rS = (2 + su2 * 6) * kk, zs = Math.max(1, Math.round(kk * (1.2 - su2 * 0.8)));
            var xS = sx + Math.cos(aS) * rS, yS = cyS + Math.sin(aS) * rS * 0.6, cS = pk(n & 1 ? [255, 255, 255] : [255, 230, 80]);
            fillRectC(xS - zs, yS, zs * 3, zs, cS); fillRectC(xS, yS - zs, zs, zs * 3, cS);
          }
          if (su2 < 0.4) { fillRectC(sx - kk, cyS - kk, Math.max(1, 2 * kk), Math.max(1, 2 * kk), pk([255, 255, 220])); }
          break;
        }
        var cph = typeof ob === "number" ? ob : 0, cz = typeof ob === "number" ? 0 : ob.z;
        if (typeof ob !== "number" && ob.life < 2.5 && Math.floor(t * 10) % 2) { break; }   // blinks out
        // same look as before (gold with a pale stripe), just square
        var cw = Math.abs(Math.cos(t * 5 + cph)), cs = Math.max(2, 4.4 * kk);
        groundShadow(sx, sy, cs * (0.5 + 0.4 * cw) / (1 + cz * 0.05));
        var cy0 = sy - (2.2 + Math.sin(t * 3 + cph) * 0.4 + cz) * kk;
        fillRectC((sx - cs * cw / 2) | 0, (cy0 - cs) | 0, Math.max(1, (cs * cw) | 0), Math.max(1, cs | 0), pk([255, 205, 40]));
        if (cw > 0.4) { fillRectC((sx - cs * cw / 4) | 0, (cy0 - cs * 0.85) | 0, Math.max(1, (cs * cw / 2) | 0), Math.max(1, (cs * 0.7) | 0), pk([255, 245, 160])); }
        break;
      case "smoke":          // drift smoke: a cloud puff that swells, greys and thins
        var su = ob.age / ob.life;
        // centred on the lower half of the tyre (about 0.4 up from the road)
        cloudPix(sx, sy - (ob.z + SMOKE.height) * kk,
                 Math.min(SMOKE.maxpx, SMOKE.scale * (ob.r + su * SMOKE.grow) * kk),
                 1 - su * su, su, ob.seed, ob.col);
        break;
      case "tail":
        groundShadow(sx + 0.6 * kk, sy + 0.4 * kk, 5 * kk);
        // a drift hop: each blob is pulled up a beat after the one in front (a little wave down the train)
        var tha = (ob.hopAge === undefined ? 9 : ob.hopAge) - 0.07 - (list[i][3] || 0) * 0.06, thl = 0;
        if (tha > 0 && tha < HOP_T) { thl = Math.sin(Math.PI * tha / HOP_T) * 3.6; }
        else if (tha >= HOP_T && tha < HOP_T + 0.14) { thl = Math.sin(Math.PI * (tha - HOP_T) / 0.14) * 1; }
        blit(OIL_SPR, sx, sy, 4.9 * kk / 16, false, (0.3 + (ob.z || 0) + (ob.rampLift || 0) + thl) * kk);   // up with the kart
        break;
      case "drag":
        var hs = DRAG_SPR[ob.held];
        groundShadow(sx, sy, (ob.held === "OIL" || ob.held === "OIL3" ? 5.2 : 3) * ob.cls.size * kk);
        // a drift hop: it's dragged up a beat after the kart, and bobs once when it lands
        var ha = (ob.hopAge === undefined ? 9 : ob.hopAge) - 0.07, hl = 0;
        if (ha > 0 && ha < HOP_T) { hl = Math.sin(Math.PI * ha / HOP_T) * 4.2; }
        else if (ha >= HOP_T && ha < HOP_T + 0.14) { hl = Math.sin(Math.PI * (ha - HOP_T) / 0.14) * 1.1; }
        blit(hs, sx, sy, (ob.held === "OIL" || ob.held === "OIL3" ? 5 : ob.held === "FAKE" ? 2.5 : 3) * ob.cls.size * kk / hs.w,
             false, (1 + ob.z + (ob.rampLift || 0) + hl) * kk);   // rides up ramps / jumps with the kart
        break;
      case "debris":         // a held item knocked flying off a kart
        groundShadow(sx, sy, 3 * kk / (1 + ob.z * 0.05));
        if (ob.age > 0.55 && Math.floor(t * 20) % 2) { break; }
        blit(ob.spr, sx, sy, (ob.it === "OIL" || ob.it === "OIL3" ? 5 : ob.it === "FAKE" ? 3 : ob.it === "ORB" ? 5 : 3.4) * kk / ob.spr.w,
             false, (1 + ob.z) * kk);
        break;
      case "bomb":
        groundShadow(sx, sy, 5 * kk);
        var blink = ob.age > 2 ? Math.floor(t * 16) % 2 : Math.floor(t * 4) % 2;
        blit(blink ? BOMB_RED : BOMB_SPR, sx, sy, 6 * kk / 9, false, ob.z * kk);
        break;
      case "splash":
        var sp = ob.age, scol = ob.style === "lava" ?
          [[255, 220, 90], [255, 140, 30], [230, 60, 20]] :
          ob.style === "swamp" ? [[200, 220, 160], [120, 160, 80], [70, 110, 50]] :
          ob.style === "toxic" ? [[230, 255, 160], [150, 230, 60], [70, 150, 30]] :
          ob.style === "mud" ? [[190, 150, 100], [140, 100, 60], [100, 70, 40]] :
          ob.style === "night" ? [[200, 220, 255], [110, 140, 200], [60, 80, 140]] :
          ob.style === "tar" ? [[16, 14, 22], [44, 38, 54], [80, 70, 96]] :
          ob.style === "dust" ? [[240, 230, 210], [200, 186, 160], [150, 140, 124]] :
          ob.style === "snow" ? [[255, 255, 255], [236, 244, 255], [200, 220, 245]] :
          ob.style === "glitter" ? [[255, 120, 200], [120, 220, 255], [255, 240, 120]] :
          [[255, 255, 255], [180, 220, 255], [80, 150, 230]];
        for (n = 0; n < ob.drops.length; n++) {
          var dr = ob.drops[n], h = dr[2] * sp - 150 * sp * sp;   // up then down
          if (h < 0) { continue; }
          var dp2 = this.project(ob.x + dr[0] * sp, ob.y + dr[1] * sp);
          if (!dp2) { continue; }
          var dk = f / dp2[2];
          var dsz = ob.style === "tar" ? 2.4 : ob.style === "snow" ? 2.6 : 1.5;           // tar: bigger gloopy blobs
          fillRectC(dp2[0], dp2[1] - (h + (ob.base || 0)) * dk, Math.max(1, dsz * dk), Math.max(1, dsz * dk),
                    pk(scol[n % 3]));
        }
        break;
      case "comet":
        groundShadow(sx, sy, 6 * kk);
        for (n = 1; n < 4; n++) {                        // sparkly trail
          fillRectC(sx - Math.cos(t * 9 + n) * 2 * kk,
                    sy - (ob.z + n * 1.5) * kk, Math.max(1, kk), Math.max(1, kk),
                    pk([150, 200, 255]));
        }
        blit(COMET_SPR, sx, sy, 7 * kk / 9, false, ob.z * kk);
        break;
      case "blast":
        if (ob.col === "stars") {           // bumped a wall: little stars pop out of the hit
          var su = ob.age / 0.45;
          if (su >= 1) { break; }
          var spx = this.c, spy = this.s;          // the wall's direction across the screen
          var side3 = (ob.nx * -spy + ob.ny * spx) >= 0 ? 1 : -1;
          for (n = 0; n < 5; n++) {
            var sa = -Math.PI / 2 + (n - 2) * 0.55 + Math.sin(ob.seed + n) * 0.15;
            var dist3 = (3 + 9 * Math.sqrt(su)) * kk;
            var stx = sx + Math.cos(sa) * dist3 + side3 * su * 2 * kk, sty = sy - 4 * kk + Math.sin(sa) * dist3 + su * su * 6 * kk;
            var ss = Math.max(1, Math.round(kk * (1.0 - 0.5 * su)));
            var scol = pk(n & 1 ? [255, 255, 255] : [255, 228, 60]);
            fillRectC(stx - ss, sty, ss * 3, ss, scol); fillRectC(stx, sty - ss, ss, ss * 3, scol);   // a little twinkle star
            if (su < 0.5) { fillRectC(stx, sty, ss, ss, pk([255, 255, 255])); }
          }
          break;
        }
        if (ob.col === "spark") {           // orb hit: a focused "POW" starburst
          if (ob.age / 0.32 >= 1) { break; }
          drawPow(sx, sy - 5 * kk, kk, ob.age / 0.32, ob.rot || 0, ob.kind === "seek");
          break;
        }
        if (false) {
          var sa = ob.age, life = 0.32, u = sa / life;
          var seek = ob.kind === "seek";
          var cHot = [255, 255, 255], cMid = seek ? [190, 150, 255] : [255, 230, 80],
              cOut = seek ? [120, 220, 255] : [255, 120, 40];
          // pops out fast, then shrinks away
          var grow = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75 * 0.85;
          var cy2 = sy - 5 * kk, R = (7 + 3 * Math.sin(ob.rot || 0)) * kk * grow;
          // 8 sharp spikes, alternating long / short, slightly turned per hit
          for (n = 0; n < 8; n++) {
            var ang = (ob.rot || 0) + n * TAU / 8, len = R * (n % 2 ? 0.6 : 1.15);
            var steps = Math.max(2, Math.round(len));
            for (var q = 0; q < steps; q++) {
              var fr = q / steps, wd = Math.max(1, (1 - fr) * 2.2 * kk * grow);
              fillRectC(sx + Math.cos(ang) * len * fr - wd / 2, cy2 + Math.sin(ang) * len * fr * 0.8 - wd / 2,
                        wd, wd, pk(fr < 0.35 ? cHot : fr < 0.7 ? cMid : cOut));
            }
          }
          // hot core
          var cr = Math.max(2, 3.2 * kk * grow);
          fillRectC(sx - cr / 2, cy2 - cr / 2, cr, cr, pk(cHot));
          // a few quick streaks shooting further out
          if (u < 0.6) {
            for (n = 0; n < 4; n++) {
              var a2 = (ob.rot || 0) + 0.4 + n * TAU / 4, d0 = R * (1.2 + u * 1.5);
              fillRectC(sx + Math.cos(a2) * d0, cy2 + Math.sin(a2) * d0 * 0.8, Math.max(1, kk), Math.max(1, kk), pk(cMid));
            }
          }
          break;
        }
        if (ob.z < 0 && this.zoccOn) {        // down below the edge (a splash in the lava): hidden if the floor's in front of it
          var bzx = Math.round(sx), bzy = Math.round(sy - ob.z * kk);
          if (bzx >= 0 && bzx < FBW && bzy >= 0 && bzy < H && ZOCC[bzy * FBW + bzx] < pr[2] - 4) { break; }
        }
        if (ob.dome) {                       // the blast's half-sphere, sitting flush on the road
          drawSphereBlast(sx, sy - (ob.z || 0) * kk, ob.dome * kk * 0.9, ob.age, ob.col, t, ob.z > 4);
          break;
        }
        var rad = (6 + ob.age * 40) * kk, cnt = 16;
        for (n = 0; n < cnt; n++) {
          var ba = n / cnt * TAU;
          fillRectC(sx + Math.cos(ba) * rad, sy - 4 * kk + Math.sin(ba) * rad * 0.5,
                    Math.max(1, 2 * kk), Math.max(1, 2 * kk),
                    pk(ob.col === "pop" ? (n & 1 ? [255, 255, 255] : [255, 120, 160]) :
                       ob.col === "orange" ? (n & 1 ? [255, 150, 40] : [255, 240, 120]) :
                       (n & 1 ? [120, 180, 255] : [255, 255, 255])));
        }
        break;
      default: if (ob.ghost) { BLIT_HALF = true; } this.kart(ob, sx, sy, kk, t); BLIT_HALF = false;   // (a ghost: see-through)
    }
  }
  var zrc = this.race, zvp = this.vp;
  if (zrc && zrc.zapT !== undefined && zrc.t - zrc.zapT < 0.7) {   // lightning: the view drops dark, then fades back
    var zu = (zrc.t - zrc.zapT) / 0.7;
    darkenRectC(zvp.x0, zvp.y0, zvp.w, zvp.h, 0.35 + 0.65 * zu * zu);
  }
  if (this.zapQ) { for (var zq2 = 0; zq2 < this.zapQ.length; zq2++) { this.zapQ[zq2](); } this.zapQ = null; }
};
// The blast: a solid, boiling half-sphere of fire sitting on the road. Lit from
// the upper left, its surface churns, it burns from white-hot to deep red and
// then rolls into smoke, and at the end it breaks up (dithered) - no see-through.
var DOME_PAL = (function () {
  var f = [[255, 255, 236], [255, 240, 140], [255, 200, 60], [255, 140, 30], [232, 76, 24], [170, 34, 22], [96, 22, 22], [52, 18, 20]];
  var b = [[255, 255, 255], [214, 240, 255], [150, 214, 255], [80, 170, 255], [50, 110, 240], [40, 60, 190], [30, 30, 120], [18, 16, 60]];
  var p = [[255, 255, 255], [255, 220, 250], [255, 160, 230], [255, 100, 200], [220, 60, 170], [160, 30, 130], [90, 20, 80], [44, 12, 40]];
  var smoke = [[150, 146, 150], [120, 116, 122], [96, 92, 100], [74, 70, 80], [56, 52, 62], [42, 38, 48], [30, 28, 36], [20, 18, 26]];
  var P = function (a) { return a.map(function (c) { return pk(c); }); };
  return { fire: P(f), blue: P(b), pink: P(p), smoke: P(smoke) };
})();
// The blast as one still picture: a chunky pixel-art fireball sitting on the
// road (made once per colour). It pops up to full size, holds, then breaks up
// (dithered away) at the end - no animation inside it.
var BOOM_SPR = {};
function boomSprite(col) {
  if (BOOM_SPR[col]) { return BOOM_SPR[col]; }
  var W = 44, H = 34, rows = [], x, y;
  var P = col === "blue" ? { K: [20, 30, 110], R: [40, 90, 230], O: [80, 160, 255], Y: [170, 225, 255], W: [255, 255, 255], S: [150, 160, 200], T: [110, 120, 160] }
        : col === "pink" ? { K: [110, 20, 80], R: [220, 60, 170], O: [255, 110, 210], Y: [255, 190, 240], W: [255, 255, 255], S: [180, 150, 170], T: [140, 110, 130] }
        : { K: [110, 24, 20], R: [226, 60, 28], O: [255, 140, 30], Y: [255, 222, 70], W: [255, 255, 230], S: [170, 160, 160], T: [126, 118, 120] };
  for (y = 0; y < H; y++) {
    var row = "";
    for (x = 0; x < W; x++) {
      var dx = (x + 0.5 - W / 2) / (W / 2), dy = (H - 0.5 - y) / (H - 2);
      var ang = Math.atan2(dy, dx), r = Math.sqrt(dx * dx + dy * dy);
      var edge = 0.84 + 0.1 * Math.sin(ang * 9) + 0.05 * Math.sin(ang * 17 + 1.3);   // billowy rim
      var ch = ".";
      if (r < edge) {
        var v = Math.sqrt((dx * 1.1 + 0.12) * (dx * 1.1 + 0.12) + (dy - 0.38) * (dy - 0.38) * 1.69) / edge;   // hot core, a little up and left
        ch = r > edge - 0.07 ? "K" : v < 0.16 ? "W" : v < 0.38 ? "Y" : v < 0.62 ? "O" : "R";
      } else if (r < edge + 0.16 && ((x * 7 + y * 13) % 23) === 0 && dy > 0.1) { ch = "Y"; }          // flying sparks
      row += ch;
    }
    rows.push(row);
  }
  return (BOOM_SPR[col] = sprite(rows, P));
}
var BLIT_FADE = 0;
// The blast as a spinning, faceted ball (like the DS racers): a low-poly
// sphere sitting on the road, its diamond pattern of hot white bands sliding
// round as it turns, shaded darker toward the top and bottom. Pops out,
// spins, then breaks up (dithered) at the end.
var SPHERE_PAL = (function () {
  var P = function (a) { return a.map(function (c) { return pk(c); }); };
  return {
    blue: P([[236, 238, 246], [196, 202, 222], [96, 214, 240], [40, 150, 240], [30, 90, 226], [22, 46, 170], [16, 24, 110]]),
    fire: P([[255, 252, 226], [255, 236, 140], [255, 200, 60], [255, 150, 30], [236, 90, 24], [176, 40, 20], [100, 20, 16]]),
    pink: P([[255, 244, 252], [255, 210, 240], [255, 150, 220], [240, 90, 190], [200, 50, 160], [140, 26, 116], [80, 14, 70]])
  };
})();
function drawSphereBlast(sx, sy, R, age, col, t, air) {
  if (age >= DOME_T) { return; }
  var grow = Math.min(1, age / 0.1), gone = age > DOME_T - 0.35 ? (age - (DOME_T - 0.35)) / 0.35 : 0;
  R *= 0.45 + 0.55 * grow * (2 - grow);
  if (R < 1) { return; }
  var pal = SPHERE_PAL[col === "blue" ? "blue" : col === "pink" ? "pink" : "fire"];
  // in the air: the whole ball; on the ground: centred on the road, the bottom half under it
  var cx = Math.round(sx), cy = Math.round(air ? sy - R : sy), r2 = R * R, spin = t * 2.6, Ry = R * 0.42;
  var SEG = 24, RING = 12, BANDS = 4, segA = TAU / SEG, ringA = Math.PI / RING;
  var y0 = Math.max(-Math.ceil(R), CLIP.y0 - cy - OY), y1 = Math.min(Math.ceil(R), CLIP.y1 - cy - OY - 1);
  for (var dy = y0; dy <= y1; dy++) {
    var py = cy + dy + OY, hw = Math.sqrt(Math.max(0, r2 - dy * dy)), low = !air && dy > 0;
    if (low) {                                        // below the centre: only the bit in front of where it meets the road
      if (dy > Ry) { continue; }
      hw = R * Math.sqrt(Math.max(0, 1 - (dy / Ry) * (dy / Ry)));
    }
    var xa = Math.max(-Math.floor(hw), CLIP.x0 - cx - OX), xb = Math.min(Math.floor(hw), CLIP.x1 - cx - OX - 1);
    for (var dx = xa; dx <= xb; dx++) {
      var px = cx + dx + OX, bay = BAYER4[(py & 3) * 4 + (px & 3)] / 16;
      if (gone > 0 && bay < gone) { continue; }                       // breaking up at the end
      var nx = dx / R, ny = low ? 0 : -dy / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));   // (the sunk part shows its middle band)
      // low-poly: snap to the facet this point is on
      var lon = Math.round((Math.atan2(nx, nz) + spin) / segA) * segA, lat = Math.round(Math.asin(Math.max(-1, Math.min(1, ny))) / ringA) * ringA;
      var band = Math.abs(((lon * BANDS / TAU) % 1 + 1) % 1 - 0.5) * 2;     // 0 in the middle of a band, 1 at its edge
      var dia = band + Math.pow(Math.abs(lat) / (Math.PI / 2), 1.5);    // white spindles round the middle
      var v = dia + (1 - nz) * 0.5 + (bay - 0.5) * 0.18;                 // darker round the rim
      var idx = Math.max(0, Math.min(6, Math.floor(v * 4.2)));
      fb[py * FBW + px] = pal[idx];
    }
  }
}
function drawBoom(sx, sy, R, age, col) {
  var grow = Math.min(1, age / 0.08), gone = age > DOME_T - 0.35 ? (age - (DOME_T - 0.35)) / 0.35 : 0;
  if (age >= DOME_T) { return; }
  var spr = boomSprite(col === "blue" ? "blue" : col === "pink" ? "pink" : "fire");
  var w = 2 * R * (0.6 + 0.4 * grow) * 1.05;
  BLIT_FADE = gone;
  blit(spr, Math.round(sx), Math.round(sy + R * 0.32), w / spr.w, false, 0);
  BLIT_FADE = 0;
}
function drawDome(sx, sy, R, age, col, t) {
  var grow = Math.min(1, age / 0.12);
  R *= 0.55 + 0.45 * grow * (2 - grow) + Math.min(0.12, age * 0.1);   // bursts out, then keeps swelling a little
  if (R < 1 || age >= DOME_T) { return; }
  var pal = col === "blue" ? DOME_PAL.blue : col === "orange" ? DOME_PAL.fire : col === "pink" ? DOME_PAL.pink : DOME_PAL.fire;
  var heat = Math.max(0, 1 - age / DOME_T);                          // how hot it still is (cools to smoke)
  var gone = age > DOME_T - 0.5 ? (age - (DOME_T - 0.5)) / 0.5 : 0;  // fading away at the end
  var keep = 1 - gone * gone * (3 - 2 * gone);
  var Ry = R * 0.42, Rh = R * 0.9, cx = Math.round(sx), cy0 = Math.round(sy);
  var LX = -0.55, LY = 0.65, LZ = 0.52, tt = t * 3.2, edge = pal[7];
  var y0 = -Math.ceil(Rh), y1 = Math.ceil(Ry), xr = Math.ceil(R);
  for (var dy = y0; dy <= y1; dy++) {
    var py = cy0 + dy + OY;
    if (py < CLIP.y0 || py >= CLIP.y1) { continue; }
    var up = dy <= 0, vv = up ? -dy / Rh : dy / Ry;
    if (vv > 1) { continue; }
    var hw = R * Math.sqrt(1 - vv * vv);
    for (var dx = -xr; dx <= xr; dx++) {
      if (Math.abs(dx) > hw) { continue; }
      var px = cx + dx + OX;
      if (px < CLIP.x0 || px >= CLIP.x1) { continue; }
      var nx = dx / R, ny = up ? vv : 0, nz2 = 1 - nx * nx - ny * ny;
      var nz = nz2 > 0 ? Math.sqrt(nz2) : 0;
      if (!up) { nz *= 1 - vv * 0.5; }
      var bay = BAYER4[(py & 3) * 4 + (px & 3)] / 16;
      if (Math.abs(dx) > hw - 1 || (up && vv > 1 - 1 / Math.max(2, Rh)) || (!up && vv > 1 - 1 / Math.max(2, Ry))) {
        if (keep > 0.6) { fb[py * FBW + px] = edge; } continue;          // dark outline
      }
      var light = Math.max(0, nx * LX + ny * LY + nz * LZ);
      // boiling surface: a couple of moving swirls
      var bo = Math.sin(nx * 7 + tt + Math.sin(ny * 5 - tt * 1.3) * 1.6) * 0.5 + Math.sin(ny * 9 - tt * 1.7 + nx * 3) * 0.5;
      var v = 0.15 + light * 0.75 + bo * 0.18 + (bay - 0.5) * 0.22;
      var core = 1 - Math.min(1, (nx * nx + (ny - 0.15) * (ny - 0.15)) * 1.6);   // hottest in the middle
      v = v * (0.55 + 0.45 * heat) + core * heat * 0.25;
      var idx = Math.max(0, Math.min(7, Math.round((1 - v) * 7.4)));
      idx = Math.min(7, idx + (heat < 0.4 ? 1 : 0));                 // cools a shade (never to black)
      var cc2 = pal[Math.min(keep < 1 ? 4 : 6, idx)];
      if (keep < 1) {                                                 // fading out: see the road come back through it
        var o = fb[py * FBW + px];
        cc2 = (0xFF000000 | ((((o >> 16) & 255) * (1 - keep) + ((cc2 >> 16) & 255) * keep) << 16) |
               ((((o >> 8) & 255) * (1 - keep) + ((cc2 >> 8) & 255) * keep) << 8) |
               (((o & 255) * (1 - keep) + (cc2 & 255) * keep) | 0)) >>> 0;
      }
      fb[py * FBW + px] = cc2;
    }
  }
}
// a taxi / penguin / spiked ball, from whichever side we're looking
// a trap in the road: a grate, sparks as a warning, then a column blasting up
var JET_LOOK = {
  fire: [[255, 250, 210], [255, 220, 80], [255, 140, 30], [220, 60, 20]],
  steam: [[255, 255, 255], [230, 236, 244], [196, 204, 220], [150, 160, 180]],
  laser: [[240, 255, 255], [120, 240, 255], [40, 180, 255], [20, 90, 200]],
  code: [[230, 255, 230], [120, 255, 140], [40, 210, 80], [20, 120, 40]],
  star: [[255, 255, 255], [255, 200, 250], [200, 140, 255], [110, 90, 230]],
  water: [[255, 255, 255], [200, 236, 255], [110, 190, 250], [50, 120, 220]]
};
Renderer.prototype.drawJet = function (h, sx, sy, kk, t) {
  var P = JET_LOOK[h.look] || JET_LOOK.fire, w = Math.max(2, Math.round(7 * kk)), hw = w >> 1;
  sx = Math.round(sx); sy = Math.round(sy);
  fillRectC(sx - hw - 1, sy - Math.max(1, kk | 0), w + 2, Math.max(2, Math.round(kk * 1.5)), pk([40, 40, 48]));   // the grate
  fillRectC(sx - hw, sy - Math.max(1, kk | 0), w, 1, pk([90, 90, 100]));
  if (h.warn) {                                          // sparks spitting out: it's about to go
    if (Math.floor(t * 14) % 2) {
      for (var n = 0; n < 4; n++) {
        var ex = sx + Math.sin(t * 30 + n * 2) * hw, ey = sy - (2 + ((t * 40 + n * 7) % 6)) * kk;
        fillRectC(Math.round(ex), Math.round(ey), Math.max(1, kk | 0), Math.max(1, kk | 0), pk(P[1]));
      }
    }
    return;
  }
  if (!h.on) { return; }
  var u = (h.q - 0.25) / 0.3, rise = Math.min(1, u * 6), H2 = Math.round(32 * kk * rise);
  for (var yy = 0; yy < H2; yy += Math.max(1, Math.round(kk))) {          // the column: hot core, flickering edges
    var f = yy / Math.max(1, H2), wob = Math.sin(t * 40 + yy * 0.7) * kk * 0.8;
    var ww = Math.round(w * (1 - f * 0.45) + wob), band = f < 0.15 ? 2 : f < 0.7 ? 1 : 2;
    fillRectC(sx - (ww >> 1), sy - yy, ww, Math.max(1, Math.round(kk)), pk(P[Math.min(3, band + (Math.floor(t * 20 + yy) % 3 === 0 ? 1 : 0))]));
    fillRectC(sx - (ww >> 2), sy - yy, Math.max(1, ww >> 1), Math.max(1, Math.round(kk)), pk(P[f < 0.85 ? 0 : 1]));
  }
};
Renderer.prototype.drawHaz = function (h, sx, sy, kk, t) {
  if (h.kind === "jet") { this.drawJet(h, sx, sy, kk, t); return; }
  if (h.kind === "blastzone") { return; }
  if (h.kind === "mound") {                             // a mole under the road: a ridge of earth heaving along (or its hole, once it's popped back down)
    var mr = Math.max(1, Math.round((h.hole ? 4 : 3.5 + Math.sin(t * 18) * 0.6) * kk)), mh = Math.max(1, Math.round((h.hole ? 0.8 : 2.4) * kk));
    darkenRectC(Math.round(sx - mr), Math.round(sy - mh * 0.3), mr * 2, Math.max(1, mh), h.hole ? 0.7 : 0.35);
    if (!h.hole) {
      fillRectC(Math.round(sx - mr * 0.8), Math.round(sy - mh), Math.round(mr * 1.6), mh, pk([120, 86, 54]));
      fillRectC(Math.round(sx - mr * 0.5), Math.round(sy - mh - Math.max(1, kk * 0.6)), Math.round(mr), Math.max(1, Math.round(kk * 0.8)), pk([150, 112, 72]));
      if (Math.floor(t * 12) % 2) { fillRectC(Math.round(sx + mr * 0.6), Math.round(sy - mh * 1.6), Math.max(1, Math.round(kk * 0.7)), Math.max(1, Math.round(kk * 0.7)), pk([140, 100, 64])); }
    }
    return;
  }
  if (h.kind === "puff") {                              // a streak of hot air blowing across the road
    var pl = Math.max(2, Math.round(7 * kk * (1 - h.u * 0.4))), pw = Math.max(1, Math.round(kk * 0.8));
    var pc = pk(h.warn ? [200, 204, 214] : h.u < 0.3 ? [255, 255, 255] : [226, 232, 242]);
    fillRectC(Math.round(sx - pl / 2), Math.round(sy - h.z * kk), pl, pw, pc);
    if (!h.warn && kk > 1.5) { fillRectC(Math.round(sx - pl / 4), Math.round(sy - h.z * kk - pw * 2), Math.round(pl / 2), pw, pc); }
    return;
  }
  var M = HAZ_LOOK[h.kind], frames = kartFrames(M.col, M.model), NF = frames.n || 32, MD = MODELS[M.model];
  var below = (MD.bh || KSPR_H) - (MD.gy || KGY);
  var spr = frames[kartFrameIndex(wrap(h.head - Math.atan2(h.y - this.cy, h.x - this.cx)), NF)];
  var scale = 7 * kk / 16 * M.size * (h.grow === undefined ? 1 : Math.max(0.05, h.grow));
  sx = Math.round(sx); sy = Math.round(sy);
  if (h.kind === "spike") {
    var near = 1 - Math.min(1, h.z / SPIKE_UP) * 0.55;          // its shadow sharpens as it drops
    groundShadow(sx, sy, M.shadow * kk * near);
  } else { groundShadow(sx, sy, M.shadow * kk); }
  blit(spr, sx, sy, scale, false, -below * scale + h.z * kk, scale);
};
// sparkles bursting off a kart that just stuck a trick
function trickSparkle(kt, sx, sy, k) {
  var u = 1 - kt.trickShine / 0.6, sc = 7 * k / 16, cy = sy - (kt.z + 4) * k;
  if (u < 0 || u >= 1) { return; }
  for (var n = 0; n < 9; n++) {
    var a = n * 0.698 + u * 2.2, r = (3 + u * 7 + (n % 3)) * k;
    var x = Math.round(sx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.55 - u * 3 * k);
    var z = Math.max(1, Math.round(sc * (1.1 - u * 0.8) * (n % 2 ? 0.8 : 1.1)));
    var c = pk(n % 3 === 0 ? [255, 255, 255] : n % 3 === 1 ? [255, 230, 90] : [140, 220, 255]);
    fillRectC(x - z, y, z * 3, z, c); fillRectC(x, y - z, z, z * 3, c);
  }
}
Renderer.prototype.kart = function (kt, sx, sy, k, t) {
  if (kt.jet > 0) {                               // flying the A-10
    var js = 7 * k / 16 * 0.72, jy = Math.round(sy - (kt.z || 5) * k - 2 * js);   // (the sprite is 51 wide)
    darkenRectC((sx | 0) - Math.round(12 * js), (sy | 0) - 1, Math.round(24 * js), 2, 0.5);
    var bi = Math.max(-3, Math.min(3, Math.round((kt.jetBank || 0) * 1.6)));   // banked into the turn
    if (kt.jetAge < 0.12) { return; }                // still inside the smoke
    var relJ = wrap(kt.heading - Math.atan2(kt.y - this.cy, kt.x - this.cx));
    var yq = Math.round(relJ / TAU * 32);
    // one model from every side (so the shading doesn't jump as it turns)
    blit(a10Turned((yq % 32) / 32 * TAU * A10_YAW_SIGN, -bi * 0.15, Math.floor(t * 20) % 2), Math.round(sx), jy + Math.round(4 * js), js, false, 0);
    return;
  }
  if ((kt.safeT > 0 || kt.graceT > 0) && Math.floor(t * 12) % 2) { return; }   // blinking = can't be hit right now

  if (kt.phantom > 0) {                                     // ghost item: you see yourself faintly, others barely
    if (kt === this.self ? Math.floor(t * 40) % 2 : Math.floor(t * 40) % 5) { return; }
  }
  var angTo = Math.atan2(kt.y - this.cy, kt.x - this.cx);
  var rel = wrap(kt.heading + (kt.spin > 0 && !(kt.hitFlipT > 0) ? kt.spin * 14 : 0) + (kt.sinkFall && kt.fall > 0 ? kt.sinkFall.spin || 0 : 0) - angTo);   // (a flip doesn't also spin)
  var vis = rel + kt.steerVis * 0.28 + kt.drift * 0.6;
  if (kt.trickT > 0 && (!kt.trickKind || kt.trickKind === "spin")) { vis += (1 - kt.trickT / (kt.trickDur || TRICK_T)) * TAU; }      // air trick spin
  // pop-up lights: up while boosting, and on dark or rainy tracks
  var lightsUp = kt.framesUp && (kt.boost > 0 || this.theme.stars || this.theme.rain);
  var frames = kt.surge > 0 ?
    kartFrames(SURGE_COLS[Math.floor(t * 12) % SURGE_COLS.length], kt.cls && kt.cls.model) :
    lightsUp ? kt.framesUp :
    // the horse trots: swap leg poses, faster the quicker you go
    kt.framesAlt && Math.abs(kt.v) > 8 && Math.floor((kt.trot = (kt.trot || 0) + Math.abs(kt.v) * 0.0008)) % 2 ?
    kt.framesAlt : kt.frames;
  // driver leans into turns (and drifts): pick the leaning-pose frames
  var leanV = kt.drift ? kt.drift : kt.steerVis;
  var leanI = kt.spin > 0 || kt.fall > 0 ? 0 : leanV > 0.35 ? 2 : leanV < -0.35 ? 1 : 0;
  var NF = frames.n || KART_FRAMES;
  var spr = frames[kartFrameIndex(vis, NF) + NF * leanI] || frames[kartFrameIndex(vis, NF)];
  spr = treadFrame(spr, Math.floor(kt.treadT || 0) % 3);      // the tyres rolling
  var scale = 7 * k / 16 * kt.cls.size;
  if (kt.mini > 0) { scale *= kt.mini < 0.4 ? 0.55 + 0.45 * (1 - kt.mini / 0.4) : 0.55; }   // zapped small (grows back)
  // Keep the size steady: tiny camera wobbles used to flip the sprite
  // between two pixel sizes every frame (that was the "vibrating" kart).
  var mem = kt.scMem || (kt.scMem = {}), key = this.vp.y0, ms = mem[key];
  if (ms && Math.abs(ms - scale) < scale * 0.06) { scale = ms; } else { mem[key] = scale; }
  // same for position: don't flip a pixel back and forth on rounding noise
  var pm = mem["p" + key];
  if (pm && Math.abs(sx - pm[0]) < 0.8 && Math.abs(sy - pm[1]) < 0.8) { sx = pm[0]; sy = pm[1]; }
  else { mem["p" + key] = [Math.round(sx), Math.round(sy)]; sx = Math.round(sx); sy = Math.round(sy); }
  var hw = (6 * scale) | 0, rpm = kt.rpm || 0;
  if (rpm > 0.05) {                       // revving at the start: engine shake
    sx += Math.round((Math.random() - 0.5) * rpm * 1.6 * scale);
    sy += Math.round((Math.random() - 0.5) * rpm * 1.0 * scale);
  }
  var lift = -(KSPR_H - KGY) * scale, sw = scale, sh = scale;
  // which way is the kart's right side on screen (for leaning)
  var fthL = kartFrameIndex(vis, NF) / NF * TAU, rightX = Math.cos(fthL);
  var clipY1 = CLIP.y1, sinkCol = null;
  var leanAmt = kt.tilt || 0;
  if (kt.fall > 0) {
    var p = 1 - kt.fall / FALL_T, style = this.track.theme.voidStyle;
    var liquid = isLiquid(style);
    // nothing is drawn below the edge / surface line, so the kart goes INTO
    // the lava / water (or over the edge) instead of sliding down the road
    var CLf = CLIFF_LOOK[style], sinkU = liquid && CLf ? CLf.sink : 0;
    // hidden behind the edge it went over, when that edge is between us and it
    var ep = kt.fallX !== undefined ? this.project(kt.fallX, kt.fallY) : null;
    if (ep && ep[2] < this.vp.focal / k - 1) { CLIP.y1 = Math.min(CLIP.y1, Math.round(ep[1])); }
    if (kt.sinkFall) {                             // down a sinkhole: spinning round, sinking into the hole
      CLIP.y1 = Math.min(CLIP.y1, Math.round(sy + 1 * scale));
      var sq2 = Math.max(0, Math.min(1, (p - 0.3) / 0.55));     // swirls round on top first, then goes down
      lift -= sq2 * sq2 * (KSPR_H + 2) * scale;
      leanAmt = Math.sin(p * 14) * (0.25 + p * 0.5);
      sinkCol = [200, 240, 255];
    } else if (liquid && p < FALL_DROP) {                 // dropping down the side
      var dq = p / FALL_DROP;
      lift -= dq * dq * sinkU * k;
      leanAmt = (kt.fallTilt || 0) * (0.4 + dq * 0.8);
    } else if (liquid) {                           // in: sinks, swallowed by the splash
      var q = (p - FALL_DROP) / (1 - FALL_DROP);
      sy += sinkU * k;                             // down at the water line
      CLIP.y1 = Math.min(CLIP.y1, Math.round(sy + 1 * scale));
      lift -= Math.min(1, q * 1.4) * (KSPR_H + 2) * scale;
      leanAmt = (kt.fallTilt || 0) * 0.6;
      sinkCol = style === "lava" ? [255, 120, 30] : style === "swamp" ? [120, 160, 80] : style === "toxic" ? [170, 240, 70] :
                style === "mud" ? [150, 110, 70] : [150, 200, 255];
    } else if (style === "sky") {                  // off the sky road: a long tumble down toward the clouds
      lift -= p * p * 34 * k;                       // falls away below the road, tumbling
      leanAmt = (kt.fallTilt || 1) * (0.6 + p * 2.6);
      if (p > 0.75) { sw = sh = scale * (1 - (p - 0.75) * 2.4); }   // shrinking into the distance
    } else if (CLf || style === "chasm") {          // over the edge and down into the deep, tumbling, getting smaller
      lift -= p * p * 40 * k;
      leanAmt = (kt.fallTilt || 1) * (0.6 + p * 2.2);
      if (p > 0.6) { sw = sh = scale * Math.max(0.2, 1 - (p - 0.6) * 1.9); }
    } else {
      CLIP.y1 = Math.min(CLIP.y1, Math.round(sy + 1 * scale));                                       // tips over the edge and drops away
      lift -= p * p * 26 * scale;
      leanAmt = (kt.fallTilt || 1) * (0.6 + p * 1.4);
      sw = scale * (1 - 0.4 * p); sh = sw;
    }
  } else {
    var rlift = (kt.rampLift || 0) * k;            // riding up a ramp wedge
    darkenRectC((sx | 0) - hw, ((sy - rlift) | 0) - 1, hw * 2, 2, 0.5);   // shadow
    lift += kt.z * k + rlift;
    if (kt.hop > 0) { lift += Math.sin(Math.PI * (1 - kt.hop / HOP_T)) * 5 * scale; }
    else if (kt.bonk > 0) { lift += Math.sin(Math.PI * kt.bonk / 0.35) * 3 * scale; }
    else if (kt.land > 0) { sw = scale * 1.12; sh = scale * 0.84; }
    if (kt.squashT > 0) {                          // flattened by a spiked ball, popping back up
      var sq = kt.squashT > 0.35 ? 0.4 : 0.4 + (0.35 - kt.squashT) / 0.35 * 0.6;
      sh = scale * sq; sw = scale * (1 + (1 - sq) * 0.6);
      lift += (KSPR_H - KGY) * scale * (1 - sq);
    }
  }
  BLIT_SHEAR = Math.abs(leanAmt) > 0.02 ? leanAmt * rightX * 0.45 : 0;   // the low side dips
  var flipK = kt.hitFlipT > 0 ? (kt.hitFlip === "roll" ? (kt.name || "").length % 2 ? "rollL" : "rollR" : kt.hitFlip) :
              kt.trickT > 0 && kt.trickKind && kt.trickKind !== "spin" ? kt.trickKind : null;
  if (flipK && kt.fall <= 0) {                     // barrel rolls and flips (tricks, and hits), in 3D
    var tp = kt.hitFlipT > 0 ? 1 - kt.hitFlipT / kt.hitFlipDur : 1 - kt.trickT / (kt.trickDur || TRICK_T), stp = Math.round(tp * 16) % 16;
    if (stp) {
      var fk = kartFrameIndex(rel, NF);
      spr = kartTrickSprite(kt.color, kt.cls && kt.cls.model, fk, NF,
                            flipK === "front" ? stp : flipK === "back" ? -stp : 0,
                            flipK === "rollR" ? stp : flipK === "rollL" ? -stp : 0);
      lift += ((KSPR_H - KGY) - (TRICK_H - TRICK_GY)) * scale;   // the bigger picture, same air height
    }
  }
  blit(spr, sx, sy, sw, false, lift, sh);
  BLIT_SHEAR = 0;
  if (kt.trickShine > 0) { trickSparkle(kt, sx, sy, k); }
  if (kt.fall > 0) {
    if (sinkCol) {                                 // bubbles / embers on the surface
      for (var bq = 0; bq < 5; bq++) {
        var bs = Math.max(1, Math.round(scale * (0.6 + Math.random())));
        fillRectC((sx + rand(-6, 6) * scale) | 0, (sy - rand(0, 2) * scale) | 0, bs, bs, pk(sinkCol));
      }
    }
    CLIP.y1 = clipY1;
    return;                                        // no sparks / flames while falling
  }
  // lightning: a jagged bolt from the sky down onto the kart
  if (this.race && kt.zapAt !== undefined && this.race.t - kt.zapAt < 0.42) {
    (this.zapQ || (this.zapQ = [])).push(function () {     // drawn last, bright over the darkened view
    var za = this.race.t - kt.zapAt, zr = rng((kt.zapSeed || 1) + Math.floor(za * 24));
    var topY = this.vp.y0, botY = Math.round(sy - lift - 6 * sh), bx = sx + (zr() - 0.5) * 30, by = topY;
    var segs = 9, core = pk([255, 255, 255]), glow = pk(za < 0.25 ? [255, 230, 70] : [255, 250, 170]);
    for (var zs = 1; zs <= segs; zs++) {
      var nyb = topY + (botY - topY) * zs / segs, nxb = zs === segs ? sx : sx + (zr() - 0.5) * 26 * (1 - zs / segs) + (bx - sx) * (1 - zs / segs) * 0.5;
      var steps = Math.max(1, Math.ceil(Math.max(Math.abs(nxb - bx), Math.abs(nyb - by))));
      for (var zq = 0; zq <= steps; zq++) {
        var px2 = Math.round(bx + (nxb - bx) * zq / steps), py2 = Math.round(by + (nyb - by) * zq / steps);
        fillRectC(px2 - 2, py2, 5, 1, glow); fillRectC(px2 - 1, py2, 2, 1, core);
      }
      if (zr() < 0.35 && zs < segs - 1) {                     // a little fork
        var fx = bx, fy = by, fl = 3 + zr() * 6, fd = zr() < 0.5 ? -1 : 1;
        for (var fq = 0; fq < fl; fq++) { fillRectC(Math.round(fx + fd * fq), Math.round(fy + fq * 1.2), 1, 1, glow); }
      }
      bx = nxb; by = nyb;
    }
    // the strike: crackling yellow sparks all round the kart
    var crk = rng((kt.zapSeed || 1) * 7 + Math.floor(za * 30)), cy2 = botY + 3 * sh, cR = (9 + za * 10) * sh;
    for (var bq = 0; bq < 18; bq++) {
      var ba = crk() * TAU, bl = cR * (0.5 + crk() * 0.6), bx2 = sx, by2 = cy2;
      for (var bs2 = 0; bs2 < 4; bs2++) {                       // a short zig-zag spark
        var nx2 = sx + Math.cos(ba) * bl * (bs2 + 1) / 4 + (crk() - 0.5) * 3, ny2 = cy2 + Math.sin(ba) * bl * 0.55 * (bs2 + 1) / 4 + (crk() - 0.5) * 2;
        var st2 = Math.max(1, Math.ceil(Math.hypot(nx2 - bx2, ny2 - by2)));
        for (var sq = 0; sq <= st2; sq++) { fillRectC(Math.round(bx2 + (nx2 - bx2) * sq / st2), Math.round(by2 + (ny2 - by2) * sq / st2), 1, 1, bs2 < 2 ? core : glow); }
        bx2 = nx2; by2 = ny2;
      }
    }
      }.bind(this));
  }
  // a ghost rising off someone's kart with the item it just took
  if (kt.stolenT > GHOST_SNATCH - 0.9 && kt !== this.self && kt.stolenItem) {
    var gu = (GHOST_SNATCH - kt.stolenT) / 0.9, gsS = Math.max(0.4, sh * 0.8);
    var ggy = Math.round(sy - lift - 12 * sh - gu * 26 + Math.sin(t * 10) * 1.5);
    if (!(gu > 0.7 && Math.floor(t * 30) % 2)) {
      var gIc = ICONS[kt.stolenItem];
      blit(gIc, Math.round(sx), ggy + Math.round(gIc.h * gsS * 0.5), gsS * 0.6, false, 0);
      blit(GHOST_SPR, Math.round(sx), ggy - 2, gsS, false, 0);
    }
  }
  // squid swooping in on someone about to be inked (seen over their kart)
  if (kt.inkIn > 0 && kt !== this.self) {
    var iu = 1 - kt.inkIn / INK_WARN, isS = Math.max(0.4, sh * 0.9);
    var iy = Math.round(sy - lift - 14 * sh - (1 - iu) * 30 + Math.sin(t * 14) * 1.5);
    blit(INK_SPR, Math.round(sx), iy, isS, false, 0);
  }
  // place card: a small clean tag with their position, when they're close
  var cardY = null;
  if (kt.place && !kt.ghost && kt !== this.self && this.race && this.race.mode !== "battle" &&
      this.race.state === "race" && k > 1.5 && k < 6) {
    var pa = Math.min(1, (6 - k) / 1.2, (k - 1.5) / 0.6);     // fade in as they come close
    var ptxt = String(kt.place), pw = ptxt.length * 4 + 5, ph = 9;
    var pcx = Math.round(sx), pty = Math.round(sy - lift - 11 * sh - ph - 2);
    if (pa > 0.25) {
      var pcol = kt.player >= 0 ? kt.color : [235, 235, 245];
      cardY = pty;
      // (team race: the card's rim is their team colour)
      fillRectC(pcx - (pw >> 1), pty, pw, ph, pk(this.race.teams ? TEAM_COLS[kt.team || 0] : [20, 20, 32]));
      fillRectC(pcx - (pw >> 1) + 1, pty + 1, pw - 2, ph - 2, pk(kt.place === 1 ? [255, 205, 40] : pcol));
      fillRectC(pcx - 1, pty + ph, 3, 2, pk([20, 20, 32]));                         // little pointer
      var oOX = OX, oOY = OY; OX = 0; OY = 0;                  // screen coordinates here
      plotText(ptxt, pcx - ((ptxt.length * 4 - 1) >> 1), pty + 2, 1, pk([20, 20, 32]), 0);
      OX = oOX; OY = oOY;
    }
  }
  // names (online / split-screen) and emote bubbles over a kart
  var topY = sy - lift - 11 * sh - 2;
  if (kt.tag && kt !== this.self && !kt.ghost && this.race && this.race.state === "race" && k > 1.2 && k < 7) {
    var ta = Math.min(1, (7 - k) / 1.2, (k - 1.2) / 0.5);
    if (ta > 0.25) {
      var tw2 = kt.tag.length * 4 + 3, tyy = Math.round(topY - (kt.place && this.race.mode !== "battle" ? 20 : 9));
      var bnr = itemById(BANNERS, kt.banner || "plain") || BANNERS[0], bc = bannerCols(bnr, t, 0);
      fillRectC(Math.round(sx) - (tw2 >> 1) - 1, tyy - 1, tw2 + 2, 9, pk(bc[1]));     // their banner's colours
      fillRectC(Math.round(sx) - (tw2 >> 1), tyy, tw2, 7, pk(bc[0]));
      var tOX = OX, tOY = OY; OX = 0; OY = 0;
      plotText(kt.tag, Math.round(sx) - (tw2 >> 1) + 2, tyy + 1, 1, pk(kt.color), 0);
      OX = tOX; OY = tOY;
    }
  }
  if (this.race && this.race.teams && kt !== this.self && !kt.ghost && k > 0.9 && k < 8) {   // team colour arrow
    // (above their place card when it's showing, so the number stays readable)
    var tcol = pk(TEAM_COLS[kt.team || 0]), ay = Math.round(cardY !== null ? cardY - 6 : topY - 4), ax = Math.round(sx);
    fillRectC(ax - 3, ay, 7, 1, tcol); fillRectC(ax - 2, ay + 1, 5, 1, tcol); fillRectC(ax - 1, ay + 2, 3, 1, tcol); fillRectC(ax, ay + 3, 1, 1, tcol);
  }
  if (kt.emoteT > 0 && kt.emote && !kt.ghost && k > 0.8) {
    var eu = Math.min(1, (2.4 - kt.emoteT) / 0.15);         // pops up
    drawBubble(kt.emote, kt.emoteTier || 0, sx, Math.round(topY - (kt === this.self ? 2 : 11) + (1 - eu) * 6), t, 1);
  }
  var fx = [], n, side;
  if (kt.balloons !== null && kt.balloons !== undefined && kt.fall <= 0) {   // battle balloons
    // round balloons in the kart's colour, a shine and a knot each, on strings
    // that fan out from the back of the kart and sway a little
    var bu = Math.max(0.6, scale * 0.85), bcol = pk(kt.color), bdk = pk(shade(kt.color, 0.6)),
        bhi = pk(mix(kt.color, [255, 255, 255], 0.75)), bstr = pk([235, 235, 240]);
    var baseX = sx, baseY = sy - 10 * sh - (lift + (KSPR_H - KGY) * scale);
    var nbl = kt.balloons + (kt.airT > 0.05 ? 1 : 0);   // + the one being blown up
    for (n = 0; n < nbl; n++) {
      var fan = nbl > 1 ? (n - (nbl - 1) / 2) : 0;
      if (n < kt.balloons) {                         // stolen ones keep their old colour
        var bcc = balloonCol(this.race, kt, n);
        bcol = pk(bcc); bdk = pk(shade(bcc, 0.6)); bhi = pk(mix(bcc, [255, 255, 255], 0.75));
      } else { bcol = pk(kt.color); bdk = pk(shade(kt.color, 0.6)); bhi = pk(mix(kt.color, [255, 255, 255], 0.75)); }
      var bub = n >= kt.balloons ? Math.max(0.5, bu * (0.25 + 0.5 * kt.airT)) : bu;   // (only full size once it counts)
      var sway = Math.sin(t * 2.4 + n * 1.7) * 0.9 * scale;
      var bx = baseX + fan * 5.5 * bu + sway, by = baseY - 7 * bu - Math.abs(fan) * 1.5 * bu - Math.sin(t * 3 + n) * 0.6 * scale;
      var nsg = Math.max(3, Math.ceil(Math.hypot(baseX - bx, baseY - by)));
      for (var sg = 1; sg < nsg; sg++) {            // the string, from the knot back down to the kart
        var su = sg / nsg;
        fillRectC(Math.round(bx + (baseX - bx) * su), Math.round(by + (baseY - by) * su), 1, Math.max(1, Math.round(bu)), bstr);
      }
      var BAL = [".XXX.", "XHXXX", "XHXXD", "XXXXD", ".XDD.", "..K.."];
      for (var br = 0; br < 6; br++) {
        for (var bc = 0; bc < 5; bc++) {
          var ch2 = BAL[br].charAt(bc);
          if (ch2 === ".") { continue; }
          // (sizes in between whole pixels: each cell spans from its edge to the next, so the
          //  balloons grow and shrink smoothly with the kart as the camera pulls in and out)
          var cx0 = Math.round(bx + (bc - 2.5) * bub), cx1 = Math.round(bx + (bc - 1.5) * bub);
          var cy0 = Math.round(by + (br - 6) * bub + (bu - bub) * 6), cy1 = Math.round(by + (br - 5) * bub + (bu - bub) * 6);
          if (cx1 <= cx0 || cy1 <= cy0) { continue; }
          fillRectC(cx0, cy0, cx1 - cx0, cy1 - cy0, ch2 === "H" ? bhi : ch2 === "D" || ch2 === "K" ? bdk : bcol);
        }
      }
    }
  }
  // screen position of a point on the kart model (x back/forward, y side,
  // z up), using the same rotation as the sprite frame being shown
  var fth = kartFrameIndex(vis, NF) / NF * TAU, fct = Math.cos(fth), fst = Math.sin(fth);
  var KCP = Math.cos(0.38), KSP = Math.sin(0.38);
  var mproj = function (mx, my, mz) {
    var msx = mx * fst + my * fct, mdep = mx * fct - my * fst;
    var msy = -mz * KCP - mdep * KSP;
    return [sx - KSPR_W * sw / 2 + (KGX + msx + 0.5) * sw,
            sy - KSPR_H * sh - lift + (KGY + msy + 0.5) * sh, msx];
  };
  if (kt.assistSide && Math.floor(t * 4) % 2 === 0) {   // steer assist steering you: a blinking turn signal that way
    var bl = mproj(-8.3, kt.assistSide * 4.4, 3.4), bs = Math.max(2, Math.round(sw * 1.6));
    fillRectC((bl[0] - bs / 2) | 0, (bl[1] - bs / 2) | 0, bs, bs, pk([255, 176, 40]));
    fillRectC((bl[0] - bs / 4) | 0, (bl[1] - bs / 4) | 0, Math.max(1, bs >> 1), Math.max(1, bs >> 1), pk([255, 240, 170]));
  }
  if (kt.drift) {
    // on the road just outside each back tyre (not on the tyre itself)
    var tyres = [mproj(-5.8, -8.2, 0), mproj(-5.8, 8.2, 0)];
    // each fan sprays away from the other tyre (also right when the kart is turned)
    var lo = tyres[0][2] <= tyres[1][2] ? 0 : 1;
    tyres[lo][2] = -1; tyres[1 - lo][2] = 1;
    if (kt.charge >= 0.7) {
      // spiky fans of sparks bursting up and out from each back tyre
      var tier = sparkTier(kt.charge), orange = tier >= 2;
      var outer = tier === 3 ? [[180, 80, 255], [140, 50, 240], [215, 140, 255]] :
                  orange ? [[255, 140, 30], [255, 100, 20], [255, 190, 60]] :
                           [[60, 150, 255], [90, 190, 255], [40, 110, 255]];
      var inner = tier === 3 ? [240, 215, 255] : orange ? [255, 235, 150] : [200, 240, 255];
      var rays = tier === 3 ? 12 : orange ? 10 : 8, reach = (tier === 3 ? 16 : orange ? 14 : 11) * scale;
      for (n = 0; n < tyres.length; n++) {
        var bx0 = tyres[n][0], by0 = tyres[n][1], out = tyres[n][2];
        for (var rq = 0; rq < rays; rq++) {
          // fan from nearly straight up to out sideways, leaning outwards
          var ang = -Math.PI / 2 + out * (0.2 + (rq / (rays - 1)) * 1.3) + rand(-0.1, 0.1);
          var len = reach * rand(0.45, 1);
          var steps = Math.max(2, Math.round(len));
          var oc = outer[(Math.random() * 3) | 0];
          for (var q = 0; q <= steps; q++) {
            var f = q / steps;                      // 0 at the tyre, 1 at the tip
            var w = Math.max(1, Math.round(scale * (1.3 - f)));
            fillRectC((bx0 + Math.cos(ang) * len * f - w / 2) | 0,
                      (by0 + Math.sin(ang) * len * f - w / 2) | 0, w, w,
                      pk(f < 0.35 ? inner : oc));
          }
        }
        var cs = Math.max(2, Math.round(scale * (tier === 3 ? 2.6 : orange ? 2.2 : 1.8)));   // bright core
        fillRectC((bx0 - cs / 2) | 0, (by0 - cs / 2) | 0, cs, cs, pk([255, 255, 255]));
      }
    }
  }
  if (kt.sparkPop > 0) {                  // burst when a new spark colour is reached
    var ptier = kt.popTier || sparkTier(kt.charge) || 1;
    var pc = ptier === 3 ? [200, 120, 255] : ptier === 2 ? [255, 190, 60] : [120, 200, 255];   // the colour it reached
    var pr = (0.3 - kt.sparkPop) / 0.3, ps = Math.max(2, Math.round(scale * 1.3));
    for (n = 0; n < 14; n++) {
      var pa = n / 14 * TAU;
      fillRectC((sx + Math.cos(pa) * (4 + pr * 12) * scale) | 0,
                (sy - 5 * scale + Math.sin(pa) * (2 + pr * 6) * scale) | 0, ps, ps, pk(n & 1 ? [255, 255, 255] : pc));
    }
  }
  if (rpm > 0.05) {                       // exhaust: grey -> blue (sweet spot) -> red
    var ex = rpm >= RPM_BLOW ? [[255, 80, 30], [255, 200, 60], [60, 50, 50]] :
             rpm >= RPM_PERFECT[0] && rpm <= RPM_PERFECT[1] ? [[90, 170, 255], [200, 235, 255], [60, 120, 255]] :
             rpm >= RPM_GOOD ? [[150, 200, 255], [220, 220, 230], [120, 160, 230]] :
             [[200, 200, 200], [160, 160, 170], [230, 230, 230]];
    // big puffs from the two exhaust pipes, more and higher the more it revs
    var puffs = 1 + Math.round(rpm * 4), pz = Math.max(2, Math.round(scale * (1 + rpm)));
    for (n = 0; n < puffs; n++) {
      for (side = -1; side <= 1; side += 2) {
        var px2 = sx + side * (2.8 + rand(-0.5, 1.5)) * scale;
        var py2 = sy - (1 + rand(0, 1 + rpm * 5)) * scale;
        fillRectC((px2 - pz / 2) | 0, (py2 - pz / 2) | 0, pz, pz, pk(ex[(Math.random() * 3) | 0]));
      }
    }
  }
  if (kt.boost > 0 || kt.surge > 0) {
    // two focused flame jets straight out of the exhaust pipes
    var kind = kt.surge > 0 ? "star" : kt.boostKind || "pad";
    var jet = kind === "blue" ? [[255, 255, 255], [150, 210, 255], [60, 130, 255]] :
              kind === "purple" ? [[255, 255, 255], [215, 165, 255], [150, 70, 255]] :
              kind === "star" ? [[255, 255, 255], [255, 240, 140], [255, 140, 220]] :
              kind === "item" ? [[255, 255, 255], [255, 240, 120], [255, 120, 30]] :
                                [[255, 250, 210], [255, 190, 60], [255, 90, 20]];
    var jlen = kind === "item" ? 13 : kind === "blue" ? 7 : kind === "purple" ? 11 : 10;
    for (side = -1; side <= 1; side += 2) {
      var base = mproj(-8.2, side * 1.75, 2.75);
      var L = jlen * rand(0.75, 1.05);
      var tip = mproj(-8.2 - L, side * (1.75 + L * 0.08), 2.75 + L * 0.12);
      var ddx = tip[0] - base[0], ddy = tip[1] - base[1], dl = Math.hypot(ddx, ddy);
      // seen from straight behind the jet points at the camera: keep it visible
      var minL = (kind === "item" ? 7 : kind === "blue" ? 4.5 : 5.5) * scale;
      if (dl < minL) {
        if (dl < 0.01) { ddx = 0; ddy = 1; dl = 1; }
        ddx *= minL / dl; ddy *= minL / dl; dl = minL;
      }
      var jsteps = Math.max(3, Math.round(dl));
      var jw = Math.max(2, scale * (kind === "item" ? 2.2 : 1.7));
      for (var jq = 0; jq <= jsteps; jq++) {
        var jf = jq / jsteps;
        var ww = Math.max(1, Math.round(jw * (1 - jf * 0.85) * rand(0.85, 1.1)));
        var jc = jf < 0.3 ? jet[0] : jf < 0.65 ? jet[1] : jet[2];
        fillRectC((base[0] + ddx * jf - ww / 2) | 0, (base[1] + ddy * jf - ww / 2) | 0, ww, ww, pk(jc));
      }
    }
  }
  if (kt.bonk > 0) {                                // bonk stars
    for (n = 0; n < 3; n++) {
      var a = t * 10 + n * 2.1;
      fx.push([sx + Math.cos(a) * 6 * scale, sy - (14 + Math.sin(a) * 2) * scale,
               [255, 240, 120]]);
    }
  }
  var sz = Math.max(1, (scale * 0.8) | 0);
  for (n = 0; n < fx.length; n++) {
    fillRectC(fx[n][0] | 0, fx[n][1] | 0, sz, sz, pk(fx[n][2]));
  }
};
// the 3D view always draws in real screen pixels, never shifted like menus
var worldDraw0 = Renderer.prototype.world;
Renderer.prototype.world = function () {
  var o = OX, oy = OY; OX = 0; OY = 0;
  try { return worldDraw0.apply(this, arguments); } finally { OX = o; OY = oy; }
};

// a point dist units back along where kart k has driven (x, y, direction)
function trailPoint(k, dist) {
  var tp = k.trail, px = k.x, py = k.y, left = dist, i;
  if (tp) {
    for (i = 0; i < tp.length; i++) {
      var dx = tp[i][0] - px, dy = tp[i][1] - py, d = Math.hypot(dx, dy);
      if (d >= left && d > 0) {
        var f = left / d;
        return [px + dx * f, py + dy * f, Math.atan2(-dy, -dx)];
      }
      left -= d; px = tp[i][0]; py = tp[i][1];
    }
  }
  return [px - Math.cos(k.heading) * left, py - Math.sin(k.heading) * left, k.heading];
}

// soft oval shadow on the road under an item (sx, sy = the ground point)
function groundShadow(sx, sy, w) {
  w = Math.max(2, w);
  var h = Math.max(1, Math.round(w * 0.2));
  darkenRectC(sx - w / 2, sy - h, w, h, 0.55);
  if (w >= 5) {                                  // rounded ends
    darkenRectC(sx - w * 0.32, sy - h - 1, w * 0.64, 1, 0.72);
    darkenRectC(sx - w * 0.32, sy, w * 0.64, 1, 0.72);
  }
}

// where an item held behind kart k sits. Triple tar: the one you're holding
// is the farthest of the train (they go back-to-front).
function heldPoint(k) {
  if (k.held === "OIL3" && k.tri === "OIL3") { return trailPoint(k, 7.5 + k.triN * 4.5); }
  var hb = heldBack(k.held);
  return [k.x - Math.cos(k.heading) * hb, k.y - Math.sin(k.heading) * hb];
}

// the POW starburst (orb hits, and the kart-shop reveal). u = 0..1 through its life
function drawPow(sx, cy2, kk, u, rot, seek) {
  var n, cHot = [255, 255, 255], cMid = seek ? [190, 150, 255] : [255, 230, 80],
      cOut = seek ? [120, 220, 255] : [255, 120, 40];
  var grow = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75 * 0.85;
  var R = (7 + 3 * Math.sin(rot)) * kk * grow;
  for (n = 0; n < 8; n++) {                       // 8 spikes, long / short
    var ang = rot + n * TAU / 8, len = R * (n % 2 ? 0.6 : 1.15);
    var steps = Math.max(2, Math.round(len));
    for (var q = 0; q < steps; q++) {
      var fr = q / steps, wd = Math.max(1, (1 - fr) * 2.2 * kk * grow);
      fillRectC(sx + Math.cos(ang) * len * fr - wd / 2, cy2 + Math.sin(ang) * len * fr * 0.8 - wd / 2,
                wd, wd, pk(fr < 0.35 ? cHot : fr < 0.7 ? cMid : cOut));
    }
  }
  var cr = Math.max(2, 3.2 * kk * grow);
  fillRectC(sx - cr / 2, cy2 - cr / 2, cr, cr, pk(cHot));
  if (u < 0.6) {
    for (n = 0; n < 4; n++) {
      var a2 = rot + 0.4 + n * TAU / 4, d0 = R * (1.2 + u * 1.5);
      fillRectC(sx + Math.cos(a2) * d0, cy2 + Math.sin(a2) * d0 * 0.8, Math.max(1, kk), Math.max(1, kk), pk(cMid));
    }
  }
}
