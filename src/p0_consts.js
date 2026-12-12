var ORBIT_R = 6.5;                                      // how far the triple orbs circle out from their kart
var GHOST_SNATCH = 1.6, GHOST_CARRY = 1.1;   // ghost item: the snatch (victim) and carrying it home (thief)
var INK_WARN = 0.9, INK_T = 8, INK_SLIDE = 1.2;       // squid ink: the warning swoop, then how long it covers
var BUILD = 435;                                       // version number: online players must match
/*
  PIXEL KART GP v6 - a GBA-style Mode 7 kart racer.
  2 cups / 8 tracks, items, ramps, boost pads, split-screen 2 players.

  1 player:  Arrows/WASD steer, gas, brake (or Z gas, X brake),
             Shift or C = hop / drift, Space = item.
  2 players: P1 = W A S D, Q or Left Shift hop, E or Space item.
             P2 = Arrows, . or Right Shift hop, / or Enter item.
  Items: tap to use. Hold to keep oil / orbs behind you as a shield,
         release to throw. Plain use: orbs fire ahead, tar / bombs drop
         behind. V (or B) = BEHIND, F = AHEAD (Down/brake also aims back).
         Controller: d-pad/stick down = behind, up = ahead. Phone: bottom /
         top of the steering pad, or swipe ITEM down / up.
  Game controllers: stick/d-pad steer, A gas, B brake, RB hop, LB item.
  Enter / Start = confirm, P / Start = pause, Esc = back.
*/
var W = 240, H = wantH0();
function wantH0() { try { return wantH(); } catch (e) { return 160; } }
var IS_TOUCH = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
// The real screen width in pixels. Phones draw the race at their own wide
// shape so it fills the whole screen; menus stay 240 wide (W), centred.
// Works out the game's width from the shape of the screen/window, so wide
// screens (16:9, ultrawide, phones) get a wider view instead of black bars.
// The height stays 160; menus stay 240 wide in the middle.
function screenAspect() {
  var vw = window.innerWidth || 240, vh = window.innerHeight || 160;
  // a phone/tablet held upright shows the game above its buttons: use the
  // device's landscape shape. Otherwise the window the game is really in
  // (this also covers TVs, external screens and split-screen apps).
  if (IS_TOUCH && vh > vw && window.screen) {
    return Math.max(screen.width, screen.height) / Math.max(1, Math.min(screen.width, screen.height));
  }
  return vw / Math.max(1, vh);
}
function wantFBW() {                    // wide screens: wider (up to 400)
  return Math.max(240, Math.min(400, 2 * Math.round(80 * screenAspect())));
}
function wantH() {                      // taller screens (4:3 tablets): taller (up to 180)
  return Math.max(160, Math.min(180, 2 * Math.round(120 / screenAspect())));
}
var FBW = wantFBW();
var OX = 0;                       // where the 240-wide layout starts on screen
var OY = 0;                       // ...and how far down the 160-high layout starts (taller screens)
var TOUCH_FULL = false;           // phone in landscape: game fills the screen
var K_OK = IS_TOUCH ? "START" : "ENTER", K_BACK = IS_TOUCH ? "BACK" : "ESC";
var CAM_H = 18, CAM_BACK = 26, MAP = 1024, ROAD_R = 30, KERB_R = 35, LAPS = 3;
var BASE_SPEED = 140, TAU = Math.PI * 2;
var HOP_T = 0.28, LAND_T = 0.1;          // hop airtime, landing squash
var GRAV = 300, FALL_T = 1.2, FALL_DROP = 0.32;   // FALL_DROP: part of the fall spent dropping before the splash            // ramp jumps, falling off the track
// surface kinds in the track map
var K_GROUND = 0, K_ROAD = 1, K_KERB = 2, K_VOID = 3, K_PAD = 4, K_RAMP = 5, K_PUDDLE = 6, K_BUMP = 7, K_WALL = 8;
function isLiquid(st) { return st === "water" || st === "icewater" || st === "lakewater" || st === "lava" || st === "swamp" || st === "night" || st === "mud" || st === "toxic"; }
// split-screen / full-screen camera views
var VIEW_FULL = [{ x0: 0, y0: 0, w: FBW, h: 160, horizon: 56, focal: 120 }];
var VIEW_SPLIT = [{ x0: 0, y0: 0, w: FBW, h: 79, horizon: 26, focal: 64 },
                  { x0: 0, y0: 81, w: FBW, h: 79, horizon: 107, focal: 64 }];
// 3-4 players: four quarters (3 players: the fourth shows the track map)
var VIEW_QUAD = [{ x0: 0, y0: 0, w: 120, h: 79, horizon: 26, focal: 64 },
                 { x0: 121, y0: 0, w: 120, h: 79, horizon: 26, focal: 64 },
                 { x0: 0, y0: 81, w: 120, h: 79, horizon: 107, focal: 64 },
                 { x0: 121, y0: 81, w: 120, h: 79, horizon: 107, focal: 64 }];
