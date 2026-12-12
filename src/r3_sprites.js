// ------------------------------------------------------------ sprites
function sprite(rows, pal) {
  var h = rows.length, w = 0, i, x, y;
  for (i = 0; i < h; i++) { w = Math.max(w, rows[i].length); }
  var px = new Uint32Array(w * h), a = new Uint8Array(w * h);
  for (y = 0; y < h; y++) {
    for (x = 0; x < rows[y].length; x++) {
      var c = rows[y].charAt(x);
      if (c !== ".") { px[y * w + x] = pk(pal[c]); a[y * w + x] = 1; }
    }
  }
  return { w: w, h: h, px: px, a: a };
}
// Karts are a tiny 3D voxel model (our own kart + helmeted driver),
// pre-rendered from 64 angles with a dark outline, like the
// pre-rendered rotation sheets of 16-bit racers. Units: 1 = 1 sprite pixel.
// x = forward, y = right, z = up.
var KART_FRAMES = 64, KSPR_W = 24, KSPR_H = 18, KGX = 12, KGY = 13;
var KART_VOXELS = (function () {
  var v = [];
  function box(x0, x1, y0, y1, z0, z1, c) {
    for (var x = x0; x <= x1; x += 0.5) {
      for (var y = y0; y <= y1; y += 0.5) {
        for (var z = z0; z <= z1; z += 0.5) { v.push([x, y, z, c]); }
      }
    }
  }
  var s;
  for (s = -1; s <= 1; s += 2) {
    box(-7, -3.5, s > 0 ? 4.5 : -7, s > 0 ? 7 : -4.5, 0, 3.5, "K");  // rear tyres
    box(-5.5, -5, s > 0 ? 7 : -7, s > 0 ? 7 : -7, 1.5, 2, "G");      // hubs
    box(3.5, 6, s > 0 ? 4 : -6, s > 0 ? 6 : -4, 0, 2.5, "K");         // front tyres
    box(-3, 3, s > 0 ? 3.5 : -4.5, s > 0 ? 4.5 : -3.5, 1.5, 3, "B");  // side pods
    box(-1, 2, s > 0 ? 1.5 : -2.5, s > 0 ? 2.5 : -1.5, 3.5, 4.5, "W"); // arms
    box(-8, -8, s > 0 ? 2.5 : -3.5, s > 0 ? 3.5 : -2.5, 2, 2.5, "R"); // tail lights
    box(-8, -7.5, s > 0 ? 1.5 : -2.5, s > 0 ? 2 : -2, 2.5, 3, "G");   // exhausts
  }
  box(-6, 6.5, -4, 4, 1, 1.5, "D");          // floor pan
  box(3, 7.5, -2.5, 2.5, 1.5, 2.5, "B");     // nose
  box(7.5, 8, -4, 4, 0.5, 1, "G");           // front bumper
  box(-7.5, -6, -3.5, 3.5, 1, 3, "D");       // engine block
  box(-4.5, -3, -2, 2, 1.5, 5, "D");         // seat back
  box(2, 2.5, -1.5, 1.5, 3.5, 4, "K");       // steering wheel
  box(-2, 3, -1.5, 1.5, 1.5, 2.5, "W");      // legs
  box(-3, -1, -2, 2, 2.5, 5, "W");           // torso
  // helmet: a voxel ball with a dark visor and a stripe on top
  for (var x = -4.5; x <= 0.5; x += 0.5) {
    for (var y = -2.5; y <= 2.5; y += 0.5) {
      for (var z = 4.5; z <= 9.5; z += 0.5) {
        var dx = x + 2, dz = z - 7;
        if (dx * dx + y * y + dz * dz <= 2.45 * 2.45) {
          var c = "H";
          if (x > -0.9 && z > 6.2 && z < 7.8) { c = "V"; }
          else if (Math.abs(y) < 0.6 && z > 8.2) { c = "S"; }
          v.push([x, y, z, c]);
        }
      }
    }
  }
  return v;
})();
function voxTop(V) {                  // is each voxel's top face visible?
  var set = {}, i, out = [];
  for (i = 0; i < V.length; i++) { set[V[i][0] + "," + V[i][1] + "," + V[i][2]] = 1; }
  for (i = 0; i < V.length; i++) { out.push(!set[V[i][0] + "," + V[i][1] + "," + (V[i][2] + 0.5)]); }
  return out;
}
var KART_TOP = voxTop(KART_VOXELS);
// TRYING OUT (Blaze): a finer kart for the double-resolution frames (blocks a quarter of a pixel), built the way
// the old 16-bit racers' rotating karts read: a big driver (about half the height), big round tyres with gold hubs,
// a low wide kart, a chrome engine and pipes at the back, a gold front bumper, a steering wheel with white gloves on it
var KART_HD_VOXELS = (function () {
  var v = [], st = 0.25, x, y, z;
  function put(x, y, z, c) { v.push([x, y, z, c]); }
  function box(x0, x1, y0, y1, z0, z1, c) { for (x = x0; x <= x1 + 1e-6; x += st) { for (y = y0; y <= y1 + 1e-6; y += st) { for (z = z0; z <= z1 + 1e-6; z += st) { put(x, y, z, c); } } } }
  function ball(cx, cy, cz, rx, ry, rz, fn) {
    for (x = cx - rx; x <= cx + rx; x += st) { for (y = cy - ry; y <= cy + ry; y += st) { for (z = cz - rz; z <= cz + rz; z += st) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz, d = dx * dx + dy * dy + dz * dz;
      if (d <= 1 && d > 0.55) { var c = fn(x, y, z, dx, dy, dz); if (c) { put(x, y, z, c); } }   // (a shell: the inside never shows)
    } } }
  }
  function wheel(cx, y0, y1, r, outer) {                 // a tyre round the y axis, a gold hub on the outside face
    for (x = cx - r; x <= cx + r; x += st) { for (z = 0; z <= 2 * r; z += st) {
      var dx = x - cx, dz = z - r, d = Math.hypot(dx, dz); if (d > r) { continue; }
      for (y = y0; y <= y1 + 1e-6; y += st) {
        var face = Math.abs(y - outer) < st * 0.6, edge = d > r - st * 1.6;
        if (!edge && !face && Math.abs(y - (y0 + y1) / 2) > st) { continue; }
        put(x, y, z, face && d < r * 0.45 ? "A" : face && d < r * 0.55 ? "F" : "K");
      }
    } }
  }
  for (var sd = -1; sd <= 1; sd += 2) {
    wheel(-5.2, sd > 0 ? 4.6 : -7.2, sd > 0 ? 7.2 : -4.6, 2.5, sd * 7.2);    // rear: big
    wheel(4.6, sd > 0 ? 4.0 : -6.0, sd > 0 ? 6.0 : -4.0, 1.9, sd * 6.0);     // front: smaller
    box(-3.5, 2.5, sd > 0 ? 3.0 : -4.2, sd > 0 ? 4.2 : -3.0, 1.0, 2.4, "B");     // side pods
    box(-8.2, -7.4, sd > 0 ? 1.6 : -2.4, sd > 0 ? 2.4 : -1.6, 2.6, 3.4, "T");    // exhaust pipes
    box(-8.6, -8.2, sd > 0 ? 1.6 : -2.4, sd > 0 ? 2.4 : -1.6, 2.6, 3.4, "U");    //  (their dark ends)
    box(-1.0, 1.8, sd > 0 ? 1.4 : -2.2, sd > 0 ? 2.2 : -1.4, 3.4, 4.2, "D");    // arms
    box(1.6, 2.4, sd > 0 ? 0.9 : -1.7, sd > 0 ? 1.7 : -0.9, 3.6, 4.6, "X");     // gloves on the wheel
  }
  box(-6.5, 6.5, -3.2, 3.2, 0.6, 1.0, "D");      // floor pan
  box(2.5, 7.2, -2.2, 2.2, 1.0, 2.2, "B");       // nose
  box(5.5, 7.0, -1.6, 1.6, 2.2, 2.6, "B");       //  (its top)
  box(7.4, 8.0, -3.8, 3.8, 0.6, 1.2, "A");       // gold front bumper
  box(7.0, 7.3, -0.8, 0.8, 1.4, 2.2, "X");       // number plate
  box(-7.6, -5.6, -2.8, 2.8, 1.0, 3.2, "G");     // the engine (grey metal; the pipes are the bright chrome)
  box(-7.2, -6.0, -2.0, 2.0, 3.2, 3.8, "U");     //  (its top)
  box(-4.4, -3.0, -2.2, 2.2, 1.2, 5.0, "U");     // seat back
  box(2.0, 2.4, -1.4, 1.4, 4.0, 4.4, "K");       // steering wheel
  box(-2.8, -0.6, -1.9, 1.9, 2.2, 5.6, "D");     // body (driving suit)
  box(-1.0, 2.0, -1.5, 1.5, 1.2, 2.2, "D");      // legs
  // the head: a big helmet in the kart's colour, a white stripe over the top, a dark visor with a glint
  ball(-1.4, 0, 8.0, 2.9, 2.7, 2.6, function (x, y, z, dx, dy, dz) {
    if (dx > 0.35 && dz > -0.35 && dz < 0.42) { return dx > 0.55 && dz > 0.12 && dy < -0.15 && dy > -0.45 ? "X" : "V"; }
    if (Math.abs(dy) < 0.2 && dz > 0.3) { return "S"; }
    return "B";
  });
  return v;
})();
var KART_HD_TOP = voxTop(KART_HD_VOXELS);
// the motorbike: two big wheels, a tank, a fork, and a rider tucked over it
var BIKE_VOXELS = (function () {
  var v = [], x, y, z;
  function box(x0, x1, y0, y1, z0, z1, c) {
    for (x = x0; x <= x1; x += 0.5) {
      for (y = y0; y <= y1; y += 0.5) {
        for (z = z0; z <= z1; z += 0.5) { v.push([x, y, z, c]); }
      }
    }
  }
  function wheel(cx) {                     // a disc stood on its edge
    for (x = cx - 3; x <= cx + 3; x += 0.5) {
      for (z = 0; z <= 6; z += 0.5) {
        var d = Math.hypot(x - cx, z - 3);
        if (d > 3) { continue; }
        for (y = -1; y <= 1; y += 0.5) {
          v.push([x, y, z, d > 2 ? "K" : d > 0.8 ? (Math.abs(y) > 0.6 ? "G" : "K") : "W"]);
        }
      }
    }
  }
  wheel(-5); wheel(5.5);
  box(-3, 3.5, -1, 1, 3, 4.5, "D");            // frame / engine
  box(-1, 3, -1.5, 1.5, 4.5, 6, "B");          // fuel tank
  box(-4.5, -1, -1, 1, 4.5, 5, "K");           // seat
  box(-6.5, -4, -1, 1, 5, 5.5, "B");           // tail
  box(-7, -7, -0.5, 0.5, 5, 5.5, "R");         // tail light
  box(-5, -1, 1.5, 2, 2, 2.5, "G");            // exhaust
  for (z = 3; z <= 7.5; z += 0.5) {            // front fork, raked back
    var fx = 5.5 - (z - 3) * 0.45;
    box(fx, fx, -1.5, -1.5, z, z, "G"); box(fx, fx, 1.5, 1.5, z, z, "G");
  }
  box(3, 4.5, -1.5, 1.5, 6.5, 7.5, "B");       // front cowl
  box(3.5, 4.5, -0.5, 0.5, 7.5, 8, "V");       // little screen
  box(2.5, 3, -3, 3, 7.5, 8, "K");             // handlebars
  box(-2.5, 0.5, -1.5, 1.5, 5, 6, "W");        // thighs
  box(-1.5, -0.5, -2, 2, 2.5, 5, "W");         // legs down to the pegs
  box(-2.5, 1, -1.5, 1.5, 6, 8.5, "W");        // torso, leaning forward
  box(0.5, 2.5, -2.5, 2.5, 7.5, 8, "W");       // arms
  for (x = -3; x <= 3; x += 0.5) {             // helmet
    for (y = -2.5; y <= 2.5; y += 0.5) {
      for (z = 8; z <= 13; z += 0.5) {
        var dx = x - 0.2, dz = z - 10.3;
        if (dx * dx + y * y + dz * dz <= 2.3 * 2.3) {
          var c = "H";
          if (x > 1.2 && z > 9.6 && z < 11) { c = "V"; }
          else if (Math.abs(y) < 0.6 && z > 11.6) { c = "S"; }
          v.push([x, y, z, c]);
        }
      }
    }
  }
  // shrink to fit the sprite box (the rider sits taller than a kart driver)
  return v.map(function (p) { return [p[0] * 0.8, p[1] * 0.9, p[2] * 0.8, p[3]]; });
})();
var BIKE_TOP = (function () {           // top faces, on the unscaled 0.5 grid
  var set = {}, i, out = [], V = BIKE_VOXELS;
  for (i = 0; i < V.length; i++) { set[Math.round(V[i][0] / 0.4) + "," + Math.round(V[i][1] / 0.45) + "," + Math.round(V[i][2] / 0.4)] = 1; }
  for (i = 0; i < V.length; i++) { out.push(!set[Math.round(V[i][0] / 0.4) + "," + Math.round(V[i][1] / 0.45) + "," + (Math.round(V[i][2] / 0.4) + 1)]); }
  return out;
})();
// the pop-up roadster: a low open two-seater; its headlights flip up
function roadsterVoxels(up) {
  var v = [], x, y, z, s;
  function box(x0, x1, y0, y1, z0, z1, c) {
    for (x = x0; x <= x1; x += 0.5) {
      for (y = y0; y <= y1; y += 0.5) {
        for (z = z0; z <= z1; z += 0.5) { v.push([x, y, z, c]); }
      }
    }
  }
  function wheel(cx, cy) {
    for (x = cx - 2; x <= cx + 2; x += 0.5) {
      for (z = 0; z <= 4; z += 0.5) {
        var d = Math.hypot(x - cx, z - 2);
        if (d > 2.05) { continue; }
        for (y = cy - 0.75; y <= cy + 0.75; y += 0.5) {
          v.push([x, y, z, d > 1.3 ? "K" : (Math.abs(y) > Math.abs(cy) ? "G" : "K")]);
        }
      }
    }
  }
  for (s = -1; s <= 1; s += 2) {
    wheel(4.5, s * 4.75); wheel(-4.5, s * 4.75);
    box(-4.5, 4.5, s > 0 ? 3.5 : -4, s > 0 ? 4 : -3.5, 3, 3.5, "B");        // door tops
    box(-8, -7.5, s > 0 ? 1.5 : -3.5, s > 0 ? 3.5 : -1.5, 2.5, 3, "R");      // tail lights
    box(-7.5, -7.5, s > 0 ? 1 : -1.5, s > 0 ? 1.5 : -1, 1, 1.5, "G");       // twin pipes
    // pop-up headlights: flush and shut, or flipped up with the lamps lit
    if (up) {
      box(5, 6, s > 0 ? 1.5 : -3, s > 0 ? 3 : -1.5, 3.5, 5, "B");
      box(6.5, 6.5, s > 0 ? 1.5 : -3, s > 0 ? 3 : -1.5, 3.5, 5, "Y");
    } else {
      box(5, 6.5, s > 0 ? 1.5 : -3, s > 0 ? 3 : -1.5, 3.5, 3.5, "D");
    }
  }
  box(-7.5, 7.5, -4, 4, 1, 3, "B");            // body
  box(-7, 7, -3.5, 3.5, 0.5, 0.5, "D");        // sills / floor
  box(2.5, 7, -3.5, 3.5, 3, 3, "B");           // long bonnet
  box(7.5, 8.5, -3, 3, 1, 2.5, "B");           // rounded nose
  box(8.5, 8.5, -2, 2, 1, 1.5, "K");           // small grille slot
  box(-7, -4.5, -3.5, 3.5, 3, 3.5, "B");       // rear deck
  box(-7.5, -7, -3.5, 3.5, 3.5, 3.5, "D");     // little ducktail lip
  box(-4.5, 2, -3.5, 3.5, 2, 2, "D");          // cockpit tub
  box(2, 2.5, -3.5, 3.5, 3.5, 5, "C");         // windscreen
  box(2, 2.5, -4, -3.5, 3.5, 5.5, "K"); box(2, 2.5, 3.5, 4, 3.5, 5.5, "K");   // screen posts
  box(2, 2.5, -4, 4, 5.5, 5.5, "K");           // screen top rail
  // two seats: driver on the left; the empty right seat has a tall padded
  // headrest the same size as the helmet, so the car looks level from behind
  box(-4.5, -3.5, 0.5, 3, 2.5, 4.5, "K");      // passenger seat
  box(-4.5, -3.5, -3, -0.5, 2.5, 4.5, "K");    // driver seat
  for (x = -5; x <= -3; x += 0.5) {            // passenger headrest
    for (y = -1; y <= 4; y += 0.5) {
      for (z = 4.5; z <= 9.5; z += 0.5) {
        var hy = y - 1.5, hz = (z - 6.3) * 1.15, hx = (x + 4) / 1.1;
        if (hx * hx + hy * hy + hz * hz <= 2.3 * 2.3) { v.push([x, y, z, z > 7.6 ? "G" : "K"]); }
      }
    }
  }
  box(-3.5, -1, -2.5, -0.5, 2.5, 5, "W");      // driver body
  box(-1, 1.5, -2.5, -0.5, 2.5, 3, "W");       // legs
  box(-1, 1.5, -3, -2.5, 4, 4.5, "W"); box(-1, 1.5, -0.5, 0, 4, 4.5, "W");   // arms
  box(1.5, 1.5, -2.5, -0.5, 4, 4.5, "K");      // steering wheel
  for (x = -5; x <= 0; x += 0.5) {             // helmet
    for (y = -4; y <= 1; y += 0.5) {
      for (z = 4.5; z <= 9.5; z += 0.5) {
        var dx = x + 2.3, dy = y + 1.5, dz = z - 7;
        if (dx * dx + dy * dy + dz * dz <= 2.3 * 2.3) {
          var c = "H";
          if (x > -1.2 && z > 6.2 && z < 7.8) { c = "V"; }
          else if (Math.abs(dy) < 0.6 && z > 8.2) { c = "S"; }
          v.push([x, y, z, c]);
        }
      }
    }
  }
  return v;
}
// horse and buggy: a trotting horse between two shafts, pulling a two-wheel
// buggy in the driver's colour. step 0/1 = the two halves of the trot
function buggyVoxels(step) {
  var v = [], x, y, z, s;
  function box(x0, x1, y0, y1, z0, z1, c) {
    for (x = x0; x <= x1; x += 0.5) {
      for (y = y0; y <= y1; y += 0.5) {
        for (z = z0; z <= z1; z += 0.5) { v.push([x, y, z, c]); }
      }
    }
  }
  function blob(cx, cy, cz, rx, ry, rz, col) {   // filled ellipsoid
    for (x = cx - rx; x <= cx + rx; x += 0.5) {
      for (y = cy - ry; y <= cy + ry; y += 0.5) {
        for (z = cz - rz; z <= cz + rz; z += 0.5) {
          var q = (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) + (z - cz) * (z - cz) / (rz * rz);
          if (q <= 1) { v.push([x, y, z, typeof col === "function" ? col(x, y, z, q) : col]); }
        }
      }
    }
  }
  function leg(lx, ly, fwd, sock) {           // jointed leg: upper swings, lower tucks
    for (z = 0; z <= 4.5; z += 0.5) {
      var knee = z < 2.2, off = fwd * (knee ? (2.2 - z) * 0.45 + 0.6 : (4.5 - z) * 0.26);
      var c = z < 0.6 ? "M" : (sock && z < 1.6) ? "E" : "N";
      box(lx + off, lx + off + 0.5, ly, ly + 0.5, z, z, c);
    }
  }
  // --- the horse (a bay: brown coat, black points, white socks and blaze)
  var a = step ? 1 : -1, hStart = v.length;
  leg(7.2, -1.25, a, true); leg(7.2, 0.75, -a, false);    // front legs
  leg(2.8, -1.25, -a, false); leg(2.8, 0.75, a, true);    // hind legs
  blob(5, 0, 5.4, 3.1, 1.45, 1.35, function (x, y, z) {   // barrel, lighter belly
    return z < 4.5 ? "P" : "N";
  });
  box(4.5, 5.5, -1.5, 1.5, 4.6, 6.6, "R");                // harness collar band
  box(4.5, 5.5, -1.6, 1.6, 6.6, 6.9, "Y");                // brass on top
  blob(7.4, 0, 5.8, 1.2, 1.3, 1.4, "N");                  // chest
  blob(2.6, 0, 5.6, 1.4, 1.4, 1.4, "N");                  // hindquarters
  for (var nz = 0; nz <= 6; nz++) {                       // arched neck rising forward
    var nx = 7.6 + nz * 0.32, zc = 6.4 + nz * 0.42;
    blob(nx, 0, zc, 0.75, 0.75, 0.75, "N");
    box(nx - 0.6, nx - 0.3, -0.25, 0.25, zc + 0.5, zc + 0.9, "M");   // mane along the crest
  }
  blob(10.4, 0, 9.2, 1.0, 0.75, 0.8, "N");                // head
  blob(11.4, 0, 8.6, 0.7, 0.6, 0.6, "P");                 // muzzle
  box(10.6, 11.6, -0.25, 0.25, 9.4, 9.9, "E");            // white blaze
  box(9.6, 9.9, -0.6, -0.6, 9.9, 10.9, "N"); box(9.6, 9.9, 0.6, 0.6, 9.9, 10.9, "N");   // ears
  box(10.5, 10.5, -0.9, -0.9, 9.3, 9.6, "K"); box(10.5, 10.5, 0.9, 0.9, 9.3, 9.6, "K");  // eyes
  box(10.2, 11.4, -0.85, -0.85, 8.7, 8.7, "M"); box(10.2, 11.4, 0.85, 0.85, 8.7, 8.7, "M");   // bridle
  box(11.8, 12, -0.25, 0.25, 8.3, 8.6, "M");              // nostrils
  for (var tz = 0; tz <= 5; tz++) {                       // tail, flowing and swishing
    var tx = 1.0 - tz * 0.25, sway = (step ? 0.5 : -0.5) * tz * 0.18;
    box(tx, tx + 0.5, -0.5 + sway, 0.5 + sway, 6.2 - tz * 0.55, 6.6 - tz * 0.55, "M");
  }
  // bigger horse, set further out ahead of the buggy on longer shafts
  for (var hi = hStart; hi < v.length; hi++) {
    var hv = v[hi];
    v[hi] = [(hv[0] - 5) * 1.15 + 9, hv[1] * 1.15, hv[2] * 1.15, hv[3]];
  }
  // --- shafts from the buggy to the horse's sides
  for (s = -1; s <= 1; s += 2) {               // long shafts out to the horse
    box(0, 10.5, s * 2, s * 2, 4.5, 4.5, "O");
    box(-0.5, 0, s * 2, s * 2, 4, 4.5, "O");
  }
  // --- the buggy
  for (s = -1; s <= 1; s += 2) {              // two big spoked wheels
    var wy = s * 3.25;
    for (x = -6.5; x <= 0.5; x += 0.5) {
      for (z = 0; z <= 7; z += 0.5) {
        var d = Math.hypot(x + 3, z - 3.5);
        if (d > 3.5) { continue; }
        var spoke = d < 3 && (Math.abs(x + 3) < 0.3 || Math.abs(z - 3.5) < 0.3 ||
                              Math.abs(Math.abs(x + 3) - Math.abs(z - 3.5)) < 0.35);
        if (d > 3 || spoke || d < 0.6) { v.push([x, wy, z, d > 3 ? "K" : "E"]); }
      }
    }
  }
  box(-6, 0, -2.5, 2.5, 3, 4, "B");           // buggy body
  box(-6, -5.5, -2.5, 2.5, 4, 6.5, "B");      // seat back
  box(-6, 0, -2.5, -2.5, 4, 4.5, "D"); box(-6, 0, 2.5, 2.5, 4, 4.5, "D");   // side rails
  box(-0.5, 0, -2.5, 2.5, 4, 5, "B");         // dashboard
  box(-5.5, -4, -2, 2, 4, 4.5, "K");          // seat cushion
  box(-5, -2.5, -1, 1, 4.5, 6.5, "W");        // driver body
  box(-2.5, -0.5, -1.5, 1.5, 4, 4.5, "W");    // legs
  box(-3.5, -1, -1.5, -1.5, 5.5, 6, "W"); box(-3.5, -1, 1.5, 1.5, 5.5, 6, "W");   // arms with the reins
  for (x = -1; x <= 14.5; x += 0.5) {         // reins: hands up to the bridle
    var rz = x < 7 ? 6 : 6 + (x - 7) * 0.55, ry = x < 13 ? 1.0 : 1.0;
    v.push([x, -ry, rz, "M"]); v.push([x, ry, rz, "M"]);
  }
  for (x = -6; x <= -1; x += 0.5) {           // helmet
    for (y = -2.5; y <= 2.5; y += 0.5) {
      for (z = 6; z <= 11; z += 0.5) {
        var dx = x + 3.7, dz = z - 8.4;
        if (dx * dx + y * y + dz * dz <= 2.3 * 2.3) {
          var c = "H";
          if (x > -2.6 && z > 7.6 && z < 9.2) { c = "V"; }
          else if (Math.abs(y) < 0.6 && z > 9.6) { c = "S"; }
          v.push([x, y, z, c]);
        }
      }
    }
  }
  // dedupe (overlapping shapes made several voxels per cell, which fought
  // in the depth test and speckled the shading)
  var seen = {}, out = [];
  for (var i = v.length - 1; i >= 0; i--) {   // snap to the half-unit grid first
    var q = [Math.round(v[i][0] * 2) / 2, Math.round(v[i][1] * 2) / 2, Math.round(v[i][2] * 2) / 2, v[i][3]];
    var key = q[0] + "," + q[1] + "," + q[2];
    if (!seen[key]) { seen[key] = 1; out.push(q); }
  }
  return out;
}
// top faces worked out on the original grid, THEN shrunk to fit the sprite box
function shrinkBuggy(v) { return v.map(function (p) { return [(p[0] - 5.2) * 0.68, p[1] * 0.85, p[2] * 0.74, p[3]]; }); }
var BUGGY_RAW = buggyVoxels(0), BUGGY2_RAW = buggyVoxels(1);
var BUGGY_VOX = shrinkBuggy(BUGGY_RAW), BUGGY2_VOX = shrinkBuggy(BUGGY2_RAW);
var ROADSTER_VOX = roadsterVoxels(false), ROADSTER_UP_VOX = roadsterVoxels(true);
var MODELS = { kart: { vox: KART_VOXELS, top: KART_TOP }, kartHD: { vox: KART_HD_VOXELS, top: KART_HD_TOP, step: 0.25 },
               roadster: { vox: ROADSTER_VOX, top: voxTop(ROADSTER_VOX) },
               roadsterUp: { vox: ROADSTER_UP_VOX, top: voxTop(ROADSTER_UP_VOX) },
               buggy: { frames: 128, res: 2, vox: BUGGY_VOX, top: voxTop(BUGGY_RAW) },
               buggy2: { frames: 128, res: 2, vox: BUGGY2_VOX, top: voxTop(BUGGY2_RAW) },
               bike: { vox: BIKE_VOXELS, top: BIKE_TOP, tilt: true } };
