// ---- STAR CUP: new tracks with fall-off edges, ramps, gaps, boost pads.
// voidAll: everything off the road is a drop. voidRanges: parts of the lap
// (fractions 0..1) where the off-road is a drop. gaps: missing road (jump
// it from the ramp just before). pads: [lap fraction, sideways offset].
THEMES.push(
  { name: "SKY RINGWAY", scenery: "balloon", voidAll: true, voidStyle: "sky",
    pts: [[512, 900], [780, 900], [900, 840], [930, 700], [860, 590],
      [720, 560], [640, 470], [700, 370], [840, 330], [910, 220],
      [850, 110], [680, 90], [540, 150], [470, 260], [360, 300],
      [240, 240], [130, 250], [100, 380], [190, 470], [310, 520],
      [330, 640], [230, 720], [120, 800], [200, 890], [350, 910]],
    ramps: [0.588, 0.82], gaps: [[0.823, 0.834]],
    pads: [[0.05, 0], [0.3, -12], [0.7, 12], [0.95, 0]],
    boxes: [0.2, 0.5, 0.66, 0.9],
    groundA: [150, 200, 250], groundB: [140, 190, 245], road: [150, 150, 176],
    edge: [255, 255, 255], kerbA: [60, 130, 240], kerbB: [250, 250, 255],
    skyTop: [70, 130, 230], skyLow: [200, 228, 255], far: [235, 240, 255],
    cap: [255, 255, 255], near: [210, 225, 250] },
  { name: "LAVA KEEP", scenery: "torch", voidStyle: "lava",
    voidRanges: [[0.28, 0.46], [0.78, 0.9]],
    pts: [[512, 890], [800, 890], [910, 800], [900, 640], [780, 600],
      [780, 480], [900, 420], [920, 260], [820, 140], [640, 120],
      [560, 220], [600, 340], [520, 440], [380, 420], [320, 300],
      [380, 170], [260, 110], [130, 170], [110, 330], [200, 460],
      [160, 600], [110, 760], [240, 880], [380, 895]],
    ramps: [0.37, 0.83], gaps: [[0.833, 0.844]],
    pads: [[0.06, 0], [0.55, 10], [0.95, -10]],
    boxes: [0.2, 0.5, 0.66, 0.93],
    groundA: [64, 46, 46], groundB: [74, 54, 52], road: [96, 88, 92],
    edge: [230, 190, 40], kerbA: [235, 190, 40], kerbB: [36, 30, 34],
    skyTop: [30, 8, 16], skyLow: [170, 70, 40], far: [80, 30, 30],
    cap: [200, 90, 40], near: [44, 18, 22] },
  { name: "CORAL COAST", scenery: "palm", voidStyle: "water",
    voidRanges: [[0.06, 0.3], [0.7, 0.8]],
    pts: [[512, 900], [820, 900], [920, 800], [920, 560], [860, 380],
      [900, 200], [780, 100], [580, 120], [520, 260], [560, 420],
      [460, 520], [330, 470], [300, 330], [360, 200], [250, 110],
      [120, 170], [110, 420], [160, 640], [110, 800], [250, 890],
      [380, 900]],
    ramps: [0.152, 0.745], gaps: [[0.748, 0.759]],
    pads: [[0.04, 0], [0.4, -10], [0.6, 10], [0.92, 0]],
    boxes: [0.32, 0.5, 0.64, 0.88],
    groundA: [236, 214, 160], groundB: [226, 202, 146], road: [120, 118, 132],
    edge: [255, 250, 235], kerbA: [230, 60, 60], kerbB: [250, 250, 250],
    skyTop: [50, 140, 230], skyLow: [190, 232, 250], far: [110, 170, 205],
    cap: [240, 248, 255], near: [60, 150, 90] },
  { name: "CRYSTAL CAVE", scenery: "crystal", voidStyle: "chasm", chasmRock: { face: [92, 72, 132], faceD: [56, 40, 90], strata: [170, 130, 230],
      floor: [[52, 38, 84], [40, 28, 68], [28, 20, 50]], boulder: [210, 170, 255] }, stars: true,
    voidRanges: [[0.25, 0.45], [0.88, 0.99]],
    pts: [[512, 880], [760, 880], [900, 800], [880, 660], [740, 650],
      [640, 560], [700, 460], [860, 440], [920, 320], [860, 170],
      [700, 120], [560, 200], [600, 330], [470, 380], [330, 320],
      [260, 180], [130, 200], [110, 360], [230, 450], [260, 560],
      [140, 640], [120, 780], [260, 870], [390, 880]],
    ramps: [0.739, 0.81], gaps: [[0.813, 0.824]],
    pads: [[0.05, 0], [0.27, 10], [0.55, -10], [0.7, 10], [0.85, 0]],
    boxes: [0.15, 0.5, 0.62, 0.8],
    groundA: [54, 40, 82], groundB: [64, 48, 96], road: [72, 72, 96],
    edge: [120, 255, 240], kerbA: [80, 230, 230], kerbB: [200, 90, 255],
    skyTop: [8, 6, 22], skyLow: [44, 32, 76], far: [50, 40, 90],
    cap: [120, 90, 200], near: [30, 22, 54] }
);
for (var ti = 0; ti < 4; ti++) { THEMES[ti].legacy = true; }   // original 4
var CUPS = [{ name: "PIXEL CUP", tracks: [0, 1, 2, 3], col: [255, 110, 110] },
            { name: "STAR CUP", tracks: [4, 5, 6, 7], col: [255, 215, 40] }];

// Weight classes.
//  light:  low top speed, quick to accelerate, big drift boosts, gets
//          knocked around (bounces off things the most).
//  medium: balanced.
//  heavy:  highest top speed, slow to accelerate, small drift boosts,
//          shoves other karts the most.
var CLASSES = {
  light:  { label: "LIGHT", top: 0.93, accel: 125, drift: 1.72, mtSpeed: 1.05, weight: 0.6,
            size: 0.86, bars: [2, 5, 5, 1] },
  medium: { label: "MEDIUM", top: 1.0, accel: 85, drift: 1.0, weight: 1.0,
            size: 1.0, bars: [3, 3, 3, 3] },
  heavy:  { label: "HEAVY", top: 1.07, accel: 58, drift: 0.49, weight: 1.6,
            size: 1.14, bars: [5, 1, 2, 5] },
  // motorbike: sharp steering and tight drifts that pull in hard - but
  // steering out of a drift barely opens it up (bad counter-steer)
  bike:   { label: "BIKE",  top: 1.0, accel: 105, drift: 1.72, mtSpeed: 1.05, weight: 0.75,
            size: 1.05, bars: [3, 4, 5, 2], model: "bike",
            steer: 1.3, driftBase: 1.8, driftIn: 1.35, driftOut: 0.55 },
  // pop-up roadster: light and nimble, a smooth strong drift, lower top end.
  // Its headlights flip up when you boost, and on dark or rainy tracks.
  roadster: { label: "ROADSTER", top: 0.98, accel: 115, drift: 1.5, mtSpeed: 1.02, weight: 0.9,
              size: 1.0, bars: [2, 5, 4, 2], model: "roadster", lightsModel: "roadsterUp",
              steer: 1.15, driftBase: 1.6, driftIn: 1.1, driftOut: 0.85 },
  // horse and buggy: heavy and steady, not quick - but the horse doesn't
  // care about grass, so cutting across the field barely slows it down
  buggy:    { label: "HORSE", top: 0.98, accel: 92, drift: 1.0, weight: 1.35,
              size: 1.05, bars: [2, 3, 3, 4], model: "buggy", gallop: "buggy2",
              steer: 0.95, offroad: 0.82 },
  // four wheeler: big knobbly tyres - grass hardly slows it, but it's a bit slow to turn
  atv:      { label: "4X4", top: 0.97, accel: 95, drift: 0.9, weight: 1.3, size: 1.05, bars: [3, 3, 2, 4],
              model: "atv", steer: 0.92, offroad: 0.85 },
  // low rider hot rod: the fastest thing on four wheels, slow off the line, heavy
  hotrod:   { label: "HOT ROD", top: 1.09, accel: 52, drift: 0.7, weight: 1.45, size: 1.05, bars: [5, 1, 2, 4],
              model: "hotrod", steer: 0.95 },
  // cloud: very light and floaty, quick to get going, great drifts
  cloud:    { label: "CLOUD", top: 0.94, accel: 130, drift: 1.6, mtSpeed: 1.05, weight: 0.5, size: 0.95, bars: [2, 5, 5, 1],
              model: "cloud", steer: 1.15 },
  // hot dog: an all-rounder with a bit more weight
  hotdog:   { label: "HOT DOG", top: 1.0, accel: 88, drift: 1.05, weight: 1.15, size: 1.0, bars: [3, 3, 3, 3],
              model: "hotdog" },
  // banana: slippery - long sweeping drifts, light
  banana:   { label: "BANANA", top: 0.97, accel: 108, drift: 1.8, mtSpeed: 1.04, weight: 0.7, size: 1.0, bars: [3, 4, 5, 2],
              model: "banana", steer: 1.1, driftBase: 1.6, driftIn: 1.3, driftOut: 1.45 },  // steer out of a drift and it nearly straightens: long, controllable slides
  // tea cup: spins on the spot - the sharpest steering, low top speed
  teacup:   { label: "TEA CUP", top: 0.93, accel: 118, drift: 1.3, weight: 0.8, size: 0.95, bars: [2, 5, 4, 2],
              model: "teacup", steer: 1.4 },
  // old-school F1: very fast and grippy, hopeless on grass
  f1:       { label: "CLASSIC F1", top: 1.08, accel: 80, drift: 0.65, weight: 0.85, size: 1.0, bars: [5, 3, 2, 2],
              model: "f1", steer: 1.08, offroad: 0.38 }
};
var STAT_NAMES = ["SPEED", "ACCEL", "DRIFT", "WEIGHT"];
// karts are picked separately from the driver (the driver's usual kart first)
var KARTS = [{ id: "light", name: "SPRINTER" }, { id: "medium", name: "ROADSTER" },
             { id: "heavy", name: "BRUISER" }, { id: "bike", name: "MOTO", cost: 120 },
             { id: "roadster", name: "POP-UP", cost: 120 },
             { id: "buggy", name: "BUGGY", cost: 120 },
             { id: "atv", name: "FOUR WHEELER", cost: 200 }, { id: "hotrod", name: "LOW RIDER", cost: 250 },
             { id: "cloud", name: "CLOUD", cost: 250 }, { id: "hotdog", name: "HOT DOG", cost: 150 },
             { id: "banana", name: "BANANA", cost: 150 }, { id: "teacup", name: "TEA CUP", cost: 200 },
             { id: "f1", name: "CLASSIC F1", cost: 300 }];
// testing: unlock everything without paying (set false once the bike is final)
var TEST_UNLOCKS = false;     // true = every kart, banner, emblem, emote, graffiti and theme open for testing
var RACERS = [["BLAZE", [224, 48, 40], "medium"], ["TIDE", [40, 112, 232], "medium"],
              ["MOSS", [48, 176, 64], "medium"], ["SUNNY", [240, 200, 32], "medium"],
              ["PIP", [250, 120, 200], "light"], ["ZIP", [40, 205, 195], "light"],
              ["TANK", [130, 80, 210], "heavy"], ["ROCKO", [235, 125, 40], "heavy"]];
var N_RACERS = RACERS.length;                        // 8 karts per race
var SURGE_COLS = [[255, 214, 60], [255, 255, 255]];   // invincible flash
var PLACE = ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH", "7TH", "8TH"];
var PLACE_COL = [[255, 215, 40], [220, 220, 235], [215, 140, 70],
                 [200, 200, 220], [190, 190, 210], [180, 180, 200],
                 [200, 120, 120], [200, 90, 90]];

// ---- items. Odds per race position (1st..4th): last place gets the
// strong stuff (triple turbo, comet, surge), first place gets defensive.
// house rules for VS / battle: which items the boxes give
var ITEM_SETS = {
  all:     { name: "ALL ITEMS" },
  classic: { name: "NO POWER ITEMS", only: ["OIL", "RED", "RED3", "SEEKER", "TURBO", "TURBO3", "BOMB", "OIL3", "SEEK3", "FAKE"] },
  orbs:    { name: "ORBS ONLY", only: ["RED", "RED3", "SEEKER", "SEEK3"] },
  traps:   { name: "TRAPS + BOMBS", only: ["OIL", "OIL3", "FAKE", "BOMB"] },
  turbos:  { name: "TURBOS ONLY", only: ["TURBO", "TURBO3"] },
  none:    { name: "NO ITEMS", none: true }
};
var ITEM_SET_IDS = ["all", "classic", "orbs", "traps", "turbos", "none"];
var ITEMS = ["OIL", "RED", "RED3", "SEEKER", "TURBO", "TURBO3", "COMET",
             "SURGE", "BOMB", "OIL3", "SEEK3", "FAKE", "A10", "GHOST", "ZAP", "INK", "GOLD"];
// from Mario Kart DS's own Grand Prix tables: one for CPUs, one for players
// (golden mushroom = our SUPER TURBO, GLD)
//                OIL RED RD3 SEK TRB TB3 COM SRG BMB OL3 SK3 FAKE A10 GHO ZAP INK GLD
var ITEM_ODDS = [[50, 60,  0, 15, 10,  0,  0,  0,  0, 30,  0, 35,  0,  0,  0,  0,  0],     // CPUs: 1st
                 [35, 25,  5, 70, 20,  0,  0,  0, 10, 15,  0, 20,  0,  0,  0,  0,  0],     // 2nd
                 [25, 35, 15, 35, 40, 15,  0,  0, 15,  5,  0, 10,  0,  0,  0,  5,  0],     // 3rd
                 [20, 30, 10, 30, 40, 25, 10,  0, 15,  0,  0,  5,  0,  5,  0, 10,  0],     // 4th
                 [15, 30, 10, 15, 45, 35, 15,  5, 10,  0,  0,  0,  0, 10,  0, 10,  0],     // 5th
                 [15, 25,  5,  0, 70, 40, 15, 10,  0,  0,  0,  0,  0, 10,  0,  5,  5],     // 6th
                 [ 5, 15,  0,  0, 70, 45, 15, 20,  0,  0,  0,  0, 10,  5,  0,  0, 15],     // 7th
                 [ 0, 10,  0,  0, 30, 55,  0, 25,  0,  0,  0,  0, 25,  0, 25,  0, 30]];    // 8th
var PLAYER_ODDS = [[90, 45,  0,  0,  0,  0,  0,  0,  0, 30,  0, 35,  0,  0,  0,  0,  0],  // players: 1st
                   [30, 25, 15, 55, 30,  0,  0,  0, 10, 15,  0, 20,  0,  0,  0,  0,  0],  // 2nd
                   [15, 15, 25, 40, 40, 10,  0,  0, 20,  5,  5, 10,  0,  5,  0, 10,  0],  // 3rd
                   [ 5,  5, 20, 25, 45, 30, 10,  0, 20,  0, 15,  0,  0, 10,  0, 15,  0],  // 4th
                   [ 0,  0, 10, 20, 40, 55, 20, 10, 10,  0, 15,  0,  0, 10,  0, 10,  0],  // 5th
                   [ 0,  0,  0, 10, 35, 60, 15, 25,  0,  0,  5,  0, 10, 10, 10,  5, 15],  // 6th
                   [ 0,  0,  0,  0, 10, 70,  0, 40,  0,  0,  0,  0, 20,  5, 20,  0, 35],  // 7th
                   [ 0,  0,  0,  0,  0, 30,  0, 25,  0,  0,  0,  0, 45,  0, 45,  0, 55]]; // 8th
// can be held behind (triple tar drags one slick at a time)
var DRAGGABLE = { OIL: 1, RED: 1, SEEKER: 1, BOMB: 1, OIL3: 1, FAKE: 1 };
var TRIPLES = { TURBO3: 1, RED3: 1, OIL3: 1, SEEK3: 1 };     // three uses
var ORBITERS = { RED3: 1, SEEK3: 1 };                      // circle the kart

// ---- engine classes (Grand Prix / VS). mul = kart speed, ai = CPU skill
var CCS = [{ name: "50CC", mul: 0.8, ai: 0.93, col: [120, 230, 120] },
           { name: "100CC", mul: 0.9, ai: 0.97, col: [255, 210, 60] },
           { name: "150CC", mul: 1.0, ai: 1.0, col: [255, 90, 90] },
           { name: "MIRROR", mul: 1.0, ai: 1.0, col: [200, 130, 255], mirror: true }];   // 150cc, every track flipped
// Mirror opens once you've won every cup at 150cc
function mirrorLocked() {
  if (TEST_CUPS) { return false; }
  var S = statsLoad();
  for (var c = 0; c < CUPS.length; c++) { if (!(S.cups && S.cups[c + "_2"] === 0)) { return true; } }
  return false;
}

