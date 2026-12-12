// ================================================================ MISSIONS
// Short challenges in the style of the DS missions: 8 per level, then a boss.
// Each one is a normal race or arena with its own goal, timer and things to
// hit (coins, gates, crates), ranked by how fast you do it. Saved on this device.
//
// type: coins | gates | smash | drift | rival | hits | nofall | balloons | boss
// star: [seconds for 3 stars, seconds for 2 stars] (any clear = 1 star)
var MISSION_LEVELS = [
  // Level 1, rebuilt the DS way: short and sharp (mostly a stretch of track, not a whole lap),
  // every mission a different job - gates, coins, boxes, star-crushing, a ledge, backing
  // out, a big coin trail, mini-turbos in one lap. (from / span: where the stretch starts and
  // how much of the lap it covers.)
  { name: "LEVEL 1", col: [120, 255, 200], missions: [
    { name: "GATE RUSH", goal: "DRIVE THROUGH 5 GATES IN ORDER", track: "MEADOW RING", type: "gates", n: 5, span: 0.45, time: 30, star: [16, 21], items: false },
    { name: "COIN TRAIL", goal: "GRAB ALL 15 COINS", track: "PEBBLE PARK", type: "coins", n: 15, span: 0.55, time: 25, star: [11, 15], items: false },
    { name: "BOX BREAKER", goal: "CATCH ALL 10 RUNAWAY ITEM BOXES", track: "SAVANNA RUN", type: "boxes", n: 10, flee: 72, time: 45, star: [27, 35], items: false, boxTurbo: true },
    { name: "CRAB CRUSH", goal: "GET STAR POWER + FLATTEN 6 CRABS", track: "CRAB BEACH", type: "critters", n: 6, span: 0.55, time: 30, star: [14, 19], items: false },
    { name: "LEDGE GATES", goal: "6 GATES RIGHT BY THE DROP", track: "SKY RINGWAY", type: "gates", n: 6, edge: true, span: 0.5, time: 35, star: [20, 26], items: false },
    { name: "BACK OUT", goal: "BACK OUT TO THE FLAG - BACKWARDS", track: "FAIRGROUND", type: "reverse", from: 0.3, span: 0.35, time: 35, star: [15, 21], items: false },
    { name: "COIN CHASE", goal: "GRAB ALL 20 COINS", track: "CANDY LANE", type: "coins", n: 20, span: 0.75, time: 40, star: [27, 33], items: false },
    { name: "TURBO TEST", goal: "4 MINI-TURBOS IN 1 LAP", track: "FIGURE EIGHT", type: "drift", n: 4, laps: 1, time: 45, star: [15, 22], items: false },
    { name: "KING CLAW", goal: "DEFEAT THE GIANT CRAB", track: "CRAB ISLAND", type: "boss", time: 150, star: [60, 95], items: true, battle: true, boss: 1,
      tip: ["BOMBS ON THE CORNER ISLANDS. SHALLOWS ARE SLOW", "+ SINKHOLES OPEN! BOOST-RAM IT: +1 BALLOON."],
      pool: { RED: 5, RED3: 3, TURBO: 3, TURBO3: 1 }, poolFar: { BOMB: 6, RED3: 2, TURBO3: 1 } }
  ] },
  { name: "LEVEL 2", col: [255, 170, 90], missions: [
    { name: "FAKE FIELD", goal: "BREAK 8 BOXES - DODGE THE FAKES", track: "CANYON RUSH", type: "boxes", n: 8, fakes: 5, span: 0.5, time: 30, star: [15, 21], items: false },
    { name: "ICE COINS", goal: "15 COINS WITHOUT HITTING A WALL", track: "GLACIER PASS", type: "coins", n: 15, noWall: true, rails: 23, span: 0.55, time: 35, star: [19, 25], items: false },
    { name: "SLIDING GATES", goal: "6 MOVING GATES IN ORDER", track: "CHERRY HILLS", type: "gates", n: 6, sway: 12, swaySpd: 1.0, span: 0.5, time: 35, star: [21, 27], items: false },
    { name: "RAINBOW RUN", goal: "15 COINS - DON'T FALL OFF", track: "COLOR ROAD", type: "coins", n: 15, noFall: true, pads: 5, padRuns: true, span: 0.6, time: 24, star: [17, 20], items: false },
    { name: "BACKWARD GATES", goal: "5 GATES - DRIVING BACKWARDS", track: "CASTLE ROAD", type: "gates", n: 5, back: true, from: 0.1, span: 0.3, time: 30, star: [11, 16], items: false },
    { name: "TOXIC DRIFT", goal: "5 MINI-TURBOS - DON'T HIT A WALL", track: "TOXIC WORKS", type: "drift", n: 5, noWall: true, rails: 26, time: 40, star: [12, 17], items: false },
    { name: "ORB DUEL", goal: "BEAT YOUR RIVAL - 3 ORBS, NO BOXES", track: "JUNGLE RUINS", type: "rival", laps: 1, cpus: 1, time: 90, star: [44, 50], items: false, give: "RED3" },
    { name: "TOP THREE", goal: "FINISH 1 LAP IN THE TOP 3", track: "BAYOU", type: "place", laps: 1, cpus: 7, place: 3, time: 100, star: [34, 40], items: true },
    { name: "MAGMA MOLE", goal: "DEFEAT THE MAGMA MOLE", track: "MOLE PIT", type: "boss", time: 170, star: [75, 115], items: true, battle: true, boss: 2,
      bossName: "MAGMA MOLE", hp: 10,
      tip: ["IT CAN'T DIG UNDER THE STEEL PLATES.", "LURE IT UP ONTO THE VENT TO COOL IT OFF!"],
      pool: { RED: 4, RED3: 3, BOMB: 3, TURBO: 2, TURBO3: 1 } }
  ] },
  { name: "LEVEL 3", col: [140, 200, 255], missions: [
    { name: "RUNAWAY FAKES", goal: "CATCH 10 BOXES - NOT THE FAKES", track: "DUSTY MINE", type: "boxes", n: 10, flee: 72, fakes: 4, time: 50, star: [30, 38], items: false, boxTurbo: true },
    { name: "SKY RINGS", goal: "TRICK THROUGH ALL 6 RINGS IN 2 LAPS", track: "COLOR ROAD", type: "rings", laps: 2, noFall: true, time: 72, star: [56, 64], items: false },
    { name: "BAMBOO GAUNTLET", goal: "8 MOVING GATES - DON'T HIT A WALL", track: "BAMBOO GROVE", type: "gates", n: 8, sway: 12, swaySpd: 1.4, noWall: true, rails: 27, span: 0.6, time: 40, star: [22, 28], items: false },
    { name: "STAR STAMPEDE", goal: "STAR POWER: FLATTEN 9 CRABS", track: "PIRATE COVE", type: "critters", n: 9, waves: [[0, -12, 12], [10, -10, 0], [-14, 14, 0], [8, -8]], crabSpd: 2.4, span: 0.75, time: 40, star: [22, 28], items: false },
    { name: "REVERSE RAID", goal: "10 COINS - DRIVING BACKWARDS", track: "MUSHROOM GROVE", type: "coins", n: 10, back: true, wave: 10, from: 0.1, span: 0.35, time: 30, star: [14, 19], items: false },
    { name: "NEON DRIFT", goal: "6 MINI-TURBOS IN 1 LAP - NO WALLS", track: "NEON NIGHT", type: "drift", n: 6, laps: 1, noWall: true, rails: 24, time: 50, star: [22, 29], items: false },
    { name: "ORBIT RUNS", goal: "15 COINS - DON'T FALL OFF", track: "ORBIT STATION", type: "coins", n: 15, noFall: true, pads: 5, padRuns: true, span: 0.6, time: 26, star: [20, 23], items: false },
    { name: "CHAMPION", goal: "WIN A 1 LAP RACE", track: "VOLCANO PEAK", type: "place", laps: 1, cpus: 7, place: 1, time: 100, star: [33, 40], items: true },
    { name: "STORM HAWK", goal: "DEFEAT THE STORM HAWK", track: "SKY NEST", type: "boss", time: 180, star: [80, 120], items: true, battle: true, boss: 3,
      bossName: "STORM HAWK", hp: 10,
      tip: ["HIT IT WHEN ITS BEAK IS STUCK AFTER A DIVE.", "MAKE IT DIVE AT A LIGHTNING ROD - ZAP!"],
      pool: { RED: 4, RED3: 3, BOMB: 3, TURBO: 2, TURBO3: 1 } }
  ] },
  // Level 4: everything at once, and a boss that's a shoving match on a ring over lava
  { name: "LEVEL 4", col: [255, 120, 200], missions: [
    { name: "DATA DASH", goal: "8 MOVING GATES - DON'T FALL", track: "DATA HIGHWAY", type: "gates", n: 8, sway: 12, swaySpd: 1.5, noFall: true, span: 0.6, time: 40, star: [23, 29], items: false },
    { name: "SNOW RUNAWAYS", goal: "CATCH 10 FAST BOXES - NOT THE FAKES", track: "SNOWBALL PASS", type: "boxes", n: 10, flee: 86, fakes: 3, time: 60, star: [46, 53], items: false, boxTurbo: true },
    { name: "FROZEN DRIFT", goal: "6 MINI-TURBOS IN 1 LAP - NO WALLS", track: "FROZEN BAY", type: "drift", n: 6, laps: 1, noWall: true, rails: 22, time: 50, star: [28, 32], items: false },
    { name: "HARBOR CRABS", goal: "STAR POWER: FLATTEN 10 FAST CRABS", track: "HARBOR BASE", type: "critters", n: 10, waves: [[0, -12, 12], [10, -10, 0], [-14, 14, 0], [8, -8, 0]], crabSpd: 3.2, span: 0.8, time: 40, star: [20, 26], items: false },
    { name: "ROOFTOP REVERSE", goal: "BACK TO THE FLAG - DON'T FALL", track: "ROOFTOP RUN", type: "reverse", from: 0.5, span: 0.4, noFall: true, time: 30, star: [16, 21], items: false },
    { name: "GHOST COINS", goal: "20 COINS - DON'T HIT A WALL", track: "GHOST WALK", type: "coins", n: 20, wave: 18, noWall: true, rails: 24, span: 0.75, time: 40, star: [24, 30], items: false },
    { name: "TURBO TRIO", goal: "BEAT 2 RIVALS - 3 TURBOS, NO BOXES", track: "CORAL COAST", type: "rival", laps: 1, cpus: 2, time: 90, star: [26, 31], items: false, give: "TURBO3" },
    { name: "LAVA PODIUM", goal: "TOP 2 IN 1 LAP - DON'T FALL", track: "LAVA KEEP", type: "place", laps: 1, cpus: 7, place: 2, noFall: true, time: 100, star: [29, 34], items: true },
    { name: "IRON BULL", goal: "PUSH THE BULL OFF THE RING 3 TIMES", track: "BULL RING", type: "boss", time: 150, star: [55, 90], items: true, battle: true, boss: 4,
      bossName: "IRON BULL", hp: 3,
      tip: ["IT CHARGES AT GO: ROCKET-START INTO IT (OR DODGE)!", "BOOSTS ONLY. IT TEETERS AFTER A MISSED CHARGE."],
      pool: { TURBO: 6, TURBO3: 3 } }
  ] },
  // Level 5: getting hit fails you, gates you reverse through, the boss is a race
  { name: "LEVEL 5", col: [255, 230, 90], missions: [
    { name: "PENGUIN PARADE", goal: "20 COINS - DON'T GET HIT", track: "PENGUIN PASS", type: "coins", n: 20, wave: 16, noHit: true, span: 0.8, time: 40, star: [26, 32], items: false },
    { name: "RUNWAY GATES", goal: "8 MOVING GATES - DON'T GET HIT", track: "RUNWAY RUSH", type: "gates", n: 8, sway: 12, swaySpd: 1.5, noHit: true, span: 0.7, time: 40, star: [26, 32], items: false },
    { name: "MUD RINGS", goal: "TRICK THROUGH ALL 6 RINGS IN 2 LAPS", track: "DIRT DERBY", type: "rings", laps: 2, lanes: [-13, 13, 0, 13, -13, 0], noFall: true, time: 95, star: [74, 84], items: false },
    { name: "GRID RAID", goal: "CATCH 10 BOXES - NO FAKES, NO FALLING", track: "LIGHT GRID", type: "boxes", n: 10, flee: 88, fakes: 4, noFall: true, time: 60, star: [40, 48], items: false, boxTurbo: true },
    { name: "ICE CRABS", goal: "STAR POWER: FLATTEN 12 CRABS", track: "AURORA TUNDRA", type: "critters", n: 12, waves: [[0, -12, 12, 6], [10, -10, 0, -6], [-14, 14, 0, 8], [8, -8, 0, 12]], crabSpd: 3.6, span: 0.85, time: 45, star: [26, 33], items: false },
    { name: "TEMPLE REVERSE", goal: "6 MOVING GATES - BACKWARDS", track: "TEMPLE GARDEN", type: "gates", n: 6, back: true, sway: 10, swaySpd: 1.0, from: 0.05, span: 0.3, time: 35, star: [16, 22], items: false },
    { name: "KERNEL DRIFT", goal: "7 MINI-TURBOS IN 1 LAP - NO WALLS", track: "KERNEL PANIC", type: "drift", n: 7, laps: 1, noWall: true, rails: 25, noFall: true, time: 50, star: [26, 32], items: false },
    { name: "RAIN KING", goal: "WIN A 1 LAP RACE - DON'T FALL", track: "RAINY RIDGE", type: "place", laps: 1, cpus: 7, place: 1, noFall: true, time: 100, star: [34, 40], items: true },
    { name: "GEAR GRINDER", goal: "BEAT THE GEAR GRINDER IN A 2 LAP RACE", track: "MOON BASE", type: "chase", laps: 2, time: 200, star: [60, 70], items: true, bossName: "GEAR GRINDER",
      tip: ["IT DROPS BOMBS BEHIND IT. ORBS STOP IT DEAD,", "AND A BOOSTED RAM SPINS IT OUT. THEN GET PAST!"],
      pool: { RED: 5, RED3: 3, TURBO: 3, TURBO3: 1 } }
  ] }
];
function missionDef(lv, i) { var L = MISSION_LEVELS[lv]; return L && L.missions[i]; }
function missionKey(lv, i) { return (lv + 1) + "-" + (i === 8 ? "B" : i + 1); }
function missionSaveLoad() { try { return JSON.parse(localStorage.getItem("pkgp_missions")) || {}; } catch (e) { return {}; } }
function missionSave(S) { try { localStorage.setItem("pkgp_missions", JSON.stringify(S)); } catch (e) { } }
function missionOpen(lv, i) {                         // the next one opens when you clear the one before; the boss after all 8
  if (TEST_UNLOCKS) { return true; }
  var S = missionSaveLoad();
  if (i === 8) { for (var j = 0; j < 8; j++) { if (!S[missionKey(lv, j)]) { return false; } } return true; }
  if (i === 0) { return lv === 0 || !!S[missionKey(lv - 1, 8)]; }   // a new level opens when you beat the last boss
  return !!S[missionKey(lv, i - 1)];
}
function themeByName(n) { for (var i = 0; i < THEMES.length; i++) { if (THEMES[i].name === n) { return i; } } return 0; }

// what to do, in a line or two, on the briefing screen
var MISSION_TIP = {
  coins: ["DRIVE INTO THE COINS ON THE TRACK.", "ONLY A FEW SPARE - DON'T MISS MANY!"],
  gates: ["STEER THROUGH THE SMALL BLUE ARCH.", "THEY'RE NOT ALWAYS IN THE MIDDLE."],
  smash: ["YOU GET A RED ORB EVERY TIME YOU FIRE ONE.", "SHOOT THEM - RAMMING ONE STOPS YOU DEAD."],
  drift: ["HOLD DRIFT INTO A BEND TILL THE SPARKS", "CHANGE COLOUR, THEN LET GO."],
  rival: ["ONE LAP AGAINST ONE FAST KART.", "CROSS THE LINE FIRST."],
  hits: ["YOU GET TRIPLE RED ORBS, OVER AND OVER.", "FIRE THEM AT THE OTHER KARTS."],
  nofall: ["ONE LAP OF A ROAD IN THE SKY.", "FALL OFF ONCE AND IT'S OVER."],
  balloons: ["POP OTHER KARTS' BALLOONS WITH ITEMS", "OR BOOSTED RAMS. KEEP YOURS!"],
  boss: ["ITEM BOXES GIVE ORBS, BOMBS + TURBOS HERE.", "BOMBS DO DOUBLE DAMAGE. IT CAN JUMP GAPS!"],
  reverse: ["YOU START FACING THE WRONG WAY.", "GAS REVERSES. STEERING IS BACKWARDS - GOOD LUCK!"],
  place: ["ONE LAP WITH A FULL PACK.", "CROSS THE LINE IN THE PLACE YOU NEED."],
  boxes: ["THE BOXES DRIVE ROUND THE TRACK!", "EACH ONE GIVES A TURBO - USE IT TO CATCH THE NEXT."],
  critters: ["STAR BOXES GIVE STAR POWER - USE IT, THEN", "DRIVE INTO THE CRABS. WITHOUT IT THEY SPIN YOU."],
  tricks: ["IN THE AIR OFF A RAMP, PRESS HOP", "TO DO A TRICK. LAND IT FOR A BOOST!"]
};
// ---- sprites
// rank stars (the font's * looked like a gingerbread man)
var STAR_ROWS = [".....O.....", "....OYO....", "....OYO....", "OOOOYWYOOOO", "OYYYYWYYYYO", ".OYYWWWYYO.", "..OYYYYYO..", "..OYYOYYO..", ".OYYO.OYYO.", ".OYO...OYO.", ".OO.....OO."];
var STAR_ON = sprite(STAR_ROWS, { O: [150, 90, 10], Y: [255, 214, 50], W: [255, 250, 200] });
var STAR_OFF = sprite(STAR_ROWS, { O: [40, 40, 60], Y: [70, 70, 100], W: [90, 90, 120] });
function drawStar(cx, top, sc, on) { blit(on ? STAR_ON : STAR_OFF, cx, top + 11 * sc, sc, false, 0); }
var M_COIN = sprite(["..YYYY..", ".YWYYYO.", "YWYYYYOO", "YWYOOYOO", "YYYOOYOO", "YYYYYYOO", ".YYYYOO.", "..OOOO.."],
  { Y: [255, 214, 60], W: [255, 250, 200], O: [200, 130, 20] });
var M_CRATE = sprite(["BBBBBBBBBB", "BLLLLLLLLB", "BLDLLLLDLB", "BLLDLLDLLB", "BLLLDDLLLB", "BLLLDDLLLB", "BLLDLLDLLB", "BLDLLLLDLB", "BLLLLLLLLB", "BBBBBBBBBB"],
  { B: [90, 56, 28], L: [196, 140, 72], D: [130, 86, 40] });
function gateSprite(c, c2) {                             // an arch over the road: two posts and a banner
  var rows = [], w = 40, h = 22;
  for (var y = 0; y < h; y++) {
    var r = "";
    for (var x = 0; x < w; x++) {
      var post = x < 3 || x >= w - 3, band = y < 6;
      r += band ? (y === 0 || y === 5 ? "D" : ((x >> 2) + (y >> 1)) & 1 ? "A" : "B") : post ? (x === 1 || x === w - 2 ? "L" : "D") : ".";
    }
    rows.push(r);
  }
  return sprite(rows, { A: c, B: c2, D: shade(c, 0.55), L: mix(c, [255, 255, 255], 0.5) });
}
var GATE_W = 20;                                          // world width of a gate (the road is 60)
var M_GATE_NEXT = gateSprite([80, 240, 255], [255, 255, 255]), M_GATE_LATER = gateSprite([110, 110, 150], [70, 70, 100]);
var M_BUBBLE = sprite(["..CCC..", ".CWWCC.", "CWCCCCC", "CCCCCCC", "CCCCCCC", ".CCCCC.", "..CCC.."],
  { C: [120, 200, 255], W: [255, 255, 255] });
// KING CLAW: a giant red mech crab (two poses: claws up / claws down)
var CRAB_ROWS_A = [
  "..KK..................KK..", ".KRRK................KRRK.", "KRRRRK..............KRRRRK", "KRW.RK..............KR.WRK",
  "KRRRRK....K....K....KRRRRK", ".KRRK.....K....K.....KRRK.", "..KRK....KWK..KWK....KRK..", "...KRK...KEK..KEK...KRK...",
  "....KRKKKKKKKKKKKKKKKRK....", ".....KRRRRRRRRRRRRRRRRK...", "....KRRWWRRRRRRRRRRRRRRK..", "....KRRRRRRYYRRYYRRRRRRK..",
  "....KRRRRRRRRRRRRRRRRRDK..", ".....KDRRRRRRRRRRRRRRDK...", "......KDDDDDDDDDDDDDDK....", ".....KDK.KDK...KDK.KDK....",
  "....KDK..KDK...KDK..KDK...", "...KK....KK.....KK...KK..."];
var CRAB_LEGS = [                                         // the legs scuttling: standing, then each pair of legs stepping in turn
  null,
  ["....KDK..KDK...KDK.KDK....", "...KDK...KDK...KDK..KDK...", "..KK.....KK.....KK...KK...", ".........................."],
  [".....KDK.KDK...KDK..KDK...", ".....KDK..KDK...KDK..KDK..", ".....KK...KK.....KK....KK.", ".........................."]];
