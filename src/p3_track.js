// One set of big buffers shared by every track: only the current track
// lives in memory, so extra tracks cost no extra RAM.
var BUF = null;
function inRanges(f, ranges) {
  if (!ranges) { return false; }
  for (var i = 0; i < ranges.length; i++) {
    var a = ranges[i][0], b = ranges[i][1];
    if (a <= b ? (f >= a && f < b) : (f >= a || f < b)) { return true; }
  }
  return false;
}
var FACE_W = 10;  // how far out the bank of a raised track slopes down to the water
var LIQUID_LOOK = {
  water: { lip: [92, 80, 66], foam: [235, 245, 255], shadow: [20, 70, 150],
           shallow: [70, 168, 228], deep: [18, 58, 150], deepAt: 70, glint: 1.7, hi: [190, 225, 250], mid: 22 },
  lava:  { lip: [58, 34, 30], foam: [40, 22, 20], shadow: [120, 22, 10],
           shallow: [170, 36, 14], deep: [250, 130, 30], deepAt: 60, glint: 1.9, hi: [255, 226, 110], mid: 30 },
  swamp: { lip: [70, 62, 44], foam: [150, 170, 110], shadow: [32, 52, 30],
           shallow: [88, 118, 60], deep: [36, 58, 34], deepAt: 60, glint: 1.8, hi: [140, 168, 90], mid: 16 },
  toxic: { lip: [70, 72, 78], foam: [200, 255, 120], shadow: [30, 60, 20],
           shallow: [120, 210, 50], deep: [40, 110, 30], deepAt: 60, glint: 2.0, hi: [220, 255, 140], mid: 18 },
  night: { lip: [60, 46, 36], foam: [90, 100, 140], shadow: [10, 14, 36],
           shallow: [40, 54, 100], deep: [12, 16, 44], deepAt: 60, glint: 2.2, hi: [150, 170, 220], mid: 12 }
};
LIQUID_LOOK.lakewater = LIQUID_LOOK.water;       // (the boardwalk lake: the same water, seen flat far off)