// 3 driver poses per angle: upright, leaning left, leaning right (frames
// 0-31, 32-63, 64-95). The kart itself stays put; the head and body tip.
var KART_LEANS = [0, -1, 1], KART_ALL = KART_FRAMES * KART_LEANS.length;
var kartCache = {}, kartBuild = {};
// Renders up to "count" more rotation frames for one kart colour.
// Returns true once all angles are ready. Loading calls it a little per frame.
function kartKey(color, model) { return (model && model !== "kart" ? model + ":" : "") + color.join(","); }
function kartFramesStep(color, count, model) {
  var key = kartKey(color, model);
  if (kartCache[key]) { return true; }
  var bld = kartBuild[key];
  // complex models (the horse) get more angles so turning looks smooth
  var nf = (MODELS[model] && MODELS[model].frames) || KART_FRAMES, all = nf * KART_LEANS.length;
  if (!bld) { bld = kartBuild[key] = { pal: kartPalette(color), frames: [] }; bld.frames.n = nf; if (HD_KARTS[color.join(",")]) { bld.pal.HD = true; } }
  for (var c = 0; c < count && bld.frames.length < all; c++) {
    var fi = bld.frames.length;
    bld.frames.push(renderKartFrame(bld.pal, fi % nf, KART_LEANS[Math.floor(fi / nf)], model, nf));
  }
  if (bld.frames.length < all) { return false; }
  kartCache[key] = bld.frames;
  delete kartBuild[key];
  return true;
}
function kartFramesDone(color, model) {
  var key = kartKey(color, model);
  var nf = (MODELS[model] && MODELS[model].frames) || KART_FRAMES;
  if (kartCache[key]) { return KART_FRAMES; }
  return kartBuild[key] ? Math.floor(kartBuild[key].frames.length / KART_LEANS.length * KART_FRAMES / nf) : 0;
}
function kartFrames(color, model) {
  kartFramesStep(color, 1e9, model);
  return kartCache[kartKey(color, model)];
}
function kartPalette(color) {
  return { B: color, D: shade(color, 0.55),
              H: mix(color, [255, 255, 255], 0.35), S: [250, 250, 250],
              W: [232, 232, 240], G: [150, 150, 165], K: [34, 34, 44],
              R: [255, 70, 60], V: [40, 52, 84], Y: [255, 244, 190], C: [150, 196, 236],
              N: [150, 92, 50], M: [58, 36, 22], O: [176, 126, 74], E: [236, 228, 214],
              P: [186, 124, 76], Q: [112, 66, 34],
              A: [250, 222, 70], F: [214, 176, 40], L: [196, 76, 52], I: [232, 176, 96], J: [190, 124, 62],
              T: [214, 220, 230], U: [70, 70, 78], X: [246, 246, 250] };
}
// how far a voxel moves sideways when the driver leans (lean -1..1):
// the helmet the most, the upper body a bit, the kart not at all
function leanShift(p, lean) {
  if (!lean) { return [0, 0]; }
  var c = p[3];
  if (c === "H" || c === "V" || c === "S") { return [lean * 2.2, -Math.abs(lean) * 0.5]; }
  if (c === "W" && p[2] >= 2.5 && p[0] <= -1) { return [lean * 1.1 * (p[2] - 2.5) / 2.5, 0]; }   // torso
  return [0, 0];
}
// TRYING OUT (Blaze only for now): karts drawn at double resolution - each block filled in solid at 8x, shrunk to 2x
// by the colour most of each pixel shows (so tyres, bumpers and the helmet keep their shape all the way round),
// the wheels cut round, and each part shaded like pixel art (lit top-left edge, shadowed bottom-right)
var HD_KARTS = { "224,48,40": 1 };
function renderKartFrameHD(pal, f, lean, model, nf) {
  var R = 2, Q = 4, thr = 0.4, cp = Math.cos(0.38), sp = Math.sin(0.38), outline = pk([18, 18, 28]), i;
  var M = MODELS.kartHD, VOX = M.vox, TOP = M.top;
  var SW = (M.bw || KSPR_W) * R, SH = (M.bh || KSPR_H) * R, SGX = (M.bw ? M.bw >> 1 : KGX) * R, SGY = (M.gy || KGY) * R;
  var BW = SW * Q, BH = SH * Q, nB = BW * BH, VQ = R * Q * (M.step || 0.5) * 2.2;   // (each block a touch bigger than its spacing: no gaps between them at any angle)
  var key = new Int16Array(nB).fill(-1), lit = new Float32Array(nB), zb = new Float32Array(nB).fill(-1e9);
  var keys = [], kidx = {};
  var th = f / (nf || KART_FRAMES) * TAU, ct = Math.cos(th), st = Math.sin(th);
  if (!M._wheels) { M._wheels = { keep: new Uint8Array(VOX.length).fill(1), isT: new Uint8Array(VOX.length) }; }   // (this model's wheels are built round)
  if (!M._wheels) {                                       // the wheels: tyre blocks by corner, each one's side view cut to an ellipse
    var G = {};
    VOX.forEach(function (v, vi) { if (v[3] === "K" && v[2] < 3.6) { var gk = (v[0] > 0 ? "f" : "r") + (v[1] > 0 ? "l" : "r"); (G[gk] = G[gk] || []).push(vi); } });
    var keep = new Uint8Array(VOX.length).fill(1), isT = new Uint8Array(VOX.length);
    for (var gk2 in G) {
      var I = G[gk2], x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      I.forEach(function (vi) { var v = VOX[vi]; x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); z0 = Math.min(z0, v[2]); z1 = Math.max(z1, v[2]); });
      var mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rx = (x1 - x0) / 2 + 0.5, rz = (z1 - z0) / 2 + 0.5;
      I.forEach(function (vi) { var v = VOX[vi], ex = (v[0] - mx) / rx, ez = (v[2] - mz) / rz; isT[vi] = 1; if (ex * ex + ez * ez > 1.08) { keep[vi] = 0; } });
    }
    M._wheels = { keep: keep, isT: isT };
  }
  for (i = 0; i < VOX.length; i++) {
    if (!M._wheels.keep[i]) { continue; }
    var p = VOX[i];
    if (lean && p[2] > 3.2 && p[0] > -4.6) { var lw = lean * Math.min(1, (p[2] - 3.2) / 4.5); p = [p[0], p[1] + lw * 1.8, p[2] - Math.abs(lw) * 0.3, p[3]]; }   // (the driver leans into the turn; the kart stays put)
    var depth = p[0] * ct - p[1] * st, sx = p[0] * st + p[1] * ct, sy = -p[2] * cp - depth * sp, near = -depth * cp + p[2] * sp;
    var cx = (SGX + sx * R) * Q, cy = (SGY + sy * R) * Q, x0b = Math.round(cx - VQ / 2), y0b = Math.round(cy - VQ / 2);
    var L = (TOP[i] ? 1.15 : 0.95) * (1 - Math.max(0, depth) * 0.02), tyre = M._wheels.isT[i];
    var ki = kidx[p[3]]; if (ki === undefined) { ki = kidx[p[3]] = keys.length; keys.push(p[3]); }
    for (var yy = y0b; yy < y0b + VQ; yy++) {
      if (yy < 0 || yy >= BH) { continue; }
      for (var xx = x0b; xx < x0b + VQ; xx++) {
        if (xx < 0 || xx >= BW) { continue; }
        if (tyre) { var ddx = xx + 0.5 - cx, ddy = yy + 0.5 - cy; if (ddx * ddx + ddy * ddy > VQ * VQ * 0.36) { continue; } }   // (tyres: round)
        var j = yy * BW + xx; if (near >= zb[j]) { zb[j] = near; key[j] = ki; lit[j] = L; }
      }
    }
  }
  var n = SW * SH, px = new Uint32Array(n), a = new Uint8Array(n), ok = new Int16Array(n).fill(-1), lv0 = new Float32Array(n), zo = new Float32Array(n);
  var cnt = new Int32Array(keys.length), lsum = new Float32Array(keys.length);
  for (var Y = 1; Y < SH - 1; Y++) {
    for (var X = 1; X < SW - 1; X++) {
      cnt.fill(0); lsum.fill(0); var cov = 0;
      for (var qy = 0; qy < Q; qy++) { for (var qx = 0; qx < Q; qx++) { var j2 = (Y * Q + qy) * BW + X * Q + qx; if (key[j2] >= 0) { cov++; cnt[key[j2]]++; lsum[key[j2]] += lit[j2]; } } }
      if (cov < thr * Q * Q) { continue; }
      var best = 0; for (var k = 1; k < keys.length; k++) { if (cnt[k] > cnt[best]) { best = k; } }
      var q0 = Y * SW + X; ok[q0] = best; lv0[q0] = lsum[best] / cnt[best]; a[q0] = 1;
      var zsum = 0, zn = 0; for (var qy2 = 0; qy2 < Q; qy2++) { for (var qx2 = 0; qx2 < Q; qx2++) { var j3 = (Y * Q + qy2) * BW + X * Q + qx2; if (key[j3] === best) { zsum += zb[j3]; zn++; } } } zo[q0] = zsum / zn;
    }
  }
  for (var Y3 = 1; Y3 < SH - 1; Y3++) {
    for (var X3 = 1; X3 < SW - 1; X3++) {
      var q3 = Y3 * SW + X3, kk = ok[q3]; if (kk < 0) { continue; }
      var dr = ok[q3 + 1] !== kk || ok[q3 + SW] !== kk, ul = ok[q3 - 1] !== kk || ok[q3 - SW] !== kk, dr2 = ok[q3 + SW + 1] !== kk;
      var m = dr && !ul ? 0.74 : ul && !dr ? 1.14 : dr2 ? 0.88 : 1;
      if (keys[kk] === "K") { m = dr ? 0.85 : 1; }
      // a dark line where one part sits in front of another (the farther one gets the line): parts stay apart at every angle
      var nbz = [q3 - 1, q3 + 1, q3 - SW, q3 + SW], ln = false;
      for (var nb2 = 0; nb2 < 4 && !ln; nb2++) { var o2 = nbz[nb2]; if (ok[o2] >= 0 && ok[o2] !== kk && zo[o2] - zo[q3] > 1.1) { ln = true; } }
      px[q3] = ln ? pk(shade(pal[keys[kk]], 0.38)) : pk(shade(pal[keys[kk]], lv0[q3] * m));
    }
  }
  var a2 = a.slice();
  for (var y = 0; y < SH; y++) {
    for (var x = 0; x < SW; x++) {
      var k2 = y * SW + x; if (a[k2]) { continue; }
      if ((x > 0 && a[k2 - 1]) || (x < SW - 1 && a[k2 + 1]) || (y > 0 && a[k2 - SW]) || (y < SH - 1 && a[k2 + SW])) { px[k2] = outline; a2[k2] = 1; }
    }
  }
  return { w: SW, h: SH, px: px, a: a2, s: R, tread: null, pal: pal };
}
function renderKartFrame(pal, f, lean, model, nf, rot) {
  if (!rot && (!model || model === "kart") && pal && pal.HD) { return renderKartFrameHD(pal, f, lean, model, nf); }
  var cp = Math.cos(0.38), sp = Math.sin(0.38), outline = pk([18, 18, 28]), i;
  var M = MODELS[model] || MODELS.kart, VOX = M.vox, TOP = M.top;
  // res: pixels per sprite pixel. 2 = an "upscaled" model drawn at double detail
  // (it is shown at the same size as everything else, just finer)
  // rot: a flip / barrel roll in the air - the model turned for real (and a
  // bigger box so a kart standing on its nose still fits)
  var S = M.res || 1, SW = (rot ? TRICK_W : M.bw || KSPR_W) * S, SH = (rot ? TRICK_H : M.bh || KSPR_H) * S,
      SGX = (rot ? TRICK_GX : M.bw ? M.bw >> 1 : KGX) * S, SGY = (rot ? TRICK_GY : M.gy || KGY) * S;   // (bw/bh/gy: a bigger picture)
  var rcp = rot ? Math.cos(rot.p) : 1, rsp = rot ? Math.sin(rot.p) : 0, rcr = rot ? Math.cos(rot.r) : 1, rsr = rot ? Math.sin(rot.r) : 0;
  {
    var th = f / (nf || KART_FRAMES) * TAU, ct = Math.cos(th), st = Math.sin(th);
    var n = SW * SH, px = new Uint32Array(n), a = new Uint8Array(n);
    var zb = new Float32Array(n).fill(-1e9);
    var band = new Int8Array(n).fill(-1), tLit = new Float32Array(n);   // tyre tread: which stripe each pixel is
    for (i = 0; i < VOX.length; i++) {
      var p = VOX[i], ls = M.tilt ? [(lean || 0) * p[2] * 0.32, -Math.abs(lean || 0) * p[2] * 0.05] : leanShift(p, lean || 0);
      if (ls[0] || ls[1]) { p = [p[0], p[1] + ls[0], p[2] + ls[1], p[3]]; }
      var topZ = 1;
      if (rot) {                                // flip (nose over) then roll (round the nose line), about the middle
        var px0 = p[0], pz0 = p[2] - 4;
        var x1 = px0 * rcp - pz0 * rsp, z1 = px0 * rsp + pz0 * rcp;
        var y2 = p[1] * rcr - z1 * rsr, z2 = p[1] * rsr + z1 * rcr;
        p = [x1, y2, z2 + 4, p[3]];
        topZ = rcp * rcr;                       // which way the kart's top faces now
      }
      var depth = p[0] * ct - p[1] * st;        // away from the camera
      var sx = p[0] * st + p[1] * ct;           // screen right
      var sy = -p[2] * cp - depth * sp;         // screen down
      var near = -depth * cp + p[2] * sp;
      // round half-way points away from the centre on both sides, so a kart
      // seen dead-on from behind comes out the same width left and right
      sx = Math.round(sx * 1000) / 1000;        // kill float fuzz (sin(PI) isn't quite 0)
      var ss = sx * S, rx = ss >= 0 ? Math.floor(ss + 0.5) : -Math.floor(-ss + 0.5);
      var X = SGX + rx, Y = Math.round(SGY + sy * S);
      if (X < 1 || X >= SW - 1 || Y < 1 || Y >= SH - 1) { continue; }
      var j = Y * SW + X;
      if (near >= zb[j]) {
        zb[j] = near;
        var lit = (TOP[i] ? (topZ > 0.4 ? 1.15 : topZ < -0.4 ? 0.8 : 0.95) : 0.95) * (1 - Math.max(0, depth) * 0.02);
        px[j] = pk(shade(pal[p[3]], lit)); a[j] = 1;
        // tyres (dark rubber, low down): stripes round the tread, so swapping which
        // stripe is light makes the wheels look like they're rolling
        if (p[3] === "K" && VOX[i][2] < 3.6 && !rot) { band[j] = ((Math.floor(VOX[i][0] + VOX[i][2]) % 3) + 3) % 3; tLit[j] = lit; }
        else { band[j] = -1; }
      }
    }
    // dark outline around the silhouette (S pixels thick, so an upscaled
    // model has the same chunky outline as the rest)
    var a2 = a.slice();
    for (var pass = 0; pass < S; pass++) {
      var a0 = a2.slice();
      for (var y = 0; y < SH; y++) {
        for (var x = 0; x < SW; x++) {
          var k = y * SW + x;
          if (a0[k]) { continue; }
          if ((x > 0 && a0[k - 1]) || (x < SW - 1 && a0[k + 1]) ||
              (y > 0 && a0[k - SW]) || (y < SH - 1 && a0[k + SW])) {
            px[k] = outline; a2[k] = 1;
          }
        }
      }
    }
    var tread = [];
    for (j = 0; j < n; j++) { if (band[j] >= 0 && a[j]) { tread.push(j, band[j], tLit[j]); } }
    var fr = { w: SW, h: SH, px: px, a: a2, s: S, tread: tread.length ? tread : null, pal: pal };
    if (fr.tread) { treadPaint(fr, fr.px, 0); }
    return fr;
  }
}
// the same frame with the tyre stripes moved on by "ph" (0-2), made when first needed
var TREAD_LIGHT = [50, 50, 62];   // (only a touch lighter than the rubber: a hint of turning, not stripes)
function treadPaint(fr, px, ph) {
  var T = fr.tread, K = fr.pal.K;
  for (var q = 0; q < T.length; q += 3) {
    px[T[q]] = pk(shade((T[q + 1] + ph) % 3 === 0 ? TREAD_LIGHT : K, T[q + 2]));
  }
}
function treadFrame(fr, ph) {
  if (!fr || !fr.tread || !ph) { return fr; }
  var al = fr.alts || (fr.alts = []);
  if (!al[ph]) {
    var px = fr.px.slice(); treadPaint(fr, px, ph);
    al[ph] = { w: fr.w, h: fr.h, px: px, a: fr.a, s: fr.s };
  }
  return al[ph];
}
function kartFrameIndex(angle, nf) {  // angle 0 = seen from behind
  nf = nf || KART_FRAMES;
  var n = Math.round(angle / TAU * nf) % nf;
  return (n + nf) % nf;
}
var PINE_ROWS = [
  ".....LL.....", "....LGGL....", "...LGGGGD...", "....GGGD....",
  "...LGGGGD...", "..LGGGGGGD..", "...GGGGGD...", "..LGGGGGGD..",
  ".LGGGGGGGGD.", "..GGGGGGGD..", ".LGGGGGGGGD.", "LGGGGGGGGGGD",
  ".DDDDDDDDDD.", ".....TT.....", ".....TT....."];