function crabSprite(flash, up, leg) {
  var rows = CRAB_ROWS_A.map(function (r) { return (r + "..........").slice(0, 26); });
  if (leg) { rows = rows.slice(0, 15).concat(CRAB_LEGS[leg].slice(0, 3)); }
  if (!up) {                                              // claws snapping shut (the whole crab still there - it used to just lose its claw tips)
    rows = rows.slice();
    rows[0] = ".........................."; rows[1] = "..KK..................KK.."; rows[2] = ".KRRK................KRRK.";
    rows[3] = "KRWRRK..............KRRWRK";
  }
  var p = flash ? { K: [255, 255, 255], R: [255, 255, 255], W: [255, 255, 255], D: [255, 220, 220], E: [255, 255, 255], Y: [255, 255, 255] } :
    { K: [40, 14, 14], R: [220, 50, 40], W: [255, 200, 190], D: [150, 30, 30], E: [20, 20, 20], Y: [255, 210, 60] };
  return sprite(rows, p);
}
var M_CRAB = [crabSprite(false, true), crabSprite(false, false), crabSprite(true, true)];
var M_CRAB_WALK = [1, 2].map(function (l) { return [crabSprite(false, true, l), crabSprite(false, false, l)]; });

// IRON BULL: a big iron bull, head down (two leg poses; white for a hit)
var BULL_ROWS = [
  "....HH..............HH....", "...HHK..............KHH...", "...HK....KKKKKKKK....KH...", "...HK..KKGGGGGGGGKK..KH...",
  "....HKKGGGGGGGGGGGGKKH....", ".....KGGLGGGGGGGGLGGK.....", "....KGGGEEGGGGGGEEGGGK....", "....KGGGEEGGGGGGEEGGGK....",
  "....KGGGGGGGGGGGGGGGGK....", ".....KGGGGDDDDDDGGGGK.....", "......KGGDNKDDKNDGGK......", "......KGGDDDYYDDDGGK......",
  ".....KGGGGDYDDYDGGGGK.....", "....KGGGGGDDYYDDGGGGGK....", "....KGGGGGGGGGGGGGGGGK....", "....KDDK.KBBK.KBBK.KDDK....",
  "....KDDK.KBBK.KBBK.KDDK....", "....KKKK.KKKK.KKKK.KKKK...."];
var BULL_LEGS = [["...KDDK..KBBK.KBBK.KDDK...", "..KDDK...KBBK.KKKK..KDDK..", "..KKKK...KKKK........KKKK.."],
                 [".....KDDKBBK..KBBKDDK.....", ".....KDDKKKK..KBBKDDK.....", ".....KKKK......KKKKKK....."]];
function bullSprite(flash, leg, hot) {
  var rows = BULL_ROWS.map(function (r) { return (r + "..........").slice(0, 26); });
  if (leg) { rows = rows.slice(0, 15).concat(BULL_LEGS[leg - 1]); }
  var p = flash ? { B: [230, 230, 230], K: [255, 255, 255], G: [255, 255, 255], L: [255, 255, 255], H: [255, 255, 255], E: [255, 255, 255], D: [255, 220, 220], N: [255, 255, 255], Y: [255, 255, 255] } :
    { B: [50, 52, 62], K: [24, 24, 30], G: hot ? [150, 90, 80] : [110, 116, 130], L: [190, 196, 210], H: [240, 230, 200], E: hot ? [255, 230, 80] : [255, 60, 40], D: [70, 74, 86], N: [20, 20, 24], Y: [255, 200, 60] };
  return sprite(rows, p);
}
var M_BULL = [bullSprite(false, 0), bullSprite(false, 1), bullSprite(false, 2), bullSprite(true, 0), bullSprite(false, 0, true)];
var M_BULL_CROP = [null];                                    // the top k rows: sinking into the lava, glowing
(function () {
  var rows0 = BULL_ROWS.map(function (r) { return (r + "..........").slice(0, 26); }).slice(0, 15).concat(BULL_LEGS[0].map(function (r) { return (r + "..........").slice(0, 26); }));
  for (var k = 1; k <= rows0.length; k++) {
    M_BULL_CROP.push(sprite(rows0.slice(0, k), { B: [120, 60, 50], K: [40, 16, 14], G: [170, 90, 70], L: [230, 160, 120], H: [255, 220, 160], E: [255, 230, 80], D: [110, 50, 40], N: [20, 20, 24], Y: [255, 200, 60] }));
  }
})();

// GEAR GRINDER: a big iron wheel with an angry face in the hub
function wheelSprite(fr, flash) {
  var R0 = 12, rows = [];
  for (var y = 0; y < 26; y++) {
    var r = "";
    for (var x = 0; x < 26; x++) {
      var dx = x - 12.5, dy = y - 12.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), c = ".";
      if (d < R0 + 0.6) {
        if (d > R0 - 0.6) { c = "K"; }
        else if (d > R0 - 3) { c = (Math.floor((a + fr * 0.26) / (Math.PI / 8)) & 1) ? "T" : "D"; }   // the tread, turning
        else if (d > R0 - 3.8) { c = "K"; }
        else if (d > 5.5) { c = (Math.abs(((a + fr * 0.4) * 3 / Math.PI) % 1 - 0.5) < 0.12) ? "S" : "G"; }   // the spokes
        else { c = "Y"; }
      }
      r += c;
    }
    rows.push(r);
  }
  var face = [[10, 10, "E"], [15, 10, "E"], [10, 11, "E"], [15, 11, "E"],
              [8, 8, "K"], [9, 8, "K"], [10, 9, "K"], [11, 9, "K"], [14, 9, "K"], [15, 9, "K"], [16, 8, "K"], [17, 8, "K"],   // scowling brows
              [10, 15, "K"], [11, 14, "K"], [12, 14, "K"], [13, 14, "K"], [14, 14, "K"], [15, 15, "K"]];                      // a frown
  face.forEach(function (f) { rows[f[1]] = rows[f[1]].slice(0, f[0]) + f[2] + rows[f[1]].slice(f[0] + 1); });
  var p = flash ? { K: [255, 255, 255], T: [255, 255, 255], D: [230, 230, 230], G: [255, 255, 255], S: [255, 255, 255], Y: [255, 255, 255], E: [255, 255, 255] } :
    { K: [20, 20, 28], T: [70, 72, 90], D: [44, 46, 60], G: [150, 156, 176], S: [230, 140, 60], Y: [255, 220, 60], E: [255, 60, 40] };
  return sprite(rows, p);
}
var M_WHEEL = [0, 1, 2, 3].map(function (f) { return wheelSprite(f, false); }).concat([wheelSprite(0, true)]);

// MAGMA MOLE: a big rock mole with glowing cracks; a dirt mound when it's dug in; fireballs
var MOLE_ROWS = [
  "..........KKKKKK..........", "........KKBBBBBBKK........", ".......KBBOBBBBOBBK.......", "......KBBBBOBBOBBBBK......",
  "......KBWEBBBBBBWEBK......", "..KK..KBBBBBPPBBBBBK..KK..", ".KCCK.KBBBBPPPPBBBBK.KCCK.", ".KCCCKKBBBBBPPBBBBBKKCCCK.",
  "..KCCKBBOBBBBBBBBOBBKCCK..", "...KKBBBBOOBBBBOOBBBBKK...", "....KBLBBBBOBBOBBBBLBK....", "....KBLLBBBBYYBBBBLLBK....",
  "....KBBLBBBOYYOBBBLBBK....", ".....KBBBBBBOOBBBBBBK.....", "......KKBBBBBBBBBBKK......", ".....KLLKKKKKKKKKKLLK.....",
  "....KLLK..........KLLK....", "....KKK............KKK...."];
function moleSprite(flash) {
  var p = flash ? { K: [255, 255, 255], B: [255, 255, 255], L: [255, 255, 255], O: [255, 240, 200], Y: [255, 255, 255], P: [255, 255, 255], W: [255, 255, 255], E: [255, 255, 255], C: [255, 255, 255] } :
    { K: [30, 16, 14], B: [92, 60, 52], L: [140, 100, 82], O: [255, 130, 30], Y: [255, 230, 100], P: [255, 150, 170], W: [255, 240, 220], E: [10, 10, 10], C: [235, 225, 200] };
  return sprite(MOLE_ROWS.map(function (r) { return (r + "..........").slice(0, 26); }), p);
}
var M_MOLE = [moleSprite(false), moleSprite(true)];
var M_MOLE_COOL = sprite(MOLE_ROWS.map(function (r) { return (r + "..........").slice(0, 26); }),   // cooled off: grey rock, cracks gone dark
  { K: [30, 30, 40], B: [96, 100, 112], L: [140, 146, 160], O: [70, 74, 90], Y: [120, 130, 150], P: [200, 160, 180], W: [255, 240, 220], E: [10, 10, 10], C: [235, 225, 200] });
var M_MOLE_CROP = [null];                                    // the top k rows: the rest is under the ground
(function () {
  var p = { K: [30, 16, 14], B: [92, 60, 52], L: [140, 100, 82], O: [255, 130, 30], Y: [255, 230, 100], P: [255, 150, 170], W: [255, 240, 220], E: [10, 10, 10], C: [235, 225, 200] };
  var rows = MOLE_ROWS.map(function (r) { return (r + "..........").slice(0, 26); });
  for (var k = 1; k <= rows.length; k++) { M_MOLE_CROP.push(sprite(rows.slice(0, k), p)); }
})();
var M_HOLE = sprite(["....RRRRRRRR....", "..RRDDDDDDDDRR..", ".RDDKKKKKKKKDDR.", "RDKKKKKKKKKKKKDR", ".RDDKKKKKKKKDDR.", "..RRDDDDDDDDRR..", "....RRRRRRRR...."],
  { R: [130, 90, 60], D: [70, 44, 30], K: [24, 12, 10] });
var M_MOUND2 = sprite(["....KKKK....", "..KKLOOLKK..", ".KLLBOYBLLK.", "KLBOLBLOBLLK", "KKKKKKKKKKKK"],
  { K: [50, 30, 24], L: [130, 90, 60], B: [90, 60, 40], O: [255, 130, 30], Y: [255, 230, 100] });
// the STORM HAWK: wings up / wings down (mirrored halves), and a feather
function hawkSprite(halves, flash) {
  var p = flash ? { K: [255, 255, 255], B: [255, 255, 255], L: [255, 255, 255], W: [255, 255, 255], E: [255, 255, 255], Y: [255, 255, 255] } :
    { K: [24, 28, 44], B: [72, 88, 128], L: [255, 230, 90], W: [240, 244, 255], E: [16, 16, 20], Y: [255, 190, 40] };
  return sprite(halves.map(function (r) { return r + r.split("").reverse().join(""); }), p);
}
var HAWK_UP = ["KK.............", "KBK............", "KBBKK..........", ".KBBBKK....KKKK", ".KBLBBBKK.KWWWW", "..KBLLBBBKKWWEW",
  "..KBBLLBBBBKWWY", "...KBBBBBBBBKBY", "...KKBBBBBBBBBB", ".....KKKBBBBBBB", "........KKBBBBB", "..........KKBYK", "............KKK"];
var HAWK_DN = ["...............", "...........KKKK", "..........KWWWW", "..........KWWEW", ".KKKKKKKKKBWWWY", "KBBBBLLLBBBKBBY",
  "KBBBLLLBBBBBBBB", ".KBBBBBBBBBBBBB", "..KBBBBKKBBBBBB", "..KBBKK..KKBBBB", "..KBK......KBBB", "..KK.......KKBY", "............KKK"];
var M_HAWK = [hawkSprite(HAWK_UP), hawkSprite(HAWK_DN), hawkSprite(HAWK_DN, true)];
var M_FEATHER = sprite(["..K", ".KB", "KBW", "KBK", "BK.", "K.."], { K: [24, 28, 44], B: [72, 88, 128], W: [240, 244, 255] });
var M_CRAB_S = [sprite(["K.......K", "RK.....KR", ".RKRRRKR.", "..RWRWR..", ".RRRRRRR.", "K.R.R.R.K"],
                         { K: [60, 10, 10], R: [230, 60, 40], W: [255, 255, 255] }),
                  sprite([".........", "KK.....KK", ".RKRRRKR.", "..RWRWR..", ".RRRRRRR.", ".KR.R.RK."],
                         { K: [60, 10, 10], R: [230, 60, 40], W: [255, 255, 255] })];
var M_CRAB_UP = sprite(["K.R.R.R.K", ".RRRRRRR.", "..RWRWR..", ".RKRRRKR.", "RK.....KR", "K.......K"],
                       { K: [60, 10, 10], R: [230, 60, 40], W: [255, 255, 255] });   // upside down, legs in the air
var M_MOUND = sprite(["....KKKK....", "..KKLLLLKK..", ".KLLBLLBLLK.", "KLBLLBLLBLLK", "KKKKKKKKKKKK"],
  { K: [50, 30, 24], L: [130, 90, 60], B: [90, 60, 40] });
var M_FIRE = sprite(["..OOO..", ".OYYYO.", "OYWWYYO", "OYWYYYO", "OYYYYRO", ".ORRRO.", "..OOO.."],
  { O: [200, 60, 20], Y: [255, 200, 60], W: [255, 255, 220], R: [255, 120, 30] });