// ---- battle arenas. Open floors with drops around them. "ring" is the
// path the CPU falls back on (and where you respawn after a fall).
function ringPts(cx, cy, r, n) {
  var p = [];
  for (var i = 0; i < n; i++) {
    var a = i / n * TAU;
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return p;
}
var ARENA_FIRST = THEMES.length;
THEMES.push(
  { name: "BLOCK PLAZA", scenery: "crate", voidAll: true, voidStyle: "water",
    arena: { shape: "square", cx: 512, cy: 512, half: 230, corner: 70,
      blocks: [[422, 422], [602, 422], [422, 602], [602, 602], [512, 512],
               [512, 330], [512, 694], [330, 512], [694, 512]],
      boxes: [[467, 467], [557, 467], [467, 557], [557, 557],
              [380, 380], [644, 380], [380, 644], [644, 644],
              [512, 420], [512, 604], [420, 512], [604, 512]] },
    pts: ringPts(512, 512, 165, 24),
    groundA: [70, 150, 210], groundB: [60, 140, 205], road: [196, 178, 150],
    edge: [255, 255, 255], kerbA: [240, 80, 60], kerbB: [250, 250, 250],
    skyTop: [60, 140, 230], skyLow: [200, 232, 250], far: [90, 160, 200],
    cap: [240, 248, 255], near: [70, 150, 110] },
  { name: "STAR DONUT", scenery: "crystal", voidAll: true, voidStyle: "sky",
    arena: { shape: "donut", cx: 512, cy: 512, radius: 255, hole: 72,
      blocks: ringPts(512, 512, 118, 6).concat(ringPts(512, 512, 214, 8)),
      boxes: ringPts(512, 512, 165, 12).concat([[512, 300], [512, 724]]) },
    pts: ringPts(512, 512, 165, 24),
    groundA: [150, 200, 250], groundB: [140, 190, 245], road: [120, 104, 170],
    edge: [255, 240, 140], kerbA: [255, 215, 40], kerbB: [120, 70, 200],
    skyTop: [30, 40, 110], skyLow: [150, 170, 240], far: [210, 220, 255],
    cap: [255, 255, 255], near: [180, 200, 250], stars: true }
);
// three more arenas, built from pieces (pads, boxes) with holes
var ARENA_MORE = THEMES.length;
// a few walls making an L: corner (x,y), arms of length ax / ay (signed)
function arenaL(x, y, ax, ay) { return [[x + ax, y, x, y], [x, y, x, y + ay]]; }
function arenaBoxes4(cx, cy, dx, dy, hw, hh) {        // the same box in each quarter
  return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (q) { return { cx: cx + q[0] * dx, cy: cy + q[1] * dy, hw: hw, hh: hh, c: 4 }; });
}
function arenaSquareLoop(cx, cy, h, cut) {            // a square path with cut corners (the CPUs' fallback loop)
  return [[cx - h + cut, cy - h], [cx, cy - h], [cx + h - cut, cy - h], [cx + h, cy - h + cut], [cx + h, cy], [cx + h, cy + h - cut],
          [cx + h - cut, cy + h], [cx, cy + h], [cx - h + cut, cy + h], [cx - h, cy + h - cut], [cx - h, cy], [cx - h, cy - h + cut]];
}
THEMES.push(
  // a blue-railed square frame over a lava lake, crossed by two bridges to a middle pad
  { name: "LAVA FORT", scenery: "canyonrock", voidAll: true, voidStyle: "lava",
    arena: { cx: 512, cy: 512, parts: [
        { cx: 512, cy: 290, hw: 256, hh: 34, c: 10 }, { cx: 512, cy: 734, hw: 256, hh: 34, c: 10 },
        { cx: 290, cy: 512, hw: 34, hh: 256, c: 10 }, { cx: 734, cy: 512, hw: 34, hh: 256, c: 10 },
        { cx: 512, cy: 512, hw: 230, hh: 32, c: 6 }, { cx: 512, cy: 512, hw: 32, hh: 230, c: 6 },
        { cx: 512, cy: 512, r: 74 }],
      blocks: [[290, 290], [734, 290], [290, 734], [734, 734]],
      boxes: [[512, 290], [512, 734], [290, 512], [734, 512], [512, 512], [400, 512], [624, 512], [512, 400], [512, 624],
              [380, 290], [644, 734], [290, 644], [734, 380]] },
    pts: arenaSquareLoop(512, 512, 222, 50),
    groundA: [90, 60, 50], groundB: [80, 52, 44], road: [120, 112, 126], edge: [120, 190, 255],
    kerbA: [60, 130, 240], kerbB: [230, 240, 255], skyTop: [60, 20, 20], skyLow: [230, 110, 60], far: [120, 50, 40],
    cap: [255, 160, 90], near: [80, 30, 26] },
  // a walled sand yard with L-shaped and long pools let into the floor
  { name: "SAND POOLS", scenery: "palm", voidAll: true, voidStyle: "water",
    arena: { cx: 512, cy: 512, parts: [{ cx: 512, cy: 512, hw: 266, hh: 266, c: 0 }],
      outline: [[262, 262], [762, 262], [762, 762], [262, 762]], wallT: 5,
      holes: [{ cx: 372, cy: 342, hw: 62, hh: 20, c: 4 }, { cx: 330, cy: 384, hw: 20, hh: 62, c: 4 },
              { cx: 652, cy: 342, hw: 62, hh: 20, c: 4 }, { cx: 694, cy: 384, hw: 20, hh: 62, c: 4 },
              { cx: 372, cy: 682, hw: 62, hh: 20, c: 4 }, { cx: 330, cy: 640, hw: 20, hh: 62, c: 4 },
              { cx: 652, cy: 682, hw: 62, hh: 20, c: 4 }, { cx: 694, cy: 640, hw: 20, hh: 62, c: 4 },
              { cx: 512, cy: 512, hw: 26, hh: 64, c: 6 }],
      blocks: [[420, 512], [604, 512], [512, 320], [512, 704]],
      boxes: [[512, 300], [512, 724], [300, 512], [724, 512], [440, 440], [584, 440], [440, 584], [584, 584],
              [512, 410], [512, 614], [372, 300], [652, 724]] },
    pts: ringPts(512, 512, 120, 24),
    groundA: [90, 160, 80], groundB: [80, 150, 72], road: [226, 200, 140], edge: [240, 220, 170],
    kerbA: [200, 120, 70], kerbB: [240, 220, 170], skyTop: [70, 150, 230], skyLow: [210, 236, 250], far: [110, 170, 120],
    cap: [240, 248, 255], near: [70, 140, 80] },
  // a plus-shaped brick yard with L walls round the middle
  { name: "BRICK CROSS", scenery: "pine", voidAll: true, voidStyle: "water",
    arena: { cx: 512, cy: 512, parts: [{ cx: 512, cy: 512, hw: 266, hh: 124, c: 0 }, { cx: 512, cy: 512, hw: 124, hh: 266, c: 0 }],
      outline: [[400, 262], [624, 262], [624, 400], [762, 400], [762, 624], [624, 624], [624, 762], [400, 762], [400, 624],
                [262, 624], [262, 400], [400, 400]], wallT: 5,
      walls: [].concat(arenaL(450, 450, -100, -100).map(function (w, i) { return i ? [w[0], w[1] - 0, w[2], w[3]] : w; }),
                       arenaL(574, 450, 100, -100), arenaL(450, 574, -100, 100), arenaL(574, 574, 100, 100)),
      blocks: [[512, 330], [512, 694], [330, 512], [694, 512]],
      boxes: [[512, 512], [512, 300], [512, 724], [300, 512], [724, 512], [470, 380], [554, 644], [380, 554], [644, 470]] },
    pts: arenaSquareLoop(512, 512, 88, 0),
    groundA: [70, 140, 90], groundB: [62, 130, 82], road: [150, 140, 130], edge: [210, 200, 190],
    kerbA: [190, 80, 60], kerbB: [230, 220, 210], skyTop: [70, 150, 230], skyLow: [210, 236, 250], far: [100, 150, 120],
    cap: [240, 248, 255], near: [60, 120, 80] }
);
var ARENAS = [ARENA_FIRST, ARENA_FIRST + 1, ARENA_MORE, ARENA_MORE + 1, ARENA_MORE + 2];
// battle items: no comet (there's no "1st place" to chase)
var BATTLE_ODDS = [3, 4, 3, 2, 2, 1, 0, 1, 3, 2, 2, 3, 0, 1, 0, 0, 0];
// battle balloons: one up at the start, 5 spares to blow up (hold AIR UP), at most 3 on the kart.
// Fewer balloons up = better items (a risk: the 3-balloon kart is safe but gets weak stuff)
var BAL_MAX = 3, BAL_SPARES = 5, BAL_AIR_T = 1.2;     // seconds of holding AIR UP per balloon
//                   OIL RED RD3 SEK TRB TB3 COM SRG BMB OL3 SK3 FAKE A10
var BATTLE_ODDS_BY = [[1, 2, 4, 3, 2, 2, 0, 3, 4, 1, 3, 1, 0, 2, 0, 0, 0],    // 1 balloon up: the good stuff
                      [3, 4, 3, 2, 2, 1, 0, 1, 3, 2, 2, 3, 0, 1, 0, 0, 0],    // 2
                      [5, 5, 1, 1, 2, 0, 0, 0, 1, 2, 0, 4, 0, 0, 0, 0, 0]];   // 3: mostly tar, orbs and fake boxes

// ---- boost types: top-speed multiplier and how wide the view gets
// weather: snow falls on the snowy tracks, and the bayou's wet too (set when a track's built)
function themeWeather(th) {
  if (th.weatherSet) { return; }
  th.weatherSet = true;
  if (/FROST PEAK|GLACIER PASS|AURORA TUNDRA|PENGUIN PASS|SNOWBALL PASS|FROZEN BAY|FROST FIELDS/.test(th.name)) { th.snowFall = true; }
  if (th.name === "BAYOU") { th.rain = true; }
}
var MT_PURPLE = 2.1;                 // drift charge for purple sparks (blue 0.7, orange 1.4)
function sparkTier(ch) { return ch >= MT_PURPLE ? 3 : ch >= 1.4 ? 2 : ch >= 0.7 ? 1 : 0; }
var BOOSTS = {
  blue:   { spd: 1.28, fov: 0.91 },  // blue-spark mini-turbo
  orange: { spd: 1.36, fov: 0.87 },  // orange-spark mini-turbo
  purple: { spd: 1.42, fov: 0.84 },  // purple-spark mini-turbo (the third wiggle)
  pad:    { spd: 1.35, fov: 0.87 },  // boost pads
  start:  { spd: 1.4, fov: 0.85 },  // rocket start
  star:   { spd: 1.25, fov: 0.82 },  // star power
  draft:  { spd: 1.3, fov: 0.89 },  // slipstream behind another kart
  item:   { spd: 1.52, fov: 0.76 }    // turbo item - fastest, widest
};

// ---- WILD CUP: four longer tracks on a bigger map (map: 1320)
var WILD_FIRST = THEMES.length;
THEMES.push(
  { name: "AUTUMN ACRES", scenery: "maple", map: 1320,
    pts: [[660, 1210],[1000, 1210],[1170, 1140],[1210, 980],[1120, 880],[960, 880],[860, 800],[900, 680],[1060, 660],[1190, 580],[1200, 420],[1120, 300],[1150, 190],[1060, 110],[900, 130],[820, 250],[700, 330],[560, 280],[520, 150],[380, 110],[230, 140],[130, 250],[170, 390],[320, 430],[420, 530],[360, 650],[200, 640],[110, 760],[150, 920],[300, 960],[420, 880],[540, 940],[530, 1080],[560, 1190]],
    ramps: [0.252], pads: [[0.05, 0], [0.45, -10], [0.76, 10], [0.94, 0]],
    boxes: [0.15, 0.38, 0.6, 0.85],
    groundA: [196, 146, 64], groundB: [184, 132, 54], road: [112, 104, 100],
    edge: [255, 245, 225], kerbA: [220, 90, 30], kerbB: [250, 240, 220],
    skyTop: [110, 150, 210], skyLow: [250, 212, 170], far: [170, 110, 80],
    cap: [235, 160, 90], near: [150, 82, 40] },
  { name: "CHERRY HILLS", scenery: "blossom", map: 1320, voidStyle: "water",
    voidRanges: [[0.29, 0.36], [0.68, 0.75]],
    pts: [[660, 1210],[980, 1210],[1160, 1150],[1210, 1000],[1100, 900],[920, 930],[780, 1000],[640, 960],[600, 820],[720, 720],[900, 700],[1080, 660],[1200, 540],[1180, 380],[1060, 300],[900, 330],[780, 420],[640, 400],[560, 300],[520, 170],[380, 110],[200, 150],[110, 300],[180, 450],[340, 480],[420, 600],[320, 720],[160, 760],[110, 920],[200, 1080],[400, 1180]],
    ramps: [0.312, 0.729], gaps: [[0.315, 0.323], [0.732, 0.74]],
    pads: [[0.05, 0], [0.5, 10], [0.9, -10]],
    boxes: [0.16, 0.44, 0.6, 0.86],
    groundA: [150, 210, 112], groundB: [140, 200, 104], road: [122, 118, 132],
    edge: [255, 255, 255], kerbA: [255, 140, 190], kerbB: [255, 250, 252],
    skyTop: [120, 170, 240], skyLow: [255, 226, 240], far: [200, 170, 210],
    cap: [255, 240, 250], near: [120, 172, 110] },
  { name: "JUNGLE RUINS", scenery: "jungle", map: 1320, voidStyle: "swamp",
    sceneryMix: ["jungle", "jungle", "jungle", "pillar", "ruinarch", "stonehead", "ruinblock", "pillar"],
    voidRanges: [[0.64, 0.76]],
    pts: [[660, 1200],[900, 1220],[1100, 1180],[1210, 1060],[1180, 900],[1040, 840],[880, 900],[760, 1000],[620, 1040],[480, 980],[460, 840],[580, 760],[740, 740],[860, 640],[820, 500],[680, 470],[560, 520],[420, 480],[400, 340],[520, 240],[700, 220],[860, 280],[980, 380],[1100, 420],[1200, 320],[1180, 160],[1020, 90],[800, 100],[560, 90],[340, 110],[160, 180],[110, 360],[200, 520],[180, 700],[110, 880],[170, 1060],[360, 1170]],
    ramps: [0.53, 0.66], gaps: [[0.663, 0.671]],
    pads: [[0.05, 0], [0.3, -10], [0.86, 10]],
    boxes: [0.14, 0.4, 0.58, 0.8],
    groundA: [62, 122, 52], groundB: [54, 112, 46], road: [126, 110, 86],
    edge: [230, 210, 140], kerbA: [200, 180, 90], kerbB: [92, 72, 52],
    skyTop: [90, 150, 120], skyLow: [205, 232, 175], far: [44, 104, 62],
    cap: [92, 152, 92], near: [30, 82, 42] },
  { name: "MOON BASE", scenery: "moonrock", map: 1320, voidStyle: "chasm", chasmRock: { face: [128, 128, 140], faceD: [78, 78, 92], strata: [168, 168, 180],
      floor: [[72, 72, 84], [58, 58, 68], [42, 42, 52]], boulder: [104, 104, 116] },
    stars: true, grav: 200, voidRanges: [[0.538, 0.572]],
    pts: [[660, 1210],[940, 1215],[1150, 1160],[1215, 1020],[1150, 880],[990, 850],[880, 760],[920, 620],[1080, 580],[1200, 470],[1180, 300],[1060, 200],[900, 240],[800, 360],[660, 420],[520, 360],[470, 230],[400, 120],[240, 110],[120, 220],[140, 380],[280, 460],[340, 600],[240, 720],[120, 800],[110, 980],[200, 1120],[380, 1190],[520, 1212]],
    ramps: [0.03, 0.548], gaps: [[0.551, 0.559]],
    pads: [[0.2, 0], [0.45, -10], [0.8, 10]],
    boxes: [0.12, 0.36, 0.7, 0.88],
    groundA: [124, 124, 132], groundB: [112, 112, 120], road: [72, 72, 86],
    edge: [200, 230, 255], kerbA: [80, 200, 255], kerbB: [232, 232, 242],
    skyTop: [2, 2, 10], skyLow: [22, 22, 44], far: [92, 92, 104],
    cap: [205, 205, 215], near: [60, 60, 72] }
);
CUPS.push({ name: "WILD CUP", tracks: [WILD_FIRST, WILD_FIRST + 1, WILD_FIRST + 2, WILD_FIRST + 3],
            col: [120, 220, 120] });