var SCENERY = {
  pine: { size: 14, spr: sprite(PINE_ROWS,
    { L: [90, 190, 90], G: [34, 120, 56], D: [20, 76, 38],
      T: [110, 70, 40] }) },
  snowpine: { size: 14, spr: sprite(PINE_ROWS,
    { L: [250, 252, 255], G: [40, 104, 80], D: [26, 70, 58],
      T: [100, 70, 50] }) },
  cactus: { size: 11, spr: sprite([
    "....GG....", "...GLGG...", "...GLGG...", ".G.GLGG...", "GLGGLGG.G.",
    "GLGGLGG.GG", "GGGGLGGGLG", "..GGLGGGGG", "...GLGG...", "...GLGG...",
    "...GLGG...", "...GGGG...", "..SSSSSS.."],
    { G: [56, 138, 68], L: [112, 192, 100], S: [196, 156, 92] }) },
  pylon: { size: 8, spr: sprite([
    "..CWWC..", ".CWWWWC.", ".CWWWWC.", "..CWWC..", "...MM...", "...MM...",
    "...MM...", "...MM...", "...MM...", "...MM...", "..MMMM..", ".KKKKKK."],
    { C: [60, 230, 255], W: [235, 255, 255], M: [190, 40, 170],
      K: [20, 14, 36] }) }
};
var BOX_ROWS = ["YYYYYYYY", "YOOOOOOY", "YOWWWOOY", "YOOOOWOY",
                "YOOOWOOY", "YOOOOOOY", "YOOOWOOY", "YYYYYYYY"];
var BOX_FRAMES = [];
[[255, 90, 90], [255, 200, 60], [120, 230, 90], [80, 200, 255],
 [170, 120, 255], [255, 120, 220]].forEach(function (c) {
  BOX_FRAMES.push(sprite(BOX_ROWS,
    { Y: c, O: shade(c, 0.55), W: [255, 255, 255] }));
});

// ---- flips and barrel rolls: the kart model turned in 3D (16 steps a turn)
var TRICK_W = 34, TRICK_H = 30, TRICK_GX = 17, TRICK_GY = 21, TRICK_CACHE = {};
function kartTrickSprite(color, model, f, nf, pitchStep, rollStep) {
  var key = color.join(",") + "|" + (model || "") + "|" + f + "|" + nf + "|" + pitchStep + "|" + rollStep;
  var hit = TRICK_CACHE[key];
  if (hit) { return hit; }
  return (TRICK_CACHE[key] = renderKartFrame(kartPalette(color), f, 0, model, nf,
                                             { p: pitchStep / 16 * TAU, r: rollStep / 16 * TAU }));
}
