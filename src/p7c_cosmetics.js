// ---- emblems (profile pictures): 10x10, outlined and shaded
var AV_PAL = { K: [26, 24, 34], W: [250, 250, 250], w: [196, 200, 216], R: [226, 56, 56], r: [150, 30, 44],
  Y: [255, 216, 64], y: [214, 156, 30], O: [255, 150, 44], o: [196, 96, 24], B: [74, 136, 236], b: [40, 76, 170],
  G: [96, 206, 96], g: [44, 132, 60], P: [236, 128, 204], p: [176, 76, 150], N: [150, 96, 54], n: [96, 58, 32],
  S: [196, 202, 216], s: [128, 134, 152], E: [130, 226, 255], e: [56, 150, 210], V: [160, 100, 230], v: [96, 52, 164],
  C: [255, 234, 200], c: [222, 186, 146], L: [255, 222, 176], D: [72, 76, 92], d: [44, 46, 58], M: [60, 255, 120], m: [20, 150, 60],
  T: [80, 240, 255], t: [20, 120, 160] };
var AVATARS = [
  { id: "helmet", name: "HELMET", art: [
    "..KKKKK...", ".KRRWRRK..", "KRRWRRRRK.", "KRRRRRRRRK", "KRRKKKKKKK", "KRKEEEEWEK", "KRKEeeeeEK", "KrRKKKKKKK", ".KrrrrrrK.", "..KKKKKK.."] },
  { id: "smile", name: "SMILEY", lv: 2, art: [
    "..KKKKKK..", ".KYYYYYYK.", "KYYWYYYYyK", "KYKYYYKYyK", "KYKYYYKYyK", "KYYYYYYYyK", "KYKYYYYKyK", "KyYKKKKYyK", ".KyyyyyyK.", "..KKKKKK.."] },
  { id: "cat", name: "CAT", lv: 8, art: [
    "K........K", "KOK....KOK", "KoOKKKKOoK", "KOOOOOOOOK", "KOKGOOKGOK", "KOKKOOKKOK", "KWOOPPOOWK", "KWWOKKOWWK", ".KWWWWWWK.", "..KKKKKK.."] },
  { id: "dog", name: "DOG", coins: 400, art: [
    ".KKKKKKKK.", "KNKCCCCKNK", "KNCCCCCCNK", "KnCKCCKCnK", "KnCCCCCCnK", "KnKCKKCKnK", ".KKCCCCKK.", "..KcKKcK..", "..KCRRCK..", "...KKKK..."] },
  { id: "robot", name: "ROBOT", lv: 20, art: [
    "....KRK...", "....KKK...", ".KKKKKKKK.", "KSSSSSSSsK", "KSEEKSEEsK", "KSEeKSEesK", "KSSSSSSSsK", "KSKRKRKKsK", "KsssssssKK", ".KDK..KDK."] },
  { id: "ghost", name: "GHOST", coins: 600, art: [
    "..KKKKKK..", ".KWWWWWWK.", "KWWWWWWWwK", "KWKKWWKKwK", "KWKBWWKBwK", "KWWWWWWWwK", "KWWWKKWWwK", "KWWWWWWWwK", "KWKWWKWKwK", "K.K.KK.K.K"] },
  { id: "alien", name: "ALIEN", gems: 25, art: [
    "..KKKKKK..", ".KGGGGGGK.", "KGGWGGGGgK", "KKKKGGKKKK", "KKWKGGKWKK", "KKKKGGKKKK", ".KGGGGGGK.", "..KgKKgK..", "...KggK...", "....KK...."] },
  { id: "fox", name: "FOX", gems: 35, art: [
    "K........K", "KOK....KOK", "KoOKKKKOoK", "KOOOOOOOOK", "KOKOOOOKOK", "KWWOOOOWWK", ".KWWOOWWK.", "..KWKKWK..", "...KWWK...", "....KK...."] },
  { id: "crown", name: "CROWN", gems: 50, art: [
    "K...K...K.", "KYK.KYK.KY", "KYYKYYYKYY", "KYYYYYYYYK", "KYRYYBYYRK", "KYYYYYYYyK", "KyyyyyyyyK", "KKKKKKKKKK", ".KYKYKYKY.", ".KKKKKKKK."] },
  { id: "dragon", name: "DRAGON", gems: 70, art: [
    "Ky......yK", "KyK....KyK", ".KGKKKKGK.", "KGGGGGGGGK", "KGYKGGKYgK", "KGGGGGGGgK", "KgGKGGKGgK", ".KWGWWGWK.", "..KGrrGK..", "...KKKK..."] },
  { id: "champ", name: "CHAMPION", lv: 50, art: [
    "KKKKKKKKKK", "KYKYYYYKYK", "KYKYWYYKYK", ".KYYWYYYK.", "..KYYYYK..", "...KYYK...", "....KK....", "...KyyK...", "..KNNNNK..", "..KKKKKK.."] },
  { id: "astro", name: "ASTRONAUT", gems: 45, art: [
    "..KKKKKK..", ".KSSSSSSK.", "KSKKKKKKsK", "KSKeTEeKsK", "KSKeeeeKsK", "KSSKKKKSsK", "KsSSSSSSsK", ".KsRKKBsK.", ".KssssssK.", "..KK..KK.."] },
  { id: "ninja", name: "NINJA", coins: 800, art: [
    "..KKKKKK..", ".KddddddK.", "KdddddddRR", "KKKKKKKKRr", "KdWKddWKdK", "KKKKKKKKKK", "KddddddddK", "KdddddddDK", ".KddddddK.", "..KKKKKK.."] },
  { id: "cyber", name: "LIGHT RIDER", lv: 35, art: [
    "..KKKKKK..", ".KdddddTK.", "KddddddTdK", "KdKKKKKKdK", "KdKTTTTTTK", "KdKKKKKKdK", "KTddddddTK", "KtTdddddtK", ".KttttttK.", "..KKKKKK.."] },
  { id: "coder", name: "CODER", gems: 60, art: [
    "..KKKKKK..", ".KnnnnnnK.", "KnnnnnnnnK", "KcKKKKKKcK", "KcKMKKMKcK", "KcKKcKKKcK", "KcccccccCK", "KccKKKcccK", ".KccccccK.", "..KmmmmK.."] }
];