// ---- setting up a mission race (called from the Race constructor)
function missionSetup(rc) {
  var M = rc.mission;
  LAPS = M.laps || 99;                                      // (99: no finish line, the goal ends it)
  if (M.items === false) { rc.noItems = true; }
  if (M.battle) { rc.timeLimit = M.time || 999; }
  if (M.from) {                                            // a stretch part-way round: you start there
    var tr0 = rc.track, j0 = Math.floor(M.from * tr0.N) % tr0.N;
    rc.humans.forEach(function (k) { k.x = tr0.px[j0]; k.y = tr0.py[j0]; k.heading = tr0.ang[j0]; k.absIdx = j0; });
  }
  if (missionBack(M)) { rc.humans.forEach(function (k) { k.heading = wrap(k.heading + Math.PI); k.v = 0; }); }   // facing the wrong way on the grid, from the start
  if (M.type === "boss" || M.type === "balloons") {
    rc.humans.forEach(function (k) { k.balloons = 3; k.spares = 0; k.balFrom = (k.balFrom || "a").charAt(0).repeat(3); });
  }
  var A = rc.track.theme.arena;
  if (M.type === "boss" && A) {                            // face the middle of the arena
    rc.humans.forEach(function (k) { if (Math.hypot(A.cx - k.x, A.cy - k.y) > 20) { k.heading = Math.atan2(A.cy - k.y, A.cx - k.x); } });
  }
  if (M.type === "rival") {                                 // a tough rival
    rc.karts.forEach(function (k) { if (k.ai) { k.skill = Math.min(0.985, 0.97 * rc.ccMul); } });
  }
}
function boxRun(S, tr, dt) {                                  // runaway item boxes: driving round the lap, a bit slower than you
  var N = tr.N;
  S.objs.forEach(function (o) {
    if (o.k !== "ibox") { return; }
    var jj = Math.floor(o.fj) % N;
    var seg = Math.max(1, Math.hypot(tr.px[(jj + 1) % N] - tr.px[jj], tr.py[(jj + 1) % N] - tr.py[jj]));
    o.fj = (o.fj + o.spd * dt / seg) % N; o.j = Math.floor(o.fj) % N; o.moved = true;
    var sj = o.j, sj2 = (sj + 1) % N, su2 = o.fj - Math.floor(o.fj);             // where that is: smoothly between track points
    var ctx = tr.tx[sj] + (tr.tx[sj2] - tr.tx[sj]) * su2, cty = tr.ty[sj] + (tr.ty[sj2] - tr.ty[sj]) * su2;
    o.x = tr.px[sj] + (tr.px[sj2] - tr.px[sj]) * su2 - cty * o.lane; o.y = tr.py[sj] + (tr.py[sj2] - tr.py[sj]) * su2 + ctx * o.lane;
  });
}
function tr0x(o, lane) { return o.x - o.ty * (lane - o.lane); }   // a point across the road from a ring's centre
function tr0y(o, lane) { return o.y + o.tx * (lane - o.lane); }
function missionBack(M) { return !!M && (M.type === "reverse" || !!M.back); }   // driven backwards (camera turned round)
function span2(M) { return M.span || 1; }
// ---- state, made on the first tick (once the track coins etc. exist)
function missionInit(rc) {
  var M = rc.mission, tr = rc.track, N = tr.N, S = { t: 0, n: 0, objs: [], done: false, fails: 0, dirt: [], holes: [], fx: [], shards: [] }, h = rc.humans[0], i;
  rc.ms = S;
  var busy = function (j) {                                // on / near a jump, a ramp or a gap: you'd be in the air
    var q, dj;
    for (q = 0; q < tr.jumps.length; q++) {
      dj = ((j - tr.jumps[q].j0) % N + N) % N;
      if (dj < tr.jumps[q].len / 4 + 45 || dj > N - 15) { return true; }
    }
    for (q = 0; q < tr.ramps.length; q++) {
      dj = ((j - tr.ramps[q]) % N + N) % N;
      if (dj < 60 || dj > N - 15) { return true; }
    }
    var su = tr.surface(tr.px[j], tr.py[j]);
    return su === K_RAMP || su === K_PAD || su === K_VOID || inRanges(j / N, tr.theme.gaps);
  };
  var from = M.from || 0, span = M.span || 1;               // (a stretch of the track: f runs along it)
  S.busy = busy; S.walls0 = h.wallHits || 0;
  if (M.rails) {                                            // "don't hit a wall": low barriers narrow the road (the whole stretch)
    S.rails = []; S.railOn = new Uint8Array(N);
    var r0 = Math.floor((M.from || 0) * N), r1 = r0 + Math.floor((M.span || 1) * N);
    for (var rj = r0; rj < r1; rj += 3) {
      var ra = ((rj % N) + N) % N, rb = ((rj + 3) % N + N) % N;
      if (busy(ra)) { continue; }
      for (var rs = -1; rs <= 1; rs += 2) {
        S.rails.push({ k: "rail", x0: tr.px[ra] - tr.ty[ra] * M.rails * rs, y0: tr.py[ra] + tr.tx[ra] * M.rails * rs,
                       x1: tr.px[rb] - tr.ty[rb] * M.rails * rs, y1: tr.py[rb] + tr.tx[rb] * M.rails * rs, c: ((rj / 3) | 0) % 2 });
      }
      S.railOn[ra] = S.railOn[(ra + 1) % N] = S.railOn[(ra + 2) % N] = 1;
    }
  }
  if (M.pads && M.type !== "coins") {                       // boost pads put down for this mission
    S.pads = [];
    for (var pq = 0; pq < M.pads; pq++) {
      var pl = [14, -14, 0, 16, -16, 8, -8][pq % 7], pp = null, pf = 0.12 + pq * 0.8 / M.pads;
      var pj = ((Math.floor(((M.from || 0) + pf * (M.span || 1)) * N) % N) + N) % N, pt = 0;
      while (busy(pj) && pt++ < N / 6) { pj = (pj + 3) % N; }
      S.pads.push({ k: "mpad", x: tr.px[pj] - tr.ty[pj] * pl, y: tr.py[pj] + tr.tx[pj] * pl, tx: tr.tx[pj], ty: tr.ty[pj] });
    }
  }
  var at = function (f, lane) {
    var j = ((Math.floor((from + f * span) * N) % N) + N) % N, tries = 0;
    while (busy(j) && tries++ < N / 6) { j = (j + 3) % N; }    // move it on to clear road
    return [tr.px[j] - tr.ty[j] * lane, tr.py[j] + tr.tx[j] * lane, j];
  };
  if (M.from !== undefined && M.type === "reverse") {      // the flag you're backing out to
    var fj = ((Math.floor((from + span) * N) % N) + N) % N;
    S.flag = { k: "flag", x: tr.px[fj], y: tr.py[fj], tx: tr.tx[fj], ty: tr.ty[fj] }; S.objs.push(S.flag);
    S.goalIdx = h.absIdx + Math.floor(span * N);
  }
  if (M.type === "coins") {                                 // lines of coins round the lap, weaving side to side
    rc.coinList = [];
    // evenly along the road you can drive on: the stretch from 15% in, leaving out jumps, ramps and gaps
    var okJ = [], q0 = Math.floor((from + 0.15 * span) * N), q1 = Math.floor((from + 0.97 * span) * N);
    for (var qj = q0; qj < q1; qj++) { var qm = ((qj % N) + N) % N; if (!busy(qm)) { okJ.push(qm); } }
    if (!okJ.length) { okJ = [Math.floor(from * N) % N]; }
    for (i = 0; i < M.n; i++) {                              // exactly as many as you need: miss one, go round again
      // a smooth snake you can follow: each coin only a little to the side of the last
      // (they used to swing across the road coin to coin - on a bend two looked side by side)
      var lane = Math.sin(i * 0.42) * (M.wave !== undefined ? M.wave : 15);
      if (M.rails) { lane = Math.max(-(M.rails - 9), Math.min(M.rails - 9, lane)); }
      var cj2 = okJ[Math.min(okJ.length - 1, Math.floor((i + 0.5) / M.n * okJ.length))];
      var c = [tr.px[cj2] - tr.ty[cj2] * lane, tr.py[cj2] + tr.tx[cj2] * lane, cj2];
      if (tr.surface(c[0], c[1]) !== K_VOID) { S.objs.push({ k: "coin", x: c[0], y: c[1], j: c[2] }); }
    }
    if (M.padRuns) {                                       // boost-pad runs: a pad, then a straight line of coins in its lane - the boost carries you through them
      S.objs = []; S.pads = [];
      var walk = function (j, d) { var g2 = 0; while (g2 < d) { var nj = (j + 1) % N; g2 += Math.hypot(tr.px[nj] - tr.px[j], tr.py[nj] - tr.py[j]); j = nj; } return j; };
      var nG = Math.ceil(M.n / 3), LN2 = [16, -16, 0, 18, -18][0];
      for (var gq = 0; gq < nG; gq++) {
        var gl3 = [18, -18, 0, -19, 19][gq % 5], gk = Math.floor((gq + 0.2) / nG * okJ.length), gj = okJ[gk];
        var runOK = function (j) { var e = walk(j, 74), q = j; while (q !== e) { if (busy(q)) { return false; } q = (q + 1) % N; } return true; };
        while (gk < okJ.length - 1 && !runOK(gj)) { gj = okJ[++gk]; }      // the whole run on solid road (not across a gap)
        S.pads.push({ k: "mpad", x: tr.px[gj] - tr.ty[gj] * gl3, y: tr.py[gj] + tr.tx[gj] * gl3, tx: tr.tx[gj], ty: tr.ty[gj] });
        for (var cq3 = 0; cq3 < 3 && S.objs.length < M.n; cq3++) {
          var cj3 = walk(gj, 24 + cq3 * 22);
          S.objs.push({ k: "coin", x: tr.px[cj3] - tr.ty[cj3] * gl3, y: tr.py[cj3] + tr.tx[cj3] * gl3, j: cj3 });
        }
      }
    } else if (M.pads) {                                   // boost pads lined up with coins: hit the pad, it fires you straight into the coin
      S.pads = [];
      var cs = S.objs.filter(function (o) { return o.k === "coin"; });
      for (var pq = 0; pq < M.pads && cs.length; pq++) {
        var co = cs[Math.min(cs.length - 1, Math.floor((pq + 0.5) / M.pads * cs.length))], cjj = co.j, back = 0, pj = cjj;
        while (back < 38) {                                  // ~38 back down the road from the coin...
          var pm = (pj - 1 + N) % N; back += Math.hypot(tr.px[pj] - tr.px[pm], tr.py[pj] - tr.py[pm]); pj = pm;
        }
        if (busy(pj)) { continue; }
        var cl = (co.x - tr.px[cjj]) * -tr.ty[cjj] + (co.y - tr.py[cjj]) * tr.tx[cjj];   // ...in the coin's lane
        S.pads.push({ k: "mpad", x: tr.px[pj] - tr.ty[pj] * cl, y: tr.py[pj] + tr.tx[pj] * cl, tx: tr.tx[pj], ty: tr.ty[pj] });
      }
    }
  } else if (M.type === "boxes") {                          // item boxes along the stretch, swaying side to side on later levels
    for (i = 0; i < M.n; i++) {
      var bl = [0, 12, -12, 6, -8, 14, -14, 4, 10, -6][i % 10], bx = at(0.08 + i * 0.86 / M.n, bl);
      if (M.flee) { bx = at(i === 0 ? 0.012 : 0.04 + i * 0.4 / M.n, bl); }    // the first one sits just ahead of you on the grid
      S.objs.push({ k: "ibox", x: bx[0], y: bx[1], j: bx[2], fj: bx[2], lane: bl, sway: M.sway || 0, ph: i * 1.7, spd: M.flee ? M.flee - (i % 3) * 4 : 0 });
    }
    (M.fakes || 0) && (function () {                         // decoys: hit one and that's it
      for (var q = 0; q < M.fakes; q++) {
        var fl = [10, -10, 16, -16][q % 4], fb2 = at(0.12 + q * 0.8 / M.fakes, fl);
        var tooNear = function (p) { return S.objs.some(function (o) { return Math.hypot(o.x - p[0], o.y - p[1]) < 22; }); };
        if (tooNear(fb2)) { fl = -fl; fb2 = at(0.12 + q * 0.8 / M.fakes, fl); }      // not right on top of a real one
        if (tooNear(fb2)) { continue; }
        S.objs.push({ k: "ibox", fake: true, x: fb2[0], y: fb2[1], j: fb2[2], fj: fb2[2], lane: fl, sway: 0, ph: 0, spd: M.flee ? M.flee - 6 : 0 });
      }
    })();
  } else if (M.type === "chase") {                          // the race boss: a giant wheel rolling the lap, a little ahead of you on the grid
    var w0 = (Math.floor(h.absIdx) + 12);
    S.wheel = { k: "wheel", s: w0, x: 0, y: 0, z: 0, lane: 0, stun: 0, spinA: 0, bombT: 3, inv: 0, ang: 0 };
    S.objs.push(S.wheel); S.mines = [];
    wheelPlace(S.wheel, tr);
  } else if (M.type === "rings") {                          // rings hanging in the air over every gap jump: fly through each one, mid-trick
    var gps = (tr.theme.gaps || []).slice().sort(function (a2, b2) { return a2[0] - b2[0]; }), RL = M.lanes || [-14, 14, 0, 14, -14, 0], rn = 0;
    for (var lp = 0; lp < (M.laps || 1); lp++) {
      gps.forEach(function (gp) {
        var gL = Math.round((gp[1] - gp[0]) * N), rj = (Math.floor(gp[0] * N) + Math.round(gL * 0.67)) % N, ln = RL[rn % RL.length];   // at the top of the jump (a longer gap: a higher jump)
        S.objs.push({ k: "ring", n: rn++, j: rj, abs: lp * N + rj, lane: ln, z: Math.max(12, 21 + (gL - 10) * 2.75), x: tr.px[rj] - tr.ty[rj] * ln, y: tr.py[rj] + tr.tx[rj] * ln, tx: tr.tx[rj], ty: tr.ty[rj] });
      });
    }
    S.prevAbs = h.absIdx;
  } else if (M.type === "critters") {                       // little crabs scuttling about the road
    // in waves, measured along the road: a row of star boxes right across it (can't miss), then
    // a few crabs close behind, well inside the star's 6 seconds - grab, pop it, squash, next wave
    var cum = [0], cj;
    for (cj = 1; cj <= N; cj++) { cum.push(cum[cj - 1] + Math.hypot(tr.px[cj % N] - tr.px[cj - 1], tr.py[cj % N] - tr.py[cj - 1])); }
    var atD = function (d, lane) {
      var j0 = Math.floor(from * N), d0 = cum[j0] + d, jj = j0;
      while (jj < j0 + N && cum[jj % N] + (jj >= N ? cum[N] : 0) < d0) { jj++; }
      var tries = 0; jj %= N;
      while (busy(jj) && tries++ < N / 6) { jj = (jj + 3) % N; }
      return [tr.px[jj] - tr.ty[jj] * lane, tr.py[jj] + tr.tx[jj] * lane, jj];
    };
    var WAVE = M.waves || [[0, 0], [-10, 10], [12, -12, 0]], d1 = 70;          // crab lanes per wave
    for (var w = 0; w < WAVE.length; w++) {
      [-14, 0, 14].forEach(function (ln, q) { var sb = atD(d1, ln); S.objs.push({ k: "sbox", x: sb[0], y: sb[1], ph: q * 1.3, back: 0 }); });
      WAVE[w].forEach(function (ln, q) {
        var ca = atD(d1 + 270 + q * 85, ln);
        S.objs.push({ k: "crit", x: ca[0], y: ca[1], hx: ca[0], hy: ca[1], a: q * 2.1 + w, ph: q * 1.3 + w });
      });
      d1 += 270 + WAVE[w].length * 85 + 160;
    }
  } else if (M.type === "gates") {
    for (i = 0; i < M.n; i++) {
      var gl = M.edge ? (i % 2 ? 1 : -1) * Math.max(10, ROAD_R - 12) : [0, 14, -14, 8, -10, 16, -16, 4, 12, -8][i % 10], g = at(0.08 + i * 0.9 / M.n, gl);   // small, and not always in the middle
      S.objs.push({ k: "gate", x: g[0], y: g[1], tx: tr.tx[g[2]], ty: tr.ty[g[2]], n: i, j: g[2], lane: M.sway ? 0 : gl, ph: i * 1.9 });
    }
  } else if (M.type === "smash") {
    for (i = 0; i < M.n; i++) {
      var cr = at(0.08 + i * 0.9 / M.n, ((i * 7) % 3 - 1) * 15);
      S.objs.push({ k: "crate", x: cr[0], y: cr[1] });
    }
  } else if (M.type === "boss") {
    h.balloons = 3; h.spares = 0;
    var far = null, fd = -1;                                 // the crab starts on the far side of the arena
    for (i = 0; i < N; i += 4) {
      var dd = Math.hypot(tr.px[i] - h.x, tr.py[i] - h.y);
      if (dd > fd) { fd = dd; far = i; }
    }
    S.boss = { x: tr.px[far], y: tr.py[far], hp: M.hp || 8, hp0: M.hp || 8, kind: M.boss || 1, dig: 5, inv: 0, t: 0, act: "walk", actT: 0, h: 0, shoot: 4, charge: 7, vx: 0, vy: 0, dead: 0 };
    S.bubbles = [];
  }
  if (M.give && (M.type === "hits" || M.type === "rival" || M.type === "place" || M.type === "boss")) { h.item = M.give; h.charges = 1; }
  if (M.type === "smash") { h.item = "RED"; h.charges = 1; }       // an orb straight away (and another each time it's used)

  if (M.battle && M.type === "balloons") { h.balloons = 3; }
  rc.views[0].banner = M.goal; rc.views[0].bannerT = 0;
}
function missionEnd(rc, ok, why) {
  var S = rc.ms;
  if (S.done) { return; }
  S.done = true; S.ok = ok; S.time = S.t; S.why = why || (ok ? "MISSION CLEAR!" : "MISSION FAILED");
  rc.state = "finish"; rc.finishT = ok ? 3.2 : 2.6; rc.waitPress = false;
  if (ok && rc.mode === "battle") { rc.finishT = S.boss ? 7.6 : 6.2; S.bow = 5.6; }   // won an arena mission: the VICTORY bow, like a battle (after the crab blows up)
  rc.views[0].banner = S.why; rc.views[0].bannerT = 3;
  rc.humans[0].ai = true;                                 // drive on by itself
  if (!rc.demo) { if (ok) { Sfx.winSong(); } else { Sfx.play("lose"); } }
}
// ---- every frame
function missionTick(rc, dt) {
  if (!rc.ms) { missionInit(rc); }
  var M = rc.mission, S = rc.ms, h = rc.humans[0], tr = rc.track, N = tr.N, i, o;
  moleBits(S, dt);
  for (i = S.shards.length - 1; i >= 0; i--) { S.shards[i][2] -= dt; if (S.shards[i][2] < BOX_T - 0.7) { S.shards.splice(i, 1); } }   // smashed boxes' glassy bits                                            // flying bits: dirt, wood chips, coin pickups
  for (i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t += dt; if (S.fx[i].t > 0.5) { S.fx.splice(i, 1); } }
  if (rc.state === "finish") {
    rc.finishT -= dt;
    if (S.bow && rc.finishT <= S.bow && !rc.podium) {        // the bow: in the middle, camera swings round, VICTORY + confetti
      rc.ranked = [h].concat(rc.karts.filter(function (k) { return k !== h; }));
      rc.podiumSet(); rc.endWhy = S.why; rc.views[0].bannerT = 0; rc.views[0].orbitT = 0;
    }
    if (rc.podium) { rc.podiumHold(); }
    if (rc.finishT <= 0) { rc.done = true; }
    if (S.boss) { missionBoss(rc, dt); }
    return;
  }
  if (M.flee && rc.state !== "intro") { boxRun(S, tr, dt); }                        // the runaway boxes are off before the lights go green
  if (rc.state !== "race") { return; }
  S.t += dt;
  if (missionBack(M)) {                                       // backwards missions
    h.lookBack = false;                                       // (the camera already looks the way you're going)
    if (h.v > 25 && h.fall <= 0) {                            // driving forwards: a moment's grace, then out
      S.fwdT = (S.fwdT || 0) + dt;
      if (Math.floor(S.fwdT * 4) !== Math.floor((S.fwdT - dt) * 4)) { rc.views[0].banner = "BACKWARDS ONLY!"; rc.views[0].bannerT = 0.8; }
      if (S.fwdT > 1.5) { missionEnd(rc, false, "YOU DROVE FORWARDS"); return; }
    } else { S.fwdT = Math.max(0, (S.fwdT || 0) - dt * 0.5); }
  }
  if (M.noWall && (h.wallHits || 0) > S.walls0) { missionEnd(rc, false, "YOU HIT A WALL!"); return; }   // twists: no walls / no falling
  if (M.noFall && h.fall > 0) { missionEnd(rc, false, "YOU FELL!"); return; }
  if (M.noHit && h.spin > 0 && !(h.squashT > 0 && false)) { missionEnd(rc, false, "YOU GOT HIT!"); return; }
  if (M.noHit && h.squashT > 0) { missionEnd(rc, false, "YOU GOT FLATTENED!"); return; }
  if (S.rails && h.z < 4 && h.fall <= 0) {                     // the barriers: touch one and that's it
    var hj = ((h.absIdx % N) + N) % N;
    if (S.railOn[hj]) {
      var lat2 = (h.x - tr.px[hj]) * -tr.ty[hj] + (h.y - tr.py[hj]) * tr.tx[hj];
      if (Math.abs(lat2) > M.rails - 4) {
        h.v *= 0.3; rc.sound("thud", h.x, h.y, { vol: 0.8 });
        if (M.noWall) { missionEnd(rc, false, "YOU HIT A WALL!"); return; }
      }
    }
  }
  for (i = 0; S.pads && i < S.pads.length; i++) {              // mission boost pads
    var P2 = S.pads[i], pa = (h.x - P2.x) * P2.tx + (h.y - P2.y) * P2.ty, pc2 = (h.x - P2.x) * -P2.ty + (h.y - P2.y) * P2.tx;
    if (Math.abs(pa) < 6 && Math.abs(pc2) < 8 && h.z < 3 && h.fall <= 0 && h.spin <= 0) { h.giveBoost(0.8, "pad"); }
  }
  if (M.time && S.t >= M.time) { missionEnd(rc, false, "TIME UP!"); return; }
  if (M.type === "coins") {
    for (i = S.objs.length - 1; i >= 0; i--) {
      o = S.objs[i];
      if (h.fall <= 0 && h.z < 6 && Math.hypot(h.x - o.x, h.y - o.y) < 7) {
        S.objs.splice(i, 1); S.n++; Sfx.play("coin", { vol: 0.7, rate: 1 + Math.min(S.n, 20) * 0.02 });
        S.fx.push({ cfx: 1, x: o.x, y: o.y, t: 0, k: h });         // it spins up into your kart, with a sparkle
      }
    }
    if (S.objs.length < M.n - S.n) { missionEnd(rc, false, "NOT ENOUGH COINS LEFT"); return; }
  } else if (M.type === "gates") {
    if (M.sway) {                                             // gates sliding from side to side across the road
      S.objs.forEach(function (G) {
        var gl2 = Math.sin(S.t * (M.swaySpd || 1.3) + G.ph) * M.sway;
        G.x = tr.px[G.j] - tr.ty[G.j] * gl2; G.y = tr.py[G.j] + tr.tx[G.j] * gl2;
      });
    }
    var g = S.objs[S.n];
    if (g) {
      var al = (h.x - g.x) * g.tx + (h.y - g.y) * g.ty, lat = Math.abs(-(h.x - g.x) * g.ty + (h.y - g.y) * g.tx);
      if (S.prevAl !== undefined && S.prevAl < 0 && al >= 0 && al < 30 && lat < GATE_W / 2 + 1.5) {
        S.n++; Sfx.play("select", { rate: 1.2 + S.n * 0.05 });
        rc.blasts.push({ x: g.x, y: g.y, age: 0.2, col: "stars" });
        S.prevAl = undefined;
      } else { S.prevAl = al; }
    }
    for (i = S.n; i < Math.min(S.objs.length, S.n + 3); i++) {   // the posts are solid
      var G2 = S.objs[i];
      for (var ps = -1; ps <= 1; ps += 2) {
        var px = G2.x - G2.ty * ps * GATE_W / 2, py = G2.y + G2.tx * ps * GATE_W / 2, pdx = h.x - px, pdy = h.y - py, pd = Math.hypot(pdx, pdy);
        if (pd < 5 && h.z < 10 && h.fall <= 0) {
          pd = pd || 0.01; h.x = px + pdx / pd * 5; h.y = py + pdy / pd * 5;
          if (h.v > 30) { h.v *= 0.4; h.bonk = 0.35; rc.sound("thud", px, py, { vol: 0.7 }); }
        }
      }
    }
  } else if (M.type === "smash") {
    for (i = S.objs.length - 1; i >= 0; i--) {
      o = S.objs[i];
      var hit = h.fall <= 0 && h.z < 8 && Math.hypot(h.x - o.x, h.y - o.y) < 11;
      for (var s = 0; !hit && s < rc.shots.length; s++) { if (Math.hypot(rc.shots[s].x - o.x, rc.shots[s].y - o.y) < 10) { hit = true; } }
      for (var b = 0; !hit && b < rc.blasts.length; b++) {
        var bl = rc.blasts[b];
        if (bl.dome && Math.hypot(bl.x - o.x, bl.y - o.y) < bl.dome + 4) { hit = true; }
      }
      if (hit) {
        S.objs.splice(i, 1); S.n++;
        rc.sound("thud", o.x, o.y, { rate: 0.8 });
        for (var wc = 0; wc < 14; wc++) {                     // splinters and planks flying
          var wa = Math.random() * TAU, wv = 30 + Math.random() * 50;
          S.dirt.push({ dirt: 1, wood: 1, x: o.x, y: o.y, z: 3 + Math.random() * 6, vx: Math.cos(wa) * wv, vy: Math.sin(wa) * wv,
                        vz: 50 + Math.random() * 60, life: 1.2 + Math.random() * 0.5, big: Math.random() < 0.4, ph: Math.random() * 6 });
        }
        if (h.fall <= 0 && Math.hypot(h.x - o.x, h.y - o.y) < 12) {   // rammed it: it stops you hard (shoot them instead!)
          S.rams = (S.rams || 0) + 1; h.v = 0;                 // (a dead stop: you lose all your speed - orbs are the quick way)
          h.boost = 0; h.bonk = 0.35; rc.sound("thud", h.x, h.y, { rate: 0.6, vol: 0.8 });
        }
      }
    }
    if (S.objs.length < M.n - S.n) { missionEnd(rc, false, "NOT ENOUGH CRATES LEFT"); return; }
    if (!h.item && !h.tri && !(h.roll > 0) && !h.held) {      // out of orbs: another one a moment later
      S.refill = (S.refill || 0) + dt;
      if (S.refill > 0.8) { h.item = "RED"; h.charges = 1; h.gotAge = 0; S.refill = 0; }
    }
  } else if (M.type === "drift") {
    S.n = h.mtCount || 0;
    if (M.laps && S.n < M.n && h.absIdx >= M.laps * N) { missionEnd(rc, false, "LAP OVER"); return; }
  } else if (M.type === "boxes") {
    for (i = S.objs.length - 1; i >= 0; i--) {
      o = S.objs[i];
      if (o.sway || o.moved) {                              // swaying across the road / running along it (smoothly between track points)
        var sl = o.lane + (o.sway ? Math.sin(S.t * 1.6 + o.ph) * o.sway : 0), fj0 = o.moved ? o.fj : o.j, sj = Math.floor(fj0) % N, sj2 = (sj + 1) % N, su2 = fj0 - Math.floor(fj0);
        var cxp = tr.px[sj] + (tr.px[sj2] - tr.px[sj]) * su2, cyp = tr.py[sj] + (tr.py[sj2] - tr.py[sj]) * su2;
        var ctx = tr.tx[sj] + (tr.tx[sj2] - tr.tx[sj]) * su2, cty = tr.ty[sj] + (tr.ty[sj2] - tr.ty[sj]) * su2;
        o.x = cxp - cty * sl; o.y = cyp + ctx * sl;
      }
      if (h.fall <= 0 && h.z < 10 && Math.hypot(h.x - o.x, h.y - o.y) < 10) {
        S.objs.splice(i, 1);
        if (o.fake) { rc.sound("boom", o.x, o.y); rc.blasts.push({ x: o.x, y: o.y, age: 0, col: "orange", dome: 12 }); missionEnd(rc, false, "THAT WAS A FAKE!"); return; }
        S.n++; Sfx.play("coin", { rate: 1.2 }); S.shards.push([o.x, o.y, BOX_T]);
        if (M.boxTurbo && !h.item && !(h.roll > 0)) { h.item = "TURBO"; h.charges = 1; h.gotAge = 0; }
      }
    }
  } else if (M.type === "critters") {
    for (i = S.objs.length - 1; i >= 0; i--) {
      o = S.objs[i];
      if (o.k === "sbox") {                                  // star box: gives a star to hold (comes back after a bit)
        if (o.back > 0) { o.back -= dt; continue; }
        if (h.fall <= 0 && h.z < 10 && Math.hypot(h.x - o.x, h.y - o.y) < 10 && !h.item && !(h.roll > 0)) {
          o.back = 4; h.item = "SURGE"; h.charges = 1; h.gotAge = 0; Sfx.play("coin", { rate: 1.4 });
          S.shards.push([o.x, o.y, BOX_T]);
        }
        continue;
      }
      if (o.k !== "crit") { continue; }
      if (o.dead) {                                         // knocked flying: up, tumbling, then gone
        o.dead += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vz -= 220 * dt; if (o.z < 0) { o.z = 0; o.vz = Math.abs(o.vz) * 0.4; }
        if (o.dead > 1.3) { S.objs.splice(i, 1); }
        continue;
      }
      o.a += dt * (o.flee > 0 ? 4 : (M.crabSpd || 1.2)); o.flee = Math.max(0, (o.flee || 0) - dt);
      var cr2 = o.flee > 0 ? 22 : 10;                     // scuttling round its spot (wider when scared)
      o.x = o.hx + Math.cos(o.a) * cr2 * 0.8; o.y = o.hy + Math.sin(o.a * 1.3) * cr2 * 0.6;
      var cd2 = Math.hypot(h.x - o.x, h.y - o.y);
      if (h.fall <= 0 && h.z < 6 && cd2 < 10) {
        if (h.surge > 0) {                                  // FLAT
          var kd = Math.hypot(h.vx || Math.cos(h.heading), h.vy || Math.sin(h.heading)) || 1;
          o.dead = 0.001; o.z = 0; o.vz = 100;                // sent flying the way you hit it, a bit to the side
          o.vx = (h.vx || Math.cos(h.heading)) / kd * 175 + rand(-30, 30); o.vy = (h.vy || Math.sin(h.heading)) / kd * 175 + rand(-30, 30);
          S.n++; Sfx.play("count", { rate: 1 + (S.n - 1) * 0.12, vol: 0.9 });   // the countdown beep, a step higher each crab
          rc.blasts.push({ x: o.x, y: o.y, z: 2, age: 0, col: "stars" });
          rc.views[0].banner = "SQUASH! " + S.n + "/" + M.n; rc.views[0].bannerT = 0.8;
        } else if (!(o.flee > 0)) {                         // no star: it nips you
          o.flee = 2; if (h.hit(0.6)) { rc.sound("hititem", h.x, h.y); }
        }
      }
    }
  } else if (M.type === "rival") {
    var rivs = rc.karts.filter(function (k) { return k !== h; });
    if (h.absIdx >= LAPS * N) { missionEnd(rc, true); return; }
    if (rivs.some(function (k) { return k.absIdx >= LAPS * N; })) { missionEnd(rc, false, rivs.length > 1 ? "A RIVAL BEAT YOU" : "YOUR RIVAL WON"); return; }
    S.n = rc.ranked.indexOf(h) === 0 ? 1 : 0;
  } else if (M.type === "hits") {
    S.n = h.mHits || 0;
    if (!h.item && !h.tri && !(h.roll > 0) && !h.held) {      // more orbs, a moment after the last ones go
      S.refill = (S.refill || 0) + dt;
      if (S.refill > 1.5) { h.item = M.give; h.charges = 1; h.gotAge = 0; S.refill = 0; }
    }
  } else if (M.type === "chase") {
    if (wheelTick(rc, S, h, dt)) { return; }
  } else if (M.type === "rings") {
    var rg = S.objs[S.n];
    if (rg && S.prevAbs < rg.abs && h.absIdx >= rg.abs) {      // just went past the next ring: through it?
      var rlat = (h.x - tr.px[rg.j]) * -tr.ty[rg.j] + (h.y - tr.py[rg.j]) * tr.tx[rg.j];
      var inR = Math.abs(rlat - rg.lane) < 7.5 && Math.abs(h.z - rg.z) < Math.max(9, rg.z * 0.4);
      if (!inR) { missionEnd(rc, false, "MISSED A RING!"); return; }
      if (!h.tricked) { missionEnd(rc, false, "NO TRICK THROUGH THE RING!"); return; }
      S.n++; Sfx.play("count", { rate: 1 + S.n * 0.1, vol: 0.9 });   // (just the chime: the count's already up top, and your trick has its own pop-up)
    }
    S.prevAbs = h.absIdx;
    if (S.n >= S.objs.length) { missionEnd(rc, true); return; }
  } else if (M.type === "tricks") {
    if (h.trickT > 0 && !S.inTrick && M.bigAir && h.bumpAir) { S.inTrick = true; rc.views[0].banner = "RAMPS ONLY!"; rc.views[0].bannerT = 0.7; }   // (a hop off a bump doesn't count)
    if (h.trickT > 0 && !S.inTrick) { S.inTrick = true; S.n++; Sfx.play("coin", { rate: 1.3 }); rc.views[0].banner = "TRICK " + S.n + "!"; rc.views[0].bannerT = 1; }
    if (!(h.trickT > 0)) { S.inTrick = false; }
    if (S.n >= M.n) { missionEnd(rc, true); return; }
    if (h.absIdx >= (M.laps || 2) * N) { missionEnd(rc, false, "OUT OF LAPS"); return; }
  } else if (M.type === "place") {
    var ahead = rc.karts.filter(function (k) { return k !== h && k.absIdx >= LAPS * N; }).length;
    if (h.absIdx >= LAPS * N) { missionEnd(rc, true, "FINISHED " + ["1ST", "2ND", "3RD"][Math.min(2, ahead)] + "!"); return; }
    if (ahead >= M.place) { missionEnd(rc, false, M.place + " KARTS FINISHED AHEAD"); return; }
    S.n = rc.ranked.indexOf(h) + 1;
  } else if (M.type === "reverse") {
    if (S.goalIdx !== undefined) {                            // backing out to the flag
      if (h.absIdx >= S.goalIdx) { missionEnd(rc, true); return; }
      S.n = Math.max(0, Math.min(99, Math.round((1 - (S.goalIdx - h.absIdx) / Math.max(1, Math.floor(span2(M) * N))) * 100)));
    } else {
      if (h.absIdx >= LAPS * N) { missionEnd(rc, true); return; }
      S.n = Math.max(0, Math.min(99, Math.floor((h.absIdx + N) / N * 100) - 100));
    }
  } else if (M.type === "nofall") {
    if (h.fall > 0) { missionEnd(rc, false, "YOU FELL!"); return; }
    if (h.absIdx >= LAPS * N) { missionEnd(rc, true); return; }
    S.n = Math.max(0, Math.min(99, Math.floor((h.absIdx + N) / N * 100) - 100));
  } else if (M.type === "balloons") {
    S.n = h.mPops || 0;
    if (h.out || h.balloons <= 0) { missionEnd(rc, false, "OUT OF BALLOONS"); return; }
  } else if (M.type === "boss") {
    if (tr.theme.sinkholes) { missionSinks(rc, dt); }
    missionBoss(rc, dt);
    if (S.done) { return; }
    if (h.balloons <= 0) { missionEnd(rc, false, "OUT OF BALLOONS"); return; }
  }
  if (M.n && S.n >= M.n) { missionEnd(rc, true); }
}
// ---- the boss: walks at you, snaps, spits bubbles, charges. Hit it with items or a boosted ram.
function missionBoss(rc, dt) {
  var S = rc.ms, B = S.boss, h = rc.humans[0], tr = rc.track, i;
  if (!B) { return; }
  if (B.px !== undefined && dt > 0) { B.spd = B.spd * 0.7 + 0.3 * Math.hypot(B.x - B.px, B.y - B.py) / dt; } else { B.spd = 0; }   // (how fast it's going: the crab's legs)
  B.px = B.x; B.py = B.y;
  B.t += dt; B.inv = Math.max(0, B.inv - dt); B.cooled = Math.max(0, (B.cooled || 0) - dt);
  if (B.dead > 0) {                                           // beaten: explosions, then it sinks away
    B.dead += dt;
    if (Math.floor(B.dead * 6) !== Math.floor((B.dead - dt) * 6) && B.dead < 2) {
      rc.blasts.push({ x: B.x + rand(-14, 14), y: B.y + rand(-14, 14), z: rand(4, 20), age: 0, col: "orange", dome: 14 });
      rc.sound("boom", B.x, B.y, { vol: 0.7 });
    }
    return;
  }
  var floor = function (x, y) { var su = tr.surface(x, y); return su !== K_VOID && su !== K_WALL; };
  var dx = h.x - B.x, dy = h.y - B.y, d = Math.hypot(dx, dy) || 1, toH = Math.atan2(dy, dx);
  var live = rc.state === "race";
  if (live && S.t < 0.3 && h.boost > 0 && h.boostKind === "start") { S.rocket = true; }   // got a rocket start: it counts as a boost till your first hit on it
  B.jcd = Math.max(0, (B.jcd || 0) - dt);
  if (B.jmp) {                                                // leaping a gap: a big arc, then a THUD
    var J = B.jmp; J.t += dt;
    var ju = Math.min(1, J.t / J.T);
    B.x = J.x0 + (J.x1 - J.x0) * ju; B.y = J.y0 + (J.y1 - J.y0) * ju; B.z = Math.sin(Math.PI * ju) * J.hgt;
    if (ju >= 1) {
      B.jmp = null; B.z = 0; B.jcd = 2.5;
      rc.sound("boom", B.x, B.y, { rate: 0.6 });
      for (var sw2 = 0; sw2 < 8; sw2++) { var sa = sw2 / 8 * TAU; rc.blasts.push({ x: B.x + Math.cos(sa) * 22, y: B.y + Math.sin(sa) * 22, age: 0.1, col: "pop" }); }
      if (live && h.z < 4 && h.fall <= 0 && Math.hypot(h.x - B.x, h.y - B.y) < 42 && h.hit(0.9)) { rc.sound("hititem", h.x, h.y); }   // the shockwave
    }
  }
  // blocked by a gap: is there floor across it to land on? then jump it
  var tryLeap = function () {
    if (B.jmp || B.jcd > 0) { return false; }
    var cx2 = Math.cos(B.h), cy2 = Math.sin(B.h);
    for (var jd = 30; jd <= 150; jd += 6) {
      var lx = B.x + cx2 * jd, ly = B.y + cy2 * jd;
      if (floor(lx, ly) && floor(lx + cx2 * 18, ly + cy2 * 18) && floor(lx - cy2 * 12, ly + cx2 * 12) && floor(lx + cy2 * 12, ly - cx2 * 12)) {
        var gx = lx + cx2 * 14, gy = ly + cy2 * 14;
        B.jmp = { x0: B.x, y0: B.y, x1: gx, y1: gy, t: 0, T: 0.55 + jd / 260, hgt: 26 + jd * 0.18 };
        B.act = "walk"; rc.sound("whoosh", B.x, B.y, { rate: 0.5 });
        return true;
      }
    }
    return false;
  };
  // what it's doing
  if (live && !B.jmp && B.kind === 2 && (B.hid || B.act === "burst" || B.act === "walk" && !(B.ramT > 0.4))) {   // the MOLE: digs under, comes up under you
    B.actT -= dt;
    if (B.act === "walk") {
      B.dig -= dt; B.shoot -= dt;
      var msp = 30 + (B.hp0 - B.hp) * 2.5;
      B.h += Math.max(-2 * dt, Math.min(2 * dt, wrap(toH - B.h)));
      var mx = B.x + Math.cos(B.h) * msp * dt, my = B.y + Math.sin(B.h) * msp * dt;
      if (floor(mx + Math.cos(B.h) * 18, my + Math.sin(B.h) * 18)) { B.x = mx; B.y = my; }
      else if (!(Math.abs(wrap(toH - B.h)) < 0.7 && tryLeap())) { B.h += 1.4 * dt * 3; }
      if (B.shoot <= 0) {                                      // spits fireballs at you
        B.shoot = B.hp <= 5 ? 2.6 : 3.6;
        for (i = -1; i <= 1; i++) {
          var fa = toH + i * 0.22;
          S.bubbles.push({ x: B.x + Math.cos(fa) * 16, y: B.y + Math.sin(fa) * 16, vx: Math.cos(fa) * 85, vy: Math.sin(fa) * 85, life: 3.5, fire: 1 });
        }
        rc.sound("whoosh", B.x, B.y, { rate: 1.3 });
      }
      if (B.dig <= 0 && onPlate(tr, B.x, B.y, 14)) { B.dig = 0.3; }   // (can't dig through steel)
      if (B.dig <= 0) { B.act = "sink"; B.actT = 0.9; B.hid = true; rc.sound("thud", B.x, B.y, { rate: 0.5 }); S.holes.push({ hole: 1, x: B.x, y: B.y, life: 4 }); }
    } else if (B.act === "sink") {                             // burrowing down: claws flinging dirt up behind it
      moleDirt(S, B.x, B.y, 2, 40, 50);
      if (Math.floor(B.t * 7) !== Math.floor((B.t - dt) * 7)) { rc.sound("thud", B.x, B.y, { rate: 0.6 + Math.random() * 0.3, vol: 0.4 }); }
      if (B.actT <= 0) { B.act = "under"; B.actT = B.hp <= 5 ? 1.5 : 2; }
    } else if (B.act === "under") {                            // a mound racing along under the floor, at you
      var uh = Math.atan2(h.y - B.y, h.x - B.x), us = Math.min(120, d / Math.max(0.2, B.actT) + 20);
      var ux = B.x + Math.cos(uh) * us * dt, uy = B.y + Math.sin(uh) * us * dt;
      if (floor(ux, uy) && !onPlate(tr, ux, uy, 14) && !bossTreeAt(tr, ux, uy, 10)) { B.x = ux; B.y = uy; }   // (steel stops it: it comes up at the edge)
      if (Math.floor(B.t * 10) !== Math.floor((B.t - dt) * 10)) { S.holes.push({ trail: 1, x: B.x + rand(-3, 3), y: B.y + rand(-3, 3), life: 2.5 }); }   // a churned-up line behind it
      moleDirt(S, B.x, B.y, 1, 25, 30);
      if (B.actT <= 0) { B.act = "rise"; B.actT = 0.8; rc.sound("thud", B.x, B.y, { rate: 0.4, vol: 0.8 }); }   // stops: rumbling... move!
    } else if (B.act === "rise") {
      if (Math.random() < 0.5) { moleDirt(S, B.x, B.y, 1, 20, 40, true); }   // bits of rock jumping, cracks glowing
      if (B.actT <= 0) {                                       // ERUPTS
        B.act = "burst"; B.actT = 0.4; B.hid = false; B.dig = B.hp <= 5 ? 4 : 6; B.shoot = 1.6; B.h = toH;
        S.holes.push({ hole: 1, x: B.x, y: B.y, life: 4 });
        moleDirt(S, B.x, B.y, 26, 90, 110, true);
        var VT = tr.theme.arena && tr.theme.arena.vent;
        if (VT && Math.hypot(B.x - VT[0], B.y - VT[1]) < VT[2] + 6) {   // came up on the cooling vent: steam! it's cooled right off
          B.ramT = 3.5; B.shoot = 4.5; B.cooled = 3.5;
          for (var st = 0; st < 12; st++) { var sa2 = st / 12 * TAU; rc.blasts.push({ x: B.x + Math.cos(sa2) * rand(6, 24), y: B.y + Math.sin(sa2) * rand(6, 24), age: rand(0, 0.2), col: "pop" }); }
          rc.sound("whoosh", B.x, B.y, { rate: 0.5, vol: 0.9 });
          rc.views[0].banner = "COOLED OFF! HIT IT!"; rc.views[0].bannerT = 1.8;
        }
        rc.sound("boom", B.x, B.y, { rate: 0.7 });
        for (var e = 0; e < 10; e++) { var ea = e / 10 * TAU; rc.blasts.push({ x: B.x + Math.cos(ea) * 20, y: B.y + Math.sin(ea) * 20, age: 0.05, col: "orange" }); }
        if (h.z < 6 && h.fall <= 0 && Math.hypot(h.x - B.x, h.y - B.y) < 30 && h.hit(1)) { rc.sound("hititem", h.x, h.y); }
        if (B.hp <= 5) {                                       // angry: a ring of fireballs too
          for (var r2 = 0; r2 < 8; r2++) {
            var ra = r2 / 8 * TAU;
            S.bubbles.push({ x: B.x + Math.cos(ra) * 16, y: B.y + Math.sin(ra) * 16, vx: Math.cos(ra) * 70, vy: Math.sin(ra) * 70, life: 3, fire: 1 });
          }
        }
      }
    } else if (B.act === "burst") {                            // flying up out of the hole
      if (B.actT <= 0) { B.act = "walk"; }
    }
  } else if (live && B.kind === 4) {                                             // the IRON BULL
    bullTick(rc, S, B, h, dt, d, toH, floor);
  } else if (live && B.kind === 3) {                                             // the STORM HAWK
    hawkTick(rc, S, B, h, dt, d, toH, floor);
  } else if (live && !B.jmp && !(B.ramT > 0.4) && B.kind !== 2) {             // (dazed for a moment after a ram)
    B.actT -= dt;
    if (B.act === "walk") {
      B.shoot -= dt; B.charge -= dt;
      var want = toH, sp = 34 + (B.hp0 - B.hp) * 3;          // angrier as it gets hurt
      B.h += Math.max(-2 * dt, Math.min(2 * dt, wrap(want - B.h)));
      var nx = B.x + Math.cos(B.h) * sp * dt, ny = B.y + Math.sin(B.h) * sp * dt;
      if (floor(nx + Math.cos(B.h) * 18, ny + Math.sin(B.h) * 18)) { B.x = nx; B.y = ny; }
      else if (!(Math.abs(wrap(toH - B.h)) < 0.7 && tryLeap())) { B.h += 1.4 * dt * 3; }   // you're over there: it jumps after you
      if (B.shoot <= 0) {                                      // a fan of bubbles at you
        B.shoot = B.hp <= 4 ? 3.2 : 4.5;
        for (i = -2; i <= 2; i++) {
          var a = toH + i * 0.28;
          S.bubbles.push({ x: B.x + Math.cos(a) * 16, y: B.y + Math.sin(a) * 16, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, life: 4 });
        }
        rc.sound("whoosh", B.x, B.y, { rate: 1.6 });
      }
      B.pounce = (B.pounce === undefined ? 5 : B.pounce) - dt;
      if (B.pounce <= 0 && d > 50 && d < 230 && !B.jcd) {        // crouch... then LEAP onto you
        B.act = "crouch"; B.actT = 0.6; B.h = toH; B.pounce = B.hp <= 4 ? 5 : 7;
      }
      else if (B.charge <= 0 && d < 220) { B.act = "wind"; B.actT = 0.8; B.h = toH; }
    } else if (B.act === "crouch") {                           // about to pounce: aims where you're heading
      B.h += Math.max(-3 * dt, Math.min(3 * dt, wrap(toH - B.h)));
      if (B.actT <= 0) {
        var lead = Math.min(0.5, d / 300), tx = h.x + Math.cos(h.heading) * h.v * lead, ty = h.y + Math.sin(h.heading) * h.v * lead;
        if (!floor(tx, ty)) { tx = h.x; ty = h.y; }
        if (floor(tx, ty)) {
          var jd2 = Math.hypot(tx - B.x, ty - B.y);
          B.jmp = { x0: B.x, y0: B.y, x1: tx, y1: ty, t: 0, T: 0.7 + jd2 / 320, hgt: 40 + jd2 * 0.15, pounce: true };
          rc.sound("whoosh", B.x, B.y, { rate: 0.5 });
        }
        B.act = "walk";
      }
    } else if (B.act === "wind") {                             // crouches, aims...
      B.h += Math.max(-1.5 * dt, Math.min(1.5 * dt, wrap(toH - B.h)));
      if (B.actT <= 0) { B.act = "dash"; B.actT = 1.1; rc.sound("whoosh", B.x, B.y, { rate: 0.6 }); }
    } else if (B.act === "dash") {                             // ...and charges
      var cx = B.x + Math.cos(B.h) * 150 * dt, cy = B.y + Math.sin(B.h) * 150 * dt;
      var palm = bossTreeAt(tr, cx + Math.cos(B.h) * 12, cy + Math.sin(B.h) * 12, 13);
      if (palm) {                                              // charged into a palm: claws stuck in the trunk!
        B.act = "walk"; B.charge = B.hp <= 4 ? 5 : 7; B.ramT = 3; B.kb = null; B.stuck = 3;
        rc.sound("thud", B.x, B.y, { rate: 0.5 }); rc.blasts.push({ x: palm[0], y: palm[1], z: 14, age: 0.1, col: "stars" });
        rc.views[0].banner = "STUCK IN A PALM! HIT IT!"; rc.views[0].bannerT = 1.6;
      }
      else if (floor(cx + Math.cos(B.h) * 18, cy + Math.sin(B.h) * 18)) { B.x = cx; B.y = cy; } else { B.actT = 0; tryLeap(); }
      if (B.actT <= 0) { B.act = "walk"; B.charge = B.hp <= 4 ? 5 : 7; }
    }
  }
  // bubbles
  for (i = S.bubbles.length - 1; i >= 0; i--) {
    var bb = S.bubbles[i];
    bb.x += bb.vx * dt; bb.y += bb.vy * dt; bb.life -= dt;
    var gone = bb.life <= 0 || !floor(bb.x, bb.y) || !!bossTreeAt(tr, bb.x, bb.y, 7);   // (palms / pillars are cover)
    if (!gone && !bb.spent && live && h.fall <= 0 && Math.hypot(h.x - bb.x, h.y - bb.y) < 7) {
      if (!rc.shielded(h, bb.x, bb.y)) { if (h.hit(0.8)) { rc.sound("hititem", h.x, h.y); } }   // an orb on that side (or star power) blocks it
      else { rc.sound("thud", bb.x, bb.y, { rate: 1.5, vol: 0.7 }); }
      var bnx = bb.x - h.x, bny = bb.y - h.y, bnd = Math.hypot(bnx, bny) || 1, bdot = (bb.vx * bnx + bb.vy * bny) / bnd;   // ...and it bounces off you
      bnx /= bnd; bny /= bnd;
      if (bdot < 0) { bb.vx -= 2 * bdot * bnx; bb.vy -= 2 * bdot * bny; }
      bb.vx *= 0.7; bb.vy *= 0.7; bb.spent = true; bb.life = Math.min(bb.life, 0.7);   // (harmless now: it flies off and pops)
    }
    for (var s = 0; !gone && s < rc.shots.length; s++) {       // an orb pops a bubble
      if (!bb.spent && Math.hypot(rc.shots[s].x - bb.x, rc.shots[s].y - bb.y) < 7) { gone = true; }
    }
    if (gone) { rc.blasts.push({ x: bb.x, y: bb.y, age: 0.3, col: "pop" }); S.bubbles.splice(i, 1); }
  }
  if (!live) { return; }
  // touching it: its claws get you (unless you rammed it with a boost)
  var R = 17;
  B.ramT = Math.max(0, (B.ramT || 0) - dt);
  if (B.kb) {                                                  // knocked back by a ram: slides away, slowing
    var kx = B.x + B.kb[0] * dt, ky = B.y + B.kb[1] * dt;
    if (floor(kx, ky) || B.kind === 4) { B.x = kx; B.y = ky; }  // (the bull: no stopping at the edge - over it goes)
    if (B.kind === 4 && !B.fallT && !floor(B.x, B.y)) { bullFall(rc, B); }
  }
  if (B.kb) {
    B.kb[0] *= Math.pow(0.02, dt); B.kb[1] *= Math.pow(0.02, dt);
    if (Math.abs(B.kb[0]) + Math.abs(B.kb[1]) < 5) { B.kb = null; }
  }
  if (B.hid || B.fallT > 0 || B.act === "leap") { return; }   // (dug in / falling / dropping back in: can't touch it)
  if (ORBITERS[h.tri] && h.triN > 0 && h.fall <= 0 && !(B.z > 10) && B.inv <= 0) {   // your triple orbs circling you: they hit it if it bumps into them
    for (var on3 = 0; on3 < h.triN; on3++) {
      var oa3 = h.orbitA + on3 * TAU / 3, ox3 = h.x + Math.cos(oa3) * ORBIT_R, oy3 = h.y + Math.sin(oa3) * ORBIT_R;
      if (Math.hypot(ox3 - B.x, oy3 - B.y) < R + 5) {
        rc.sparks(ox3, oy3, h.tri === "SEEK3" ? "seek" : "red");
        useOrb(h, on3); bossHurt(rc, B, ox3, oy3);
        break;
      }
    }
  }
  if (d < R + 6 && h.fall <= 0 && h.z < 10 && !(B.z > 10)) {
    var boosted = (S.rocket && S.t < 3.5 && h.v > 40) || (h.boost > 0 && (h.boostKind === "item" || h.boostKind === "purple" || h.boostKind === "orange" || h.boostKind === "pad" || h.boostKind === "start")) || h.surge > 0;
    var nxp = dx / d, nyp = dy / d;
    h.x = B.x + nxp * (R + 7); h.y = B.y + nyp * (R + 7);
    var hawkDown = B.kind === 3 && B.act === "stuck";        // (the hawk stuck in the nest: ram away - that's what it's for)
    if (B.kind === 4) {                                       // the BULL: it's all shoving
      bullContact(rc, B, h, nxp, nyp, boosted); S.rocket = false;
    } else if (boosted && (B.ramT <= 0 || (hawkDown && B.inv <= 0))) {   // a boosted ram: you both bounce apart, only it gets hurt
      bossHurt(rc, B, h.x, h.y);
      if (h.balloons + (h.gain || 0) < 3 && !B.dead) {           // the brave move pays: a balloon back (up to the 3 you started with)
        h.gain = (h.gain || 0) + 1; h.gainFrom = (h.gainFrom || "") + String.fromCharCode(97 + rc.kAll().indexOf(h));
        rc.views[0].banner = "RAM! +1 BALLOON"; rc.views[0].bannerT = 1.4; Sfx.play("coin", { rate: 0.8 });
      }
      h.boost = 0; h.v = -60; h.knx = nxp * 280; h.kny = nyp * 280;
      B.kb = [-nxp * 190, -nyp * 190]; B.ramT = Math.max(B.ramT, 1.6);   // (and its claws can't get you straight after; it's dazed)
      if (B.act !== "walk" && B.kind !== 3) { B.act = "walk"; } B.charge = Math.max(B.charge || 0, 2.5);
    } else if (B.ramT > 0 || hawkDown) {                       // just rammed it (or it's stuck): a harmless shove
      h.knx = nxp * 120; h.kny = nyp * 120;
    } else {
      h.knx = nxp * 120; h.kny = nyp * 120;
      if (h.hit(B.act === "dash" ? 1.2 : 0.8)) { rc.sound("hititem", h.x, h.y); h.v = 0; }
    }
  }
  // your items
  for (i = rc.shots.length - 1; i >= 0; i--) {
    var sh = rc.shots[i];
    if (sh.owner === h && sh.sw && sh.sw.t < sh.sw.T) { continue; }   // (still swinging round your kart)
    if (Math.hypot(sh.x - B.x, sh.y - B.y) < R + 3) { rc.shots.splice(i, 1); bossHurt(rc, B, sh.x, sh.y); }
  }
  for (i = 0; i < rc.blasts.length; i++) {
    var bl = rc.blasts[i];
    if (bl.dome && !bl.mBoss && bl.owner === h && Math.hypot(bl.x - B.x, bl.y - B.y) < bl.dome + R) { bl.mBoss = true; bossHurt(rc, B, bl.x, bl.y, bl.src === "BOMB" ? 2 : 1); }
  }
  for (i = rc.oils.length - 1; i >= 0; i--) {                 // it walks into your tar (or a fake box)
    var ol = rc.oils[i];
    if (ol.owner === h && ol.age > (ol.dur || 0.3) && Math.hypot(ol.x - B.x, ol.y - B.y) < R) { rc.oils.splice(i, 1); bossHurt(rc, B, ol.x, ol.y); }
  }
  for (i = rc.bombs.length - 1; i >= 0; i--) {                // a bomb that lands on it goes off
    var bm = rc.bombs[i];
    if (bm.owner === h && bm.z < 34 + (B.z || 0) && bm.z > (B.z || 0) - 4 && Math.hypot(bm.x - B.x, bm.y - B.y) < R + 7) {   // (it's tall: a bomb thrown at it hits it)
      rc.bombs.splice(i, 1); rc.explode(bm.x, bm.y, 28, "orange", h, "BOMB", bm.z);
      if (rc.blasts.length) { rc.blasts[rc.blasts.length - 1].mBoss = true; }
      bossHurt(rc, B, bm.x, bm.y, 2);
    }
  }
}
// things in the boss arenas: palms / pillars (block bubbles and fireballs), steel plates, the vent
function bossTreeAt(tr, x, y, r) {
  for (var q = 0; tr.trees && q < tr.trees.length; q++) { if (tr.trees[q][2] && Math.hypot(tr.trees[q][0] - x, tr.trees[q][1] - y) < r) { return tr.trees[q]; } }
  return null;
}
function onPlate(tr, x, y, m) {
  var P = tr.theme.arena && tr.theme.arena.plates;
  for (var q = 0; P && q < P.length; q++) { if (Math.abs(x - P[q].cx) < P[q].hw + m && Math.abs(y - P[q].cy) < P[q].hh + m) { return true; } }
  return false;
}
// SINKHOLES (Crab Island): whirlpools open up at random in the shallows - a swirl of ripples
// first (get out of the way!), then a hole that swallows you (a balloon gone), then it closes
function missionSinks(rc, dt) {
  var S = rc.ms, tr = rc.track, h = rc.humans[0], q;
  if (!S.sinks) { S.sinks = []; S.sinkT = 4; }
  S.sinkT -= dt;
  if (S.sinkT <= 0 && S.sinks.length < 3) {
    S.sinkT = 2.2 + Math.random() * 1.6;
    var A = tr.theme.arena;
    for (var tries = 0; tries < 40; tries++) {
      var x = A.cx + (Math.random() * 2 - 1) * 400, y = A.cy + (Math.random() * 2 - 1) * 400, ok = tr.surface(x, y) === K_ROAD && tr.terrAt(x, y) === T_SHALLOW;
      for (q = -1; ok && q <= 1; q += 2) { if (tr.surface(x + q * 16, y) !== K_ROAD || tr.surface(x, y + q * 16) !== K_ROAD) { ok = false; } }   // (all in the water)
      for (q = 0; ok && q < S.sinks.length; q++) { if (Math.hypot(S.sinks[q].x - x, S.sinks[q].y - y) < 50) { ok = false; } }
      if (ok) { S.sinks.push({ sink: 1, x: x, y: y, t: 0, warn: 1.7, open: 4 }); break; }
    }
  }
  if (h.sinkFall) {                                          // being swallowed: spiralling in, spinning, going down
    if (h.fall > 0) {
      var SF = h.sinkFall, sp = 1 - h.fall / FALL_T;
      SF.a += dt * (5 + sp * 10); SF.r = Math.max(0, SF.r - dt * 16);
      h.x = SF.x + Math.cos(SF.a) * SF.r; h.y = SF.y + Math.sin(SF.a) * SF.r; SF.spin = (SF.spin || 0) + dt * (7 + sp * 12);   // (the kart spins; the camera doesn't)
      h.v = 0; h.splashed = true; h.justFell = false;
    } else { h.sinkFall = null; }
  }
  for (q = S.sinks.length - 1; q >= 0; q--) {
    var o = S.sinks[q]; o.t += dt;
    if (o.t > o.warn + o.open + 0.5) { S.sinks.splice(q, 1); continue; }
    var open = o.t > o.warn && o.t < o.warn + o.open;
    if (open && h.z <= 0 && h.fall <= 0 && !(h.safeT > 0) && Math.hypot(h.x - o.x, h.y - o.y) < 12) {   // swallowed!
      h.fallTilt = 0; h.fall = FALL_T; h.nFalls = (h.nFalls || 0) + 1; h.splashed = false;
      h.fallX = undefined; h.fallY = undefined; h.fallDir = 0; h.fallV = 0;
      h.drift = 0; h.charge = 0; h.boost = 0; h.surge = 0; h.loseItems();
      h.sinkFall = { x: o.x, y: o.y, a: Math.atan2(h.y - o.y, h.x - o.x), r: Math.hypot(h.x - o.x, h.y - o.y) };   // round and round and down
      rc.sound("whoosh", o.x, o.y, { rate: 0.4 });
      o.t = Math.max(o.t, o.warn + o.open - 1.1);              // (it closes up once it's taken you)
    } else if (open && h.z <= 0 && h.fall <= 0) {              // close by: it pulls you in a little
      var pd = Math.hypot(h.x - o.x, h.y - o.y);
      if (pd < 34 && pd > 1) { var pull = 26 * (1 - pd / 34); h.x += (o.x - h.x) / pd * pull * dt; h.y += (o.y - h.y) / pd * pull * dt; }
    }
  }
}
// STORM HAWK: circles overhead (nothing can touch it up there - watch its shadow), drops
// feathers, then hovers, screeches and DIVES where you're heading (a red ring shows where).
// Its beak gets stuck in the nest for a moment: that's your chance. Dive it into a
// lightning rod and the rod zaps it - stunned for ages. Low on health it whips up gusts
// that push you towards the edge.
var HAWK_Z = 46;
function hawkTick(rc, S, B, h, dt, d, toH, floor) {
  var tr = rc.track, A = tr.theme.arena, lowHp = B.hp <= B.hp0 / 2;
  B.actT -= dt;
  if (!B.act || B.act === "walk") { B.act = "fly"; B.z = HAWK_Z; B.hid = true; B.diveT = 3; B.drop = 1.5; B.gustT = 6; }
  if (B.act === "fly") {                                      // circling round you, high up
    B.z += (HAWK_Z - B.z) * Math.min(1, dt * 2);
    B.orb = (B.orb || 0) + dt * 0.55;                         // (round the middle of the nest, so you can see it across the way)
    var tx = A.cx + Math.cos(B.orb) * 120, ty = A.cy + Math.sin(B.orb) * 120;
    var hx = tx - B.x, hy = ty - B.y, hd = Math.hypot(hx, hy) || 1, sp = Math.min(110, hd * 2);
    B.x += hx / hd * sp * dt; B.y += hy / hd * sp * dt; B.h = Math.atan2(hy, hx);
    B.drop -= dt; B.diveT -= dt; B.gustT -= dt;
    if (B.drop <= 0) {                                        // feathers, raining down at you
      B.drop = lowHp ? 1.3 : 1.9;
      for (var fq = -1; fq <= 1; fq++) {
        var fa = toH + fq * 0.3;
        S.bubbles.push({ x: B.x, y: B.y, vx: Math.cos(fa) * 70, vy: Math.sin(fa) * 70, life: 3, feather: 1 });
      }
      rc.sound("whoosh", B.x, B.y, { rate: 1.6, vol: 0.5 });
    }
    if (lowHp && B.gustT <= 0) {                              // a gust: pushes you towards the edge for a couple of seconds
      B.gustT = 9; var ga = Math.atan2(h.y - A.cy, h.x - A.cx) + rand(-0.6, 0.6);
      S.gust = { x: Math.cos(ga), y: Math.sin(ga), t: 2.2 };
      rc.views[0].banner = "GUST!"; rc.views[0].bannerT = 1.2; rc.sound("whoosh", h.x, h.y, { rate: 0.4, vol: 1 });
    }
    if (B.diveT <= 0 && !S.gust) {                            // pick a spot: where you're heading
      var lead = 0.7, px = h.x + Math.cos(h.heading) * h.v * lead, py = h.y + Math.sin(h.heading) * h.v * lead;
      if (!floor(px, py)) { px = h.x; py = h.y; }
      B.act = "aim"; B.actT = 1.0; B.dv = { x0: B.x, y0: B.y, z0: B.z, x1: px, y1: py, t: 0, T: 0.45 };
      S.boss.jmp = null; S.mark = { x1: px, y1: py, t: 0, T: 1.45 };
      rc.sound("whoosh", B.x, B.y, { rate: 2, vol: 0.8 });     // the screech
    }
  } else if (B.act === "aim") {                               // hovering, wings beating, then...
    B.z = HAWK_Z + Math.sin(B.t * 20) * 2;
    if (S.mark) { S.mark.t += dt; }
    if (B.actT <= 0) { B.act = "dive"; B.dv.x0 = B.x; B.dv.y0 = B.y; B.dv.z0 = B.z; B.dv.t = 0; }
  } else if (B.act === "dive") {                              // ...straight down onto the spot
    var D2 = B.dv; D2.t += dt; if (S.mark) { S.mark.t += dt; }
    var u = Math.min(1, D2.t / D2.T);
    B.x = D2.x0 + (D2.x1 - D2.x0) * u; B.y = D2.y0 + (D2.y1 - D2.y0) * u; B.z = D2.z0 * (1 - u * u);
    if (u > 0.6) { B.hid = false; }
    if (u >= 1) {
      B.z = 0; S.mark = null; B.hid = false;
      rc.sound("boom", B.x, B.y, { rate: 0.8 });
      for (var sw = 0; sw < 8; sw++) { var sa = sw / 8 * TAU; rc.blasts.push({ x: B.x + Math.cos(sa) * 20, y: B.y + Math.sin(sa) * 20, age: 0.1, col: "pop" }); }
      if (h.z < 4 && h.fall <= 0 && Math.hypot(h.x - B.x, h.y - B.y) < 30 && h.hit(1)) { rc.sound("hititem", h.x, h.y); }
      var rod = bossTreeAt(tr, B.x, B.y, 30);
      if (rod) {                                              // into a lightning rod: ZAP
        B.act = "stuck"; B.actT = 4; B.ramT = 4; B.zapped = 4; B.stunN = 0;
        rc.zap && rc.zap(rod[0], rod[1]);
        for (var zq = 0; zq < 10; zq++) { rc.blasts.push({ x: B.x + rand(-14, 14), y: B.y + rand(-14, 14), z: rand(0, 20), age: rand(0, 0.2), col: "stars" }); }
        rc.sound("boom", rod[0], rod[1], { rate: 1.6 });
        rc.views[0].banner = "ZAPPED! HIT IT!"; rc.views[0].bannerT = 1.8;
      } else { B.act = "stuck"; B.actT = lowHp ? 3.4 : 4.2; B.ramT = B.actT; B.stunN = 0; }   // beak stuck in the nest
    }
  } else if (B.act === "stuck") {                             // grounded and dazed: hit it now
    B.zapped = Math.max(0, (B.zapped || 0) - dt);
    if (B.actT <= 0 && !(B.ramT > 0.4)) { B.act = "rise"; B.actT = 0.7; }
  } else if (B.act === "rise") {                              // flaps back up
    B.z = (1 - Math.max(0, B.actT) / 0.7) * HAWK_Z;
    if (B.z > 12) { B.hid = true; }
    if (B.actT <= 0) { B.act = "fly"; B.diveT = lowHp ? 2.6 : 3.6; B.drop = 1.2; }
  }
  if (S.gust) {                                               // the gust pushing you (and streaks of wind going by)
    S.gust.t -= dt;
    if (h.fall <= 0) { h.x += S.gust.x * 42 * dt; h.y += S.gust.y * 42 * dt; }
    if (Math.random() < 0.7) {
      var wa = Math.atan2(S.gust.y, S.gust.x), wr = rand(-80, 80);
      S.dirt.push({ dirt: 1, wind: 1, x: h.x - S.gust.x * 60 - Math.sin(wa) * wr, y: h.y - S.gust.y * 60 + Math.cos(wa) * wr, z: rand(2, 16),
                    vx: S.gust.x * 260, vy: S.gust.y * 260, vz: 0, life: 0.6, ang: wa });
    }
    if (S.gust.t <= 0) { S.gust = null; }
  }
}
// the mole's flung dirt (and glowing rock), and the holes / churned trail it leaves
function moleDirt(S, x, y, n, sp, up, hot) {
  for (var q = 0; q < n; q++) {
    var a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.6);
    S.dirt.push({ dirt: 1, x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
                  vz: up * (0.5 + Math.random() * 0.6), life: 1.4, hot: hot && Math.random() < 0.4, big: Math.random() < 0.3 });
  }
}
function moleBits(S, dt) {
  var q, o;
  for (q = S.dirt.length - 1; q >= 0; q--) {
    o = S.dirt[q]; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (!o.wind) { o.vz -= 180 * dt; } o.life -= dt;
    if (o.z < 0) { o.z = 0; o.vz = -o.vz * 0.25; o.vx *= 0.5; o.vy *= 0.5; }
    if (o.life <= 0 || S.dirt.length > 160) { S.dirt.splice(q, 1); }
  }
  for (q = S.holes.length - 1; q >= 0; q--) { S.holes[q].life -= dt; if (S.holes[q].life <= 0) { S.holes.splice(q, 1); } }
}
// ---- the IRON BULL: walks at you, paws the ground, CHARGES. Shove it off the ring into the lava, 3 times.
// After a charge that runs out of ring it stops right on the edge, teetering - that's your moment.
function bullPush(rc, B, x, y, kp) {
  if (B.fallT > 0 || B.act === "leap") { return; }
  var kdx = B.x - x, kdy = B.y - y, kd = Math.hypot(kdx, kdy) || 1;
  if (B.act === "teeter") { kp *= 1.7; }                       // off balance on the edge: goes a long way
  else if (B.act === "dash") { kp *= 0.45; }                   // charging: hard to stop
  B.kb = [kdx / kd * kp, kdy / kd * kp]; B.inv = 0.4;
  B.ramT = Math.max(B.ramT || 0, 0.6);
  if (B.act === "dash" || B.act === "paw") { B.act = "walk"; B.charge = 2.5; }
  rc.sound("thud", x, y, { rate: 0.7, vol: 0.9 }); rc.blasts.push({ x: B.x, y: B.y, z: 20, age: 0, col: "stars" });
  rc.views[0].banner = B.act === "teeter" ? "BIG PUSH!" : "PUSH!"; rc.views[0].bannerT = 0.8;
}
function bullFall(rc, B) {                                     // over the edge
  B.fallT = 0.001; B.kb = null; B.act = "fall";
  rc.sound("whoosh", B.x, B.y, { rate: 0.4 }); rc.views[0].banner = "INTO THE LAVA!"; rc.views[0].bannerT = 1.6;
}
function bullContact(rc, B, h, nxp, nyp, boosted) {
  if (boosted && B.inv <= 0 && B.act === "dash") {           // HEAD ON: your boost against its charge - you both bounce back, hard
    B.act = "walk"; B.charge = 2.5; bullPush(rc, B, h.x, h.y, 280);
    h.boost = 0; h.v = -40; h.knx = nxp * 280; h.kny = nyp * 280;
    rc.views[0].banner = "CLASH!"; rc.views[0].bannerT = 1;
  } else if (boosted && B.inv <= 0) {                          // a boosted ram: a big shove (and you bounce back)
    bullPush(rc, B, h.x, h.y, 330);
    h.boost = 0; h.v = -40; h.knx = nxp * 200; h.kny = nyp * 200;
    if (h.balloons + (h.gain || 0) < 3 && !(B.gave > 0)) {     // the brave move pays: a balloon back (once in a while)
      B.gave = 6; h.gain = (h.gain || 0) + 1; h.gainFrom = (h.gainFrom || "") + String.fromCharCode(97 + rc.kAll().indexOf(h));
      rc.views[0].banner = "RAM! +1 BALLOON"; rc.views[0].bannerT = 1.4; Sfx.play("coin", { rate: 0.8 });
    }
  } else if (B.act === "dash") {                               // its charge hits you: sent flying (it barely slows)
    h.knx = nxp * 420; h.kny = nyp * 420; h.v = 0;
    if (h.hit(1.0)) { rc.sound("hititem", h.x, h.y); }
  } else {                                                     // a plain bump: you shove each other (it's heavier)
    h.knx = nxp * 170; h.kny = nyp * 170;
    if (B.inv <= 0 && h.v > 40) { B.kb = [-nxp * 30, -nyp * 30]; B.inv = 0.5; }   // (barely: you need a boost or an item to really move it)
  }
}
function bullTick(rc, S, B, h, dt, d, toH, floor) {
  var A = rc.track.theme.arena, mad = B.hp0 - B.hp;
  B.gave = Math.max(0, (B.gave || 0) - dt);
  if (B.fallT > 0) {                                           // over the edge: drops, legs flailing - SPLASH - sinks - then bursts out and leaps back in
    var ft0 = B.fallT; B.fallT += dt;
    if (B.fallT < 0.45) { B.z = -B.fallT * B.fallT * 100; }
    if (ft0 < 0.45 && B.fallT >= 0.45) {                           // SPLASH
      B.z = -20; rc.sound("boom", B.x, B.y, { rate: 0.5 });
      for (var q = 0; q < 6; q++) { var qa = q / 6 * TAU; rc.blasts.push({ x: B.x + Math.cos(qa) * 20, y: B.y + Math.sin(qa) * 20, z: -16, age: rand(0, 0.15), col: "orange", dome: 5 }); }   // (round it, not over it: you see it go under)
    }
    if (B.fallT > 1.3 && Math.random() < dt * 8) { rc.blasts.push({ x: B.x + rand(-10, 10), y: B.y + rand(-10, 10), z: -18, age: 0.1, col: "orange", dome: 5 }); }   // the lava bubbling where it went under
    if (ft0 < 1.9 && B.fallT >= 1.9) {
      B.hp--;
      if (B.hp <= 0) { B.dead = 0.01; B.z = -20; B.fallT = 0; B.gone = true; missionEnd(rc, true, "BOSS DEFEATED!"); rc.views[0].banner = "IRON BULL DEFEATED!"; rc.views[0].bannerT = 2; return; }
      B.fallT = 0; B.act = "leap"; B.lp = { x0: B.x, y0: B.y, t: 0, T: 1.15 }; B.kb = null;   // bursts out of the lava glowing hot, and leaps back to the middle
      rc.sound("boom", B.x, B.y, { rate: 0.7 }); rc.sound("whoosh", B.x, B.y, { rate: 0.5 });
      for (var q2 = 0; q2 < 12; q2++) { rc.blasts.push({ x: B.x + rand(-14, 14), y: B.y + rand(-14, 14), z: -14, age: rand(0, 0.2), col: "orange", dome: 9 }); }
      rc.views[0].banner = B.hp + (B.hp > 1 ? " MORE TIMES!" : " MORE TIME!"); rc.views[0].bannerT = 1.6;
    }
    return;
  }
  if (!B.started) { B.started = true; B.act = "dash"; B.actT = 1.4; B.h = toH; rc.sound("whoosh", B.x, B.y, { rate: 0.5 }); }   // GO: it charges straight at you - turbo into it!
  B.actT -= dt;
  if (B.act === "leap") {                                      // the leap back in: a big arc to the middle, then a THUD that shoves you away
    var L = B.lp; L.t += dt;
    var lu = Math.min(1, L.t / L.T);
    B.x = L.x0 + (A.cx - L.x0) * lu; B.y = L.y0 + (A.cy - L.y0) * lu; B.z = -20 * (1 - lu) + Math.sin(Math.PI * lu) * 75;
    B.h = Math.atan2(A.cy - L.y0, A.cx - L.x0);
    if (lu >= 1) {
      B.z = 0; B.act = "walk"; B.charge = 2.5; B.lp = null; B.hotT = 3; rc.sound("boom", B.x, B.y, { rate: 0.6 });
      for (var w = 0; w < 10; w++) { var wa = w / 10 * TAU; rc.blasts.push({ x: B.x + Math.cos(wa) * 26, y: B.y + Math.sin(wa) * 26, age: 0.1, col: "pop" }); }
      if (d < 60 && h.z < 4 && h.fall <= 0) { h.knx = (h.x - B.x) / d * 260; h.kny = (h.y - B.y) / d * 260; }
    }
    return;
  }
  B.hotT = Math.max(0, (B.hotT || 0) - dt);
  if (B.ramT > 0.4) { return; }                                // shoved: staggering for a moment
  var cx = Math.cos(B.h), cy = Math.sin(B.h);
  if (B.act === "walk") {
    B.charge -= dt;
    var sp = 30 + mad * 8;
    B.h += Math.max(-1.8 * dt, Math.min(1.8 * dt, wrap(toH - B.h)));
    var nx = B.x + cx * sp * dt, ny = B.y + cy * sp * dt;
    if (floor(nx + cx * 24, ny + cy * 24)) { B.x = nx; B.y = ny; } else { B.h += 2 * dt; }   // (it won't walk off on its own)
    if (B.charge <= 0 && d < 280) { B.act = "paw"; B.actT = mad >= 2 ? 0.7 : 1.0; B.h = toH; rc.sound("thud", B.x, B.y, { rate: 0.5, vol: 0.7 }); }
  } else if (B.act === "paw") {                                // pawing the ground, snorting, lining up on you
    B.h += Math.max(-2.2 * dt, Math.min(2.2 * dt, wrap(toH - B.h)));
    if (Math.floor(B.t * 5) !== Math.floor((B.t - dt) * 5)) { rc.blasts.push({ x: B.x - cx * 14 + rand(-6, 6), y: B.y - cy * 14 + rand(-6, 6), age: 0.2, col: "pop" }); }
    if (B.actT <= 0) { B.act = "dash"; B.actT = 1.6; rc.sound("whoosh", B.x, B.y, { rate: 0.5 }); }
  } else if (B.act === "dash") {                               // CHARGE: straight ahead - and it can't steer
    var csp = 175 + mad * 20, dx2 = B.x + cx * csp * dt, dy2 = B.y + cy * csp * dt;
    if (!floor(dx2 + cx * 20, dy2 + cy * 20)) {                // ran out of ring: skids to a stop right on the edge, wobbling
      B.act = "teeter"; B.actT = 2.4 - mad * 0.3; rc.sound("thud", B.x, B.y, { rate: 0.4 });
      rc.views[0].banner = "IT'S TEETERING! PUSH IT!"; rc.views[0].bannerT = 1.4;
    } else { B.x = dx2; B.y = dy2; }
    if (B.act === "dash" && B.actT <= 0) { B.act = "walk"; B.charge = 3.5 - mad * 0.6; }
  } else if (B.act === "teeter") {                             // arms (well, legs) wheeling: one good shove and it's gone
    if (B.actT <= 0) { B.act = "walk"; B.charge = 3.5 - mad * 0.6; B.h = toH; }
  }
}
// ---- GEAR GRINDER: a giant rolling wheel that races you round the lap. It's a touch faster than
// you flat out, so you have to stop it: an orb stops it dead for a moment, a boosted ram spins it
// out. It drops bombs behind it; touching it otherwise flattens you. Beat it to the line.
function wheelPlace(W, tr) {
  var N = tr.N, s0 = ((W.s % N) + N) % N, j = Math.floor(s0), j2 = (j + 1) % N, u = s0 - j;
  var cx = tr.px[j] + (tr.px[j2] - tr.px[j]) * u, cy = tr.py[j] + (tr.py[j2] - tr.py[j]) * u;
  W.x = cx - tr.ty[j] * W.lane; W.y = cy + tr.tx[j] * W.lane; W.ang = tr.ang[j]; W.j = j;
  W.z = 0;
  var g = tr.theme.gaps || [];                                    // over a gap: it bounds across
  for (var q = 0; q < g.length; q++) {
    var a0 = g[q][0] * N - 12, a1 = g[q][1] * N + 12;
    if (s0 > a0 && s0 < a1) { W.z = Math.sin((s0 - a0) / (a1 - a0) * Math.PI) * 26; }
  }
}
function wheelTick(rc, S, h, dt) {
  var W = S.wheel, tr = rc.track, N = tr.N, M = rc.mission, i;
  if (!W) { return false; }
  var seg = Math.max(1, Math.hypot(tr.px[(W.j + 1) % N] - tr.px[W.j], tr.py[(W.j + 1) % N] - tr.py[W.j]));
  var lead = (W.s - h.absIdx) * seg;                             // how far ahead of you it is (world units)
  var sp = lead > 260 ? 122 : lead > 0 ? 140 : lead > -200 ? 152 : 172;   // a bit quicker than you flat out; holds back a little when well ahead
  W.stun = Math.max(0, W.stun - dt); W.inv = Math.max(0, W.inv - dt);
  if (W.stun > 0) { sp = 0; W.spinA += dt * 14; }
  W.s += sp * dt / seg;
  W.lane += (Math.sin(S.t * 0.5) * 14 - W.lane) * Math.min(1, dt * 1.5);   // weaving across the road
  W.roll = (W.roll || 0) + sp * dt * 0.08;
  wheelPlace(W, tr);
  if (W.stun <= 0) {                                             // bombs out the back
    W.bombT -= dt;
    if (W.bombT <= 0) {
      W.bombT = rand(2.2, 3.4);
      S.mines.push({ k: "mine", x: W.x - Math.cos(W.ang) * 22 + rand(-8, 8), y: W.y - Math.sin(W.ang) * 22 + rand(-8, 8), t: 0, fuse: 3.2 });
      rc.sound("whoosh", W.x, W.y, { rate: 1.5, vol: 0.6 });
    }
  }
  for (i = S.mines.length - 1; i >= 0; i--) {                     // the bombs: go off when you get near, or when the fuse runs out
    var mn = S.mines[i]; mn.t += dt;
    if (mn.t > mn.fuse || (mn.t > 0.4 && Math.hypot(h.x - mn.x, h.y - mn.y) < 12 && h.z < 6)) { rc.explode(mn.x, mn.y, 24, "orange", null, "BOMB", 0); S.mines.splice(i, 1); }
  }
  for (i = rc.shots.length - 1; i >= 0; i--) {                   // your orbs: stop it dead
    var sh = rc.shots[i];
    if (sh.owner === h && sh.sw && sh.sw.t < sh.sw.T) { continue; }
    if (W.z < 10 && Math.hypot(sh.x - W.x, sh.y - W.y) < 13) { rc.shots.splice(i, 1); wheelStun(rc, W, 1.6); }
  }
  if (ORBITERS[h.tri] && h.triN > 0 && W.inv <= 0) {             // your triple orbs, if it rolls into them
    for (var on = 0; on < h.triN; on++) {
      var oa = h.orbitA + on * TAU / 3, ox = h.x + Math.cos(oa) * ORBIT_R, oy = h.y + Math.sin(oa) * ORBIT_R;
      if (Math.hypot(ox - W.x, oy - W.y) < 13) { useOrb(h, on); wheelStun(rc, W, 1.6); break; }
    }
  }
  var dW = Math.hypot(h.x - W.x, h.y - W.y);
  if (dW < 14 && h.z < 12 && W.z < 12 && h.fall <= 0) {          // touching it
    var nx = (h.x - W.x) / (dW || 1), ny = (h.y - W.y) / (dW || 1);
    var boosted = (h.boost > 0 && h.boostKind !== "draft") || h.surge > 0;
    if (boosted && W.inv <= 0) { wheelStun(rc, W, 1.2); h.knx = nx * 160; h.kny = ny * 160; h.boost = 0; }
    else if (W.stun > 0) { h.knx = nx * 140; h.kny = ny * 140; }  // (stopped: just a shove)
    else { h.knx = nx * 200; h.kny = ny * 200; if (h.hit(1.2)) { h.squashT = 1.2; rc.sound("splat", h.x, h.y, { rate: 0.7 }); } }   // rolled right over you
    h.x = W.x + nx * 15; h.y = W.y + ny * 15;
  }
  if (h.absIdx >= M.laps * N) { missionEnd(rc, true, "YOU BEAT THE GEAR GRINDER!"); return true; }
  if (W.s >= M.laps * N + 6) { missionEnd(rc, false, "THE GEAR GRINDER WON"); return true; }
  S.n = W.s > h.absIdx ? 2 : 1;
  return false;
}
function wheelStun(rc, W, t) {
  W.stun = Math.max(W.stun, t); W.inv = t + 0.6;
  rc.sound("boom", W.x, W.y, { rate: 1.3, vol: 0.8 }); rc.blasts.push({ x: W.x, y: W.y, z: 20, age: 0, col: "stars" });
  rc.views[0].banner = "STOPPED IT! GET PAST!"; rc.views[0].bannerT = 1.2;
}
function bossHurt(rc, B, x, y, dmg) {
  if (B.inv > 0 || B.dead || B.hid) { return; }               // (dug in: nothing can touch it)
  if (B.kind === 4) { bullPush(rc, B, x, y, dmg > 1 ? 300 : 210); return; }   // the bull: items shove it (only the lava beats it)
  B.hp = Math.max(0, B.hp - (dmg || 1)); B.inv = 0.9;
  var kdx = B.x - x, kdy = B.y - y, kd = Math.hypot(kdx, kdy) || 1, kp = dmg > 1 ? 200 : 140;   // knocked back away from the hit...
  B.kb = [kdx / kd * kp, kdy / kd * kp];
  B.ramT = Math.max(B.ramT || 0, dmg > 1 ? 1.8 : 1.3);         // ...and dazed: can't move, shoot or hurt you for a moment
  if (B.act !== "walk" && B.kind !== 3) { B.act = "walk"; B.charge = 4; }      // knocked out of a charge (the hawk just stays stuck)
  if (B.kind === 3 && B.act === "stuck" && B.hp > 0) {         // the hawk: two hits while it's down, then it shakes it off and flies up
    B.stunN = (B.stunN || 0) + 1;
    if (B.stunN >= 2) { B.act = "rise"; B.actT = 0.7; B.ramT = 0; B.kb = [B.kb[0] * 0.3, B.kb[1] * 0.3]; }
    else { B.actT = B.hp <= B.hp0 / 2 ? 3.4 : 4.2; B.ramT = B.actT; }    // the first hit: the daze starts over (time to line up the second)
  }
  rc.sound("boom", x, y, { rate: 1.3, vol: 0.8 });
  rc.blasts.push({ x: x, y: y, age: 0, col: "spark" });
  rc.views[0].banner = B.hp > 0 ? (dmg > 1 ? "BIG HIT!" : "HIT!") : (rc.mission.bossName || "KING CLAW") + " DEFEATED!"; rc.views[0].bannerT = 1.2;
  if (B.hp <= 0) { B.dead = 0.01; missionEnd(rc, true, "BOSS DEFEATED!"); }
}

