// ---- more karts: voxel models (x forward, y right, z up; half-unit cells).
// Extra palette letters (see kartPalette): A banana yellow, F banana dark,
// L sausage, I bun, J bun dark, T chrome, U tread, X white.
function vxModel(build) {
  var v = [];
  var T = {
    box: function (x0, x1, y0, y1, z0, z1, c) {
      var sw;
      if (x0 > x1) { sw = x0; x0 = x1; x1 = sw; }
      if (y0 > y1) { sw = y0; y0 = y1; y1 = sw; }
      if (z0 > z1) { sw = z0; z0 = z1; z1 = sw; }
      for (var x = x0; x <= x1; x += 0.5) { for (var y = y0; y <= y1; y += 0.5) { for (var z = z0; z <= z1; z += 0.5) { v.push([x, y, z, c]); } } }
    },
    ball: function (cx, cy, cz, rx, ry, rz, c) {
      for (var x = cx - rx; x <= cx + rx; x += 0.5) {
        for (var y = cy - ry; y <= cy + ry; y += 0.5) {
          for (var z = cz - rz; z <= cz + rz; z += 0.5) {
            var d = (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) + (z - cz) * (z - cz) / (rz * rz);
            if (d <= 1) { v.push([x, y, z, typeof c === "function" ? c(x, y, z) : c]); }
          }
        }
      }
    },
    wheel: function (cx, cy, r, w, hub, tread) {         // tyre seen side-on, as wide as w
      for (var x = cx - r; x <= cx + r; x += 0.5) {
        for (var z = 0; z <= 2 * r; z += 0.5) {
          var d = Math.hypot(x - cx, z - r);
          if (d > r + 0.05) { continue; }
          for (var y = cy - w / 2; y <= cy + w / 2; y += 0.5) {
            var c = d > r - 0.7 ? (tread && (Math.round((x + z) * 2) % 2) ? "U" : "K") : d < r * 0.45 ? hub || "G" : "K";
            v.push([x, y, z, c]);
          }
        }
      }
    },
    driver: function (x0, z0, y0) {                       // body, arms and a helmet (H/V/S lean)
      y0 = y0 || 0;
      T.box(x0 - 1, x0 + 1, y0 - 2, y0 + 2, z0, z0 + 2.5, "W");
      T.box(x0 + 1, x0 + 3, y0 - 2.5, y0 - 2, z0 + 1.5, z0 + 2, "W"); T.box(x0 + 1, x0 + 3, y0 + 2, y0 + 2.5, z0 + 1.5, z0 + 2, "W");
      for (var x = x0 - 2.5; x <= x0 + 2.5; x += 0.5) {
        for (var y = y0 - 2.5; y <= y0 + 2.5; y += 0.5) {
          for (var z = z0 + 2; z <= z0 + 7; z += 0.5) {
            var dx = x - x0, dy = y - y0, dz = z - (z0 + 4.5);
            if (dx * dx + dy * dy + dz * dz <= 2.4 * 2.4) {
              var c = "H";
              if (dx > 1.1 && dz > -0.8 && dz < 0.8) { c = "V"; } else if (Math.abs(dy) < 0.6 && dz > 1.2) { c = "S"; }
              v.push([x, y, z, c]);
            }
          }
        }
      }
    }
  };
  build(T);
  var seen = {}, out = [];                                 // one voxel per cell (later shapes win)
  for (var i = v.length - 1; i >= 0; i--) {
    var rs = function (n) { return (n < 0 ? -1 : 1) * Math.round(Math.abs(n) * 2) / 2; };   // same both sides
    var q = [rs(v[i][0]), rs(v[i][1]), rs(v[i][2]), v[i][3]];
    var key = q[0] + "," + q[1] + "," + q[2];
    if (!seen[key]) { seen[key] = 1; out.push(q); }
  }
  return out;
}
var NEW_KART_VOX = {
  // four wheeler: chunky knobbly tyres, racks front and back, sit up on top
  atv: vxModel(function (T) {
    var s;
    for (s = -1; s <= 1; s += 2) {
      T.wheel(4.5, s * 5, 2.8, 2.5, "B", true); T.wheel(-4.5, s * 5, 2.8, 2.5, "B", true);
      T.box(2, 7, s * 3.5, s * 6.5, 5.5, 6, "B"); T.box(-7, -2, s * 3.5, s * 6.5, 5.5, 6, "B");   // fenders
    }
    T.box(-5, 5, -3, 3, 3, 5.5, "B");                      // body
    T.box(-5, -1, -2, 2, 5.5, 6.5, "K");                   // seat
    T.box(5, 7, -3, 3, 6, 6.5, "G"); T.box(-8, -6, -3, 3, 6, 6.5, "G");   // racks
    T.box(7, 7.5, -2, 2, 3.5, 5, "Y");                     // headlight
    T.box(2.5, 3, -4, 4, 8, 8.5, "G");                     // handlebar
    T.driver(-1.5, 6.5);
  }),
  // low rider hot rod: long and low, chrome engine poking out of the bonnet
  hotrod: vxModel(function (T) {
    var s;
    for (s = -1; s <= 1; s += 2) {
      T.wheel(5.5, s * 4, 1.6, 1.5, "T"); T.wheel(-5.5, s * 4.25, 2.2, 2, "T");
      T.box(5.5, 7.5, s * 2.5, s * 3, 2.5, 4.5, "T");      // exhaust stacks
    }
    T.box(-8.5, 8.5, -3.5, 3.5, 0.5, 2.5, "B");            // long low body
    T.box(-8.5, -6.5, -3.5, 3.5, 2.5, 3, "D");             // trunk
    T.box(3.5, 7.5, -2, 2, 2.5, 4, "T");                   // chrome engine
    T.box(8.5, 9, -3.5, 3.5, 0.5, 1.5, "T");               // bumper
    T.box(2, 2.5, -3, 3, 2.5, 4.5, "C");                   // chopped windscreen
    T.box(-2, 2, -3, 3, 2.5, 2.5, "D");                    // flames painted along the sides
    for (s = -1; s <= 1; s += 2) { for (var x = 1; x <= 8; x += 1) { T.box(x, x + 0.5, s * 3.5, s * 3.5, 1, 1 + (x % 3) * 0.5, x % 2 ? "R" : "Y"); } }
    T.driver(-2.5, 2);
  }),
  // cloud: a puffy little cloud, no wheels at all
  cloud: vxModel(function (T) {
    T.ball(0, 0, 3, 6.5, 4.5, 2.6, "X");
    T.ball(3.5, -2.5, 4, 3, 2.5, 2.4, "X"); T.ball(3.5, 2.5, 4, 3, 2.5, 2.4, "X");
    T.ball(-4, -2.5, 4, 3, 2.5, 2.2, "E"); T.ball(-4, 2.5, 4, 3, 2.5, 2.2, "E");
    T.ball(0, 0, 1.2, 5, 3.5, 1.2, "C");                   // blue shade underneath
    T.box(-1, 1, -1.5, 1.5, 5, 6, "B");                    // little seat (racer colour)
    T.driver(-0.5, 5.5);
  }),
  // hot dog: a sausage in a bun, mustard on top
  hotdog: vxModel(function (T) {
    var s;
    for (s = -1; s <= 1; s += 2) { T.wheel(4.5, s * 4.25, 1.4, 1, "G"); T.wheel(-4.5, s * 4.25, 1.4, 1, "G"); }
    T.ball(0, -2.6, 2.6, 7.5, 1.6, 2.2, function (x, y, z) { return z > 3.5 ? "I" : "J"; });
    T.ball(0, 2.6, 2.6, 7.5, 1.6, 2.2, function (x, y, z) { return z > 3.5 ? "I" : "J"; });
    T.ball(0, 0, 3.2, 9, 1.6, 1.6, "L");                   // sausage, longer than the bun
    for (var x = -7; x <= 7; x += 0.5) { T.box(x, x, Math.sin(x * 1.6) * 0.8, Math.sin(x * 1.6) * 0.8, 4.8, 4.8, "Y"); }
    T.box(-2, 0, -1.5, 1.5, 4.5, 5, "B");                  // seat in the racer's colour
    T.driver(-1, 4.8);
  }),
  // banana: a curved banana with brown tips
  banana: vxModel(function (T) {
    var s;
    for (s = -1; s <= 1; s += 2) { T.wheel(4, s * 3.75, 1.4, 1, "G"); T.wheel(-4, s * 3.75, 1.4, 1, "G"); }
    for (var x = -9; x <= 9; x += 0.5) {
      var cz = 2.4 + (x / 9) * (x / 9) * 3.2, r = 2.3 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 9.5, 2)));
      for (var y = -r; y <= r; y += 0.5) {
        for (var z = cz - r; z <= cz + r; z += 0.5) {
          if (y * y + (z - cz) * (z - cz) > r * r) { continue; }
          var c = Math.abs(x) > 8 ? "M" : (z - cz > r * 0.3 ? "A" : (Math.abs(y) > r * 0.7 ? "F" : "A"));
          T.box(x, x, y, y, z, z, c);
        }
      }
    }
    T.box(-2, 0.5, -1.5, 1.5, 3.5, 4.5, "B");              // cut-out seat
    T.driver(-1, 4);
  }),
  // tea cup: a cup on its saucer, handle on the side
  teacup: vxModel(function (T) {
    for (var x = -6; x <= 6; x += 0.5) {
      for (var y = -6; y <= 6; y += 0.5) {
        var d = Math.hypot(x, y);
        if (d <= 6) { T.box(x, x, y, y, 0.5, d > 5 ? 1 : 0.5, "E"); }
        for (var z = 1; z <= 5.5; z += 0.5) {
          var rr = 3.4 + (z - 1) * 0.28;
          if (d <= rr && d > rr - 0.8) { T.box(x, x, y, y, z, z, z > 3.2 && z < 4.2 ? "B" : "X"); }
        }
        if (d < 3.6) { T.box(x, x, y, y, 1, 1, "X"); }
      }
    }
    for (var a = 0; a < 12; a++) {                         // the handle, round on the right side
      var an = a / 11 * Math.PI;
      T.box(-0.5, 0.5, 5 + Math.sin(an) * 1.6, 5 + Math.sin(an) * 1.6, 3.4 + Math.cos(an) * 1.4, 3.4 + Math.cos(an) * 1.4, "X");
    }
    T.driver(-0.5, 2.5);
  }),
  // old-school F1: a cigar-shaped car, big bare wheels, open cockpit, a number on the nose
  f1: vxModel(function (T) {
    // a 1960s grand prix car: cigar body, blunt round nose with an oval
    // mouth, a stripe down the middle, number on the nose, no wings
    var s;
    for (s = -1; s <= 1; s += 2) { T.wheel(-5, s * 4.75, 2.6, 2.5, "G"); T.wheel(4.5, s * 4.5, 2.2, 2, "G"); }
    for (var x = -8.5; x <= 10; x += 0.5) {
      var r = x > 6 ? 2.3 - (x - 6) * 0.14 : x < -5 ? 2.3 - (-5 - x) * 0.3 : 2.3;
      if (x > 9) { r -= (x - 9) * 0.5; }                                     // rounded off, not pointy
      T.ball(x, 0, 2.5, 0.5, Math.max(0.8, r), Math.max(0.8, r) * 0.9, function (px, py, pz) {
        return Math.abs(py) < 0.6 && pz > 3.4 ? "X" : "B";                   // white stripe on top
      });
    }
    T.box(10, 10.5, -1, 1, 1.5, 3, "K");                   // the oval mouth
    T.box(10, 10.5, -0.5, 0.5, 1, 3.5, "K");
    T.ball(7.5, 0, 3.6, 1.1, 1.1, 0.5, "X");               // number roundel on the nose
    T.box(7.5, 7.5, -0.5, 0.5, 4, 4, "K");
    T.box(-3, 1.5, -1.6, 1.6, 4.5, 4.5, "K");              // cockpit opening
    T.box(1.5, 2, -1.5, 1.5, 4.5, 5.5, "C");               // little screen
    T.box(-6, -4.5, -2, 2, 3.5, 4.5, "T");                 // engine + exhausts out the back
    T.box(-8.5, -6, -2.5, -2, 3, 3.5, "T"); T.box(-8.5, -6, 2, 2.5, 3, 3.5, "T");
    T.driver(-1.5, 3.2);
  })
};
for (var nkm in NEW_KART_VOX) { MODELS[nkm] = { vox: NEW_KART_VOX[nkm], top: voxTop(NEW_KART_VOX[nkm]) }; }

