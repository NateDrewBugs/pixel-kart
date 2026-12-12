function wrap(a) {
  a = (a + Math.PI) % TAU;
  if (a < 0) { a += TAU; }
  return a - Math.PI;
}
function pk(c) {
  return (0xFF000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
}
function shade(c, f) {
  return [Math.min(255, c[0] * f) | 0, Math.min(255, c[1] * f) | 0,
          Math.min(255, c[2] * f) | 0];
}
function mix(a, b, t) {
  return [(a[0] + (b[0] - a[0]) * t) | 0, (a[1] + (b[1] - a[1]) * t) | 0,
          (a[2] + (b[2] - a[2]) * t) | 0];
}
function rng(seed) {             // small seeded random generator
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rand(a, b) { return a + Math.random() * (b - a); }

// ---------------------------------------------------------------- frame
var canvas = document.getElementById("screen");
canvas.width = FBW; canvas.height = H;
var ctx = canvas.getContext("2d");
var img = ctx.createImageData(FBW, H);
var fb = new Uint32Array(img.data.buffer);
// the window changed shape: rebuild the screen at the new width
function setFBW(n, hh) {
  hh = hh || H;
  if (n === FBW && hh === H && canvas.height === H) { return false; }
  FBW = n; H = hh;
  canvas.width = FBW; canvas.height = H;
  img = ctx.createImageData(FBW, H);
  fb = new Uint32Array(img.data.buffer);
  VIEW_FULL[0].w = FBW; VIEW_SPLIT[0].w = FBW; VIEW_SPLIT[1].w = FBW;
  var hw = (FBW - 1) >> 1;
  for (var q = 0; q < 4; q++) { VIEW_QUAD[q].w = hw; VIEW_QUAD[q].x0 = q % 2 ? FBW - hw : 0; }
  sizeViews();
  CLIP.x0 = 0; CLIP.x1 = FBW; CLIP.y0 = 0; CLIP.y1 = H;
  return true;
}

// layout x -> screen x. Something spanning the whole layout width
// (a backdrop, a dimmer) spans the whole real screen instead.
function layX(x, w) { return x <= 0 && x + w >= W ? [0, FBW] : [x + OX, w]; }
// same up and down: the 160-high layout sits in the middle of taller screens
function layY(y, h) { return y <= 0 && y + h >= 160 ? [0, H] : [y + OY, h]; }
function fillRect(x, y, w, h, col) {
  var L = layX(x, w); x = L[0]; w = L[1];
  var LY = layY(y, h); y = LY[0]; h = LY[1];
  var x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
  var x1 = Math.min(FBW, (x + w) | 0), y1 = Math.min(H, (y + h) | 0);
  for (var yy = y0; yy < y1; yy++) {
    var o = yy * FBW;
    for (var xx = x0; xx < x1; xx++) { fb[o + xx] = col; }
  }
}
function darkenRect(x, y, w, h, keep) {   // keep = 0..1 brightness
  var L = layX(x, w); x = L[0]; w = L[1];
  var LY = layY(y, h); y = LY[0]; h = LY[1];
  var x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
  var x1 = Math.min(FBW, (x + w) | 0), y1 = Math.min(H, (y + h) | 0);
  for (var yy = y0; yy < y1; yy++) {
    for (var xx = x0; xx < x1; xx++) {
      var i = yy * FBW + xx, c = fb[i];
      fb[i] = (0xFF000000 | ((((c >> 16) & 255) * keep) << 16) |
               ((((c >> 8) & 255) * keep) << 8) | ((c & 255) * keep)) >>> 0;
    }
  }
}