// ---- counting: mini-turbos, item hits, balloons popped
(function () {
  var rl = Race.prototype.rollItem;                  // a mission can have its own item mix (the boss: things that hurt it)
  Race.prototype.rollItem = function (k) {
    var P = this.mission && this.mission.pool, A0 = this.track.theme.arena;
    if (P && this.mission.poolFar && A0 && Math.hypot(k.x - A0.cx, k.y - A0.cy) > 280) { P = this.mission.poolFar; }   // (out on the islets: bombs)
    if (!P || k.player < 0) { return rl.apply(this, arguments); }
    var tot = 0, it; for (it in P) { tot += P[it]; }
    var r = Math.random() * tot;
    for (it in P) { r -= P[it]; if (r < 0) { break; } }
    if (TRIPLES[it] && (k.tri || TRIPLES[k.item] || TRIPLES[k.pending])) { it = it === "TURBO3" ? "TURBO" : "RED"; }   // one triple at a time
    return it || "RED";
  };
  var ku = Kart.prototype.update;                     // REVERSE GEAR: the camera faces the way you're going, so steering is flipped to match it
  Kart.prototype.update = function (dt, c, race) {
    if (race && race.mission && missionBack(race.mission) && !this.ai && c && (this.v < 1 || c.gas)) {
      var c2 = new Controls(); for (var key in c) { c2[key] = c[key]; }
      c2.brake = c.gas || c.brake; c2.gas = false; c = c2;  // gas (and auto gas) drives you backwards here; steering left as real reversing - that's the challenge
      var v0 = this.v, r = ku.call(this, dt, c, race);
      if ((this.boost > 0 || this.surge > 0) && this.z <= 0) { this.v = Math.max(-165, v0 - 400 * dt); }   // boost pads (and turbos) shove you backwards too
      return r;
    }
    return ku.call(this, dt, c, race);
  };
  var gb = Kart.prototype.giveBoost;
  Kart.prototype.giveBoost = function (t, kind) {
    if (kind === "blue" || kind === "orange" || kind === "purple") { this.mtCount = (this.mtCount || 0) + 1; }
    return gb.apply(this, arguments);
  };
  var ih = Race.prototype.itemHit;
  Race.prototype.itemHit = function (owner, victim) {
    if (this.mission && owner && owner !== victim) {
      owner.mHits = (owner.mHits || 0) + 1;
      if (victim.balloons !== null && victim.balloons !== undefined) { owner.mPops = (owner.mPops || 0) + 1; }
    }
    return ih.apply(this, arguments);
  };
  var stB = Race.prototype.stealBalloon;
  Race.prototype.stealBalloon = function (thief, vic) {
    var had = thief.gain || 0;
    var r = stB.apply(this, arguments);
    if (this.mission && (thief.gain || 0) > had) { thief.mPops = (thief.mPops || 0) + 1; }
    return r;
  };
})();