// How far every spot is from the nearest bit of solid ground (road, grass,
// rock...), in map pixels, capped at 250. Lets the renderer look down past an
// edge in big safe steps without ever skipping over land.
function landDistance(kind) {
  var n = MAP * MAP, D = new Uint8Array(n), x, y, i, v;
  for (i = 0; i < n; i++) { D[i] = kind[i] === K_VOID ? 250 : 0; }
  for (y = 0; y < MAP; y++) {                 // forward pass
    for (x = 0; x < MAP; x++) {
      i = y * MAP + x; v = D[i]; if (!v) { continue; }
      if (x > 0 && D[i - 1] + 1 < v) { v = D[i - 1] + 1; }
      if (y > 0) {
        if (D[i - MAP] + 1 < v) { v = D[i - MAP] + 1; }
        if (x > 0 && D[i - MAP - 1] + 1 < v) { v = D[i - MAP - 1] + 1; }
        if (x < MAP - 1 && D[i - MAP + 1] + 1 < v) { v = D[i - MAP + 1] + 1; }
      }
      D[i] = v;
    }
  }
  for (y = MAP - 1; y >= 0; y--) {            // backward pass
    for (x = MAP - 1; x >= 0; x--) {
      i = y * MAP + x; v = D[i]; if (!v) { continue; }
      if (x < MAP - 1 && D[i + 1] + 1 < v) { v = D[i + 1] + 1; }
      if (y < MAP - 1) {
        if (D[i + MAP] + 1 < v) { v = D[i + MAP] + 1; }
        if (x < MAP - 1 && D[i + MAP + 1] + 1 < v) { v = D[i + MAP + 1] + 1; }
        if (x > 0 && D[i + MAP - 1] + 1 < v) { v = D[i + MAP - 1] + 1; }
      }
      D[i] = v;
    }
  }
  return D;
}
// a rocky chasm's floor, far down: dusty ground, scattered boulders, maybe a thin river winding through
function chasmFloor(R, x, y) {   // far down: dusty ground in soft patches, some boulders, a thin river winding through
  var s = Math.sin(x * 0.031) + Math.sin(y * 0.027 + x * 0.006) * 1.2;
  var rv = R.river ? Math.abs(Math.sin(y * 0.012 + Math.sin(x * 0.007) * 1.8) * 90 + 60 - ((x % 360) + 360) % 360 * 0.5) : 99;
  if (rv < 4) { return rv < 2 ? R.river[1] : R.river[0]; }
  var cx = x >> 4, cy = y >> 4, bg = ghash(cx, cy);
  if (bg < 0.12) {
    var bx = (cx << 4) + 8 + (ghash(cy, cx) - 0.5) * 6, by = (cy << 4) + 8 + (bg - 0.06) * 40, br = 3 + bg * 25;
    if ((x - bx) * (x - bx) + (y - by) * (y - by) < br * br) { return R.boulder; }
  }
  return s > 1.2 ? R.floor[0] : s > -0.6 ? R.floor[1] : R.floor[2];
}
function voidColor(style, x, y, d) {   // drop-off look per track
  var s = Math.sin(x * 0.021) + Math.sin(y * 0.027) +
          Math.sin((x + y) * 0.013) + Math.sin((x - y) * 0.017);
  if (style === "space") {                       // stars and coloured gas clouds
    var sh = ghash(x | 0, y | 0);
    if (sh < 0.004) { return [255, 255, 255]; }
    if (sh < 0.008) { return [190, 210, 255]; }
    if (sh < 0.010) { return [255, 210, 160]; }
    var nb = gn(x, y, 140), dq = BAYER4[(y & 3) * 4 + (x & 3)] / 16 * 0.08;
    return nb + dq > 0.66 ? [70, 24, 96] : nb + dq > 0.6 ? [44, 14, 70] : nb + dq < 0.36 ? [12, 30, 74] : [8, 4, 22];
  }
  if (style === "sky") {
    return s > 1.6 ? [255, 255, 255] : s > 0.9 ? [225, 238, 255] : [140, 190, 245];
  }
  // Liquids get depth: the rocky lip of the track's edge, a dark shadow
  // under it, then shallow-to-deep colour with distance (dithered, so no bands)
  var LQ = LIQUID_LOOK[style];
  if (LQ) {
    var e = d - KERB_R;
    if (e < FACE_W) { return LQ.lip; }                           // the bank going down
    if (e < FACE_W + 2) { return LQ.foam; }                      // surf / crust at the waterline
    if (e < FACE_W + 5) { return LQ.shadow; }                    // in the shade of the bank
    var u = Math.min(1, (e - FACE_W - 5) / LQ.deepAt);
    u = Math.min(1, Math.max(0, u + (BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.22));
    var c = [LQ.shallow[0] + (LQ.deep[0] - LQ.shallow[0]) * u,
             LQ.shallow[1] + (LQ.deep[1] - LQ.shallow[1]) * u,
             LQ.shallow[2] + (LQ.deep[2] - LQ.shallow[2]) * u];
    // (no painted highlights: the waves are drawn live, and move)
    return [c[0] | 0, c[1] | 0, c[2] | 0];
  }
  if (style === "haunt") { return (x * 5 + y * 11) % 173 === 0 ? [70, 60, 90] : s > 1.7 ? [20, 16, 22] : [10, 8, 14]; }   // the black pit under the haunted pier
  if (style === "pit") {                                        // an old mine shaft: rock going down into the dark
    if (d < KERB_R + 5) { return [96, 70, 48]; }
    if ((x * 5 + y * 11) % 131 === 0) { return [255, 210, 80]; }   // a fleck of gold far below
    return s > 1.7 ? [44, 32, 24] : s > 0.4 ? [30, 22, 16] : [18, 13, 10];
  }
  if (style === "mud") {                                        // a muddy pit
    if (d < KERB_R + 5) { return [120, 86, 52]; }
    return s > 1.7 ? [130, 96, 60] : s > 0.6 ? [100, 72, 44] : [78, 54, 34];
  }
  if ((x * 7 + y * 13) % 97 === 0) { return [170, 150, 255]; } // chasm
  return s > 2 ? [36, 24, 60] : [12, 8, 24];
}

// ---- the ground off the road: a natural texture per biome (no tiles).
// Smooth noise picks one of a few tones (dithered, so it stays pixel-art),
// plus small details: grass blades, sand ripples, cracks, craters...
var GNOISE = (function () {                   // 256x256 smooth noise, tiles seamlessly
  var N = 256, r = rng(31337), g = new Float32Array(32 * 32), out = new Float32Array(N * N), x, y;
  for (var i = 0; i < 32 * 32; i++) { g[i] = r(); }
  for (y = 0; y < N; y++) {
    for (x = 0; x < N; x++) {
      var gx = x / 8, gy = y / 8, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = g[(iy & 31) * 32 + (ix & 31)], b = g[(iy & 31) * 32 + ((ix + 1) & 31)];
      var c = g[((iy + 1) & 31) * 32 + (ix & 31)], d = g[((iy + 1) & 31) * 32 + ((ix + 1) & 31)];
      out[y * N + x] = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    }
  }
  return out;
})();
function gn(x, y, sc) {                        // noise at a scale (bigger = larger blobs)
  var u = x / sc * 8, v = y / sc * 8, ix = Math.floor(u), iy = Math.floor(v), fx = u - ix, fy = v - iy;
  var a = GNOISE[(iy & 255) * 256 + (ix & 255)], b = GNOISE[(iy & 255) * 256 + ((ix + 1) & 255)];
  var c = GNOISE[((iy + 1) & 255) * 256 + (ix & 255)], d = GNOISE[((iy + 1) & 255) * 256 + ((ix + 1) & 255)];
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}
function ghash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
var GLYPHS_G = "0123456789ABCDEFXZ<>=+*";
var GROUND_STYLE = { "FROST PEAK": "snow", "DUNE RUN": "sand", "CORAL COAST": "sand", "NEON NIGHT": "grid",
  "LAVA KEEP": "lavarock", "CRYSTAL CAVE": "rock", "MOON BASE": "moon", "DIRT DERBY": "dirt", "GHOST WALK": "grass",
  "CANYON RUSH": "sand", "GLACIER PASS": "snow", "TOXIC WORKS": "grid", "SAVANNA RUN": "grass",
  "AURORA TUNDRA": "snow", "ROOFTOP RUN": "rock", "ORBIT STATION": "moon", "VOLCANO PEAK": "lavarock", "BAYOU": "dirt",
  "LIGHT GRID": "lightgrid", "DATA HIGHWAY": "lightgrid", "PULSE CIRCUIT": "lightgrid", "VECTOR VOID": "lightgrid",
  "CODE RAIN": "code", "MAINFRAME": "circuit", "ROOT ACCESS": "code", "KERNEL PANIC": "code",
  "DUSTY MINE": "dirt", "RUNWAY RUSH": "grass", "PEBBLE PARK": "grass", "PENGUIN PASS": "snow", "COLOR ROAD": "moon",
  "CRAB BEACH": "sand", "SNOWBALL PASS": "snow", "FROZEN BAY": "snow" };
// what's off the road on some tracks: [terrain kind, colour]. od = how far
// past the kerb. Kinds: 1 sand, 2 water (slow), 3 snow, 4 ice (slippery)
var RAINBOW = [[255, 70, 80], [255, 150, 60], [255, 230, 80], [90, 230, 110], [70, 200, 255], [90, 110, 255], [190, 100, 255]];
var T_SAND = 1, T_WATER = 2, T_SNOW = 3, T_ICE = 4, T_SHALLOW = 5, T_COLD = 6, T_MUD = 7;
function terrainAt(th, x, y, od, col, f) {
  var dth = BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5, h = ghash(x, y);
  if (th.terrain === "beach") {
    var dp;
    if (th.shallows && inRanges(f, th.shallows)) {               // streams cutting through the sand bars
      var ch = beachChan(th, x, y, f) + Math.max(0, od - 8) / 30;
      if (ch > 0.15) { dp = Math.min(255, Math.max(1, Math.round((ch - 0.15) * 90 + Math.max(0, od - 8) * 2))); return [T_WATER, beachWaterCol(dp, x, y, x, y, 0), dp]; }
      if (ch > 0.02) { return [T_SAND, pk(h < 0.4 ? [196, 172, 122] : [206, 182, 132])]; }   // damp sand by the water
      return [T_SAND, col];
    }
    var shore = 6 + gn(x, y, 80) * 40;
    if (od < shore - 4) { return [T_SAND, col]; }
    if (od < shore) { return [T_SAND, pk(h < 0.3 ? [200, 176, 124] : [212, 188, 136])]; }      // damp sand
    dp = Math.min(255, Math.max(1, Math.round((od - shore) * 2.4 + 1)));
    return [T_WATER, beachWaterCol(dp, x, y, x, y, 0), dp];
  }
  if (th.terrain === "city") {
    if (od < 2) { return [0, pk([214, 214, 220])]; }                                            // kerbstone
    if (od < 16) {                                                                             // pavement slabs
      var gl = (x % 8 === 0) || (y % 8 === 0);
      var v = 172 + ((ghash(x >> 3, y >> 3) * 12) | 0);
      return [0, pk(gl ? [128, 128, 136] : [v, v, v + 6])];
    }
    if (gn(x + 700, y + 90, 90) > 0.55) {                                                     // little parks
      var gg = h < 0.2 ? [70, 130, 60] : h < 0.6 ? [84, 150, 70] : [96, 166, 80];
      return [0, pk(gg)];
    }
    var lot = ((x >> 5) + (y >> 5)) & 1, lv = lot ? 96 : 104;                                  // concrete plaza
    if ((x & 31) === 0 || (y & 31) === 0) { lv -= 18; }
    return [0, pk([lv + (h * 6 | 0), lv + (h * 6 | 0), lv + 8])];
  }
  if (th.terrain === "meadow") {                                                          // open pasture: soft clover patches, a few wild flowers
    if (od < 6) { return [0, pk(h < 0.5 ? [112, 178, 72] : [106, 172, 68])]; }                // grass worn a little lighter by the road
    var cl = gn(x + 500, y + 200, 70);
    if (h < 0.0035) { return [0, pk(h < 0.0018 ? [250, 250, 240] : [255, 220, 70])]; }        // a daisy / a buttercup
    if (cl > 0.64) { return [0, pk(h < 0.5 ? [90, 158, 60] : [94, 162, 62])]; }               // clover
    return [0, col];
  }
  if (th.terrain === "farm") {                                                             // patchwork fields: pasture, wheat, ploughed rows - each field its own way
    // fields on a slightly turned grid (straight edges, like real field boundaries), a hedgerow between each
    var ux2 = x * 0.966 + y * 0.259, uy2 = -x * 0.259 + y * 0.966, FW = 180, FHh = 150;
    var fx = Math.floor(ux2 / FW), fy = Math.floor((uy2 + (fx & 1) * 70) / FHh), fh = ghash(fx * 7 + 3, fy * 13 + 5);
    if (od < 10) { return [0, pk(h < 0.3 ? [96, 162, 64] : [104, 170, 70])]; }                 // a grass verge along the road
    var ex = ux2 - fx * FW, ey = uy2 + (fx & 1) * 70 - fy * FHh;
    if (ex < 3 || ey < 3) { return [0, pk(h < 0.4 ? [58, 116, 46] : [70, 132, 54])]; }        // the hedgerow
    var rows = fh < 0.5 ? ux2 : uy2;
    var stripe = (Math.floor(rows / 5) & 1);
    if (fh < 0.34) { return [0, pk(stripe ? [110, 176, 70] : [100, 166, 62])]; }               // pasture
    if (fh < 0.67) { return [0, pk(stripe ? [222, 192, 96] : [206, 174, 82])]; }               // wheat
    return [0, pk(stripe ? [140, 98, 62] : [120, 82, 50])];                                    // ploughed
  }
  if (th.terrain === "runoff") {                                                           // a classic circuit: a band of sand run-off, a light fringe, then plain bright grass
    var gh = ghash(x, y);
    if (od < 10) { return [0, pk(gh < 0.18 ? [224, 204, 150] : gh > 0.9 ? [244, 228, 184] : [236, 218, 168])]; }
    if (od < 13) { return [0, pk(gh < 0.5 ? [128, 214, 96] : [118, 206, 88])]; }
    return [0, pk(gh < 0.22 ? [44, 178, 44] : gh > 0.93 ? [86, 206, 70] : [56, 190, 52])];
  }
  if (th.terrain === "mine") {                                                             // dusty dirt, rock piles, gold glints
    var rp = gn(x + 400, y + 200, 40);
    if (od > 8 && rp > 0.68) { return [0, pk(rp > 0.74 ? [104, 84, 68] : [128, 104, 84])]; }
    if (od > 4 && h < 0.004) { return [0, pk([255, 220, 90])]; }
    if (od > 4 && h < 0.009) { return [0, pk([206, 160, 64])]; }
    var tr2 = gn(x + 77, y + 911, 60);                                                      // old cart tracks worn in the dirt
    return [0, tr2 > 0.62 ? darker(col) : col];
  }
  if (th.terrain === "site") {                                                             // packed dirt, gravel, poured concrete pads
    var cp = gn(x + 333, y + 777, 70);
    if (od > 6 && cp > 0.6) {
      var seam = (x % 16 === 0) || (y % 16 === 0);
      var cv = 176 + ((ghash(x >> 4, y >> 4) * 14) | 0);
      return [0, pk(seam ? [140, 140, 146] : [cv, cv, cv - 4])];
    }
    if (h < 0.05) { return [0, pk([126, 110, 90])]; }                                     // gravel
    return [0, col];
  }
  if (th.terrain === "airport") {                                                          // grass between concrete aprons, painted lines
    var ap = gn(x + 151, y + 613, 90);
    if (od > 8 && ap > 0.58) {
      if (ap < 0.6) { return [0, pk([250, 210, 50])]; }                                     // the apron's yellow edge line
      var sj = (x % 24 === 0) || (y % 24 === 0);
      var av = 150 + ((ghash(x / 24 | 0, y / 24 | 0) * 10) | 0);
      return [0, pk(sj ? [118, 118, 124] : [av, av, av + 4])];
    }
    if (od > 2 && od < 4 && ((x + y) & 15) === 0) { return [0, pk([90, 150, 255])]; }    // blue edge lights
    return [0, ((x >> 4) + (y >> 4)) & 1 ? col : pk([82, 156, 64])];
  }
  if (th.terrain === "park") {                                                             // mown stripes, flower beds
    var fl = gn(x + 520, y + 140, 50);
    if (od > 10 && fl > 0.7) {
      if (h < 0.18) { return [0, pk(h < 0.06 ? [255, 90, 90] : h < 0.12 ? [255, 230, 80] : [255, 255, 255])]; }
      return [0, pk([70, 150, 56])];
    }
    var mow = ((Math.floor((x + y) / 24)) & 1) ? 1 : 0;
    return [0, mow ? col : pk([110, 196, 80])];
  }
  if (th.terrain === "snowpass") {                                                         // deep snow, the odd rock
    var rk = gn(x + 300, y + 900, 30);
    if (od > 10 && rk > 0.7) { return [T_SNOW, pk(rk > 0.76 ? [110, 108, 120] : [140, 138, 150])]; }
    return [T_SNOW, col];
  }
  if (th.terrain === "icebay") {                                                           // ice sheet, then freezing sea
    var shelf = 26 + gn(x, y, 90) * 50;
    if (od < shelf) {
      var crk = Math.abs(Math.sin(x * 0.11 + Math.sin(y * 0.06) * 3)) < 0.025;
      if (h < 0.04) { return [T_ICE, pk([255, 255, 255])]; }
      return [T_ICE, pk(crk ? [130, 170, 220] : gn(x + 50, y, 40) > 0.55 ? [196, 226, 250] : [176, 212, 244])];
    }
    if (od < shelf + 2) { return [T_COLD, pk([236, 246, 255])]; }                         // the ice's edge
    var floe = gn(x + 1300, y + 700, 26) > 0.68;                                             // bits of floating ice
    if (floe) { return [T_COLD, pk(h < 0.5 ? [220, 236, 252] : [200, 222, 246])]; }
    var u2 = Math.min(1, (od - shelf) / 60 + dth * 0.2);
    return [T_COLD, pk([(40 - 20 * u2) | 0, (90 - 40 * u2) | 0, (150 - 40 * u2) | 0])];
  }
  if (th.terrain === "snow") {
    var ice = gn(x + 911, y + 377, 70);
    if (od > 6 && ice > 0.6) {
      if (h < 0.05) { return [T_ICE, pk([250, 254, 255])]; }                                   // glints
      var crack = Math.abs(Math.sin(x * 0.13 + Math.sin(y * 0.07) * 3)) < 0.03;
      var ic = ice > 0.66 ? [150, 196, 236] : [176, 214, 244];
      return [T_ICE, pk(crack ? [120, 160, 210] : ic)];
    }
    return [T_SNOW, col];
  }
  return [0, col];
}
// beach water: colour from depth (dithered, so it shades smoothly), with the
// tide washing in and out over the shore and wave glints. dx/dy pick the
// dither (screen pixels when drawn live). t = time (0 = the painted map).
var BEACH_LUT = (function () {
  var stops = [[150, 234, 222], [96, 214, 218], [50, 168, 210], [30, 112, 190], [18, 66, 150]], out = [];
  for (var i = 0; i < 48; i++) {
    var u = i / 47 * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(u)), v = u - k, A = stops[k], B = stops[k + 1];
    out.push(pk([A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * v].map(Math.round)));
  }
  return out;
})();
var BEACH_FOAM = pk([242, 250, 255]), BEACH_FOAM2 = pk([196, 240, 244]), BEACH_WET = pk([194, 170, 120]), BEACH_WET2 = pk([182, 158, 112]);
var BEACH_GLINT = pk([214, 248, 250]);
function beachWaterCol(dp, wx, wy, dx, dy, t) {
  var bay = BAYER4[(dy & 3) * 4 + (dx & 3)] / 16;
  var tide = t ? 6 * Math.sin(t * 0.55) + 2 * Math.sin(t * 1.3 + wx * 0.02) : 0;
  var e = dp - 4 + tide;
  if (e <= 0) { return e > -5 ? BEACH_WET : BEACH_WET2; }          // sand left wet as the tide goes out
  if (e < 2 + bay) { return BEACH_FOAM; }                            // the edge of the wash
  if (e < 4.5 + bay * 2) { return BEACH_FOAM2; }
  var w = Math.sin(wx * 0.12 + wy * 0.07 + t * 1.7 + Math.sin(wy * 0.05 + t * 0.4) * 2);
  if (w > 0.94 - bay * 0.04 && e < 80) { return BEACH_GLINT; }       // little waves rolling in
  return BEACH_LUT[Math.min(47, Math.max(0, Math.floor((e - 4) / 2.2 + bay * 1.5)))];
}
// streams through the sand where the road wades across: >0.15 water
function beachChan(th, x, y, f) {
  var taper = 0;
  th.shallows.forEach(function (r) { if (f >= r[0] && f < r[1]) { taper = Math.min(1, Math.min(f - r[0], r[1] - f) / 0.015); } });
  var v = Math.sin(f * TAU * 52 + (gn(x, y, 40) - 0.5) * 7);
  return v * 0.6 - (1 - taper) * 1.2 - (gn(x + 77, y + 33, 22) - 0.5) * 0.9 + 0.12;
}
// tones for a track: [dark, B, A, light]
function groundTones(th) {
  var A = th.groundA, B = th.groundB;
  return [pk(shade(B, 0.84)), pk(B), pk(A), pk(mix(A, [255, 255, 255], 0.12))];
}
function groundAt(th, T, x, y) {
  var st = GROUND_STYLE[th.name] || "grass";
  var big = gn(x, y, 90), mid = gn(x + 500, y + 300, 22), dth = BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
  var v = big * 0.65 + mid * 0.35 + dth * 0.16, h = ghash(x, y), t;
  t = v < 0.36 ? 0 : v < 0.5 ? 1 : v < 0.66 ? 2 : 3;
  if (st === "grass") {                         // patches of grass, with dark blades and light tips
    if (h < 0.05) { t = Math.max(0, t - 1); } else if (h > 0.97) { t = 3; }
    if (t === 3 && v < 0.72) { t = 2; }
  } else if (st === "sand") {                   // wind ripples across the sand
    var rp = Math.sin(x * 0.42 + y * 0.18 + mid * 9);
    t = rp > 0.75 ? 3 : rp < -0.85 ? 0 : (v < 0.45 ? 1 : 2);
    if (h > 0.996) { return pk(shade(th.groundB, 0.7)); }           // a pebble
  } else if (st === "snow") {                   // soft blue drifts, the odd sparkle
    t = v < 0.4 ? 0 : v < 0.55 ? 1 : 2;
    if (h > 0.992) { t = 3; }
  } else if (st === "dirt") {                   // churned dirt: clods and darker ruts
    if (h < 0.07) { t = 0; } else if (h > 0.95) { t = 3; }
    if (Math.abs(gn(x, y + 900, 14) - 0.5) < 0.03) { t = 0; }
  } else if (st === "rock" || st === "lavarock") {   // rock with cracks (glowing, near lava)
    if (Math.abs(gn(x + 77, y + 33, 30) - 0.5) < 0.018) {
      return st === "lavarock" ? (h < 0.5 ? pk([230, 80, 20]) : pk([170, 40, 14])) : T[0];
    }
    if (h > 0.985) { t = 3; }
  } else if (st === "moon") {                   // dusty, with little craters
    var cx = (x >> 5) * 32 + ((ghash(x >> 5, y >> 5) * 20) | 0) + 6, cy = (y >> 5) * 32 + ((ghash(y >> 5, x >> 5) * 20) | 0) + 6;
    var cr = 3 + ghash((x >> 5) + 7, (y >> 5) + 3) * 5, dd = Math.hypot(x - cx, y - cy);
    if (dd < cr) { t = dd > cr - 1.2 ? 3 : 0; }
  } else if (st === "lightgrid") {              // black glass with glowing lines (bright every 64, faint every 16)
    var acc = th.accent || [80, 240, 255];
    if ((x & 63) === 0 || (y & 63) === 0) { return pk(acc); }
    if ((x & 63) === 1 || (y & 63) === 1) { return pk(mix(acc, th.groundB, 0.55)); }
    if ((x & 15) === 0 || (y & 15) === 0) { return pk(mix(acc, th.groundB, 0.8)); }
    t = v < 0.5 ? 1 : 2;
  } else if (st === "code") {                   // dark ground with dim green symbols in columns
    var cx2 = x >> 2, cy2 = (y / 6) | 0, gx2 = x & 3, gy2 = y % 6;
    if (gx2 < 3 && gy2 < 5 && ghash(cx2 * 3 + 7, cy2) > 0.55) {
      var gl = FONT[GLYPHS_G.charAt((ghash(cx2, cy2 * 5 + 1) * GLYPHS_G.length) | 0)];
      if (gl && gl[gy2 * 3 + gx2]) {
        var br = ghash(cx2, 99) * 0.6 + (1 - ((cy2 + (ghash(cx2, 7) * 40 | 0)) % 24) / 24) * 0.5;
        return pk(mix(th.groundB, th.accent || [60, 255, 120], 0.12 + br * 0.4));
      }
    }
    t = v < 0.5 ? 0 : 1;
  } else if (st === "circuit") {                // a circuit board: copper traces, solder pads, the odd chip
    var cX = (x / 96) | 0, cY = (y / 96) | 0, ox = x - cX * 96, oy = y - cY * 96;
    if (ghash(cX + 31, cY + 7) > 0.72 && ox > 30 && ox < 64 && oy > 36 && oy < 56) {   // a chip's footprint
      if ((ox === 31 || ox === 63) && (oy & 3) === 0) { return pk([200, 204, 214]); }
      return pk(ox < 33 || ox > 61 || oy < 38 || oy > 53 ? [24, 24, 30] : [36, 36, 44]);
    }
    var tH = (y % 20 === 0 || y % 20 === 1) && ghash((x / 44) | 0, (y / 20) | 0) > 0.35;
    var tV = (x % 28 === 0 || x % 28 === 1) && ghash((x / 28) | 0, ((y / 44) | 0) + 50) > 0.45;
    if ((x % 28) < 4 && (y % 20) < 4 && (tH || tV || ghash((x / 28) | 0, (y / 20) | 0) > 0.8)) {   // solder pads where traces meet
      return pk(((x % 28) === 1 || (x % 28) === 2) && ((y % 20) === 1 || (y % 20) === 2) ? [90, 100, 110] : [214, 224, 232]);
    }
    if (tH || tV) { return pk([160, 176, 188]); }   // tinned (silver) traces
    t = v < 0.5 ? 0 : 1;
  } else if (st === "grid") {                   // a dark floor with a faint glowing grid
    if ((x & 31) === 0 || (y & 31) === 0) { return pk(mix(th.groundB, [120, 60, 220], 0.35)); }
    t = v < 0.45 ? 1 : 2;
  }
  return T[t];
}
var CG = 64;                     // coarse grid cells per side (16 px cells)
var RAIL_W = 3, RAIL_H = 3.4;    // guard rails: thickness and height (world units)
function Track(themeIdx) {
  if (THEMES[arguments[0]]) { themeWeather(THEMES[arguments[0]]); }
  var theme = THEMES[themeIdx];
  // bigger tracks (Wild Cup) use a bigger map; everything reads MAP
  MAP = theme.map || 1024; CG = Math.ceil(MAP / 16);
  ROAD_R = theme.roadR || 30; KERB_R = ROAD_R + 5;          // a few tracks are wider
  if (BUF && BUF.kind.length !== MAP * MAP) { BUF = null; }
  this.theme = theme; this.themeIdx = themeIdx;
  // (theme.sharp: the layout is straight runs and cut corners, exactly as given - no smoothing into curves)
  var pts = theme.sharp ? resample(theme.pts, 4) : resample(catmull(theme.pts, 40), 4), N = pts.length, i;
  this.N = N;
  this.px = new Float64Array(N); this.py = new Float64Array(N);
  this.tx = new Float64Array(N); this.ty = new Float64Array(N);
  this.ang = new Float64Array(N);
  for (i = 0; i < N; i++) { this.px[i] = pts[i][0]; this.py[i] = pts[i][1]; }
  for (i = 0; i < N; i++) {
    var dx = this.px[(i + 1) % N] - this.px[(i - 1 + N) % N];
    var dy = this.py[(i + 1) % N] - this.py[(i - 1 + N) % N];
    var l = Math.hypot(dx, dy);
    this.tx[i] = dx / l; this.ty[i] = dy / l;
    this.ang[i] = Math.atan2(dy, dx);
  }
  // the right-hand normal is (-ty, tx)
  if (!BUF) {
    BUF = { dist: new Float32Array(MAP * MAP), near: new Int32Array(MAP * MAP),
            kind: new Uint8Array(MAP * MAP), tex: new Uint32Array(MAP * MAP), terr: new Uint8Array(MAP * MAP), depth: new Uint8Array(MAP * MAP) };
  }
  this.dist = BUF.dist; this.near = BUF.near;
  this.kind = BUF.kind; this.tex = BUF.tex;
  this.dist.fill(1e9); this.kind.fill(0);
  this.terr = BUF.terr; this.terr.fill(0);
  this.depth = BUF.depth; this.depth.fill(0);
  // coarse 64x64 grid (16 px cells): nearest track point far from the road
  this.coarse = new Int32Array(CG * CG);
  this.coarseD = new Float32Array(CG * CG);
  this.ramps = (theme.ramps || []).map(function (f) { return Math.floor(f * N); });
  // jumps on one side of a split only: [fraction, side (-1 left / 1 right)]
  // mine-cart rails crossing the road (one under each line of carts)
  this.mineRails = (theme.hazards || []).filter(function (h) { return h[0] === "carts"; }).map(function (h) { return [Math.floor(h[1] * N) % N]; });
  // and the carts that run down the road a way: a spur on, rails along the lane, a spur off
  (theme.hazards || []).forEach(function (h) {
    if (h[0] !== "cartrun") { return; }
    var a0 = Math.floor(h[1] * N) % N, a1 = Math.floor(h[2] * N) % N, es = h[6] || -1;
    this.mineRails.push([a0, h[5], es]); this.mineRails.push([a1, h[5], -es]);
    (this.mineRuns = this.mineRuns || []).push([a0, a1, h[5]]);
  }, this);
  if (!this.mineRails.length) { this.mineRails = null; }
  // round pools of water right beside the road ([f, side, radius])
  var selfP = this;
  this.ponds = theme.ponds ? theme.ponds.map(function (P) {
    var j = Math.floor(P[0] * N) % N, o = P[1] * (KERB_R + P[2] * 0.75);
    return [selfP.px[j] - selfP.ty[j] * o, selfP.py[j] + selfP.tx[j] * o, P[2]];
  }) : null;
  this.laneRamps = (theme.laneRamps || []).map(function (r) { return [Math.floor(r[0] * N), r[1]]; });
  this.pads = (theme.pads || []).map(function (p) {
    return [Math.floor(p[0] * N), p[1]];
  });
  this.gaps = theme.gaps || null;
  // puddles: [fraction, across, length, width]; bumps: fractions (whoops)
  this.puddles = (theme.puddles || []).map(function (p) {
    return [Math.floor(p[0] * N), p[1], p[2] || 10, p[3] || 8];
  });
  this.bumps = (theme.bumps || []).map(function (f) { return Math.floor(f * N); });
    // DIRT JUMPS (theme.dirtJumps: [f, 1 small / 2 big]): earth humps right across the road, a long
    // run up and a short drop off the back. You ride up, and take off from the crest.
    this.dirtGeo = (theme.dirtJumps || []).map(function (dj) {
      var rj = Math.floor(dj[0] * N) % N, big = dj[1] > 1;
      return { x: this.px[rj], y: this.py[rj], tx: this.tx[rj], ty: this.ty[rj], j: rj, big: big,
               up: big ? 18 : 11, down: big ? 9 : 6, h: big ? 6 : 3, w: theme.dirt ? KERB_R + (theme.boundW || 48) - 4 : ROAD_R + 4 };
    }, this);
    // FARM RAMPS (theme.farmRamps: [f, "plank" | "hay" | "creek", side]): flat wedges (a few big faces - they
    // hold up in this view). plank: white boards right across. hay: a bale ramp on one half (side +1 / -1),
    // a smaller launch. creek: boards across all but a lane on one side (the log bridge's lane, see theme.creek)
    // FLAT JUMP PADS (theme.flatPads: [[f, across, half width, lift]]): a yellow board flush with the planks -
    // drive over it fast and it throws you (lift: how hard - over a big gap, or just a hop over a hole in the edge)
    this.decalGeo = (theme.decals || []).map(function (dc) {
      var dj2 = Math.floor(dc[0] * N) % N;
      return { x: this.px[dj2], y: this.py[dj2], tx: this.tx[dj2], ty: this.ty[dj2], c: dc[1], k: dc[2] };
    }, this);
    this.flatPadGeo = (theme.flatPads || []).map(function (fp) {
      var pj = Math.floor(fp[0] * N) % N;
      return { x: this.px[pj], y: this.py[pj], tx: this.tx[pj], ty: this.ty[pj], j: pj, c: fp[1], w: fp[2], lift: fp[3] || 1 };
    }, this);
    this.farmRampGeo = (theme.farmRamps || []).map(function (fr) {
      var FW0 = theme.dirt ? narrowAt(theme, fr[0], KERB_R + (theme.boundW || 48)) - 4 : ROAD_R;
      var rj = Math.floor(fr[0] * N) % N, sd = fr[2] || 1, off = 0, w = FW0;
      if (fr[1] === "hay" || fr[1] === "pad") { off = sd * FW0 / 2; w = FW0 / 2; }
      if (fr[3]) { w = fr[3]; off = fr[2] && fr[1] !== "pad" && fr[1] !== "hay" ? 0 : off; }
      if (fr[1] === "creek") { off = -sd * 9; w = FW0 - 9; }
      return { x: this.px[rj], y: this.py[rj], tx: this.tx[rj], ty: this.ty[rj], j: rj, from: -RAMP_RUN, to: 4.5,
               w: w, off: off, h: fr[1] === "hay" || fr[1] === "pad" ? RAMP_HV * 0.8 : RAMP_HV, style: fr[1], lift: fr[1] === "hay" ? 0.72 : fr[1] === "pad" ? 0.62 : 1 };
    }, this);
    // MOLE FIELDS (hazard ["molefield", f from, f to, holes, seconds]): a patch of road dug full of holes,
    // and the moles leap out of them
    this.moleHoles = [];
    // SNOWMAN FIELDS (hazard ["snowfield", f from, f to, how many]): snowmen standing on the inside of a bend -
    // the tight line weaves between them; clip one and you're flipped (it bursts, and builds itself back)
    this.snowmen = [];
    var sfs = (theme.hazards || []).filter(function (h) { return h[0] === "snowfield"; });
    for (var si = 0; si < sfs.length; si++) {
      var sf = sfs[si], s0 = Math.floor(sf[1] * N), s1 = Math.floor(sf[2] * N);
      for (var sq = 0; sq < sf[3]; sq++) {
        var su = (sq + 0.5) / sf[3], sj = Math.floor(s0 + (s1 - s0) * su) % N;
        var sA = this.ang[(sj + 8) % N] - this.ang[(sj - 8 + N) % N], sIn = Math.atan2(Math.sin(sA), Math.cos(sA)) >= 0 ? 1 : -1;
        var SNX = [0.85, 0.35, 0.6, 0.95, 0.45, 0.75, 0.3, 0.9, 0.55, 0.7];
        var sa = sIn * (6 + SNX[(sq + si * 3) % SNX.length] * ((theme.dirt ? KERB_R + (theme.boundW || 48) : ROAD_R) - 18));
        this.snowmen.push({ x: this.px[sj] - this.ty[sj] * sa, y: this.py[sj] + this.tx[sj] * sa, j: sj, a: this.ang[sj] + Math.PI, id: this.snowmen.length });
      }
    }
    var mfs = (theme.hazards || []).filter(function (h) { return h[0] === "molefield"; });
    for (var i = 0; i < mfs.length; i++) {
      var mf = mfs[i], j0 = Math.floor(mf[1] * N), j1 = Math.floor(mf[2] * N), nh = mf[3];
      for (var hq = 0; hq < nh; hq++) {
        // the holes sit on the INSIDE of the bend: the tight line runs through them, the wide line goes round
        var hu = (hq + 0.5) / nh, hj = Math.floor(j0 + (j1 - j0) * hu) % N;
        var tA = this.ang[(hj + 8) % N] - this.ang[(hj - 8 + N) % N], ins = Math.atan2(Math.sin(tA), Math.cos(tA)) >= 0 ? 1 : -1;
        var MOLE_X = [0.9, 0.5, 0.75, 0.3, 0.65, 0.95, 0.4, 0.8, 0.55, 0.85, 0.45];          // how far in from the middle (of the inside half), hole by hole
        var ha = ins * (6 + MOLE_X[(hq + i * 3) % MOLE_X.length] * ((theme.dirt ? KERB_R + (theme.boundW || 48) : ROAD_R) - 16));
        hj = (hj + Math.round((ghash(hq * 37 + 5, i * 61 + 9) - 0.5) * 3) + N) % N;
        this.moleHoles.push({ x: this.px[hj] - this.ty[hj] * ha, y: this.py[hj] + this.tx[hj] * ha, j: hj, a: this.ang[hj],
                              per: mf[4], ph: ghash(hq * 31 + i * 7, 13) });
      }
    }
  // a big sloped ramp object: {f: start, len, h} - drawn in 3D, not painted
  this.jumps = [];
  var jl0 = theme.jumps || (theme.jump ? [theme.jump] : []);
  for (i = 0; i < jl0.length; i++) {
    var jd = jl0[i], j0 = Math.floor(jd.f * N), L = jd.len, j1 = (j0 + Math.round(L / 4)) % N;
    var jdx = this.px[j1] - this.px[j0], jdy = this.py[j1] - this.py[j0], jl = Math.hypot(jdx, jdy);
    this.jumps.push({ x: this.px[j0], y: this.py[j0], dx: jdx / jl, dy: jdy / jl, len: L,
                      h: jd.h, w: ROAD_R - 2.5, j0: j0, land: !!jd.land,
                      // guard walls either side, funnelling you onto the ramp
                      wallIn: ROAD_R - 2.5, wallOut: KERB_R + 20, wallFrom: jd.land ? -2 : -30,
                      wallTo: L + (jd.land ? 0 : 3), wallH: jd.h + 3 });
  }
  // arena ramps stand anywhere on the floor (not tied to the path): {x, y, a (degrees), len, h, w}
  ((theme.arena && theme.arena.jumps) || []).forEach(function (r) {
    var ra = r.a * Math.PI / 180;
    this.jumps.push({ x: r.x, y: r.y, dx: Math.cos(ra), dy: Math.sin(ra), len: r.len, h: r.h, w: r.w, j0: 0, land: false,
                      wallIn: r.w, wallOut: r.w, wallFrom: 0, wallTo: r.len, wallH: 0, noWalls: true, arenaRamp: true });
  }, this);
  // landing ramps: the gap before them (on that pass) is a "didn't make it" zone
  for (i = 0; i < this.jumps.length; i++) {
    var LJ = this.jumps[i];
    if (!LJ.land) { continue; }
    var TJ = this.jumps[jl0[i].from];
    LJ.gapFrom = (TJ.j0 + Math.round(TJ.len / 4) + 1) % N;
    LJ.gapLen = ((LJ.j0 - 1 - LJ.gapFrom) % N + N) % N;
    LJ.backIdx = ((TJ.j0 - 45) % N + N) % N;
  }
  // Wide striped run-off ("berms") at the corners, kept per side:
  // bermS[0] = left of the road, bermS[1] = right.
  // Racing-line tracks put them where a racing line uses the road edge:
  // on the INSIDE at the apex (a little after mid-corner: a late apex) and
  // on the OUTSIDE where you run wide on the way out (track-out). Other
  // tracks just have one round the outside of each sharp turn.
  this.bermS = null;
  if (theme.berms) {
    var raw = new Float32Array(N), m, BL = new Float32Array(N), BR = new Float32Array(N);
    for (i = 0; i < N; i++) {
      var da = this.ang[(i + 6) % N] - this.ang[(i - 6 + N) % N];
      raw[i] = Math.atan2(Math.sin(da), Math.cos(da));
    }
    if (!theme.racingKerbs) {
      for (i = 0; i < N; i++) {
        var big = 0;
        for (m = -14; m <= 14; m++) { var rv = raw[(i + m + N) % N]; if (Math.abs(rv) > Math.abs(big)) { big = rv; } }
        var bw = Math.max(0, Math.min(18, (Math.abs(big) - 0.28) * 48));
        if (big > 0) { BL[i] = bw; } else { BR[i] = bw; }   // turning right: the outside is on the left
      }
    } else {
      var TH = 0.2, st0 = 0;
      while (st0 < N && Math.abs(raw[st0]) > TH) { st0++; }         // start on a straight
      var bump = function (arr, from, to, peakAt, wMax) {           // smooth rise and fall
        for (var q = Math.floor(from); q <= Math.ceil(to); q++) {
          var u = q < peakAt ? (q - from) / Math.max(1, peakAt - from) : (to - q) / Math.max(1, to - peakAt);
          if (u <= 0) { continue; }
          var wv = wMax * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2);
          var qi = ((q % N) + N) % N;
          if (wv > arr[qi]) { arr[qi] = wv; }
        }
      };
      for (var k0 = 0; k0 < N; k0++) {
        var ia0 = (st0 + k0) % N;
        if (Math.abs(raw[ia0]) <= TH) { continue; }
        var dir = raw[ia0] > 0 ? 1 : -1, len = 0, peak = 0;          // one corner: same way, over the threshold
        while (len < N && Math.abs(raw[(ia0 + len) % N]) > TH && raw[(ia0 + len) % N] * dir > 0) {
          peak = Math.max(peak, Math.abs(raw[(ia0 + len) % N])); len++;
        }
        var a0 = st0 + k0, b0 = a0 + len, sharp = Math.max(0, Math.min(1, (peak - TH) / 0.5));
        var outside = dir > 0 ? BL : BR, inside = dir > 0 ? BR : BL;
        var apex = a0 + len * 0.6, half = Math.max(6, len * 0.3);    // late apex
        bump(inside, apex - half, apex + half * 0.9, apex, 4 + 7 * sharp);
        bump(outside, b0 - len * 0.15, b0 + len * 0.3 + 8, b0 + len * 0.05, 6 + 9 * sharp);   // track-out
        k0 += len;
      }
    }
    if (theme.racingKerbs) {                   // smooth the edges so each kerb is a clean crescent
      [BL, BR].forEach(function (A) {
        for (var pass = 0; pass < 2; pass++) {
          var cp = A.slice();
          for (var q = 0; q < N; q++) {
            var sm = 0; for (var o = -5; o <= 5; o++) { sm += cp[(q + o + N) % N]; }
            A[q] = sm / 11;
          }
        }
      });
    }
    this.bermS = [BL, BR];
  }
  this.gapsWide = this.gaps ? this.gaps.map(function (g) {
    return [g[0] - 0.004, g[1] + 0.004];
  }) : null;
  this.voidAll = !!theme.voidAll;
  // the edge of the map: a fence this far from the road's middle (sides and
  // infields), instead of putting you back on track. Narrow infields stay open
  // grass, so the shortcuts are still there.
  this.boundB = theme.voidAll || theme.rails || theme.arena || theme.noBound ? 0 : KERB_R + (theme.boundW || 48);
  this.phase = 0; this.step = 0; this.ready = false;
  this.rand = rng(7 + themeIdx * 101);
}
Track.prototype.farDist = function (x, y) {
  var gx = (x - 8) / 16, gy = (y - 8) / 16, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  var g = function (a, b) { a = Math.max(0, Math.min(CG - 1, a)); b = Math.max(0, Math.min(CG - 1, b)); return (this.fenceD || this.coarseD)[b * CG + a]; }.bind(this);
  return (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy;
};
var BOUND_T = 5;                                  // fence band thickness
// Fence only where there's real land beyond it: a thin strip of grass between
// two bits of road gets no fence at all (it's a shortcut, not the edge).
// A narrow neck of grass leading from the road into the land behind the
// fence (where the fence line dips over a ridge between two bits of road):
// lift the ridge into the fence line so the fence runs across it, closed.
// NARROWS (theme.narrow: [[f from, f to, half width], ...]): an all-dirt / all-snow track pulls its fences in
// there (eased in and out), e.g. down to the road for a jump over a creek
function narrowAt(th, f, base) {
  var w = base, NR = th.narrow || [], T = 0.012;
  for (var i = 0; i < NR.length; i++) {
    var a = NR[i][0], b = NR[i][1], k = f < a - T || f > b + T ? 0 : f < a ? (f - (a - T)) / T : f > b ? ((b + T) - f) / T : 1;
    k = k * k * (3 - 2 * k);
    w = Math.min(w, base - (base - NR[i][2]) * k);
  }
  return w;
}
Track.prototype.wideAt = function (j) { return this.theme.narrow ? narrowAt(this.theme, (((j % this.N) + this.N) % this.N) / this.N, this.boundB) : this.boundB; };
Track.prototype.closeNecks = function () {
  var D = this.coarseD, F = new Float32Array(D), m = this.boundB + 2, lo = this.boundB - 22, a, b, c;
  for (var pass = 0; pass < 2; pass++) {
    var src = new Float32Array(F);
    for (b = 1; b < CG - 1; b++) {
      for (a = 1; a < CG - 1; a++) {
        c = b * CG + a;
        var v = src[c];
        if (v >= m || v < lo) { continue; }
        // a ridge: higher than both neighbours across it (either way)...
        var ridge = (v >= src[c - 1] && v >= src[c + 1]) || (v >= src[c - CG] && v >= src[c + CG]) ||
                    (v >= src[c - CG - 1] && v >= src[c + CG + 1]) || (v >= src[c - CG + 1] && v >= src[c + CG - 1]);
        if (!ridge) { continue; }
        // ...with the land behind the fence right next to it
        var deepN = 0;
        for (var u = -1; u <= 1; u++) { for (var w = -1; w <= 1; w++) { if (src[c + u * CG + w] >= m) { deepN++; } } }
        if (deepN) { F[c] = m + 1; }
      }
    }
  }
  this.fenceD = F;
};
// ---- the boundary fence, squared off: it runs along the edges of the 16-unit grid,
// between cells inside the course and cells out in the land beyond (straight runs,
// square corners - no curves to tangle). And between two bits of road that are a long
// way apart round the lap, a fence down the middle of the grass between them, so the
// infield isn't a huge shortcut.
// ---- the boundary fence: traced as the outline of the land beyond it (an outline never
// crosses itself, so no spikes or loops), then straightened into long runs at whatever
// angle the edge goes (a curve becomes a few straight sections - no zigzags). Between two
// bits of road a long way apart round the lap, the grass between them counts as land,
// so a fence runs down it and the infield isn't a huge shortcut.
var FENCE_TOL = 5;                                 // how far a straight run may stray from the true edge
// ---- THE BARN (theme.barn = [x, y, dir x, dir y, half length, half width]): a big red barn the
// shortcut lane runs straight through - doors open at both ends, solid walls either side.
var BARN_WH = 28, BARN_RH = 40, BARN_DW = 15, BARN_DH = 24;
function barnFrame(B) {
  var L = Math.hypot(B[2], B[3]) || 1, dx = B[2] / L, dy = B[3] / L, nx = -dy, ny = dx;
  return { P: function (a, c, h) { return [B[0] + dx * a + nx * c, B[1] + dy * a + ny * c, h || 0]; }, dx: dx, dy: dy, nx: nx, ny: ny, BL: B[4], BW: B[5] };
}
// the solid bits, as wall lines: each side wall, round its corners to the door posts
function barnWallLines(B) {
  var F = barnFrame(B), P = function (a, c) { var p = F.P(a, c); return [p[0], p[1]]; }, BL = F.BL, BW = F.BW, D = BARN_DW + 2;
  return [[P(-BL, -D), P(-BL, -BW), P(BL, -BW), P(BL, -D)], [P(-BL, D), P(-BL, BW), P(BL, BW), P(BL, D)]];
}
function maskLine(mask, ln, FH) {                         // a wall line into the solid mask (not drawn as fence)
  for (var q = 0; q + 1 < ln.length; q++) {
    var A = ln[q], B = ln[q + 1], L4 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L4, uy = (B[1] - A[1]) / L4;
    for (var t = -FH; t <= L4 + FH; t += 0.5) {
      for (var w = -FH; w <= FH; w += 0.5) {
        var px = Math.floor(A[0] + ux * t - uy * w), py = Math.floor(A[1] + uy * t + ux * w);
        if (px >= 0 && py >= 0 && px < MAP && py < MAP) { mask[py * MAP + px] = 1; }
      }
    }
  }
}
function barnInside(B, x, y, pad) {
  var F = barnFrame(B), rx = x - B[0], ry = y - B[1];
  return Math.abs(rx * F.dx + ry * F.dy) < F.BL + (pad || 0) && Math.abs(rx * F.nx + ry * F.ny) < F.BW + (pad || 0);
}
// OVER THE ROAD (theme.over: [[f, "bridge" | "gate"]]): a stone arch bridge the road runs under, a ranch gate
// with a hanging sign. Just to look at (nothing to hit). Faces as polygons, like the barn's.
// where the over-the-road things stand, for the fence and the walls: the bridge's stone ends (the fence stops
// against them, not through them) and the gate's posts (solid)
function overFrame(tr, o) {
  var j = Math.floor(o[0] * tr.N) % tr.N;
  return { j: j, x: tr.px[j], y: tr.py[j], tx: tr.tx[j], ty: tr.ty[j], WIDE: tr.theme.dirt && tr.boundB ? tr.boundB + 3 : ROAD_R + 8 };
}
function gatePostAcross(tr) { return tr.theme.dirt && tr.boundB ? tr.boundB - 3 : ROAD_R + 13; }   // (inside the fence line: it looks planted)
function overFenceBlock(tr, x, y) {
  var OV = tr.theme.over || [];
  for (var i = 0; i < OV.length; i++) {
    if (OV[i][1] !== "bridge") { continue; }
    var F = overFrame(tr, OV[i]), dx = x - F.x, dy = y - F.y, al = dx * F.tx + dy * F.ty, ac = Math.abs(-dx * F.ty + dy * F.tx);
    if (Math.abs(al) < 8 && ac > F.WIDE - 6 && ac < F.WIDE + 24) { return true; }
  }
  return false;
}
function overParts(tr) {
  var out = [], th = tr.theme;
  (th.over || []).forEach(function (o) {
    var WIDE = th.dirt && tr.boundB ? tr.boundB + 3 : ROAD_R + 8;      // (all-dirt tracks: spans out to the fences)
    var j = Math.floor(o[0] * tr.N) % tr.N, tx = tr.tx[j], ty = tr.ty[j], nx = -ty, ny = tx, X = tr.px[j], Y = tr.py[j];
    var P = function (a, c, h) { return [X + tx * a + nx * c, Y + ty * a + ny * c, h]; };
    var add = function (p, col) { out.push({ p: p, n: null, o: pk(col), i: pk(col), b: 0 }); };
    var box = function (a0, a1, c0, c1, h0, h1, col, colS) {    // a block: its four sides and top
      add([P(a0, c0, h0), P(a0, c1, h0), P(a0, c1, h1), P(a0, c0, h1)], col);
      add([P(a1, c0, h0), P(a1, c1, h0), P(a1, c1, h1), P(a1, c0, h1)], col);
      add([P(a0, c0, h0), P(a1, c0, h0), P(a1, c0, h1), P(a0, c0, h1)], colS);
      add([P(a0, c1, h0), P(a1, c1, h0), P(a1, c1, h1), P(a0, c1, h1)], colS);
      add([P(a0, c0, h1), P(a1, c0, h1), P(a1, c1, h1), P(a0, c1, h1)], colS);
    };
    if (o[1] === "bridge") {
      var SP = WIDE, W2 = 7, TOP = WIDE > 50 ? 38 : 30, AH = WIDE > 50 ? 31 : 23, n = 14, k, STONE = [196, 194, 188], STD = [150, 146, 140], RAIL = [246, 244, 236];
      var hA = function (c) { var u = c / SP; return Math.abs(u) >= 1 ? 0 : AH * Math.sqrt(1 - u * u); };
      for (k = 0; k < n; k++) {                         // the two faces of the arch, and its underside
        var c0 = -SP + 2 * SP * k / n, c1 = -SP + 2 * SP * (k + 1) / n;
        for (var s = -1; s <= 1; s += 2) {               // stone face, a ring of arch stones round the opening, a ledge along the top
          add([P(s * W2, c0, hA(c0)), P(s * W2, c1, hA(c1)), P(s * W2, c1, TOP), P(s * W2, c0, TOP)], k & 1 ? STONE : [188, 186, 180]);
          var sO = s * (W2 + 0.3);
          add([P(sO, c0, hA(c0)), P(sO, c1, hA(c1)), P(sO, c1, Math.min(TOP - 3, hA(c1) + 3.2)), P(sO, c0, Math.min(TOP - 3, hA(c0) + 3.2))], k & 1 ? [164, 160, 152] : [176, 172, 164]);
          add([P(sO, c0, TOP - 2), P(sO, c1, TOP - 2), P(sO, c1, TOP), P(sO, c0, TOP)], [214, 212, 206]);
        }
        add([P(-W2, c0, hA(c0)), P(W2, c0, hA(c0)), P(W2, c1, hA(c1)), P(-W2, c1, hA(c1))], STD);
      }
      for (var sd = -1; sd <= 1; sd += 2) {             // the solid ends either side, sloping down into the banks
        var e0 = sd * SP, e1 = sd * (SP + 22);
        for (var s2 = -1; s2 <= 1; s2 += 2) { add([P(s2 * W2, e0, 0), P(s2 * W2, e1, 0), P(s2 * W2, e1, TOP * 0.35), P(s2 * W2, e0, TOP)], STONE); }
        add([P(-W2, e0, TOP), P(W2, e0, TOP), P(W2, e1, TOP * 0.35), P(-W2, e1, TOP * 0.35)], STD);
        add([P(-W2, e1, 0), P(W2, e1, 0), P(W2, e1, TOP * 0.35), P(-W2, e1, TOP * 0.35)], STD);
      }
      for (var s3 = -1; s3 <= 1; s3 += 2) {             // the white railings along the top
        add([P(s3 * (W2 - 0.5), -SP, TOP + 3), P(s3 * (W2 - 0.5), SP, TOP + 3), P(s3 * (W2 - 0.5), SP, TOP + 4.5), P(s3 * (W2 - 0.5), -SP, TOP + 4.5)], RAIL);
        for (k = -SP; k <= SP + 0.1; k += SP / 4) { add([P(s3 * (W2 - 0.5), k - 0.7, TOP), P(s3 * (W2 - 0.5), k + 0.7, TOP), P(s3 * (W2 - 0.5), k + 0.7, TOP + 5), P(s3 * (W2 - 0.5), k - 0.7, TOP + 5)], RAIL); }
      }
    } else if (o[1] === "gate") {                       // ranch gate: two big posts, a beam across, a sign hanging off it
      var GW = gatePostAcross(tr), WD = [132, 92, 56], WDS = [104, 70, 42];
      box(-1.6, 1.6, -GW - 1.6, -GW + 1.6, 0, 38, WD, WDS);
      box(-1.6, 1.6, GW - 1.6, GW + 1.6, 0, 38, WD, WDS);
      box(-1.3, 1.3, -GW - 6, GW + 6, 33, 36.5, WD, WDS);
      add([P(-0.4, -9, 33), P(-0.4, -8.6, 33), P(-0.4, -8.6, 30), P(-0.4, -9, 30)], [60, 50, 40]);       // the chains
      add([P(-0.4, 8.6, 33), P(-0.4, 9, 33), P(-0.4, 9, 30), P(-0.4, 8.6, 30)], [60, 50, 40]);
      add([P(-0.5, -15, 22), P(-0.5, 15, 22), P(-0.5, 15, 30), P(-0.5, -15, 30)], [92, 62, 36]);         // the sign: a dark frame...
      add([P(-0.7, -14, 23), P(-0.7, 14, 23), P(-0.7, 14, 29), P(-0.7, -14, 29)], [236, 220, 176]);      // ...cream board...
      add([P(-0.8, -2.2, 24), P(-0.8, 2.2, 24), P(-0.8, 1.4, 28), P(-0.8, -1.4, 28)], [230, 180, 50]);   // ...a cow bell painted on it
      add([P(-0.9, -0.6, 23.2), P(-0.9, 0.6, 23.2), P(-0.9, 0.6, 24.2), P(-0.9, -0.6, 24.2)], [120, 80, 30]);
      for (var tk = -12; tk <= 12; tk += 24) {          // and some stripes either side of it
        add([P(-0.8, tk - 2.5, 25), P(-0.8, tk + 2.5, 25), P(-0.8, tk + 2.5, 26), P(-0.8, tk - 2.5, 26)], [150, 100, 60]);
        add([P(-0.8, tk - 2.5, 26.8), P(-0.8, tk + 2.5, 26.8), P(-0.8, tk + 2.5, 27.6), P(-0.8, tk - 2.5, 27.6)], [150, 100, 60]);
      }
    }
  });
  return out;
}
// every face of it, for the renderer: {p: corners, n: outward normal (3D), o: outside colour, i: inside colour, b: depth bias}
function barnParts(B) {
  var F = barnFrame(B), P = F.P, BL = F.BL, BW = F.BW, WH = BARN_WH, RH = BARN_RH, DW = BARN_DW, DH = BARN_DH, out = [], s, a;
  var RED = [178, 50, 42], REDD = [150, 40, 34], IN = [98, 64, 42], WHT = [244, 240, 228], ROOF = [96, 70, 60], ROOFI = [70, 50, 40];
  var add = function (p, n, o, i, b) { out.push({ p: p, n: n, o: pk(o), i: pk(i), b: b || 0 }); };
  for (s = -1; s <= 1; s += 2) {                          // the two ends, each with its big open doorway
    var A = s * BL, n = [F.dx * s, F.dy * s, 0];
    add([P(A, -BW, 0), P(A, -DW, 0), P(A, -DW, WH), P(A, -BW, WH)], n, RED, IN);
    add([P(A, DW, 0), P(A, BW, 0), P(A, BW, WH), P(A, DW, WH)], n, RED, IN);
    add([P(A, -DW, DH), P(A, DW, DH), P(A, DW, WH), P(A, -DW, WH)], n, RED, IN);
    add([P(A, -BW - 2, WH), P(A, BW + 2, WH), P(A, 0, RH + 1)], n, RED, IN);
    // white trim: the door frame, the eave line, the corners, the hayloft hatch
    var A2 = A + s * 0.4;
    add([P(A2, -DW - 2, 0), P(A2, -DW, 0), P(A2, -DW, DH + 2), P(A2, -DW - 2, DH + 2)], n, WHT, IN, -0.2);
    add([P(A2, DW, 0), P(A2, DW + 2, 0), P(A2, DW + 2, DH + 2), P(A2, DW, DH + 2)], n, WHT, IN, -0.2);
    add([P(A2, -DW, DH), P(A2, DW, DH), P(A2, DW, DH + 2), P(A2, -DW, DH + 2)], n, WHT, IN, -0.2);
    add([P(A2, -BW, WH - 1.5), P(A2, BW, WH - 1.5), P(A2, BW, WH), P(A2, -BW, WH)], n, WHT, IN, -0.2);
    add([P(A2, -BW, 0), P(A2, -BW + 2, 0), P(A2, -BW + 2, WH), P(A2, -BW, WH)], n, WHT, IN, -0.2);
    add([P(A2, BW - 2, 0), P(A2, BW, 0), P(A2, BW, WH), P(A2, BW - 2, WH)], n, WHT, IN, -0.2);
    add([P(A2, -5, WH + 2), P(A2, 5, WH + 2), P(A2, 5, WH + 9), P(A2, -5, WH + 9)], n, WHT, IN, -0.2);
    add([P(A2 + s * 0.3, -3.5, WH + 3.5), P(A2 + s * 0.3, 3.5, WH + 3.5), P(A2 + s * 0.3, 3.5, WH + 7.5), P(A2 + s * 0.3, -3.5, WH + 7.5)], n, [60, 34, 26], IN, -0.4);
  }
  var STEP = 2 * BL / 8;
  for (a = -BL; a < BL - 0.01; a += STEP) {               // the long sides (in short pieces, so they sort with the karts)
    var a1 = Math.min(BL, a + STEP), alt = Math.round((a + BL) / STEP) & 1;
    for (s = -1; s <= 1; s += 2) {
      add([P(a, s * BW, 0), P(a1, s * BW, 0), P(a1, s * BW, WH), P(a, s * BW, WH)], [F.nx * s, F.ny * s, 0], alt ? RED : REDD, IN);
      // the roof slopes, a bit of overhang
      var r0 = a === -BL ? a - 3 : a, r1 = a1 >= BL - 0.01 ? a1 + 3 : a1, hn = (BW + 3) / (RH - WH + 2);
      add([P(r0, s * (BW + 3), WH - 2), P(r1, s * (BW + 3), WH - 2), P(r1, 0, RH), P(r0, 0, RH)],
          [F.nx * s, F.ny * s, hn], ROOF, ROOFI);
    }
  }
  return out;
}
Track.prototype.gridFence = function () {
  if (this.gF) { return this.gF; }
  var FX = this.theme.fence;
  if (FX) {                                              // a fence drawn by hand: an outer border and infield outlines (straight runs, exactly where wanted)
    var flines = [FX.outer].concat(FX.inner || []).map(function (P) { return P.concat([P[0]]); });
    var fmask = new Uint8Array(MAP * MAP), FH = BOUND_T / 2;
    flines.forEach(function (ln) {
      for (var q = 0; q + 1 < ln.length; q++) {
        var A = ln[q], B = ln[q + 1], L4 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L4, uy = (B[1] - A[1]) / L4;
        for (var t = -FH; t <= L4 + FH; t += 0.5) {
          for (var w = -FH; w <= FH; w += 0.5) {
            var px = Math.floor(A[0] + ux * t - uy * w), py = Math.floor(A[1] + uy * t + ux * w);
            if (px >= 0 && py >= 0 && px < MAP && py < MAP) { fmask[py * MAP + px] = 1; }
          }
        }
      }
    });
    if (this.theme.barn) { barnWallLines(this.theme.barn).forEach(function (ln) { maskLine(fmask, ln, FH); }); }
    this.gF = { lines: flines, mask: fmask, hand: FX };
    return this.gF;
  }
  this.boundOK(0, 0);                                    // (builds bOK: which land is real land)
  var N = this.N, m = this.boundB + 2, D = this.fenceD || this.coarseD, a, b, c, i;
  var F = new Float32Array(CG * CG);
  for (c = 0; c < CG * CG; c++) { F[c] = this.bOK[c] ? D[c] : Math.min(D[c], m - 1); }
  // the strip between two far-apart bits of road: land too
  var self = this, farJ = function (c1, c2) { var d = Math.abs(self.coarse[c1] - self.coarse[c2]); d = Math.min(d, N - d); return d > N * 0.12; };
  for (b = 1; b < CG - 1; b++) {
    for (a = 1; a < CG - 1; a++) {
      c = b * CG + a;
      if (F[c] >= m || D[c] < KERB_R + 20) { continue; }
      if (farJ(c, c + 1) || farJ(c, c + CG) || farJ(c, c - 1) || farJ(c, c - CG)) { F[c] = m + 6; }
    }
  }
  if (this.theme.cuts) {                                 // a shortcut track: no fence across it
    for (c = 0; c < CG * CG; c++) { if (this.onCut((c % CG) * 16 + 8, Math.floor(c / CG) * 16 + 8, 22)) { F[c] = Math.min(F[c], m - 1); } }
  }
  // marching squares over the cell centres (16a + 8): the line where F = m
  var segs = [], P = function (ax, ay, bx, by, va, vb) { var t = (m - va) / (vb - va); return [ax + (bx - ax) * t, ay + (by - ay) * t]; };
  for (b = 0; b < CG - 1; b++) {
    for (a = 0; a < CG - 1; a++) {
      var v0 = F[b * CG + a], v1 = F[b * CG + a + 1], v2 = F[(b + 1) * CG + a + 1], v3 = F[(b + 1) * CG + a];
      var x0 = a * 16 + 8, y0 = b * 16 + 8, x1 = x0 + 16, y1 = y0 + 16;
      var k = (v0 >= m ? 1 : 0) | (v1 >= m ? 2 : 0) | (v2 >= m ? 4 : 0) | (v3 >= m ? 8 : 0);
      if (k === 0 || k === 15) { continue; }
      var eT = function () { return P(x0, y0, x1, y0, v0, v1); }, eR = function () { return P(x1, y0, x1, y1, v1, v2); };
      var eB = function () { return P(x0, y1, x1, y1, v3, v2); }, eL = function () { return P(x0, y0, x0, y1, v0, v3); };
      var L = { 1: [[eL, eT]], 2: [[eT, eR]], 3: [[eL, eR]], 4: [[eR, eB]], 5: [[eL, eT], [eR, eB]], 6: [[eT, eB]], 7: [[eL, eB]],
                8: [[eB, eL]], 9: [[eB, eT]], 10: [[eT, eR], [eB, eL]], 11: [[eB, eR]], 12: [[eR, eL]], 13: [[eR, eT]], 14: [[eT, eL]] }[k];
      for (i = 0; i < L.length; i++) { segs.push([L[i][0](), L[i][1]()]); }
    }
  }
  // join the little pieces into lines
  var key = function (p) { return Math.round(p[0] * 4) + "," + Math.round(p[1] * 4); }, ends = {}, used = new Uint8Array(segs.length), lines = [];
  for (i = 0; i < segs.length; i++) { [0, 1].forEach(function (e) { var kk = key(segs[i][e]); (ends[kk] = ends[kk] || []).push([i, e]); }); }
  var nextFrom = function (p, skip) { var L2 = ends[key(p)] || []; for (var q = 0; q < L2.length; q++) { if (!used[L2[q][0]] && L2[q][0] !== skip) { return L2[q]; } } return null; };
  for (i = 0; i < segs.length; i++) {
    if (used[i]) { continue; }
    used[i] = 1;
    var line = [segs[i][0], segs[i][1]], nx;
    while ((nx = nextFrom(line[line.length - 1], -1))) { used[nx[0]] = 1; line.push(segs[nx[0]][1 - nx[1]]); }
    while ((nx = nextFrom(line[0], -1))) { used[nx[0]] = 1; line.unshift(segs[nx[0]][1 - nx[1]]); }
    if (line.length > 2) { lines.push(line); }
  }
  // straighten: keep only the corners that matter (Douglas-Peucker)
  var simp = function (pts) {
    if (pts.length < 3) { return pts; }
    var A = pts[0], B = pts[pts.length - 1], dx = B[0] - A[0], dy = B[1] - A[1], L3 = Math.hypot(dx, dy), worst = -1, wi = 0;
    for (var q = 1; q < pts.length - 1; q++) {
      var d = L3 < 1e-6 ? Math.hypot(pts[q][0] - A[0], pts[q][1] - A[1]) : Math.abs((pts[q][0] - A[0]) * dy - (pts[q][1] - A[1]) * dx) / L3;
      if (d > worst) { worst = d; wi = q; }
    }
    if (worst <= FENCE_TOL) { return [A, B]; }
    var l = simp(pts.slice(0, wi + 1)), r = simp(pts.slice(wi));
    return l.slice(0, -1).concat(r);
  };
  lines = lines.map(function (ln) {
    var closed = key(ln[0]) === key(ln[ln.length - 1]);
    if (closed && ln.length > 4) {                       // a closed outline: split at the far point so both halves simplify
      var far2 = 0, fd = -1;
      for (var q = 0; q < ln.length; q++) { var dd = Math.hypot(ln[q][0] - ln[0][0], ln[q][1] - ln[0][1]); if (dd > fd) { fd = dd; far2 = q; } }
      return simp(ln.slice(0, far2 + 1)).slice(0, -1).concat(simp(ln.slice(far2)));
    }
    return simp(ln);
  });
  if (this.theme.barn) {                                 // (no fence inside the barn: its own walls instead) - cut the lines where they run through it
    var BB = this.theme.barn, cutL = [];
    lines.forEach(function (ln) {
      var run = [];
      for (var q = 0; q < ln.length; q++) {
        var A = ln[q], B = ln[q + 1] || A, nS = q + 1 < ln.length ? Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 2)) : 1;
        for (var u = 0; u < nS; u++) {
          var p = [A[0] + (B[0] - A[0]) * u / nS, A[1] + (B[1] - A[1]) * u / nS];
          if (barnInside(BB, p[0], p[1], 3)) { if (run.length > 1) { cutL.push(run); } run = []; }
          else if (u === 0 || !run.length) { run.push(p); }
          else if (u === nS - 1 || barnInside(BB, A[0] + (B[0] - A[0]) * (u + 1) / nS, A[1] + (B[1] - A[1]) * (u + 1) / nS, 3)) { run.push(p); }
        }
      }
      if (run.length > 1) { cutL.push(run); }
    });
    lines = cutL;
  }
  // the wall itself, painted along the straightened lines (so you hit exactly what you see)
  var mask = new Uint8Array(MAP * MAP), H = BOUND_T / 2;
  lines.forEach(function (ln) {
    for (var q = 0; q + 1 < ln.length; q++) {
      var A = ln[q], B = ln[q + 1], L4 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L4, uy = (B[1] - A[1]) / L4;
      for (var t = -H; t <= L4 + H; t += 0.5) {
        for (var w = -H; w <= H; w += 0.5) {
          var px = Math.floor(A[0] + ux * t - uy * w), py = Math.floor(A[1] + uy * t + ux * w);
          if (px >= 0 && py >= 0 && px < MAP && py < MAP) { mask[py * MAP + px] = 1; }
        }
      }
    }
  });
  if (this.theme.barn) { barnWallLines(this.theme.barn).forEach(function (ln) { maskLine(mask, ln, H); }); }
  var selfG = this;
  (this.theme.over || []).forEach(function (o) {           // the gate's posts: solid
    if (o[1] !== "gate") { return; }
    var F = overFrame(selfG, o), GA = gatePostAcross(selfG);
    for (var s = -1; s <= 1; s += 2) {
      var cx = F.x - F.ty * s * GA, cy = F.y + F.tx * s * GA;
      maskLine(mask, [[cx - F.tx * 0.3, cy - F.ty * 0.3], [cx + F.tx * 0.3, cy + F.ty * 0.3]], 1.8);
    }
  });
  this.gF = { lines: lines, mask: mask, F: F, m: m };
  return this.gF;
};
// a pixel of the fence? 1 = the fence, 2 = the land beyond it, 0 = the course
Track.prototype.gridWallAt = function (x, y) {
  var G = this.gridFence();
  if (x < 0 || y < 0 || x >= MAP || y >= MAP) { return 2; }
  if (G.mask[(y | 0) * MAP + (x | 0)]) { return 1; }
  if (G.hand) {                                          // (a hand-drawn fence: beyond it = outside the border, or inside an infield)
    if (!pointInPoly(x, y, G.hand.outer)) { return 2; }
    for (var hi = 0; G.hand.inner && hi < G.hand.inner.length; hi++) { if (pointInPoly(x, y, G.hand.inner[hi])) { return 2; } }
    return 0;
  }
  var gx = (x - 8) / 16, gy = (y - 8) / 16, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  var g = function (a, b) { a = Math.max(0, Math.min(CG - 1, a)); b = Math.max(0, Math.min(CG - 1, b)); return G.F[b * CG + a]; };
  var v = (g(ix, iy) * (1 - fx) + g(ix + 1, iy) * fx) * (1 - fy) + (g(ix, iy + 1) * (1 - fx) + g(ix + 1, iy + 1) * fx) * fy;
  return v >= G.m ? 2 : 0;
};
// (no fence piece where the ground there isn't actually fence - a gap, a pond, the road)
Track.prototype.gridSkip = function (x, y) { return this.surface(x, y) !== K_WALL; };
Track.prototype.boundOK = function (x, y) {
  if (this.theme.narrow && !this.fenceD) {             // the narrows: the fence line comes in (see narrowAt)
    var FN = new Float32Array(this.coarseD);
    for (var cn = 0; cn < CG * CG; cn++) { FN[cn] += this.boundB - this.wideAt(this.coarse[cn]); }
    this.fenceD = FN;
  }
  if (!this.bOK) {
    // pockets of land beyond the fence line, by connected coarse cells: a big
    // one keeps its fence; a small pocket or thin strip between two bits of
    // road stays open grass (a shortcut, not the edge)
    var lab = new Int32Array(CG * CG).fill(-1), sizes = [], c, m = this.boundB + 2, st = [];
    for (c = 0; c < CG * CG; c++) {
      if (lab[c] >= 0 || (this.fenceD || this.coarseD)[c] < m) { continue; }
      var id = sizes.length, n = 0, edge = false; lab[c] = id; st.push(c);
      while (st.length) {
        var q = st.pop(), qa = q % CG, qb = (q / CG) | 0; n++;
        if (qa === 0 || qb === 0 || qa === CG - 1 || qb === CG - 1) { edge = true; }
        var nb4 = [qa > 0 ? q - 1 : -1, qa < CG - 1 ? q + 1 : -1, qb > 0 ? q - CG : -1, qb < CG - 1 ? q + CG : -1];
        for (var e = 0; e < 4; e++) {
          var r = nb4[e];
          if (r >= 0 && lab[r] < 0 && (this.fenceD || this.coarseD)[r] >= m) { lab[r] = id; st.push(r); }
        }
      }
      sizes.push(edge ? 1e9 : n);
    }
    var ok = new Uint8Array(CG * CG), minCells = 40;
    for (var b = 0; b < CG; b++) {
      for (var a = 0; a < CG; a++) {
        for (var v = -2; v <= 2 && !ok[b * CG + a]; v++) {
          for (var u = -2; u <= 2; u++) {
            var aa = a + u, bb = b + v;
            if (aa < 0 || bb < 0 || aa >= CG || bb >= CG) { ok[b * CG + a] = 1; break; }
            var L = lab[bb * CG + aa];
            if (L >= 0 && sizes[L] >= minCells) { ok[b * CG + a] = 1; break; }
          }
        }
      }
    }
    this.bOK = ok;
  }
  var cx = Math.max(0, Math.min(CG - 1, x >> 4)), cy = Math.max(0, Math.min(CG - 1, y >> 4));
  return this.bOK[cy * CG + cx] === 1;
};
// a straight railway line across the road at track point jc: steel rails
// on wooden sleepers (null = not on it)
Track.prototype.mineRail = function (x, y, f) {
  var N = this.N, jn = Math.round(f * N) % N, i;
  if (this.mineRuns) {                                   // running along a lane
    for (i = 0; i < this.mineRuns.length; i++) {
      var MR = this.mineRuns[i], inR = ((jn - MR[0]) % N + N) % N <= ((MR[1] - MR[0]) % N + N) % N;
      if (!inR) { continue; }
      var ex = x - this.px[jn], ey = y - this.py[jn], sdr = -ex * this.ty[jn] + ey * this.tx[jn] - MR[2], alr = ex * this.tx[jn] + ey * this.ty[jn];
      var ar = Math.abs(sdr);
      if (ar >= 2.5 && ar < 3.5) { return pk(sdr > 0 ? [200, 200, 210] : [150, 150, 160]); }
      if (ar < 5.5 && (jn & 1) && Math.abs(alr) < 1) { return pk([112, 76, 44]); }
    }
  }
  for (i = 0; i < this.mineRails.length; i++) {
    var RL = this.mineRails[i], jc = RL[0], df = Math.abs(f - jc / this.N);
    if (Math.min(df, 1 - df) > 0.08) { continue; }
    var dx = x - this.px[jc], dy = y - this.py[jc];
    var al = dx * this.tx[jc] + dy * this.ty[jc], sd = -dx * this.ty[jc] + dy * this.tx[jc];
    if (Math.abs(al) > 5.5 || Math.abs(sd) > ROAD_R + 110) { continue; }
    if (RL.length > 1 && (sd - RL[1]) * RL[2] < -5.5) { continue; }      // a spur: only from the lane out to its side
    var aa = Math.abs(al);
    if (aa >= 2.5 && aa < 3.5) { return pk(al > 0 ? [200, 200, 210] : [150, 150, 160]); }
    if (aa < 5.5 && (((sd + 400) | 0) % 5) < 2) { return pk([112, 76, 44]); }
    return null;
  }
  return null;
};
function darker(c) { return (0xFF000000 | ((((c >> 16) & 255) * 0.82) << 16) | ((((c >> 8) & 255) * 0.82) << 8) | ((c & 255) * 0.82)) >>> 0; }
// Built a little per frame so slow PCs never freeze.
Track.prototype.build = function () {
  var i, j, x, y, idx;
  var N = this.N, th = this.theme, R = KERB_R + 3 + (th.berms ? 26 : 0) + (th.rails ? 3 : 0) + (th.terrain === "runoff" ? 24 : (th.terrain === "farm" || th.terrain === "meadow" || th.dirt) ? (th.dirt ? (th.boundW || 48) - 3 : 14) : 0) +   // (run-off bands: the exact distance further out, so their edges are clean curves)
                                       (LIQUID_LOOK[th.voidStyle] || th.voidStyle === "mud" ? FACE_W + 4 : 0);
  if (th.arena && this.phase < 3) { return this.buildArena(); }
  this.distR = R; this.landR = KERB_R + (th.berms ? 26 : 0) + (th.rails ? 3 : 0) + 1;
  if (this.phase === 0) {                 // distance to the centre line
    var end = Math.min(N, this.step + 20);
    for (i = this.step; i < end; i++) {
      var px = this.px[i], py = this.py[i];
      var x0 = Math.max((px | 0) - R, 0), x1 = Math.min((px | 0) + R + 1, MAP);
      var y0 = Math.max((py | 0) - R, 0), y1 = Math.min((py | 0) + R + 1, MAP);
      for (y = y0; y < y1; y++) {
        for (x = x0; x < x1; x++) {
          var d = Math.hypot(x - px, y - py);
          idx = y * MAP + x;
          if (d < this.dist[idx]) { this.dist[idx] = d; this.near[idx] = i; }
        }
      }
    }
    this.step = end;
    if (end >= N) { this.phase = 1; this.step = 0; }   // (every track gets the coarse grid: boundaries use it)
    return 0.35 * end / N;
  }
  if (this.phase === 1) {                 // coarse grid (new tracks only)
    var cEnd = Math.min(CG * CG, this.step + 128);
    for (var c = this.step; c < cEnd; c++) {
      var cx = (c % CG) * 16 + 8, cy = Math.floor(c / CG) * 16 + 8;
      var best = 1e18, bj = 0;
      for (j = 0; j < N; j++) {
        var ex = this.px[j] - cx, ey = this.py[j] - cy, e = ex * ex + ey * ey;
        if (e < best) { best = e; bj = j; }
      }
      this.coarse[c] = bj; this.coarseD[c] = Math.sqrt(best);
    }
    this.step = cEnd;
    if (cEnd >= CG * CG) { this.phase = 2; this.step = 0; }
    return 0.35 + 0.15 * cEnd / (CG * CG);
  }
  if (this.phase === 2) {                 // paint texture + surface map
    var ROAD = th.road;
    var ga = pk(th.groundA), gb = pk(th.groundB), edge = pk(th.edge);
    var ka = pk(th.kerbA), kb = pk(th.kerbB), white = pk([255, 255, 255]);
    var GT = this.gTones || (this.gTones = groundTones(th));
    if (th.terrain === "island" && this.step === 0) { this.islandPrep(); }
    var yEnd = Math.min(MAP, this.step + 32);
    for (y = this.step; y < yEnd; y++) {
      for (x = 0; x < MAP; x++) {
        idx = y * MAP + x;
        var dd = this.dist[idx], col = groundAt(th, GT, x, y);
        var kind = K_GROUND;
        if (th.legacy) {                  // original tracks: unchanged
          if (dd < ROAD_R) {
            kind = K_ROAD;
            if (dd >= ROAD_R - 2.5) { col = edge; } else {
              var nz = ((this.rand() * 15) | 0) - 7;
              col = pk([ROAD[0] + nz, ROAD[1] + nz, ROAD[2] + nz]);
            }
          } else if (dd < KERB_R) {
            kind = K_KERB;
            col = ((this.near[idx] >> 1) & 1) ? ka : kb;
          } else if (this.boundB) {
            var lb = this.gridWallAt(x, y);
            if (lb === 1 && !(th.cuts && this.onCut(x + 0.5, y + 0.5, 3))) { kind = K_WALL; col = pk(mix(th.groundA, [40, 30, 20], 0.55)); }
            else if (lb === 2 && !th.fence) { col = darker(col); }   // beyond the fence: a bit darker
          }
          this.kind[idx] = kind; this.tex[idx] = col;
          continue;
        }
        var cell = (y >> 4) * CG + (x >> 4);
        j = dd < R ? this.near[idx] : this.coarse[cell];
        var f = j / N, gap = dd < KERB_R && inRanges(f, this.gaps);
        var sideX = (x - this.px[j]) * -this.ty[j] + (y - this.py[j]) * this.tx[j];
        if (th.notches && dd < KERB_R + RAIL_W + 1 && !gap && notchAt(th, f, sideX, j)) { gap = true; }   // a bite out of the boardwalk's edge
        if (th.laneGaps && dd < KERB_R && !gap) {          // a hole in one lane only (jump it from that lane's ramp)
          for (var lg = 0; lg < th.laneGaps.length; lg++) {
            var LG = th.laneGaps[lg];
            if (f >= LG[0] && f < LG[1] && sideX * LG[2] > Math.max(3, splitHalf(th.splits || [], f))) { gap = true; break; }
          }
        }
        var divW = th.splits ? splitHalf(th.splits, f) : 0;
        if (dd < ROAD_R && !gap && divW > 0 && Math.abs(sideX) < divW && th.splitHole) {   // a platform with a hole in the middle: the lanes go round it
          if (Math.abs(sideX) > divW - 1.6) { kind = K_ROAD; col = pk(shade(th.kerbA, 0.55)); }        // the cut plank ends, in shadow
          else { kind = K_VOID; col = pk([30, 60, 110]); }
          this.kind[idx] = kind; this.tex[idx] = col;
          continue;
        }
        if (dd < ROAD_R && !gap && divW > 0 && Math.abs(sideX) < divW) {   // the island that splits the road in two: kerbs, then grass / dirt
          var stripe = ((j >> 1) & 1) === 0, DC = th.divCol || [th.kerbA, th.kerbB];
          if (Math.abs(sideX) > divW - 2.5) { kind = K_KERB; col = pk(DC[stripe ? 0 : 1]); }
          else {
            kind = K_GROUND; var ih = ghash(x, y);
            col = pk(th.divFill ? (ih < 0.5 ? th.divFill : shade(th.divFill, 0.9)) : (ih < 0.5 ? th.groundA : th.groundB));
          }
          this.kind[idx] = kind; this.tex[idx] = col;
          continue;
        }
        if (dd < ROAD_R && !gap) {
          kind = K_ROAD;
          if (th.dirt) {                       // a dirt farm road: packed earth, two worn wheel ruts, no painted edge
            // smooth packed earth: broad soft light and shade, barely any grain
            var nzd = ((this.rand() * 6) | 0) - 3, bd = Math.round((gn(x + 300, y, 90) - 0.5) * 16);
            if (this.rand() < 0.004) { bd -= 22; }                      // the odd pebble
            col = pk([ROAD[0] + nzd + bd, ROAD[1] + nzd + bd, ROAD[2] + nzd + (bd >> 1)]);
          } else if (dd >= ROAD_R - 2.5) { col = (th.plankRanges && inRanges(f, th.plankRanges)) ? pk(th.railCol || [92, 62, 36]) : edge; }
          else if (th.planks || (th.plankRanges && inRanges(f, th.plankRanges))) {
            col = this.plank(x, y, j);
            var bh = th.holes ? this.plankHole(x, y, j) : 0;
            if (bh === 2) { this.kind[idx] = K_VOID; this.tex[idx] = pk([30, 60, 110]); continue; }   // broken through: the water below
            if (bh === 1) { col = pk(shade(th.plankCol || th.road, 0.45)); }                         // splintered edge
            if (bh === 3) { col = pkShade(col, 0.62); }                                               // rotten boards round it
          } else if (th.rainbow) {             // colour road: bands of colour along the road, shimmering
            var side = (x - this.px[j]) * -this.ty[j] + (y - this.py[j]) * this.tx[j];
            var band = Math.max(0, Math.min(6, Math.floor((side + ROAD_R) / (2 * ROAD_R) * 7)));
            var rbc = RAINBOW[band], gl2 = 0.85 + 0.15 * Math.sin(j * 0.12 + band);
            if (this.rand() < 0.012) { gl2 = 1.5; }
            col = pk([Math.min(255, rbc[0] * gl2) | 0, Math.min(255, rbc[1] * gl2) | 0, Math.min(255, rbc[2] * gl2) | 0]);
          } else {
            var rn = th.roadNoise || 15;
            var nz2 = ((this.rand() * rn) | 0) - (rn >> 1);
            if (th.roadNoise && this.rand() < 0.02) { nz2 -= 30; }       // pebbles
            col = pk([ROAD[0] + nz2, ROAD[1] + nz2, ROAD[2] + nz2]);
          }
          var feat = this.feature(x, y, j);
          if (feat) { kind = feat[0]; col = feat[1]; }
          else if (th.shallows && inRanges(f, th.shallows) && dd < ROAD_R - 2.5) {   // streams across the road
            var chR = beachChan(th, x, y, f);
            if (chR > 0.15) {
              var dpR = Math.min(30, Math.max(1, Math.round((chR - 0.15) * 70)));
              col = beachWaterCol(dpR + 4, x, y, x, y, 0); this.terr[idx] = T_SHALLOW; this.depth[idx] = dpR + 4;
            } else if (chR > 0.02) { col = pk(this.rand() < 0.5 ? [192, 166, 118] : [200, 174, 126]); }   // damp sand
          }
        } else if (this.bermS && dd < R && !gap && this.bermAt(x, y, j, dd)) {
          var bk = this.bermAt(x, y, j, dd);
          kind = bk[0]; col = bk[1];
        } else if (th.rails && dd >= KERB_R && dd < KERB_R + RAIL_W && !gap && !railGapAt(th, f, sideX) && !(th.cuts && this.onCut(x + 0.5, y + 0.5, 6))) {
          kind = K_WALL; col = pk([96, 100, 112]);       // guard rail all the way round
        } else if (th.dirt && dd < (th.narrow ? this.wideAt(j) : this.boundB) && !gap && !(this.boundB && this.gridWallAt(x, y))) {   // (the fence line wins where it runs in close)   // the dirt runs right out to the fence, fraying into a little grass at its foot
          var BW8 = th.narrow ? this.wideAt(j) : this.boundB;
          if (dd < BW8 - 6 + gn(x, y, 22) * 4) {
            kind = K_ROAD; var nze = ((this.rand() * 6) | 0) - 3 + Math.round((gn(x + 300, y, 90) - 0.5) * 16) - (dd > this.boundB - 12 ? 8 : 0);
            col = pk([ROAD[0] + nze, ROAD[1] + nze, ROAD[2] + nze]);
            var fte = this.feature(x, y, j);                  // (mole holes and jumps reach out here too)
            if (fte) { kind = fte[0]; col = fte[1]; }
          } else { kind = K_GROUND; col = pk(ghash(x, y) < 0.5 ? th.groundA : th.groundB); }
        } else if (dd < KERB_R && !gap) {
          kind = K_KERB;
          col = ((this.near[idx] >> 1) & 1) ? ka : kb;
          if (th.plankRanges && inRanges(f, th.plankRanges)) { col = pk(((this.near[idx] >> 1) & 1) ? [112, 76, 44] : [92, 62, 36]); }   // the boardwalk's edge boards
          else if (th.rainbow) { col = pk(RAINBOW[(j >> 2) % 7]); }                                                          // colour blocks along the edge
          if (th.bigRamps) {                 // big ramps run right over the kerbs
            var fk = this.feature(x, y, j);
            if (fk && fk[0] === K_RAMP) { kind = K_RAMP; col = pk([200, 90, 20]); }
          }
        } else if (gap || this.voidAll || inRanges(f, th.voidRanges) ||
                   (this.ponds && dd >= KERB_R && this.inPond(x, y)) ||
                   (inRanges(f, this.gapsWide) &&
                    (dd < R ? dd : this.coarseD[cell]) < KERB_R + (th.gapWide || 70))) {
          kind = K_VOID;
          // no surf in gaps; far from the road, the coarse distance gives the depth
          col = pk(th.chasmRock ? chasmFloor(th.chasmRock, x, y) : voidColor(th.space ? "space" : th.voidStyle, x, y, gap ? 99 : (dd < R ? dd : this.coarseD[cell])));
        } else if (this.boundB && kind === K_GROUND && dd >= ((th.fence || th.dirt) ? KERB_R + 3 : R)) {   // (a hand-drawn fence can run close by the road)
          var nb = this.gridWallAt(x, y);                // the boundary fence's footing (squared off)
          if (nb === 1 && !(th.cuts && this.onCut(x + 0.5, y + 0.5, 3))) { kind = K_WALL; col = pk(mix(th.groundA, [40, 30, 20], 0.55)); }   // (a gap where a shortcut goes through)
          else if (nb === 2 && !th.fence) { col = darker(col); }
        }
        if (th.terrain === "isles" && kind === K_GROUND) {   // sandy islands in the sea, boardwalks between them
          var IA = this.islesAt(x, y, (dd < R ? dd : this.coarseD[cell]) - KERB_R, col, f);
          if (IA[0] < 0) { kind = K_VOID; } else { this.terr[idx] = IA[0]; }
          col = IA[1];
        } else if (th.terrain && kind === K_GROUND) {
          var TA = th.terrain === "island" ? this.islandAt(x, y, (dd < R ? dd : this.coarseD[cell]) - KERB_R, col, f) :
                   terrainAt(th, x, y, (dd < R ? dd : this.coarseD[cell]) - KERB_R, col, f);
          this.terr[idx] = TA[0]; col = TA[1]; if (TA[2]) { this.depth[idx] = TA[2]; }
        }
        if (this.mineRails && kind !== K_VOID && kind !== K_WALL) { var mrc = this.mineRail(x, y, f); if (mrc) { col = mrc; } }
        this.kind[idx] = kind; this.tex[idx] = col;
      }
    }
    this.step = yEnd;
    if (yEnd >= MAP) { this.phase = 3; }
    return 0.5 + 0.3 * yEnd / MAP;
  }
  if (this.phase === 3) {
    this.trees = []; this.tries = 0;
    if (th.arena) {                       // arenas: fixed blocks, no start line
      var bl = th.arena.blocks;
      for (i = 0; i < bl.length; i++) { this.trees.push([bl[i][0], bl[i][1], true]); }
      // the liquid below the edges, seen past the drop (cliffs, water, lava)
      this.landDist = CLIFF_LOOK[th.voidStyle] && !th.flatVoid ? landDistance(this.kind) : null;
      this.stilts = null;
      // the walls are painted on the floor; a low fence in the arena's style runs along the
      // middle of each one for height (short pieces, so it sorts with the karts). Joined ends
      // stop at the corner point; loose ends run to the end of the wall
      this.wallSegs = [];
      this.boundSegs = [];
      var AW = this.arenaWS || (this.arenaWS = arenaWallSegs(th.arena)), WTa = th.arena.wallT || 4;
      for (i = 0; i < AW.length; i++) {
        var sg = AW[i], sdx = sg[2] - sg[0], sdy = sg[3] - sg[1], sl0 = Math.hypot(sdx, sdy) || 1, sux = sdx / sl0, suy = sdy / sl0;
        var e0 = sg[4] ? WTa : 0.5, e1 = sg[5] ? WTa : 0.5;     // (joined: back to the corner point)
        var fx0 = sg[0] + sux * e0, fy0 = sg[1] + suy * e0, fx1 = sg[2] - sux * e1, fy1 = sg[3] - suy * e1;
        var sl = Math.hypot(fx1 - fx0, fy1 - fy0), np = Math.max(1, Math.round(sl / 8));
        this.wallSegs.push(sg);
        for (var pi = 0; pi < np; pi++) {
          var u0 = pi / np, u1 = (pi + 1) / np;
          this.boundSegs.push([fx0 + (fx1 - fx0) * u0, fy0 + (fy1 - fy0) * u0, fx0 + (fx1 - fx0) * u1, fy0 + (fy1 - fy0) * u1,
                               0, this.boundSegs.length]);
        }
      }
      this.placeBoxes();
      this.miniScale = Math.floor(MAP / 48);
      this.mini = new Uint8Array(48 * 48);
      this.step = 0; this.phase = 5;
      return 0.85;
    }
    this.startLine();
    this.paintDecks();
    this.paintGrates();
    this.paintCuts();
    this.paintCreek();
    this.paintMudStretch();
    this.paintIceCut();
    this.paintJumpWalls();
    for (i = 0; i < (th.hazards || []).length; i++) {        // the mine carts' railway / the planes' taxiway
      if (th.hazards[i][0] === "rail") { this.stampLoop(this.railLoop(th.hazards[i]), th.hazards[i][4]); }
    }
    this.landDist = CLIFF_LOOK[th.voidStyle] && !th.flatVoid ? landDistance(this.kind) : null;
    // boardwalks stand on stilts: a post each side every few metres
    this.stilts = null;
    if ((th.planks || th.plankRanges) && !th.flatVoid) {   // (a flat void: no posts, nothing is drawn under the deck)
      this.stilts = new Uint8Array(MAP * MAP);
      for (i = 0; i < N; i += 4) {
        if (this.gaps && inRanges(i / N, this.gaps)) { continue; }
        if (!th.planks && !inRanges(i / N, th.plankRanges)) { continue; }
        for (var ss = -1; ss <= 1; ss += 2) {
          var spx = this.px[i] - this.ty[i] * ss * (KERB_R - 2.5), spy = this.py[i] + this.tx[i] * ss * (KERB_R - 2.5);
          for (var oy = -2; oy <= 2; oy++) {
            for (var ox2 = -2; ox2 <= 2; ox2++) {
              var qx = Math.round(spx) + ox2, qy = Math.round(spy) + oy;
              if (qx < 0 || qy < 0 || qx >= MAP || qy >= MAP) { continue; }
              var pd2 = Math.hypot(qx - spx, qy - spy);
              if (pd2 < 1.9) { this.stilts[qy * MAP + qx] = pd2 < 0.9 ? 2 : 1; }
            }
          }
        }
      }
    }
    // the take-off ramps are real wedges you drive up (drawn in 3D)
    this.rampGeo = (this.farmRampGeo || []).slice();
    for (i = 0; i < this.ramps.length; i++) {
      var rr = this.ramps[i];
      this.rampGeo.push({ x: this.px[rr], y: this.py[rr], tx: this.tx[rr], ty: this.ty[rr], j: rr,
                          from: -RAMP_RUN, to: 4.5, w: th.bigRamps ? KERB_R - 0.5 : ROAD_R, h: RAMP_HV });
    }
    this.railSegs = [];
    if (th.rails) {                           // one long unbroken rail each side (gaps only at the crossing)
      var self = this;
      var railIn = function (k, rs) {          // where the rail starts: past the wide berm on the outside of a turn
        return KERB_R + (self.bermS ? self.bermS[rs > 0 ? 1 : 0][k] : 0);
      };
      // a rail point is only left out where another road runs through it (the crossing)
      var railOK = function (k, rs, ia, noDist) {
        if (railGapAt(th, k / N, rs)) { return false; }                 // (a broken stretch of rail: fall off there)
        if (self.gaps && inRanges(k / N, self.gaps)) { return false; }  // (nothing over a gap: the section just ends)
        if (th.cuts) { var xc = self.px[k] - self.ty[k] * rs * (ia + 1), yc = self.py[k] + self.tx[k] * rs * (ia + 1); if (self.onCut(xc, yc, 8)) { return false; } }
        if (th.decks) { var xr = self.px[k] - self.ty[k] * rs * (ia + 1), yr = self.py[k] + self.tx[k] * rs * (ia + 1); if (deckAt(self, xr, yr, 1)) { return false; } }
        if (th.notches && notchAt(th, k / N, rs * KERB_R, k)) { return false; }
        var x = self.px[k] - self.ty[k] * rs * (ia + 1), y = self.py[k] + self.tx[k] * rs * (ia + 1);
        var ix = x | 0, iy = y | 0;
        if (ix < 0 || iy < 0 || ix >= MAP || iy >= MAP) { return false; }
        if (noDist) { return true; }
        return !(self.dist[iy * MAP + ix] < ia - 2);       // nearer some other bit of road
      };
      for (var rs = -1; rs <= 1; rs += 2) {
        if (th.sharp) { this.railSegs = this.railSegs.concat(this.sharpRails(rs, railIn, railOK)); continue; }
        for (i = 0; i < N; i += 2) {
          var i2 = (i + 2) % N, ia = railIn(i, rs), ib = railIn(i2, rs);
          if (!railOK(i, rs, ia) || !railOK(i2, rs, ib)) { continue; }
          this.railSegs.push([this.px[i] - this.ty[i] * rs * ia, this.py[i] + this.tx[i] * rs * ia,
                              this.px[i2] - this.ty[i2] * rs * ib, this.py[i2] + this.tx[i2] * rs * ib, rs, i]);
        }
      }
    }
    if (th.decks) { this.railSegs = this.railSegs.concat(this.deckRails()); }   // (the wide decks' own rails)
    if (th.sharp) { this.railSegs = joinRailEnds(this.railSegs, 7); }       // (where two rails nearly meet - a deck's rail and the road's - close the little gap)
    if (th.sharp) { this.matchRailWalls(); }                                 // (what you bump into = the rail you can see)
    this.boundSegs = [];
    if (this.boundB) {                        // the boundary fence: along the grid edges (8-unit pieces, sorted one by one)
      var GF = this.gridFence(), selfS = this;
      GF.lines.forEach(function (ln) {                     // each straight run, in 8-unit pieces (each sorted with everything else)
        for (var q = 0; q + 1 < ln.length; q++) {
          var A = ln[q], B = ln[q + 1], L5 = Math.hypot(B[0] - A[0], B[1] - A[1]), np = Math.max(1, Math.round(L5 / 8));
          for (var pp = 0; pp < np; pp++) {
            var u0 = pp / np, u1 = (pp + 1) / np, mx = A[0] + (B[0] - A[0]) * (u0 + u1) / 2, my = A[1] + (B[1] - A[1]) * (u0 + u1) / 2;
            if (selfS.gridSkip(mx, my)) { continue; }
            if (selfS.theme.over && overFenceBlock(selfS, mx, my)) { continue; }
            selfS.boundSegs.push([A[0] + (B[0] - A[0]) * u0, A[1] + (B[1] - A[1]) * u0, A[0] + (B[0] - A[0]) * u1, A[1] + (B[1] - A[1]) * u1, 1, selfS.boundSegs.length]);
          }
        }
      });
    }
    if (th.median) {                          // the infield: a flower bed down the middle, balloons floating over it
      var md = th.median;
      for (var mq = 0; mq + 1 < md.length; mq++) {
        var mx0 = md[mq][0], my0 = md[mq][1], mx1 = md[mq + 1][0], my1 = md[mq + 1][1];
        var mL = Math.hypot(mx1 - mx0, my1 - my0), mux = (mx1 - mx0) / mL, muy = (my1 - my0) / mL;
        var FL = [[255, 90, 120], [255, 220, 60], [120, 170, 255], [255, 255, 255]];
        for (var mys = Math.floor(Math.min(my0, my1)) - 10; mys <= Math.max(my0, my1) + 10; mys++) {
          for (var mxs = Math.floor(Math.min(mx0, mx1)) - 10; mxs <= Math.max(mx0, mx1) + 10; mxs++) {
            var mal = (mxs - mx0) * mux + (mys - my0) * muy, mac = (mxs - mx0) * -muy + (mys - my0) * mux;
            var ends = mal < 0 ? -mal : mal > mL ? mal - mL : 0;
            if (Math.hypot(ends, mac) > 9) { continue; }
            var midx = mys * MAP + mxs;
            if (this.kind[midx] !== K_GROUND) { continue; }
            var edgeB = Math.hypot(ends, mac) > 7.5;
            var hsh = ((mxs * 73856093) ^ (mys * 19349663)) >>> 0;
            this.tex[midx] = pk(edgeB ? [250, 240, 220] : (hsh % 7 === 0 ? FL[hsh % 4] : (hsh % 3 ? [64, 140, 54] : [74, 156, 60])));
          }
        }
        if (th.balloonRow) {
          var bn = Math.max(1, Math.round(mL / 34));
          for (var bp = 0; bp <= bn; bp++) {
            this.trees.push([mx0 + mux * mL * bp / bn, my0 + muy * mL * bp / bn, false, "balloon"]);
          }
        }
      }
    }
    if (this.bermS && th.wallProp) {           // tyre stacks along each wall: touching, no gaps
      // they're only the look - the wall band under them does the bumping, so
      // nothing can wedge between two stacks
      var gapT = (SCENERY[th.wallProp].size || 8) * 0.55;
      for (var sd = 0; sd < 2; sd++) {
        var px0 = null, py0 = null, carry = 0;
        for (i = 0; i <= N; i++) {
          var ii = i % N, bw2 = this.bermS[sd][ii];
          if (bw2 < 6) { px0 = null; continue; }
          var off = (KERB_R + bw2 + 3) * (sd ? 1 : -1);
          var wx = this.px[ii] - this.ty[ii] * off, wy = this.py[ii] + this.tx[ii] * off;
          if (px0 === null) { px0 = wx; py0 = wy; carry = 0; this.trees.push([wx, wy, false, th.wallProp]); continue; }
          var segL = Math.hypot(wx - px0, wy - py0), u = gapT - carry;
          while (u <= segL) {                     // evenly spaced along the wall line
            var qx = px0 + (wx - px0) * u / segL, qy = py0 + (wy - py0) * u / segL;
            if (this.surface(qx, qy) === K_WALL) { this.trees.push([qx, qy, false, th.wallProp]); }
            u += gapT;
          }
          carry = segL - (u - gapT); px0 = wx; py0 = wy;
        }
      }
    }
    this.phase = 4;
    return 0.8;
  }
  if (this.phase === 4) {                 // scenery: 600 attempts per step
    if (this.tries === 0) { this.lampN = 0; if (this.theme.lampRow) { this.lampRow(this.theme.lampRow); this.lampN = this.trees.length; } }
    var stop = this.tries + 600;
    // same density of scenery on bigger maps
    var treeGoal = Math.round(70 * (MAP / 1024) * (MAP / 1024)) + (this.lampN || 0);   // (lamps in rows don't count)
    while (this.trees.length < treeGoal && this.tries < 30000 && this.tries < stop) {
      this.tries++;
      this.tryTree();
    }
    if (this.trees.length >= treeGoal || this.tries >= 30000) {
      this.placeBoxes();
      this.miniScale = Math.floor(MAP / 48);
      this.mini = new Uint8Array(48 * 48);
      this.step = 0; this.phase = 5;
    }
    return 0.8 + 0.05 * this.trees.length / 70;
  }
  // phase 5: minimap (drop-offs left out), 4 rows of cells per step
  var b = this.miniScale, yStop = Math.min(48 * b, this.step + 4 * b);
  for (y = this.step; y < yStop; y++) {
    for (x = 0; x < 48 * b; x++) {
      var kk = this.kind[y * MAP + x];
      if (kk === K_WALL && this.boundB && !(this.dist[y * MAP + x] < this.distR)) { continue; }   // (not the boundary fence)
      if (kk !== K_GROUND && kk !== K_VOID) {
        this.mini[Math.floor(y / b) * 48 + Math.floor(x / b)] = 1;
      }
    }
  }
  this.step = yStop;
  if (yStop >= 48 * b) { this.ready = true; }
  return 0.85 + 0.05 * yStop / (48 * b);
};
// Ramps and boost pads painted on the road. Returns [kind, colour] or null.
function jumpHeight(J, a) { return J.land ? J.h * (1 - a / J.len) : J.h * a / J.len; }
Track.prototype.jumpLocal = function (J, x, y) {   // [along, across] in the ramp's frame
  var ex = x - J.x, ey = y - J.y;
  return [ex * J.dx + ey * J.dy, -ex * J.dy + ey * J.dx];
};
// inner edge of a ramp's guard wall at this distance along (slanted at the front)
function jumpWallIn(J, a) {
  if (a >= 0) { return J.wallIn; }
  return J.wallIn + (J.wallOut - J.wallIn) * (a / J.wallFrom);
}
Track.prototype.paintJumpWalls = function () {
  for (var n = 0; n < this.jumps.length; n++) {
    var J = this.jumps[n], R = 80, cx = J.x + J.dx * J.len / 2, cy = J.y + J.dy * J.len / 2;
    for (var y = Math.max(0, (cy - R) | 0); y < Math.min(MAP, cy + R); y++) {
      for (var x = Math.max(0, (cx - R) | 0); x < Math.min(MAP, cx + R); x++) {
        var L = this.jumpLocal(J, x, y), a = L[0], c = Math.abs(L[1]);
        if (a < J.wallFrom || a > J.wallTo || c > J.wallOut) { continue; }
        if (c >= jumpWallIn(J, a)) {
          this.kind[y * MAP + x] = K_WALL; this.tex[y * MAP + x] = pk([90, 90, 98]);
        }
      }
    }
  }
};
// Outside of a sharp turn: a wide striped berm you can drive on, then a tyre wall
Track.prototype.bermAt = function (x, y, j, dd) {
  var across = (x - this.px[j]) * -this.ty[j] + (y - this.py[j]) * this.tx[j];
  var w = this.bermS[across > 0 ? 1 : 0][j], th = this.theme;
  if (w < 1 || dd < KERB_R - 1) { return null; }
  if (dd < KERB_R + w) {
    var band = Math.floor((dd - KERB_R + 40) / 4.5) & 1, st = (j >> 2) & 1;
    return [K_KERB, pk(st ? th.kerbA : th.kerbB)];
  }
  if (th.rails) {                                     // a guard rail right round the outside
    if (dd < KERB_R + w + RAIL_W) { return [K_WALL, pk([96, 100, 112])]; }
    return null;
  }
  if (dd < KERB_R + w + 6 && w > 3) { return [K_WALL, pk(((j >> 1) & 1) ? [34, 34, 40] : [70, 70, 78])]; }
  return null;
};
// Boardwalk planks running across the road, with dark seams and nail heads
// HOLES IN THE BOARDWALK (theme.holes: [[f, across, length, width], ...]): planks gone - square across the
// boards, a ragged end on each plank - and the water below (fall in). 2 = hole, 1 = its splintered edge
// boards laid lengthwise (the way you drive): long strips, each board ending at its own place; at a cut corner
// the strips meet on the diagonal, mitred
Track.prototype.plankAlong = function (x, y, j) {
  var al = j * 4 + (x - this.px[j]) * this.tx[j] + (y - this.py[j]) * this.ty[j];
  var ac = (x - this.px[j]) * -this.ty[j] + (y - this.py[j]) * this.tx[j];
  return plankAlongCol(this.theme, al, ac, this.rand());
};
function plankAlongCol(th, al, ac, rnd) {
  var W = th.plankCol || th.road, SW = 4.6, u = ac + 200, n = Math.floor(u / SW), fu = u - n * SW;
  if (fu < 0.75) { return pk([W[0] * 0.42, W[1] * 0.42, W[2] * 0.42]); }               // the gap between strips
  var L = 26 + (((n * 2654435761) >>> 0) % 9), s = al + ((n * 40503) % 97), b = Math.floor(s / L), fs = s - b * L;
  if (fs < 0.8) { return pk([W[0] * 0.5, W[1] * 0.5, W[2] * 0.5]); }                   // where one board ends and the next starts
  if (fs > 2 && fs < 2.8 && (fu > 1.6 && fu < 2.3 || fu > 3.2 && fu < 3.9)) { return pk([W[0] * 0.62, W[1] * 0.62, W[2] * 0.55]); }   // nails
  var h = ((((n * 73856093) ^ (b * 19349663)) >>> 0) % 9) - 4;                       // each board its own shade
  var g = Math.sin(s * 0.7 + n * 2.3) > 0.82 ? -10 : 0, nz = ((rnd * 7) | 0) - 3 + h * 4 + g;
  return pk([W[0] + nz, W[1] + nz * 0.9, W[2] + nz * 0.7]);
}
Track.prototype.plankHole = function (x, y, j) {
  var H = this.theme.holes, N = this.N;
  for (var k = 0; k < H.length; k++) {
    var r = Math.floor(H[k][0] * N) % N, dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -12 || dj > 12) { continue; }
    var al = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r], ac = (x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r] - H[k][1];
    var n = Math.floor((j * 4 + ((x - this.px[j]) * this.tx[j] + (y - this.py[j]) * this.ty[j])) / 6);   // which plank (they run across)
    var rag = ((n * 2654435761) >>> 0) % 5 - 2;                     // each plank snapped off at its own length
    var hw = H[k][3] / 2 + rag * 0.8, hl = H[k][2] / 2;
    if (Math.abs(al) < hl && Math.abs(ac) < hw) { return Math.abs(al) > hl - 0.9 || Math.abs(ac) > hw - 1 ? 1 : 2; }
    if (Math.abs(al) < hl + 4 && Math.abs(ac) < hw + 5) { return 3; }      // rotten, dark planks round it (you see it coming)
  }
  return 0;
};
// NOTCHES (theme.notches: [[f from, f to, side, depth, jagged]]): the edge broken away inward by depth (jagged:
// snapped-off boards, each its own length); clean ones on both sides make a narrow neck
function notchAt(th, f, sideX, j) {
  var NT = th.notches;
  for (var i = 0; i < NT.length; i++) {
    var n = NT[i];
    if (f < n[0] || f >= n[1] || sideX * n[2] <= 0) { continue; }
    var d = n[3], u = (f - n[0]) / (n[1] - n[0]);
    if (n[4]) { d *= Math.min(1, Math.min(u, 1 - u) * 5) * 0.7 + 0.3; d += ghash(j, 77) * 5 - 2.5; }
    if (Math.abs(sideX) > KERB_R - d) { return true; }
  }
  return false;
}
function railGapAt(th, f, side) {                       // theme.railGaps: [[f from, f to, side (-1 / 1)]] - the rail's broken away there
  if (th.railOn) {                                     // (theme.railOn: the rail is only there in these stretches)
    for (var q = 0; q < th.railOn.length; q++) { var RO = th.railOn[q]; if (f >= RO[0] && f < RO[1] && side * RO[2] > 0) { return false; } }
    return true;
  }
  var G = th.railGaps;
  if (!G) { return false; }
  for (var i = 0; i < G.length; i++) { if (f >= G[i][0] && f < G[i][1] && side * G[i][2] > 0) { return true; } }
  return false;
}
Track.prototype.plank = function (x, y, j) {
  if (this.theme.plankAlong) { return this.plankAlong(x, y, j); }
  var along = (x - this.px[j]) * this.tx[j] + (y - this.py[j]) * this.ty[j];
  var across = (x - this.px[j]) * -this.ty[j] + (y - this.py[j]) * this.tx[j];
  var s = j * 4 + along, n = Math.floor(s / 6), f = s - n * 6, W = this.theme.plankCol || this.theme.road;
  if (f < 0.9) { return pk([W[0] * 0.35, W[1] * 0.35, W[2] * 0.35]); }   // seam
  var h = ((n * 2654435761) >>> 0) % 7 - 3;                               // each plank its own shade
  if (f > 2.6 && f < 3.6 && (Math.abs(Math.abs(across) - 22) < 1 || Math.abs(across) < 0.6)) {
    return pk([60, 50, 46]);                                             // nails
  }
  var g = Math.sin(across * 0.9 + n * 3.1) > 0.75 ? -14 : 0;             // grain
  var nz = ((this.rand() * 9) | 0) - 4 + h * 5 + g;
  return pk([W[0] + nz, W[1] + nz * 0.8, W[2] + nz * 0.6]);
};
// how high the ramp wedge is here (0 off it)
Track.prototype.rampAt = function (x, y) {             // the ramp (lip) you're on, if any
  for (var q = 0; this.flatPadGeo && q < this.flatPadGeo.length; q++) {
    var P2 = this.flatPadGeo[q], qx = x - P2.x, qy = y - P2.y, qal = qx * P2.tx + qy * P2.ty, qac = -qx * P2.ty + qy * P2.tx - P2.c;
    if (Math.abs(qal) < 6 && Math.abs(qac) < P2.w + 2) { return P2; }
  }
  for (var i = 0; this.rampGeo && i < this.rampGeo.length; i++) {
    var g = this.rampGeo[i], dx = x - g.x, dy = y - g.y, al = dx * g.tx + dy * g.ty, ac = -dx * g.ty + dy * g.tx - (g.off || 0);
    if (al > g.from - 2 && al < g.to + 5 && Math.abs(ac) < g.w + 2) { return g; }
  }
  return null;
};
Track.prototype.dirtJumpAt = function (x, y) {           // the hump you're on: [jump, along, height here]
  for (var i = 0; this.dirtGeo && i < this.dirtGeo.length; i++) {
    var g = this.dirtGeo[i], dx = x - g.x, dy = y - g.y, al = dx * g.tx + dy * g.ty, ac = Math.abs(-dx * g.ty + dy * g.tx);
    if (al > -g.up && al < g.down && ac < g.w) { return [g, al, dirtHumpH(g, al, ac)]; }
  }
  return null;
};
function dirtHumpH(g, al, ac) {                          // smooth rise, rounded crest, short drop; shoulders round off at the sides
  var u = al < 0 ? 1 + al / g.up : 1 - al / g.down;
  var hh = g.h * (al < 0 ? Math.sin(u * Math.PI / 2) : u * u * (3 - 2 * u));
  var sw = Math.min(1, (g.w - ac) / 5);
  return hh * sw * sw * (3 - 2 * sw);
}
Track.prototype.rampHeight = function (x, y) {
  if (this.dirtGeo && this.dirtGeo.length) { var dg = this.dirtJumpAt(x, y); if (dg) { return dg[2]; } }
  for (var i = 0; this.rampGeo && i < this.rampGeo.length; i++) {
    var g = this.rampGeo[i], dx = x - g.x, dy = y - g.y;
    var al = dx * g.tx + dy * g.ty, ac = -dx * g.ty + dy * g.tx - (g.off || 0);
    if (al > g.from && al < g.to && Math.abs(ac) < g.w) { return g.h * (al - g.from) / (g.to - g.from); }
  }
  return 0;
};
Track.prototype.feature = function (x, y, j) {
  var N = this.N, k, r, dj, along, across, th0 = this.theme;
  if (th0.strips || th0.bumpBars || th0.bumpDots) {
    var FX = this.boardFeat || (this.boardFeat = (th0.strips || []).map(function (f) { return [0, Math.floor(f * N) % N]; })
              .concat((th0.bumpBars || []).map(function (b) { return [1, Math.floor(b[0] * N) % N, b[1], b[2]]; }))
              .concat((th0.bumpDots || []).map(function (b) { return [2, Math.floor(b[0] * N) % N, b[1]]; })));
    for (k = 0; k < FX.length; k++) {
      var F9 = FX[k];
      r = F9[1]; dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
      if (dj < -4 || dj > 4) { continue; }
      along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
      across = (x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r];
      if (F9[0] === 0 && Math.abs(along) < 3) {                     // a speed strip: red and yellow zigzag right across
        var zz = along + Math.abs((((across + 300) % 6) + 6) % 6 - 3) * 0.9;
        return [K_PAD, pk(Math.abs(along) > 2.4 ? [250, 236, 120] : (Math.floor((zz + 9) / 1.6) & 1) ? [226, 34, 30] : [252, 214, 40])];
      }
      if (F9[0] === 1 && Math.abs(along) < 2.6 && Math.abs(across - F9[2]) < F9[3]) {   // a low ramp bar: hop over it (lit face, bright top, shadow behind)
        return [K_BUMP, pk(along < -1 ? [236, 156, 26] : along < 0.8 ? [255, 206, 70] : [150, 92, 18])];
      }
      if (F9[0] === 2) {                                            // a round hump
        var rd = Math.hypot(along, across - F9[2]);
        if (rd < 5) { var sh2 = (along + (across - F9[2]) * 0.4) / 5; return [K_BUMP, pk(rd > 4.3 ? [150, 116, 70] : [222 - sh2 * 30, 182 - sh2 * 26, 120 - sh2 * 18])]; }
      }
    }
  }
  for (k = 0; this.flatPadGeo && k < this.flatPadGeo.length; k++) {   // a flat jump pad: a yellow board, white edges
    var PG = this.flatPadGeo[k], pdx = x - PG.x, pdy = y - PG.y, pal = pdx * PG.tx + pdy * PG.ty, pac = -pdx * PG.ty + pdy * PG.tx - PG.c;
    if (Math.abs(pal) < 3.4 && Math.abs(pac) < PG.w) { return [K_RAMP, pk(Math.abs(pal) > 2.5 || Math.abs(pac) > PG.w - 1 ? [250, 248, 220] : [236, 220, 60])]; }
  }
  for (k = 0; this.decalGeo && k < this.decalGeo.length; k++) {      // decals: boards nailed across in an X, patches of lighter boards
    var DG2 = this.decalGeo[k], ddx = x - DG2.x, ddy = y - DG2.y, dal = ddx * DG2.tx + ddy * DG2.ty, dac = -ddx * DG2.ty + ddy * DG2.tx - DG2.c;
    if (Math.abs(dal) > 14 || Math.abs(dac) > 14) { continue; }
    if (DG2.k === "x") {
      var u1 = (dal + dac) * 0.7071, v1 = (dal - dac) * 0.7071;
      if ((Math.abs(u1) < 8 && Math.abs(v1) < 1.6) || (Math.abs(v1) < 8 && Math.abs(u1) < 1.6)) { return [K_ROAD, pk(Math.abs(u1) < 8 && Math.abs(v1) < 1.6 && Math.abs(v1) > 1 || Math.abs(u1) < 1.6 && Math.abs(u1) > 1 && Math.abs(v1) < 8 ? [96, 70, 50] : [150, 112, 84])]; }
    } else {
      var row = Math.floor((dal + 14) / 4.6), off2 = (row & 1) * 3.5, colb = Math.floor((dac + 14 + off2) / 7.5), fa2 = (dal + 14) - row * 4.6, fc2 = (dac + 14 + off2) - colb * 7.5;
      if (((row * 7 + colb * 13) % 5) < 3) { return [K_ROAD, pk(fa2 < 0.8 || fc2 < 0.8 ? [80, 56, 40] : [160, 116, 86])]; }
    }
  }
  for (k = 0; this.farmRampGeo && k < this.farmRampGeo.length; k++) {
    var FG = this.farmRampGeo[k], fdx = x - FG.x, fdy = y - FG.y, fal = fdx * FG.tx + fdy * FG.ty, fac = -fdx * FG.ty + fdy * FG.tx - FG.off;
    if (fal > -4.5 && fal < 4.5 && Math.abs(fac) < FG.w) { return [K_RAMP, pk(FG.style === "pad" ? [240, 228, 110] : FG.style === "hay" ? [222, 186, 92] : FG.style === "snow" ? [232, 242, 252] : [236, 230, 214])]; }
  }
  if (this.dirtGeo && this.dirtGeo.length) {
    var dgj = this.dirtJumpAt(x, y);
    if (dgj) {                                            // lit face going up, shadowed back; the crest is the take-off
      var G0 = dgj[0], R0 = this.theme.road, sl = dgj[1] < 0 ? 14 * (G0.h / G0.up) / 0.33 : -18, nz0 = ((this.rand() * 8) | 0) - 4;
      if (dgj[2] < 0.4) { sl = 0; }
      var crest = dgj[1] > -2.5 && dgj[1] < 0.5;
      return [crest ? K_BUMP : K_ROAD, pk([R0[0] + sl + nz0 + (crest ? 14 : 0), R0[1] + sl * 0.85 + nz0 + (crest ? 12 : 0), R0[2] + sl * 0.6 + nz0])];
    }
  }
  for (k = 0; this.moleHoles && k < this.moleHoles.length; k++) {
    var mh = this.moleHoles[k], md = Math.hypot(x - mh.x, y - mh.y);
    if (md < 4.4) {                                       // a mole hole: a dark round hole in the dirt
      var nzh = ((this.rand() * 8) | 0) - 4;
      return [K_ROAD, pk(md < 3 ? [44, 28, 16] : md < 3.8 ? [120, 78, 38] : [this.theme.road[0] - 26 + nzh, this.theme.road[1] - 22 + nzh, this.theme.road[2] - 14 + nzh])];
    }
  }
  for (k = 0; k < this.puddles.length; k++) {        // rain puddles: slippery
    var pd = this.puddles[k];
    r = pd[0];
    dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -(pd[2] / 4) - 3 || dj > pd[2] / 4 + 3) { continue; }
    along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
    across = (x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r] - pd[1];
    var e = (along / pd[2]) * (along / pd[2]) + (across / pd[3]) * (across / pd[3]) +
            0.12 * Math.sin(along * 0.9 + across * 0.7 + k);
    if (e < 1) {
      var R2 = this.theme.road;
      if (this.theme.mud) { return [K_PUDDLE, pk(e > 0.78 ? [R2[0] - 30, R2[1] - 34, R2[2] - 30] : e < 0.4 ? [92, 62, 36] : [108, 74, 44])]; }   // (a farm: slick brown mud)
      var pc = e > 0.78 ? [R2[0] - 22, R2[1] - 20, R2[2] - 14] :          // wet rim
               (Math.abs(along + across * 0.6 - pd[2] * 0.3) < 1.2 && e < 0.6) ? [190, 205, 225] :   // sky glint
               e < 0.35 ? [58, 72, 104] : [72, 88, 118];
      return [K_PUDDLE, pk(pc)];
    }
  }
  for (k = 0; k < this.bumps.length; k++) {          // dirt mounds right across the road
    r = this.bumps[k];
    dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -4 || dj > 4) { continue; }
    along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
    if (Math.abs(along) < 6) {
      var B = this.theme.road, sh = along < -3 ? 22 : along < 0 ? 38 : along < 3 ? -30 : -48;
      if (Math.abs(along + 0.3) < 0.7) { sh = 60; }                       // ridge line
      var bn = ((this.rand() * 9) | 0) - 4, CL8 = function (v) { return Math.max(0, Math.min(255, v)); };   // (kept in range: a light road would overflow)
      return [K_BUMP, pk([CL8(B[0] + sh + bn), CL8(B[1] + sh * 0.8 + bn), CL8(B[2] + sh * 0.6 + bn)])];
    }
  }
  for (k = 0; k < this.ramps.length; k++) {
    r = this.ramps[k];
    dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -4 || dj > 4) { continue; }
    along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
    if (Math.abs(along) < 4.5) {
      across = (x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r];
      var c = Math.abs(across) > ROAD_R - 3 ? [255, 255, 255] :
              along < -1.5 ? [200, 90, 20] : along < 1.5 ? [250, 150, 40] :
              [255, 222, 120];
      return [K_RAMP, pk(c)];
    }
  }
  for (k = 0; k < this.laneRamps.length; k++) {     // a ramp across one lane of a split
    r = this.laneRamps[k][0];
    dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -4 || dj > 4) { continue; }
    along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
    across = ((x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r]) * this.laneRamps[k][1];
    if (Math.abs(along) < 4.5 && across > 3) {
      var c2 = across > ROAD_R - 3 ? [255, 255, 255] : along < -1.5 ? [200, 90, 20] : along < 1.5 ? [250, 150, 40] : [255, 222, 120];
      return [K_RAMP, pk(c2)];
    }
  }
  for (k = 0; k < this.pads.length; k++) {
    r = this.pads[k][0];
    dj = ((j - r + N + (N >> 1)) % N) - (N >> 1);
    if (dj < -4 || dj > 4) { continue; }
    along = (x - this.px[r]) * this.tx[r] + (y - this.py[r]) * this.ty[r];
    across = (x - this.px[r]) * -this.ty[r] + (y - this.py[r]) * this.tx[r] -
             this.pads[k][1];
    if (Math.abs(along) < 6 && Math.abs(across) < 8) {
      if (Math.abs(along) > 5 || Math.abs(across) > 7) {
        return [K_PAD, pk([255, 255, 255])];
      }
      var v = along + Math.abs(across) * 0.9;       // forward chevrons
      var arrow = (Math.floor((v + 20) / 3.5) & 1) === 1;
      return [K_PAD, pk(arrow ? [255, 240, 90] : [30, 150, 255])];
    }
  }
  return null;
};
// shortcut tracks through the grass: worn dirt (still grass to drive on - slow, unless you're boosting)
// a side road given as control points: a centripetal Catmull-Rom spline through them, sampled every 2 units -
// a smooth curve with no kinks (and no overshoot), so its edges, kerbs and sand come out as clean, even curves
function cutSpline(P) {
  var out = [], n = P.length;
  var get = function (i) {                                // (past the ends: carry straight on)
    if (i < 0) { return [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]]; }
    if (i >= n) { return [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]]; }
    return P[i];
  };
  for (var i = 0; i < n - 1; i++) {
    var p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    var d01 = Math.pow(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 0.5) || 1e-4, d12 = Math.pow(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), 0.5) || 1e-4,
        d23 = Math.pow(Math.hypot(p3[0] - p2[0], p3[1] - p2[1]), 0.5) || 1e-4;
    var t0 = 0, t1 = d01, t2 = t1 + d12, t3 = t2 + d23, steps = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2));
    for (var k = 0; k < steps; k++) {
      var t = t1 + (t2 - t1) * k / steps, pt = [0, 0];
      for (var a = 0; a < 2; a++) {                        // Barry-Goldman pyramid
        var A1 = (t1 - t) / (t1 - t0) * p0[a] + (t - t0) / (t1 - t0) * p1[a];
        var A2 = (t2 - t) / (t2 - t1) * p1[a] + (t - t1) / (t2 - t1) * p2[a];
        var A3 = (t3 - t) / (t3 - t2) * p2[a] + (t - t2) / (t3 - t2) * p3[a];
        var B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2;
        var B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3;
        pt[a] = (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2;
      }
      out.push(pt);
    }
  }
  out.push(P[n - 1]);
  return out;
}
function cutPts(c) {
  if (c.smooth) { return c._dense || (c._dense = cutSpline(c.pts)); }
  return c.pts || c;
}
Track.prototype.onCut = function (x, y, extra, only) {
  var C = this.theme.cuts || [];
  for (var c = 0; c < C.length; c++) {
    if (only !== undefined && c !== only) { continue; }
    var CP = cutPts(C[c]), W = (C[c].w || 10) + (extra || 0);
    for (var q = 0; q + 1 < CP.length; q++) {
      var a = CP[q], b = CP[q + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      var u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
      if (Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u) < W) { return true; }
    }
  }
  return false;
};
// THE CREEK (theme.creek = [f, half width, bridge side]): a stream right across the track and out into the
// fields. Fly it off the ramp - or take the log bridge on one side, the slow safe way. Fall in: splash.
Track.prototype.paintCreek = function () {
  var C = this.theme.creek;
  if (!C) { return; }
  var N = this.N, jc = Math.floor(C[0] * N) % N, cx = this.px[jc], cy = this.py[jc], tx = this.tx[jc], ty = this.ty[jc];
  var HW = C[1], sd = C[2] === undefined ? 1 : C[2], W = this.boundB ? this.wideAt(jc) - 4 : ROAD_R, BRc = sd * (W - 9), REACH = (this.boundB || KERB_R) + 90;
  var water = pk([60, 140, 210]), R4 = REACH + HW + 10;
  for (var y = Math.max(0, Math.floor(cy - R4)); y < Math.min(MAP, cy + R4); y++) {
    for (var x = Math.max(0, Math.floor(cx - R4)); x < Math.min(MAP, cx + R4); x++) {
      var dx = x + 0.5 - cx, dy = y + 0.5 - cy, al = dx * tx + dy * ty, ac = -dx * ty + dy * tx;
      if (Math.abs(ac) > REACH) { continue; }
      var wig = Math.sin(ac * 0.05) * 6 + gn(x, y, 40) * 3, ea = Math.abs(al - wig);
      if (ea > HW + 3) { continue; }
      var idx = y * MAP + x, jn = this.dist[idx] < 90 ? this.near[idx] : this.coarse[(y >> 4) * CG + (x >> 4)];
      var dj = ((jn - jc + N + (N >> 1)) % N) - (N >> 1);
      if (dj < -40 || dj > 40) { continue; }                         // (another bit of the lap: leave it)
      if (this.kind[idx] === K_WALL) { continue; }                   // the fence carries straight on over it
      if (sd && Math.abs(ac - BRc) < 7.5 && Math.abs(ac) < W + 2 && ea < HW + 4) {   // the log bridge: logs across the water, ends on the banks
        var lg = Math.floor((al + 40) / 2.6) & 1;
        this.kind[idx] = K_ROAD; this.tex[idx] = pk(Math.abs(ac - BRc) > 6.3 ? [96, 66, 40] : lg ? [150, 106, 64] : [132, 92, 54]);
        continue;
      }
      if (ea > HW) {                                                 // the muddy bank
        if (this.kind[idx] !== K_GROUND && this.kind[idx] !== K_ROAD) { continue; }
        this.tex[idx] = pk([128, 92, 56]);
        continue;
      }
      this.kind[idx] = K_VOID; this.tex[idx] = water;
    }
  }
};
// STRETCHES OF MUD (theme.mudStretch = [[f from, f to], ...]): wet slick mud right across the dirt, with dry
// islands here and there. Slippery - the kart drifts wide and follows the wheels late - but no spin, no lost speed.
// (theme.iceStretch: the same, but sheet ice - glassy blue, cracks, glints - with packed snow for the islands)
Track.prototype.paintMudStretch = function () {
  var MS = this.theme.mudStretch, IS = this.theme.iceStretch, k;
  if (MS && typeof MS[0] === "number") { MS = [MS]; }
  for (k = 0; MS && k < MS.length; k++) { this.paintMudOne(MS[k], k, false); }
  for (k = 0; IS && k < IS.length; k++) { this.paintMudOne(IS[k], k + 5, true); }
};
Track.prototype.paintMudOne = function (M, seed, ice) {
  if (ice && this.theme.iceHoles) {                     // where the holes go: a few per sheet, off the middle line, alternating sides
    var nH = this.theme.iceHoles, Nh = this.N, hj0 = Math.floor(M[0] * Nh), hj1 = Math.floor(M[1] * Nh), HX = [0.45, -0.7, 0.25, -0.35, 0.75, -0.5];
    this.iceHoles = [];
    for (var hq = 0; hq < nH; hq++) {
      var hu = (hq + 0.6) / (nH + 0.2), hjj = Math.floor(hj0 + (hj1 - hj0) * hu) % Nh, wH = this.wideAt(hjj) - 10;
      var ha = HX[(hq + seed) % HX.length] * wH, sgn = ha < 0 ? -1 : 1;
      if (Math.abs(ha) < 14) { ha = sgn * 14; }
      this.iceHoles.push([this.px[hjj] - this.ty[hjj] * ha, this.py[hjj] + this.tx[hjj] * ha, 7 + (hq % 2) * 2]);
    }
  } else { this.iceHoles = null; }
  var N = this.N, W = this.boundB ? this.boundB - 2 : KERB_R, j0 = Math.floor(M[0] * N), j1 = Math.floor(M[1] * N), q;
  var minX = MAP, minY = MAP, maxX = 0, maxY = 0;
  for (q = j0; q <= j1; q++) { var qq = q % N; minX = Math.min(minX, this.px[qq]); maxX = Math.max(maxX, this.px[qq]); minY = Math.min(minY, this.py[qq]); maxY = Math.max(maxY, this.py[qq]); }
  for (var y = Math.max(0, Math.floor(minY - W - 4)); y < Math.min(MAP, maxY + W + 4); y++) {
    for (var x = Math.max(0, Math.floor(minX - W - 4)); x < Math.min(MAP, maxX + W + 4); x++) {
      var idx = y * MAP + x;
      if (this.kind[idx] !== K_ROAD || this.dist[idx] > W) { continue; }
      var jn = this.near[idx], dj = ((jn - j0 + N) % N);
      if (dj > j1 - j0) { continue; }
      var u = dj / Math.max(1, j1 - j0), taper = Math.min(1, Math.min(u, 1 - u) * 6);   // (it thins out at both ends)
      var m = gn(x + 40 + seed * 137, y + 90 + seed * 71, 46) * 0.75 + gn(x, y, 16) * 0.25;                   // dry islands where this is low
      if (m < 0.62 - 0.3 * taper) { continue; }
      var sheen = gn(x * 1.7 + 11, y * 0.6, 20) > 0.72, edge = m < 0.66 - 0.3 * taper;
      if (ice && this.iceHoles) {                          // a hole broken in the ice: open water (fall in), a crust of snow round it
        var hk = -1, hd = 1e9;
        for (var q2 = 0; q2 < this.iceHoles.length; q2++) { var IH = this.iceHoles[q2], hdd = Math.hypot(x + 0.5 - IH[0], y + 0.5 - IH[1]) - IH[2]; if (hdd < hd) { hd = hdd; hk = q2; } }
        if (hd < 0) { this.kind[idx] = K_VOID; this.terr[idx] = 0; this.tex[idx] = pk(hd > -1.5 ? [40, 90, 160] : [30, 76, 150]); continue; }
        if (hd < 9) {                                      // thin, dark ice shading out round it (so you see it coming), a bright broken lip
          var tq = Math.max(0, (hd - 1) / 8), tq2 = tq * tq, dth2 = (BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
          tq2 = Math.max(0, Math.min(1, tq2 + dth2));
          this.terr[idx] = T_ICE;
          this.tex[idx] = pk(hd < 1 ? [214, 232, 250] : [Math.round(46 + (156 - 46) * tq2), Math.round(92 + (200 - 92) * tq2), Math.round(170 + (238 - 170) * tq2)]);
          continue;
        }
      }
      if (ice) {                                           // sheet ice: pale rim, glassy blue, long cracks, glints
        var crk = Math.abs(Math.sin(x * 0.11 + Math.sin(y * 0.05 + seed) * 3)) < 0.035;
        this.terr[idx] = T_ICE;
        this.tex[idx] = pk(edge ? [214, 234, 250] : ghash(x, y) < 0.004 ? [255, 255, 255] : crk ? [132, 178, 222] : sheen ? [190, 222, 246] : (ghash(x, y) < 0.5 ? [160, 204, 240] : [154, 198, 236]));
        continue;
      }
      this.terr[idx] = T_MUD;
      this.tex[idx] = pk(edge ? [150, 98, 54] : sheen ? [146, 100, 64] : (ghash(x, y) < 0.5 ? [116, 74, 40] : [110, 70, 38]));
    }
  }
};
// AN ICE CAUSEWAY (a cut with ice: true): a narrow strip of ice over open water - full speed, no boost needed,
// but it's slippery, and off either side you go in
Track.prototype.paintIceCut = function () {
  var CU = this.theme.cuts || [];
  for (var k = 0; k < CU.length; k++) {
    var C = CU[k];
    if (!C.ice) { continue; }
    var P = cutPts(C), minX = MAP, minY = MAP, maxX = 0, maxY = 0, q, WM = (C.water || 26);
    for (q = 0; q < P.length; q++) { minX = Math.min(minX, P[q][0]); maxX = Math.max(maxX, P[q][0]); minY = Math.min(minY, P[q][1]); maxY = Math.max(maxY, P[q][1]); }
    for (var y = Math.max(0, Math.floor(minY - WM - 4)); y < Math.min(MAP, maxY + WM + 4); y++) {
      for (var x = Math.max(0, Math.floor(minX - WM - 4)); x < Math.min(MAP, maxX + WM + 4); x++) {
        var idx = y * MAP + x, sd2 = segsDist(P, x + 0.5, y + 0.5);
        if (sd2 < C.w) {                                   // the ice strip
          if (this.dist[idx] < (this.wideAt(this.near[idx]) - 4)) { continue; }   // (where it meets the track, the track)
          var crk = Math.abs(Math.sin(x * 0.11 + Math.sin(y * 0.05) * 3)) < 0.035;
          this.kind[idx] = K_ROAD; this.terr[idx] = T_ICE;
          this.tex[idx] = pk(sd2 > C.w - 1.6 ? [236, 246, 255] : crk ? [132, 178, 222] : ghash(x, y) < 0.5 ? [168, 210, 242] : [160, 204, 238]);
        } else if (sd2 < WM && this.kind[idx] === K_GROUND) {    // open water either side
          this.kind[idx] = K_VOID; this.terr[idx] = 0;
          this.tex[idx] = pk(sd2 < C.w + 2 ? [60, 120, 190] : ghash(x, y) < 0.5 ? [36, 86, 160] : [40, 92, 166]);
        }
      }
    }
  }
};
function segsDist(P, x, y) {
  var best = 1e9;
  for (var i = 0; i + 1 < P.length; i++) {
    var A = P[i], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1;
    var u = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / L2));
    best = Math.min(best, Math.hypot(x - A[0] - dx * u, y - A[1] - dy * u));
  }
  return best;
}
// DECKS (theme.decks: [{f, from, to, half, hole: [from, to, half]}]): a wide platform built round the track at f
// (along from..to, out to half each side), with an optional hole down the middle; rails round its edge
function deckFrame(tr, D) {
  var j = Math.floor(D.f * tr.N) % tr.N;
  return { j: j, x: tr.px[j], y: tr.py[j], tx: tr.tx[j], ty: tr.ty[j] };
}
function deckAt(tr, x, y, pad) {
  var DK = tr.theme.decks || [];
  for (var i = 0; i < DK.length; i++) {
    var D = DK[i], F = deckFrame(tr, D), al = (x - F.x) * F.tx + (y - F.y) * F.ty, ac = (x - F.x) * -F.ty + (y - F.y) * F.tx;
    if (al > D.from - pad && al < D.to + pad && Math.abs(ac) < D.half + pad) { return { D: D, al: al, ac: ac, F: F }; }
  }
  return null;
}
Track.prototype.paintDecks = function () {
  var DK = this.theme.decks;
  if (!DK) { return; }
  var th = this.theme;
  for (var i = 0; i < DK.length; i++) {
    var D = DK[i], F = deckFrame(this, D), R9 = Math.hypot(Math.max(-D.from, D.to), D.half) + 8;
    for (var y = Math.max(0, Math.floor(F.y - R9)); y < Math.min(MAP, F.y + R9); y++) {
      for (var x = Math.max(0, Math.floor(F.x - R9)); x < Math.min(MAP, F.x + R9); x++) {
        var idx = y * MAP + x, al = (x + 0.5 - F.x) * F.tx + (y + 0.5 - F.y) * F.ty, ac = (x + 0.5 - F.x) * -F.ty + (y + 0.5 - F.y) * F.tx;
        if (al < D.from - RAIL_W || al > D.to + RAIL_W || Math.abs(ac) > D.half + RAIL_W) { continue; }
        var kd = this.kind[idx];
        if (al < D.from || al > D.to || Math.abs(ac) > D.half) {                           // just outside: the deck's rail (solid)
          if (kd === K_VOID && (Math.abs(ac) > D.half || Math.abs(ac) > KERB_R)) { this.kind[idx] = K_WALL; this.tex[idx] = pk(th.kerbB); }
          continue;
        }
        if (D.hole && al > D.hole[0] && al < D.hole[1] && Math.abs(ac) < D.hole[2]) {      // the hole: the water below
          if (kd === K_RAMP) { continue; }
          var edgeH = al > D.hole[1] - 1.5 || Math.abs(ac) > D.hole[2] - 1.2;
          this.kind[idx] = edgeH ? K_ROAD : K_VOID; this.tex[idx] = pk(edgeH ? shade(th.plankCol || th.road, 0.45) : voidColor(th.voidStyle, x, y, 99));
          if (!edgeH && al < D.hole[0] + 6) { var rg = ghash(Math.floor(ac * 1.1 + 50), 5) * 6; if (al < D.hole[0] + rg) { this.kind[idx] = K_ROAD; this.tex[idx] = pk(shade(th.plankCol || th.road, 0.55)); } }   // the broken board ends
          continue;
        }
        if (kd === K_RAMP || kd === K_PAD || kd === K_BUMP) { continue; }
        this.kind[idx] = K_ROAD;
        this.tex[idx] = Math.abs(ac) > D.half - 3 ? pk(((Math.floor(al / 3)) & 1) ? th.kerbA : th.kerbB) : plankAlongCol(th, al + D.f * this.N * 4, ac, this.rand());
      }
    }
  }
};
// the deck's rails: along its sides, and across its ends out to where the track comes in
// Rails on a track with sharp (straight-line) corners. Just pushing each point out sideways goes wrong at the
// corners: on the inside of a turn the pushed-out points run backwards and the rail loops over itself, and on the
// outside they jump apart and the rail cuts a straight line across the edge. So: each unbroken run of rail as one
// line of points, the outside of a corner filled in as a round arc (the painted edge is round there too), and any
// bit where the line crosses itself cut out (the inside of a corner: the two straight bits just meet).
// sharp-cornered tracks: the rails drawn and the walls the karts hit are worked out separately, and at the corners,
// the bridge and the gap ends they disagreed - a wall with no rail (an invisible wall) or a rail you drove through.
// Make them agree: rails with no wall under them go, then any wall with no rail beside it goes.
Track.prototype.matchRailWalls = function () {
  var K = this.kind, T = this.tex, th = this.theme, self = this, i;
  var wallNear = function (x, y, r) {
    for (var oy = -r; oy <= r; oy++) { for (var ox = -r; ox <= r; ox++) {
      var qx = Math.round(x) + ox, qy = Math.round(y) + oy;
      if (qx >= 0 && qy >= 0 && qx < MAP && qy < MAP && K[qy * MAP + qx] === K_WALL) { return true; }
    } }
    return false;
  };
  this.railSegs = this.railSegs.filter(function (g) { return wallNear((g[0] + g[2]) / 2, (g[1] + g[3]) / 2, 3); });
  var ky = function (x, y) { return Math.round(x * 20) + "," + Math.round(y * 20); }, ends = {};
  this.railSegs.forEach(function (g) { ends[ky(g[0], g[1])] = (ends[ky(g[0], g[1])] || 0) + 1; ends[ky(g[2], g[3])] = (ends[ky(g[2], g[3])] || 0) + 1; });
  this.railSegs = this.railSegs.filter(function (g) { return ends[ky(g[0], g[1])] > 1 || ends[ky(g[2], g[3])] > 1; });   // (no lone stubs left over)
  // which wall cells really sit by a rail: within the band's width of one, and never past where a rail stops
  // (rounding off the rail's ends left a few units of wall standing past them - you hit it before the rail)
  var segs = this.railSegs, loose = {}, B = 8, nb = Math.ceil(MAP / B), bucket = [];
  segs.forEach(function (g) { var a0 = ky(g[0], g[1]), a1 = ky(g[2], g[3]); loose[a0] = (loose[a0] || 0) + 1; loose[a1] = (loose[a1] || 0) + 1; });
  segs.forEach(function (g, si) {
    var x0 = Math.max(0, Math.floor((Math.min(g[0], g[2]) - 5) / B)), x1 = Math.min(nb - 1, Math.floor((Math.max(g[0], g[2]) + 5) / B));
    var y0 = Math.max(0, Math.floor((Math.min(g[1], g[3]) - 5) / B)), y1 = Math.min(nb - 1, Math.floor((Math.max(g[1], g[3]) + 5) / B));
    for (var by = y0; by <= y1; by++) { for (var bx = x0; bx <= x1; bx++) { (bucket[by * nb + bx] = bucket[by * nb + bx] || []).push(si); } }
  });
  var near = new Uint8Array(MAP * MAP);
  for (i = 0; i < MAP * MAP; i++) {
    if (K[i] !== K_WALL) { continue; }
    var cx = i % MAP + 0.5, cy = ((i / MAP) | 0) + 0.5, L = bucket[((cy / B) | 0) * nb + ((cx / B) | 0)] || [];
    for (var q = 0; q < L.length; q++) {
      var g = segs[L[q]], dx = g[2] - g[0], dy = g[3] - g[1], l2 = dx * dx + dy * dy || 1, t = ((cx - g[0]) * dx + (cy - g[1]) * dy) / l2;
      if (t < 0 && loose[ky(g[0], g[1])] < 2) { continue; }            // past a rail's loose end: no wall there
      if (t > 1 && loose[ky(g[2], g[3])] < 2) { continue; }
      t = Math.max(0, Math.min(1, t));
      if (Math.hypot(cx - g[0] - dx * t, cy - g[1] - dy * t) < 3.6) { near[i] = 1; break; }
    }
  }
  for (i = 0; i < MAP * MAP; i++) {
    if (K[i] === K_WALL && !near[i]) { K[i] = K_VOID; T[i] = pk(voidColor(th.voidStyle, i % MAP, (i / MAP) | 0, 99)); }
  }
};
// two rails that stop just short of each other (a corner where one ends and the next begins): join them up
function joinRailEnds(segs, maxD) {
  var key = function (x, y) { return Math.round(x * 20) + "," + Math.round(y * 20); };
  var starts = {}, ends = {}, i;
  for (i = 0; i < segs.length; i++) { starts[key(segs[i][0], segs[i][1])] = true; ends[key(segs[i][2], segs[i][3])] = true; }
  var E = [];                                              // loose ends: [x, y, is a start, the piece]
  for (i = 0; i < segs.length; i++) {
    var g = segs[i];
    if (!ends[key(g[0], g[1])]) { E.push([g[0], g[1], true, g]); }
    if (!starts[key(g[2], g[3])]) { E.push([g[2], g[3], false, g]); }
  }
  var used = [], out = segs.slice();
  for (i = 0; i < E.length; i++) {
    if (used[i]) { continue; }
    var best = -1, bd = maxD;
    for (var k = 0; k < E.length; k++) {
      if (k === i || used[k] || E[k][3] === E[i][3] || E[k][2] === E[i][2]) { continue; }   // (an end meets a start)
      var d = Math.hypot(E[k][0] - E[i][0], E[k][1] - E[i][1]);
      if (d < bd) { bd = d; best = k; }
    }
    if (best < 0) { continue; }
    used[i] = used[best] = true;
    var A = E[i][2] ? E[best] : E[i], B = E[i][2] ? E[i] : E[best];   // from the end to the start
    out.push([A[0], A[1], B[0], B[1], A[3][4], 0]);
  }
  return out;
}
Track.prototype.sharpRails = function (rs, railIn, railOK) {
  var N = this.N, out = [], runs = [], cur = null, i, k;
  var at = function (self, j, r) { return [self.px[j] - self.ty[j] * rs * r, self.py[j] + self.tx[j] * rs * r]; };
  var start = 0;                                           // begin the walk at a gap if there is one (so runs don't wrap)
  for (i = 0; i < N; i++) { if (!railOK(i, rs, railIn(i, rs), true)) { start = i; break; } }
  for (k = 0; k <= N; k++) {
    i = (start + k) % N;
    var r = railIn(i, rs);
    if (!railOK(i, rs, r, true)) { if (cur && cur.length > 1) { runs.push(cur); } cur = null; continue; }   // (not the near-other-road test here: right at the inside of a corner it would break the rail - that's done below, once the corners are tidied)
    var P = at(this, i, r);
    if (!cur) { cur = [P]; continue; }
    var L = cur[cur.length - 1], gap = Math.hypot(P[0] - L[0], P[1] - L[1]);
    if (gap > 2.2) {                                       // the outside of a corner: round it off about the corner
      var cxk = this.px[i], cyk = this.py[i], a0 = Math.atan2(L[1] - cyk, L[0] - cxk), a1 = Math.atan2(P[1] - cyk, P[0] - cxk);
      var da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), ns = Math.ceil(Math.abs(da) * r / 2);
      for (var q = 1; q < ns; q++) { var aq = a0 + da * q / ns; cur.push([cxk + Math.cos(aq) * r, cyk + Math.sin(aq) * r]); }
    }
    cur.push(P);
  }
  if (cur && cur.length > 1) { runs.push(cur); }
  var cross = function (A, B, C, D) {                      // where segment AB crosses CD (or null)
    var rx = B[0] - A[0], ry = B[1] - A[1], sx = D[0] - C[0], sy = D[1] - C[1], den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-9) { return null; }
    var t = ((C[0] - A[0]) * sy - (C[1] - A[1]) * sx) / den, u = ((C[0] - A[0]) * ry - (C[1] - A[1]) * rx) / den;
    return t > 0 && t < 1 && u > 0 && u < 1 ? [A[0] + rx * t, A[1] + ry * t] : null;
  };
  var n = 0, chains = [];
  for (var ri = 0; ri < runs.length; ri++) {
    var R = runs[ri], C2 = [R[0]];
    for (i = 1; i < R.length; i++) {                       // thin the straight bits out to ~2-unit pieces
      var Lp = C2[C2.length - 1];
      if (i < R.length - 1 && Math.hypot(R[i][0] - Lp[0], R[i][1] - Lp[1]) < 1.9) { continue; }
      C2.push(R[i]);
    }
    for (i = 0; i + 1 < C2.length; i++) {                  // cut out loops: the line crossing itself a little further on
      for (k = Math.min(C2.length - 2, i + 40); k >= i + 2; k--) {
        var X = cross(C2[i], C2[i + 1], C2[k], C2[k + 1]);
        if (X) { C2.splice(i + 1, k - i, X); break; }
      }
    }
    var piece = [C2[0]], self = this;                      // now split it where it really does run into another bit of road
    var inRoad = function (P, Q) {
      var mx = ((P[0] + Q[0]) / 2) | 0, my = ((P[1] + Q[1]) / 2) | 0;
      return mx < 0 || my < 0 || mx >= MAP || my >= MAP || self.dist[my * MAP + mx] < KERB_R - 8;   // (well inside it: a sharp corner can dip a little)
    };
    for (i = 0; i + 1 < C2.length; i++) {
      if (inRoad(C2[i], C2[i + 1])) { if (piece.length > 1) { chains.push(piece); } piece = [C2[i + 1]]; continue; }
      piece.push(C2[i + 1]);
    }
    if (piece.length > 1) { chains.push(piece); }
  }
  chains = chains.filter(function (c) {                    // (no tiny stubs of rail)
    var L = 0; for (var q = 0; q + 1 < c.length; q++) { L += Math.hypot(c[q + 1][0] - c[q][0], c[q + 1][1] - c[q][1]); } return L > 5;
  });
  // the inside of a corner can also break the rail in two (right at the corner the edge is near the other leg of
  // the road), and then the two ends run on past each other and cross: cut both back to where they cross
  for (ri = 0; ri < chains.length; ri++) {
    var A = chains[ri], B = chains[(ri + 1) % chains.length];
    if (A === B || A.length < 2 || B.length < 2) { continue; }
    var done = false;
    for (i = A.length - 2; i >= Math.max(0, A.length - 16) && !done; i--) {
      for (k = 0; k < Math.min(B.length - 1, 15) && !done; k++) {
        var X2 = cross(A[i], A[i + 1], B[k], B[k + 1]);
        if (X2) { A.splice(i + 1, A.length - i - 1, X2); B.splice(0, k + 1, X2); done = true; }
      }
    }
  }
  for (ri = 0; ri < chains.length; ri++) {
    C2 = chains[ri];
    for (i = 0; i + 1 < C2.length; i++) {
      out.push([C2[i][0], C2[i][1], C2[i + 1][0], C2[i + 1][1], rs, (n++) * 2]);
    }
  }
  return out;
};
Track.prototype.deckRails = function () {
  var DK = this.theme.decks || [], out = [];
  for (var i = 0; i < DK.length; i++) {
    var D = DK[i], F = deckFrame(this, D), P = function (al, ac) { return [F.x + F.tx * al - F.ty * ac, F.y + F.ty * al + F.tx * ac]; };
    for (var s = -1; s <= 1; s += 2) {
      var line = [P(D.from, s * (KERB_R + 1)), P(D.from, s * (D.half + 1)), P(D.to, s * (D.half + 1)), P(D.to, s * (KERB_R + 1))];
      for (var q = 0; q + 1 < line.length; q++) {
        var A = line[q], B = line[q + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), np = Math.max(1, Math.round(L / 8));
        for (var pp = 0; pp < np; pp++) {
          out.push([A[0] + (B[0] - A[0]) * pp / np, A[1] + (B[1] - A[1]) * pp / np, A[0] + (B[0] - A[0]) * (pp + 1) / np, A[1] + (B[1] - A[1]) * (pp + 1) / np, s * (q === 1 ? 1 : -1), out.length]);
        }
      }
    }
  }
  return out;
};
// GRATE BRIDGES (a cut with grate: true): a narrow metal grate bridge over the drop - a shortcut; no rails, off the side you go
Track.prototype.paintGrates = function () {
  var CU = this.theme.cuts || [];
  for (var k = 0; k < CU.length; k++) {
    var C = CU[k];
    if (!C.grate) { continue; }
    var P = cutPts(C), minX = MAP, minY = MAP, maxX = 0, maxY = 0, q;
    for (q = 0; q < P.length; q++) { minX = Math.min(minX, P[q][0]); maxX = Math.max(maxX, P[q][0]); minY = Math.min(minY, P[q][1]); maxY = Math.max(maxY, P[q][1]); }
    var A0 = P[0], A1 = P[P.length - 1], ux = (A1[0] - A0[0]), uy = (A1[1] - A0[1]), uL = Math.hypot(ux, uy) || 1;
    ux /= uL; uy /= uL;
    for (var y = Math.max(0, Math.floor(minY - C.w - 2)); y < Math.min(MAP, maxY + C.w + 2); y++) {
      for (var x = Math.max(0, Math.floor(minX - C.w - 2)); x < Math.min(MAP, maxX + C.w + 2); x++) {
        var idx = y * MAP + x, sd2 = segsDist(P, x + 0.5, y + 0.5);
        if (sd2 >= C.w) { continue; }
        var kd = this.kind[idx];
        if (kd === K_ROAD && this.dist[idx] < ROAD_R) { continue; }
        var along2 = (x - A0[0]) * ux + (y - A0[1]) * uy, bar = (((along2 % 2.4) + 2.4) % 2.4) < 1.2;
        this.kind[idx] = K_ROAD; this.terr[idx] = 0;
        if (C.wood) {
          // a rickety plank bridge: separate boards laid across with dark gaps between (you see down through them),
          // each board its own length so the ends are ragged, two thin dark beams along underneath showing in the gaps
          // and past the board ends. No edge, no rail. (The gaps are only a look: you can't fall through them.)
          if (!this.noEdge) { this.noEdge = new Uint8Array(MAP * MAP); }
          this.noEdge[idx] = 1;
          var acb = (x + 0.5 - A0[0]) * -uy + (y + 0.5 - A0[1]) * ux, pn = Math.floor(along2 / 4.2), pf = along2 - pn * 4.2;
          var endL = C.w * (0.8 + 0.2 * ghash(pn, 11)), endR = C.w * (0.8 + 0.2 * ghash(pn, 23)), onPlank = acb < 0 ? -acb < endL : acb < endR;
          var beamB = Math.abs(Math.abs(acb) - C.w * 0.6) < 0.8;
          if (onPlank && pf >= 1.0) {                                 // a board: its own weathered shade, one grain line along it
            var sh = 0.82 + ghash(pn, 5) * 0.3, gr = Math.abs(pf - (1.9 + ghash(pn, 7) * 1.4)) < 0.45;
            var bc = [150 * sh, 138 * sh, 112 * sh];
            this.tex[idx] = pk(gr ? [bc[0] * 0.8, bc[1] * 0.8, bc[2] * 0.8] : bc);
          } else if (beamB) {
            this.tex[idx] = pk([46, 38, 32]);                          // a beam underneath
          } else if (onPlank) {
            this.tex[idx] = pk([10, 8, 14]);                           // the gap between two boards
          } else {
            this.kind[idx] = K_VOID; this.tex[idx] = pk(voidColor(this.theme.voidStyle, x, y, 99)); this.noEdge[idx] = 0;   // past a board's end: nothing there
          }
        } else {
          this.tex[idx] = pk(sd2 > C.w - 1.3 ? [120, 124, 134] : bar ? [176, 180, 190] : [92, 96, 108]);
        }
      }
    }
  }
};
Track.prototype.paintCuts = function () {
  var C = this.theme.cuts, th0 = this.theme;
  if (th0.dashes) {                                     // dashed white lane lines down the road
    for (var di = 0; di < MAP * MAP; di++) {
      if (this.kind[di] === K_KERB && th0.edgeLine) {   // no striped kerb: road, then a thin white edge line
        var rd = th0.road, nz0 = (((di * 2654435761) >>> 0) % 9) - 4;
        this.tex[di] = this.dist[di] > KERB_R - 2 ? pk([244, 244, 244]) : pk([rd[0] + nz0, rd[1] + nz0, rd[2] + nz0]);
        continue;
      }
      if (this.kind[di] !== K_ROAD) { continue; }
      var dd0 = this.dist[di];
      if (Math.abs(dd0 - th0.dashes) < 0.8 && ((this.near[di] >> 2) & 1)) { this.tex[di] = pk([236, 236, 236]); }
    }
  }
  if (!C) { return; }
  var th = this.theme, ROAD = th.road;
  for (var c = 0; c < C.length; c++) {
    var CP = cutPts(C[c]), xs = CP.map(function (p) { return p[0]; }), ys = CP.map(function (p) { return p[1]; });
    var MG = (C[c].w || 10) + (C[c].sand || 9) + 6;           // (the whole of it: road, edge and sand - no clipped corners)
    for (var y = Math.max(0, Math.min.apply(null, ys) - MG) | 0; y < Math.min(MAP, Math.max.apply(null, ys) + MG); y++) {
      for (var x = Math.max(0, Math.min.apply(null, xs) - MG) | 0; x < Math.min(MAP, Math.max.apply(null, xs) + MG); x++) {
        var idx = y * MAP + x;
        if (C[c].road) {                                    // a narrow side road: tarmac with a kerb, and a dash panel in it
          if (this.kind[idx] === K_ROAD) { continue; }
          var inL = this.onCut(x + 0.5, y + 0.5, 0, c), inK = this.onCut(x + 0.5, y + 0.5, 2, c);
          if (this.kind[idx] === K_KERB && !inL) { continue; }   // (where it joins the main road: no edge line across the join)
          if (!inK) {                                       // a band of sand along it, like the main road's
            if (th.terrain === "runoff" && this.kind[idx] === K_GROUND && this.onCut(x + 0.5, y + 0.5, C[c].sand || 9, c)) {
              var sh0 = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 100) / 100;
              this.tex[idx] = pk(sh0 < 0.18 ? [224, 204, 150] : sh0 > 0.9 ? [244, 228, 184] : [236, 218, 168]);
            }
            continue;
          }
          if (!inL) { this.kind[idx] = K_KERB; this.tex[idx] = pk(((x + y) >> 2) & 1 ? th.kerbA : th.kerbB); continue; }
          var nz = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 9 - 4;
          this.kind[idx] = K_ROAD; this.tex[idx] = pk([ROAD[0] + nz, ROAD[1] + nz, ROAD[2] + nz]);
          if (C[c].pad) {                                   // the dash panel: chevrons pointing along the lane
            var CPc = C[c].pts || C[c], pa = CPc[C[c].pad[0]], pb = CPc[C[c].pad[1]], pdx = pb[0] - pa[0], pdy = pb[1] - pa[1], pl = Math.hypot(pdx, pdy);
            var al = ((x + 0.5 - pa[0]) * pdx + (y + 0.5 - pa[1]) * pdy) / pl, ac = Math.abs(-(x + 0.5 - pa[0]) * pdy + (y + 0.5 - pa[1]) * pdx) / pl;
            if (al > 0 && al < Math.min(pl, 14) && ac < C[c].w - 1) {
              var edge = al < 1 || al > Math.min(pl, 14) - 1 || ac > C[c].w - 2;
              var arrow = (Math.floor((al + ac * 0.9) / 3.5) & 1) === 1;
              this.kind[idx] = K_PAD; this.tex[idx] = pk(edge ? [255, 255, 255] : arrow ? [255, 240, 90] : [30, 150, 255]);
            }
          }
          continue;
        }
        if (th.barn && this.kind[idx] === K_GROUND && barnInside(th.barn, x + 0.5, y + 0.5, -1)) {   // the barn floor: boards, straw strewn about
          var bf = barnFrame(th.barn), ba = (x + 0.5 - th.barn[0]) * bf.dx + (y + 0.5 - th.barn[1]) * bf.dy, bn = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 11;
          var bseam = Math.abs(((x + 0.5 - th.barn[0]) * bf.nx + (y + 0.5 - th.barn[1]) * bf.ny) % 6) < 0.8;
          this.kind[idx] = K_ROAD;                         // (boards: full speed)
          this.tex[idx] = pk(bseam ? [92, 62, 40] : bn < 2 ? [176, 146, 84] : (Math.floor((ba + 200) / 18) & 1) ? [128, 90, 58] : [120, 84, 54]);
          continue;
        }
        if (this.kind[idx] !== K_GROUND || !this.onCut(x + 0.5, y + 0.5)) { continue; }
        var n = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7, rut = this.onCut(x + 0.5, y + 0.5, -4);
        this.tex[idx] = pk(rut ? [150 + n * 3, 112 + n * 2, 70] : [124 + n * 3, 96 + n * 2, 60]);
      }
    }
  }
};
Track.prototype.startLine = function () {     // checkered start line
  var x, y, p0x = this.px[0], p0y = this.py[0], tx = this.tx[0], ty = this.ty[0];
  var white = pk([245, 245, 245]), black = pk([24, 24, 24]);
  // (an all-dirt track: right across to the fences, in bigger squares so it reads cleanly from the kart)
  var wide = this.theme.dirt && this.boundB, LW = wide ? this.boundB - 6 : ROAD_R, SQ = wide ? 4 : 2, RR = LW + 10;
  for (y = Math.max(0, (p0y | 0) - RR); y < Math.min(MAP, p0y + RR); y++) {
    for (x = Math.max(0, (p0x | 0) - RR); x < Math.min(MAP, p0x + RR); x++) {
      var along = (x - p0x) * tx + (y - p0y) * ty;
      var across = (x - p0x) * -ty + (y - p0y) * tx;
      if (Math.abs(along) < 4 && Math.abs(across) < LW && (!wide || this.kind[y * MAP + x] === K_ROAD)) {
        var ck = (Math.floor((along + 4) / SQ) + Math.floor((across + 400) / SQ)) & 1;
        this.tex[y * MAP + x] = ck ? white : black;
      }
    }
  }
};
// lamps in neat rows: evenly spaced down both sides of the road, the same distance out,
// facing each other across it (skipped where the spot is near another bit of road, or off the land)
Track.prototype.lampRow = function (L) {
  var N = this.N, every = L.every || 80, off = L.off || KERB_R + 12, acc = 0, i, s2;
  for (i = 0; i < N; i++) {
    var ni = (i + 1) % N;
    acc += Math.hypot(this.px[ni] - this.px[i], this.py[ni] - this.py[i]);
    if (acc < every) { continue; }
    acc = 0;
    for (s2 = -1; s2 <= 1; s2 += 2) {
      var x = this.px[i] - this.ty[i] * off * s2, y = this.py[i] + this.tx[i] * off * s2;
      if (x < 8 || y < 8 || x > MAP - 8 || y > MAP - 8) { continue; }
      var idx = (y | 0) * MAP + (x | 0);
      if (this.kind[idx] !== K_GROUND || this.terr[idx] === T_WATER) { continue; }
      var md = 1e9;                                                         // nearer some other part of the lap: leave it out
      for (var m = 0; m < N; m++) { var ddx = x - this.px[m], ddy = y - this.py[m]; md = Math.min(md, ddx * ddx + ddy * ddy); }
      if (Math.sqrt(md) < off - 3) { continue; }
      if (this.boundB && Math.abs(this.farDist(x, y) - this.boundB) < 10) { continue; }
      var clash = false;
      for (var q = 0; q < this.trees.length; q++) { var t = this.trees[q]; if ((x - t[0]) * (x - t[0]) + (y - t[1]) * (y - t[1]) < 400) { clash = true; break; } }
      if (!clash) { this.trees.push([x, y, true, L.key]); }
    }
  }
};
Track.prototype.tryTree = function () {       // one random scenery attempt
  var x = 24 + this.rand() * (MAP - 48), y = 24 + this.rand() * (MAP - 48);
  var mix = this.theme.sceneryMix, key = mix ? mix[(this.rand() * mix.length) | 0] : this.theme.scenery;
  var idx = (y | 0) * MAP + (x | 0), d, sc = SCENERY[key];
  var far = sc.size > 16 ? 26 : 12, gapR = sc.size > 16 ? 44 : 32;   // buildings sit further back
  if (this.theme.legacy) {
    d = this.dist[idx];
    if (!(d > KERB_R + 14 && d < KERB_R + 95)) { return; }
  } else {
    d = this.dist[idx] < KERB_R + 3 ? this.dist[idx] :
        this.coarseD[(y >> 4) * CG + (x >> 4)];
    var want = sc.solid === false ? K_VOID : K_GROUND;
    if (this.theme.sceneryFar) { far = Math.max(far, this.theme.sceneryFar); }
    if (sc.far) { far = Math.max(far, sc.far); }                // (boats keep well clear of the boardwalk)
    if (this.terr[idx] === T_WATER) { return; }               // nothing stands in the sea
    if (this.isleLand && this.isleLand[idx] && sc.solid !== false) {   // palms out on the islets
      for (var q = 0; q < this.trees.length; q++) { var tq = this.trees[q]; if ((x - tq[0]) * (x - tq[0]) + (y - tq[1]) * (y - tq[1]) < 400) { return; } }
      this.trees.push(mix ? [x, y, true, key] : [x, y, true]); return;
    }
    if (this.kind[idx] !== want || !(d > KERB_R + far && d < KERB_R + 100 + (this.theme.sceneryFar || 0))) {
      return;
    }
  }
  if (this.theme.cuts && this.onCut(x, y, 14)) { return; }                 // (nothing on a shortcut lane)
  if (this.theme.barn && barnInside(this.theme.barn, x, y, 26)) { return; }
  if (this.theme.median) {                       // the infield stays open: see the karts across it
    var md2 = this.theme.median, m0 = md2[0], m1 = md2[md2.length - 1];
    if (
        Math.abs(x - (m0[0] + m1[0]) / 2) < (this.theme.medianR || 72) && y > Math.min(m0[1], m1[1]) - (this.theme.medianR || 72) && y < Math.max(m0[1], m1[1]) + (this.theme.medianR || 72)) { return; }
  }
  if (this.boundB && sc.solid !== false) {       // keep clear of the boundary fence
    var fb = this.farDist(x, y) - this.boundB, clr = sc.size * 0.7 + 5;
    if (fb > -clr && fb < BOUND_T + clr) { return; }
  }
  for (var i = 0; i < this.trees.length; i++) {
    var t = this.trees[i];
    if ((x - t[0]) * (x - t[0]) + (y - t[1]) * (y - t[1]) < gapR * gapR) { return; }
  }
  this.trees.push(mix ? [x, y, sc.solid !== false, key] : [x, y, sc.solid !== false]);
};
Track.prototype.placeBoxes = function () {    // item box rows
  this.boxSpots = [];
  if (this.theme.arena) { this.boxSpots = this.theme.arena.boxes.slice(); return; }
  var fr = this.theme.boxes || [0.14, 0.40, 0.63, 0.84], offs = [-18, -6, 6, 18];
  for (var i = 0; i < fr.length; i++) {
    var j = Math.floor(fr[i] * this.N);
    for (var o = 0; o < offs.length; o++) {
      this.boxSpots.push([this.px[j] - this.ty[j] * offs[o],
                          this.py[j] + this.tx[j] * offs[o]]);
    }
  }
};
// ---- island tracks: the lap goes round an island (jungle in the middle, a
// beach all round), the sea outside it, and little sandy islets out in the sea
Track.prototype.islandPrep = function () {
  var N = this.N, px = this.px, py = this.py, x, y, i;
  var inside = this.inside = new Uint8Array(MAP * MAP);      // inside the loop: scanline fill of the centre line
  for (y = 0; y < MAP; y++) {
    var xs = [], yy = y + 0.5;
    for (i = 0; i < N; i++) {
      var j = (i + 1) % N, y0 = py[i], y1 = py[j];
      if ((y0 <= yy) !== (y1 <= yy)) { xs.push(px[i] + (yy - y0) / (y1 - y0) * (px[j] - px[i])); }
    }
    xs.sort(function (a, b) { return a - b; });
    for (var k = 0; k + 1 < xs.length; k += 2) {
      for (x = Math.max(0, Math.ceil(xs[k])); x < Math.min(MAP, xs[k + 1]); x++) { inside[y * MAP + x] = 1; }
    }
  }
  var R0 = rng(this.themeIdx * 97 + 5), isles = [];         // the islets: well out in the sea, apart from each other
  for (var tries = 0; tries < 400 && isles.length < 9; tries++) {
    var cx = 70 + R0() * (MAP - 140), cy = 70 + R0() * (MAP - 140), c = ((cy >> 4) * CG + (cx >> 4));
    if (inside[(cy | 0) * MAP + (cx | 0)] || !(this.coarseD[c] > KERB_R + 110)) { continue; }
    var ok = true;
    for (i = 0; i < isles.length; i++) { if (Math.hypot(isles[i][0] - cx, isles[i][1] - cy) < 170) { ok = false; } }
    if (ok) { isles.push([cx, cy, 22 + R0() * 26]); }
  }
  this.isles = isles;
  this.isleLand = new Uint8Array(MAP * MAP);
};
Track.prototype.islandAt = function (x, y, od, col, f) {
  var th = this.theme, h = ghash(x, y), inside = this.inside[y * MAP + x], dp = 999, i;
  // wading across: streams through the sand near the road
  if (th.shallows && inRanges(f, th.shallows) && od < 46) {
    var ch = beachChan(th, x, y, f) + (inside ? 0 : Math.max(0, od - 8) / 30);
    if (ch > 0.15) { dp = Math.max(1, Math.round((ch - 0.15) * 90 + (inside ? 0 : Math.max(0, od - 8) * 2))); return [T_WATER, beachWaterCol(dp, x, y, x, y, 0), Math.min(255, dp)]; }
    if (ch > 0.02) { return [T_SAND, pk(h < 0.4 ? [196, 172, 122] : [206, 182, 132])]; }
    if (!inside || od < 30) { return [T_SAND, col]; }
  }
  if (inside) {                                               // the island: beach, then jungle
    var rim = 14 + gn(x, y, 50) * 16;
    if (od < rim) { return [T_SAND, col]; }
    if (od < rim + 3) { return [0, pk(h < 0.5 ? [150, 170, 90] : [170, 180, 100])]; }   // grass starting
    var gv = gn(x + 400, y + 200, 30), gd = BAYER4[(y & 3) * 4 + (x & 3)] / 16 * 0.1;
    var gc = gv + gd > 0.6 ? [58, 132, 62] : gv + gd > 0.47 ? [76, 152, 70] : [92, 168, 78];
    if (h < 0.06) { gc = [120, 190, 96]; }
    return [0, pk(gc)];
  }
  var shore = 8 + gn(x, y, 70) * 26;                          // outside: beach, then the sea
  if (od < shore) { return [T_SAND, od < shore - 4 ? col : pk(h < 0.3 ? [200, 176, 124] : [212, 188, 136])]; }
  dp = (od - shore) * 2.4 + 1;
  for (i = 0; i < this.isles.length; i++) {                   // an islet nearby?
    var I = this.isles[i], di = Math.hypot(x - I[0], y - I[1]) - I[2] * (0.75 + 0.5 * gn(x + i * 50, y, 30));
    if (di < 0) {
      this.isleLand[y * MAP + x] = 1;
      if (di > -I[2] * 0.4) { return [T_SAND, col]; }
      return [0, pk(h < 0.5 ? [80, 156, 72] : [96, 170, 80])];
    }
    dp = Math.min(dp, di * 2.4 + 1);
  }
  dp = Math.min(255, Math.max(1, Math.round(dp)));
  return [T_WATER, beachWaterCol(dp, x, y, x, y, 0), dp];
};
// GBA-style island hopping: each stretch of road sits on its own sandy island
// (with grassy patches), plain sea in between, and boardwalks (plankRanges)
// carry the road over the water from one island to the next. Returns
// [terrain, colour] or [-1, colour] for the sea (falls in, like any water).
Track.prototype.islesAt = function (x, y, od, col, f) {
  var th = this.theme, h = ghash(x, y);
  var sea = function (d) { return [-1, pk(voidColor("water", x, y, d))]; };
  if (th.plankRanges && inRanges(f, th.plankRanges)) { return sea(od + KERB_R); }       // open water under the boardwalk
  var near = 0;                                                                          // islands taper down to the boardwalks
  if (th.plankRanges) {
    th.plankRanges.forEach(function (r) { var d2 = Math.min(Math.abs(f - r[0]), Math.abs(f - r[1])); near = Math.max(near, 1 - d2 / 0.02); });
  }
  var shore = (24 + gn(x, y, 60) * 44) * (1 - Math.max(0, near) * 0.7);
  if (od >= shore + 3) { return sea(od + KERB_R); }
  if (od >= shore) { return [-1, pk(h < 0.5 ? [250, 252, 255] : [214, 240, 252])]; }      // a white line of surf round each island
  if (od > 10 && gn(x + 500, y + 300, 34) > 0.56) {                                        // grassy patches in the sand
    var gv = gn(x + 500, y + 300, 34);
    return [0, pk(gv > 0.62 ? [56, 150, 64] : gv > 0.585 ? [88, 176, 72] : [128, 196, 84])];
  }
  return [T_SAND, col];
};
// how wide the dividing barrier is at fraction f (0 = no split here); it
// grows from a point at each end so you're never driving into a flat wall end
function splitHalf(splits, f) {
  for (var i = 0; i < splits.length; i++) {
    var S = splits[i];
    if (f < S[0] || f >= S[1]) { continue; }
    var e = Math.min(f - S[0], S[1] - f) / 0.008;
    return (S[2] || 8) * Math.min(1, e);
  }
  return 0;
}
Track.prototype.terrAt = function (x, y) {
  var ix = x | 0, iy = y | 0;
  return ix >= 0 && ix < MAP && iy >= 0 && iy < MAP ? this.terr[iy * MAP + ix] : 0;
};
Track.prototype.surface = function (x, y) {
  var ix = x | 0, iy = y | 0;
  if (ix >= 0 && ix < MAP && iy >= 0 && iy < MAP) {
    return this.kind[iy * MAP + ix];
  }
  return this.voidAll ? K_VOID : K_GROUND;
};
Track.prototype.nearest = function (x, y, hint) {
  var best = 1e18, bj = 0, j, N = this.N;
  if (hint !== undefined) {               // look near where you were first, so a crossing
    for (var m = -70; m <= 70; m++) {     // (figure 8) doesn't jump you to the other pass
      j = (((hint + m) % N) + N) % N;
      var hx = this.px[j] - x, hy = this.py[j] - y, hd = hx * hx + hy * hy;
      if (hd < best) { best = hd; bj = j; }
    }
    if (best < 70 * 70) { this.nd2 = best; return bj; }
    best = 1e18;
  }
  for (j = 0; j < N; j++) {
    var dx = this.px[j] - x, dy = this.py[j] - y, d = dx * dx + dy * dy;
    if (d < best) { best = d; bj = j; }
  }
  this.nd2 = best;
  return bj;
};
// After a fall: the first safe road point at or after this progress,
// skipping ramps and gaps so you never respawn straight back into a hole.
// A closed railway (or taxiway) loop for hazards that travel round it: the
// control points are [where along the lap, how far across], smoothed into a
// curve. Cached, with each point's heading, nearest track point and lane.
Track.prototype.railLoop = function (a) {
  var key = JSON.stringify(a[1]), N = this.N, self = this, i;
  this.loopC = this.loopC || {};
  if (this.loopC[key]) { return this.loopC[key]; }
  var P = a[1].map(function (c) {
    var j = ((Math.round(c[0] * N) % N) + N) % N;
    return [self.px[j] - self.ty[j] * c[1], self.py[j] + self.tx[j] * c[1]];
  });
  var pts = resample(catmull(P, 16), 1), n = pts.length, H = [], J = [], LN = [], hint = Math.round(a[1][0][0] * N);
  for (i = 0; i < n; i++) {
    var q = pts[i], nx = pts[(i + 2) % n], pv = pts[(i - 2 + n) % n];
    H.push(Math.atan2(nx[1] - pv[1], nx[0] - pv[0]));
    var jj = ((this.nearest(q[0], q[1], hint) % N) + N) % N; hint = jj;
    J.push(jj); LN.push((q[0] - this.px[jj]) * -this.ty[jj] + (q[1] - this.py[jj]) * this.tx[jj]);
  }
  return (this.loopC[key] = { p: pts, h: H, j: J, lane: LN, n: n });
};
// paint a loop onto the map: steel rails on wooden sleepers, or a taxiway's yellow line
Track.prototype.stampLoop = function (L, style) {
  var self = this;
  var put = function (x, y, c) {
    var ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= MAP || iy >= MAP) { return; }
    var k = self.kind[iy * MAP + ix];
    if (k === K_VOID || k === K_WALL || k === K_RAMP) { return; }
    self.tex[iy * MAP + ix] = c;
  };
  var WOOD = pk([70, 46, 28]), HI = pk([226, 226, 236]), LO = pk([120, 120, 132]), YEL = pk([250, 210, 50]);
  for (var i = 0; i < L.n; i += 0.5) {
    var i0 = Math.floor(i), i1 = (i0 + 1) % L.n, u = i - i0;
    var x = L.p[i0][0] + (L.p[i1][0] - L.p[i0][0]) * u, y = L.p[i0][1] + (L.p[i1][1] - L.p[i0][1]) * u;
    var nx = -Math.sin(L.h[i0]), ny = Math.cos(L.h[i0]), w;
    if (style === "taxi") {                    // a concrete taxiway with its yellow centre line (just the line over the road)
      for (w = -9; w <= 9; w += 0.5) {
        var tx2 = Math.round(x + nx * w), ty2 = Math.round(y + ny * w);
        if (tx2 < 0 || ty2 < 0 || tx2 >= MAP || ty2 >= MAP) { continue; }
        var kq = self.kind[ty2 * MAP + tx2];
        if (kq === K_GROUND) { self.tex[ty2 * MAP + tx2] = Math.abs(w) > 8 ? pk([120, 120, 128]) : pk([156, 156, 162]); }
      }
      if (i % 6 < 4) { put(x, y, YEL); }
      continue;
    }
    if (i % 4 === 0) { for (w = -5; w <= 5; w += 0.5) { put(x + nx * w, y + ny * w, WOOD); } }
    put(x + nx * 3, y + ny * 3, HI); put(x + nx * 3.5, y + ny * 3.5, LO); put(x - nx * 3, y - ny * 3, HI); put(x - nx * 3.5, y - ny * 3.5, LO);
  }
};
Track.prototype.inPond = function (x, y) {
  for (var i = 0; i < this.ponds.length; i++) {
    var P = this.ponds[i], d = Math.hypot(x - P[0], y - P[1]);
    if (d < P[2] * (0.8 + 0.35 * gn(x, y, 40))) { return true; }
  }
  return false;
};
// split roads: how wide the middle wall is at track point j (0 = no split)
Track.prototype.splitW = function (j) {
  return this.theme.splits ? splitHalf(this.theme.splits, (((j % this.N) + this.N) % this.N) / this.N) : 0;
};
// where to put a kart back down at point j: in the middle, or - where the road
// is split - in a lane with no hole in it just ahead (pref = the side it was on)
Track.prototype.laneSafe = function (j, pref) {
  var N = this.N, sides = pref < 0 ? [-1, 1] : [1, -1], i, m;
  var any = false;
  for (m = 0; m < 30; m++) { if (this.splitW(j + m) > 0) { any = true; break; } }
  if (!any) { return 0; }
  for (i = 0; i < 2; i++) {
    var ok = true;
    for (m = 0; m < 30 && ok; m++) {
      var q = (((j + m) % N) + N) % N, off = sides[i] * 19;
      var sf = this.surface(this.px[q] - this.ty[q] * off, this.py[q] + this.tx[q] * off);
      if (sf === K_VOID || sf === K_RAMP || sf === K_WALL) { ok = false; }
    }
    if (ok) { return sides[i] * 19; }
  }
  return sides[0] * 19;
};
Track.prototype.safeAhead = function (absIdx) {
  var N = this.N;
  for (var k = 0; k < 80; k++) {
    var ok = true;
    for (var m = 0; m < 10 && ok; m++) {
      var j = (((absIdx + k + m) % N) + N) % N;
      var s = this.surface(this.px[j], this.py[j]);
      if (s === K_VOID || s === K_RAMP) { ok = false; }
    }
    if (ok) { return absIdx + k; }
  }
  return absIdx;
};