var PLAYER_COLS = [[255, 120, 120], [120, 200, 255], [140, 240, 120], [255, 220, 90]];
function sizeViews() {                          // heights follow the screen (160..180)
  var e = H - 160, half = (H - 2) >> 1;
  VIEW_FULL[0].h = H; VIEW_FULL[0].horizon = 56 + Math.round(e * 0.4);
  VIEW_SPLIT[0].h = half; VIEW_SPLIT[0].horizon = 26 + Math.round(e * 0.2);
  VIEW_SPLIT[1].y0 = H - half; VIEW_SPLIT[1].h = half; VIEW_SPLIT[1].horizon = H - half + 26 + Math.round(e * 0.2);
  for (var q = 0; q < 4; q++) {
    VIEW_QUAD[q].h = half; VIEW_QUAD[q].y0 = q < 2 ? 0 : H - half;
    VIEW_QUAD[q].horizon = VIEW_QUAD[q].y0 + 26 + Math.round(e * 0.2);
  }
}
function viewsFor(n) {
  sizeViews();
  if (n >= 3) {                                  // quarters sized to the screen's real width
    var hw = (FBW - 1) >> 1;
    for (var q = 0; q < 4; q++) { VIEW_QUAD[q].w = hw; VIEW_QUAD[q].x0 = q % 2 ? FBW - hw : 0; }
    return VIEW_QUAD;
  }
  return n === 2 ? VIEW_SPLIT : VIEW_FULL;
}

// ---- things saved on this device (settings, stats, last picks)
var Settings = (function () {
  var data = {};
  try { data = JSON.parse(localStorage.getItem("pkgp_settings") || "{}") || {}; } catch (e) { data = {}; }
  try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist(); } } catch (e) { }
  function save() { try { localStorage.setItem("pkgp_settings", JSON.stringify(data)); } catch (e) { } }
  return {
    get: function (k, d) { return data[k] === undefined ? d : data[k]; },
    set: function (k, v) { data[k] = v; save(); },
    all: function () { return data; }
  };
})();

// coins: speed with 0..10 coins = COIN_BASE + COIN_STEP * coins
var COIN_MAX = 10, COIN_BASE = 0.95, COIN_STEP = 0.01, COIN_RESPAWN = 12;
var DRAFT_T = 1.0;
// ramps launch every kart at the same speed (boosts don't carry into the jump)
// how far behind the kart a held item rides (a little gap behind the bumper)
function heldBack(it) { return it === "OIL3" ? 12 : it === "OIL" ? 9.5 : 9.6; }   // (orbs / bombs / fakes: tucked right in behind the bumper)
// drift smoke settings (live-tunable from the pause menu's SMOKE panel)
var SMOKE_DEF = { every: 0.12, back: 7.2, side: 7.7, rise: 1.6, life: 0.24, size: 2.5,
                  follow: 0.72, height: -1.0, maxpx: 4.6, scale: 0.28, grow: 3.5 };   // NateDrew's tuning
var SMOKE = (function () {
  var o = {}, k, s = Settings.get("smoke", null) || {};
  for (k in SMOKE_DEF) { o[k] = typeof s[k] === "number" ? s[k] : SMOKE_DEF[k]; }
  return o;
})();
var CAM_TUNE = 1;      // camera pull-back while the smoke panel is open (1 = normal)
var RAMP_RUN = 16, RAMP_HV = 3.4;      // ramp wedge: length of the slope before the lip, lip height
var BOX_T = 1.5;                      // seconds before a smashed item box comes back
var RAMP_V = 135, TRICK_T = 0.42;     // air trick: one full spin, takes this long                // seconds tucked in behind a kart to earn a slipstream
var TRICK_COMBO_T = 1.5;              // combo: another trick within this many seconds of landing one adds to it

// what each kind of scenery sounds like when you hit it
var HIT_MAT = { pine: "tree", snowpine: "tree", palm: "tree", maple: "tree", blossom: "tree", jungle: "tree",
                rainpine: "tree", pylon: "metal", torch: "metal", barrier: "metal" };

// each track's music (CC0 songs, see CREDITS: files in music/ beside the page)
var TRACK_SONGS = { "MEADOW RING": "meadow", "FROST PEAK": "frost", "NEON NIGHT": "neon",
  "SKY RINGWAY": "sky", "LAVA KEEP": "lava", "CORAL COAST": "coral", "CRYSTAL CAVE": "crystal",
  "AUTUMN ACRES": "autumn", "CHERRY HILLS": "cherry", "JUNGLE RUINS": "jungle", "MOON BASE": "moon",
  "RAINY RIDGE": "rainy", "FIGURE EIGHT": "fig8", "DIRT DERBY": "derby", "GHOST WALK": "ghost",
  // the two newest cups borrow songs from the others for now
  "SAVANNA RUN": "autumn", "CANYON RUSH": "derby", "PIRATE COVE": "coral", "CASTLE ROAD": "lava",
  "CANDY LANE": "cherry", "MUSHROOM GROVE": "jungle", "TOXIC WORKS": "neon", "GLACIER PASS": "frost",
  "BAMBOO GROVE": "cherry", "TEMPLE GARDEN": "crystal", "BAYOU": "rainy", "FAIRGROUND": "fig8",
  "AURORA TUNDRA": "frost", "ROOFTOP RUN": "neon", "ORBIT STATION": "moon", "VOLCANO PEAK": "lava",
  "LIGHT GRID": "neon", "DATA HIGHWAY": "neon", "PULSE CIRCUIT": "neon", "VECTOR VOID": "moon",
  "CODE RAIN": "moon", "MAINFRAME": "neon", "ROOT ACCESS": "moon", "KERNEL PANIC": "lava",
  "DUSTY MINE": "derby", "RUNWAY RUSH": "sky", "PEBBLE PARK": "meadow", "PENGUIN PASS": "frost", "COLOR ROAD": "sky",
  "CRAB BEACH": "coral", "SNOWBALL PASS": "frost", "FROZEN BAY": "crystal" };
