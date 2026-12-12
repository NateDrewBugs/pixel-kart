// ================================================================ backdrops
// The distant scenery around each track, as a few layers that slide past at
// different speeds when you turn (further = slower). Each layer is painted once
// into a strip (one full turn wide), then copied to the screen each frame.
function BLayer(speed, H) {
  this.P = Math.round(TAU * 120 * speed); this.H = H; this.speed = speed;
  this.px = new Uint32Array(this.P * H);          // 0 = see-through
}
BLayer.prototype.set = function (x, y, c) {        // y = 0 at the horizon, up from there
  if (y < 0 || y >= this.H) { return; }
  x = ((x % this.P) + this.P) % this.P;
  this.px[(this.H - 1 - y) * this.P + x] = c;
};
BLayer.prototype.get = function (x, y) {
  if (y < 0 || y >= this.H) { return 0; }
  x = ((x % this.P) + this.P) % this.P;
  return this.px[(this.H - 1 - y) * this.P + x];
};
BLayer.prototype.col = function (x, h, c) { for (var y = 0; y < h; y++) { this.set(x, y, c); } };
function wave(P, seed, base, amp, harm) {          // a smooth wavy outline
  var r = rng(seed), am = [], ph = [], h = new Float32Array(P), i, k;
  for (k = 0; k < harm.length; k++) { am.push(amp * (0.4 + 0.6 * r()) * (5 / (harm[k] + 3))); ph.push(r() * TAU); }
  for (i = 0; i < P; i++) {
    var v = base, xx = i / P * TAU;
    for (k = 0; k < harm.length; k++) { v += am[k] * Math.sin(harm[k] * xx + ph[k]); }
    h[i] = Math.max(1, v);
  }
  return h;
}
var BD = {
  // mountains, lit on one side, snow on the high tops
  mountains: function (L, o) {
    var h = wave(L.P, o.seed, o.base || 10, o.amp || 7, o.harm || [2, 3, 5, 9, 14]);
    var lit = pk(o.col), dark = pk(shade(o.col, 0.82)), cap = o.cap ? pk(o.cap) : 0;
    for (var x = 0; x < L.P; x++) {
      var hh = h[x] | 0, side = h[(x + 1) % L.P] >= h[x] ? lit : dark;
      L.col(x, hh, side);
      if (cap && hh > (o.capAt || 13)) { for (var y = hh - 1 - (hh - (o.capAt || 13)) * 0.6; y < hh; y++) { L.set(x, y | 0, cap); } }
    }
  },
  // one big peak (a volcano or a lone mountain) at a spot
  peak: function (L, o) {
    var at = o.at, w = o.w, top = o.h, c = pk(o.col), cd = pk(shade(o.col, 0.8));
    for (var dx = -w; dx <= w; dx++) {
      var hh = Math.round(top * (1 - Math.abs(dx) / w));
      if (o.crater && Math.abs(dx) < 3) { hh = top - 2; }
      for (var y = 0; y < hh; y++) { if (L.get(at + dx, y) === 0 || true) { L.set(at + dx, y, dx < 0 ? c : cd); } }
      if (o.cap && hh > top * 0.72) { for (var y2 = Math.round(top * 0.72); y2 < hh; y2++) { L.set(at + dx, y2, pk(o.cap)); } }
      if (o.lava) {                                 // glowing crater and streaks of lava
        if (Math.abs(dx) < 4) { L.set(at + dx, hh - 1, pk([255, 150, 40])); L.set(at + dx, hh, pk([255, 220, 120])); }
        if (dx % 7 === 0 && Math.abs(dx) < w - 3) {
          for (var y3 = hh - 1; y3 > hh - 1 - (w - Math.abs(dx)) * 0.5; y3--) { L.set(at + dx, y3, pk([230, 70, 20])); }
        }
      }
    }
  },
  // a row of pointed trees (pines)
  pines: function (L, o) {
    var r = rng(o.seed), c = pk(o.col), cd = pk(shade(o.col, 0.75)), tip = o.tip ? pk(o.tip) : 0;
    for (var x = 0; x < L.P; x++) { L.col(x, o.base || 3, cd); }
    for (x = 0; x < L.P; x += 3 + (r() * 4 | 0)) {
      var th = (o.min || 6) + r() * ((o.max || 13) - (o.min || 6)), w = th * 0.32;
      for (var dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        var hh = Math.round((o.base || 3) + th * (1 - Math.abs(dx) / (w + 0.5)));
        for (var y = 0; y < hh; y++) { L.set(x + dx, y, dx <= 0 ? c : cd); }
        if (tip && Math.abs(dx) <= 1) { L.set(x + dx, hh - 1, tip); }
      }
    }
  },
  // round trees (maple, blossom, jungle)
  blobs: function (L, o) {
    var r = rng(o.seed), c = pk(o.col), cd = pk(shade(o.col, 0.78)), hi = pk(mix(o.col, [255, 255, 255], 0.25));
    for (var x = 0; x < L.P; x++) { L.col(x, o.base || 3, cd); }
    for (x = 0; x < L.P; x += 4 + (r() * 5 | 0)) {
      var rad = (o.min || 3) + r() * ((o.max || 6) - (o.min || 3)), cy = (o.base || 3) + rad * 0.9 + r() * 3;
      for (var dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        for (var dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          if (dx * dx + dy * dy > rad * rad) { continue; }
          L.set(x + dx, Math.round(cy + dy), dx + dy < -rad * 0.6 ? hi : dx > rad * 0.3 ? cd : c);
        }
        if (Math.abs(dx) < rad) { for (var y = 0; y < cy; y++) { if (!L.get(x + dx, y)) { L.set(x + dx, y, cd); } } }
      }
    }
  },
  // glowing wireframe hills: dark, with a bright outline and grid lines down the slopes
  wirepeaks: function (L, o) {
    var h = wave(L.P, o.seed, o.base || 10, o.amp || 8, [2, 3, 5, 8]);
    var line = pk(o.line || [80, 240, 255]), dim = pk(mix(o.line || [80, 240, 255], o.col, 0.65)), body = pk(shade(o.col, 0.5));
    for (var x = 0; x < L.P; x++) {
      var hh = h[x] | 0;
      L.col(x, hh, body);
      if (x % 6 === 0) { for (var y = 0; y < hh; y++) { L.set(x, y, dim); } }
      for (var y2 = 2; y2 < hh; y2 += 5) { L.set(x, y2, dim); }
      L.set(x, hh - 1, line); L.set(x, hh, (x % 2) ? 0 : dim);
    }
  },
  // dark towers covered in columns of green symbols
  codetowers: function (L, o) {
    var r = rng(o.seed), x = 0, alert = o.alert ? pk(o.alert) : 0;
    var GL = o.glow || [[60, 255, 120], [20, 140, 60], [10, 70, 30]];
    var g1 = pk(GL[0]), g2 = pk(GL[1]), g3 = pk(GL[2]), body = pk(o.body || [4, 12, 8]), edge = pk(o.edge || [20, 50, 30]);
    while (x < L.P) {
      var w = 6 + (r() * 10 | 0), hh = (o.min || 12) + (r() * ((o.max || 40) - (o.min || 12)) | 0);
      for (var dx = 0; dx < w && x + dx < L.P; dx++) {
        L.col(x + dx, hh, dx === 0 || dx === w - 1 ? edge : body);
        if (dx > 0 && dx < w - 1 && dx % 2 === 1) {
          var run = (r() * hh) | 0, len = 3 + (r() * 10 | 0);
          for (var y = 1; y < hh - 1; y++) {
            var d = run - y;
            if (d >= 0 && d < len && r() < 0.8) { L.set(x + dx, y, d === 0 ? g1 : d < 3 ? g2 : g3); }
            else if (r() < 0.06) { L.set(x + dx, y, g3); }
          }
        }
      }
      if (alert && r() < 0.35) { L.set(x + (w >> 1), hh, alert); L.set(x + (w >> 1), hh + 1, alert); }
      x += w + 1 + (r() * 3 | 0);
    }
  },
  // a city skyline with lit windows
  city: function (L, o) {
    var r = rng(o.seed), body = pk(o.col), edge = pk(mix(o.col, [255, 255, 255], 0.12));
    var wins = o.win.map(pk), x = 0;
    while (x < L.P) {
      var w = 5 + (r() * 11 | 0), hh = (o.min || 8) + (r() * ((o.max || 30) - (o.min || 8)) | 0);
      var roof = o.roof ? pk(o.roof[(r() * o.roof.length) | 0]) : 0;
      for (var dx = 0; dx < w && x + dx < L.P; dx++) {
        L.col(x + dx, hh, dx === 0 ? edge : body);
        if (roof) { L.set(x + dx, hh - 1, roof); if (dx === 0 || dx === w - 1) { L.set(x + dx, hh - 2, roof); } }
        for (var y = 2; y < hh - 1; y += 2) {
          if (dx > 0 && dx < w - 1 && dx % 2 === 1 && r() < (o.lit || 0.35)) { L.set(x + dx, y, wins[(r() * wins.length) | 0]); }
        }
      }
      if (o.spire && r() < 0.15) { for (var y4 = hh; y4 < hh + 6; y4++) { L.set(x + (w >> 1), y4, edge); } L.set(x + (w >> 1), hh + 6, wins[0]); }
      x += w + (r() * 3 | 0);
    }
  },
  // flat-topped desert mesas with stripes of rock
  mesas: function (L, o) {
    var r = rng(o.seed), c = pk(o.col), cd = pk(shade(o.col, 0.8)), st = pk(shade(o.col, 0.9)), x = 0;
    while (x < L.P) {
      var w = 18 + (r() * 46 | 0), hh = 7 + (r() * 14 | 0), sl = 2 + (r() * 3 | 0);
      for (var dx = -sl; dx < w + sl; dx++) {
        var hx = dx < 0 ? hh * (1 + dx / sl) : dx >= w ? hh * (1 - (dx - w + 1) / sl) : hh;
        for (var y = 0; y < hx; y++) { L.set(x + dx, y, dx >= w - 2 ? cd : (y % 4 === 1 ? st : c)); }
      }
      x += w + 12 + (r() * 40 | 0);
    }
  },
  // smooth sand dunes, light and shade
  dunes: function (L, o) {
    var h = wave(L.P, o.seed, o.base || 5, o.amp || 3, [5, 9, 13]);
    var c = pk(o.col), cd = pk(shade(o.col, 0.86));
    for (var x = 0; x < L.P; x++) { L.col(x, h[x] | 0, h[(x + 1) % L.P] >= h[x] ? c : cd); }
  },
  // castle walls with battlements, and towers
  castle: function (L, o) {
    var c = pk(o.col), cd = pk(shade(o.col, 0.78)), win = pk([255, 170, 60]);
    for (var x = 0; x < L.P; x++) {
      var tower = (x % 70) < 12, hh = tower ? 17 : 10;
      if ((x % 4) < 2) { hh += 2; }                 // crenels
      L.col(x, hh, (x % 70) === 11 || (x % 70) === 0 ? cd : c);
      if (tower && (x % 70) === 6) { L.set(x, 12, win); L.set(x, 13, win); }
    }
  },
  // palm trees on a low strip of land
  palms: function (L, o) {
    var r = rng(o.seed), land = pk(o.land), trunk = pk(o.trunk), leaf = pk(o.col);
    for (var x = 0; x < L.P; x++) { L.col(x, 2 + ((Math.sin(x * 0.05) + 1) * 1.2 | 0), land); }
    for (x = 0; x < L.P; x += 9 + (r() * 14 | 0)) {
      var hh = 9 + (r() * 6 | 0), lean = r() < 0.5 ? -1 : 1;
      for (var y = 2; y < hh; y++) { L.set(x + Math.round(lean * y * y / 60), y, trunk); }
      var tx = x + Math.round(lean * hh * hh / 60);
      for (var f = 1; f <= 5; f++) {                // fronds drooping each way
        L.set(tx + f, hh - Math.floor(f * f / 7), leaf); L.set(tx - f, hh - Math.floor(f * f / 7), leaf);
        L.set(tx + f, hh + 1 - Math.floor(f * f / 7), leaf); L.set(tx - f, hh + 1 - Math.floor(f * f / 7), leaf);
      }
      L.set(tx, hh + 1, leaf); L.set(tx, hh + 2, leaf);
    }
  },
  // tall coloured crystals
  crystals: function (L, o) {
    var r = rng(o.seed), cols = o.cols;
    for (var x = 0; x < L.P; x++) { L.col(x, 2, pk(o.ground)); }
    for (x = 0; x < L.P; x += 3 + (r() * 7 | 0)) {
      var hh = 6 + r() * 24, w = 1 + (r() * 2.5 | 0), cc = cols[(r() * cols.length) | 0];
      var c = pk(cc), hi = pk(mix(cc, [255, 255, 255], 0.5)), cd = pk(shade(cc, 0.7));
      for (var dx = -w; dx <= w; dx++) {
        var top = Math.round(hh * (1 - Math.abs(dx) / (w + 1)));
        for (var y = 0; y < top; y++) { L.set(x + dx, y, dx < 0 ? hi : dx === 0 ? c : cd); }
      }
    }
  },
  // stepped temples poking out of the jungle
  temples: function (L, o) {
    var c = pk(o.col), cd = pk(shade(o.col, 0.78)), r = rng(o.seed);
    for (var n = 0; n < 3; n++) {
      var at = (r() * L.P) | 0, steps = 5 + (r() * 3 | 0), w = steps * 4 + 4;
      for (var s = 0; s < steps; s++) {
        for (var dx = -w + s * 4; dx <= w - s * 4; dx++) {
          for (var y = s * 3; y < s * 3 + 3; y++) { L.set(at + dx, y, y === s * 3 + 2 ? cd : c); }
        }
      }
      for (var dx2 = -4; dx2 <= 4; dx2++) { for (var y2 = steps * 3; y2 < steps * 3 + 5; y2++) { L.set(at + dx2, y2, Math.abs(dx2) < 2 && y2 < steps * 3 + 3 ? cd : c); } }
    }
  },
  // a low cratered ridge, and the Earth hanging in the black sky
  moon: function (L, o) {
    var h = wave(L.P, o.seed, 5, 3, [3, 7, 11, 19]), c = pk(o.col), cd = pk(shade(o.col, 0.7));
    for (var x = 0; x < L.P; x++) {
      var hh = h[x] | 0;
      if ((x % 53) < 9) { hh -= Math.round(2 * Math.sin((x % 53) / 9 * Math.PI)); }   // crater dips
      L.col(x, Math.max(1, hh), (x % 53) < 9 ? cd : c);
    }
    var ex = 180, ey = 38, er = 6;                  // the Earth
    for (var dy = -er; dy <= er; dy++) {
      for (var dx = -er; dx <= er; dx++) {
        if (dx * dx + dy * dy > er * er) { continue; }
        var land = Math.sin(dx * 1.3 + dy * 0.7) + Math.sin(dy * 1.9 - dx * 0.4) > 0.9;
        L.set(ex + dx, ey + dy, dx + dy > er * 0.9 ? pk([20, 40, 90]) : land ? pk([70, 160, 90]) : pk([60, 120, 230]));
      }
    }
  },
  // big puffy cloud banks (sky track)
  clouds: function (L, o) {
    var r = rng(o.seed), hi = pk([255, 255, 255]), mid = pk([226, 236, 252]), lo = pk([186, 204, 236]);
    for (var x = 0; x < L.P; x += 6 + (r() * 10 | 0)) {
      var rad = 4 + r() * 9, cy = o.base + r() * 4;
      for (var dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        for (var dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          if (dx * dx + dy * dy * 1.6 > rad * rad || cy + dy < o.base - 2) { continue; }
          L.set(x + dx, Math.round(cy + dy), dy > rad * 0.3 ? hi : dy > -rad * 0.2 ? mid : lo);
        }
      }
    }
  },
  // a spooky mansion and bare trees
  spooky: function (L, o) {
    var c = pk(o.col), win = pk([255, 220, 110]), r = rng(o.seed), x;
    for (x = 0; x < L.P; x++) { L.col(x, 2, c); }
    for (x = 0; x < L.P; x += 7 + (r() * 12 | 0)) {     // bare trees
      var hh = 7 + (r() * 8 | 0);
      L.col(x, hh, c);
      for (var b = 0; b < 3; b++) {
        var by = 3 + (r() * (hh - 3) | 0), dir = r() < 0.5 ? -1 : 1;
        for (var k = 1; k < 4; k++) { L.set(x + dir * k, by + k, c); }
      }
    }
    var at = 90;                                     // the mansion
    for (var dx = -16; dx <= 16; dx++) {
      var top = 18 - (Math.abs(dx) > 10 ? 4 : 0);
      if (Math.abs(dx) <= 10) { top += Math.round(6 * (1 - Math.abs(dx) / 10)); }   // the roof
      if (dx === -13 || dx === -12 || dx === 13 || dx === 12) { top = 26; }        // towers
      L.col(at + dx, top, c);
      if (Math.abs(dx) % 4 === 2 && Math.abs(dx) < 10) { L.set(at + dx, 8, win); L.set(at + dx, 12, win); }
    }
  },
  // farmland: rolling fields, red barns, silos, a windmill
  farm: function (L, o) {
    var r = rng(o.seed), field = pk(o.col), fieldD = pk(shade(o.col, 0.85));
    var barn = pk([170, 50, 40]), barnD = pk([130, 36, 30]), trim = pk([240, 236, 220]), roof = pk([90, 60, 50]);
    var silo = pk([200, 204, 210]), siloD = pk([150, 154, 164]), x;
    for (x = 0; x < L.P; x++) { L.col(x, 3 + ((Math.sin(x * 0.03) + 1) * 1.5 | 0), (x >> 3) & 1 ? field : fieldD); }
    for (x = 20; x < L.P - 30; x += 70 + (r() * 60 | 0)) {
      var bw = 10 + (r() * 6 | 0), bh = 7 + (r() * 3 | 0);     // a barn: walls, white trim, pitched roof
      for (var dx = 0; dx < bw; dx++) {
        L.col(x + dx, bh, dx === 0 || dx === bw - 1 ? trim : dx > bw * 0.6 ? barnD : barn);
        var rt = bh + Math.round((bw / 2 - Math.abs(dx - bw / 2 + 0.5)) * 0.7);
        for (var y = bh; y < rt; y++) { L.set(x + dx, y, roof); }
      }
      L.set(x + (bw >> 1), 3, trim); L.set(x + (bw >> 1), 4, trim);
      if (r() < 0.7) {                               // a silo beside it
        var sx = x + bw + 2;
        for (var d2 = 0; d2 < 4; d2++) { L.col(sx + d2, 14, d2 < 2 ? silo : siloD); }
        L.set(sx + 1, 14, silo); L.set(sx + 2, 14, siloD); L.set(sx + 1, 15, silo);
      }
    }
    var wx = 230;                                    // a windmill
    for (var y2 = 0; y2 < 16; y2++) { L.set(wx, y2, siloD); if (y2 < 10) { L.set(wx + 1, y2, siloD); } }
    for (var k = -5; k <= 5; k++) { L.set(wx + k, 16 + k, trim); L.set(wx + k, 16 - k, trim); }
  },
  // grandstands and floodlights (stadium tracks)
  // a roller coaster on the skyline: a wavy track on a lattice of supports, plus a big wheel
  coaster: function (L, o) {
    var h = wave(L.P, o.seed, 13, 7, [3, 5, 8]), steel = pk([236, 236, 244]), lat = pk([200, 204, 220]);
    var car = [pk([255, 80, 90]), pk([255, 210, 60]), pk([80, 170, 255])];
    for (var x = 0; x < L.P; x++) {
      var hh = h[x] | 0;
      if (x % 7 === 0) { L.col(x, hh, lat); }                                // uprights
      if (x % 7 === 3) { for (var y = 1; y < hh; y += 4) { L.set(x, y, lat); } }   // cross bracing
      L.set(x, hh, steel); L.set(x, hh + 1, steel);                          // the track
    }
    for (var t = 0; t < 3; t++) {                                            // a train of cars
      var cx = Math.round(L.P * (0.15 + t * 0.33));
      for (var q = 0; q < 6; q++) { var hx = h[(cx + q) % L.P] | 0; L.set(cx + q, hx + 2, car[(q >> 1) % 3]); L.set(cx + q, hx + 3, car[(q >> 1) % 3]); }
    }
    var wx = Math.round(L.P * 0.62), R = 11, wc = pk([255, 255, 255]), cab = [pk([255, 90, 120]), pk([255, 220, 60]), pk([90, 200, 255])];
    for (var a = 0; a < 120; a++) {                                          // the big wheel
      var an = a / 120 * TAU; L.set(wx + Math.round(Math.cos(an) * R), 13 + Math.round(Math.sin(an) * R), wc);
    }
    for (var sp = 0; sp < 8; sp++) {
      var an2 = sp / 8 * TAU;
      for (var rr = 0; rr <= R; rr++) { L.set(wx + Math.round(Math.cos(an2) * rr), 13 + Math.round(Math.sin(an2) * rr), lat); }
      var gx = wx + Math.round(Math.cos(an2) * R), gy = 13 + Math.round(Math.sin(an2) * R);
      L.set(gx, gy - 1, cab[sp % 3]); L.set(gx + 1, gy - 1, cab[sp % 3]); L.set(gx, gy - 2, cab[sp % 3]); L.set(gx + 1, gy - 2, cab[sp % 3]);
    }
    for (var lg = 0; lg < 13; lg++) { L.set(wx - (lg >> 1), lg, lat); L.set(wx + (lg >> 1), lg, lat); }
  },
  stands: function (L, o) {
    var c = pk(o.col), cd = pk(shade(o.col, 0.75)), lamp = pk([255, 250, 210]);
    for (var x = 0; x < L.P; x++) {
      var seg = x % 120;
      if (seg < 70) {
        var hh = 6 + Math.round(seg < 6 ? seg : seg > 64 ? 70 - seg : 6);
        L.col(x, hh, cd);
        for (var y = 1; y < hh; y += 2) { if ((x + y) % 3 === 0) { L.set(x, y, c); } }   // the crowd
      }
      if (seg === 80) {                              // a floodlight tower
        L.col(x, 22, cd);
        for (var dx = -2; dx <= 2; dx++) { L.set(x + dx, 22, lamp); L.set(x + dx, 23, lamp); }
      }
    }
  }
};
// what each track sees on the horizon: [speed, height, style, options], far first
var BACKDROPS = {
  "LIGHT GRID":   [[1, 40, "wirepeaks", { seed: 81, base: 10, amp: 9 }], [1.3, 18, "city", { seed: 82, min: 5, max: 16, col: [6, 12, 28], win: [[80, 240, 255]], lit: 0.25, roof: [[80, 240, 255]] }]],
  "DATA HIGHWAY": [[1, 44, "wirepeaks", { seed: 83, base: 12, amp: 10, line: [255, 150, 40] }], [1.3, 20, "city", { seed: 84, min: 6, max: 20, col: [10, 8, 22], win: [[255, 150, 40], [80, 240, 255]], lit: 0.25 }]],
  "PULSE CIRCUIT": [[1, 40, "wirepeaks", { seed: 85, base: 8, amp: 12, line: [255, 80, 220] }]],
  "VECTOR VOID":  [[1, 48, "wirepeaks", { seed: 87, base: 14, amp: 14, line: [200, 230, 255] }]],
  "CODE RAIN":    [[1, 46, "codetowers", { seed: 91, min: 14, max: 44 }]],
  "MAINFRAME":    [[1, 40, "city", { seed: 92, min: 14, max: 36, col: [10, 24, 46], win: [[90, 210, 255], [230, 245, 255]], lit: 0.35 }], [1.3, 16, "city", { seed: 93, min: 6, max: 14, col: [8, 16, 32], win: [[90, 210, 255]], lit: 0.4 }]],
  "ROOT ACCESS":  [[1, 48, "codetowers", { seed: 94, min: 10, max: 46, glow: [[255, 190, 60], [170, 100, 20], [90, 50, 10]], body: [10, 7, 4], edge: [50, 32, 12] }]],
  "KERNEL PANIC": [[1, 44, "codetowers", { seed: 95, min: 12, max: 40, alert: [255, 70, 60] }]],
  "CLASSIC CIRCUIT": [[1, 34, "blobs", { seed: 21, min: 6, max: 13, base: 8, col: [96, 186, 170] }], [1.25, 22, "blobs", { seed: 9, min: 4, max: 9, base: 4, col: [58, 156, 112] }]],
  "MEADOW RING":  [[1, 30, "mountains", { seed: 3 }], [1.25, 20, "pines", { seed: 5, min: 5, max: 11 }]],
  "FROST PEAK":   [[1, 40, "mountains", { seed: 11, base: 14, amp: 10, capAt: 11 }], [1.25, 20, "pines", { seed: 6, tip: [240, 246, 255] }]],
  "DUNE RUN":     [[1, 30, "mesas", { seed: 2 }], [1.3, 12, "dunes", { seed: 4 }]],
  "NEON NIGHT":   [[1, 40, "city", { seed: 9, min: 12, max: 36, col: [58, 42, 104], win: [[170, 120, 210], [120, 150, 220], [200, 180, 140]], lit: 0.3, spire: 1 }],
                   [1.3, 18, "city", { seed: 12, min: 5, max: 15, col: [12, 8, 26], win: [[255, 90, 220], [90, 240, 255]], lit: 0.18,
                                       roof: [[255, 70, 210], [70, 230, 255], [255, 230, 90]] }]],
  "SKY RINGWAY":  [[1, 26, "clouds", { seed: 4, base: 4 }]],
  "LAVA KEEP":    [[1, 44, "mountains", { seed: 21, base: 9, amp: 6 }], [1.25, 28, "castle", {}]],
  "CORAL COAST":  [[1, 26, "mountains", { seed: 8, base: 6, amp: 6 }], [1.3, 20, "palms", { seed: 3 }]],
  "CRYSTAL CAVE": [[1, 34, "crystals", { seed: 5, cols: [[120, 230, 255], [200, 140, 255], [255, 140, 220]] }]],
  "BLOCK PLAZA":  [[1, 36, "city", { seed: 4, min: 8, max: 30, win: [[170, 210, 240], [230, 240, 250]], lit: 0.5 }]],
  "STAR DONUT":   [[1, 34, "crystals", { seed: 9, cols: [[150, 170, 255], [255, 200, 255], [120, 255, 230]] }]],
  "PHANTOM PIER": [[1, 30, "spooky", { seed: 23, col: [62, 40, 96] }]],
  "FROST FIELDS": [[1, 42, "mountains", { seed: 77, base: 14, amp: 11, capAt: 10 }], [1.25, 20, "pines", { seed: 31, tip: [240, 246, 255] }]],
  "COWBELL FIELDS": [[1, 30, "mountains", { seed: 33, base: 6, amp: 5, cap: 0 }], [1.25, 20, "farm", { seed: 14 }]],
  "BARNYARD RUN": [[1, 26, "mountains", { seed: 21, base: 5, amp: 4, cap: 0 }], [1.25, 22, "farm", { seed: 9 }]],
  "AUTUMN ACRES": [[1, 30, "mountains", { seed: 13 }], [1.25, 20, "blobs", { seed: 7 }]],
  "CHERRY HILLS": [[1, 46, "mountains", { seed: 17, base: 6, amp: 4 }], [1.25, 20, "blobs", { seed: 8, min: 3, max: 5 }]],
  "JUNGLE RUINS": [[1, 34, "temples", { seed: 3 }], [1.25, 20, "blobs", { seed: 11, min: 4, max: 7 }]],
  "MOON BASE":    [[1, 48, "moon", { seed: 6 }]],
  "RAINY RIDGE":  [[1, 34, "mountains", { seed: 23, base: 12, amp: 8 }], [1.25, 20, "pines", { seed: 9 }]],
  "FIGURE EIGHT": [[1, 30, "mountains", { seed: 29, base: 8, amp: 5 }], [1.25, 20, "pines", { seed: 31, min: 4, max: 9 }]],
  "DIRT DERBY":   [[1, 24, "mountains", { seed: 7, base: 6, amp: 4, cap: 0 }], [1.25, 22, "farm", { seed: 5 }]],
  "GHOST WALK":   [[1, 30, "spooky", { seed: 5 }]],
  "SAVANNA RUN":  [[1, 26, "mountains", { seed: 41, base: 6, amp: 5, cap: 0 }], [1.25, 16, "blobs", { seed: 13, min: 2, max: 4, col: [96, 104, 44] }]],
  "CANYON RUSH":  [[1, 34, "mesas", { seed: 7 }], [1.3, 14, "dunes", { seed: 6 }]],
  "PIRATE COVE":  [[1, 26, "mountains", { seed: 44, base: 6, amp: 6, cap: 0 }], [1.3, 20, "palms", { seed: 5 }]],
  "CASTLE ROAD":  [[1, 34, "mountains", { seed: 47 }], [1.25, 28, "castle", { col: [112, 110, 122] }]],
  "CANDY LANE":   [[1, 30, "mountains", { seed: 52, base: 10, amp: 7 }], [1.25, 18, "blobs", { seed: 9, min: 3, max: 6, col: [255, 170, 214] }]],
  "MUSHROOM GROVE": [[1, 30, "mountains", { seed: 55, base: 8, amp: 6, cap: 0 }], [1.25, 20, "blobs", { seed: 15, min: 4, max: 8 }]],
  "TOXIC WORKS":  [[1, 40, "city", { seed: 33, min: 10, max: 30, win: [[180, 230, 90], [230, 220, 120]], lit: 0.2 }],
                   [1.3, 16, "city", { seed: 34, min: 4, max: 12, col: [26, 30, 28], win: [[120, 230, 60]], lit: 0.15 }]],
  "BAMBOO GROVE": [[1, 40, "mountains", { seed: 61, base: 14, amp: 9 }], [1.25, 22, "pines", { seed: 23, min: 6, max: 14 }]],
  "TEMPLE GARDEN": [[1, 36, "mountains", { seed: 63, base: 10, amp: 8 }], [1.25, 26, "temples", { seed: 6 }]],
  "BAYOU":        [[1, 22, "mountains", { seed: 65, base: 4, amp: 3, cap: 0 }], [1.25, 20, "blobs", { seed: 17, min: 4, max: 8 }]],
  "RUNWAY RUSH":  [[1, 30, "mountains", { seed: 98, base: 6, amp: 4 }], [1.3, 20, "city", { seed: 99, min: 8, max: 26, win: [[200, 210, 230]], lit: 0.3 }]],
  "DUSTY MINE":   [[1, 40, "mountains", { seed: 95, base: 14, amp: 10, cap: 0 }], [1.25, 24, "mountains", { seed: 96, base: 6, amp: 6, cap: 0 }]],
  "PEBBLE PARK":  [[1, 24, "mountains", { seed: 97, base: 6, amp: 4 }], [1.15, 28, "coaster", { seed: 41 }], [1.3, 14, "pines", { seed: 9, min: 2, max: 5 }]],
  "FAIRGROUND":   [[1, 26, "mountains", { seed: 67, base: 6, amp: 5, cap: 0 }], [1.25, 22, "stands", { seed: 3 }]],
  "AURORA TUNDRA": [[1, 36, "mountains", { seed: 69, base: 12, amp: 8, capAt: 10 }], [1.25, 20, "pines", { seed: 25, tip: [230, 240, 255] }]],
  "ROOFTOP RUN":  [[1, 44, "city", { seed: 71, min: 14, max: 40, win: [[255, 220, 120], [150, 200, 255]], lit: 0.4, spire: 1 }],
                   [1.3, 20, "city", { seed: 72, min: 6, max: 18, col: [20, 16, 40], win: [[255, 200, 90]], lit: 0.25 }]],
  "ORBIT STATION": [[1, 48, "moon", { seed: 9 }]],
  "VOLCANO PEAK": [[1, 46, "mountains", { seed: 73, base: 10, amp: 6, cap: 0 }]],
  "GLACIER PASS": [[1, 44, "mountains", { seed: 59, base: 16, amp: 10, capAt: 12 }], [1.25, 20, "pines", { seed: 21, tip: [240, 246, 255] }]]
};
// colours come from the track's own palette unless the style says otherwise
function buildBackdrop(th) {
  var spec = BACKDROPS[th.name];
  if (!spec) { return null; }
  var far = th.far, near = th.near, layers = [];
  spec.forEach(function (sp, n) {
    var o = {}, k;
    for (k in sp[3]) { o[k] = sp[3][k]; }
    var L = new BLayer(sp[0], sp[1]);
    if (!o.col) {
      o.col = n === 0 ? far : mix(far, near, 0.6);
      if (sp[2] === "pines" || sp[2] === "blobs") {
        o.col = th.name === "CHERRY HILLS" ? [236, 150, 186] : th.name === "AUTUMN ACRES" ? [214, 110, 44] : mix(near, [20, 50, 30], 0.35);
      }
      if (sp[2] === "castle") { o.col = [58, 30, 34]; }
      if (sp[2] === "spooky") { o.col = [26, 20, 44]; }
      if (sp[2] === "temples") { o.col = mix(far, [120, 110, 90], 0.5); }
      if (sp[2] === "city" && n === 0) { o.col = mix(far, [0, 0, 0], 0.3); }
      if (sp[2] === "moon") { o.col = [120, 120, 130]; }
      if (sp[2] === "palms") { o.col = [40, 120, 70]; o.land = [200, 180, 120]; o.trunk = [110, 80, 50]; }
      if (sp[2] === "stands") { o.col = [150, 150, 170]; }
      if (sp[2] === "farm") { o.col = [150, 170, 80]; }
    }
    if (sp[2] === "mountains" && o.cap === undefined) { o.cap = th.cap; }
    if (o.cap === 0) { o.cap = null; }
    if (sp[2] === "crystals" && !o.ground) { o.ground = shade(far, 0.6); }
    BD[sp[2]](L, o);
    if ((th.name === "LAVA KEEP" || th.name === "VOLCANO PEAK") && n === 0) {
      BD.peak(L, { at: 300, w: 40, h: 40, col: [70, 30, 28], crater: true, lava: true });
    }
    if (th.name === "CHERRY HILLS" && n === 0) {
      BD.peak(L, { at: 420, w: 52, h: 44, col: [130, 150, 200], cap: [250, 252, 255] });
    }
    layers.push(L);
  });
  return layers;
}