// ---- THUNDER CUP: rain + puddles, a figure 8, a dirt derby, a ghost boardwalk
var THUNDER_FIRST = THEMES.length;
THEMES.push(
  { name: "RAINY RIDGE", scenery: "rainpine", map: 1320, rain: true, voidStyle: "water",
    voidRanges: [[0.575, 0.61]],
    pts: [[660, 1021], [607, 1029], [559, 1006], [510, 988], [432, 1015], [307, 1067], [176, 1079], [112, 1012], [149, 893], [240, 783], [311, 710], [337, 660], [348, 615], [368, 574], [383, 533], [366, 471], [332, 376], [330, 279], [385, 231], [468, 239], [539, 247], [594, 204], [660, 126], [742, 89], [812, 142], [844, 257], [850, 364], [860, 429], [882, 468], [901, 505], [922, 540], [983, 565], [1102, 596], [1233, 660], [1288, 750], [1231, 828], [1113, 867], [1016, 889], [970, 929], [942, 985], [891, 1020], [821, 1012], [757, 990], [708, 995]],
    ramps: [0.585], gaps: [[0.5895, 0.6015]],
    pads: [[0.3, 0], [0.72, -10]],
    puddles: [[0.08, -10, 8, 6], [0.2, 4, 9, 6], [0.25, -14, 7, 5], [0.34, 12, 8, 6],
              [0.47, -12, 9, 6], [0.55, 2, 8, 6], [0.67, 14, 8, 5], [0.78, -6, 9, 6], [0.9, 10, 8, 6]],
    boxes: [0.14, 0.4, 0.62, 0.86],
    groundA: [70, 112, 72], groundB: [62, 102, 66], road: [74, 78, 88],
    edge: [220, 225, 232], kerbA: [200, 64, 54], kerbB: [222, 222, 228],
    skyTop: [58, 64, 80], skyLow: [140, 148, 162], far: [82, 92, 104],
    cap: [150, 156, 168], near: [46, 70, 58] },
  { name: "FIGURE EIGHT", scenery: "pine", map: 1320, cross: true, rails: true, berms: true, racingKerbs: true,
    sceneryMix: ["pine", "pine", "pine", "lights", "billboard", "flagpole", "stand", "stand"],
    pts: [[519, 903], [537, 881], [555, 860], [573, 838], [590, 816], [608, 795], [626, 773], [644, 751], [661, 729], [679, 708], [697, 686], [715, 664], [732, 643], [750, 621], [768, 599], [786, 578], [803, 556], [821, 534], [839, 513], [857, 491], [874, 469], [892, 448], [910, 426], [927, 404], [945, 383], [963, 361], [975, 348], [989, 338], [1005, 329], [1039, 315], [1073, 300], [1106, 286], [1131, 280], [1157, 284], [1179, 296], [1195, 316], [1203, 340], [1208, 372], [1213, 404], [1218, 436], [1219, 458], [1218, 480], [1213, 502], [1205, 522], [1194, 541], [1180, 559], [1165, 574], [1135, 598], [1106, 622], [1091, 640], [1084, 663], [1086, 686], [1097, 706], [1119, 733], [1140, 761], [1162, 788], [1184, 815], [1197, 837], [1203, 862], [1202, 887], [1194, 912], [1176, 947], [1159, 983], [1146, 1003], [1128, 1019], [1108, 1031], [1085, 1038], [1061, 1039], [1037, 1035], [1016, 1026], [989, 1011], [963, 996], [937, 981], [911, 966], [904, 962], [897, 956], [891, 950], [872, 929], [853, 908], [834, 886], [815, 865], [795, 844], [776, 823], [757, 801], [738, 780], [719, 759], [700, 737], [680, 716], [661, 695], [642, 673], [623, 652], [604, 631], [584, 609], [565, 588], [546, 567], [527, 545], [508, 524], [488, 503], [469, 481], [450, 460], [431, 439], [412, 417], [393, 396], [373, 375], [364, 366], [353, 358], [342, 351], [315, 339], [288, 326], [262, 313], [235, 300], [210, 294], [184, 297], [161, 309], [144, 329], [136, 353], [131, 386], [126, 418], [121, 451], [119, 476], [123, 502], [132, 526], [145, 548], [162, 567], [185, 587], [207, 608], [230, 628], [253, 648], [268, 667], [276, 689], [277, 713], [270, 736], [257, 756], [235, 779], [212, 803], [190, 827], [167, 850], [153, 869], [144, 892], [140, 915], [142, 939], [150, 962], [166, 996], [182, 1030], [195, 1050], [212, 1066], [233, 1078], [256, 1085], [279, 1086], [303, 1082], [324, 1072], [351, 1055], [377, 1039], [403, 1023], [429, 1007], [436, 1002], [443, 996], [448, 990], [466, 968], [484, 946], [502, 925]],
    // one road-bump ramp hops you over the crossing - on one side only
    ramps: [0.5332],
    pads: [[0.11, 0], [0.62, 0]],
    boxes: [0.2, 0.4, 0.7, 0.88],
    groundA: [112, 170, 92], groundB: [102, 160, 84], road: [96, 96, 106],
    edge: [255, 255, 255], kerbA: [250, 200, 40], kerbB: [40, 40, 44],
    skyTop: [60, 80, 170], skyLow: [255, 172, 112], far: [120, 82, 122],
    cap: [255, 200, 170], near: [60, 100, 62] },
  { name: "DIRT DERBY", scenery: "tyres", map: 1320, voidStyle: "mud", bigRamps: 1.4,
    roadNoise: 31, berms: true, wallProp: "tyres", wallStep: 2, gapWide: 28,
    grassTop: 0.7, sceneryFar: 55,      // short grass you can cut across; tyres kept back from it
    pts: [[550, 1180], [800, 1180], [1000, 1180], [1110, 1150], [1150, 1080], [1110, 1010], [1000, 980], [800, 980], [600, 980], [490, 950], [450, 880], [490, 810], [600, 780], [800, 780], [980, 780], [1120, 740], [1180, 640], [1190, 500], [1190, 350], [1160, 220], [1060, 150], [930, 140], [830, 180], [790, 290], [790, 430], [760, 530], [685, 575], [610, 530], [580, 430], [580, 290], [540, 180], [440, 140], [300, 145], [200, 190], [140, 420], [140, 620], [140, 820], [160, 1020], [220, 1140], [330, 1180]],
    ramps: [0.15, 0.405, 0.8], gaps: [[0.1528, 0.1648], [0.4078, 0.4198], [0.8028, 0.8148]],
    bumps: [0.025, 0.036, 0.047, 0.058, 0.3, 0.311, 0.322, 0.333, 0.85, 0.861, 0.872, 0.883],
    pads: [[0.135, 0], [0.71, 0]],
    boxes: [0.2, 0.36, 0.69, 0.91],
    groundA: [128, 116, 64], groundB: [118, 106, 58], road: [182, 128, 80],
    edge: [235, 215, 175], kerbA: [226, 64, 44], kerbB: [240, 238, 228],
    skyTop: [110, 160, 220], skyLow: [242, 214, 166], far: [176, 124, 84],
    cap: [222, 190, 150], near: [124, 92, 60] },
  { name: "GHOST WALK", scenery: "ghost", map: 1320, voidAll: true, voidStyle: "night",
    stars: true, planks: true,
    pts: [[660, 1147], [597, 1095], [533, 1093], [442, 1138], [348, 1145], [313, 1060], [347, 931], [393, 831], [409, 775], [407, 734], [404, 697], [373, 660], [290, 607], [206, 527], [197, 449], [265, 406], [332, 376], [351, 303], [362, 197], [422, 139], [521, 185], [606, 287], [660, 362], [699, 392], [733, 410], [769, 422], [828, 399], [928, 350], [1034, 336], [1082, 389], [1071, 472], [1080, 537], [1153, 589], [1228, 660], [1211, 739], [1097, 788], [972, 803], [899, 814], [862, 835], [829, 855], [807, 888], [801, 969], [785, 1086], [732, 1162]],
    ramps: [0.47], gaps: [[0.474, 0.4865]],
    pads: [[0.2, 0], [0.7, 10]],
    boxes: [0.12, 0.38, 0.62, 0.86],
    groundA: [30, 36, 70], groundB: [26, 32, 64], road: [150, 108, 68],
    edge: [76, 54, 38], kerbA: [62, 44, 32], kerbB: [100, 72, 48],
    skyTop: [8, 6, 26], skyLow: [62, 40, 96], far: [40, 30, 64],
    cap: [92, 80, 124], near: [26, 20, 40] }
);
CUPS.push({ name: "THUNDER CUP", tracks: [THUNDER_FIRST, THUNDER_FIRST + 1, THUNDER_FIRST + 2, THUNDER_FIRST + 3],
            col: [160, 130, 255] });