// ---- drawing the mission things in the 3D view
function missionSprites(rc, add) {
  var S = rc.ms, i, o;
  for (i = 0; i < S.objs.length; i++) {
    o = S.objs[i];
    if (o.k === "gate" && (o.n < S.n || o.n > S.n + 2)) { continue; }
    if (o.k === "ring" && (o.n < S.n || o.n > S.n + 2)) { continue; }   // passed / a long way on: not shown
    add("mobj", o, o.x, o.y);
  }
  if (S.boss && !(S.boss.dead > 1.6)) { add("mobj", S.boss, S.boss.x, S.boss.y); }
  if (S.boss && S.boss.jmp && S.boss.jmp.pounce) { add("mobj", { land: S.boss.jmp }, S.boss.jmp.x1, S.boss.jmp.y1, 1e6); }
  if (S.mark) { add("mobj", { land: S.mark }, S.mark.x1, S.mark.y1, 1e6); }
  if (S.boss && S.boss.kind === 3 && S.boss.z > 2 && !(S.boss.dead > 0)) { add("mobj", { hshadow: S.boss }, S.boss.x, S.boss.y, 1e6); }   // its shadow on the nest
  for (i = 0; S.bubbles && i < S.bubbles.length; i++) { add("mobj", S.bubbles[i], S.bubbles[i].x, S.bubbles[i].y); }
  for (i = 0; S.fx && i < S.fx.length; i++) { var fq = S.fx[i], fu = Math.min(1, fq.t / 0.45); add("mobj", fq, fq.x + (fq.k.x - fq.x) * fu, fq.y + (fq.k.y - fq.y) * fu); }
  for (i = 0; S.mines && i < S.mines.length; i++) { add("mobj", S.mines[i], S.mines[i].x, S.mines[i].y); }
  for (i = 0; S.pads && i < S.pads.length; i++) { add("mobj", S.pads[i], S.pads[i].x, S.pads[i].y, 1e6); }   // (flat on the road)
  if (S.rails) {
    var cam = rc.humans[0];
    for (i = 0; i < S.rails.length; i++) {
      var rl = S.rails[i], mx = (rl.x0 + rl.x1) / 2, my = (rl.y0 + rl.y1) / 2;
      if (Math.abs(mx - cam.x) + Math.abs(my - cam.y) < 420) { add("mobj", rl, mx, my); }
    }
  }
  for (i = 0; S.shards && i < S.shards.length; i++) { add("shards", S.shards[i], S.shards[i][0], S.shards[i][1]); }
  for (i = 0; S.dirt && i < S.dirt.length; i++) { add("mobj", S.dirt[i], S.dirt[i].x, S.dirt[i].y); }
  for (i = 0; S.sinks && i < S.sinks.length; i++) { add("mobj", S.sinks[i], S.sinks[i].x, S.sinks[i].y, 1e6); }   // (flat on the water: drawn under everything)
  for (i = 0; S.holes && i < S.holes.length; i++) { add("mobj", S.holes[i], S.holes[i].x, S.holes[i].y, 1e6); }
}
// an arch fixed in the world (it doesn't turn to face you): two posts, a two-row chequered banner on top.
// (cx, cy) the middle, (nx, ny) across it, hw half its width, ht its height, ch the banner's row height
function worldArch(R, cx, cy, nx, ny, hw, ht, ch, nc, cA, cB, cPost) {
  var P3 = function (u, hh) { return R.project3(cx + nx * (u * 2 - 1) * hw, cy + ny * (u * 2 - 1) * hw, hh); };
  var pA = pk(cA), pB = pk(cB), pP = pk(cPost);
  [0, 1].forEach(function (u) {                                  // the posts
    var pb = P3(u, 0), pt = P3(u, ht);
    if (!pb || !pt) { return; }
    var pw = Math.max(1, Math.round(R.vp.focal / pb[2] * 1.5));
    fillRectC(Math.round(pb[0] - pw / 2), Math.round(pt[1]), pw, Math.max(1, Math.round(pb[1] - pt[1])), pP);
  });
  for (var cq = 0; cq < nc; cq++) {                               // the banner: each square projected on its own
    for (var rq = 0; rq < 2; rq++) {
      var hT = ht - rq * ch, hB = hT - ch;
      var a0 = P3(cq / nc, hT), a1 = P3((cq + 1) / nc, hT), b0 = P3(cq / nc, hB), b1 = P3((cq + 1) / nc, hB);
      if (!a0 || !a1 || !b0 || !b1) { continue; }
      var xl = Math.min(a0[0], a1[0]), xr = Math.max(a0[0], a1[0]), col = (cq + rq) % 2 ? pB : pA;
      var X0 = Math.round(xl), X1 = Math.max(X0 + 1, Math.round(xr));
      for (var xc = X0; xc < X1; xc++) {
        var fu = xr > xl ? (xc + 0.5 - a0[0]) / (a1[0] - a0[0]) : 0.5; fu = Math.max(0, Math.min(1, fu));
        var yT = a0[1] + (a1[1] - a0[1]) * fu, yB = b0[1] + (b1[1] - b0[1]) * fu;
        fillRectC(xc, Math.round(yT), 1, Math.max(1, Math.round(yB) - Math.round(yT)), col);
      }
    }
  }
}
function missionDraw(R, o, sx, sy, kk, t) {
  if (o.k === "wheel") {                                        // the GEAR GRINDER rolling along
    var wf = o.inv > 0 && o.stun <= 0 && Math.floor(t * 20) % 2 ? 4 : Math.floor(o.roll || 0) % 4;
    var wsc = 26 * kk / 26, wsh = o.stun > 0 ? Math.round(Math.sin(t * 40) * 1.5 * kk) : 0;
    groundShadow(sx, sy, 11 * kk);
    blit(M_WHEEL[wf], sx + wsh, sy, wsc, false, (o.z || 0) * kk);
    if (o.stun > 0) {                                           // dazed: stars round the hub
      for (var ws = 0; ws < 3; ws++) { var wa = t * 7 + ws * TAU / 3; blit(STAR_ON, sx + Math.cos(wa) * 10 * kk, sy, 0.5 * kk, false, (29 + (o.z || 0)) * kk); }
    } else if (Math.floor(t * 10) % 3 === 0) {                  // grinding sparks
      for (var zc2 = 0; zc2 < 2; zc2++) { fillRectC(Math.round(sx + rand(-13, 13) * kk), Math.round(sy - rand(2, 8) * kk), Math.max(1, Math.round(kk)), Math.max(1, Math.round(kk)), pk([255, 200, 80])); }   // sparks off the road
    }
    return;
  }
  if (o.k === "mine") {                                         // one of its bombs, fizzing (flashing faster as it's about to go)
    groundShadow(sx, sy, 4 * kk);
    var fl = (o.fuse - o.t) < 1 ? Math.floor(t * 16) % 2 : Math.floor(t * 4) % 2;
    blit(ICONS.BOMB, sx, sy, 7 * kk / ICONS.BOMB.w, false, kk);
    if (fl) { fillRectC(Math.round(sx - kk), Math.round(sy - 8 * kk), Math.max(1, Math.round(2 * kk)), Math.max(1, Math.round(2 * kk)), pk([255, 80, 40])); }
    return;
  }
  if (o.k === "ring") {                                         // a hoop hanging in the air, square on to the road (fixed in the world)
    var S9 = R.race && R.race.ms, nxt = S9 && o.n === S9.n, RR2 = 7, NP = 40, rc3 = pk(nxt ? [255, 220, 60] : [150, 140, 110]), rc4 = pk(nxt ? [255, 255, 200] : [120, 110, 90]);
    var pts = [];
    for (var rp = 0; rp <= NP; rp++) {
      var ra2 = rp / NP * TAU, lx2 = o.lane + Math.cos(ra2) * RR2, hz = o.z + Math.sin(ra2) * RR2;
      pts.push(R.project3(tr0x(o, lx2), tr0y(o, lx2), hz));
    }
    for (rp = 0; rp < NP; rp++) {                               // a solid band: each piece drawn as a thick line to the next
      var pa2 = pts[rp], pb2 = pts[rp + 1];
      if (!pa2 || !pb2) { continue; }
      var ps2 = Math.max(1, Math.round(R.vp.focal / pa2[2] * 1.4)), steps = Math.max(1, Math.ceil(Math.hypot(pb2[0] - pa2[0], pb2[1] - pa2[1])));
      for (var sq = 0; sq < steps; sq++) {
        var qx = pa2[0] + (pb2[0] - pa2[0]) * sq / steps, qy = pa2[1] + (pb2[1] - pa2[1]) * sq / steps;
        fillRectC(Math.round(qx - ps2 / 2), Math.round(qy - ps2 / 2), ps2, ps2, (rp >> 2) % 2 ? rc4 : rc3);
      }
    }
    return;
  }
  if (o.k === "rail") {                                         // a low red-and-white barrier: a strip of wall, fixed in the world
    var q0 = R.project3(o.x0, o.y0, 0), q1 = R.project3(o.x1, o.y1, 0), u0 = R.project3(o.x0, o.y0, 3.5), u1 = R.project3(o.x1, o.y1, 3.5);
    if (!q0 || !q1 || !u0 || !u1) { return; }
    var xl2 = Math.min(q0[0], q1[0]), xr2 = Math.max(q0[0], q1[0]), cr3 = pk(o.c ? [235, 50, 50] : [250, 250, 250]), crT = pk(o.c ? [150, 30, 30] : [190, 190, 200]);
    for (var xc2 = Math.round(xl2); xc2 < Math.max(Math.round(xl2) + 1, Math.round(xr2)); xc2++) {
      var f3 = xr2 > xl2 ? Math.max(0, Math.min(1, (xc2 + 0.5 - q0[0]) / (q1[0] - q0[0]))) : 0.5;
      var yT2 = Math.round(u0[1] + (u1[1] - u0[1]) * f3), yB2 = Math.round(q0[1] + (q1[1] - q0[1]) * f3);
      fillRectC(xc2, yT2, 1, Math.max(1, yB2 - yT2), cr3); fillRectC(xc2, yT2, 1, 1, crT);
    }
    return;
  }
  if (o.k === "mpad") {                                         // a boost pad on the road: chevrons, each strip projected
    var PW = 8, PL = 6, rows = 10;
    for (var pr = 0; pr < rows; pr++) {
      var va = -PL + pr * 2 * PL / rows, vb = va + 2 * PL / rows;
      var L0 = R.project(o.x + o.tx * va + o.ty * PW, o.y + o.ty * va - o.tx * PW), R0 = R.project(o.x + o.tx * va - o.ty * PW, o.y + o.ty * va + o.tx * PW);
      var L1 = R.project(o.x + o.tx * vb + o.ty * PW, o.y + o.ty * vb - o.tx * PW), R1 = R.project(o.x + o.tx * vb - o.ty * PW, o.y + o.ty * vb + o.tx * PW);
      if (!L0 || !R0 || !L1 || !R1) { continue; }
      var xa = Math.min(L0[0], R0[0]), xb = Math.max(L0[0], R0[0]);
      for (var px3 = Math.round(xa); px3 < Math.max(Math.round(xa) + 1, Math.round(xb)); px3++) {
        var fa = xb > xa ? Math.max(0, Math.min(1, (px3 + 0.5 - L0[0]) / (R0[0] - L0[0]))) : 0.5;
        var y0p = L0[1] + (R0[1] - L0[1]) * fa, y1p = L1[1] + (R1[1] - L1[1]) * fa;
        var across = Math.abs(fa * 2 - 1) * PW, along = va + PL + across * 0.9 - t * 12;
        var edge = pr === 0 || pr === rows - 1 || fa < 0.06 || fa > 0.94;
        var cc = edge ? [255, 255, 255] : (Math.floor(along / 3.5) & 1) ? [255, 240, 90] : [30, 150, 255];
        fillRectC(px3, Math.round(Math.min(y0p, y1p)), 1, Math.max(1, Math.round(Math.abs(y0p - y1p))), pk(cc));
      }
    }
    return;
  }
  var S = R.race && R.race.ms;
  if (o.k === "coin") {
    var sw = Math.abs(Math.cos(t * 4 + o.x * 0.1));             // spinning
    blit(M_COIN, sx, sy, 8 * kk / M_COIN.w, false, (4 + Math.sin(t * 3 + o.y) * 1) * kk);
    return;
  }
  if (o.k === "ibox") {
    groundShadow(sx, sy, 5.5 * kk);
    var BF = o.fake ? [FAKE_FRAMES[0]] : BOX_FRAMES;           // (fakes: plain red)
    blit(BF[Math.floor(t * 8) % BF.length], sx, sy, 6 * kk / 8, false, (2.5 + Math.sin(t * 4 + o.ph)) * kk);
    return;
  }
  if (o.k === "sbox") {
    if (o.back > 0) { return; }
    groundShadow(sx, sy, 5.5 * kk);
    var bob = (2.5 + Math.sin(t * 4 + o.ph)) * kk;
    blit(BOX_FRAMES[Math.floor(t * 8) % BOX_FRAMES.length], sx, sy, 6 * kk / 8, false, bob);
    blit(SURGE_SPR, sx, sy, 6 * kk / SURGE_SPR.w, false, bob + 9 * kk);     // the star it holds, floating on top
    return;
  }
  if (o.k === "crit") {                                        // a little red crab, scuttling (claws snapping)
    darkenRectC((sx | 0) - ((6 * kk) | 0), (sy | 0) - 1, (12 * kk) | 0, 2, 0.5);
    if (o.dead) {                                              // tumbling through the air
      var tf = Math.floor(o.dead * 16) % 4;
      blit(tf < 2 ? M_CRAB_S[0] : M_CRAB_UP, sx, sy, 14 * kk / 9, tf % 2 === 1, Math.max(0, o.z) * kk);
      return;
    }
    blit(M_CRAB_S[Math.floor(t * 8 + o.ph) % 2], sx, sy, 14 * kk / 9, Math.sin(o.a) < 0, Math.abs(Math.sin(t * 12 + o.ph)) * kk);
    return;
  }
  if (o.k === "flag") {                                        // a chequered banner across the road, fixed in the world
    worldArch(R, o.x, o.y, -o.ty, o.tx, ROAD_R, 18, 3, 2 * Math.round(ROAD_R / 3), [250, 250, 250], [20, 20, 24], [60, 60, 70]);
    return;
  }
  if (o.k === "crate") { darkenRectC((sx | 0) - ((5 * kk) | 0), (sy | 0) - 1, (10 * kk) | 0, 2, 0.5); blit(M_CRATE, sx, sy, 9 * kk / M_CRATE.w, false, 0); return; }
  if (o.k === "gate") {
    var nextG = S && o.n === S.n;
    worldArch(R, o.x, o.y, -o.ty, o.tx, GATE_W / 2, 11, 1.5, 8,
              nextG ? [80, 240, 255] : [110, 110, 150], nextG ? [255, 255, 255] : [70, 70, 100], nextG ? [40, 130, 140] : [60, 60, 82]);
    var pTop = R.project3(o.x, o.y, 11), ts = kk > 1.3 ? 2 : 1, num = String(o.n + 1), tw0 = num.length * 4 * ts + 3 * ts;
    if (!pTop) { return; }
    sx = pTop[0]; var ty0 = Math.round(pTop[1] - 7 * ts - 2);
    if (kk > 0.35) {                                            // the number on a plate above it
      fillRectC(Math.round(sx - tw0 / 2) - 1, ty0 - 2, tw0 + 2, 5 * ts + 4, pk(nextG ? [255, 255, 255] : [40, 40, 60]));
      fillRectC(Math.round(sx - tw0 / 2), ty0 - 1, tw0, 5 * ts + 2, pk(nextG ? [20, 90, 140] : [70, 70, 100]));
      drawTextC(num, sx + 1, ty0 + 1, [255, 255, 255], ts);
    }
    return;
  }
  if (o.land) {                                                 // where it's going to land: a red ring closing in, a shadow growing
    var Ju = Math.min(1, o.land.t / o.land.T), LR = Math.min(FBW * 0.3, 22 * kk * (1.25 - Ju * 0.45)), LN = Math.max(16, Math.min(160, Math.round(LR * 1.6)));
    for (var lq = 0; lq < LN; lq++) {
      var la = lq / LN * TAU + t * 2;
      fillRectC(Math.round(sx + Math.cos(la) * LR), Math.round(sy + Math.sin(la) * LR * 0.35), Math.max(1, Math.round(kk * 1.5)), Math.max(1, Math.round(kk)), pk(Math.floor(t * 10) % 2 ? [255, 60, 50] : [255, 220, 80]));
    }
    darkenRectC(Math.round(sx - LR * Ju * 0.8), Math.round(sy - LR * 0.12 * Ju), Math.round(LR * Ju * 1.6), Math.max(1, Math.round(LR * 0.24 * Ju)), 0.5);
    return;
  }
  if (o.sink) {                                                 // a whirlpool: ripples swirling in, then a dark hole
    var op = o.t > o.warn && o.t < o.warn + o.open, gr = op ? Math.min(1, (o.t - o.warn) / 0.4) : o.t < o.warn ? 0 : Math.max(0, 1 - (o.t - o.warn - o.open) / 0.5);
    var RR = 14 * kk, q2;
    if (gr > 0) {                                               // the hole
      for (var ry = -Math.ceil(RR * 0.35 * gr); ry <= Math.ceil(RR * 0.35 * gr); ry++) {
        var hw2 = RR * gr * Math.sqrt(Math.max(0, 1 - (ry / (RR * 0.35 * gr + 0.01)) * (ry / (RR * 0.35 * gr + 0.01))));
        fillRectC(Math.round(sx - hw2), Math.round(sy + ry), Math.max(1, Math.round(hw2 * 2)), 1, pk(Math.abs(ry) < RR * 0.2 * gr ? [14, 40, 80] : [30, 80, 140]));
      }
    }
    for (q2 = 0; q2 < 14; q2++) {                               // foam spiralling in
      var ph = (q2 / 14 + o.t * (op ? 0.9 : 0.45)) % 1, rr = RR * (1.6 - ph * (op ? 1 : 1.3)), aa = q2 * 2.4 + o.t * (op ? 6 : 3);
      var wcol = o.t < o.warn && Math.floor(o.t * 6) % 2 ? [255, 255, 255] : [210, 240, 255];
      fillRectC(Math.round(sx + Math.cos(aa) * rr), Math.round(sy + Math.sin(aa) * rr * 0.35), Math.max(1, Math.round(kk * 1.5)), 1, pk(wcol));
    }
    return;
  }
  if (o.wind) {                                                 // a streak of wind
    var wl2 = Math.max(2, Math.round(7 * kk));
    fillRectC(Math.round(sx - wl2 / 2), Math.round(sy - o.z * kk), wl2, Math.max(1, Math.round(kk * 0.6)), pk([236, 244, 255]));
    return;
  }
  if (o.hshadow) {                                              // the hawk's shadow down on the nest: where it is (and how high)
    var hb = o.hshadow, hs = Math.max(0.4, 1 - hb.z / 120), hwid = 34 * kk * hs;
    darkenRectC(Math.round(sx - hwid / 2), Math.round(sy - 1.5 * kk), Math.round(hwid), Math.max(1, Math.round(3 * kk)), 0.55);
    return;
  }
  if (o.feather) { blit(M_FEATHER, sx, sy, 5 * kk / M_FEATHER.w, Math.floor(t * 8 + o.x) % 2 === 0, (3 + Math.sin(t * 10 + o.x) * 1.5) * kk); return; }
  if (o.wood) {                                                 // a wood chip / plank, tumbling
    var wl = Math.max(1, Math.round((o.big ? 3.5 : 2) * kk)), wh = Math.max(1, Math.round(kk)), wf = Math.floor(t * 10 + o.ph) % 2;
    fillRectC(Math.round(sx - (wf ? wh : wl) / 2), Math.round(sy - o.z * kk - (wf ? wl : wh)), wf ? wh : wl, wf ? wl : wh, pk(o.big ? [196, 140, 72] : [140, 92, 46]));
    return;
  }
  if (o.cfx) {                                                  // a coin picked up: spins up out of the ground into your kart, sparkling
    var cu = Math.min(1, o.t / 0.45);
    var csq = Math.max(0.15, Math.abs(Math.cos(o.t * 22)));
    var cz = (4 + Math.sin(Math.PI * cu) * 16) * kk, cs = 8 * kk / M_COIN.w * (1 - cu * 0.5);
    blit(M_COIN, sx, sy, cs * csq, false, cz, cs);
    for (var cq = 0; cq < 6; cq++) {
      var ca = cq / 6 * TAU + o.t * 4, crr = (3 + cu * 9) * kk;
      fillRectC(Math.round(sx + Math.cos(ca) * crr), Math.round(sy - cz - 4 * kk + Math.sin(ca) * crr * 0.6), Math.max(1, Math.round(kk)), Math.max(1, Math.round(kk)), pk(cq % 2 ? [255, 255, 200] : [255, 214, 60]));
    }
    return;
  }
  if (o.dirt) {                                                 // a clod of dirt / a glowing bit of rock
    var dz = Math.max(1, Math.round((o.big ? 2.4 : 1.5) * kk));
    fillRectC(Math.round(sx - dz / 2), Math.round(sy - o.z * kk - dz), dz, dz, pk(o.hot ? (Math.floor(t * 12 + o.x) % 2 ? [255, 200, 60] : [255, 110, 30]) : o.big ? [110, 72, 50] : [150, 104, 70]));
    return;
  }
  if (o.hole) { blit(M_HOLE, sx, sy + 2 * kk, 30 * kk / M_HOLE.w * Math.min(1, o.life), false, 0); return; }   // (shrinks away as it fills in)
  if (o.trail) { var tz = Math.max(1, Math.round(3 * kk * Math.min(1, o.life))); fillRectC(Math.round(sx - tz), Math.round(sy - tz / 2), tz * 2, tz, pk([86, 56, 40])); return; }
  if (o.fire) { blit(M_FIRE, sx, sy, 8 * kk / M_FIRE.w, false, (4 + Math.sin(t * 12 + o.x) * 0.6) * kk); return; }
  if (o.hp !== undefined) {                                     // right up close: true size (no shrinking), but see-through so it doesn't hide everything
    var bigK = H * 0.42 / 28;
    if (kk > bigK * 1.15) { BLIT_HALF = true; }                     // (half see-through - a clean blend, no dots)
    kk = Math.min(kk, 11);                                      // (past this it's bigger than the screen anyway)
  }
  if (o.hp !== undefined && o.ramT > 0.4 && !(o.dead > 0) && !o.hid) {   // dazed: stars going round its head
    for (var ds = 0; ds < 3; ds++) {
      var da = t * 7 + ds * TAU / 3;
      blit(STAR_ON, sx + Math.cos(da) * 13 * kk, sy, 0.5 * kk, false, (31 + Math.sin(da) * 2.5 + (o.z || 0)) * kk);
    }
  }   // (right up against it: it doesn't fill the screen and hide everything)
  if (o.hp !== undefined && o.kind === 4) {                     // the bull
    var bsc = 40 * kk / 26, bl2 = (o.z || 0) * kk, topY4 = (R.vp ? R.vp.y0 : 0) + 3;
    if (o.gone || (o.fallT > 1.3)) { return; }                  // (under the lava)
    if ((o.z || 0) < 0 && R.zoccOn) { var pz = R.project(o.x, o.y); if (pz) { BLIT_Z = pz[2] - 6; } }   // below the ring's edge: hidden behind the ring (not seen through the floor)
    if (bl2 > 0) { bl2 = Math.max(0, Math.min(bl2, sy - M_BULL[0].h * bsc - topY4)); }
    var bfr = 0, hot = o.act === "leap" || (o.hotT > 0 && Math.floor(t * 8) % 2);
    if (o.inv > 0 && Math.floor(t * 20) % 2) { bfr = 3; }
    else if (o.fallT > 0 || o.act === "leap") { bfr = 1 + Math.floor(t * 14) % 2; }   // legs flailing
    else if (o.act === "paw" || o.act === "dash") { bfr = o.act === "dash" ? 1 + Math.floor(t * 16) % 2 : (Math.floor(t * 5) % 2 ? 4 : 0); }
    else if ((o.spd || 0) > 4) { bfr = [0, 1, 0, 2][Math.floor(t * 8) % 4]; }
    if (hot && bfr !== 3) { bfr = 4; }
    var bsh = o.act === "teeter" ? Math.round(Math.sin(t * 22) * 2.5 * kk) : o.act === "paw" ? Math.round(Math.sin(t * 50) * kk) : 0;
    if (o.fallT > 0.45) {                                       // sinking: less of it showing above the lava each moment
      var nC = M_BULL_CROP.length - 1, keep = Math.max(1, Math.round(nC - (o.fallT - 0.45) / 0.85 * nC));
      blit(M_BULL_CROP[keep], sx + Math.round(Math.sin(t * 30) * kk), sy, bsc, false, -20 * kk);
      return;
    }
    if (o.act === "leap" && o.lp) {                             // its shadow on the ring where it'll land
      var AR = R.race.track.theme.arena, lpx = R.project(AR.cx, AR.cy);
      if (lpx) { var shw = 32 * R.vp.focal / lpx[2] * (0.3 + 0.7 * Math.min(1, o.lp.t / o.lp.T)); darkenRectC(Math.round(lpx[0] - shw / 2), Math.round(lpx[1]) - 2, Math.round(shw), 4, 0.45); }
    } else if (!(o.z < 0)) { darkenRectC((sx | 0) - ((16 * kk) | 0), (sy | 0) - 2, (32 * kk) | 0, 4, 0.45); }
    blit(M_BULL[bfr], sx + bsh, sy, bsc, false, bl2);
    return;
  }
  if (o.hp !== undefined && o.kind === 3) {                     // the hawk
    var fr = o.act === "stuck" ? (o.inv > 0 && Math.floor(t * 20) % 2 ? 2 : 1) : o.act === "dive" ? 1 : Math.floor(t * (o.act === "aim" ? 14 : 6)) % 2;
    if (o.inv > 0 && Math.floor(t * 20) % 2) { fr = 2; }
    var hsc = 44 * kk / 30, hl = (o.z || 0) * kk;
    if (o.dead > 0) { hl = -o.dead * 10 * kk; hsc *= Math.max(0.1, 1 - o.dead * 0.5); }
    var topY2 = (R.vp ? R.vp.y0 : 0) + 3;
    if (hl > 0) { hl = Math.max(0, Math.min(hl, sy - M_HAWK[fr].h * hsc - topY2)); }
    if (o.act === "stuck") { hl = -3 * kk; }                    // (beak in the nest)
    var shk = o.act === "stuck" ? Math.round(Math.sin(t * 40) * kk) : 0;
    blit(M_HAWK[fr], sx + shk, sy, hsc, false, hl);
    if (o.zapped > 0 && Math.floor(t * 12) % 2) {               // crackling
      for (var zc = 0; zc < 4; zc++) { fillRectC(Math.round(sx + rand(-18, 18) * kk), Math.round(sy - rand(4, 22) * kk), Math.max(1, Math.round(kk)), Math.max(2, Math.round(3 * kk)), pk([255, 250, 140])); }
    }
    return;
  }
  if (o.hp !== undefined && o.kind === 2) {                     // the mole
    if (o.act === "under" || o.act === "rise") {                // a mound pushing along (swelling, shaking and glowing before it bursts)
      var ru = o.act === "rise" ? 1 - Math.max(0, o.actT) / 0.8 : 0;
      var rs = o.act === "rise" ? Math.round(Math.sin(t * (40 + ru * 50)) * (1 + ru * 1.5) * kk) : Math.round(Math.sin(t * 25) * 0.6 * kk);
      var ms = (18 + ru * 14 + (o.act === "under" ? Math.sin(t * 14) * 1.5 : 0)) * kk / M_MOUND.w;
      if (o.act === "rise") { darkenRectC((sx | 0) - ((22 * kk) | 0), (sy | 0) - 2, (44 * kk) | 0, 4, 0.35 + ru * 0.25); }   // the warning shadow grows
      blit(o.act === "rise" && Math.floor(t * (6 + ru * 14)) % 2 ? M_MOUND2 : M_MOUND, sx + rs, sy, ms, false, 0); return;
    }
    if (o.act === "sink" || o.act === "burst") {                // half in the ground: only the top shows, wriggling down / shooting up
      var su = o.act === "sink" ? 1 - Math.max(0, o.actT) / 0.9 : Math.max(0, o.actT) / 0.4;   // (0 = all out, 1 = all under)
      var rowsV = Math.max(1, Math.min(MOLE_ROWS.length, Math.round(MOLE_ROWS.length * (1 - su))));
      var wig = o.act === "sink" ? Math.round(Math.sin(t * 38) * 1.5 * kk) : 0;
      var jumpZ = o.act === "burst" ? Math.sin(Math.PI * (1 - su)) * 10 * kk : 0;
      blit(M_HOLE, sx, sy + 2 * kk, 34 * kk / M_HOLE.w, false, 0);
      if (rowsV < MOLE_ROWS.length || !jumpZ) { blit(M_MOLE_CROP[rowsV], sx + wig, sy, 40 * kk / 26, false, jumpZ); }
      else { blit(M_MOLE[0], sx, sy, 40 * kk / 26, false, jumpZ); }
      return;
    }
    var msc = 40 * kk / 26;
    if (o.dead > 0) { msc *= Math.max(0.1, 1 - o.dead * 0.5); }
    darkenRectC((sx | 0) - ((16 * kk) | 0), (sy | 0) - 2, (32 * kk) | 0, 4, 0.45);
    var sink = 0;
    var bob = o.act === "walk" ? Math.abs(Math.sin(t * 6)) * 1.5 * kk : 0;
    if (o.cooled > 0 && Math.floor(t * 5) % 2) {                // steam coming off it
      for (var sm = 0; sm < 3; sm++) { var sph = (t * 0.8 + sm / 3) % 1; fillRectC(Math.round(sx + (sm - 1) * 9 * kk + Math.sin(t * 3 + sm) * 2 * kk), Math.round(sy - (28 + sph * 14) * kk), Math.max(2, (3 * kk) | 0), Math.max(2, (3 * kk) | 0), pk([235, 240, 250])); }
    }
    blit(o.inv > 0 && Math.floor(t * 20) % 2 ? M_MOLE[1] : o.cooled > 0 ? M_MOLE_COOL : M_MOLE[0], sx, sy, msc, false, o.dead > 0 ? -o.dead * 10 * kk : sink + bob + (o.z || 0) * kk);
    return;
  }
  if (o.hp === undefined && o.vx !== undefined) {              // a bubble
    blit(M_BUBBLE, sx, sy, 7 * kk / M_BUBBLE.w, false, (3 + Math.sin(t * 9 + o.x) * 0.8) * kk);
    return;
  }
  if (o.hp !== undefined) {                                     // the boss
    var B = o, sc = 40 * kk / 26;
    if (B.dead > 0) { sc *= Math.max(0.1, 1 - B.dead * 0.5); }
    darkenRectC((sx | 0) - ((16 * kk) | 0), (sy | 0) - 2, (32 * kk) | 0, 4, 0.45);
    var up = B.act === "wind" || B.act === "crouch" ? true : B.act === "dash" ? false : Math.floor(t * 3) % 2 === 0;
    var spr = B.inv > 0 && Math.floor(t * 20) % 2 ? M_CRAB[2] : M_CRAB[up ? 0 : 1];
    var bsp = B.spd || 0;
    if (spr !== M_CRAB[2] && bsp > 4 && !(B.z > 0) && !(B.dead > 0)) {   // walking: the legs scuttle (faster when it's quicker)
      B.legT = (B.legT || 0) + Math.min(0.05, bsp * 0.0006);
      var lf = Math.floor(B.legT * 10) % 4;
      if (lf === 1 || lf === 3) { spr = M_CRAB_WALK[lf === 1 ? 0 : 1][up ? 0 : 1]; }
    }
    var shake = B.act === "wind" || B.act === "crouch" ? Math.round(Math.sin(t * 60) * kk) : 0;
    var lift = B.dead > 0 ? -B.dead * 10 * kk : (B.z || 0) * kk, topY = (R.vp ? R.vp.y0 : 0) + 3;
    if (lift > 0) { lift = Math.max(0, Math.min(lift, sy - spr.h * sc - topY)); }   // (a leap close up: kept on screen, claws and all)
    blit(spr, sx + shake, sy, sc, false, lift);
  }
}
function drawTextC(s, x, y, col, size) { var o = OX, oy = OY; OX = 0; OY = 0; drawText(s, Math.round(x), Math.round(y), col, size, "c"); OX = o; OY = oy; }