// ---- battle arenas: how far inside the floor a point is (<0 = off it)
Track.prototype.arenaDepth = function (x, y) { return arenaDepthOf(this.theme.arena, x, y); };
function arenaPartDepth(p, x, y) {
  if (p.seg) { return p.w - segDist(x, y, p.seg); }                                    // a walkway along a line (any angle)
  if (p.r !== undefined) { return p.r - Math.hypot(x - p.cx, y - p.cy); }          // a round pad
  var qx = Math.abs(x - p.cx) - (p.hw - (p.c || 0)), qy = Math.abs(y - p.cy) - (p.hh - (p.c || 0));   // a rounded box
  return (p.c || 0) - (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0));
}
function arenaDepthOf(a, x, y) {
  if (a.parts) {                                  // made of several pieces (union), with holes cut out
    var d = -1e9, i;
    for (i = 0; i < a.parts.length; i++) { d = Math.max(d, arenaPartDepth(a.parts[i], x, y)); }
    for (i = 0; i < (a.holes || []).length; i++) { d = Math.min(d, -arenaPartDepth(a.holes[i], x, y)); }
    return d;
  }
  var dx = x - a.cx, dy = y - a.cy;
  if (a.shape === "donut") {
    var r = Math.hypot(dx, dy);
    return Math.min(a.radius - r, r - a.hole);
  }
  var h = a.half - a.corner;
  var qx = Math.abs(dx) - h, qy = Math.abs(dy) - h;
  var out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
  return a.corner - out;
}
function pointInPoly(x, y, P) {
  var inside = false;
  for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
    if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) { inside = !inside; }
  }
  return inside;
}
// distance from (x,y) to the segment a-b
function segDist(x, y, s) {
  var dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy || 1;
  var u = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / l2));
  return Math.hypot(x - s[0] - dx * u, y - s[1] - dy * u);
}
// the arena's walls: its outline (walled arenas) and the low walls inside it
function segBox(x, y, s, w) {                 // inside the block of half-width w along segment s (square ends)
  var dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  var u = (x - s[0]) * ux + (y - s[1]) * uy, v = -(x - s[0]) * uy + (y - s[1]) * ux;
  return u >= 0 && u <= l && Math.abs(v) < w;
}
function arenaWallSegs(a) {
  var L = (a.walls || []).slice(), o = a.outline, e = a.wallT || 4;
  for (var i = 0; o && i < o.length; i++) { var p = o[i], q = o[(i + 1) % o.length]; L.push([p[0], p[1], q[0], q[1]]); }
  // where an end meets another wall: the way that wall runs off from the joint (for drawing
  // the corner: faces stop where they meet, no end caps buried inside the other wall)
  var joinAt = function (px, py, self) {
    for (var j = 0; j < L.length; j++) {
      if (j === self) { continue; }
      var t = L[j], far = null;
      if (Math.hypot(t[0] - px, t[1] - py) < 1.5) { far = [t[2], t[3]]; }
      else if (Math.hypot(t[2] - px, t[3] - py) < 1.5) { far = [t[0], t[1]]; }
      if (far) { var fl = Math.hypot(far[0] - px, far[1] - py) || 1; return [(far[0] - px) / fl, (far[1] - py) / fl]; }
    }
    return null;
  };
  // each wall runs on past its ends by its own thickness, so corners meet square and flush
  return L.map(function (s, si) {
    var dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy) || 1, ux = dx / l * e, uy = dy / l * e;
    return [s[0] - ux, s[1] - uy, s[2] + ux, s[3] + uy, joinAt(s[0], s[1], si), joinAt(s[2], s[3], si)];
  });
}
function pkShade(c, f) {                          // a packed colour, darker (f < 1) or lighter
  var r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  return pk([Math.min(255, r * f) | 0, Math.min(255, g * f) | 0, Math.min(255, b * f) | 0]);
}
// one pixel of a wall's top: stone blocks in two courses, mortar lines, a bright rim on the
// lit side (top-left) and a dark one on the shaded side - reads as a raised block from above
Track.prototype.wallPix = function (px, py, s, w) {
  var FS = this.wallFS || (this.wallFS = fenceStyle(this.theme));
  var dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  var u = (px - s[0]) * ux + (py - s[1]) * uy, v = -(px - s[0]) * uy + (py - s[1]) * ux;
  var nx = -uy * (v >= 0 ? 1 : -1), ny = ux * (v >= 0 ? 1 : -1), lit = -nx - ny > 0.2;   // which way this half faces
  var av = Math.abs(v);
  if (av > w - 1.4) { return lit ? pkShade(FS.c, 1.06) : FS.d; }             // the rim
  if (av > w - 2.4) { return lit ? FS.c : pkShade(FS.d, 1.25); }
  var row = v >= 0 ? 1 : 0, uu = u + row * 4, blk = Math.floor(uu / 8);
  if (uu - blk * 8 < 1 || av < 0.6) { return pkShade(FS.d, 1.15); }            // mortar
  var cc = (blk + row) & 1 ? FS.a : FS.b, h = ghash(blk * 7 + row * 13, ((u | 0) >> 1) * 3 + (av | 0) * 5) * 0.1;   // a little grain
  return pkShade(cc, 0.95 + h);
};
// arena pads ({kind: boost / jump, x, y, a, len, w}: a flat strip painted on the floor):
// which one (x, y) is on, as [pad, along, across], or null
Track.prototype.arenaPadAt = function (x, y) {
  var P = this.theme.arena && this.theme.arena.pads;
  for (var i = 0; P && i < P.length; i++) {
    var p = P[i], ra = p.a * Math.PI / 180, c = Math.cos(ra), s = Math.sin(ra), dx = x - p.x, dy = y - p.y;
    var u = dx * c + dy * s, v = -dx * s + dy * c;
    if (u >= 0 && u <= p.len && Math.abs(v) <= p.w / 2) { return [p, u, v]; }
  }
  return null;
};
// a part with its own floor ({paint: "plaza"} tan paving with diamonds, {paint: "checker"})
var STAR_PTS = (function () {                     // a five-pointed star, radius 1
  var a = [];
  for (var i = 0; i < 10; i++) { var r = i & 1 ? 0.42 : 1, t = -Math.PI / 2 + i * Math.PI / 5; a.push([Math.cos(t) * r, Math.sin(t) * r]); }
  return a;
})();
function inStar(x, y, cx, cy, R) {
  return pointInPoly((x - cx) / R, (y - cy) / R, STAR_PTS);
}
Track.prototype.arenaPaint = function (x, y) {
  var A = this.theme.arena, P = A.parts;
  for (var wi = 0; A.warps && wi < A.warps.length; wi++) {      // warp pads: a glowing ring
    for (var we = 0; we < 2; we++) {
      var wp = A.warps[wi][we], wd = Math.hypot(x - wp[0], y - wp[1]);
      if (wd < 13) {
        if (wd > 11) { return pk([40, 30, 90]); }
        if (wd > 8) { return pk(A.warps[wi][1 - we][3] || [120, 240, 255]); }   // (rim: the colour of where it goes)
        if (wd > 5) { return pk([170, 110, 255]); }
        return pk([((wd * 40) | 0) % 2 ? 60 : 90, 40, 160]);
      }
    }
  }
  for (var i = 0; P && i < P.length; i++) {
    var p = P[i];
    if (!p.paint || arenaPartDepth(p, x, y) <= 6) { continue; }
    if (p.paint === "checker") { return pk(((Math.floor(x / 12) + Math.floor(y / 12)) & 1) ? [40, 40, 44] : [236, 236, 236]); }
    if (p.paint === "zone") {                                  // an area's own colour (tiles), and a star in it
      if (p.sym && inStar(x, y, p.cx, p.cy, p.sym)) {
        return pk(inStar(x, y, p.cx, p.cy, p.sym - 4) ? [Math.min(255, p.col[0] + 70), Math.min(255, p.col[1] + 70), Math.min(255, p.col[2] + 70)] : [255, 240, 200]);
      }
      var tz = ((Math.floor(x / 16) + Math.floor(y / 16)) & 1) ? 0.9 : 1;
      return pk([p.col[0] * tz | 0, p.col[1] * tz | 0, p.col[2] * tz | 0]);
    }
    if (p.paint === "basalt") {                                // dark volcanic flagstones with glowing seams; steel plates; the vent
      var vt = A.vent, vd = vt ? Math.hypot(x - vt[0], y - vt[1]) : 1e9;
      if (vd < vt[2]) {                                          // a round water grate, steam blue
        if (vd > vt[2] - 4) { return pk(vd > vt[2] - 2 ? [40, 40, 48] : [150, 156, 170]); }
        var gx = Math.abs((x - vt[0]) % 7), gy = Math.abs((y - vt[1]) % 7);
        if (gx < 1.5 || gy < 1.5) { return pk([120, 128, 144]); }
        return pk(vd < 10 ? [140, 220, 255] : [60 + (vd | 0), 140 + (vd | 0), 220]);
      }
      for (var pl = 0; A.plates && pl < A.plates.length; pl++) {
        var P2 = A.plates[pl], ax = Math.abs(x - P2.cx), ay = Math.abs(y - P2.cy);
        if (ax < P2.hw && ay < P2.hh) {                          // riveted steel with a tread
          if (ax > P2.hw - 3 || ay > P2.hh - 3) { return pk([60, 62, 70]); }
          if ((ax > P2.hw - 9 && ay > P2.hh - 9) && (Math.hypot(ax - P2.hw + 6, ay - P2.hh + 6) < 2)) { return pk([210, 214, 224]); }   // rivets
          var tr2 = ((x | 0) + (y | 0)) % 8 < 2 && (((x | 0) >> 3) + ((y | 0) >> 3)) % 2 ? 24 : (((x | 0) - (y | 0)) % 8 + 8) % 8 < 2 && !((((x | 0) >> 3) + ((y | 0) >> 3)) % 2) ? 24 : 0;
          return pk([132 + tr2, 138 + tr2, 150 + tr2]);
        }
      }
      var row = Math.floor(y / 20), ox = row & 1 ? 13 : 0, cxI = Math.floor((x + ox) / 26);
      var lx = (x + ox) - cxI * 26, ly = y - row * 20;
      var ch = ((cxI * 92821 + row * 68917) ^ (row * 31)) >>> 0;
      var wob = Math.sin(y * 0.4 + cxI) * 1.2 + Math.sin(x * 0.3 + row) * 1.2;   // (wobbly edges: rough-cut stone)
      if (lx < 1.6 + wob * 0.4 || ly < 1.4 + wob * 0.4) {        // the seams: glowing in places
        var glow = (ch % 5 === 0) || Math.sin(x * 0.07 + y * 0.05) > 0.6;
        return pk(glow ? (((x + y) | 0) % 3 ? [230, 100, 30] : [255, 170, 60]) : [40, 28, 26]);
      }
      var tone = (ch % 7) * 4, sp = (((x | 0) * 7 + (y | 0) * 13) % 17 === 0) ? -14 : (((x | 0) * 11 + (y | 0) * 5) % 23 === 0) ? 12 : 0;
      if (ch % 9 === 0 && Math.abs(lx - ly * 1.3 - 3) < 1) { return pk([150, 60, 24]); }   // a hairline crack in some stones
      return pk([70 + tone + sp, 60 + tone + sp, 62 + tone + sp]);
    }
    if (p.paint === "shallow") {                               // shallow water over sand: drivable, slower, splashy
      this.paintTerr = T_SHALLOW;
      var wv = Math.sin(x * 0.13 + Math.sin(y * 0.07) * 2) + Math.sin(y * 0.11 - x * 0.04);
      var sg2 = ((x | 0) * 19349663 ^ (y | 0) * 83492791) >>> 0;
      if (wv > 1.6 && wv < 1.68) { return pk([200, 240, 250]); }             // little wave crests (thin lines)
      var sh = wv > 1.2 ? 10 : wv < -1.3 ? -8 : 0, sp2 = sg2 % 29 === 0 ? 10 : 0;
      return pk([90 + sh + sp2, 196 + sh + sp2, 214 + sh]);
    }
    if (p.paint === "straw") {                                 // a woven nest: twigs crossing in a basket weave, rings round it
      var rr2 = Math.hypot(x - p.cx, y - p.cy), ang2 = Math.atan2(y - p.cy, x - p.cx);
      var wa1 = ((rr2 / 9) | 0) & 1, wa2 = (((ang2 + Math.PI) * rr2 / 14) | 0) & 1;
      var base2 = wa1 ^ wa2 ? [200, 154, 84] : [176, 130, 66];
      if ((rr2 % 36) < 2.2) { base2 = [130, 92, 46]; }                        // the rings of the nest
      if (ghash((x / 3) | 0, (y / 3) | 0) < 0.06) { base2 = [222, 186, 116]; } // loose bits of straw
      return pk(base2);
    }
    if (p.paint === "sand") {                                  // beach sand: wind ripples, grain, the odd shell; damp towards the water
      var gh = ((x | 0) * 73856093 ^ (y | 0) * 19349663) >>> 0, sd = Math.min(arenaDepthOf(A, x, y), arenaPartDepth(p, x, y) + (A.parts.some(function (q) { return q.paint === "shallow"; }) ? 6 : 99));
      var rip = Math.sin(x * 0.11 + Math.sin(y * 0.045 + x * 0.01) * 2.4 + y * 0.035);
      var base = sd < 22 ? [206, 184, 132] : [236, 214, 160];        // (wet sand near the edge)
      var k = rip > 0.86 ? -22 : rip > 0.7 ? -10 : rip < -0.92 ? 10 : 0;
      k += gh % 11 === 0 ? -18 : gh % 13 === 0 ? 14 : (gh % 5) - 2;
      if (gh % 997 === 0 && sd > 22) { return pk([250, 236, 226]); }            // a shell
      if (gh % 641 === 0 && sd > 22) { return pk([150, 130, 110]); }            // a pebble
      return pk([Math.max(0, Math.min(255, base[0] + k)), Math.max(0, Math.min(255, base[1] + k)), Math.max(0, Math.min(255, base[2] + k))]);
    }
    if (p.paint === "star") {                                  // a gold star in the middle (outlined)
      var SR = p.star || 34;
      if (inStar(x, y, p.cx, p.cy, SR - 3)) { return pk(inStar(x, y, p.cx, p.cy, SR * 0.55) ? [255, 222, 90] : [246, 190, 40]); }
      if (inStar(x, y, p.cx, p.cy, SR)) { return pk([150, 96, 20]); }
      continue;
    }
    var m = (Math.abs(x - p.cx) + Math.abs(y - p.cy)) % 56, n = (Math.abs(x - p.cx - y + p.cy)) % 56;
    if (m < 3 || n < 3) { return pk([150, 120, 88]); }                       // diamond lines
    var near = Math.abs(x - p.cx) + Math.abs(y - p.cy) < 70;                  // blue tiles round the fountain
    var g = ((x * 7 + y * 13) | 0) % 9 < 4 ? 0 : 8;
    return near ? pk([90 - g, 130 - g, 190 - g]) : pk([214 - g, 184 - g, 138 - g]);
  }
  return null;
};
Track.prototype.arenaPadPix = function (x, y) {   // [kind, colour] for a pixel of a pad
  var q = this.arenaPadAt(x, y);
  if (!q) { return null; }
  var p = q[0], u = q[1], v = q[2], edge = Math.abs(v) > p.w / 2 - 1.5 || u < 1.5 || u > p.len - 1.5;
  if (p.kind === "boost") {                      // yellow chevrons pointing the way
    if (edge) { return [K_PAD, pk([60, 50, 30])]; }
    return [K_PAD, pk(((u + Math.abs(v) * 0.9) % 10) < 5 ? [255, 214, 60] : [244, 128, 30])];
  }
  if (edge) { return [K_RAMP, pk([250, 250, 250])]; }   // jump: orange and white bars across
  return [K_RAMP, pk((u % 6) < 3 ? [236, 96, 28] : [250, 238, 210])];
};
Track.prototype.buildArena = function () {     // paint 32 rows per step
  var th = this.theme, x, y, idx, yEnd = Math.min(MAP, this.step + 32);
  var A = th.arena, WS = this.arenaWS || (this.arenaWS = arenaWallSegs(A)), WT = A.wallT || 4;
  var gA = pk(th.groundA), gB = pk(th.groundB);
  var ROAD = th.road, ka = pk(th.kerbA), kb = pk(th.kerbB), edge = pk(th.edge);
  var tileB = pk([ROAD[0] - 18, ROAD[1] - 18, ROAD[2] - 18]);
  for (y = this.step; y < yEnd; y++) {
    for (x = 0; x < MAP; x++) {
      idx = y * MAP + x;
      var d = this.arenaDepth(x + 0.5, y + 0.5), kind, col, onWall = -1;
      for (var wsi = 0; wsi < WS.length && onWall < 0; wsi++) { if (segBox(x + 0.5, y + 0.5, WS[wsi], WT)) { onWall = wsi; } }
      if (onWall >= 0) {                              // the wall, painted on the floor GBA-style (the low fence on it gives the height)
        this.kind[idx] = K_WALL; this.tex[idx] = this.wallPix(x + 0.5, y + 0.5, WS[onWall], WT); continue;
      }
      // the floor just past a wall (away from the light, top-left) is in its shadow
      var shadowed = false;
      for (var wsj = 0; wsj < WS.length && !shadowed; wsj++) { if (segBox(x - 2.5, y - 2.5, WS[wsj], WT)) { shadowed = true; } }
      if (A.outline && !pointInPoly(x + 0.5, y + 0.5, A.outline)) {   // walled: grass beyond the wall
        this.kind[idx] = K_GROUND; this.tex[idx] = ((x >> 4) + (y >> 4)) & 1 ? gA : gB; continue;
      }
      this.paintTerr = 0;
      var padK = d > 6 ? this.arenaPadPix(x + 0.5, y + 0.5) : null, paintC = d > 6 && !padK ? this.arenaPaint(x + 0.5, y + 0.5) : null;
      if (padK) { kind = padK[0]; col = padK[1]; }
      else if (paintC) { kind = K_ROAD; col = paintC; if (this.paintTerr) { this.terr[idx] = this.paintTerr; } }
      else if (d > 6) {
        kind = K_ROAD;
        if (d < 8) { col = edge; }
        else if ((((x >> 5) + (y >> 5)) & 1) === 0) { col = tileB; }
        else {
          var nz = ((this.rand() * 13) | 0) - 6;
          col = pk([ROAD[0] + nz, ROAD[1] + nz, ROAD[2] + nz]);
        }
      } else if (d > 0) {
        kind = K_KERB;
        col = (((x + y) >> 3) & 1) ? ka : kb;
      } else {
        kind = K_VOID;
        col = pk(voidColor(th.space ? "space" : th.voidStyle, x, y, 99 + (d > -6 ? -60 : 0)));
      }
      if (shadowed && kind !== K_VOID) { col = pkShade(col, 0.72); }
      this.kind[idx] = kind; this.tex[idx] = col;
    }
  }
  this.step = yEnd;
  if (yEnd >= MAP) { this.phase = 3; this.step = 0; }
  return 0.8 * yEnd / MAP;
};