// ---- trick frames: a kart sprite turned in the picture (barrel roll / flip
// side-on), or upside down (a flip from behind). Cached per sprite.
var TURN_CACHE = new Map(), VFLIP_CACHE = new Map();
function turnedSprite(spr, step) {
  step = ((step % 16) + 16) % 16;
  if (!step) { return spr; }
  var arr = TURN_CACHE.get(spr);
  if (!arr) { arr = []; TURN_CACHE.set(spr, arr); }
  if (!arr[step]) { var r = rotSprite(spr, step / 16 * TAU); r.s = spr.s; arr[step] = r; }
  return arr[step];
}
function vflipSprite(spr) {
  var f = VFLIP_CACHE.get(spr);
  if (f) { return f; }
  var px = new Uint32Array(spr.w * spr.h), a = new Uint8Array(spr.w * spr.h);
  for (var y = 0; y < spr.h; y++) {
    for (var x = 0; x < spr.w; x++) { px[y * spr.w + x] = spr.px[(spr.h - 1 - y) * spr.w + x]; a[y * spr.w + x] = spr.a[(spr.h - 1 - y) * spr.w + x]; }
  }
  f = { w: spr.w, h: spr.h, px: px, a: a, s: spr.s };
  VFLIP_CACHE.set(spr, f);
  return f;
}