// ---- HUD: the goal, progress and time left
var MISSION_WORD = { coins: "COINS", gates: "GATES", smash: "CRATES", drift: "TURBOS", hits: "HITS", balloons: "POPS" };
function missionHud(g, rc) {
  var M = rc.mission, S = rc.ms;
  if (!S) { return; }
  if (rc.state === "intro" || rc.state === "countdown") {      // the mission card
    var y0 = 44;
    darkenRect(20, y0, W - 40, 42, 0.6);
    drawText("MISSION " + missionKey(g.missionLv || 0, g.missionSel || 0), W / 2, y0 + 5, [120, 255, 200], 1, "c");
    drawText(M.name, W / 2, y0 + 15, [255, 255, 255], 2, "c");
    drawText(M.goal, W / 2, y0 + 31, [255, 230, 150], 1, "c");
    return;
  }
  if (rc.go > 0) { return; }                                   // (FIGHT! / GO! has the screen)
  var left = Math.max(0, (M.time || 0) - (S.done ? S.time : S.t));
  var by = TOUCH_FULL ? 30 : 24, txt;
  if (M.type === "rival") { txt = rc.ranked.indexOf(rc.humans[0]) === 0 ? "AHEAD!" : "BEHIND"; }
  else if (M.type === "nofall" || (M.type === "reverse" && S.goalIdx === undefined)) { txt = "LAP " + S.n + "%"; }
  else if (M.type === "place") { txt = "PLACE " + S.n + "/" + rc.karts.length; }
  else if (M.type === "boxes") { txt = "BOXES " + S.n + "/" + M.n; }
  else if (M.type === "critters") { txt = "CRABS " + S.n + "/" + M.n; }
  else if (M.type === "reverse" && S.goalIdx !== undefined) { txt = "TO THE FLAG " + S.n + "%"; }
  else if (M.type === "chase") {
    var gapW = S.wheel ? S.wheel.s - (rc.humans[0].absIdx) : 0;
    txt = gapW > 0 ? "GRINDER LEADS" : "YOU LEAD";
  }
  else if (M.type === "rings") { txt = "RINGS " + S.n + "/" + S.objs.length; }
  else if (M.type === "tricks") { txt = "TRICKS " + Math.min(S.n, M.n) + "/" + M.n; }
  else if (M.type === "boss") { txt = M.bossName || "KING CLAW"; }
  else { txt = (MISSION_WORD[M.type] || "") + " " + Math.min(S.n, M.n) + "/" + M.n; }
  var tw = Math.max(textW(txt, 1), 30) + 10;
  var bat = M.battle;                                           // (battle: the time's already shown at the top left)
  darkenRect(W / 2 - 34, by, 68, bat ? 11 : 20, 0.55);
  drawText(txt, W / 2, by + 3, [255, 255, 255], 1, "c");
  if (!bat) { drawText(fmtTime(left).slice(0, -3), W / 2, by + 12, left < 10 && Math.floor(g.t * 4) % 2 ? [255, 90, 90] : [255, 230, 120], 1, "c"); }
  if (M.type === "boss" && S.boss) {                            // its health
    var B = S.boss, bw = 60;
    fillRect(W / 2 - bw / 2 - 1, by + 12, bw + 2, 5, pk([20, 10, 10]));
    fillRect(W / 2 - bw / 2, by + 13, Math.round(bw * Math.max(0, B.hp) / B.hp0), 3, pk([255, 70, 60]));
  }
}
(function () {
  var dh = Game.prototype.drawHud;
  Game.prototype.drawHud = function (rc, pi) { dh.call(this, rc, pi); if (rc.mission && !rc.podium && !(rc.ms && rc.ms.done)) { missionHud(this, rc); } };
  var hl = hudLap;
  hudLap = function (lap, time, HL, game, p) {
    var rc = game && game.race;
    if (rc && rc.mission && !rc.mission.laps) { if (p) { game.drawCoins(p, HL.x, HL.y); } return; }
    hl(lap, time, HL, game, p);
  };
})();