// ---- arena navigation: a coarse grid of where a kart fits, and the way from
// anywhere to a goal (worked out breadth-first, kept for a few goals at once)
var NAV_C = 8;
Track.prototype.navBuild = function () {
  var n = Math.ceil(MAP / NAV_C), ok = new Uint8Array(n * n), self = this, x, y;
  var floor = function (px, py) { var s = self.surface(px, py); return s === K_ROAD || s === K_BUMP || s === K_PAD || s === K_RAMP; };
  for (y = 0; y < n; y++) {
    for (x = 0; x < n; x++) {
      var cx = (x + 0.5) * NAV_C, cy = (y + 0.5) * NAV_C, good = floor(cx, cy);
      for (var a = 0; a < 8 && good; a++) { good = floor(cx + Math.cos(a * TAU / 8) * 10, cy + Math.sin(a * TAU / 8) * 10); }   // room for a kart, plus a bit
      ok[y * n + x] = good ? 1 : 0;
    }
  }
  this.nav = { n: n, ok: ok, cache: [], links: [] };
  // arena ramps: one-way links from the run-up to where you land (so CPUs use them)
  var padJ = ((this.theme.arena && this.theme.arena.pads) || []).filter(function (p) { return p.kind === "jump"; }).map(function (p) {
    var ra = p.a * Math.PI / 180;
    return { x: p.x, y: p.y, dx: Math.cos(ra), dy: Math.sin(ra), len: p.len, w: p.w / 2, arenaRamp: true, fly: 100 };
  });
  ((this.theme.arena && this.theme.arena.warps) || []).forEach(function (w) {   // warp pads: both ways
    for (var e = 0; e < 2; e++) {
      var fA = this.navCell(w[e][0], w[e][1]), tB = this.navCell(w[1 - e][0] + Math.cos(w[1 - e][2]) * 18, w[1 - e][1] + Math.sin(w[1 - e][2]) * 18);
      if (fA >= 0 && tB >= 0) { this.nav.links.push({ from: fA, to: tB, J: null, warp: w[e] }); }
    }
  }, this);
  var allJ = this.jumps.concat(padJ), selfN = this;
  for (var ji = 0; ji < allJ.length; ji++) {
    var J = allJ[ji];
    if (!J.arenaRamp) { continue; }
    var fl = J.fly || 62;
    var from = this.navCell(J.x - J.dx * 14, J.y - J.dy * 14), to = this.navCell(J.x + J.dx * (J.len + fl), J.y + J.dy * (J.len + fl));
    if (from >= 0 && to >= 0) { this.nav.links.push({ from: from, to: to, J: J }); }
  }
  this.nav.linkTo = {};                               // (by landing cell, for the route search)
  this.nav.links.forEach(function (L) { (selfN.nav.linkTo[L.to] = selfN.nav.linkTo[L.to] || []).push(L); });
};
Track.prototype.navCell = function (px, py) {         // the nearest usable cell (or -1)
  var N = this.nav, n = N.n, cx = Math.floor(px / NAV_C), cy = Math.floor(py / NAV_C), best = -1, bd = 1e9;
  for (var r = 0; r <= 3 && best < 0; r++) {
    for (var dy = -r; dy <= r; dy++) {
      for (var dx = -r; dx <= r; dx++) {
        var x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= n || y >= n || !N.ok[y * n + x]) { continue; }
        var d = dx * dx + dy * dy; if (d < bd) { bd = d; best = y * n + x; }
      }
    }
  }
  return best;
};
Track.prototype.navField = function (goal) {
  var N = this.nav, i;
  for (i = 0; i < N.cache.length; i++) { if (N.cache[i].g === goal) { return N.cache[i].d; } }
  var n = N.n, d = new Int16Array(n * n).fill(-1), q = new Int32Array(n * n), h = 0, t = 0;
  d[goal] = 0; q[t++] = goal;
  while (h < t) {
    var c = q[h++], x = c % n, y = (c / n) | 0;
    for (var k = 0; k < 8; k++) {
      var dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) { continue; }
      var j = ny * n + nx;
      if (!N.ok[j] || d[j] >= 0) { continue; }
      if (dx && dy && (!N.ok[y * n + nx] || !N.ok[ny * n + x])) { continue; }   // no cutting corners
      d[j] = d[c] + 1; q[t++] = j;
    }
    var LT = N.linkTo && N.linkTo[c];                     // a ramp / warp that lands here: its start is a step away
    for (var li = 0; LT && li < LT.length; li++) {
      var L = LT[li];
      if (d[L.from] < 0) { d[L.from] = d[c] + 4; q[t++] = L.from; }
    }
  }
  N.cache.unshift({ g: goal, d: d }); if (N.cache.length > 12) { N.cache.pop(); }
  return d;
};
// where to head next to get from (x,y) to (gx,gy): a point a few cells along the way
Track.prototype.navNext = function (x, y, gx, gy) {
  if (!this.nav) { this.navBuild(); }
  var a = this.navCell(x, y), g = this.navCell(gx, gy);
  if (a < 0 || g < 0) { return null; }
  var d = this.navField(g), n = this.nav.n, c = a, see = a, self = this;
  if (d[a] < 0) { return null; }
  // follow the way down, and head for the furthest point along it that can be driven to
  // in a straight line (kart-wide) - so corners are taken wide instead of clipped
  var lineOK = function (tx, ty) {
    var dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (var u = 4; u < l; u += 4) {
      for (var sd = -7; sd <= 7; sd += 7) {
        var s = self.surface(x + dx / l * u + nx * sd, y + dy / l * u + ny * sd);
        if (s !== K_ROAD && s !== K_BUMP && s !== K_PAD && s !== K_RAMP) { return false; }
      }
    }
    return true;
  };
  var links = this.nav.links;
  for (var step = 0; step < 14 && d[c] > 0; step++) {
    var cx = c % n, cy = (c / n) | 0, best = c;
    var viaRamp = false;
    for (var li = 0; li < links.length; li++) {       // the way on is over a ramp
      var LK = links[li];
      if (d[LK.to] < 0 || d[LK.to] + 4 > d[c]) { continue; }
      if (LK.warp && step === 0 && (LK.from === c || Math.hypot(LK.warp[0] - x, LK.warp[1] - y) < 40)) {   // a warp pad: drive onto it
        return [LK.warp[0], LK.warp[1]];
      }
      if (!LK.warp && step === 0 && (LK.from === c || Math.hypot(LK.J.x - x, LK.J.y - y) < 50)) {   // here: take it
        return [LK.J.x + LK.J.dx * (LK.J.len + 20), LK.J.y + LK.J.dy * (LK.J.len + 20), LK.J];
      }
      if (LK.from === c) { viaRamp = true; }          // further on: drive to its run-up first
    }
    if (viaRamp) { if (step < 2 || lineOK((c % n + 0.5) * NAV_C, (((c / n) | 0) + 0.5) * NAV_C)) { see = c; } break; }
    for (var k = 0; k < 8; k++) {
      var nx = cx + [1, -1, 0, 0, 1, 1, -1, -1][k], ny = cy + [0, 0, 1, -1, 1, -1, 1, -1][k];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) { continue; }
      var j = ny * n + nx;
      if (d[j] >= 0 && d[j] < d[best]) { best = j; }
    }
    if (best === c) { break; }
    c = best;
    if (step < 2 || lineOK((c % n + 0.5) * NAV_C, (((c / n) | 0) + 0.5) * NAV_C)) { see = c; }
    else if (step > 3) { break; }
  }
  if (see === a) { see = c; }
  return [(see % n + 0.5) * NAV_C, (((see / n) | 0) + 0.5) * NAV_C];
};