// ---- name banners: each one paints itself, pixel by pixel (shaded, animated)
function bmix(a, b, f) { f = f < 0 ? 0 : f > 1 ? 1 : f; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
function bmul(a, f) { return [Math.min(255, a[0] * f), Math.min(255, a[1] * f), Math.min(255, a[2] * f)]; }
function bhue(h) {                                      // 0..1 -> a bright rainbow colour
  h = ((h % 1) + 1) % 1 * 6; var i = Math.floor(h), f = h - i, q = 1 - f;
  var c = [[1, f, 0], [q, 1, 0], [0, 1, f], [0, q, 1], [f, 0, 1], [1, 0, q]][i];
  return [60 + c[0] * 195, 60 + c[1] * 195, 60 + c[2] * 195];
}
var GLYPHS = "0123456789ABCDEFXZ<>=+*";
var BANNERS = [
  { id: "plain", name: "PLAIN", cols: [[40, 40, 60], [70, 70, 100]],
    px: function (x, y, w, h) { return y === 0 ? [96, 96, 130] : y === h - 1 ? [24, 24, 36] : bmix([58, 58, 84], [34, 34, 52], y / h); } },
  { id: "stripes", name: "RACE STRIPES", lv: 5, cols: [[200, 40, 50], [250, 250, 250]],
    px: function (x, y, w, h) {
      var m = h / 2, d = Math.abs(y - m + 0.5);
      if (y === 0 || y === h - 1) { return [90, 14, 24]; }
      if (d > 0.8 && d < 2.2) { return bmix([255, 255, 255], [210, 214, 226], y / h); }
      return bmix([236, 60, 64], [160, 24, 40], y / h);
    } },
  { id: "ocean", name: "OCEAN", coins: 300, cols: [[30, 90, 170], [80, 180, 240]],
    px: function (x, y, w, h, t) {
      var crest = h * 0.45 + Math.sin(x / 5 + t * 3) * 1.4 + Math.sin(x / 11 - t * 1.7) * 0.8;
      if (y < crest - 0.6) { return bmix([150, 210, 255], [90, 170, 240], y / crest); }   // sky
      if (y < crest + 0.6) { return [240, 250, 255]; }                                     // foam
      return bmix([50, 140, 220], [16, 50, 120], (y - crest) / (h - crest));
    } },
  { id: "checker", name: "CHECKERED", lv: 15, cols: [[20, 20, 24], [240, 240, 240]],
    px: function (x, y, w, h, t) {
      var wv = Math.sin(x / 7 - t * 4), yy = y + wv * 1.2;
      var on = ((x >> 2) + (Math.floor(yy) >> 2)) & 1, sh = 0.78 + 0.22 * wv;
      return bmul(on ? [245, 245, 245] : [30, 30, 36], sh);
    } },
  { id: "jungle", name: "JUNGLE", coins: 500, cols: [[40, 110, 50], [110, 190, 80]],
    px: function (x, y, w, h, t) {
      var c = bmix([70, 150, 60], [24, 80, 36], y / h);
      var lx = (x + Math.floor(y / 2) * 3) % 9, leaf = ghash(Math.floor((x + y) / 9), Math.floor((x - y) / 6)) > 0.55;
      if (leaf && lx > 2 && lx < 7) { c = bmix([120, 210, 90], [60, 150, 60], Math.abs(lx - 4.5) / 2.5); }
      return y === 0 ? [140, 220, 110] : c;
    } },
  { id: "flames", name: "FLAMES", lv: 30, cols: [[180, 30, 20], [255, 180, 40]],
    px: function (x, y, w, h, t) {
      var up = 1 - y / (h - 1);                                         // 0 at the bottom, 1 at the top
      var tongue = 0.55 + 0.45 * Math.sin(x * 0.9 + t * 9 + Math.sin(x * 0.37 - t * 5) * 2);
      var heat = (1 - up) * 1.15 + tongue * 0.45 - 0.35 + (ghash(x, Math.floor(t * 20) + y) - 0.5) * 0.15;
      if (heat < 0.25) { return bmix([18, 6, 8], [60, 10, 10], heat * 4); }
      if (heat < 0.55) { return bmix([150, 20, 10], [235, 80, 20], (heat - 0.25) / 0.3); }
      if (heat < 0.85) { return bmix([255, 120, 20], [255, 210, 60], (heat - 0.55) / 0.3); }
      return bmix([255, 230, 120], [255, 255, 230], (heat - 0.85) / 0.3);
    } },
  { id: "galaxy", name: "GALAXY", gems: 30, cols: [[20, 10, 50], [200, 160, 255]],
    px: function (x, y, w, h, t) {
      var n = Math.sin(x / 9 + t * 0.6) + Math.sin(y / 3 + x / 17) * 0.7 + Math.sin((x + y) / 6 - t);
      var c = bmix([14, 8, 40], n > 0.8 ? [120, 60, 180] : [40, 30, 110], (n + 2) / 4);
      var s = ghash(x * 7 + 1, y * 13);
      if (s > 0.965) { var tw = 0.5 + 0.5 * Math.sin(t * 6 + s * 90); c = bmix(c, [255, 255, 255], tw); }
      return c;
    } },
  { id: "neon", name: "NEON", gems: 40, cols: [[30, 10, 40], [255, 60, 220]],
    px: function (x, y, w, h, t) {
      var edge = y === 1 || y === h - 2 || x === 1 || x === w - 2;
      var halo = y === 0 || y === h - 1 || x === 0 || x === w - 1 || y === 2 || y === h - 3;
      var run = Math.abs(((x - t * 70) % (w + 30) + w + 30) % (w + 30) - 15);
      if (edge) { return run < 6 ? [255, 255, 255] : [255, 80, 230]; }
      if (halo) { return [120, 30, 110]; }
      return bmix([36, 10, 48], [20, 6, 30], y / h);
    } },
  { id: "gold", name: "SOLID GOLD", gems: 60, cols: [[180, 120, 20], [255, 230, 120]],
    px: function (x, y, w, h, t) {
      var band = 1 - Math.abs(y / (h - 1) - 0.35) * 1.6;
      var c = bmix([150, 96, 16], [255, 220, 110], band);
      var sh = Math.abs((((x - y * 2 - t * 60) % 60) + 60) % 60 - 8);
      if (sh < 2.5) { c = bmix(c, [255, 255, 240], 1 - sh / 2.5); }
      return y === h - 1 ? [110, 66, 10] : c;
    } },
  { id: "rainbow", name: "RAINBOW", gems: 80, cols: [[0, 0, 0], [0, 0, 0]],
    px: function (x, y, w, h, t) { return bmul(bhue(x / 60 - t * 0.4 + y * 0.01), y === 0 ? 1.15 : y === h - 1 ? 0.7 : 1); } },
  { id: "legend", name: "LEGEND", lv: 100, cols: [[60, 0, 80], [255, 215, 60]],
    px: function (x, y, w, h, t) {
      if (y === 0 || y === h - 1) { var gs = Math.abs((((x - t * 40) % 40) + 40) % 40 - 6); return gs < 3 ? [255, 250, 200] : [230, 180, 50]; }
      var c = bmix([110, 30, 140], [50, 6, 70], y / h);
      var s = ghash(x * 5, y * 11 + Math.floor(t * 4));
      return s > 0.97 ? [255, 220, 90] : c;
    } },
  { id: "matrix", name: "CODE RAIN", gems: 60, cols: [[0, 30, 10], [80, 255, 120]],
    px: function (x, y, w, h, t) {
      var col = Math.floor(x / 4), gx = x % 4, sp = 6 + ghash(col, 7) * 10, off = ghash(col, 3) * 40;
      var head = (t * sp + off) % (h + 14), d = head - y;
      if (gx === 3 || d < 0 || d > 12) { return [0, 10 + (y & 1) * 4, 4]; }
      var ch = GLYPHS.charAt(Math.floor(ghash(col, Math.floor(y / 6) + Math.floor(t * 3 + off)) * GLYPHS.length));
      var g = FONT[ch], bit = g && g[(y % 6 < 5 ? y % 6 : 4) * 3 + gx] && y % 6 < 5;
      var f = 1 - d / 12;
      if (!bit) { return [0, 18 * f, 6 * f]; }
      return d < 1.2 ? [210, 255, 220] : bmix([0, 70, 20], [60, 255, 110], f);
    } },
  { id: "grid", name: "LIGHT GRID", gems: 60, cols: [[6, 14, 30], [80, 240, 255]],
    px: function (x, y, w, h, t) {
      var c = bmix([8, 20, 44], [2, 8, 20], y / h);
      if (x % 8 === 0 || y === h - 1 || y === 0) { c = [20, 90, 130]; }
      var lane = Math.floor(h / 2), hx = (t * 90) % (w + 60) - 20, tr = hx - x;
      if (y === lane && tr >= 0 && tr < 50) { c = tr < 2 ? [255, 255, 255] : bmix([90, 250, 255], [10, 60, 90], tr / 50); }
      if ((y === lane - 1 || y === lane + 1) && tr >= 0 && tr < 20) { c = bmix(c, [40, 160, 200], 1 - tr / 20); }
      var hx2 = w - ((t * 70 + 40) % (w + 60)) + 20, tr2 = x - hx2, l2 = lane + 3 < h - 1 ? lane + 3 : lane - 3;
      if (y === l2 && tr2 >= 0 && tr2 < 40) { c = tr2 < 2 ? [255, 240, 220] : bmix([255, 150, 40], [80, 30, 10], tr2 / 40); }
      return c;
    } },
  { id: "synth", name: "SYNTHWAVE", gems: 45, cols: [[60, 10, 80], [255, 120, 200]],
    px: function (x, y, w, h, t) {
      var hz = Math.floor(h * 0.62);
      if (y >= hz) {                                                // the glowing floor
        var dz = y - hz + 1, gx = (x - w * 0.75) / dz;
        var ln = Math.abs(((gx + t * 4) % 4 + 4) % 4) < 0.35 || ((y + Math.floor(t * 6)) % 3 === 0);
        return ln ? [255, 80, 220] : [40, 8, 50];
      }
      var sx = x - w * 0.75, sy = y - hz + 1, r = h * 0.55;
      if (sx * sx + sy * sy * 2.2 < r * r && !(y > hz - 3 && (y & 1))) { return bmix([255, 230, 90], [255, 80, 120], y / hz); }
      return bmix([50, 10, 90], [240, 80, 150], y / hz);
    } },
  { id: "lava", name: "LAVA FLOW", gems: 40, cols: [[40, 14, 10], [255, 120, 30]],
    px: function (x, y, w, h, t) {
      var n = Math.sin(x / 5 + Math.sin(y / 2 + t) * 1.5) + Math.sin(x / 13 - t * 0.8 + y / 3);
      var crack = Math.abs(n) < 0.22;
      if (crack) { var g = 1 - Math.abs(n) / 0.22; return bmix([200, 40, 10], [255, 220, 80], g * (0.7 + 0.3 * Math.sin(t * 5 + x))); }
      return bmix([58, 40, 36], [26, 18, 18], (y + (n + 2)) / (h + 4));
    } },
  { id: "aurora", name: "AURORA", gems: 50, cols: [[6, 14, 30], [80, 255, 170]],
    px: function (x, y, w, h, t) {
      var c = bmix([4, 10, 30], [10, 30, 60], y / h);
      var curt = h * 0.45 + Math.sin(x / 8 + t * 1.3) * h * 0.25 + Math.sin(x / 19 - t) * h * 0.15;
      var d = y - curt;
      if (d > -h * 0.5 && d < 1) { var f = 1 + d / (h * 0.5); c = bmix(c, bmix([40, 255, 150], [140, 90, 255], Math.sin(x / 30 + t * 0.5) * 0.5 + 0.5), f * 0.85); }
      if (ghash(x * 3, y * 17) > 0.985) { c = [220, 230, 255]; }
      return c;
    } },
  { id: "carbon", name: "CARBON FIBER", coins: 900, cols: [[30, 30, 34], [150, 150, 160]],
    px: function (x, y, w, h, t) {
      var cell = ((x >> 1) + (y >> 1)) & 1, sub = cell ? (x & 1) : (y & 1);
      var c = cell ? [46, 46, 52] : [30, 30, 36];
      if (sub) { c = bmul(c, 1.25); }
      var gl = Math.abs((((x - t * 30) % 90) + 90) % 90 - 10);
      if (gl < 6) { c = bmix(c, [120, 120, 132], (1 - gl / 6) * 0.6); }
      return y === 0 ? [90, 90, 100] : c;
    } },
  { id: "circuit", name: "CIRCUIT BOARD", coins: 1200, cols: [[10, 60, 30], [230, 200, 90]],
    px: function (x, y, w, h, t) {
      var c = bmix([18, 96, 50], [8, 60, 30], y / h);
      var cx = Math.floor(x / 10), seg = ghash(cx, 5), row = 2 + Math.floor(seg * (h - 4));
      var trace = (y === row && x % 10 < 8) || (x % 10 === 8 && ghash(cx, 9) > 0.4 && y >= Math.min(row, h - 3) && y <= Math.max(row, h - 3));
      if (trace) { c = [210, 180, 80]; }
      if (x % 10 === 0 && y === row) { c = [250, 240, 190]; }
      var pulse = Math.abs((((x - t * 50) % 70) + 70) % 70);
      if (trace && pulse < 3) { c = [255, 255, 230]; }
      return c;
    } }
];
function bannerCols(b, t, x) {
  if (b.id === "rainbow") { return [bhue(t * 0.4 + x / 60), [255, 255, 255]]; }
  return b.cols;
}
function drawBanner(id, x, y, w, h, t) {         // in menu coordinates
  var b = itemById(BANNERS, id) || BANNERS[0];
  for (var yy = 0; yy < h; yy++) {
    for (var xx = 0; xx < w; xx++) { fillRect(x + xx, y + yy, 1, 1, pk(b.px(xx, yy, w, h, t).map(Math.round))); }
  }
}

// ---- more garage backdrops (the retro ones, done properly)
GARAGE_THEMES.push(
  { id: "grid", name: "LIGHT GRID", how: "BUY FOR 40 GEMS", gems: 40 },
  { id: "code", name: "CODE RAIN", how: "BUY FOR 40 GEMS", gems: 40 },
  { id: "synth", name: "SYNTHWAVE", how: "REACH LEVEL 25", test: function (S) { return levelOf(S.xp || 0).lv >= 25; } },
  { id: "aurora", name: "AURORA", how: "BUY FOR 1500 COINS", coins: 1500 },
  { id: "arcade", name: "ARCADE", how: "EARN 15 ACHIEVEMENTS", test: function (S) { return achCount(S) >= 15; } }
);
function pkf(r, g, b) { return (0xFF000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0; }
var INVADER = ["..K.....K..", "...K...K...", "..KKKKKKK..", ".KK.KKK.KK.", "KKKKKKKKKKK", "K.KKKKKKK.K", "K.K.....K.K", "...KK.KK..."];
function garagePaintNew(id, t) {                    // true = painted
  var w = FBW, h = H, x, y, i = 0;
  if (id === "grid") {                                 // a glowing light-cycle grid running away to a bright horizon
    var hz = Math.floor(h * 0.42);
    var c1x = ((t * 0.18) % 1) * 2 - 1, c2x = ((t * 0.13 + 0.5) % 1) * 2 - 1;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        var c;
        if (y < hz) {
          var gy = y / hz;
          c = pkf(4 + gy * 10, 8 + gy * 30, 22 + gy * 50);
          if (y === hz - 1) { c = pkf(120, 240, 255); }
          else if (y > hz - 4) { c = pkf(30, 120, 160); }
          var bx = x / w;                                   // far-off city blocks
          var bh = Math.floor(ghash(Math.floor(x / 9), 4) * 16) + 4;
          if (y > hz - bh && y < hz - 3) { c = ((x % 9 === 3 || x % 9 === 6) && (y % 4 === 1) && ghash(x, y) > 0.4) ? pkf(80, 220, 255) : pkf(6, 14, 30); }
        } else {
          var dz = y - hz + 0.5, zz = 900 / dz, gx = (x - w / 2) * zz / 120;
          var fz = ((zz - t * 30) % 20 + 20) % 20, fx = ((gx % 10) + 10) % 10;
          var lit = Math.min(1, 6 / dz);
          var line = fz < 0.9 + zz * 0.004 || fx < 0.25 + zz * 0.0025 || fx > 9.75 - zz * 0.0025;
          c = line ? pkf(30 + 90 * lit, 160 + 90 * lit, 220 + 35 * lit) : pkf(2, 8 + 10 * lit, 20 + 20 * lit);
          var tx1 = c1x * zz * 0.1, tx2 = c2x * zz * 0.1;           // two light trails racing in
          var sx1 = w / 2 + (c1x * 40) * 120 / zz, sx2 = w / 2 - (c2x * 50) * 120 / zz;
          if (Math.abs(x - sx1) < Math.min(2, Math.max(0.6, 60 / zz))) { c = pkf(120, 250, 255); }
          if (Math.abs(x - sx2) < Math.min(2, Math.max(0.6, 60 / zz))) { c = pkf(255, 160, 60); }
        }
        fb[i] = c;
      }
    }
    return true;
  }
  if (id === "code") {                                 // falling streams of glowing symbols
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        var col = Math.floor(x / 6), gx2 = x % 6, sp = 22 + ghash(col, 7) * 40, off = ghash(col, 3) * 300;
        var len = 40 + ghash(col, 11) * 60, head = (t * sp + off) % (h + len), d = head - y;
        var cc = pkf(0, 6 + (y & 1) * 3, 3);
        if (gx2 < 3 && d >= 0 && d < len && y % 7 < 5) {
          var chI = Math.floor(ghash(col * 3 + 1, Math.floor(y / 7) + Math.floor(t * 4 + off)) * GLYPHS.length);
          var g = FONT[GLYPHS.charAt(chI)];
          if (g && g[(y % 7) * 3 + gx2]) {
            var f = 1 - d / len;
            cc = d < 6 ? pkf(200, 255, 210) : pkf(0, 60 + 190 * f, 20 + 70 * f);
          }
        }
        fb[i] = cc;
      }
    }
    return true;
  }
  if (id === "synth") {                                // sunset, striped sun, purple hills, glowing floor
    var hz2 = Math.floor(h * 0.6);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        var c2;
        if (y < hz2) {
          var g2 = y / hz2;
          c2 = pkf(40 + 210 * g2, 10 + 70 * g2 * g2, 90 + 60 * g2);
          if (ghash(x, y) > 0.995 && g2 < 0.5) { c2 = pkf(255, 220, 255); }
          var sx = x - w / 2, sy = y - hz2 + 6, R = 46;
          if (sx * sx + sy * sy < R * R && !(sy > -26 && ((y >> 1) % (sy > -12 ? 2 : 3) === 0))) { c2 = pkf(255, 230 - (y - (hz2 - 52)) * 2.4, 90 + (y - (hz2 - 52)) * 0.8); }
          var hill = hz2 - 6 - Math.abs(Math.sin(x / 23) * 10 + Math.sin(x / 9 + 1) * 4);
          if (y > hill) { c2 = pkf(60, 20, 90 + (y - hill) * 3); if (Math.abs(y - hill) < 1) { c2 = pkf(255, 90, 220); } }
        } else {
          var dz2 = y - hz2 + 0.5, zz2 = 700 / dz2, gx3 = (x - w / 2) * zz2 / 120;
          var fz2 = ((zz2 - t * 25) % 16 + 16) % 16, fx2 = ((gx3 % 8) + 8) % 8;
          var ln = fz2 < 0.8 + zz2 * 0.004 || fx2 < 0.22 + zz2 * 0.002;
          var gl = Math.min(1, 5 / dz2);
          c2 = ln ? pkf(255, 70 + 120 * gl, 220) : pkf(30, 4, 40 + 20 * gl);
        }
        fb[i] = c2;
      }
    }
    return true;
  }
  if (id === "aurora") {                               // northern lights over snowy hills
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        var gy3 = y / h, c3 = pkf(4 + 10 * gy3, 10 + 30 * gy3, 30 + 40 * gy3);
        if (ghash(x * 3, y * 7) > 0.993) { c3 = pkf(230, 240, 255); }
        for (var band = 0; band < 2; band++) {
          var base = h * (0.28 + band * 0.14) + Math.sin(x / (40 + band * 13) + t * (0.6 + band * 0.3)) * 14 + Math.sin(x / 11 - t) * 4;
          var dd = base - y;
          if (dd > 0 && dd < 34) {
            var f3 = (1 - dd / 34) * (0.55 + 0.45 * Math.sin(x / 5 + t * 2 + band));
            var tint = band ? [150, 100, 255] : [50, 255, 160];
            c3 = pkf(((c3 & 255)) * (1 - f3) + tint[0] * f3, ((c3 >> 8) & 255) * (1 - f3) + tint[1] * f3, ((c3 >> 16) & 255) * (1 - f3) + tint[2] * f3);
          }
        }
        var hill3 = h * 0.8 - Math.abs(Math.sin(x / 37) * 16 + Math.sin(x / 13) * 5);
        if (y > hill3) { var sh3 = (y - hill3) / (h - hill3); c3 = pkf(210 - sh3 * 60, 225 - sh3 * 60, 245 - sh3 * 40); }
        fb[i] = c3;
      }
    }
    return true;
  }
  if (id === "arcade") {                               // a starfield with marching space invaders
    var ox = Math.floor(Math.sin(t * 0.8) * 20), frame = Math.floor(t * 2) % 2;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        var sp4 = ghash(x, Math.floor(y + t * (10 + (x % 3) * 8)));
        var c4 = sp4 > 0.996 ? pkf(255, 255, 255) : sp4 > 0.99 ? pkf(90, 90, 140) : pkf(6, 4, 16);
        var ix = x - ox - 20, iy = y - 26;
        if (iy >= 0 && iy < 3 * 14 && ix >= 0) {
          var cx2 = Math.floor(ix / 18), cy2 = Math.floor(iy / 14), lx = ix % 18, ly = iy % 14;
          if (cx2 < Math.floor((w - 40) / 18) && lx < 11 && ly < 8) {
            var row = INVADER[ly], on = row.charAt(frame && ly > 5 ? 10 - lx : lx) === "K";
            if (on) { c4 = [pkf(255, 90, 160), pkf(90, 230, 255), pkf(140, 255, 120)][cy2]; }
          }
        }
        if (y > h - 10 && y < h - 7 && Math.abs(x - (w / 2 + Math.sin(t * 1.4) * w * 0.35)) < 6) { c4 = pkf(120, 255, 120); }
        if (y === h - 3) { c4 = pkf(120, 255, 120); }
        fb[i] = c4;
      }
    }
    return true;
  }
  return false;
}