// ---- SUNSET CUP and CANDY CUP: eight more tracks on the big map
var SUNSET_FIRST = THEMES.length;
THEMES.push(
  { name: "SAVANNA RUN", scenery: "acacia", map: 1320, 
    pts: [[1211, 828],[1207, 934],[1210, 1049],[1186, 1133],[1135, 1196],[1067, 1197],[1012, 1143],[977, 1061],[917, 1006],[827, 987],[717, 993],[625, 1011],[563, 1058],[535, 1141],[475, 1197],[386, 1211],[270, 1207],[185, 1196],[122, 1125],[115, 1045],[114, 931],[119, 825],[105, 719],[115, 608],[110, 488],[114, 392],[110, 270],[118, 181],[179, 129],[255, 128],[314, 179],[330, 274],[340, 384],[347, 476],[402, 528],[476, 529],[538, 477],[566, 404],[623, 348],[699, 344],[752, 406],[785, 479],[848, 532],[921, 535],[973, 480],[1006, 406],[1066, 342],[1137, 344],[1193, 406],[1211, 498],[1206, 601],[1211, 704]],
    pads: [[0.183, 0], [0.621, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [204, 174, 84], groundB: [190, 160, 74], road: [122, 106, 92], edge: [250, 240, 220], kerbA: [214, 92, 40], kerbB: [250, 240, 220], skyTop: [80, 120, 200], skyLow: [255, 190, 120], far: [196, 120, 82], cap: [250, 210, 160], near: [130, 110, 56] },
  { name: "CANYON RUSH", scenery: "canyonrock", map: 1320, voidStyle: "chasm", chasmRock: { face: [176, 94, 56], faceD: [112, 54, 34], strata: [214, 140, 86],
      floor: [[150, 96, 62], [128, 80, 52], [104, 64, 42]], boulder: [86, 52, 36], river: [[70, 130, 170], [160, 206, 232]] }, 
    voidRanges: [[0.549, 0.619]],
    pts: [[988, 490],[988, 608],[1012, 698],[1069, 747],[1133, 790],[1189, 843],[1214, 940],[1208, 1044],[1190, 1136],[1139, 1193],[1057, 1195],[998, 1137],[968, 1064],[922, 1007],[847, 1007],[793, 1064],[761, 1133],[696, 1193],[603, 1209],[497, 1213],[405, 1192],[345, 1136],[346, 1063],[411, 1008],[481, 970],[530, 914],[552, 821],[554, 714],[529, 621],[477, 560],[383, 555],[271, 548],[187, 531],[129, 480],[110, 390],[114, 272],[129, 177],[184, 130],[257, 124],[325, 179],[344, 257],[409, 318],[480, 312],[526, 259],[559, 187],[614, 132],[714, 114],[831, 115],[905, 134],[977, 179],[995, 274],[987, 389]],
    ramps: [0.579], gaps: [[0.582, 0.59]],
    pads: [[0.346, 0], [0.879, 0]],
    boxes: [0.15, 0.4, 0.66, 0.86],
    groundA: [204, 116, 74], groundB: [190, 104, 66], road: [112, 94, 88], edge: [250, 230, 200], kerbA: [240, 200, 60], kerbB: [70, 46, 40], skyTop: [90, 140, 210], skyLow: [250, 200, 150], far: [190, 104, 72], cap: [230, 160, 120], near: [140, 72, 50] },
  { name: "PIRATE COVE", scenery: "wreck", map: 1320, voidAll: true, voidStyle: "water", planks: true, 
    pts: [[111, 828],[113, 716],[131, 620],[185, 574],[255, 564],[308, 623],[331, 711],[337, 830],[347, 917],[401, 977],[476, 971],[537, 918],[545, 816],[545, 716],[557, 602],[548, 494],[548, 386],[554, 277],[570, 186],[624, 137],[697, 127],[747, 180],[771, 281],[769, 394],[768, 493],[767, 604],[796, 706],[843, 759],[934, 775],[1045, 773],[1135, 786],[1192, 841],[1196, 908],[1139, 971],[1051, 988],[934, 989],[844, 1013],[786, 1065],[756, 1135],[699, 1193],[609, 1204],[500, 1211],[391, 1209],[276, 1202],[183, 1192],[123, 1134],[114, 1046],[111, 934]],
    ramps: [0.478], gaps: [[0.481, 0.489]],
    pads: [[0.328, 0], [0.872, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [70, 168, 228], groundB: [60, 156, 220], road: [150, 108, 68], edge: [90, 64, 40], kerbA: [70, 50, 34], kerbB: [112, 80, 52], skyTop: [60, 150, 230], skyLow: [200, 236, 250], far: [100, 170, 200], cap: [240, 248, 255], near: [50, 130, 80] },
  { name: "CASTLE ROAD", scenery: "pine", map: 1320, sceneryMix: ["pine", "pine", "banner", "banner"], voidStyle: "water", roadNoise: 24, 
    voidRanges: [[0.889, 0.959]],
    pts: [[105, 711],[110, 602],[118, 486],[111, 385],[111, 277],[126, 182],[176, 122],[262, 132],[313, 183],[350, 263],[410, 315],[496, 328],[603, 334],[721, 335],[827, 332],[923, 343],[972, 405],[967, 480],[919, 529],[842, 570],[788, 619],[778, 697],[835, 758],[914, 782],[968, 837],[972, 914],[917, 975],[847, 1011],[786, 1066],[760, 1143],[699, 1188],[617, 1191],[566, 1143],[555, 1047],[547, 934],[528, 844],[481, 785],[405, 786],[343, 847],[329, 936],[332, 1050],[315, 1141],[260, 1199],[180, 1187],[129, 1131],[109, 1045],[109, 936],[106, 826]],
    ramps: [0.919], gaps: [[0.922, 0.93]],
    pads: [[0.269, 0], [0.683, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [98, 152, 72], groundB: [88, 142, 64], road: [132, 128, 122], edge: [235, 230, 215], kerbA: [200, 40, 44], kerbB: [240, 220, 140], skyTop: [100, 150, 230], skyLow: [220, 230, 250], far: [120, 140, 170], cap: [245, 248, 255], near: [60, 100, 60] },
  { name: "CANDY LANE", scenery: "lollipop", map: 1320, sceneryMix: ["lollipop", "lollipop", "candycane", "gumdrop"], 
    pts: [[104, 386],[111, 270],[123, 189],[175, 128],[274, 114],[388, 112],[469, 129],[539, 177],[569, 254],[620, 312],[712, 332],[828, 328],[913, 346],[968, 410],[1008, 481],[1072, 530],[1141, 563],[1191, 621],[1191, 695],[1141, 753],[1043, 776],[935, 770],[846, 789],[793, 843],[795, 917],[847, 967],[931, 988],[1045, 994],[1133, 1006],[1198, 1067],[1194, 1139],[1138, 1187],[1043, 1206],[930, 1203],[825, 1215],[717, 1209],[629, 1191],[568, 1139],[552, 1039],[552, 935],[527, 837],[476, 786],[384, 769],[269, 769],[189, 754],[124, 692],[111, 599],[111, 486]],
    pads: [[0.534, 0], [0.876, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [250, 184, 212], groundB: [240, 170, 202], road: [112, 72, 52], edge: [255, 250, 250], kerbA: [240, 60, 96], kerbB: [255, 255, 255], skyTop: [140, 190, 250], skyLow: [255, 222, 240], far: [230, 156, 204], cap: [255, 255, 255], near: [250, 146, 196] },
  { name: "MUSHROOM GROVE", scenery: "mushroom", map: 1320, sceneryMix: ["mushroom", "mushroom", "mushroomb", "pine"], voidStyle: "swamp", 
    voidRanges: [[0.4, 0.47]],
    pts: [[1211, 713],[1203, 833],[1209, 941],[1210, 1045],[1185, 1138],[1134, 1200],[1063, 1199],[1010, 1139],[1000, 1042],[985, 937],[973, 849],[919, 789],[843, 789],[789, 841],[774, 940],[770, 1041],[749, 1132],[693, 1190],[604, 1198],[496, 1217],[381, 1211],[265, 1207],[186, 1185],[126, 1132],[103, 1042],[107, 941],[127, 847],[184, 785],[255, 753],[310, 689],[331, 605],[332, 498],[348, 401],[404, 349],[477, 312],[526, 251],[569, 181],[625, 132],[700, 132],[752, 194],[789, 251],[837, 314],[928, 328],[1040, 328],[1142, 349],[1194, 400],[1213, 494],[1216, 607]],
    ramps: [0.43], gaps: [[0.433, 0.441]],
    pads: [[0.179, 0], [0.874, 0]],
    boxes: [0.15, 0.52, 0.62, 0.86],
    groundA: [84, 146, 72], groundB: [74, 134, 64], road: [142, 112, 82], edge: [240, 230, 210], kerbA: [230, 60, 50], kerbB: [250, 240, 230], skyTop: [70, 60, 140], skyLow: [250, 170, 200], far: [110, 82, 150], cap: [230, 200, 240], near: [50, 92, 60] },
  { name: "TOXIC WORKS", scenery: "drum", map: 1320, sceneryMix: ["drum", "drum", "tank"], voidStyle: "toxic", 
    voidRanges: [[0.113, 0.183], [0.715, 0.785]],
    pts: [[385, 773],[272, 765],[183, 754],[124, 697],[125, 617],[180, 566],[268, 553],[388, 544],[480, 531],[534, 474],[565, 409],[632, 348],[700, 314],[749, 255],[784, 176],[849, 127],[914, 134],[973, 180],[1004, 253],[1063, 318],[1138, 347],[1186, 399],[1186, 472],[1133, 537],[1059, 568],[1006, 630],[1004, 693],[1063, 758],[1135, 787],[1196, 843],[1192, 918],[1143, 977],[1064, 1002],[1000, 1061],[969, 1144],[916, 1197],[825, 1209],[717, 1216],[620, 1192],[570, 1136],[570, 1064],[620, 1001],[694, 968],[754, 921],[750, 838],[703, 786],[607, 767],[498, 771]],
    ramps: [0.143, 0.745], gaps: [[0.146, 0.154], [0.748, 0.756]],
    pads: [[0.293, 0]],
    boxes: [0.23, 0.4, 0.62, 0.86],
    groundA: [92, 98, 104], groundB: [82, 88, 94], road: [62, 64, 72], edge: [240, 200, 40], kerbA: [240, 200, 40], kerbB: [40, 40, 44], skyTop: [40, 52, 40], skyLow: [160, 180, 116], far: [74, 84, 74], cap: [150, 170, 120], near: [40, 46, 44] },
  { name: "GLACIER PASS", scenery: "iceberg", map: 1320, sceneryMix: ["iceberg", "iceberg", "rainpine"], voidStyle: "water", 
    voidRanges: [[0.65, 0.72]],
    pts: [[113, 825],[118, 716],[105, 610],[107, 499],[131, 405],[178, 344],[261, 308],[314, 260],[343, 185],[406, 127],[497, 112],[602, 103],[715, 103],[834, 116],[931, 111],[1044, 104],[1141, 128],[1192, 190],[1210, 272],[1210, 380],[1195, 480],[1138, 537],[1060, 531],[1000, 481],[973, 402],[914, 342],[848, 345],[787, 407],[768, 492],[763, 602],[767, 714],[772, 828],[759, 914],[695, 974],[625, 1013],[567, 1062],[531, 1141],[484, 1198],[389, 1209],[281, 1207],[186, 1197],[130, 1128],[106, 1044],[109, 929]],
    ramps: [0.68], gaps: [[0.683, 0.691]],
    pads: [[0.245, 0], [0.868, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [234, 242, 252], groundB: [216, 228, 244], road: [110, 120, 142], edge: [255, 255, 255], kerbA: [60, 140, 230], kerbB: [240, 248, 255], skyTop: [80, 130, 210], skyLow: [220, 236, 255], far: [150, 172, 212], cap: [255, 255, 255], near: [120, 152, 192] }
);
CUPS.push({ name: "SUNSET CUP", tracks: [SUNSET_FIRST, SUNSET_FIRST + 1, SUNSET_FIRST + 2, SUNSET_FIRST + 3],
            col: [255, 150, 80] });
CUPS.push({ name: "CANDY CUP", tracks: [SUNSET_FIRST + 4, SUNSET_FIRST + 5, SUNSET_FIRST + 6, SUNSET_FIRST + 7],
            col: [255, 140, 210] });

// ---- BAMBOO CUP and COMET CUP
var BAMBOO_FIRST = THEMES.length;
THEMES.push(
  { name: "BAMBOO GROVE", scenery: "bamboo", map: 1320, sceneryMix: ["bamboo", "bamboo", "bamboo", "lantern"], 
    pts: [[1210, 822],[1211, 931],[1212, 1049],[1190, 1142],[1134, 1201],[1066, 1193],[1003, 1138],[975, 1065],[910, 1002],[845, 1009],[781, 1064],[758, 1142],[692, 1195],[604, 1207],[499, 1209],[405, 1189],[348, 1140],[352, 1061],[403, 1010],[481, 977],[533, 916],[531, 841],[479, 791],[392, 776],[280, 771],[193, 748],[130, 695],[129, 620],[191, 565],[278, 548],[381, 551],[472, 535],[536, 482],[543, 390],[549, 280],[562, 184],[618, 129],[699, 127],[754, 185],[787, 256],[848, 309],[922, 310],[975, 258],[1006, 187],[1057, 124],[1136, 131],[1190, 186],[1206, 272],[1216, 382],[1210, 491],[1212, 609],[1211, 708]],
    pads: [[0.258, 0], [0.644, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [110, 168, 80], groundB: [100, 156, 72], road: [128, 116, 100], edge: [240, 236, 220], kerbA: [60, 140, 60], kerbB: [240, 236, 220], skyTop: [110, 170, 210], skyLow: [230, 240, 220], far: [110, 150, 110], cap: [230, 240, 230], near: [60, 110, 60] },
  { name: "TEMPLE GARDEN", scenery: "lantern", map: 1320, sceneryMix: ["lantern", "blossom", "blossom", "pine"], voidStyle: "water", 
    voidRanges: [[0.34, 0.41]],
    pts: [[112, 716],[114, 609],[109, 493],[127, 402],[175, 351],[274, 338],[384, 330],[483, 346],[536, 400],[568, 478],[624, 529],[702, 525],[748, 479],[773, 387],[772, 275],[788, 183],[842, 130],[923, 104],[1057, 111],[1138, 126],[1199, 174],[1194, 258],[1136, 314],[1059, 346],[1009, 399],[997, 500],[989, 595],[1007, 700],[1066, 754],[1134, 789],[1194, 846],[1195, 920],[1138, 969],[1042, 992],[934, 990],[846, 1008],[786, 1056],[760, 1138],[695, 1186],[599, 1203],[498, 1209],[388, 1212],[276, 1208],[188, 1196],[129, 1132],[105, 1046],[115, 930],[112, 825]],
    ramps: [0.37], gaps: [[0.373, 0.381]],
    pads: [[0.121, 0], [0.824, 0]],
    boxes: [0.15, 0.44, 0.62, 0.86],
    groundA: [120, 170, 96], groundB: [110, 160, 88], road: [150, 140, 130], edge: [250, 245, 235], kerbA: [210, 50, 40], kerbB: [250, 245, 235], skyTop: [120, 150, 220], skyLow: [255, 210, 200], far: [150, 130, 170], cap: [255, 240, 245], near: [80, 110, 80] },
  { name: "BAYOU", scenery: "cypress", map: 1320, voidStyle: "swamp", 
    voidRanges: [[0.389, 0.459]],
    pts: [[109, 391],[106, 275],[128, 180],[186, 129],[269, 112],[388, 117],[470, 126],[541, 178],[564, 255],[619, 312],[720, 330],[824, 333],[915, 347],[971, 404],[974, 482],[915, 541],[841, 567],[791, 629],[784, 693],[843, 746],[931, 765],[1041, 782],[1132, 788],[1192, 836],[1196, 921],[1134, 968],[1045, 988],[942, 991],[844, 1007],[787, 1067],[755, 1141],[698, 1188],[605, 1205],[495, 1210],[401, 1190],[349, 1136],[352, 1061],[414, 1008],[479, 974],[534, 913],[535, 839],[475, 783],[382, 774],[274, 766],[185, 750],[127, 692],[111, 603],[108, 493]],
    ramps: [0.419], gaps: [[0.422, 0.43]],
    pads: [[0.229, 0], [0.874, 0]],
    boxes: [0.15, 0.48, 0.62, 0.86],
    groundA: [92, 112, 66], groundB: [84, 102, 60], road: [118, 100, 76], edge: [220, 210, 180], kerbA: [150, 110, 60], kerbB: [220, 210, 180], skyTop: [110, 130, 120], skyLow: [230, 210, 160], far: [90, 110, 90], cap: [200, 210, 190], near: [50, 70, 50] },
  { name: "FAIRGROUND", scenery: "tent", map: 1320, sceneryMix: ["tent", "tent", "balloonstand"], lampRow: { key: "lights", every: 150 }, racingKerbs: true, 
    pts: [[716, 108],[825, 111],[935, 109],[1041, 109],[1133, 128],[1194, 181],[1193, 249],[1137, 313],[1055, 350],[1009, 409],[1011, 477],[1053, 530],[1141, 573],[1194, 621],[1211, 713],[1203, 828],[1188, 915],[1132, 976],[1044, 987],[935, 995],[841, 1011],[782, 1067],[750, 1135],[702, 1196],[606, 1208],[503, 1208],[404, 1189],[343, 1135],[310, 1067],[259, 1005],[181, 980],[127, 924],[126, 842],[180, 789],[276, 773],[387, 769],[478, 757],[539, 697],[528, 617],[478, 565],[409, 529],[345, 472],[332, 385],[328, 272],[351, 189],[407, 130],[497, 109],[607, 106]],
    pads: [[0.385, 0], [0.711, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [112, 176, 90], groundB: [102, 164, 82], road: [96, 92, 104], edge: [255, 255, 255], kerbA: [240, 60, 90], kerbB: [255, 230, 80], skyTop: [70, 90, 190], skyLow: [255, 170, 150], far: [150, 110, 160], cap: [255, 220, 220], near: [80, 120, 80] },
  { name: "AURORA TUNDRA", scenery: "snowman", map: 1320, sceneryMix: ["snowman", "rainpine", "rainpine"], voidStyle: "water", stars: true, 
    voidRanges: [[0.533, 0.603]],
    pts: [[1210, 604],[1194, 699],[1132, 752],[1055, 789],[1010, 845],[977, 916],[922, 976],[814, 990],[718, 987],[628, 1004],[562, 1060],[539, 1137],[480, 1190],[410, 1187],[344, 1139],[316, 1056],[263, 1006],[176, 975],[129, 907],[134, 844],[180, 783],[258, 753],[311, 693],[315, 623],[251, 561],[186, 532],[131, 474],[115, 388],[110, 272],[129, 185],[177, 127],[257, 130],[310, 187],[347, 255],[396, 309],[480, 313],[538, 255],[569, 182],[630, 128],[711, 110],[826, 113],[918, 126],[975, 187],[1010, 259],[1065, 308],[1138, 346],[1191, 405],[1206, 494]],
    ramps: [0.563], gaps: [[0.566, 0.574]],
    pads: [[0.157, 0], [0.817, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [210, 222, 240], groundB: [192, 206, 230], road: [80, 90, 116], edge: [230, 240, 255], kerbA: [80, 220, 170], kerbB: [230, 240, 255], skyTop: [10, 20, 50], skyLow: [40, 120, 110], far: [60, 80, 120], cap: [220, 235, 255], near: [40, 60, 90] },
  { name: "ROOFTOP RUN", scenery: "acunit", map: 1320, voidStyle: "chasm", stars: true,
    sceneryMix: ["acunit", "acunit", "watertower", "neonsign", "antenna", "vent"], voidRanges: [[0.435, 0.505]],
    pts: [[1209, 715],[1206, 827],[1195, 921],[1140, 978],[1065, 971],[1005, 920],[968, 850],[921, 794],[845, 792],[790, 840],[766, 936],[771, 1039],[753, 1136],[692, 1191],[606, 1220],[493, 1211],[385, 1210],[272, 1220],[190, 1192],[128, 1140],[118, 1043],[112, 931],[109, 829],[114, 716],[110, 611],[116, 495],[120, 402],[186, 346],[274, 331],[387, 335],[478, 343],[534, 404],[571, 474],[625, 534],[711, 553],[829, 545],[912, 531],[972, 479],[1009, 403],[1064, 343],[1146, 343],[1192, 400],[1215, 491],[1214, 603]],
    ramps: [0.465], gaps: [[0.468, 0.476]],
    pads: [[0.315, 0], [0.658, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [78, 76, 88], groundB: [70, 68, 80], road: [92, 96, 108], edge: [255, 220, 80], kerbA: [255, 220, 80], kerbB: [40, 40, 48], skyTop: [14, 10, 40], skyLow: [90, 60, 130], far: [50, 40, 90], cap: [140, 120, 200], near: [30, 24, 60] },
  { name: "ORBIT STATION", scenery: "fueltank", map: 1320, voidStyle: "chasm", stars: true,
    sceneryMix: ["fueltank", "radar", "rocket", "crate", "crate", "beacon"], voidRanges: [[0.413, 0.483]],
    pts: [[616, 106],[710, 106],[824, 114],[932, 108],[1039, 113],[1139, 132],[1191, 180],[1198, 263],[1136, 318],[1045, 329],[941, 328],[844, 346],[797, 400],[789, 479],[840, 539],[941, 548],[1037, 544],[1142, 566],[1195, 626],[1206, 715],[1209, 829],[1192, 919],[1138, 973],[1042, 992],[931, 990],[822, 985],[710, 991],[605, 990],[492, 991],[404, 971],[349, 923],[318, 839],[256, 787],[183, 750],[129, 695],[114, 601],[113, 492],[134, 403],[185, 350],[257, 309],[317, 259],[347, 181],[404, 130],[495, 115]],
    ramps: [0.443], gaps: [[0.446, 0.454]],
    pads: [[0.608, 0], [0.812, 0]],
    boxes: [0.15, 0.52, 0.62, 0.86],
    groundA: [100, 104, 118], groundB: [90, 94, 108], road: [150, 156, 170], edge: [80, 220, 255], kerbA: [80, 220, 255], kerbB: [230, 232, 240], skyTop: [2, 2, 12], skyLow: [20, 16, 50], far: [80, 80, 110], cap: [200, 200, 230], near: [40, 40, 70] },
  { name: "VOLCANO PEAK", scenery: "obsidian", map: 1320, sceneryMix: ["obsidian", "obsidian", "torch"], voidStyle: "lava", 
    voidRanges: [[0.31, 0.38]],
    pts: [[938, 107],[1050, 113],[1137, 124],[1192, 186],[1209, 274],[1214, 390],[1212, 492],[1206, 597],[1214, 709],[1208, 827],[1199, 916],[1142, 974],[1035, 992],[940, 988],[833, 993],[715, 998],[621, 974],[565, 914],[530, 849],[475, 784],[400, 788],[347, 841],[317, 919],[263, 967],[185, 971],[134, 915],[109, 822],[107, 716],[129, 622],[181, 567],[278, 551],[386, 544],[470, 529],[531, 476],[529, 393],[478, 348],[404, 315],[351, 257],[345, 185],[405, 127],[496, 112],[609, 106],[716, 111],[822, 107]],
    ramps: [0.34], gaps: [[0.343, 0.351]],
    pads: [[0.123, 0], [0.916, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [74, 56, 56], groundB: [64, 48, 48], road: [96, 86, 90], edge: [240, 160, 40], kerbA: [240, 160, 40], kerbB: [40, 30, 34], skyTop: [40, 10, 16], skyLow: [200, 90, 40], far: [90, 36, 32], cap: [220, 110, 50], near: [50, 24, 26] }
);
CUPS.push({ name: "BAMBOO CUP", tracks: [BAMBOO_FIRST, BAMBOO_FIRST + 1, BAMBOO_FIRST + 2, BAMBOO_FIRST + 3],
            col: [130, 220, 110] });
CUPS.push({ name: "COMET CUP", tracks: [BAMBOO_FIRST + 4, BAMBOO_FIRST + 5, BAMBOO_FIRST + 6, BAMBOO_FIRST + 7],
            col: [120, 180, 255] });

// ---- GRID CUP and CODE CUP: glowing light-grid tracks, and falling-code tracks
var GRID_FIRST = THEMES.length;
THEMES.push(
  { name: "LIGHT GRID", scenery: "lightpylon", map: 1320, sceneryMix: ["lightpylon", "lightpylon", "datacube", "gridtower", "prism"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.118, 0.188]],
    pts: [[391, 122],[466, 102],[608, 105],[707, 117],[758, 176],[771, 270],[758, 393],[759, 483],[763, 620],[793, 705],[827, 773],[913, 782],[992, 729],[996, 620],[1071, 544],[1143, 554],[1201, 611],[1220, 694],[1214, 831],[1223, 935],[1194, 1033],[1193, 1145],[1144, 1209],[1066, 1221],[946, 1211],[824, 1230],[692, 1207],[612, 1219],[511, 1205],[408, 1209],[317, 1150],[328, 1042],[401, 1008],[480, 990],[554, 913],[554, 828],[495, 762],[416, 763],[329, 691],[331, 603],[329, 509],[338, 395],[314, 272],[328, 176]],
    ramps: [0.148], gaps: [[0.151, 0.159]],
    pads: [[0.379, 0], [0.889, 0]],
    boxes: [0.23, 0.4, 0.62, 0.86],
    groundA: [12, 18, 38], groundB: [8, 12, 28], road: [28, 34, 58], edge: [80, 240, 255], kerbA: [51, 127, 147], kerbB: [24, 29, 49], skyTop: [0, 0, 12], skyLow: [16, 40, 90], far: [24, 50, 100], cap: [140, 240, 255], near: [10, 24, 54], accent: [80, 240, 255] },
  { name: "DATA HIGHWAY", scenery: "lightpylon", map: 1320, sceneryMix: ["lightpylon", "lightpylon", "datacube", "gridtower", "prism"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.495, 0.565]],
    pts: [[166, 547],[257, 547],[317, 488],[322, 409],[386, 349],[496, 324],[623, 336],[701, 326],[756, 253],[769, 169],[822, 103],[921, 112],[978, 150],[1007, 271],[1053, 324],[1146, 338],[1198, 398],[1227, 490],[1208, 616],[1202, 698],[1156, 771],[1065, 768],[987, 820],[993, 942],[998, 1058],[979, 1167],[930, 1205],[836, 1193],[772, 1146],[774, 1054],[709, 992],[620, 1012],[554, 1072],[542, 1136],[482, 1206],[376, 1230],[279, 1218],[180, 1201],[94, 1144],[119, 1046],[101, 940],[124, 827],[98, 691],[112, 602]],
    ramps: [0.525], gaps: [[0.528, 0.536]],
    pads: [[0.615, 0], [0.787, 0]],
    boxes: [0.22, 0.4, 0.62, 0.86],
    groundA: [12, 18, 38], groundB: [8, 12, 28], road: [28, 34, 58], edge: [255, 150, 40], kerbA: [130, 86, 50], kerbB: [24, 29, 49], skyTop: [0, 0, 12], skyLow: [16, 40, 90], far: [24, 50, 100], cap: [140, 240, 255], near: [10, 24, 54], accent: [255, 150, 40] },
  { name: "PULSE CIRCUIT", scenery: "lightpylon", map: 1320, sceneryMix: ["lightpylon", "lightpylon", "datacube", "gridtower", "prism"], voidStyle: "chasm", stars: true, racingKerbs: false,
    pts: [[386, 333],[472, 344],[601, 342],[721, 332],[762, 256],[767, 163],[847, 114],[933, 109],[1042, 102],[1134, 109],[1206, 183],[1210, 269],[1206, 384],[1205, 482],[1231, 608],[1193, 709],[1204, 850],[1227, 932],[1216, 1068],[1216, 1145],[1156, 1234],[1044, 1209],[940, 1225],[841, 1194],[782, 1152],[766, 1061],[717, 977],[604, 984],[543, 1055],[536, 1141],[478, 1212],[392, 1214],[345, 1140],[324, 1058],[328, 949],[359, 836],[333, 715],[317, 597],[325, 490],[330, 391]],
    pads: [[0.275, 0], [0.435, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [12, 18, 38], groundB: [8, 12, 28], road: [28, 34, 58], edge: [255, 80, 220], kerbA: [130, 55, 131], kerbB: [24, 29, 49], skyTop: [0, 0, 12], skyLow: [16, 40, 90], far: [24, 50, 100], cap: [140, 240, 255], near: [10, 24, 54], accent: [255, 80, 220] },
  { name: "VECTOR VOID", scenery: "lightpylon", map: 1320, sceneryMix: ["lightpylon", "lightpylon", "datacube", "gridtower", "prism"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.101, 0.171]],
    pts: [[165, 120],[291, 94],[384, 112],[488, 113],[607, 107],[692, 103],[836, 123],[929, 113],[984, 170],[997, 267],[997, 397],[993, 483],[1049, 545],[1137, 564],[1214, 623],[1218, 718],[1205, 829],[1209, 924],[1137, 990],[1045, 987],[995, 1063],[1000, 1154],[933, 1214],[846, 1215],[726, 1202],[613, 1219],[556, 1151],[544, 1051],[543, 945],[538, 844],[466, 772],[398, 771],[339, 708],[320, 598],[255, 553],[182, 553],[111, 488],[114, 368],[132, 271],[114, 174]],
    ramps: [0.131], gaps: [[0.134, 0.142]],
    pads: [[0.240, 0], [0.680, 0]],
    boxes: [0.3, 0.4, 0.62, 0.86],
    groundA: [12, 18, 38], groundB: [8, 12, 28], road: [40, 44, 70], edge: [200, 230, 255], kerbA: [112, 128, 153], kerbB: [34, 37, 60], skyTop: [0, 0, 12], skyLow: [16, 40, 90], far: [24, 50, 100], cap: [140, 240, 255], near: [10, 24, 54], accent: [200, 230, 255] },
  { name: "CODE RAIN", scenery: "serverrack", map: 1320, sceneryMix: ["serverrack", "serverrack", "terminal", "codepillar", "codepillar"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.700, 0.770]],
    pts: [[195, 779],[271, 774],[393, 779],[478, 762],[539, 697],[544, 611],[467, 549],[413, 556],[322, 499],[330, 391],[413, 340],[487, 335],[595, 333],[706, 330],[761, 284],[780, 158],[836, 100],[923, 112],[984, 177],[999, 266],[1055, 335],[1149, 343],[1210, 396],[1191, 485],[1159, 526],[1033, 572],[998, 614],[996, 720],[1059, 764],[1134, 763],[1193, 829],[1194, 928],[1228, 1045],[1198, 1161],[1155, 1200],[1076, 1219],[937, 1210],[850, 1209],[708, 1190],[598, 1212],[501, 1221],[419, 1181],[282, 1201],[176, 1209],[138, 1156],[108, 1010],[119, 923],[124, 824]],
    ramps: [0.730], gaps: [[0.733, 0.741]],
    pads: [[0.820, 0], [0.855, 0]],
    boxes: [0.15, 0.4, 0.62, 0.93],
    groundA: [10, 24, 14], groundB: [6, 16, 10], road: [26, 32, 28], edge: [60, 255, 120], kerbA: [41, 132, 69], kerbB: [22, 27, 24], skyTop: [0, 6, 2], skyLow: [10, 50, 24], far: [10, 40, 20], cap: [120, 255, 150], near: [6, 24, 12], accent: [60, 255, 120] },
  { name: "MAINFRAME", scenery: "chip", map: 1320, sceneryMix: ["chip", "capacitor", "capacitor", "chip", "serverrack"], voidStyle: "chasm", stars: true, racingKerbs: false,
    pts: [[175, 322],[267, 334],[323, 393],[314, 494],[397, 561],[494, 565],[563, 488],[525, 402],[562, 267],[553, 177],[613, 107],[697, 106],[786, 192],[773, 263],[819, 322],[907, 333],[1056, 321],[1139, 329],[1208, 375],[1223, 486],[1222, 620],[1184, 697],[1226, 837],[1220, 900],[1159, 1004],[1043, 1015],[993, 946],[976, 839],[924, 766],[838, 766],[772, 834],[773, 922],[792, 1038],[783, 1140],[714, 1189],[612, 1219],[501, 1209],[381, 1200],[253, 1236],[193, 1196],[133, 1147],[101, 1069],[98, 941],[104, 846],[113, 695],[135, 607],[107, 489],[102, 403]],
    pads: [[0.376, 0], [0.727, 0]],
    boxes: [0.15, 0.4, 0.62, 0.86],
    groundA: [26, 96, 56], groundB: [20, 80, 46], road: [40, 42, 48], edge: [90, 210, 255], kerbA: [60, 140, 190], kerbB: [36, 38, 44], skyTop: [2, 6, 22], skyLow: [20, 46, 96], far: [14, 34, 70], cap: [200, 240, 255], near: [10, 26, 50], accent: [90, 210, 255] },
  { name: "ROOT ACCESS", scenery: "amberterm", map: 1320, sceneryMix: ["amberterm", "amberterm", "amberpillar", "amberpillar", "amberrack"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.413, 0.483]],
    pts: [[404, 309],[487, 317],[554, 378],[541, 484],[594, 563],[706, 535],[768, 474],[772, 399],[792, 256],[779, 175],[853, 121],[926, 115],[1049, 113],[1156, 106],[1227, 187],[1227, 253],[1213, 379],[1202, 481],[1222, 615],[1226, 707],[1223, 812],[1205, 959],[1208, 1052],[1199, 1133],[1156, 1216],[1052, 1226],[940, 1206],[833, 1203],[764, 1127],[775, 1051],[782, 930],[784, 847],[721, 773],[603, 783],[570, 831],[549, 921],[492, 983],[378, 998],[335, 949],[323, 832],[335, 712],[328, 624],[327, 473],[350, 406]],
    ramps: [0.443], gaps: [[0.446, 0.454]],
    pads: [[0.663, 0], [0.925, 0]],
    boxes: [0.15, 0.52, 0.62, 0.86],
    groundA: [26, 16, 6], groundB: [16, 10, 4], road: [34, 28, 22], edge: [255, 176, 40], kerbA: [150, 100, 30], kerbB: [28, 22, 16], skyTop: [8, 4, 0], skyLow: [70, 36, 8], far: [50, 26, 6], cap: [255, 210, 120], near: [30, 16, 4], accent: [255, 176, 40] },
  { name: "KERNEL PANIC", scenery: "serverrack", map: 1320, sceneryMix: ["serverrack", "serverrack", "terminal", "codepillar", "codepillar"], voidStyle: "chasm", stars: true, racingKerbs: false,
    voidRanges: [[0.408, 0.478]],
    pts: [[157, 570],[262, 560],[404, 556],[491, 547],[553, 485],[541, 377],[557, 237],[548, 200],[591, 85],[689, 88],[838, 115],[916, 122],[980, 177],[992, 256],[1041, 329],[1137, 340],[1214, 389],[1216, 487],[1205, 602],[1194, 715],[1209, 815],[1210, 915],[1139, 1003],[1061, 989],[1008, 1058],[994, 1151],[942, 1216],[854, 1229],[697, 1218],[605, 1228],[542, 1132],[555, 1040],[524, 923],[559, 825],[481, 754],[399, 741],[260, 753],[178, 767],[116, 712],[96, 606]],
    ramps: [0.438], gaps: [[0.441, 0.449]],
    pads: [[0.528, 0], [0.668, 0]],
    boxes: [0.15, 0.52, 0.62, 0.86],
    groundA: [10, 24, 14], groundB: [6, 16, 10], road: [26, 32, 28], edge: [255, 70, 60], kerbA: [129, 49, 42], kerbB: [22, 27, 24], skyTop: [12, 0, 2], skyLow: [70, 14, 14], far: [50, 14, 14], cap: [120, 255, 150], near: [30, 6, 8], accent: [255, 70, 60] }
);
CUPS.push({ name: "GRID CUP", tracks: [GRID_FIRST, GRID_FIRST + 1, GRID_FIRST + 2, GRID_FIRST + 3], col: [80, 240, 255] });
CUPS.push({ name: "CODE CUP", tracks: [GRID_FIRST + 4, GRID_FIRST + 5, GRID_FIRST + 6, GRID_FIRST + 7], col: [60, 255, 120] });
// ---- TOUR CUP: a beach (sand, then the sea), a city with taxis, a snowfield
// with ice and penguins, and a road made of colours floating in space.
// terrain: what's off the road (see terrainAt). hazards: [kind, where, ...]
//   cab: [f, lane, speed]   penguins: [f, period, count]   spike: [f, lane, period, phase]
var TOUR_FIRST = THEMES.length;
THEMES.push(
  { name: "DUSTY MINE", scenery: "canyonrock", map: 1320, sceneryMix: ["canyonrock", "crate", "torch", "canyonrock", "drum", "crate"], terrain: "mine", voidStyle: "pit", racingKerbs: true,
    divCol: [[240, 190, 40], [40, 36, 34]],
    pts: [[180, 700], [160, 520], [200, 330], [330, 200], [520, 170], [700, 230], [820, 340], [960, 300], [1100, 200], [1200, 300], [1190, 480], [1080, 560], [960, 640], [940, 760], [1040, 860], [1180, 940], [1180, 1100], [1040, 1190], [820, 1180], [620, 1100], [480, 1170], [320, 1180], [200, 1060], [170, 880]],
    splits: [[0.68, 0.78]],
    laneRamps: [[0.715, 1]],
    laneGaps: [[0.719, 0.733, 1]],
    ramps: [0.457],
    gaps: [[0.46, 0.47]],
    traps: [["jet", 0.74, -19, 2.6, 0, "fire"], ["jet", 0.215, 12, 3.0, 0.0, "fire"], ["jet", 0.934, -12, 3.0, 0.33, "fire"]],
    hazards: [["rail", [[0.075, 150], [0.1, 75], [0.125, 14], [0.15, 14], [0.175, 14], [0.2, 75], [0.225, 150], [0.195, 205], [0.15, 215], [0.105, 205]], 14, 2, "rail"],
              ["rail", [[0.53, 110], [0.55, 40], [0.565, -40], [0.585, -110], [0.61, -120], [0.625, -60], [0.635, 0], [0.645, 60], [0.635, 125], [0.58, 140]], 12, 2, "rail"]],
    pads: [[0.841, 0], [0.407, 0]],
    boxes: [0.11, 0.256, 0.625, 0.893],
    groundA: [176, 128, 84], groundB: [162, 116, 76], road: [104, 90, 82], edge: [230, 210, 170], kerbA: [240, 190, 40], kerbB: [44, 38, 36],
    skyTop: [70, 90, 170], skyLow: [250, 170, 110], far: [150, 96, 80], cap: [240, 200, 160], near: [120, 76, 56] },
  { name: "PEBBLE PARK", scenery: "tent", map: 1320, sceneryMix: ["tent", "balloonstand", "lights", "blossom", "maple", "flagpole", "blossom"], terrain: "park", racingKerbs: true,
    rails: true, berms: true, railCol: [[255, 170, 30], [220, 110, 20], [255, 214, 70], [255, 244, 170]], railPost: [200, 90, 40],
    balloonRow: true,
    pts: [[560, 620], [560, 550], [560, 480], [560, 410], [560, 340], [560, 300], [568, 262], [589, 229], [622, 208], [660, 200], [698, 208], [731, 229], [752, 262], [760, 300], [760, 370], [760, 440], [760, 510], [760, 580], [760, 650], [760, 720], [760, 790], [760, 860], [760, 930], [760, 1000], [752, 1038], [731, 1071], [698, 1092], [660, 1100], [622, 1092], [589, 1071], [568, 1038], [560, 1000], [560, 930], [560, 860], [560, 790], [560, 720], [560, 650]],
    median: [[660, 300], [660, 1000]], medianR: 100, roadR: 40, laps: 6,
    pads: [[0.45, 0]],
    boxes: [0.08, 0.55, 0.9],
    groundA: [104, 196, 76], groundB: [92, 182, 66], road: [204, 128, 140], edge: [255, 236, 200], kerbA: [255, 200, 40], kerbB: [240, 110, 40],
    skyTop: [90, 160, 250], skyLow: [210, 236, 255], far: [130, 190, 140], cap: [250, 252, 255], near: [70, 150, 80] },
  { name: "PENGUIN PASS", scenery: "snowpine", map: 1320, sceneryMix: ["snowpine", "snowpine", "iceberg", "snowman", "igloo"], terrain: "snow", racingKerbs: true,
    pts: [[155,662],[136,550],[112,398],[126,252],[208,152],[337,114],[505,113],[662,124],[792,123],[892,118],[998,133],[1102,192],[1184,294],[1210,400],[1166,496],[1062,552],[942,579],[859,610],[841,663],[876,748],[938,841],[989,916],[1009,963],[1002,1004],[969,1055],[905,1123],[809,1182],[657,1210],[473,1175],[296,1084],[178,979],[121,878],[125,805],[150,744]],
    pads: [[0.24, 0], [0.7, 0]],
    boxes: [0.12, 0.4, 0.6, 0.88],
    hazards: [["penguins", 0.18, 5.0, 3], ["penguins", 0.33, 6.0, 4], ["penguins", 0.5, 4.6, 3],
              ["penguins", 0.66, 5.4, 3], ["penguins", 0.8, 6.4, 4]],
    groundA: [232, 240, 252], groundB: [212, 224, 244], road: [96, 104, 130], edge: [240, 248, 255], kerbA: [60, 120, 230], kerbB: [240, 248, 255],
    skyTop: [100, 150, 220], skyLow: [220, 234, 252], far: [160, 176, 214], cap: [250, 252, 255], near: [130, 160, 200] },
  { name: "COLOR ROAD", scenery: "starbit", map: 1320, voidAll: true, voidStyle: "space", flatVoid: true, skyboxVoid: "space", skyboxSky: true, edgeThick: 3, edgeCols: [[236, 232, 255], [118, 70, 188], [70, 36, 122]], space: true, stars: true, rainbow: true, racingKerbs: false,
    pts: [[154,105],[268,115],[318,186],[333,262],[373,322],[497,337],[561,262],[559,169],[629,111],[696,106],[834,114],[934,105],[992,186],[1003,274],[1060,311],[1152,331],[1206,394],[1203,486],[1214,608],[1213,719],[1132,763],[1029,781],[1002,839],[998,923],[947,1001],[799,995],[719,976],[622,981],[538,1044],[565,1146],[496,1207],[415,1197],[326,1154],[335,1033],[286,989],[151,991],[110,898],[125,837],[162,763],[271,768],[329,695],[342,612],[251,536],[183,545],[120,482],[120,400],[105,259],[116,175]],
    ramps: [0.183, 0.36, 0.944], gaps: [[0.186, 0.195], [0.363, 0.372], [0.947, 0.956]],
    pads: [[0.3, 0], [0.55, 0], [0.86, 0]],
    boxes: [0.14, 0.4, 0.66, 0.78],
    hazards: [["spike", 0.22, -12, 3.2, 0], ["spike", 0.22, 12, 3.2, 0.5], ["spike", 0.7, 0, 2.8, 0.3]],
    groundA: [20, 14, 40], groundB: [14, 10, 30], road: [200, 200, 220], edge: [255, 255, 255], kerbA: [255, 255, 255], kerbB: [255, 255, 255],
    skyTop: [4, 2, 16], skyLow: [30, 12, 56], far: [60, 30, 100], cap: [255, 200, 255], near: [30, 14, 60] }
);
CUPS.push({ name: "TOUR CUP", tracks: [TOUR_FIRST, TOUR_FIRST + 1, TOUR_FIRST + 2, TOUR_FIRST + 3], col: [255, 170, 60] });
// ---- HOLIDAY CUP: a beach where you splash through the shallows and dodge
// crabs, a snowy mountain pass with giant snowballs rolling down it, a frozen
// bay with penguins sliding about, and the colour road in space.
var HOLI_FIRST = THEMES.length;
THEMES.push(
  { name: "CRAB BEACH", scenery: "palm", map: 1320, sceneryMix: ["palm", "palm", "palm", "umbrella", "beachhut"], terrain: "isles", voidStyle: "water", plankCol: [176, 124, 72], racingKerbs: false, noBound: true,
    pts: [[124,872],[130,777],[132,639],[134,484],[148,314],[185,180],[244,116],[326,122],[412,183],[483,252],[548,301],[607,303],[668,270],[747,225],[828,203],[908,219],[966,276],[995,351],[1006,433],[1017,504],[1042,558],[1089,607],[1146,654],[1189,700],[1210,750],[1202,798],[1178,852],[1157,914],[1151,981],[1151,1057],[1137,1125],[1087,1172],[981,1196],[826,1198],[659,1193],[487,1191],[355,1198],[253,1208],[188,1207],[151,1186],[126,1140],[113,1078],[110,1016],[115,949]],
    plankRanges: [[0.066, 0.111], [0.239, 0.284], [0.427, 0.472], [0.761, 0.806]], roadNoise: 10,
    pads: [[0.22, 0], [0.74, 0]],
    boxes: [0.14, 0.36, 0.56, 0.88],
    hazards: [["crabs", 0.18, 3.2, 2], ["crabs", 0.4, 2.8, 3], ["crabs", 0.5, 3.6, 2], ["crabs", 0.82, 3.0, 3]],
    groundA: [240, 222, 170], groundB: [230, 210, 156], road: [216, 190, 140], edge: [198, 170, 120], kerbA: [204, 176, 126], kerbB: [204, 176, 126],
    skyTop: [50, 140, 240], skyLow: [180, 230, 255], far: [90, 170, 120], cap: [240, 250, 255], near: [60, 140, 90] },
  { name: "SNOWBALL PASS", scenery: "snowpine", map: 1320, sceneryMix: ["snowpine", "snowpine", "snowpine", "snowman"], terrain: "snowpass", racingKerbs: true,
    pts: [[171,102],[279,121],[400,116],[519,107],[561,193],[548,293],[610,326],[713,338],[773,412],[766,495],[833,551],[925,560],[992,626],[989,692],[954,782],[823,782],[765,827],[782,952],[828,981],[920,967],[1054,989],[1143,996],[1221,1067],[1199,1151],[1158,1196],[1069,1204],[929,1232],[827,1220],[693,1212],[600,1206],[493,1203],[394,1211],[336,1154],[325,1055],[263,984],[186,992],[124,924],[105,812],[105,713],[98,588],[172,557],[263,571],[315,484],[332,392],[270,350],[179,325],[120,257],[95,150]],
    roadNoise: 12,
    pads: [[0.12, 0], [0.7, 0]],
    boxes: [0.08, 0.32, 0.56, 0.86],
    // giant snowballs: in over the side, along the road (some with you, some at you), off the other side
    hazards: [["trackball", 0.16, 0.33, 1, 11, 2, 1], ["trackball", 0.36, 0.54, -1, 9, 2, -1],
              ["trackball", 0.6, 0.78, 1, 11, 2, 1], ["trackball", 0.8, 0.97, -1, 9, 2, -1]],
    groundA: [236, 242, 252], groundB: [216, 226, 244], road: [168, 172, 190], edge: [96, 120, 170], kerbA: [130, 150, 196], kerbB: [230, 236, 248],
    skyTop: [90, 130, 210], skyLow: [210, 226, 250], far: [130, 150, 196], cap: [252, 252, 255], near: [110, 140, 186] },
  { name: "FROZEN BAY", scenery: "iceberg", map: 1320, sceneryMix: ["iceberg", "igloo", "snowman", "iceberg"], terrain: "icebay", racingKerbs: true, boundW: 120,
    pts: [[197,649],[206,596],[197,556],[180,530],[161,494],[154,429],[162,339],[187,232],[231,151],[291,131],[378,174],[486,254],[600,316],[727,330],[841,283],[950,196],[1041,124],[1107,114],[1158,178],[1184,297],[1186,420],[1169,529],[1145,606],[1131,666],[1136,747],[1161,852],[1195,986],[1210,1109],[1185,1185],[1105,1210],[977,1192],[839,1164],[696,1150],[580,1161],[499,1179],[430,1182],[368,1154],[295,1093],[218,1014],[156,945],[117,884],[112,831],[134,780],[169,716]],
    roadNoise: 8,
    pads: [[0.3, 0], [0.76, 0]],
    boxes: [0.14, 0.42, 0.62, 0.9],
    hazards: [["sliders", 0.2, 34, 4.2, 2], ["sliders", 0.46, 40, 5.0, 2], ["sliders", 0.66, 30, 3.8, 2], ["sliders", 0.84, 36, 4.6, 2]],
    groundA: [214, 232, 250], groundB: [196, 220, 246], road: [178, 206, 236], edge: [250, 252, 255], kerbA: [70, 130, 230], kerbB: [250, 252, 255],
    skyTop: [70, 120, 210], skyLow: [200, 224, 252], far: [150, 180, 220], cap: [250, 252, 255], near: [120, 160, 210] }
);
CUPS.push({ name: "HOLIDAY CUP", tracks: [HOLI_FIRST, HOLI_FIRST + 1, HOLI_FIRST + 2, TOUR_FIRST + 3], col: [80, 210, 255] });
// the Tour Cup's last stop: an airport by the harbour. Parked jets blast the
// road sideways (towards the water), planes taxi across it, a split runway
// round a grass island, and a jump over the dock. (Added at the end so no
// other track moves.)
var GIRDER_IDX = THEMES.length;
THEMES.push(
  { name: "RUNWAY RUSH", scenery: "windsock", map: 1320, sceneryMix: ["ctower", "windsock", "tower", "beacon", "windsock", "house", "lights"], terrain: "airport", voidStyle: "water", racingKerbs: true,
    divCol: [[250, 250, 250], [60, 110, 220]],
    pts: [[260, 520], [300, 330], [420, 200], [600, 170], [800, 165], [1000, 170], [1150, 230], [1200, 380], [1100, 480], [900, 520], [760, 600], [740, 760], [860, 860], [1100, 880], [1200, 1000], [1140, 1150], [900, 1180], [700, 1180], [500, 1180], [200, 1100], [180, 900], [200, 700]],
    splits: [[0.679, 0.789]],
    laneRamps: [[0.719, 1]],
    laneGaps: [[0.723, 0.737, 1]],
    ramps: [0.914],
    gaps: [[0.917, 0.927]],
    ponds: [[0.159, -1, 70], [0.364, -1, 60]],
    traps: [["jet", 0.749, -19, 2.6, 0, "steam"], ["jet", 0.259, -12, 3.0, 0, "steam"], ["jet", 0.479, 12, 3.0, 0.5, "steam"]],
    hazards: [["blast", 0.159, 1, 4.2, 0], ["blast", 0.364, 1, 4.6, 0.5],
              ["rail", [[0.4, -70], [0.41, -40], [0.42, 0], [0.43, 60], [0.445, 130], [0.46, 150], [0.475, 130], [0.485, 60], [0.495, 0], [0.505, -45], [0.495, -75], [0.45, -85]], 20, 2, "taxi"]],
    pads: [[0.219, 0], [0.639, 0]],
    boxes: [0.099, 0.309, 0.559, 0.949],
groundA: [96, 170, 76], groundB: [88, 160, 70], road: [70, 72, 80], edge: [250, 250, 250], kerbA: [250, 250, 250], kerbB: [60, 110, 220],
    skyTop: [60, 130, 230], skyLow: [200, 228, 250], far: [130, 160, 200], cap: [240, 246, 255], near: [90, 120, 160] }
);
CUPS.forEach(function (c) { if (c.name === "TOUR CUP") { c.tracks[3] = GIRDER_IDX; } });
// the last four cups are locked until you win the cup before each one
// (TEST_CUPS: everything open while we're testing)
var TEST_CUPS = false;
for (var lc = 4; lc < CUPS.length; lc++) { CUPS[lc].lockBy = lc - 1; }

// one more arena (added last so every other track keeps its number):
// a walled yard with L walls in the corners and a round pond in the middle
THEMES.push({ name: "RING ROCK", scenery: "crate", voidAll: true, voidStyle: "water",
  arena: { cx: 512, cy: 512, parts: [{ cx: 512, cy: 512, hw: 266, hh: 266, c: 0 }],
    outline: [[262, 262], [762, 262], [762, 762], [262, 762]], wallT: 5,
    walls: [].concat(arenaL(352, 352, 90, 90), arenaL(672, 352, -90, 90), arenaL(352, 672, 90, -90), arenaL(672, 672, -90, -90)),
    holes: [{ cx: 512, cy: 512, r: 62 }],
    blocks: [[512, 330], [512, 694], [330, 512], [694, 512]],
    boxes: [[512, 410], [512, 614], [410, 512], [614, 512], [310, 310], [714, 310], [310, 714], [714, 714],
            [440, 440], [584, 584], [584, 440], [440, 584]] },
  pts: ringPts(512, 512, 130, 24),
  groundA: [70, 140, 90], groundB: [62, 130, 82], road: [184, 186, 196], edge: [240, 240, 250],
  kerbA: [60, 160, 230], kerbB: [240, 240, 250], skyTop: [70, 150, 230], skyLow: [210, 236, 250], far: [100, 150, 120],
  cap: [240, 248, 255], near: [60, 120, 80] });
ARENAS.push(THEMES.length - 1);

// HARBOR BASE: a big open harbour - a wide dock running right round a basin, an island in the
// middle. Flat painted pads instead of big ramps: boost strips round the dock, and jump strips
// that hop you over the water - onto the island from the side jetties, back off it, and over
// the little pools on the left and right docks. Causeways north and south for driving across.
// Kept open on purpose: crates for cover only in the north-west corner.
// Zones (for missions later): the island, the four sides of the dock and its corners.
var HARBOR_ZONES = { island: [512, 512], n: [512, 150], s: [512, 874], w: [150, 512], e: [874, 512],
                     nw: [150, 150], ne: [874, 150], sw: [150, 874], se: [874, 874] };
function hPad(kind, x, y, deg, len, w) { return { kind: kind, x: x, y: y, a: deg, len: len, w: w }; }
THEMES.push({ name: "HARBOR BASE", scenery: "crate", voidAll: true, voidStyle: "water",
  arena: { cx: 512, cy: 512, view: 960, wallT: 5,
    // (pieces overlap well where they join, so there's no kerb seam across the joins)
    parts: [{ cx: 512, cy: 150, hw: 442, hh: 80, c: 12 }, { cx: 512, cy: 874, hw: 442, hh: 80, c: 12 },   // the dock, round the basin
            { cx: 150, cy: 512, hw: 80, hh: 442, c: 12 }, { cx: 874, cy: 512, hw: 80, hh: 442, c: 12 },
            { cx: 512, cy: 512, hw: 150, hh: 150, c: 26 },                                                 // the island
            { cx: 512, cy: 296, hw: 40, hh: 82, c: 6 }, { cx: 512, cy: 728, hw: 40, hh: 82, c: 6 },         // causeways N and S
            { cx: 262, cy: 512, hw: 52, hh: 54, c: 8 }, { cx: 762, cy: 512, hw: 52, hh: 54, c: 8 }],        // jetties W and E
    holes: [{ cx: 125, cy: 345, r: 24 }, { cx: 899, cy: 700, r: 24 }],                                    // pools to jump
    walls: [[84, 84, 940, 84], [940, 84, 940, 940], [940, 940, 84, 940], [84, 940, 84, 84],               // a barrier round the outside of the dock
            [100, 226, 170, 226]],                                                                        // NW: a bit of cover
    blocks: [[110, 110], [158, 100], [100, 158], [205, 130]],                                             // NW: crates
    pads: [hPad("boost", 365, 150, 0, 30, 44), hPad("boost", 640, 150, 0, 30, 44),          // boost strips, clockwise round the dock
           hPad("boost", 874, 365, 90, 30, 44), hPad("boost", 659, 874, 180, 30, 44),
           hPad("boost", 384, 874, 180, 30, 44), hPad("boost", 150, 659, 270, 30, 44),
           hPad("jump", 274, 492, 0, 22, 30), hPad("jump", 396, 532, 180, 22, 30),       // W jetty <-> island
           hPad("jump", 750, 532, 180, 22, 30), hPad("jump", 628, 492, 0, 22, 30),       // E jetty <-> island
           hPad("jump", 899, 628, 90, 22, 30), hPad("jump", 125, 400, 270, 22, 30)],     // over the pools
    boxes: [[512, 440], [512, 584], [440, 512], [584, 512],
            [512, 150], [512, 874], [150, 512], [874, 512], [290, 120], [734, 180],
            [874, 260], [874, 800], [300, 900], [734, 850],
            [120, 840], [170, 890], [110, 900], [180, 800], [900, 120], [850, 180]] },
  pts: arenaSquareLoop(512, 512, 362, 60),
  groundA: [70, 140, 90], groundB: [62, 130, 82], road: [170, 168, 160], edge: [226, 224, 214],
  kerbA: [240, 196, 40], kerbB: [44, 44, 48], skyTop: [80, 150, 220], skyLow: [214, 234, 246], far: [96, 140, 120],
  cap: [240, 248, 255], near: [60, 116, 84] });
ARENAS.push(THEMES.length - 1);

// BALLOON ISLES (from a concept by Grok): a 4x4 grid of grass islands in a lake, the middle
// four merged into a big walled plaza with a fountain. Bridges join some neighbours, green-
// arrow jump strips cross the channels the bridges don't, and an outer bank runs round the
// whole lake (with a chequered bridge in at the bottom). Zones for missions in BALLOON_ZONES.
var BALLOON_ZONES = { plaza: [512, 512], bank: [512, 954] };
(function () {
  var C = [227, 417, 607, 797], I = [];               // island centres (cells 146 wide, 44-wide channels)
  for (var r = 0; r < 4; r++) for (var q = 0; q < 4; q++) {
    if ((r === 1 || r === 2) && (q === 1 || q === 2)) { continue; }   // (the plaza)
    I.push({ cx: C[q], cy: C[r], hw: 73, hh: 73, c: 22 });
    BALLOON_ZONES["r" + (r + 1) + "c" + (q + 1)] = [C[q], C[r]];
  }
  var br = function (cx, cy, vert, w) { return vert ? { cx: cx, cy: cy, hw: w || 26, hh: 36, c: 4 } : { cx: cx, cy: cy, hw: 36, hh: w || 26, c: 4 }; };
  var jp = function (x, y, deg) { return { kind: "jump", x: x, y: y, a: deg, len: 22, w: 30 }; };
  THEMES.push({ name: "BALLOON ISLES", scenery: "palm", voidAll: true, voidStyle: "water",
    arena: { cx: 512, cy: 512, view: 1000, wallT: 5,
      parts: [].concat(I, [
        { cx: 512, cy: 512, hw: 168, hh: 168, c: 18, paint: "plaza" },                       // the plaza
        { cx: 512, cy: 67, hw: 488, hh: 43, c: 14 }, { cx: 512, cy: 957, hw: 488, hh: 43, c: 14 },   // the outer bank
        { cx: 67, cy: 512, hw: 43, hh: 488, c: 14 }, { cx: 957, cy: 512, hw: 43, hh: 488, c: 14 },
        br(417, 322, true), br(607, 702, true), br(322, 607, false), br(702, 417, false),       // plaza bridges
        br(322, 227, false), br(702, 227, false), br(797, 322, true), br(797, 702, true),        // round the ring
        br(702, 797, false), br(322, 797, false), br(227, 512, true), br(227, 322, true),
        br(132, 417, false), br(892, 607, false), br(607, 132, true),                            // out to the bank
        { cx: 417, cy: 892, hw: 60, hh: 36, c: 4, paint: "checker" }]),                         // the chequered bridge
      holes: [{ cx: 512, cy: 512, r: 22 }],                                                     // the fountain
      walls: [[40, 40, 984, 40], [984, 40, 984, 984], [984, 984, 40, 984], [40, 984, 40, 40],   // round the outer bank
              [358, 358, 386, 358], [358, 358, 358, 386], [666, 358, 638, 358], [666, 358, 666, 386],   // the plaza's corners
              [358, 666, 386, 666], [358, 666, 358, 638], [666, 666, 638, 666], [666, 666, 666, 638]],
      blocks: [[372, 372], [652, 372], [372, 652], [652, 652],                                 // plaza towers
               [80, 80], [944, 80], [80, 944], [944, 944], [160, 160], [864, 864]],             // rocks on the bank
      pads: [jp(770, 462, 90), jp(824, 562, 270),           // r2c4 <-> r3c4
             jp(462, 200, 0), jp(562, 254, 180),            // r1c2 <-> r1c3
             jp(200, 752, 270), jp(254, 652, 90),           // r4c1 <-> r3c1
             jp(430, 652, 90), jp(470, 752, 270),           // plaza <-> r4c2
             { kind: "boost", x: 300, y: 67, a: 0, len: 30, w: 44 }, { kind: "boost", x: 724, y: 957, a: 180, len: 30, w: 44 },
             { kind: "boost", x: 957, y: 300, a: 90, len: 30, w: 44 }, { kind: "boost", x: 67, y: 724, a: 270, len: 30, w: 44 }],
      boxes: [[470, 470], [554, 470], [470, 554], [554, 554], [430, 512], [594, 512],
              [227, 200], [417, 227], [607, 227], [797, 200], [200, 417], [227, 620], [830, 417], [797, 620],
              [227, 830], [417, 797], [607, 797], [797, 830], [512, 67], [512, 957], [67, 512], [957, 512]] },
    pts: arenaSquareLoop(512, 512, 445, 70),
    groundA: [90, 160, 80], groundB: [80, 150, 72], road: [104, 172, 76], edge: [150, 206, 120],
    kerbA: [150, 205, 245], kerbB: [236, 246, 255], skyTop: [90, 160, 235], skyLow: [214, 236, 250], far: [100, 160, 110],
    cap: [240, 248, 255], near: [70, 130, 80] });
  ARENAS.push(THEMES.length - 1);
})();

// SKY CITADEL: a ring road of platforms floating in the clouds - four big chambers (north red,
// east blue, south green, west gold) and four corner rooms - round an open sky with a stone hub
// in the middle (the gold star). Short wide bridges join each chamber to the hub; from each
// corner a pier runs in with a jump strip that hops you across the sky onto the hub (one-way: a
// shortcut into the fight). One warp pair links north and south, each pad painted the colour of
// where it takes you. Rails on the outside of the rooms; the drops are on the inside, round the
// fight. Items mostly in the corner rooms, so you go out to stock up and come back.
var CITADEL_ZONES = { hub: [512, 512], n: [512, 210], e: [814, 512], s: [512, 814], w: [210, 512],
                      nw: [250, 250], ne: [774, 250], se: [774, 774], sw: [250, 774] };
(function () {
  var Z = { n: [168, 70, 84], e: [70, 96, 170], s: [66, 140, 92], w: [176, 136, 56] };
  var mix = function (a, b) { return [(a[0] + b[0]) >> 1, (a[1] + b[1]) >> 1, (a[2] + b[2]) >> 1]; };
  var parts = [], walls = [], pads = [];
  var room = function (cx, cy, hw, hh, c, col, sym) { parts.push({ cx: cx, cy: cy, hw: hw, hh: hh, c: c, paint: "zone", col: col, sym: sym }); };
  room(512, 210, 105, 70, 14, Z.n, 30); room(814, 512, 70, 105, 14, Z.e, 30);
  room(512, 814, 105, 70, 14, Z.s, 30); room(210, 512, 70, 105, 14, Z.w, 30);
  var CN = [[250, 250, mix(Z.n, Z.w)], [774, 250, mix(Z.n, Z.e)], [774, 774, mix(Z.s, Z.e)], [250, 774, mix(Z.s, Z.w)]];
  CN.forEach(function (q) { room(q[0], q[1], 76, 76, 26, q[2], 0); });
  parts.push({ cx: 512, cy: 512, hw: 110, hh: 110, c: 20, paint: "star", star: 46 });    // the hub
  // the ring road: wide walkways room to room
  var ring = [[512, 210], [774, 250], [814, 512], [774, 774], [512, 814], [250, 774], [210, 512], [250, 250]];
  for (var i = 0; i < 8; i++) {
    var A = ring[i], B = ring[(i + 1) % 8];
    parts.push({ seg: [A[0], A[1], B[0], B[1]], w: 40 });
    var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    if (i % 2 === 0) { pads.push({ kind: "boost", x: mx - Math.cos(ang * Math.PI / 180) * 15, y: my - Math.sin(ang * Math.PI / 180) * 15, a: ang, len: 30, w: 40 }); }   // boost strips, clockwise
  }
  // short wide bridges, chamber to hub
  parts.push({ cx: 512, cy: 341, hw: 30, hh: 72, c: 4 }, { cx: 512, cy: 683, hw: 30, hh: 72, c: 4 },
             { cx: 341, cy: 512, hw: 72, hh: 30, c: 4 }, { cx: 683, cy: 512, hw: 72, hh: 30, c: 4 });
  // piers in from the corners, each with a jump strip onto the hub
  CN.forEach(function (q) {
    var sx = q[0] < 512 ? 1 : -1, sy = q[1] < 512 ? 1 : -1, d45 = Math.atan2(sy, sx) * 180 / Math.PI;
    parts.push({ seg: [q[0], q[1], q[0] + sx * 110, q[1] + sy * 110], w: 22 });
    pads.push({ kind: "jump", x: q[0] + sx * 86, y: q[1] + sy * 86, a: d45, len: 22, w: 30 });
  });
  // rails on the outside of the rooms
  walls.push([420, 148, 604, 148], [420, 876, 604, 876], [148, 420, 148, 604], [876, 420, 876, 604]);
  CN.forEach(function (q) {
    var ex = q[0] < 512 ? q[0] - 68 : q[0] + 68, ey = q[1] < 512 ? q[1] - 68 : q[1] + 68;
    walls.push([q[0] - 50, ey, q[0] + 50, ey], [ex, q[1] - 50, ex, q[1] + 50]);
  });
  THEMES.push({ name: "SKY CITADEL", scenery: "balloon", voidAll: true, voidStyle: "sky",
    arena: { cx: 512, cy: 512, view: 900, wallT: 5, parts: parts, walls: walls, blocks: [], pads: pads,
      // one warp pair: [x, y, the way you come out, pad colour (= where it takes you)]
      warps: [[[452, 190, Math.PI / 2, Z.s], [572, 834, -Math.PI / 2, Z.n]]],
      boxes: [[470, 512], [554, 512],                                              // the hub: just two
              [480, 230], [544, 230], [480, 794], [544, 794], [230, 480], [230, 544], [794, 480], [794, 544],
              [225, 225], [275, 225], [225, 275], [799, 225], [749, 225], [799, 275],
              [799, 799], [749, 799], [799, 749], [225, 799], [275, 799], [225, 749]] },
    pts: ring.concat([]).map(function (p) { return [p[0], p[1]]; }),
    groundA: [90, 160, 80], groundB: [80, 150, 72], road: [92, 96, 146], edge: [130, 134, 180],
    kerbA: [226, 56, 56], kerbB: [246, 246, 246], skyTop: [70, 140, 230], skyLow: [196, 226, 250], far: [210, 226, 246],
    cap: [255, 255, 255], near: [180, 204, 236] });
  ARENAS.push(THEMES.length - 1);
})();

// ---- boss arenas (missions only - not in the battle list)
// CRAB ISLAND (NateDrew's design): a lagoon. A sand rim rings a pool of shallows with four long
// palm islets swirling round a middle island; deep water outside it, with shallow channels out to
// a shallow band round the edge and four corner islands (bombs out there). Shallows are slower
// than sand (the crab doesn't care), and sinkholes open up in them at random.
THEMES.push({ name: "CRAB ISLAND", scenery: "palm", voidAll: true, voidStyle: "water", missionOnly: true, shallowTop: 0.78, sinkholes: true,
  arena: { cx: 512, cy: 512, view: 980,
    parts: [{ cx: 512, cy: 512, r: 62, paint: "sand" },                                        // the middle island
            { cx: 685, cy: 552, r: 18, paint: "sand" }, { cx: 680, cy: 571, r: 24, paint: "sand" }, { cx: 672, cy: 589, r: 30, paint: "sand" }, { cx: 663, cy: 607, r: 34, paint: "sand" }, { cx: 651, cy: 623, r: 37, paint: "sand" }, { cx: 638, cy: 638, r: 38, paint: "sand" }, { cx: 623, cy: 651, r: 37, paint: "sand" }, { cx: 607, cy: 663, r: 34, paint: "sand" }, { cx: 589, cy: 672, r: 30, paint: "sand" }, { cx: 571, cy: 680, r: 24, paint: "sand" }, { cx: 552, cy: 685, r: 18, paint: "sand" }, { cx: 472, cy: 685, r: 18, paint: "sand" }, { cx: 453, cy: 680, r: 24, paint: "sand" }, { cx: 435, cy: 672, r: 30, paint: "sand" }, { cx: 417, cy: 663, r: 34, paint: "sand" }, { cx: 401, cy: 651, r: 37, paint: "sand" }, { cx: 386, cy: 638, r: 38, paint: "sand" }, { cx: 373, cy: 623, r: 37, paint: "sand" }, { cx: 361, cy: 607, r: 34, paint: "sand" }, { cx: 352, cy: 589, r: 30, paint: "sand" }, { cx: 344, cy: 571, r: 24, paint: "sand" }, { cx: 339, cy: 552, r: 18, paint: "sand" }, { cx: 339, cy: 472, r: 18, paint: "sand" }, { cx: 344, cy: 453, r: 24, paint: "sand" }, { cx: 352, cy: 435, r: 30, paint: "sand" }, { cx: 361, cy: 417, r: 34, paint: "sand" }, { cx: 373, cy: 401, r: 37, paint: "sand" }, { cx: 386, cy: 386, r: 38, paint: "sand" }, { cx: 401, cy: 373, r: 37, paint: "sand" }, { cx: 417, cy: 361, r: 34, paint: "sand" }, { cx: 435, cy: 352, r: 30, paint: "sand" }, { cx: 453, cy: 344, r: 24, paint: "sand" }, { cx: 472, cy: 339, r: 18, paint: "sand" }, { cx: 552, cy: 339, r: 18, paint: "sand" }, { cx: 571, cy: 344, r: 24, paint: "sand" }, { cx: 589, cy: 352, r: 30, paint: "sand" }, { cx: 607, cy: 361, r: 34, paint: "sand" }, { cx: 623, cy: 373, r: 37, paint: "sand" }, { cx: 638, cy: 386, r: 38, paint: "sand" }, { cx: 651, cy: 401, r: 37, paint: "sand" }, { cx: 663, cy: 417, r: 34, paint: "sand" }, { cx: 672, cy: 435, r: 30, paint: "sand" }, { cx: 680, cy: 453, r: 24, paint: "sand" }, { cx: 685, cy: 472, r: 18, paint: "sand" },                                                         // four curved palm islets, on the diagonals
            { cx: 200, cy: 200, r: 58, paint: "sand" }, { cx: 824, cy: 200, r: 58, paint: "sand" },   // corner islands
            { cx: 200, cy: 824, r: 58, paint: "sand" }, { cx: 824, cy: 824, r: 58, paint: "sand" },
            { cx: 170, cy: 170, hw: 96, hh: 96, c: 30, paint: "shallow" }, { cx: 854, cy: 170, hw: 96, hh: 96, c: 30, paint: "shallow" },   // shallows all round the corner islands
            { cx: 170, cy: 854, hw: 96, hh: 96, c: 30, paint: "shallow" }, { cx: 854, cy: 854, hw: 96, hh: 96, c: 30, paint: "shallow" },
            { cx: 512, cy: 512, r: 258, paint: "shallow" },                                    // the lagoon...
            { cx: 512, cy: 512, r: 282, paint: "sand" },                                       // ...inside its sand rim
            { cx: 512, cy: 200, hw: 36, hh: 76, c: 10, paint: "shallow" }, { cx: 512, cy: 824, hw: 36, hh: 76, c: 10, paint: "shallow" },   // channels out N, S, W, E
            { cx: 200, cy: 512, hw: 76, hh: 36, c: 10, paint: "shallow" }, { cx: 824, cy: 512, hw: 76, hh: 36, c: 10, paint: "shallow" },
            { cx: 512, cy: 130, hw: 402, hh: 32, c: 24, paint: "shallow" }, { cx: 512, cy: 894, hw: 402, hh: 32, c: 24, paint: "shallow" },   // the shallow band round the edge
            { cx: 130, cy: 512, hw: 32, hh: 402, c: 24, paint: "shallow" }, { cx: 894, cy: 512, hw: 32, hh: 402, c: 24, paint: "shallow" }],
    // palms in the middle of each islet: cover from bubbles, and bait for its charge
    blocks: [[638, 638], [386, 638], [386, 386], [638, 386]],
    // power blocks: orbs + turbos in the middle, bombs on the corner islands
    boxes: [[512, 482], [482, 512], [542, 512], [512, 542], [190, 190], [214, 214], [834, 190], [810, 214], [190, 834], [214, 810], [834, 834], [810, 810]] },
  pts: ringPts(512, 512, 205, 24),
  groundA: [40, 110, 180], groundB: [36, 100, 170], road: [236, 214, 160], edge: [214, 190, 140],
  kerbA: [246, 250, 255], kerbB: [190, 226, 240], skyTop: [70, 150, 230], skyLow: [210, 236, 250], far: [110, 170, 140],
  cap: [240, 248, 255], near: [70, 140, 90] });
// MOLE PIT: the Magma Mole's den - one big walled stone floor, no lava to fall in (it glows
// outside the walls), with a few rock pillars to duck behind when the fireballs come.
THEMES.push({ name: "MOLE PIT", scenery: "canyonrock", voidAll: true, voidStyle: "lava", missionOnly: true,
  arena: { cx: 512, cy: 512, parts: [{ cx: 512, cy: 512, hw: 266, hh: 266, c: 40, paint: "basalt" }],
    outline: [[286, 262], [738, 262], [762, 286], [762, 738], [738, 762], [286, 762], [262, 738], [262, 286]], wallT: 5,
    // steel plates in the corners: it can't dig under them, so it can't come up under you there (its fireballs still can)
    plates: [{ cx: 340, cy: 340, hw: 46, hh: 46 }, { cx: 684, cy: 340, hw: 46, hh: 46 }, { cx: 340, cy: 684, hw: 46, hh: 46 }, { cx: 684, cy: 684, hw: 46, hh: 46 }],
    // the cooling vent in the middle: if it bursts up on it, the water cools it right off - it's stunned for a good while
    vent: [512, 512, 36],
    // rock pillars round the vent: cover from the fireballs
    blocks: [[420, 512], [604, 512], [512, 420], [512, 604]],
    boxes: [[340, 340], [684, 340], [340, 684], [684, 684], [470, 470], [554, 554], [554, 470], [470, 554], [512, 300], [512, 724], [300, 512], [724, 512]] },
  pts: ringPts(512, 512, 160, 24),
  groundA: [90, 60, 50], groundB: [80, 52, 44], road: [84, 74, 78], edge: [150, 120, 110],
  kerbA: [255, 120, 40], kerbB: [60, 40, 36], skyTop: [60, 20, 20], skyLow: [230, 110, 60], far: [120, 50, 40],
  cap: [255, 160, 90], near: [80, 30, 26] });

// SKY NEST: the Storm Hawk's nest, way up in the sky - one big round woven nest. Four
// lightning rods stand on it (lure its dive into one and the rod zaps it); item boxes ring
// the middle and sit by the rods. The edge is a long way down - mind the gusts.
// BULL RING: a round sand ring on a rock column over lava - no walls, no cover. Push the bull off the edge.
THEMES.push({ name: "BULL RING", scenery: "canyonrock", voidAll: true, voidStyle: "lava", missionOnly: true,
  arena: { cx: 512, cy: 512, view: 560,
    parts: [{ cx: 512, cy: 512, r: 140, paint: "sand" }],
    blocks: [],
    boxes: [[512, 452], [452, 512], [572, 512], [512, 572], [512 - 72, 512 - 72], [512 + 72, 512 - 72], [512 - 72, 512 + 72], [512 + 72, 512 + 72]] },
  pts: ringPts(512, 512, 80, 24),
  groundA: [90, 60, 50], groundB: [80, 52, 44], road: [214, 180, 120], edge: [160, 120, 80],
  kerbA: [200, 40, 40], kerbB: [250, 240, 220], skyTop: [70, 24, 30], skyLow: [240, 130, 70], far: [130, 60, 40],
  cap: [255, 170, 100], near: [90, 36, 28] });
THEMES.push({ name: "SKY NEST", scenery: "lightpylon", voidAll: true, voidStyle: "sky", missionOnly: true,
  arena: { cx: 512, cy: 512, view: 760,
    parts: [{ cx: 512, cy: 512, r: 236, paint: "straw" }],
    blocks: [[512 - 120, 512 - 120], [512 + 120, 512 - 120], [512 - 120, 512 + 120], [512 + 120, 512 + 120]],
    boxes: [[512, 452], [452, 512], [572, 512], [512, 572], [512 - 96, 512 - 140], [512 + 96, 512 - 140], [512 - 96, 512 + 140], [512 + 96, 512 + 140]] },
  pts: ringPts(512, 512, 150, 24),
  groundA: [120, 170, 230], groundB: [110, 160, 220], road: [196, 150, 82], edge: [150, 104, 52],
  kerbA: [120, 80, 40], kerbB: [210, 170, 100], skyTop: [60, 90, 150], skyLow: [190, 210, 240], far: [150, 170, 210],
  cap: [240, 246, 255], near: [120, 140, 190] });

// ---- CLASSIC CIRCUIT: a clean old-school grand prix circuit - mown grass, red-and-white kerbs, tyre walls,
// grandstands. Grumbugs plod across the road; a dirt track through the grass cuts the chicane (bring a turbo).
var CLASSIC_IDX = THEMES.length;
THEMES.push({ name: "CLASSIC CIRCUIT", scenery: "roundtree", map: 1320, terrain: "runoff", racingKerbs: false, dashes: 11, edgeLine: true, sceneryFar: 30,
  // the GBA Mario Circuit layout: up the start straight, left and a kink, the long diagonal to the far
  // corner, a U-turn back down the parallel straight, a right-left wiggle, the wavy bottom run and up to the line
  pts: [[1129, 561], [1129, 416], [1119, 363], [1086, 324], [1026, 310], [954, 317], [894, 337], [835, 363], [769, 366], [703, 350],
        [604, 304], [472, 241], [340, 178], [228, 126], [155, 106], [96, 128], [66, 196], [91, 282], [146, 333], [257, 381],
        [376, 431], [490, 482], [584, 524], [630, 561], [624, 614], [584, 654], [505, 693], [419, 739], [360, 792], [340, 852],
        [360, 911], [419, 944], [512, 964], [591, 977], [644, 1010], [690, 1070], [728, 1130], [790, 1168], [860, 1162], [905, 1118],
        [950, 1086], [1000, 1080], [1079, 1106], [1162, 1146], [1218, 1110], [1230, 1046], [1200, 994], [1154, 958], [1131, 910], [1129, 812],
        [1129, 680]],
  // the side road on the right just before the line (half the width of the main road), with a dash panel in it
  // the side road, measured off the GBA map: a third the main road's width, its middle 93 out from the main road's,
  // a 53-wide island between them, a 133-long straight section, straight diagonals in and out (crisp corners, like the original), rejoining just past the line
  cuts: [{ pts: [[1148, 932], [1166, 916], [1190, 891], [1209, 861], [1218, 823], [1218, 701], [1148, 561]], road: true, w: 11, sand: 6, pad: [5, 6] }],
  // the fence, drawn by hand: the outer border and the infield (one piece: the wedge between the two diagonals and the middle)
  fence: { outer: [[10, 300], [10, 20], [267, 20], [597, 188], [1268, 188], [1268, 878], [1297, 918], [1297, 1224], [683, 1224], [564, 1096],
                   [278, 1096], [278, 858], [301, 774], [318, 746], [384, 688], [546, 604], [562, 588], [548, 576], [120, 389], [42, 320]],
           // the infield: a strip down the middle between the two diagonals (stopping short of the hairpin: room to cut across)
           inner: [[[190, 229], [330, 250], [676, 410], [728, 422], [868, 459], [914, 409], [1043, 409], [1043, 914], [1079, 944], [1079, 1000],
                    [880, 1000], [800, 1040], [766, 1013], [627, 871], [429, 871], [429, 828], [568, 828], [723, 673], [712, 566], [640, 486],
                    [620, 470], [584, 452], [330, 337]]] },
  boxes: [0.134, 0.43, 0.493, 0.78],
  groundA: [56, 190, 52], groundB: [50, 180, 46], road: [150, 150, 162], edge: [150, 150, 162], kerbA: [248, 248, 248], kerbB: [232, 232, 236],
  skyTop: [110, 196, 240], skyLow: [206, 240, 250], far: [90, 180, 160], cap: [250, 252, 255], near: [60, 150, 110] });
// ---- BARNYARD RUN: country lanes through patchwork fields. Cows wander out and stop to graze in the
// road, moles tunnel under it and pop up (be on top and you're flipped), slick mud in the bends, and a dirt
// lane cuts the western loop - straight through the big red barn.
var BARNYARD_IDX = THEMES.length;
THEMES.push({ name: "BARNYARD RUN", scenery: "haybale", map: 1320, terrain: "farm", mud: true, sceneryFar: 22,
  sceneryMix: ["haybale", "haybale", "haybale", "silo", "scarecrow", "roundtree", "haybale", "roundtree"],
  pts: [[300, 1150], [560, 1165], [820, 1150], [1010, 1105], [1140, 1010], [1185, 880], [1120, 800], [1000, 760], [900, 700], [880, 600],
        [960, 520], [1090, 480], [1160, 390], [1175, 265], [1090, 170], [930, 140], [770, 175], [660, 260], [520, 250], [380, 190],
        [240, 160], [140, 230], [110, 370], [165, 490], [290, 545], [420, 600], [470, 720], [400, 840], [260, 890], [170, 980], [185, 1090]],
  // the barn lane: off the road before the western loop, up through the barn, back on after it
  cuts: [{ pts: [[1175, 860], [1225, 720], [1225, 520], [1172, 330]], w: 10 }],
  // the barn itself: [middle x, y, which way the lane runs (x, y), half length, half width]
  barn: [1225, 620, 0, -1, 46, 24],
  // cows: [f, seconds round, how many, side]; moles: [f, seconds round, phase, side]
  hazards: [["cows", 0.07, 9, 1, 1], ["cows", 0.59, 10, 2, -1], ["moles", 0.15, 3.4, 0, 1], ["moles", 0.155, 3.4, 0.5, -1],
            ["moles", 0.745, 3.0, 0.2, -1], ["moles", 0.75, 3.0, 0.7, 1], ["moles", 0.485, 3.6, 0.35, 1]],
  // mud in the bends: [f, across, length, width]
  puddles: [[0.268, -10, 16, 11], [0.292, 9, 14, 10], [0.34, -7, 16, 11], [0.69, 9, 16, 11], [0.712, -10, 14, 10], [0.868, 7, 16, 11], [0.9, -9, 14, 10]],
  boxes: [0.11, 0.39, 0.62, 0.8],
  groundA: [104, 170, 70], groundB: [96, 162, 64], road: [176, 162, 140], edge: [150, 136, 112], kerbA: [236, 230, 214], kerbB: [170, 60, 48],
  skyTop: [100, 170, 236], skyLow: [214, 236, 246], far: [120, 170, 110], cap: [250, 252, 255], near: [90, 140, 80] });
CUPS.push({ name: "CLASSIC CUP", tracks: [CLASSIC_IDX, 0, 1, 2], col: [230, 60, 60] });
// ---- COWBELL FIELDS: an all-dirt country road through open pasture - no kerbs, the dirt just frays into
// the grass. Cows amble out and graze in the road, moles pop up through the S-bends, mud in the hairpins.
var COWBELL_IDX = THEMES.length;
THEMES.push({ name: "COWBELL FIELDS", scenery: "roundtree", map: 1320, terrain: "meadow", dirt: true, boundW: 26, mud: true, sceneryFar: 26,
  sceneryMix: ["roundtree", "cow", "cow", "haybale", "roundtree", "cow", "silo", "haybale"],
  // a ranch gate just past the line, a stone bridge over the top straight (both on straights)
  over: [[0.035, "gate"], [0.70, "bridge"]],
  pts: [[363, 1054], [624, 1081], [876, 1063], [1056, 1000], [1146, 874], [1137, 712], [1056, 604], [930, 568], [822, 604], [750, 694],
        [642, 748], [516, 712], [462, 604], [516, 487], [642, 424], [804, 406], [966, 361], [1074, 280], [1056, 190], [948, 163],
        [786, 181], [570, 226], [390, 217], [255, 280], [201, 424], [219, 604], [201, 784], [219, 928], [273, 1018]],
  // cows: [f, seconds round, how many, side]; moles: [f, seconds round, phase, side]
  hazards: [["cows", 0.17, 9, 1, 1], ["cows", 0.665, 10, 2, -1], ["cows", 0.93, 11, 1, 1],
            // mole fields (the inside of two bends - cut the corner through them, or go round): [from f, to f, holes, seconds between leaps]
            ["molefield", 0.37, 0.44, 11, 2.6], ["molefield", 0.775, 0.83, 9, 2.4]],
  // mud: [f, across, length, width]
  puddles: [[0.285, -9, 16, 11], [0.3, 8, 14, 10], [0.6, -8, 16, 11], [0.625, 9, 14, 10], [0.645, -6, 14, 10]],
  // stretches of slick mud round the lap, dry islands dotted through them (slippery - no spin, no slow-down);
  // kept off the mole fields and the hairpins (their own puddles)
  mudStretch: [[0.025, 0.115], [0.19, 0.26], [0.48, 0.555], [0.67, 0.74], [0.87, 0.955]],
  boxes: [0.13, 0.46, 0.765, 0.9],
  groundA: [100, 168, 64], groundB: [94, 160, 60], road: [214, 152, 72], edge: [214, 152, 72], kerbA: [214, 152, 72], kerbB: [214, 152, 72],
  skyTop: [96, 168, 238], skyLow: [214, 238, 248], far: [116, 172, 104], cap: [250, 252, 255], near: [86, 140, 76] });
// ---- FROST FIELDS: the same open, wide idea as Cowbell Fields, in the snow: packed snow right out to red
// snow fences. Sheets of ice across it (slick, dotted with snowy islands), and snowmen standing on the inside
// of the bends - weave the tight line between them, or clip one and get flipped (it bursts, then builds back up).
var FROST_IDX = THEMES.length;
THEMES.push({ name: "FROST FIELDS", scenery: "snowpine", map: 1320, terrain: "snow", dirt: true, boundW: 26, sceneryFar: 26,
  sceneryMix: ["snowpine", "snowpine", "snowpine", "snowman", "snowpine", "igloo"],
  pts: [[270, 1057], [527, 1086], [793, 1066], [1021, 1000], [1126, 867], [1106, 715], [1002, 639], [860, 658], [755, 753], [641, 791], [527, 724], [508, 582], [603, 478], [774, 449], [945, 430], [1068, 344], [1088, 221], [974, 145], [774, 154], [565, 192], [375, 174], [242, 250], [194, 411], [242, 563], [204, 715], [185, 867], [204, 981]],
  // snowmen on the inside of three bends: [from f, to f, how many]
  hazards: [["snowfield", 0.2, 0.275, 8], ["snowfield", 0.36, 0.445, 10], ["snowfield", 0.77, 0.84, 8]],
  // sheets of ice: the start straight, through the long right-hander, the top straight, home
  iceStretch: [[0.03, 0.13], [0.54, 0.63], [0.9, 0.97]], iceHoles: 3,   // (with holes broken in them - open water, fall in)
  // the top straight narrows to the road for a jump over a creek (no bridge: make the jump or go in)
  narrow: [[0.655, 0.705, 36]], farmRamps: [[0.674, "snow"]], creek: [0.683, 15, 0], voidStyle: "icewater",
  // the shortcut: a narrow causeway of ice straight across the middle of the U-bend, open water either side
  cuts: [{ pts: [[756, 752], [700, 640], [640, 540], [616, 479]], w: 8, road: true, ice: true, water: 30 }],
  boxes: [0.15, 0.48, 0.735, 0.88],
  groundA: [238, 244, 252], groundB: [226, 234, 248], road: [196, 206, 224], edge: [196, 206, 224], kerbA: [196, 206, 224], kerbB: [196, 206, 224],
  skyTop: [96, 140, 214], skyLow: [214, 230, 250], far: [150, 170, 210], cap: [252, 252, 255], near: [120, 150, 196] });
// ---- PHANTOM PIER: a haunted boardwalk over a black pit, at night. Floating sections you leap between off flat
// jump pads (speed strips first); a wide platform with a hole down the middle; bites out of the edge, each with a
// pad to hop it; a narrow neck; low ramp bars to hop; and a narrow board bridge that skips the U-turn.
var TIMBER_IDX = THEMES.length;
THEMES.push({ name: "PHANTOM PIER", scenery: "ghost", map: 1320, voidAll: true, voidStyle: "haunt", flatVoid: true, skyboxVoid: "haunt", edgeThick: 5, planks: true, plankAlong: true, rails: true, sharp: true, stars: true,
  // laid out from the reference map's run of sections and turns (my proportions, an extra jog on the right-hand run)
  pts: [[101, 419], [101, 157], [157, 100], [1037, 100], [1062, 132], [1062, 200], [981, 281], [981, 647], [1071, 736], [1161, 736], [1211, 786], [1211, 864], [1180, 895], [1180, 969], [1211, 1000], [1186, 1062], [1138, 1062], [616, 541], [591, 516], [591, 442], [560, 414], [448, 414], [420, 442], [417, 727], [498, 808], [507, 950], [442, 1025], [386, 1081], [169, 1081], [101, 1012]],
  // the top: floating sections - speed strips, then the section just ends on a flat jump pad; a gap; land, again
  strips: [0.0807, 0.0876, 0.1153, 0.1367, 0.1446, 0.1766], gaps: [[0.0898, 0.1107], [0.1469, 0.1678]],
  // flat jump pads: [f, across, half width, lift] - the two gaps, the platform's hole, and one in front of each bite in the edge
  flatPads: [[0.0884, 0, 35, 1.32], [0.1457, 0, 35, 1.32], [0.3073, 0, 25, 1.15], [0.9683, -22, 13, 0.55], [0.9498, 22, 13, 0.55], [0.9042, -22, 13, 0.55]],
  // the wide platform: a hole down the middle (the pad sends you over it), a lane either side
  decks: [{ f: 0.318, from: -84, to: 84, half: 85, hole: [-51, 40, 25] }],
  // bites out of the edge on the final straight (each with its pad), and the narrow neck on the long diagonal
  notches: [[0.9689, 0.9725, -1, 26, 1], [0.9511, 0.954, 1, 26, 1], [0.9048, 0.9096, -1, 26, 1], [0.5631, 0.586, -1, 16, 0]],
  bumpBars: [[0.858, 18.3, 12], [0.8542, -1.6, 12], [0.8561, -19.9, 12], [0.8504, -13.9, 18], [0.8473, 15.1, 15], [0.8417, -1.6, 12], [0.8387, 18.3, 12], [0.8348, -19.9, 12], [0.9311, -20.7, 12], [0.9216, 17.5, 13], [0.7165, 0, 30]], bumpDots: [[0.0209, -19.9], [0.0112, 17.5], [0.4949, -21.8], [0.5188, 18.5], [0.547, -20.6], [0.5722, 19.1]],
  decals: [[0.0264, -8.0, "x"], [0.9834, 11.1, "x"], [0.8951, -8.0, "x"], [0.2526, 13.5, "x"], [0.3398, -13.5, "x"], [0.724, 7.4, "x"], [0.7306, -19.4, "x"], [0.4191, 6.4, "x"], [0.425, -6.4, "x"], [0.2144, -6.4, "bricks"], [0.6593, -4.0, "bricks"], [0.8374, -8.0, "bricks"], [0.3845, 0.0, "bricks"]],
  // the low beige ledge: only where the reference has it
  railOn: [[0.001, 0.0107, -1], [0.0316, 0.0892, -1], [0.1116, 0.1466, -1], [0.1687, 0.309, -1], [0.3265, 0.6967, -1], [0.707, 0.9036, -1], [0.9152, 0.923, -1], [0.9552, 0.9795, -1], [0.9981, 0.999, -1], [0.0097, 0.0892, 1], [0.1116, 0.1466, 1], [0.1687, 0.309, 1], [0.3265, 0.425, 1], [0.4876, 0.5612, 1], [0.5831, 0.8997, 1], [0.9279, 0.9493, 1], [0.9649, 0.9698, 1], [0.9815, 0.9903, 1]],
  // the narrow board bridge: straight on from the long diagonal, across the bottom of the U-turn
  cuts: [{ pts: [[616, 541], [417, 541]], w: 10.5, grate: true, wood: true }],
  pads: [[0.1312, -14.3], [0.1882, 19.1]],
  boxes: [0.1285, 0.3428, 0.4819, 0.6943],
  plankCol: [92, 96, 66], railCol: [[214, 198, 150], [186, 170, 126], [230, 216, 172], [244, 234, 200]], railPost: [170, 150, 110],
  groundA: [20, 16, 26], groundB: [16, 12, 22], road: [92, 96, 66], edge: [204, 188, 140], kerbA: [214, 198, 150], kerbB: [196, 180, 134],
  skyTop: [22, 24, 58], skyLow: [78, 80, 128], far: [56, 40, 84], cap: [120, 110, 160], near: [40, 28, 50] });
// (for now: the farm track with the other country tracks - its own cup comes as the new tracks fill in)
var TI = function (nm) { for (var q = 0; q < THEMES.length; q++) { if (THEMES[q].name === nm) { return q; } } return 0; };
CUPS.push({ name: "COUNTRY CUP", tracks: [COWBELL_IDX, BARNYARD_IDX, TI("AUTUMN ACRES"), TI("DIRT DERBY")], col: [190, 130, 60] });
CUPS.push({ name: "FROST CUP", tracks: [FROST_IDX, TI("PENGUIN PASS"), TI("SNOWBALL PASS"), TI("FROZEN BAY")], col: [120, 190, 250] });
CUPS.push({ name: "LAKE CUP", tracks: [TIMBER_IDX, TI("PIRATE COVE"), TI("GHOST WALK"), TI("BAYOU")], col: [200, 150, 90] });