// ---- the game side: menu, starting one, the result
(function () {
  var sr = Game.prototype.startRace;
  Game.prototype.startRace = function () {
    if (this.mode !== "mission") { return sr.apply(this, arguments); }
    var M = missionDef(this.missionLv || 0, this.missionSel || 0);
    var rArgs = { humans: this.sel.slice(0, 1),
                  opts: { mode: M.battle ? "battle" : "vs", cc: 1, karts: this.kartSel.slice(0, 1), mission: M } };
    this.race = new Race(this.track, rArgs.humans, rArgs.opts);
    this.race.args = rArgs;
    this.race.humans[0].banner = profLoad().banner || "plain";
    this.race.humans[0].nameTxt = profName();
    this.state = "race";
  };
  var ro = Game.prototype.raceOver;
  Game.prototype.raceOver = function () {
    if (this.mode !== "mission") { return ro.apply(this, arguments); }
    var rc = this.race, S = rc.ms || {}, M = rc.mission, key = missionKey(this.missionLv || 0, this.missionSel || 0);
    var rank = 0;
    if (S.ok) { rank = S.time <= M.star[0] ? 3 : S.time <= M.star[1] ? 2 : 1; }
    var SV = missionSaveLoad(), old = SV[key] || 0, coins = 0;
    if (rank > old) {                                       // better than before: save it, coins for each new star
      SV[key] = rank; missionSave(SV);
      coins = (rank - old) * 10;
      var ST = statsLoad(); ST.bank = (ST.bank || 0) + coins; statsSave(ST);
    }
    this.mres = { ok: !!S.ok, rank: rank, old: old, time: S.time || 0, why: S.why || "", coins: coins, key: key };
    this.go("mresult");
  };
  var qr = Game.prototype.quitRace;
  Game.prototype.quitRace = function () {
    if (this.mode === "mission") { this.go("missions"); this.cursor = this.missionSel || 0; return; }
    return qr.apply(this, arguments);
  };
  // mission list + result screens: their own update and drawing
  var up = Game.prototype.update;
  Game.prototype.update = function (dt, inp) {
    var st = this.state;
    if ((st !== "missions" && st !== "mresult" && st !== "mbrief") || this.boot) { return up.apply(this, arguments); }
    this.t += dt; this.sounds(); this.bgStep(dt);
    if (st !== this.stSeen) { this.stSeen = st; this.stT = 0; }
    this.stT += dt; this.attract += dt * 25;
    var m = inp.menu;
    if (st === "missions") {
      var c = this.cursor;
      var nL = MISSION_LEVELS.length, lv0 = this.missionLv || 0;
      if (m.left) { if (c % 3 === 0 && lv0 > 0) { this.missionLv = lv0 - 1; this.cursor = c + 2; Sfx.play("hover"); } else { this.cursor = (c + 8) % 9; } }   // off the side: the next / last level
      if (m.right) { if (c % 3 === 2 && lv0 < nL - 1) { this.missionLv = lv0 + 1; this.cursor = c - 2; Sfx.play("hover"); } else { this.cursor = (c + 1) % 9; } }
      if (m.up) { this.cursor = (c + 6) % 9; }
      if (m.down) { this.cursor = (c + 3) % 9; }
      this.missionSel = this.cursor;
      if (m.back) { this.goBack(); }
      else if (m.confirm) { this.missionGo(this.cursor); }
    } else if (st === "mbrief") {
      if (m.confirm && this.stT > 0.25) { this.missionLoad(); }
      else if (m.back) { this.go("missions"); this.cursor = this.missionSel || 0; }
    } else {
      var L = this.mresItems();
      if (m.up) { this.cursor = (this.cursor + L.length - 1) % L.length; }
      if (m.down) { this.cursor = (this.cursor + 1) % L.length; }
      if (m.confirm && this.stT > 0.5) { this.mresChoose(L[this.cursor]); }
      else if (m.back) { this.go("missions"); this.cursor = this.missionSel || 0; }
    }
  };
  Game.prototype.missionGo = function (i) {
    if (!missionOpen(this.missionLv || 0, i)) { this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
    this.missionSel = i; Sfx.play("select");
    this.go("mbrief");                                  // what you have to do, before it loads
  };
  Game.prototype.missionLoad = function () {
    Sfx.play("select");
    this.loadTrack(themeByName(missionDef(this.missionLv || 0, this.missionSel || 0).track), "race");
  };
  Game.prototype.mresItems = function () {
    var r = this.mres || {}, L = ["RETRY"];
    if (r.ok && (this.missionSel || 0) < 8 && missionOpen(this.missionLv || 0, (this.missionSel || 0) + 1)) { L.unshift("NEXT MISSION"); }
    if (r.ok && (this.missionSel || 0) === 8 && MISSION_LEVELS[(this.missionLv || 0) + 1]) { L.unshift("NEXT LEVEL"); }
    L.push("MISSION LIST");
    return L;
  };
  Game.prototype.mresChoose = function (what) {
    Sfx.play("select");
    if (what === "NEXT MISSION") { this.missionGo((this.missionSel || 0) + 1); }
    else if (what === "NEXT LEVEL") { this.missionLv = (this.missionLv || 0) + 1; this.missionGo(0); }
    else if (what === "RETRY") { this.missionLoad(); }
    else { this.go("missions"); this.cursor = this.missionSel || 0; }
  };
  var ri = Game.prototype.renderInner;
  Game.prototype.renderInner = function () {
    var st = this.state;
    if ((st !== "missions" && st !== "mresult" && st !== "mbrief") || this.boot) { return ri.apply(this, arguments); }
    this.hot = []; this.drags = [];
    setClip(0, 0, FBW, H);
    this.drawAttract();
    if (st === "missions") { this.drawMissions(); } else if (st === "mbrief") { this.drawBrief(); } else { this.drawMres(); }
    this.drawToast(); this.drawPress();
  };
  Game.prototype.drawMissions = function () {
    var self = this, lv = this.missionLv || 0, Lv = MISSION_LEVELS[lv], SV = missionSaveLoad();
    darkenRect(0, 0, W, H, 0.35);
    this.backButton(function () { self.goBack(); });
    drawText("MISSIONS", W / 2, 6, [120, 255, 200], 2, "c");
    drawText(Lv.name, W / 2, 20, Lv.col || [200, 200, 235], 1, "c");
    var nL = MISSION_LEVELS.length;                     // arrows to the other levels
    if (lv > 0) { outlText("<", W / 2 - 40, 19, [255, 230, 90], 1, "c"); this.addHot(W / 2 - 56, 14, 30, 14, function () { self.missionLv = lv - 1; Sfx.play("hover"); }); }
    if (lv < nL - 1) { outlText(">", W / 2 + 40, 19, [255, 230, 90], 1, "c"); this.addHot(W / 2 + 26, 14, 30, 14, function () { self.missionLv = lv + 1; Sfx.play("hover"); }); }
    for (var i = 0; i < 9; i++) {
      (function (i) {
        var cx = 24 + (i % 3) * 66, cy = 30 + Math.floor(i / 3) * 30, on = i === self.cursor, open = missionOpen(lv, i);
        var key = missionKey(lv, i), rank = SV[key] || 0, boss = i === 8;
        fillRect(cx - 1, cy - 1, 62, 26, pk(on ? [255, 230, 90] : boss ? [200, 60, 60] : [90, 90, 140]));
        fillRect(cx, cy, 60, 24, pk(open ? (boss ? [70, 20, 24] : [24, 30, 60]) : [20, 20, 28]));
        drawText(boss ? "BOSS" : key, cx + 30, cy + 3, open ? (boss ? [255, 140, 120] : [255, 255, 255]) : [90, 90, 110], 1, "c");
        if (!open) { drawText("LOCKED", cx + 30, cy + 14, [90, 90, 110], 1, "c"); }
        else {
          for (var s = 0; s < 3; s++) { drawStar(cx + 18 + s * 12, cy + 12, 1, s < rank); }
        }
        self.addHot(cx - 2, cy - 2, 64, 28, function () {
          if (self.cursor === i) { self.missionGo(i); } else { self.cursor = i; self.missionSel = i; }
        }, function () { self.cursor = i; self.missionSel = i; });
      })(i);
    }
    var M = missionDef(lv, this.cursor), op = missionOpen(lv, this.cursor);
    darkenRect(10, 122, W - 20, 30, 0.55);
    drawText(op ? M.name : "???", W / 2, 125, [255, 230, 120], 1, "c");
    drawText(op ? M.goal : (this.cursor === 8 ? "CLEAR ALL 8 MISSIONS FIRST" : this.cursor === 0 && lv > 0 ? "BEAT THE " + (MISSION_LEVELS[lv - 1].name) + " BOSS FIRST" : "CLEAR THE ONE BEFORE"), W / 2, 135, [220, 220, 255], 1, "c");
    if (op) { drawText(M.time ? "TIME LIMIT " + fmtTime(M.time).slice(0, -3) : "", W / 2, 145, [150, 150, 190], 1, "c"); }
    if (this.buyMsgT > 0) { darkenRect(40, 70, 160, 16, 0.8); drawText("NOT OPEN YET", W / 2, 75, [255, 120, 120], 1, "c"); }
  };
  Game.prototype.drawBrief = function () {
    var self = this, lv = this.missionLv || 0, i = this.missionSel || 0, M = missionDef(lv, i);
    var best = missionSaveLoad()[missionKey(lv, i)] || 0;
    darkenRect(0, 0, W, H, 0.55);
    this.backButton(function () { self.go("missions"); self.cursor = i; });
    drawText(i === 8 ? "BOSS" : "MISSION " + missionKey(lv, i), W / 2, 10, i === 8 ? [255, 140, 120] : [120, 255, 200], 1, "c");
    drawText(M.name, W / 2, 22, [255, 255, 255], 2, "c");
    darkenRect(14, 38, W - 28, 62, 0.5);
    drawText(M.goal, W / 2, 44, [255, 230, 150], 1, "c");
    var tips = M.tip || MISSION_TIP[M.type] || [];
    for (var t = 0; t < tips.length; t++) { drawText(tips[t], W / 2, 57 + t * 10, [210, 210, 240], 1, "c"); }
    drawText(M.track + (M.time ? "  -  " + fmtTime(M.time).slice(0, -3) : ""), W / 2, 90, [150, 150, 190], 1, "c");
    for (var s3 = 0; s3 < 3; s3++) { drawStar(W / 2 - 92 + s3 * 9, 103, 0.7, true); }
    drawText("UNDER " + fmtTime(M.star[0]).slice(0, -3), W / 2 - 64, 105, [255, 220, 60], 1);
    for (var s2 = 0; s2 < 2; s2++) { drawStar(W / 2 + 14 + s2 * 9, 103, 0.7, true); }
    drawText("UNDER " + fmtTime(M.star[1]).slice(0, -3), W / 2 + 32, 105, [255, 220, 60], 1);
    drawText("BEST", W / 2 - 42, 121, [150, 150, 190], 1);
    for (var s = 0; s < 3; s++) { drawStar(W / 2 - 4 + s * 13, 118, 1, s < best); }
    this.button(W / 2 - 40, 136, 80, "START", [60, 170, 90], function () { self.missionLoad(); });
  };
  Game.prototype.drawMres = function () {
    var self = this, r = this.mres || {}, L = this.mresItems();
    darkenRect(0, 0, W, H, 0.5);
    drawText(r.ok ? "MISSION CLEAR!" : "MISSION FAILED", W / 2, 14, r.ok ? [120, 255, 160] : [255, 110, 110], 2, "c");
    if (!r.ok) { drawText(r.why, W / 2, 32, [255, 220, 200], 1, "c"); }
    else {
      for (var s = 0; s < 3; s++) {
        var lit = s < r.rank, pop = lit && this.stT > 0.3 + s * 0.25;
        drawStar(W / 2 - 26 + s * 26, 27 - (pop && this.stT < 0.45 + s * 0.25 ? 3 : 0), 2, pop);
      }
      drawText("TIME " + fmtTime(r.time), W / 2, 52, [255, 255, 255], 1, "c");
      if (r.rank > r.old) { drawText(r.old ? "NEW BEST RANK!" : "FIRST CLEAR!", W / 2, 62, [120, 255, 200], 1, "c"); }
      if (r.coins) { drawText("+" + r.coins + " COINS", W / 2, 72, [255, 214, 60], 1, "c"); }
    }
    L.forEach(function (o, i) {
      var on = i === self.cursor, y = 92 + i * 16;
      if (on) { darkenRect(50, y - 4, 140, 15, 0.5); }
      drawText((on ? "> " : "  ") + o + (on ? " <" : "  "), W / 2, y, on ? [120, 240, 140] : [190, 190, 220], 1, "c");
      self.addHot(50, y - 4, 140, 15, function () { self.mresChoose(o); }, function () { self.cursor = i; });
    });
  };
})();
