// --------------------------------------------------------------- race
// humans: list of racer indexes for the players (1 or 2).
// opts.mode: "gp" | "vs" | "tt" (time trial) | "battle"; opts.cc: 0..2
// how hard a kart hits: weight x speed (a boost counts a lot)
function bumpPower(k) {
  var sp = Math.min(1.6, Math.abs(k.v) / BASE_SPEED);
  return k.weight * (0.35 + sp) * (k.boost > 0 ? 1.8 : 1);
}
// is kart a driving into the back of kart b? (n: unit vector a -> b)
function rearEnds(a, b, nx, ny) {
  return Math.cos(a.heading) * nx + Math.sin(a.heading) * ny > 0.55 &&
         Math.cos(b.heading) * nx + Math.sin(b.heading) * ny > 0.35 && a.v > b.v * 0.9;
}
function Race(track, humans, opts) {
  opts = opts || {};
  this.track = track;
  LAPS = (track.theme && track.theme.laps) || 3;           // most tracks 3; a little one goes round more
  this.mode = opts.mode || "gp";
  var cc = CCS[opts.cc === undefined ? 2 : opts.cc];
  this.mirror = !!(cc && cc.mirror) && (opts.mode === "gp" || opts.mode === "vs");   // the whole picture flipped, steering too
  this.ccMul = this.mode === "tt" || this.mode === "battle" ? 1 : cc.mul;
  var N = track.N, i;
  var R = this.rules = opts.rules || null;          // VS / battle house rules
  var noCpu = R && R.cpus === false && (this.mode === "vs" || (this.mode === "battle" && humans.length >= 2));
  this.mission = opts.mission || null;              // mission mode: its own karts, laps, rules
  var count = this.mission ? humans.length + (this.mission.cpus || 0) : this.mode === "tt" ? humans.length : noCpu ? humans.length :
              this.mode === "battle" ? Math.max(humans.length, 6) : N_RACERS;
  var slots = [];
  for (i = 0; i < count; i++) {
    if (this.mode === "battle") {            // spread round the arena ring
      slots.push([Math.floor(i * N / count), 0]);
    } else {                                 // 2 karts per row
      slots.push([N - 8 - Math.floor(i / 2) * 12, i % 2 ? 10 : -10]);
    }
  }
  var order = [];
  for (i = 0; i < N_RACERS; i++) { if (humans.indexOf(i) < 0) { order.push(i); } }
  if (this.mode === "battle" || noCpu || this.mission) { order = order.slice(0, count - humans.length); }
  if (this.mode === "tt") { order = []; }
  order = order.concat(humans);              // players start at the back
  if (opts.grid && (this.mode === "gp" || this.mode === "vs")) {   // ...or where everyone finished last race
    var g = opts.grid.filter(function (ri) { return order.indexOf(ri) >= 0; });
    order.forEach(function (ri) { if (g.indexOf(ri) < 0) { g.push(ri); } });
    if (g.length === order.length) { order = g; }
  }
  var lvMul = R ? [0.93, 1, 1.045][R.cpuLv === undefined ? 1 : R.cpuLv] : 1;   // CPU level
  var skills = [0.97, 0.95, 0.94, 0.92, 0.91, 0.9, 0.89].map(function (v) {
    return Math.min(0.985, v * cc.ai * lvMul);       // never faster than you flat out
  });
  this.karts = []; this.all = [];            // all = every human player; humans = the ones on this device
  for (i = 0; i < count; i++) {
    var s = slots[i][0], lat = slots[i][1], ri = order[i];
    var pl = humans.indexOf(ri), isAi = pl < 0;
    var rr = RACERS[ri];
    if (pl >= 0 && opts.karts && opts.karts[pl]) { rr = [rr[0], rr[1], opts.karts[pl]]; }  // chosen kart
    var k = new Kart(rr, track.px[s] - track.ty[s] * lat,
                     track.py[s] + track.tx[s] * lat, track.ang[s],
                     this.mode === "battle" ? s : s - N,
                     isAi, isAi ? skills.shift() : 1);
    k.ri = ri; k.player = pl;
    if (this.mode === "battle") {
      k.balloons = 1; k.spares = BAL_SPARES;     // one up, the rest to blow up yourself
      k.balFrom = String.fromCharCode(97 + this.karts.length);   // each balloon's owner colour (a = kart 0...)
      if (track.theme.arena) {                 // face the longest clear run of floor (never straight at an edge)
        var bestA = k.heading, bestL = -1;
        for (var da = 0; da < 24; da++) {
          var ta = k.heading + (da % 2 ? -1 : 1) * Math.ceil(da / 2) * TAU / 24, run = 0;
          while (run < 120) {
            var su = track.surface(k.x + Math.cos(ta) * (run + 4), k.y + Math.sin(ta) * (run + 4));
            if (su !== K_ROAD && su !== K_BUMP) { break; }
            run += 4;
          }
          if (run > bestL + 8) { bestL = run; bestA = ta; }
        }
        k.heading = bestA;
      }
    }
    this.karts.push(k);
    if (!isAi) { this.all[pl] = k; }
  }
  // online: only some players are on this device (the rest are other phones)
  this.local = opts.local || null;
  var self0 = this;
  this.humans = this.local ? this.local.map(function (p) { return self0.all[p]; }) : this.all;
  if (this.local) { this.all.forEach(function (k, p) { if (self0.local.indexOf(p) < 0) { k.remote = true; } }); }
  this.humans.forEach(function (k, i) { k.local0 = i; });   // sound slot on this device
  this.allKarts = this.karts.slice(); this.outList = [];
  this.teams = !!(R && R.teams && this.mode !== "tt");
  if (this.teams) {                                    // red vs blue: players alternate, so do CPUs
    var nCpu = 0;
    this.karts.forEach(function (k) { k.team = k.player >= 0 ? k.player % 2 : (nCpu++) % 2; });
  }
  this.itemSet = R && R.items ? ITEM_SETS[R.items] : null;
  if (this.itemSet && this.itemSet.none) { this.noItems = true; }
  this.finalLapSnd = false; this.achievement = null;
  Sfx.setMusicRate(1); Sfx.restartSong("race"); Sfx.raceSong(TRACK_SONGS[this.track.theme.name] || null);
  this.timeLimit = this.mode === "battle" ? 150 : 0;
  if (this.mission) { missionSetup(this); }
  // time trial: 3 turbos, no item boxes, race against your best ghost
  this.rec = []; this.ghost = opts.ghost || null; this.ghostKart = null;
  if (this.mode === "tt") {
    this.humans[0].item = "TURBO3"; this.humans[0].charges = 3;
    if (this.ghost) {
      var gr = RACERS[this.ghost.ri];
      this.ghostKart = new Kart([gr[0], gr[1], this.ghost.kart || gr[2]], 0, 0, 0, 0, true, 1);
      this.ghostKart.ghost = true; this.ghostKart.on = false;
    }
    this.rival = opts.rival || null; this.rivalKart = null;    // a ghost from someone's code
    if (this.rival) {
      var rr2 = RACERS[this.rival.ri];
      this.rivalKart = new Kart([rr2[0], rr2[1], this.rival.kart || rr2[2]], 0, 0, 0, 0, true, 1);
      this.rivalKart.ghost = true; this.rivalKart.rival = true; this.rivalKart.on = false;
    }
  }
  this.views = this.all.map(function (k) {
    return { camAng: k.heading, camX: 0, camY: 0, shownLap: 1,
             banner: null, bannerT: 0, fov: 1 };
  });
  this.boxes = this.mode === "tt" ? [] :
    track.boxSpots.map(function (b) { return [b[0], b[1], 0]; });
  this.oils = []; this.shots = []; this.comets = []; this.blasts = [];
  // coins: lines of 4 along the track (not in Battle)
  this.coinList = []; this.loose = [];        // track coins / spilled coins
  this.coinFly = [];                          // coins on their way into a kart
  this.debris = [];                           // held items knocked flying
  this.smoke = [];                            // tyre smoke puffs left behind on the track
  if (this.mode !== "battle") {
    var cf = [0.08, 0.19, 0.31, 0.43, 0.55, 0.67, 0.79, 0.91];
    for (var cfi = 0; cfi < cf.length; cfi++) {
      var lane = (cfi % 3 - 1) * 13;
      for (var cn = 0; cn < 4; cn++) {
        var ci = Math.floor(cf[cfi] * N + cn * 5) % N;
        var cxp = track.px[ci] - track.ty[ci] * lane, cyp = track.py[ci] + track.tx[ci] * lane;
        if (track.surface(cxp, cyp) === K_ROAD || track.surface(cxp, cyp) === K_KERB) {
          this.coinList.push([cxp, cyp, 0]);
        }
      }
    }
  }
  this.bombs = []; this.splashes = [];
  // "intro": a few seconds of calm pad music and a camera swing round your
  // kart before the countdown, so everyone can get ready (Enter skips it)
  this.state = "intro"; this.introT = 0; this.introSnd = null;
  this.count = 4; this.time = 0; this.t = 0;      // 4..3 = "READY?", then 3, 2, 1, GO
  this.go = 0; this.finishT = 0; this.paused = false; this.done = false;
  this.ranked = this.karts.slice();
  this.updateCameras(0);
}
Race.prototype.lapOf = function (k) {
  return Math.min(LAPS, Math.max(1, Math.floor(k.absIdx / this.track.N) + 1));
};
// Only one comet around at a time: none while a kart is holding (or rolling)
// one, and none for 5 seconds after one is fired.
var COMET_COOL = 20;          // after a comet, none can roll for 20 s
Race.prototype.cometAllowed = function () {
  if (this.t - (this.cometFiredT === undefined ? -1e9 : this.cometFiredT) < COMET_COOL) { return false; }
  for (var i = 0; i < this.karts.length; i++) {
    var o = this.karts[i];
    if (o.item === "COMET" || o.pending === "COMET") { return false; }
  }
  return true;
};
// super turbo: how long it lasts - the further back you are, the longer
Race.prototype.goldTime = function (k) {
  var n = this.ranked.length, r = Math.max(0, this.ranked.indexOf(k));
  return n > 1 ? 3.5 + 5 * r / (n - 1) : 6;
};
Race.prototype.rollItem = function (k) {
  var odds = this.mode === "battle" ? BATTLE_ODDS_BY[Math.max(0, Math.min(2, (k.balloons || 1) - 1))] :
             (k.player >= 0 ? PLAYER_ODDS : ITEM_ODDS)[Math.min(7, this.ranked.indexOf(k))], sum = 0, i;
  var ci = ITEMS.indexOf("COMET");
  if (odds[ci] > 0 && !this.cometAllowed()) { odds = odds.slice(); odds[ci] = 0; }
  if (k.tri || TRIPLES[k.item] || TRIPLES[k.pending]) {     // only one triple at a time
    odds = odds.slice();
    for (i = 0; i < ITEMS.length; i++) { if (TRIPLES[ITEMS[i]]) { odds[i] = 0; } }
  }
  if (this.itemSet && this.itemSet.only) {            // house rules: only some items
    var only = this.itemSet.only;
    odds = odds.map(function (o, j) { return only.indexOf(ITEMS[j]) >= 0 ? o : 0; });
    if (!odds.some(function (o) { return o > 0; })) { return only[(Math.random() * only.length) | 0]; }
  }
  for (i = 0; i < odds.length; i++) { sum += odds[i]; }
  var r = Math.random() * sum;
  for (i = 0; i < odds.length; i++) {
    r -= odds[i];
    if (r < 0) { return ITEMS[i]; }
  }
  return "TURBO";
};
Race.prototype.nearestOther = function (k) {
  var best = 1e18, bk = null;
  for (var i = 0; i < this.karts.length; i++) {
    var o = this.karts[i];
    if (o === k || this.mates(k, o)) { continue; }
    var d = (o.x - k.x) * (o.x - k.x) + (o.y - k.y) * (o.y - k.y);
    if (d < best) { best = d; bk = o; }
  }
  return bk;
};
Race.prototype.firstOtherThan = function (k) {
  for (var i = 0; i < this.ranked.length; i++) {
    if (this.ranked[i] !== k && !this.ranked[i].finished && !this.mates(k, this.ranked[i])) { return this.ranked[i]; }
  }
  return null;
};
// team mode: on the same side (their items leave each other alone)
Race.prototype.mates = function (a, b) { return !!(this.teams && a && b && a !== b && a.team === b.team); };
Race.prototype.aheadOf = function (k) {                 // the nearest kart ahead that isn't a teammate
  for (var r = this.ranked.indexOf(k) - 1; r >= 0; r--) { if (!this.mates(k, this.ranked[r])) { return this.ranked[r]; } }
  return null;
};
// dir: 1 = forward, -1 = backward (BRAKE held when releasing)
// a burst of cloud puffs around a kart (the A-10 changing over)
// arena warp pads ([[x, y, exit heading], [x, y, exit heading]]): drive onto one and you come
// out of the other, still moving, pointed the way that pad faces
Race.prototype.warpCheck = function (k, dt) {
  k.warpCool = Math.max(0, (k.warpCool || 0) - dt);
  if (k.warpCool > 0 || k.fall > 0 || k.z > 0 || k.out) { return; }
  var W = this.track.theme.arena.warps;
  for (var i = 0; i < W.length; i++) {
    for (var e = 0; e < 2; e++) {
      var a = W[i][e], b = W[i][1 - e];
      if (Math.hypot(k.x - a[0], k.y - a[1]) > 9) { continue; }
      this.smokeBurst(k, 8);
      k.x = b[0] + Math.cos(b[2]) * 16; k.y = b[1] + Math.sin(b[2]) * 16;
      k.heading = b[2]; k.drift = 0; k.knx = 0; k.kny = 0; k.warpCool = 1.2;
      k.v = Math.max(k.v, 60);
      this.smokeBurst(k, 8);
      this.sound("whoosh", k.x, k.y, { rate: 0.8 });
      return;
    }
  }
};
Race.prototype.smokeBurst = function (k, n) {
  for (var j = 0; j < n; j++) {
    var a = Math.random() * TAU, d = rand(1, 7);
    this.smoke.push({ x: k.x + Math.cos(a) * d, y: k.y + Math.sin(a) * d, z: rand(0, 4) + (k.z || 0),
                      vz: rand(3, 9), vx: Math.cos(k.heading) * k.v * 0.35 + Math.cos(a) * rand(6, 16),
                      vy: Math.sin(k.heading) * k.v * 0.35 + Math.sin(a) * rand(6, 16),
                      age: 0, life: rand(0.7, 1.1), r: SMOKE.size * rand(1.6, 2.4), seed: Math.random() * 6 });
  }
};
Race.prototype.useItem = function (k, dir, it) {
  var cx = Math.cos(k.heading), cy = Math.sin(k.heading), src = it;
  k.nItems = (k.nItems || 0) + 1;
  itemLog(k, k.tri || it, 1);
  if (it === "A10") { k.nA10 = (k.nA10 || 0) + 1; }
  if (it === "TURBO" || it === "TURBO3" || it === "GOLD") {
    k.giveBoost(it === "GOLD" ? 0.9 : 1.2, "item");                 // turbo item: the fastest boost
  } else if (it === "OIL" || it === "OIL3" || it === "FAKE") {
    // tar (one of the triple too) or a fake item box: same throw / drop
    var fake = it === "FAKE";
    if (!fake) { this.sound("splat", k.x, k.y, { rate: 1.5, vol: 0.5 }); }
    if (dir < 0) {          // dropped out behind the kart after a short arc
      var nx0 = k.x - cx * 14, ny0 = k.y - cy * 14;
      // dropping more while sitting still: the new one pushes the earlier ones back (a row, not a pile)
      var mine = this.oils.filter(function (o) { return o.owner === k && !o.fake; });
      var spx = nx0, spy = ny0;
      for (var pass = 0; pass < mine.length; pass++) {
        var near0 = null, nd = 12;
        mine.forEach(function (o) { var d0 = Math.hypot(o.x - spx, o.y - spy); if (d0 < nd && !o._moved) { nd = d0; near0 = o; } });
        if (!near0) { break; }
        near0.x = spx - cx * 12; near0.y = spy - cy * 12; near0._moved = true; spx = near0.x; spy = near0.y;
      }
      mine.forEach(function (o) { delete o._moved; });
      this.oils.push({ x: nx0, y: ny0, sx: k.x, sy: k.y,
                       owner: k, age: 0, dur: 0.3, hgt: 6, safe: 0.8, fake: fake, src: k.tri || src });
    } else {                // lobbed well out in front
      var reach = 70 + Math.max(0, k.v) * 0.75;
      this.oils.push({ x: k.x + cx * reach, y: k.y + cy * reach, sx: k.x, sy: k.y,
                       owner: k, age: 0, dur: 0.5, hgt: 16, safe: 1.6, fake: fake, src: k.tri || src });
    }
  } else if (it === "RED" || it === "RED3" || it === "SEEKER" || it === "SEEK3") {
    if (it === "SEEK3") { it = "SEEKER"; }   // one of the triple seekers
    var h = dir < 0 ? k.heading + Math.PI : k.heading, off = 11;
    var r = this.ranked.indexOf(k);
    // fired ahead: the orb first swings round the kart - from where it was circling, or
    // out from behind (held at the back / straight from the box) - and launches off the nose
    var sw = null;
    if (dir > 0) {
      var rel0 = Math.PI, r0 = 8;
      if (ORBITERS[k.tri] && k.triN > 0) { rel0 = wrap(k.orbitA + (k.triN - 1) * TAU / 3 - k.heading); r0 = ORBIT_R; }
      if (Math.abs(rel0) > Math.PI - 0.05) {             // right behind: round whichever side you're steering away from
        k.swingSide = (k.steerVis || 0) > 0.2 ? -1 : (k.steerVis || 0) < -0.2 ? 1 : -(k.swingSide || -1);
        rel0 = Math.PI * k.swingSide;
      }
      sw = { t: 0, T: 0.07 + 0.1 * Math.abs(rel0) / Math.PI, rel0: rel0, r0: r0 };
    }
    this.shots.push({ sw: sw,
      type: it === "SEEKER" && dir > 0 ? "seek" : "red",
      spr: it === "SEEKER" ? SEEKER_SPR : RED_SPR,
      x: k.x + Math.cos(h) * off, y: k.y + Math.sin(h) * off, h: h,
      owner: k, target: this.mode === "battle" ? this.nearestOther(k) : this.aheadOf(k),
      absIdx: k.absIdx, age: 0, bounces: 0, src: k.tri || src });
  } else if (it === "COMET") {
    this.cometFiredT = this.t;
    if (!this.quiet) { Sfx.play("cometgo"); }                       // everyone hears it launch
    this.comets.push({ x: k.x, y: k.y, z: 6, h: k.heading, owner: k,
                       target: this.firstOtherThan(k), absIdx: k.absIdx,
                       age: 0, src: "COMET" });
  } else if (it === "A10") {                   // the jet flies you up the track
    k.jet = A10_T; k.spin = 0; k.drift = 0; k.charge = 0; k.jetAge = 0; k.jetBank = 0;
    this.smokeBurst(k, 18);                     // a cloud hides the change
    this.sound("a10", k.x, k.y);                 // NateDrew's A-10 sound (5 s, fades as it sets you down)
  } else if (it === "SURGE") {
    k.surge = 6; k.spin = 0;
  } else if (it === "GHOST") {                  // see-through for a while; steals someone's item a moment later
    k.phantom = 6; k.stealT = 0.9;
    this.sound("whoosh", k.x, k.y, { rate: 0.7 });
  } else if (it === "ZAP") {                    // lightning: everyone else spins, drops what they've got and shrinks
    this.zapT = this.t; this.zapBy = k;
    if (!this.quiet) { Sfx.play("impact"); }
    var nZ = this.ranked.length;
    for (var zi = 0; zi < this.karts.length; zi++) {
      var zo = this.karts[zi];
      if (zo === k || zo.finished || zo.out || zo.endHide || this.mates(k, zo)) { continue; }
      if (zo.surge > 0 || zo.jet > 0 || zo.phantom > 0 || zo.fall > 0) { continue; }   // star / jet / ghost: missed
      var zr = this.ranked.indexOf(zo), front = nZ > 1 ? 1 - zr / (nZ - 1) : 1;
      zo.loseItems(); zo.held = null;
      zo.spin = Math.max(zo.spin, 1.0); zo.v *= 0.3; zo.drift = 0; zo.charge = 0; zo.boost = 0;
      zo.mini = 2 + 9 * front;                   // the leader stays small ~11 s; the back of the pack only ~2 s
      zo.zapAt = this.t; zo.zapSeed = (Math.random() * 1e6) | 0;   // the bolt that strikes them
    }
  } else if (it === "INK") {                    // squid ink over everyone ahead of you
    if (!this.quiet) { Sfx.play("splat"); }
    var myR = this.ranked.indexOf(k);
    for (var ii = 0; ii < this.karts.length; ii++) {
      var io = this.karts[ii];
      if (io === k || io.finished || this.mates(k, io) || io.player < 0) { continue; }   // CPUs ignore ink
      if (this.mode !== "battle" && this.ranked.indexOf(io) > myR) { continue; }
      if (io.surge > 0 || io.jet > 0 || io.phantom > 0) { continue; }
      io.inkIn = INK_WARN + 0.08 * Math.max(0, myR - this.ranked.indexOf(io) - 1);   // the squid swoops in first
      io.inkSeed = (Math.random() * 1e6) | 0;
    }
  } else if (it === "BOMB") {
    // thrown ahead in an arc (or dropped behind), fuse lit
    // thrown as far as tar is lobbed: in the air ~0.55 s, lands where tar would
    var fw = dir >= 0, bReach = 70 + Math.max(0, k.v) * 0.75, bv0 = (bReach - 10) / 0.481;
    if (fw && k.ai) {                                   // CPUs aim down the road (not where they're pointing mid-drift)
      var aim = this.roadAhead(k, bReach);
      var al = Math.hypot(aim[0] - k.x, aim[1] - k.y) || 1;
      cx = (aim[0] - k.x) / al; cy = (aim[1] - k.y) / al;
    }
    this.bombs.push({ x: k.x + cx * (fw ? 10 : -12), y: k.y + cy * (fw ? 10 : -12),
                      z: 6, vz: fw ? 72 : 20,
                      vx: fw ? cx * bv0 : -cx * 20,
                      vy: fw ? cy * bv0 : -cy * 20,
                      owner: k, age: 0, src: "BOMB" });
  }
};
// the middle of the road about d ahead of kart k (along the track)
Race.prototype.roadAhead = function (k, d) {
  var tr = this.track, N = tr.N, j = ((Math.round(k.absIdx || 0) % N) + N) % N, n = 0;
  while (n++ < 200) {
    var q = (j + n) % N;
    if (Math.hypot(tr.px[q] - k.x, tr.py[q] - k.y) >= d) { return [tr.px[q], tr.py[q]]; }
  }
  return [k.x + Math.cos(k.heading) * d, k.y + Math.sin(k.heading) * d];
};
// a bomb or comet blast: everyone close spins out, pops up, loses items
// a blast leaves a glowing half-sphere sitting on the road for a moment:
// caught inside when it goes off = flipped backwards into the air and
// stopped dead; driving into it afterwards = a spin-out
var DOME_T = 1.05;
Race.prototype.explode = function (x, y, radius, col, owner, src, z) {
  // on the ground it's a ball half sunk into the road; up in the air, the whole ball
  this.blasts.push({ x: x, y: y, z: z > 4 ? z : 0, age: 0, col: col, dome: radius, owner: owner, src: src });
  this.sound("boom", x, y);
  for (var j = 0; j < this.karts.length; j++) {
    var k = this.karts[j];
    if (this.mates(owner, k)) { continue; }
    if (Math.hypot(k.x - x, k.y - y) < radius && k.hit(1.4, true)) {
      k.flipHit("back", true, 175);                  // launched right up out of the top of it
      this.itemHit(owner, k, src);
    }
  }
};
Race.prototype.domeHits = function () {
  for (var i = 0; i < this.blasts.length; i++) {
    var b = this.blasts[i];
    if (!b.dome || b.age < 0.08 || b.age > DOME_T - 0.25) { continue; }
    for (var j = 0; j < this.karts.length; j++) {
      var k = this.karts[j];
      if (k.z > b.dome * 0.8 || k.fall > 0 || k.netPuppet || this.mates(b.owner, k)) { continue; }
      if (Math.hypot(k.x - b.x, k.y - b.y) < b.dome) {
        var v0 = k.v;
        if (k.hit(1.0)) { k.v = v0 * 0.85; this.itemHit(b.owner, k, b.src); }   // spins out and slides on through it
      }
    }
  }
};
// a kart ran into / got hit by a player's item
// CPUs talk back: a shout when they pass you, hit you, or you hit them
var CPU_SAY = {
  pass: ["SEE YA!", "BEEP BEEP!", "ZOOM!", "CATCH ME!", "NYOOM!", "OUTTA MY WAY!", "TOO SLOW!"],
  hit: ["GOTCHA!", "SORRY! NOT", "LOL", "BULLSEYE!", "OOPS!", "TOO EASY"],
  hurt: ["HEY!", "OW!", "WHY?!", "I'LL GET YOU!", "REMATCH?", "NOT COOL!"]
};
Race.prototype.cpuSay = function (k, what, chance) {
  if (!k || !k.ai || k.player >= 0 || k.remote || this.mode === "tt" || this.state !== "race") { return; }
  if ((k.sayNext || 0) > this.time || Math.random() > chance) { return; }
  var L = CPU_SAY[what];
  showEmote(k, L[Math.floor(Math.random() * L.length)], 0);
  k.sayNext = this.time + 7 + Math.random() * 5;          // not chatty: one line every several seconds at most
};
Race.prototype.itemHit = function (owner, victim, src) {
  if (owner && victim && owner !== victim && victim.ai) { victim.aiRevenge = owner; victim.aiRevT = 2 + 2.5 * (victim.aiAggr || 0.5); }   // battle CPUs: pay them back
  if (owner && victim !== owner) { owner.nHits = (owner.nHits || 0) + 1; if (src) { itemLog(owner, src, 2); } }
  if (owner && victim && owner !== victim) {
    if (victim.player >= 0 && !victim.remote) { this.cpuSay(owner, "hit", 0.7); }       // a CPU got you
    else if (owner.player >= 0 && !owner.remote) { this.cpuSay(victim, "hurt", 0.5); }   // you got a CPU
  }
  if (owner && owner.player >= 0 && !owner.remote && victim !== owner) { Sfx.play("hititem"); }
};
// per-kart item record: [found, used, hits]
function itemLog(k, it, slot) {
  if (!k || !it || k.player < 0 || k.remote) { return; }
  var L = k.ilog || (k.ilog = {}), r = L[it] || (L[it] = [0, 0, 0]);
  r[slot]++;
}
// a kart drives through item box i / coin i (online, a friend's phone can
// say so itself, so a late copy of their kart never misses one)
Race.prototype.boxHit = function (k, i) {
  if (this.noItems) { return false; }
  var bx = this.boxes[i];
  if (!bx || bx[2] > 0) { return false; }
  bx[2] = BOX_T;
  // glass smash: loud for players, quieter for CPUs nearby
  this.sound("glass", bx[0], bx[1], { vol: k.player >= 0 ? 1 : 0.5, rate: rand(0.95, 1.08) });
  if (k.item === null && k.pending === null && k.tri !== "TURBO3" && k.tri !== "GOLD") {   // (triple boosts still in the box: no new item till they're used up - orbs circling or tar trailing are already out, so that's fine)
    k.pending = this.rollItem(k);
    k.roll = k.ai ? 0.6 : 1.0; k.rollAge = 0; k.rollSeed = Math.floor(Math.random() * 12);
    if (k.player >= 0 && !k.remote && !this.demo) { Sfx.rollStart(this.humans.indexOf(k)); }
  }
  return true;
};
Race.prototype.coinHit = function (k, i) {
  var cc = this.coinList[i];
  if (!cc || cc[2] > 0 || k.finished) { return false; }
  cc[2] = COIN_RESPAWN;
  this.flyCoin(k, cc[0], cc[1]);
  return true;
};
var INTRO_LEN = 7.4;
Race.prototype.skipIntro = function () {
  if (this.state !== "intro") { return; }
  this.state = "countdown";
  if (this.introSnd) { try { this.introSnd.stop(); } catch (e) { } }
};
Race.prototype.updateCameras = function (dt) {
  for (var i = 0; i < this.all.length; i++) {
    var k = this.all[i], v = this.views[i];
    var hd = k.heading + (missionBack(this.mission) && !(this.ms && this.ms.done) ? Math.PI : 0);   // (reverse gear mission: the camera faces the way you drive)
    v.camAng = wrap(v.camAng + wrap(hd - v.camAng) * Math.min(1, dt * 5));
    var back = CAM_BACK;
    if (this.state === "intro") {          // swing from in front of the kart round to behind it
      var u = Math.min(1, this.introT / (INTRO_LEN - 0.8)), e = u * u * (3 - 2 * u);
      v.camAng = wrap(hd + Math.PI * (1 - e) * (i ? -1 : 1));
      back = CAM_BACK * (1 + 2.2 * (1 - e));
    }
    // carrying triple tar behind you: ease the
    // camera back so you can see it
    // (how far: a single held item a little; triple tar by how long the train still is)
    var pullTo = this.state !== "race" ? 0 :
      Math.max(k.tri === "OIL3" ? 0.12 + 0.11 * k.triN : 0, k.held ? 0.2 : 0);
    v.pull = (v.pull || 0) + (pullTo - (v.pull || 0)) * Math.min(1, dt * 3);
    back *= 1 + v.pull;
    back *= CAM_TUNE;                     // smoke panel: pull the camera back to look
    if (this.mode === "battle" && this.state === "finish" && k.podium) {   // the bow: swing round to face the kart's front
      v.orbitT = (v.orbitT || 0) + dt;
      var pe = Math.min(1, v.orbitT / 1.4), pe2 = pe * pe * (3 - 2 * pe);
      v.camAng = wrap(hd + Math.PI * pe2 + Math.sin(v.orbitT * 0.6) * 0.25 * pe2);
      back = CAM_BACK * (1 + 0.25 * pe2);
    } else if (k.finished && this.mode !== "battle") {   // finished: camera slowly circles the kart
      v.orbitT = (v.orbitT || 0) + dt;
      var oe = Math.min(1, v.orbitT / 2);
      v.camAng = wrap(hd + v.orbitT * 0.5 * oe);
      back = CAM_BACK * (1 + 0.6 * oe);
    }
    if (k.lookBack && this.state === "race" && !k.finished) {   // holding LOOK: the camera faces back past you
      v.camAng = wrap(hd + Math.PI); back = CAM_BACK * 1.1; v.looking = true;
    } else if (v.looking) { v.looking = false; v.camAng = hd; }   // let go: straight back behind
    v.camLift = 0; v.camBack = back;
    var sh = k.shake > 0 ? (Math.random() - 0.5) * 3 : 0;
    v.camX = k.x - Math.cos(v.camAng) * back + sh;
    v.camY = k.y - Math.sin(v.camAng) * back + sh;
    v.bannerT = Math.max(0, v.bannerT - dt);
    // speed boosts widen the view for a moment (zooms out fast, eases back)
    // widen quickly, then ease back gently (fovWant is set by the kart)
    var fovWant = this.state === "race" ? (k.fovWant || 1) : 1;
    v.fov += (fovWant - v.fov) * Math.min(1, dt * (fovWant < v.fov ? 4 : 1.4));
  }
};
// Does something coming from (x,y) get blocked by this kart's shield?
// Triple orbs circle the kart; a held item guards the back.
// triple orbs circling a kart: which one (if any) is on the side facing (x, y)?
// Each orb guards about +-ORB_GUARD radians of the circle; the rest are gaps
var ORB_GUARD = 0.6;
function orbIndexAt(k, x, y, hw) {
  if (!ORBITERS[k.tri] || k.triN <= 0) { return -1; }
  var a = Math.atan2(y - k.y, x - k.x), best = -1, bd = hw;
  for (var n = 0; n < k.triN; n++) {
    var d = Math.abs(wrap(a - (k.orbitA + n * TAU / 3)));
    if (d <= bd) { bd = d; best = n; }
  }
  return best;
}
// use up orb m (not just the last one): the others keep their places on the circle
function useOrb(k, m) {
  if (m < k.triN - 1) { k.orbitA += (m + 1) * TAU / 3; }
  k.useTri();
}
Race.prototype.shielded = function (k, x, y, fake) {
  if (k.surge > 0 || k.jet > 0) { return true; }   // star power / jet: nothing touches you
  if (ORBITERS[k.tri] && !fake) {   // triple orbs / seekers circling you: only the side an orb is on
    var om = orbIndexAt(k, x, y, ORB_GUARD);  // is guarded - an item can slip in through a gap between them
    if (om >= 0) {                            // (a fake box slips right past them)
      var oa0 = k.orbitA + om * TAU / 3;
      this.sparks(k.x + Math.cos(oa0) * ORBIT_R, k.y + Math.sin(oa0) * ORBIT_R, k.tri === "SEEK3" ? "seek" : "red");
      useOrb(k, om);
      return true;
    }
  }
  if (k.held) {
    var behind = (x - k.x) * Math.cos(k.heading) + (y - k.y) * Math.sin(k.heading);
    if (behind < 0) {
      var hp = heldPoint(k);
      this.knockItem(k.held, hp[0], hp[1], k.heading + Math.PI + rand(-0.6, 0.6));
      k.held = null; return true;
    }
  }
  if (k.tri === "OIL3") {                          // triple tar trailing behind: guards your back too
    var behind2 = (x - k.x) * Math.cos(k.heading) + (y - k.y) * Math.sin(k.heading);
    if (behind2 < 0) {
      var tp = heldPoint(k);
      k.useTri();
      this.sound("splat", tp[0], tp[1], { rate: 1.2 });
      this.blasts.push({ x: tp[0], y: tp[1], age: 0.25, col: "pop" });
      return true;
    }
  }
  return false;
};
// two karts touching: push apart, bonk, honk (the same here and online)
// the ghost takes an item off someone (best: someone ahead) - nothing if nobody has one
Race.prototype.ghostSteal = function (k) {
  if (k.item || k.roll > 0 || k.out) { return; }
  var myR = this.ranked.indexOf(k), best = null, bs = -1;
  for (var i = 0; i < this.karts.length; i++) {
    var o = this.karts[i];
    if (o === k || this.mates(k, o) || o.endHide || !o.item || o.roll > 0 || o.item === "GHOST") { continue; }
    var sc = (this.ranked.indexOf(o) < myR ? 2 : 1) + Math.random();
    if (sc > bs) { bs = sc; best = o; }
  }
  if (!best) { return; }
  k.incoming = best.item; k.incomingC = best.charges || 1; k.incomingT = GHOST_CARRY;   // the ghost carries it back
  best.stolenItem = best.item; best.item = null; best.charges = 0; best.stolenT = GHOST_SNATCH;
  itemLog(k, k.incoming, 0);
  this.sound("whoosh", k.x, k.y, { rate: 1.4 });
};
Race.prototype.bumpPair = function (a, b, dx, dy, d, aOnly) {
    if (a.phantom > 0 || b.phantom > 0) { return; }          // a ghost passes straight through
    var push = (9 - d) / 2, nx = dx / d, ny = dy / d;
    if (aOnly) { a.x -= nx * push * 2; a.y -= ny * push * 2; }   // online: the other kart's spot is the host's
    else { a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push; }
    var va = (Math.cos(a.heading) * nx + Math.sin(a.heading) * ny) * a.v +
             a.knx * nx + a.kny * ny;
    var vb = (Math.cos(b.heading) * nx + Math.sin(b.heading) * ny) * b.v +
             b.knx * nx + b.kny * ny;
    var closing = va - vb;
    // only a real bump when they're moving into each other - karts that
    // are just touching side by side don't get re-bounced every frame
    // (that constant re-bouncing made karts shudder against each other)
    var imp = closing > 4 ? 14 + closing * 0.75 : 0;
    // bump power: weight x speed, and a boost makes even a light kart hit hard
    var Pa = bumpPower(a), Pb = bumpPower(b), shA = Pb / (Pa + Pb), shB = Pa / (Pa + Pb);
    var aT = a.surge > 0 || a.jet > 0, bT = b.surge > 0 || b.jet > 0;
    if (!aOnly && closing > 4 && !aT && !bT && (a.mini > 0) !== (b.mini > 0)) {   // a shrunk kart gets squashed
      var smK = a.mini > 0 ? a : b;
      if (smK.hit(0.7)) { smK.mini = Math.max(smK.mini, 1.5); }
    }
    if (this.mode === "battle" && !aOnly && !this.mates(a, b)) {   // ram someone with a boost: steal a balloon
      // (only a boost ITEM steals: not slipstream, drift sparks, boost strips or the push you get coming back on)
      var aB = a.boost > 0 && a.boostKind === "item" && !aT && closing > 4 && a.spin <= 0 && !(a.graceT > 0),
          bB = b.boost > 0 && b.boostKind === "item" && !bT && closing > 4 && b.spin <= 0 && !(b.graceT > 0);   // (not while spinning from a hit)
      if (aB !== bB) {
        var th0 = aB ? a : b, vi0 = aB ? b : a;
        if (this.shielded(vi0, th0.x, th0.y)) {
          // they had something out guarding (held item, orbs round them, trailing tar, star):
          // it takes the hit instead - no steal, your boost is over and you spin out on it
          th0.boost = 0; th0.v *= 0.35;
          if (vi0.surge <= 0) { th0.hit(0.8); }
        } else { this.stealBalloon(th0, vi0); }
      }
    }
    if ((aT || bT) && this.mates(a, b)) { }      // teammates: star power / the jet pass through
    else if (aT && !bT) {                // star power / the jet: flipped over, stopped dead
      if (b.hit(1.0)) { b.flipHit(a.jet > 0 ? "roll" : Math.random() < 0.5 ? "back" : "roll", true, 60); }
    } else if (bT && !aT) {
      if (a.hit(1.0)) { a.flipHit(b.jet > 0 ? "roll" : Math.random() < 0.5 ? "back" : "roll", true, 60); }
    } else if (imp > 0 && (rearEnds(a, b, nx, ny) || rearEnds(b, a, -nx, -ny))) {
      // rear bonk: the kart in front gets shoved off to the side, the one
      // behind loses speed - who wins depends on bump power
      var ra = rearEnds(a, b, nx, ny), hit = ra ? a : b, fr = ra ? b : a;
      var Ph = ra ? Pa : Pb, Pf = ra ? Pb : Pa, shF = Ph / (Ph + Pf), shH = Pf / (Ph + Pf);
      var hx = Math.cos(hit.heading), hy = Math.sin(hit.heading);
      var side = hx * (fr.y - hit.y) - hy * (fr.x - hit.x);        // which side of your nose they're on
      side = Math.abs(side) < 0.4 ? (Math.random() < 0.5 ? -1 : 1) : (side > 0 ? 1 : -1);
      var fx = Math.cos(fr.heading), fy = Math.sin(fr.heading);
      var shove = Math.min(160, imp * 4.8 * shF * shF);           // squared: the stronger kart really wins
      if (hit.player < 0 && fr.player < 0) { shove *= 0.35; }       // CPU vs CPU: gentler (they bunch up a lot)
      fr.knx += -fy * side * shove + fx * imp * 0.5 * shF;
      fr.kny += fx * side * shove + fy * imp * 0.5 * shF;
      if (fr.drift && shF > 0.55) { fr.drift = 0; fr.charge = 0; }   // knocked out of a drift
      hit.v *= 1 - 0.64 * shH * shH;                               // like hitting a wall when they're heavy
      hit.knx -= nx * (ra ? 1 : -1) * imp * 0.7 * shH;
      hit.kny -= ny * (ra ? 1 : -1) * imp * 0.7 * shH;
    } else {
      a.knx -= nx * imp * 2 * shA; a.kny -= ny * imp * 2 * shA;
      b.knx += nx * imp * 2 * shB; b.kny += ny * imp * 2 * shB;
      if (imp > 0) {
        a.v *= 1 - 0.08 * shA;
        b.v *= 1 - 0.08 * shB;
      }
    }
    if (imp > 0 && !aT && !bT) {
      {
        // HONK! the one that did the bumping toots its horn
        var hk = va > -vb ? a : b;
        if (!(hk.honkCool > 0)) {
          hk.honkCool = 0.7;
          // only every 2nd or 3rd bonk gets a toot
          hk.bonkN = (hk.bonkN || 0) + 1;
          if (hk.bonkN >= (hk.honkEvery || 2)) {
            hk.bonkN = 0; hk.honkEvery = 2 + (Math.random() < 0.5 ? 1 : 0);
            if (!this.demo && !this.quiet) Sfx.honk(1 / Math.sqrt(hk.weight), this.near(hk.x, hk.y));
          }
        }
      }
    }
};
Race.prototype.treeBump = function (k) {
  var tr = this.track, j, dx, dy, d;
    if (k.z > 4 || k.fall > 0) { return; }
    for (j = 0; j < tr.trees.length; j++) {
      var t = tr.trees[j];
      if (!t[2]) { continue; }
      dx = k.x - t[0]; dy = k.y - t[1];
      var d2 = dx * dx + dy * dy;
      if (d2 >= 49) { continue; }
      d = Math.max(Math.sqrt(d2), 0.01);
      var ux = dx / d, uy = dy / d;                  // away from the trunk
      k.x = t[0] + ux * 7.05; k.y = t[1] + uy * 7.05;
      var dirS = k.v >= 0 ? 1 : -1;
      var head = -(Math.cos(k.heading) * ux + Math.sin(k.heading) * uy) * dirS;   // 1 = driving straight into it
      var kd2 = k.knx * ux + k.kny * uy; if (kd2 < 0) { k.knx -= kd2 * ux; k.kny -= kd2 * uy; }
      var touching = k.treeT !== undefined && this.t - k.treeT < 0.12 && k.treeJ === j;
      k.treeT = this.t; k.treeJ = j;
      if (head <= 0.1) { continue; }                 // brushing past / driving away
      if (!touching && Math.abs(k.v) > 15) {         // a new bump
        if (k.surge > 0) { k.v *= 0.92; }            // star power: barely slowed
        else if (head > 0.8) { k.v = Math.min(Math.abs(k.v), 4) * dirS; }
        else { k.v *= 1 - 0.45 * head; }
        k.drift = 0; k.charge = 0;
        if (!(k.hitCool > 0)) {
          k.hitCool = 0.35;
          k.sndHit = HIT_MAT[t[3] || tr.theme.scenery] || "thud"; k.sndHitV = Math.min(1, 0.4 + head * Math.abs(k.v) / 120 + 0.3 * head);
          this.blasts.push({ x: t[0] + ux * 3.5, y: t[1] + uy * 3.5, age: 0, col: "stars", nx: -ux, ny: -uy, seed: Math.random() * 100 });
        }
      } else if (k.surge <= 0 && head > 0.5) {       // pressing on it: creep (turn away yourself)
        k.v = Math.min(Math.abs(k.v), 4 + 16 * (1 - head)) * dirS;
        k.drift = 0; k.charge = 0;
      }
    }
};
Race.prototype.update = function (dt, inputs) {
  if (this.paused) { return; }
  this.t += dt;
  if (this.state === "intro") {
    if (this.introT === 0 && !this.demo) { this.introSnd = Sfx.play("ready"); }
    this.introT += dt;
    if (this.introT >= INTRO_LEN) { this.state = "countdown"; }
    this.updateCameras(dt);
    return;
  }
  if (this.state === "countdown") {
    var before = Math.ceil(this.count);
    this.count -= dt;
    this.revEngines(dt, inputs);
    if (Math.ceil(this.count) !== before && this.count > 0 && Math.ceil(this.count) <= 3) {
      if (!this.demo) { Sfx.play("count", { vol: 0.75 }); }                       // 3.. 2.. 1..
    }
    if (this.count <= 0) {
      this.state = "race"; this.go = 1; this.launch();
      if (!this.demo) { Sfx.play("count", { rate: 1.5, vol: 1 }); }               // GO!
    }
    this.updateCameras(dt);
    return;
  }
  this.go = Math.max(0, this.go - dt);
  this.time += dt;
  var tr = this.track, N = tr.N, ks = this.karts;
  var i, j, k, d, dx, dy, lead = -1e9;
  for (i = 0; i < this.all.length; i++) {
    lead = Math.max(lead, this.all[i].absIdx);
  }

  for (i = 0; i < ks.length; i++) {
    k = ks[i];
    if (k.endHide) { continue; }                    // (battle over: CPUs cleared off for the podium)
    if (k.stealT > 0) { k.stealT -= dt; if (k.stealT <= 0) { this.ghostSteal(k); } }
    k.stolenT = Math.max(0, (k.stolenT || 0) - dt);
    if (k.incomingT > 0) {                          // the ghost's back with the item: into your box
      k.incomingT -= dt;
      if (k.incomingT <= 0) {
        if (!k.item && !(k.roll > 0)) { k.item = k.incoming; k.charges = k.incomingC; k.gotAge = 0; }
        k.incoming = null; k.incomingT = 0;
      }
    }
    if (k.inkIn > 0) {                              // the squid's arrived: splat
      k.inkIn -= dt;
      if (k.inkIn <= 0) { k.inkIn = 0; if (!(k.surge > 0 || k.jet > 0 || k.phantom > 0)) { k.ink = INK_T; this.sound("splat", k.x, k.y, { rate: 0.8 }); } }
    }
    var c = k.ai ? null : inputs[k.player];
    if (k.ai && this.mode === "battle") {
      c = aiBattle(k, this, dt);
    } else if (k.ai) {
      var gapR = (k.absIdx - lead) / N;              // + = CPU ahead of the best human
      k.rubber = gapR > 0 ? 1 - 0.08 * Math.min(1, gapR / 0.08)   // ahead: eases off quickly
                          : Math.min(1.05, 1 - gapR * 0.35);
      c = aiControls(k, this, dt);
    }
    var asOn = c && !k.ai && !k.remote && this.mode !== "battle" && Settings.get("assist", false) && !missionBack(this.mission);   // (reverse gear: no "wrong way" fixing)
    if (this.track.theme.arena && this.track.theme.arena.warps) { this.warpCheck(k, dt); }
    if (asOn && k.wrong > 1.5 && k.fall <= 0 && k.z <= 0 && !k.finished) {
      k.respawn(this.track); k.wrong = 0;   // assist: facing the wrong way? put back on the road, pointed the right way
    }
    if (asOn) { c = steerAssist(k, this, c); } else { k.assistSide = 0; k.assistPush = 0; }
    k.update(dt, c || new Controls(), this);
    if (k.assistPush > 0 && k.v > 0) { k.v -= k.v * k.assistPush * 0.9 * dt; }   // the assist having to steer you costs some speed
  }
  // kart vs kart: bump each other apart (a surging kart flattens others)
  for (i = 0; i < ks.length; i++) {
    for (j = i + 1; j < ks.length; j++) {
      var a = ks[i], b = ks[j];
      if (a.fall > 0 || b.fall > 0 || Math.abs(a.z - b.z) > 6) { continue; }
      dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy);
      if (d > 0 && d < 9) {
        if ((a.netPuppet && b.ai) || (b.netPuppet && a.ai)) { continue; }   // online: the friend's phone bonks CPUs
        this.bumpPair(a, b, dx, dy, d, false);
      }
    }
  }
  // the train of triple tar trailing a kart: drive into a blob and you spin
  // (that blob is used up)
  for (i = 0; i < ks.length; i++) {
    var tk = ks[i];
    if (tk.tri !== "OIL3" || tk.fall > 0) { continue; }
    for (var tn = 0; tn < tk.triN; tn++) {
      var tq = trailPoint(tk, 7.5 + tn * 4.5), hitOne = false;
      for (j = 0; j < ks.length; j++) {
        var vk2 = ks[j];
        if (vk2 === tk || vk2.fall > 0 || vk2.spin > 0 || Math.abs(vk2.z - tk.z) > 6) { continue; }
        if ((vk2.x - tq[0]) * (vk2.x - tq[0]) + (vk2.y - tq[1]) * (vk2.y - tq[1]) < 30) {
          this.sound("splat", tq[0], tq[1], { rate: 0.75 }); this.tarSplat(tq[0], tq[1]);
          if (!this.shielded(vk2, tq[0], tq[1]) && vk2.hit(1.0)) { this.itemHit(tk, vk2); }
          tk.useTri(); hitOne = true;
          break;
        }
      }
      if (hitOne || tk.tri !== "OIL3") { break; }
    }
  }
  // anything held behind a kart: drive into it and you get it. Tar splats;
  // orbs, seekers and fake boxes bounce off your kart first, then pop -
  // so you can see what got you. A held bomb just goes off.
  for (i = 0; i < ks.length; i++) {
    var hk2 = ks[i];
    if (!hk2.held || !DRAGGABLE[hk2.held] || hk2.fall > 0) { continue; }
    var hp2 = heldPoint(hk2), tx2 = hp2[0], ty2 = hp2[1], hit2 = hk2.held;
    for (j = 0; j < ks.length; j++) {
      var bk2 = ks[j];
      if (bk2 === hk2 || bk2.fall > 0 || Math.abs(bk2.z - hk2.z) > 6) { continue; }
      if ((bk2.x - tx2) * (bk2.x - tx2) + (bk2.y - ty2) * (bk2.y - ty2) < 42) {
        hk2.held = null; hk2.prevItemDown = true;   // spent (letting go won't throw another)
        if (hit2 === "BOMB") { this.explode(tx2, ty2, 24, "orange", hk2, null, hk2.z); break; }
        if (hit2 === "OIL" || hit2 === "OIL3") {
          this.sound("splat", tx2, ty2, { rate: 0.75 }); this.tarSplat(tx2, ty2);
        } else {
          this.sound("thud", tx2, ty2, { rate: 1.3 });
          this.knockItem(hit2, tx2, ty2, bk2.heading + rand(-0.5, 0.5));
          if (hit2 !== "FAKE") { this.sparks((bk2.x + tx2) / 2, (bk2.y + ty2) / 2, hit2 === "SEEKER" ? "seek" : "red"); }
        }
        if (!this.shielded(bk2, tx2, ty2) && bk2.hit(hit2 === "FAKE" ? 1.2 : 1.0)) { this.itemHit(hk2, bk2); }
        break;
      }
    }
  }
  // triple orbs circling a kart hit anyone they touch (one orb used up)
  for (i = 0; i < ks.length; i++) {
    var ok3 = ks[i];
    if (!ORBITERS[ok3.tri] || ok3.triN <= 0 || ok3.fall > 0) { continue; }
    for (var n3 = 0; n3 < ok3.triN; n3++) {
      var oa = ok3.orbitA + n3 * TAU / 3;
      var ox = ok3.x + Math.cos(oa) * ORBIT_R, oy = ok3.y + Math.sin(oa) * ORBIT_R, used = false;
      for (j = 0; j < ks.length; j++) {
        var vk = ks[j];
        if (vk === ok3 || vk.fall > 0 || Math.abs(vk.z - ok3.z) > 6) { continue; }
        if (vk.orbCool > 0) { continue; }        // just got hit by an orb: pass through
        if ((vk.x - ox) * (vk.x - ox) + (vk.y - oy) * (vk.y - oy) < 36) {
          if (!this.shielded(vk, ox, oy) && vk.hit(1.0)) { this.itemHit(ok3, vk); }
          this.sparks((ox + vk.x) / 2, (oy + vk.y) / 2, ok3.tri === "SEEK3" ? "seek" : "red");
          this.orbBounce(ok3.tri === "SEEK3" ? SEEKER_SPR : RED_SPR, ox, oy, Math.atan2(oy - vk.y, ox - vk.x));
          vk.orbCool = 1.5;                       // one orb per bump, not all three
          useOrb(ok3, n3); used = true;
          break;
        }
      }
      if (used) { break; }
    }
  }
  // kart vs solid scenery (trees, rocks, crates...): the same bump as the
  // walls - you stop (straight on) or slide round it losing speed (at an
  // angle), with stars and a thud; no bounce-back, no shake. The sound
  // depends what it's made of (see HIT_MAT).
  for (i = 0; i < ks.length; i++) { this.treeBump(ks[i]); }
  // item boxes
  // coins
  for (i = 0; i < this.coinList.length; i++) {
    var cc = this.coinList[i];
    if (cc[2] > 0) { cc[2] -= dt; continue; }
    for (j = 0; j < ks.length; j++) {
      k = ks[j];
      if (k.fall > 0 || k.z > 4 || k.finished) { continue; }   // past the line: no more coins
      if ((k.x - cc[0]) * (k.x - cc[0]) + (k.y - cc[1]) * (k.y - cc[1]) < 64) { this.coinHit(k, i); break; }
    }
  }
  // spilled coins: pop out of a kart that got hit, bounce, vanish after 10s
  for (i = 0; i < ks.length; i++) {
    k = ks[i];
    while (k.coinDrop > 0) {
      k.coinDrop--;
      var ca = Math.random() * TAU, cv = 40 + Math.random() * 30;
      this.loose.push({ x: k.x, y: k.y, z: 4, vz: 55, vx: Math.cos(ca) * cv + Math.cos(k.heading) * k.v * 0.3,
                        vy: Math.sin(ca) * cv + Math.sin(k.heading) * k.v * 0.3, life: 10, from: k, wait: 0.7 });
    }
  }
  for (i = this.loose.length - 1; i >= 0; i--) {
    var lc = this.loose[i];
    lc.life -= dt; lc.wait -= dt;
    if (lc.z > 0 || lc.vz > 0) {
      lc.x += lc.vx * dt; lc.y += lc.vy * dt;
      lc.vz -= 260 * dt; lc.z += lc.vz * dt;
      if (lc.z <= 0) { lc.z = 0; lc.vz = Math.abs(lc.vz) > 40 ? -lc.vz * 0.35 : 0; lc.vx *= 0.5; lc.vy *= 0.5; }
    }
    var gone = lc.life <= 0 || this.track.surface(lc.x, lc.y) === K_VOID;
    for (j = 0; j < ks.length && !gone; j++) {
      k = ks[j];
      if (k.fall > 0 || k.z > 6 || k.finished || (k === lc.from && lc.wait > 0)) { continue; }
      if ((k.x - lc.x) * (k.x - lc.x) + (k.y - lc.y) * (k.y - lc.y) < 81) {
        this.flyCoin(k, lc.x, lc.y);
        gone = true;
      }
    }
    if (gone) { this.loose.splice(i, 1); }
  }
  // tyre smoke: drifting (and spinning out) leaves puffs behind at the back
  // tyres; they hang where they were made, rise, swell and fade
  for (i = 0; i < ks.length; i++) {
    k = ks[i];
    var onDirt = k.z <= 0 && k.fall <= 0 && Math.abs(k.v) > 10 && this.track.surface(k.x, k.y) === K_GROUND;   // off the road: dirt kicked up
    var smoky = k.z <= 0 && k.fall <= 0 && ((k.drift && k.v > 40) || k.spin > 0 || k.burnout || onDirt);   // (burnouts: the same tyre smoke)
    if (!smoky) { k.smokeT = 0; continue; }
    var near = false;
    for (j = 0; j < this.humans.length; j++) {
      if (Math.abs(this.humans[j].x - k.x) + Math.abs(this.humans[j].y - k.y) < 320) { near = true; }
    }
    if (!near || this.smoke.length > 220) { continue; }
    k.smokeT = (k.smokeT || 0) + dt;
    var dustOnly = onDirt && !(k.drift && k.v > 40) && !(k.spin > 0) && !k.burnout;
    var every = SMOKE.every * (k.burnout ? 0.7 : dustOnly ? 0.8 : 1);   // a puff off each back tyre every so often (thicker in a burnout)
    var dcol = null;                                 // off the road: the cloud takes the ground's colour
    if (onDirt) {
      var tc = this.track.tex[(Math.floor(k.y) & (MAP - 1)) * MAP + (Math.floor(k.x) & (MAP - 1))];
      var gc = [tc & 255, (tc >> 8) & 255, (tc >> 16) & 255];
      if (gc[1] > gc[0] + 12 && gc[1] > gc[2]) { gc = mix(gc, [128, 96, 60], 0.7); }   // grass: it's the dirt under it that flies
      dcol = mix(gc, [236, 226, 206], 0.18);
    }
    while (k.smokeT > every) {
      k.smokeT -= every;
      // the back tyres where the sprite actually shows them: the drawn kart is
      // turned a little extra while drifting / steering, and 1 sprite pixel
      // is 7/16 of a world unit (scaled by kart size)
      var vh = k.heading + (k.spin > 0 ? k.spin * 14 : 0) + k.steerVis * 0.28 + k.drift * 0.6;
      var hc3 = Math.cos(vh), hs3 = Math.sin(vh), u3 = 7 / 16 * k.cls.size;
      var mv = Math.cos(k.heading), ms3 = Math.sin(k.heading);
      for (var side = -1; side <= 1; side += 2) {
        var px3 = k.x + (-hc3 * SMOKE.back - hs3 * side * SMOKE.side * (k.cls.model === "bike" ? 0.12 : 1)) * u3,
            py3 = k.y + (-hs3 * SMOKE.back + hc3 * side * SMOKE.side * (k.cls.model === "bike" ? 0.12 : 1)) * u3;
        // a cartoon cloud puff left on the road at the tyre: it hangs there
        // (the kart drives on), swells, greys and thins out
        this.smoke.push({ x: px3 + rand(-0.3, 0.3), y: py3 + rand(-0.3, 0.3), z: 0,
                          vz: SMOKE.rise * rand(0.6, 1.4) * (dustOnly ? 1.6 : 1),   // (dirt: kicked up higher)
                          vx: mv * k.v * (dustOnly ? 0.9 : SMOKE.follow) + rand(-4, 4) * (dustOnly ? 2 : 1),   // (dirt: thrown along with you, and wider)
                          vy: ms3 * k.v * (dustOnly ? 0.9 : SMOKE.follow) + rand(-4, 4) * (dustOnly ? 2 : 1),
                          age: 0, life: SMOKE.life * rand(0.87, 1.15) * (dustOnly ? 0.9 : 1),
                          r: SMOKE.size * rand(0.86, 1.14) * (dustOnly ? 1.15 : 1),
                          seed: Math.random() * 6, col: dcol });
      }
    }
  }
  for (i = 0; i < ks.length; i++) {           // jet landing: another cloud
    if (ks[i].jetPuff) { ks[i].jetPuff = false; this.smokeBurst(ks[i], 14); }
  }
  for (i = this.smoke.length - 1; i >= 0; i--) {
    var sm = this.smoke[i];
    sm.age += dt;
    if (sm.age >= sm.life) { this.smoke.splice(i, 1); continue; }
    sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.z += sm.vz * dt;
    sm.vx *= 1 - 1.5 * dt; sm.vy *= 1 - 1.5 * dt;
  }
  // slipstream: tucked in close behind a faster-moving kart for a moment
  for (i = 0; i < ks.length; i++) {
    k = ks[i];
    k.draftCool = Math.max(0, k.draftCool - dt);
    var behindSomeone = false;
    if (k.v > 95 && k.z <= 0 && k.spin <= 0 && k.draftCool <= 0) {
      var hc2 = Math.cos(k.heading), hs2 = Math.sin(k.heading);
      for (j = 0; j < ks.length; j++) {
        var lead2 = ks[j];
        if (lead2 === k || lead2.v < 80 || lead2.fall > 0) { continue; }
        var ddx = lead2.x - k.x, ddy = lead2.y - k.y;
        var ahead = ddx * hc2 + ddy * hs2, side = Math.abs(-ddx * hs2 + ddy * hc2);
        if (ahead > 10 && ahead < 48 && side < 8) { behindSomeone = true; break; }
      }
    }
    if (behindSomeone) {
      k.draftT += dt;
      if (k.draftT >= DRAFT_T) { k.giveBoost(0.8, "draft"); k.draftT = 0; k.draftCool = 1.5; }
    } else { k.draftT = Math.max(0, k.draftT - dt * 2); }
  }
  for (i = 0; i < this.boxes.length; i++) {
    var bx = this.boxes[i];
    if (bx[2] > 0) { bx[2] -= dt; continue; }
    for (j = 0; j < ks.length; j++) {
      k = ks[j];
      if (k.fall > 0 || k.z > 8) { continue; }
      if ((k.x - bx[0]) * (k.x - bx[0]) + (k.y - bx[1]) * (k.y - bx[1]) < 81) { this.boxHit(k, i); break; }
    }
  }
  // oil / tar slicks (land after a short toss)
  for (i = this.oils.length - 1; i >= 0; i--) {
    var o = this.oils[i];
    o.age += dt;
    if (o.age < o.dur) { continue; }
    if (!o.landed) { o.landed = true; this.sound("splat", o.x, o.y, { vol: 0.6 }); }  // hits the road
    if (tr.surface(o.x, o.y) === K_VOID) { this.oils.splice(i, 1); continue; }
    for (j = 0; j < ks.length; j++) {
      k = ks[j];
      if (k === o.owner && o.age < o.safe) { continue; }
      if (this.mates(o.owner, k)) { continue; }               // a teammate's: drive straight over it
      if (k.z > 3 || k.hop > 0.05 || k.fall > 0) { continue; }  // hopped over
      if ((k.x - o.x) * (k.x - o.x) + (k.y - o.y) * (k.y - o.y) < 64) {
        if (o.fake) { this.sound("glass", o.x, o.y, { rate: 0.8 }); }   // fake box!
        else { this.sound("splat", o.x, o.y, { rate: 0.75 }); this.tarSplat(o.x, o.y); }   // splat!
        if (!this.shielded(k, o.x, o.y, o.fake) && k.hit(o.fake ? 1.2 : 1.0)) { this.itemHit(o.owner, k, o.src); }
        this.oils.splice(i, 1);
        break;
      }
    }
  }
  if (this.oils.length > 14) { this.oils = this.oils.slice(-14); }
  // red orbs (straight, bounce off scenery) and seekers (home in)
  for (i = this.shots.length - 1; i >= 0; i--) {
    var sh = this.shots[i], gone = false;
    if (sh.sw) {                                        // still swinging round its kart
      var swk = sh.owner, swv = sh.sw;
      swv.t += dt;
      var su = Math.min(1, swv.t / swv.T), se = 1 - (1 - su) * (1 - su) * (1 - su * 0.5);   // quick, easing into the front
      var sa = swk.heading + swv.rel0 * (1 - se), sr = swv.r0 + (11 - swv.r0) * se;
      sh.x = swk.x + Math.cos(sa) * sr; sh.y = swk.y + Math.sin(sa) * sr; sh.h = swk.heading;
      sh.swA = sa;
      if (su >= 1 || swk.fall > 0 || swk.out) {        // off it goes
        sh.sw = null; sh.absIdx = swk.absIdx;
        if (!this.quiet && swk.player >= 0) { this.sound("whoosh", sh.x, sh.y, { rate: 1.5, vol: 0.5 }); }
      }
      continue;
    }
    sh.age += dt;
    if (sh.age > (sh.type === "red" ? 4 : 5)) { this.shots.splice(i, 1); continue; }
    if (sh.type === "seek" && this.mode === "battle") {
      // battle seekers: only see what's in front of them. Lock on to a kart in the
      // cone ahead; nobody there - fly straight until someone drives into it
      var CONE = 0.62, SEE = 280, ch = Math.cos(sh.h), shh2 = Math.sin(sh.h);
      var inCone = function (o) {
        if (!o || o.out || o === sh.owner || o.fall > 0) { return -1; }
        var dx = o.x - sh.x, dy = o.y - sh.y, dl = Math.hypot(dx, dy);
        if (dl > SEE) { return -1; }
        if (dl < 14) { return dl; }
        return (dx * ch + dy * shh2) / dl > Math.cos(CONE) ? dl : -1;
      };
      if (sh.target && (sh.target.out || inCone(sh.target) < 0 && !(sh.lockT > 0))) { sh.target = null; }
      sh.lockT = (sh.lockT || 0) - dt;
      if (!sh.target) {
        var bestD = 1e9;
        for (j = 0; j < ks.length; j++) { var cd = inCone(ks[j]); if (cd >= 0 && cd < bestD) { bestD = cd; sh.target = ks[j]; } }
        if (sh.target) { sh.lockT = 0.35; }             // a moment's grace if they swerve right at the edge
      } else if (inCone(sh.target) >= 0) { sh.lockT = 0.35; }
      if (sh.target) {
        var wantB = Math.atan2(sh.target.y - sh.y, sh.target.x - sh.x);
        sh.h += Math.max(-6 * dt, Math.min(6 * dt, wrap(wantB - sh.h)));
      }
    } else if (sh.type === "seek") {
      // seekers stay on the road: they chase down the track (drifting over to the
      // target's side of it) and only cut straight in once they're close behind
      var gx, gy, tg = sh.target;
      var gap = tg ? (tg.absIdx || 0) - sh.absIdx : 1e9;
      var tgD2 = tg ? (tg.x - sh.x) * (tg.x - sh.x) + (tg.y - sh.y) * (tg.y - sh.y) : 1e9;
      if (tg && !tg.finished && (gap <= 10 && gap > -6 || tgD2 < 26 * 26) && tgD2 < 40000) {
        gx = tg.x; gy = tg.y;
      } else {
        var wj = (((sh.absIdx + 9) % N) + N) % N, lat = 0;
        if (tg && !tg.finished && gap < 60) {           // close-ish: line up with their side of the road
          var tj = ((((tg.absIdx || 0) % N) + N) % N);
          lat = (tg.x - tr.px[tj]) * -tr.ty[tj] + (tg.y - tr.py[tj]) * tr.tx[tj];
          lat = Math.max(-ROAD_R + 6, Math.min(ROAD_R - 6, lat)) * Math.max(0, 1 - gap / 60);
        }
        gx = tr.px[wj] - tr.ty[wj] * lat; gy = tr.py[wj] + tr.tx[wj] * lat;
      }
      var want = Math.atan2(gy - sh.y, gx - sh.x);
      sh.h += Math.max(-7 * dt, Math.min(7 * dt, wrap(want - sh.h)));
    }
    var sp = sh.type === "red" ? 270 : 240;
    if (sh.type === "seek" && sh.target) {
      var sd = Math.hypot(sh.target.x - sh.x, sh.target.y - sh.y);
      // eases right down as it closes in (but always a bit quicker than you)
      if (sd < 55) { sp = Math.min(240, Math.max(Math.abs(sh.target.v || 0) + 30, 70 + Math.max(0, sd - 10) / 45 * 170)); }
    }
    var shx0 = sh.x, shy0 = sh.y;
    sh.x += Math.cos(sh.h) * sp * dt; sh.y += Math.sin(sh.h) * sp * dt;
    if (sh.type === "seek" && this.mode === "battle" && tr.surface(sh.x, sh.y) === K_WALL) {   // a seeker into a wall: it breaks
      this.sparks(sh.x, sh.y, "seek"); this.sound("thud", sh.x, sh.y, { rate: 1.6, vol: 0.5 });
      this.blasts.push({ x: sh.x, y: sh.y, age: 0.25, col: "pop" });
      this.shots.splice(i, 1); continue;
    }
    if (sh.type === "red" && tr.surface(sh.x, sh.y) === K_WALL) {   // red orbs bounce off fences, rails and walls
      var wl = function (ax, ay) { return tr.surface(ax, ay) === K_WALL ? 1 : 0; };
      var wnx = wl(sh.x - 2.5, sh.y) - wl(sh.x + 2.5, sh.y), wny = wl(sh.x, sh.y - 2.5) - wl(sh.x, sh.y + 2.5);
      var wn = Math.hypot(wnx, wny);
      var vx0 = Math.cos(sh.h), vy0 = Math.sin(sh.h);
      if (wn < 0.1) { sh.h += Math.PI; }
      else { wnx /= wn; wny /= wn; var wd = vx0 * wnx + vy0 * wny; sh.h = Math.atan2(vy0 - 2 * wd * wny, vx0 - 2 * wd * wnx); }
      sh.x = shx0; sh.y = shy0;
      this.sparks(sh.x, sh.y, "red"); this.sound("thud", sh.x, sh.y, { rate: 1.6, vol: 0.5 });
      if (++sh.bounces > 5) { this.shots.splice(i, 1); continue; }
    }
    if (sh.x < 4 || sh.y < 4 || sh.x > MAP - 4 || sh.y > MAP - 4) {
      this.shots.splice(i, 1); continue;
    }
    var oj = tr.nearest(sh.x, sh.y, ((sh.absIdx % N) + N) % N);
    var od = ((oj - (((sh.absIdx % N) + N) % N) + (N >> 1)) % N + N) % N -
             (N >> 1);
    if (Math.abs(od) < 40) { sh.absIdx += od; }
    // an orb that runs into tar on the road (or a fake box) takes it out
    var popped = false;
    for (j = this.oils.length - 1; j >= 0; j--) {
      var ol = this.oils[j];
      if (ol.age < ol.dur) { continue; }               // still in the air
      if ((ol.x - sh.x) * (ol.x - sh.x) + (ol.y - sh.y) * (ol.y - sh.y) < 64) {
        this.oils.splice(j, 1); popped = true;
        this.sound(ol.fake ? "glass" : "splat", ol.x, ol.y, { rate: 1.2 });
        this.blasts.push({ x: ol.x, y: ol.y, age: 0.25, col: "pop" });
        break;
      }
    }
    if (popped) { this.shots.splice(i, 1); continue; }
    for (j = 0; j < tr.trees.length && sh.type === "red"; j++) {
      var tt = tr.trees[j];
      if (!tt[2]) { continue; }
      var ex = sh.x - tt[0], ey = sh.y - tt[1], ed = Math.hypot(ex, ey);
      if (ed < 6) {                      // bounce off
        var nx2 = ex / ed, ny2 = ey / ed;
        var vx = Math.cos(sh.h), vy = Math.sin(sh.h);
        var dot = vx * nx2 + vy * ny2;
        sh.h = Math.atan2(vy - 2 * dot * ny2, vx - 2 * dot * nx2);
        sh.x = tt[0] + nx2 * 6.5; sh.y = tt[1] + ny2 * 6.5;
        if (++sh.bounces > 3) { gone = true; }
        break;
      }
    }
    for (j = 0; j < ks.length && !gone; j++) {        // an orb circling a kart knocks it out of the air (both pop)
      k = ks[j];
      if (!ORBITERS[k.tri] || k.triN <= 0 || k === sh.owner || k.fall > 0 || k.z > 6) { continue; }
      if ((k.x - sh.x) * (k.x - sh.x) + (k.y - sh.y) * (k.y - sh.y) > 196) { continue; }
      for (var on2 = 0; on2 < k.triN; on2++) {
        var oa2 = k.orbitA + on2 * TAU / 3, ox2 = k.x + Math.cos(oa2) * ORBIT_R, oy2 = k.y + Math.sin(oa2) * ORBIT_R;
        if ((ox2 - sh.x) * (ox2 - sh.x) + (oy2 - sh.y) * (oy2 - sh.y) < 26) {
          this.sparks((ox2 + sh.x) / 2, (oy2 + sh.y) / 2, sh.type === "seek" ? "seek" : "red");
          this.orbBounce(sh.spr, sh.x, sh.y, Math.atan2(sh.y - oy2, sh.x - ox2));
          this.orbBounce(k.tri === "SEEK3" ? SEEKER_SPR : RED_SPR, ox2, oy2, Math.atan2(oy2 - sh.y, ox2 - sh.x));
          this.sound("thud", sh.x, sh.y, { rate: 1.3 });
          useOrb(k, on2); gone = true; break;
        }
      }
    }
    for (j = 0; j < ks.length && !gone; j++) {        // something held out behind a kart is in the way first
      k = ks[j];
      var trailT = k.tri === "OIL3" && !k.held;       // triple tar trailing behind counts as a block too
      if ((!trailT && (!k.held || !DRAGGABLE[k.held])) || k.fall > 0 || k.z > 6 || (k === sh.owner && sh.age < 0.4)) { continue; }
      var hq = heldPoint(k);
      if ((hq[0] - sh.x) * (hq[0] - sh.x) + (hq[1] - sh.y) * (hq[1] - sh.y) < (trailT ? 64 : 36)) {
        if (trailT) {
          k.useTri(); this.sound("splat", hq[0], hq[1], { rate: 1.2 });
          this.blasts.push({ x: hq[0], y: hq[1], age: 0.25, col: "pop" });
        } else if (k.held === "BOMB") { k.held = null; this.explode(hq[0], hq[1], 24, "orange", k, null, k.z); }
        else {
          this.knockItem(k.held, hq[0], hq[1], k.heading + Math.PI + rand(-0.6, 0.6)); k.held = null;
          this.sparks(sh.x, sh.y, sh.type === "seek" ? "seek" : "red");
          this.sound("thud", sh.x, sh.y, { rate: 1.3 });
        }
        gone = true;
      }
    }
    for (j = 0; j < ks.length && !gone; j++) {
      k = ks[j];
      if (k === sh.owner && sh.age < 0.4) { continue; }
      if (k.z > 6 || k.fall > 0) { continue; }
      if ((k.x - sh.x) * (k.x - sh.x) + (k.y - sh.y) * (k.y - sh.y) < 64) {
        if (this.mates(sh.owner, k)) { continue; }
        if (!this.shielded(k, sh.x, sh.y) && k.hit(1.2)) { k.flipHit("back", false, 60); this.itemHit(sh.owner, k, sh.src); }
        this.sparks((sh.x + k.x) / 2, (sh.y + k.y) / 2, sh.type === "seek" ? "seek" : "red");
        this.orbBounce(sh.spr, sh.x, sh.y, Math.atan2(sh.y - k.y, sh.x - k.x));   // bounces off them, then pops
        gone = true;
      }
    }
    if (gone) { this.shots.splice(i, 1); }
  }
  // comet: flies high along the track to 1st place, then dives and blasts
  for (i = this.comets.length - 1; i >= 0; i--) {
    var cm = this.comets[i];
    cm.age += dt;
    if (!cm.target) { cm.target = this.firstOtherThan(cm.owner); }
    else if (cm.target.finished && cm.circle === undefined) {
      // the leader's crossed the line: if the comet's already past the new leader it
      // keeps going for the one it was after (no turning round at the last second)
      var nl = this.firstOtherThan(cm.owner);
      if (nl && !(cm.absIdx > nl.absIdx)) { cm.target = nl; }
    }
    // a new leader? the comet switches to them once they've held 1st for 2s
    // (not once it's already circling its victim, or already flown past them)
    if (cm.circle === undefined) {
      var lead = this.firstOtherThan(cm.owner);
      if (lead && lead !== cm.target && !(cm.absIdx > lead.absIdx) && !cm.target.finished) {
        if (cm.pend !== lead) { cm.pend = lead; cm.pendT = 0; }
        cm.pendT += dt;
        if (cm.pendT >= 2) { cm.target = lead; cm.pend = null; }
      } else { cm.pend = null; }
    }
    // (it used to vanish after 15 s - a long chase or a lost track position
    // meant you'd hear it launch and it never arrived)
    if (!cm.target || cm.age > 45) {
      this.comets.splice(i, 1); continue;
    }
    var T = cm.target, dist = Math.hypot(T.x - cm.x, T.y - cm.y), aim;
    if (cm.circle !== undefined || dist < 45) {
      // circle round the target (about 1.5 laps, closing in), then strike
      if (cm.circle === undefined) {
        cm.circle = 0; cm.ca = Math.atan2(cm.y - T.y, cm.x - T.x);
        if (T.player >= 0) { this.views[T.player].banner = "INCOMING!"; this.views[T.player].bannerT = 1.4; }
        this.sound("cometspin", T.x, T.y, { vol: T.player >= 0 ? 1 : 0.7 });
      }
      cm.circle = Math.min(1.5, cm.circle + dt);
      cm.ca += dt * 6.5;
      var cr = 30 * (1 - cm.circle / 1.5) + 4;
      cm.x = T.x + Math.cos(cm.ca) * cr; cm.y = T.y + Math.sin(cm.ca) * cr;
      cm.z = 4 + 10 * (1 - cm.circle / 1.5);
      cm.h = cm.ca + Math.PI / 2;
      if (cm.circle >= 1.5) {
        // last of all it pops up over them and comes straight down on their head
        cm.drop = (cm.drop || 0) + dt;
        var du = cm.drop;
        cm.x = T.x; cm.y = T.y;
        cm.z = du < 0.12 ? 8 + 40 * (du / 0.12) : Math.max(0, 48 * (1 - Math.pow((du - 0.12) / 0.2, 2)));
        if (du < 0.32) { continue; }
        // a turbo item fired at the right moment outruns the blast
        if (T.boost > 0 && T.boostKind === "item") {
          T.safeT = Math.max(T.safeT, 0.05);
          if (T.player >= 0) { this.views[T.player].banner = "DODGED!"; this.views[T.player].bannerT = 1.5; }
        }
        this.explode(T.x, T.y, 26, "blue", cm.owner, "COMET");
        this.comets.splice(i, 1);
      }
      continue;
    }
    if (dist < 110) {
      aim = Math.atan2(T.y - cm.y, T.x - cm.x);
      cm.z = Math.max(0, Math.min(cm.z, dist * 0.18));
    } else {
      var cj = (((cm.absIdx + 14) % N) + N) % N;
      aim = Math.atan2(tr.py[cj] - cm.y, tr.px[cj] - cm.x);
      cm.z = Math.min(20, cm.z + 40 * dt);
      var cn = tr.nearest(cm.x, cm.y, ((cm.absIdx % N) + N) % N);
      var cdl = ((cn - (((cm.absIdx % N) + N) % N) + (N >> 1)) % N + N) % N -
                (N >> 1);
      if (Math.abs(cdl) < 40) { cm.absIdx += cdl; }
      else {                                   // lost its place on the track: pick it up again
        cm.absIdx = cm.absIdx - (((cm.absIdx % N) + N) % N) + tr.nearest(cm.x, cm.y);
      }
    }
    cm.h += Math.max(-9 * dt, Math.min(9 * dt, wrap(aim - cm.h)));
    var csp = dist < 110 ? 330 : 300;
    cm.x += Math.cos(cm.h) * csp * dt; cm.y += Math.sin(cm.h) * csp * dt;
    if (dist < 8) {                      // boom: hits everyone nearby
      this.explode(cm.x, cm.y, 26, "blue", cm.owner, "COMET");
      this.comets.splice(i, 1);
    }
  }
  // bombs: arc through the air, settle, blow up on touch or after 3 s
  for (i = this.bombs.length - 1; i >= 0; i--) {
    var bm = this.bombs[i], boom = false;
    bm.age += dt;
    if (bm.z > 0 || bm.vz > 0) {
      bm.vz -= (tr.theme.grav || GRAV) * dt; bm.z += bm.vz * dt;
      if (bm.z <= 0) { bm.z = 0; bm.vz = 0; bm.vx *= 0.2; bm.vy *= 0.2; }   // lands and settles (no long slide)
    }
    bm.x += bm.vx * dt; bm.y += bm.vy * dt;
    var bf = Math.max(0, 1 - (bm.z > 0 ? 0.5 : 5) * dt);
    bm.vx *= bf; bm.vy *= bf;
    if (bm.z <= 0 && tr.surface(bm.x, bm.y) === K_VOID) {
      this.splash(bm.x, bm.y); this.bombs.splice(i, 1); continue;
    }
    if (bm.age > 3) { boom = true; }
    for (j = 0; j < ks.length && !boom; j++) {
      k = ks[j];
      if (k === bm.owner && bm.age < 0.6) { continue; }
      if (k.fall > 0 || Math.abs(k.z - bm.z) > 8) { continue; }
      if ((k.x - bm.x) * (k.x - bm.x) + (k.y - bm.y) * (k.y - bm.y) < 64) { boom = true; }
    }
    if (boom) { this.explode(bm.x, bm.y, 28, "orange", bm.owner, "BOMB", bm.z); this.bombs.splice(i, 1); }
  }
  // splashes when karts drop into water / lava
  for (i = 0; i < ks.length; i++) {
    if (ks[i].justFell) {
      ks[i].justFell = false; this.splash(ks[i].x, ks[i].y);
      if (this.mode === "battle") { ks[i].pops++; }
    }
  }
  if (this.mode === "battle") { this.battleRules(dt); ks = this.karts; if (this.mission) { missionTick(this, dt); } }
  this.updateCoinFly(dt); this.updateDebris(dt);
  for (i = this.splashes.length - 1; i >= 0; i--) {
    this.splashes[i].age += dt;
    if (this.splashes[i].age > 0.9) { this.splashes.splice(i, 1); }
  }
  for (i = this.blasts.length - 1; i >= 0; i--) {
    this.blasts[i].age += dt;
    if (this.blasts[i].age > (this.blasts[i].dome ? DOME_T : this.blasts[i].col === "spark" ? 0.32 : this.blasts[i].col === "stars" ? 0.45 : 0.6)) { this.blasts.splice(i, 1); }
  }
  this.domeHits();
  if (this.mode === "battle") { this.updateCameras(dt); return; }
  // progress, laps, respawn
  for (i = 0; i < ks.length; i++) {
    k = ks[i];
    var cur = ((k.absIdx % N) + N) % N;
    j = tr.nearest(k.x, k.y, cur);
    var delta = ((j - cur + (N >> 1)) % N + N) % N - (N >> 1);
    var nearR = tr.boundB ? tr.boundB + 45 : 85;
    if (tr.nd2 > 26 * 26 || !(delta >= -40 && delta <= 60)) {
      // off the road: maybe cutting across to a later bit of track (a
      // shortcut over the grass) - take that bit if it's clearly nearer
      var ld = tr.nd2, gj = tr.nearest(k.x, k.y), gfwd = ((gj - cur) % N + N) % N;
      if (tr.nd2 < ld * 0.45 && gfwd > 0 && gfwd < N * 0.3 && tr.nd2 < 40 * 40) { j = gj; delta = gfwd; }
      else { tr.nd2 = ld; }
    }
    if (delta >= -40 && delta <= N * 0.3 && tr.nd2 < nearR * nearR) {
      var oldLap = Math.floor(k.absIdx / N);
      k.absIdx += delta;
      k.lost = 0;
      if (Math.floor(k.absIdx / N) > oldLap) {
        if (oldLap >= 0) {
          var lt = this.time - k.lapStart;
          k.bestLap = k.bestLap === null ? lt : Math.min(k.bestLap, lt);
        }
        k.lapStart = this.time;
      }
    } else if (k.fall <= 0 && k.z <= 0 && tr.theme.cuts && tr.onCut(k.x, k.y, 8)) {
      k.lost = 0;                                     // on a long shortcut lane, away from the road: not lost (it picks up the lap where the lane comes back)
    } else if (k.fall <= 0 && k.z <= 0) {
      k.lost += dt;
      if (k.lost > 1.6 && !k.netPuppet) { k.respawn(tr); }   // (a friend's phone puts its own kart back)
    }
    var fwd = Math.cos(k.heading) * tr.tx[j] + Math.sin(k.heading) * tr.ty[j];
    k.wrong = (fwd < -0.2 && k.v > 15) ? k.wrong + dt : 0;
    if (!k.finished && k.absIdx >= LAPS * N) {
      k.finished = true; k.finishTime = this.time;
    }
  }
  if (this.mode === "tt") { this.ttGhost(); }
  this.ranked = ks.slice().sort(function (a, b) {
    if (a.finished && b.finished) { return a.finishTime - b.finishTime; }
    if (a.finished !== b.finished) { return a.finished ? -1 : 1; }
    return b.absIdx - a.absIdx;
  });
  for (i = 0; i < this.ranked.length; i++) { this.ranked[i].place = i + 1; }
  this.passSounds(dt);
  // seeker alarm: how close the nearest seeker hunting each player is (0..1)
  for (i = 0; i < this.all.length; i++) {
    var hh = this.all[i], warn = 0;
    for (j = 0; j < this.shots.length; j++) {
      var sk = this.shots[j];
      if (sk.type !== "seek" || sk.target !== hh) { continue; }
      warn = Math.max(warn, 1 - Math.hypot(sk.x - hh.x, sk.y - hh.y) / 320);
    }
    hh.seekWarn = warn;
  }
  if (this.mission) { missionTick(this, dt); this.updateCameras(dt); return; }   // a mission ends itself
  // per-player banners; race ends once every player has finished
  var allDone = true;
  for (i = 0; i < this.all.length; i++) {
    var hk = this.all[i], vw = this.views[i], lap = this.lapOf(hk);
    if (lap > vw.shownLap && !hk.finished) {
      vw.shownLap = lap;
      vw.banner = lap === LAPS ? "FINAL LAP!" : "LAP " + lap;
      vw.bannerT = 2;
      if (hk.remote || this.demo) { }                                // another phone plays its own jingles
      else if (lap === LAPS && !this.finalLapSnd) {        // music stops, jingle, then faster music
        this.finalLapSnd = true;
        Sfx.lapSound(true);
      } else if (lap === LAPS - 1 && lap > 1 && !this.lap2Snd) {   // lap 2: same sound, lower
        this.lap2Snd = true;
        Sfx.lapSound(false);
      }
    }
    if (hk.finished && !hk.doneShown) {
      hk.doneShown = true; hk.ai = true;
      vw.banner = "FINISH!"; vw.bannerT = 4;
      if (!hk.remote && !this.quiet) { Sfx.finishLine(); }          // over the line: fanfare + cheer
      if (hk.remote || this.demo) { }
      else if (this.mode !== "tt") {
        var place = this.ranked.indexOf(hk);
        if (place === 0) { Sfx.winSong(); }                       // 1st: the win song
        else { Sfx.play(place < 3 ? "achieve" : "lose"); }       // top 3 / 4th or worse
      } else if (typeof game !== "undefined" && game && game.ttRecord) {   // time trial: a new record?
        var oldRec = game.ttRecord(game.trackIdx);
        if (!oldRec || hk.finishTime < oldRec.time) { Sfx.winSong(); vw.banner = "NEW RECORD!"; }
      }
      if (hk === this.humans[0] && !this.demo) { raceCountUp(); }   // (achievements are shown after the results)
    }
    if (!hk.finished) { allDone = false; }
  }
  if (allDone && this.state === "race") {
    this.state = "finish"; this.finishT = 4;
    // a race: keep cruising (camera circling your kart) until a button press
    this.waitPress = this.mode !== "tt";
  }
  if (this.state === "finish") {
    this.finishT -= dt;
    if (this.finishT <= 0 && !this.waitPress) { this.done = true; }
  }
  this.updateCameras(dt);
};
// a boosted ram: the victim spins and loses a balloon, the thief gets it
Race.prototype.stealBalloon = function (thief, vic) {
  if (vic.ai) { vic.aiRevenge = thief; vic.aiRevT = 2 + 2.5 * (vic.aiAggr || 0.5); }
  if (!(vic.balloons > 0) || vic.out || thief.out) { return; }
  var vcol = (vic.balFrom || "").charAt(vic.balloons - 1) || String.fromCharCode(97 + this.kAll().indexOf(vic));
  if (!vic.hit(0.7)) { return; }               // (they were safe: star, just hit...)
  thief.gain++; thief.gainFrom = (thief.gainFrom || "") + vcol;     // it keeps its colour
  this.sound("hititem", vic.x, vic.y);
  this.blasts.push({ x: vic.x, y: vic.y, age: 0.25, col: "pop" });
  if (thief.player >= 0) { var vt = this.views[thief.player]; vt.banner = "STOLE A BALLOON!"; vt.bannerT = 1.6; }
  if (vic.player >= 0) { var vv = this.views[vic.player]; vv.banner = "BALLOON STOLEN!"; vv.bannerT = 1.6; }
};
// ---- battle: pop balloons, knock karts out, end on time or last one left
Race.prototype.battleRules = function (dt) {
  var i, k, tr = this.track;
  for (i = 0; i < this.karts.length; i++) {
    k = this.karts[i];
    k.absIdx = tr.nearest(k.x, k.y);          // for respawning on the ring
    if (k.gain > 0) {                          // stolen balloons: onto the kart (a full kart keeps them as spares)
      var up = Math.min(k.gain, BAL_MAX - k.balloons); k.balloons += up; k.spares += k.gain - up; k.gain = 0;
      k.balFrom = (k.balFrom || "") + (k.gainFrom || "").slice(0, up); k.gainFrom = "";
    }
    // AIR UP held: blow up a spare (not while spinning, falling or flipping)
    if (k.airHeld && k.spares > 0 && k.balloons < BAL_MAX && k.balloons > 0 && k.fall <= 0 && k.spin <= 0 &&
        !(k.hitFlipT > 0) && this.state === "race") {
      var was = k.airT;
      k.airT += dt / BAL_AIR_T;
      if (Math.floor(was * 3) !== Math.floor(k.airT * 3) && k.airT < 1) { this.sound("whoosh", k.x, k.y, { rate: 1.6 + k.airT, vol: 0.25 }); }   // puffs
      if (k.airT >= 1) {
        k.airT = 0; k.balloons++; k.spares--;
        k.balFrom = (k.balFrom || "") + String.fromCharCode(97 + this.kAll().indexOf(k));
        this.sound("select", k.x, k.y, { vol: 0.6, rate: 1.2 });
        if (k.player >= 0) { var vw0 = this.views[k.player]; vw0.banner = "+1 BALLOON"; vw0.bannerT = 1.2; }
      }
    } else if (k.airT > 0) { k.airT = Math.max(0, k.airT - dt * 1.2); }   // let go before it's full: it goes down again
    if (k.pops > 0) {
      k.balloons = Math.max(0, k.balloons - k.pops); k.pops = 0;
      k.balFrom = (k.balFrom || "").slice(0, k.balloons);     // the top ones go
      this.blasts.push({ x: k.x, y: k.y, age: 0.25, col: "pop" });
      if (k.player >= 0) {
        var vw = this.views[k.player];
        vw.banner = k.balloons > 0 ? "-1 BALLOON" : "OUT!"; vw.bannerT = 2;
      }
    }
  }
  for (i = this.karts.length - 1; i >= 0; i--) {
    k = this.karts[i];
    if (k.balloons <= 0 && k.fall <= 0 && !k.podium) {
      k.out = true; this.karts.splice(i, 1); if (this.outList.indexOf(k) < 0) { this.outList.push(k); }
    }
  }
  var alive = this.karts.length, humansIn = 0;
  for (i = 0; i < this.all.length; i++) { if (!this.all[i].out) { humansIn++; } }
  this.ranked = this.rankedEnd ? this.rankedEnd : this.karts.filter(function (kk) { return !kk.out; }).sort(function (a, b) { return (b.balloons - a.balloons) || (b.spares - a.spares); })
    .concat(this.outList.slice().reverse());
  var teamsLeft = {};
  this.karts.forEach(function (kk) { teamsLeft[kk.team] = 1; });
  var oneTeam = this.teams && Object.keys(teamsLeft).length <= 1;
  if (this.state === "race" && !this.mission && (alive <= 1 || oneTeam || humansIn === 0 ||
      this.time >= this.timeLimit)) {
    this.state = "finish"; this.finishT = 5.5;
    this.podiumSet();
    this.endWhy = this.time >= this.timeLimit ? "TIME UP!" : humansIn === 0 && alive > 1 ? "KNOCKED OUT!" : "LAST ONE STANDING!";
    var winT = this.teams ? this.teamScores().win : -1;
    for (i = 0; i < this.views.length; i++) {
      var w = this.all[i];
      this.views[i].banner = this.teams ? (w.team === winT ? "TEAM WINS!" : "TEAM LOSES") :
        this.time >= this.timeLimit ? "TIME UP!" : this.ranked[0] === w ? "YOU WIN!" :
        (this.time >= this.timeLimit ? "TIME UP!" : "GAME OVER");
      this.views[i].bannerT = 0;                // (the podium shows VICTORY / YOU LOSE instead)
      if (w === this.humans[0] && !this.demo) { Sfx.play(this.battleWon(w) ? "achieve" : "lose"); }
    }
  }
  if (this.state === "finish" && !this.mission) {
    this.finishT -= dt;
    this.podiumHold();
    if (this.finishT <= 0) { this.done = true; }
  }
};
// the colour of balloon n on kart k (stolen ones keep the colour of the kart they came from)
function balloonCol(rc, k, n) {
  var ch = (k.balFrom || "").charCodeAt(n), o = rc && ch >= 97 ? rc.kAll()[ch - 97] : null;
  return o ? o.color : k.color;
}
// STEER ASSIST (a setting): if you're about to run off the road, it eases you back -
// your steering still counts, it just gets a helping hand towards the middle
function steerAssist(k, race, c) {
  k.assistSide = 0; k.assistPush = 0;
  if (k.fall > 0 || k.z > 0 || k.spin > 0 || Math.abs(k.v) < 20) { return c; }
  var d0 = new Controls(); for (var key0 in c) { d0[key0] = c[key0]; }
  c = d0;
  c.autoCharge = true; c.mtCap = 1.4;            // assisted drifts: the game charges them as you hold, up to orange
  var tr = race.track, N = tr.N, i = ((k.absIdx % N) + N) % N;
  // a little way ahead of where you're going: how close to the edge will you be?
  var mv = k.heading - (k.drift || 0) * 0.35, ahead = 6 + Math.max(0, k.v) * 0.18;
  var fx = k.x + Math.cos(mv) * ahead, fy = k.y + Math.sin(mv) * ahead;
  var j = (i + Math.round(ahead / 4)) % N, nx = -tr.ty[j], ny = tr.tx[j];
  var lat = (fx - tr.px[j]) * nx + (fy - tr.py[j]) * ny, start = ROAD_R - 7;
  if (Math.abs(lat) <= start) { return c; }
  // steer away from the edge: gently at first, firmer the closer you get (harder over a drop)
  var sg = lat > 0 ? 1 : -1, s = tr.surface(fx + nx * sg * 8, fy + ny * sg * 8);
  var push = Math.min(1, (Math.abs(lat) - start) / (KERB_R + 4 - start)) * (s === K_VOID ? 1 : 0.75);
  // which way is "away"? turning towards the road's middle
  var away = -sg * (Math.cos(k.heading) * tr.tx[j] + Math.sin(k.heading) * tr.ty[j] >= 0 ? 1 : -1);
  c.steer = Math.max(-1, Math.min(1, c.steer + away * push * 1.2));
  if (push > 0.15) { k.assistSide = away > 0 ? 1 : -1; k.assistPush = push; }   // the turn indicator blinks this way
  return c;
}
Race.prototype.battleWon = function (k) {
  return this.teams ? k.team === this.teamScores().win : this.ranked[0] === k;
};
// the match is over: every player is put in the middle of the arena, facing
// the camera (which swings round in front of them) - VICTORY with confetti, or YOU LOSE
function arenaSpot(tr, cx, cy, boxes) {         // the nearest bit of floor to (cx,cy) a kart fits on (clear of item boxes)
  var ok = function (x, y) {
    for (var b = 0; boxes && b < boxes.length; b++) { if (Math.hypot(boxes[b][0] - x, boxes[b][1] - y) < 20) { return false; } }
    for (var a = -1; a < 8; a++) {
      var px = x + (a < 0 ? 0 : Math.cos(a * TAU / 8) * 10), py = y + (a < 0 ? 0 : Math.sin(a * TAU / 8) * 10), s = tr.surface(px, py);
      if (s !== K_ROAD && s !== K_BUMP) { return false; }
    }
    return true;
  };
  for (var r = 0; r < 300; r += 6) {
    for (var n = 0, m = Math.max(1, Math.round(r / 4)); n < m; n++) {
      var x = cx + Math.cos(n * TAU / m) * r, y = cy + Math.sin(n * TAU / m) * r;
      if (ok(x, y)) { return [x, y]; }
    }
  }
  return [cx, cy];
}
Race.prototype.podiumSet = function () {
  var A = this.track.theme.arena; if (!A) { return; }
  var bx = this.boxes, sp = arenaSpot(this.track, A.cx, A.cy, bx), n = this.all.length, self = this;
  this.podium = [];
  this.rankedEnd = this.ranked.slice();               // (the final order, kept for the results)
  this.shots.length = 0; this.oils.length = 0;          // nothing flying about or lying on the floor
  this.karts.concat(this.outList).forEach(function (o) {   // CPUs off the map (their scores stay on the board)
    if (self.all.indexOf(o) >= 0) { return; }
    o.endHide = true; o.x = -5000; o.y = -5000; o.v = 0; o.fall = 0; o.z = 0;
  });
  this.all.forEach(function (k, i) {
    var off = (i - (n - 1) / 2) * 22;
    var p = arenaSpot(self.track, sp[0] + off, sp[1], bx);
    self.podium.push({ k: k, x: p[0], y: p[1], h: Math.PI / 2 });   // all face the same way (south)
    if (k.out && self.karts.indexOf(k) < 0) { self.karts.push(k); }   // knocked out: back for the bow
    k.podium = true;
  });
  // nobody else parked on the spot
  this.karts.forEach(function (o) {
    if (o.podium) { return; }
    var d = Math.hypot(o.x - sp[0], o.y - sp[1]);
    if (d < 40) { o.x = sp[0] + (o.x - sp[0]) / (d || 1) * 40; o.y = sp[1] + (o.y - sp[1]) / (d || 1) * 40; }
  });
};
Race.prototype.podiumHold = function () {
  (this.podium || []).forEach(function (p) {
    var k = p.k;
    k.x = p.x; k.y = p.y; k.heading = p.h; k.v = 0; k.vx = 0; k.vy = 0; k.knx = 0; k.kny = 0;
    k.fall = 0; k.z = 0; k.vz = 0; k.spin = 0; k.boost = 0; k.drift = 0; k.airT = 0;
  });
};
// ---- time trial ghost: record 20 times a second, play back the best run
Race.prototype.ttGhost = function () {
  var me = this.humans[0], t = this.time, i;
  if (!me.finished) {
    while (this.rec.length * 0.05 <= t) {
      // where, which way, plus what it's doing: drifting (and the spark charge), steering / leaning,
      // height (hops, jumps), boost (and what kind), spin-outs and tricks - so the ghost looks alive
      var r1 = function (v) { return Math.round((v || 0) * 10) / 10; };
      var smp = [Math.round(me.x * 4) / 4, Math.round(me.y * 4) / 4, Math.round(me.heading * 100) / 100,
                 r1(me.drift), r1(me.charge), r1(me.steerVis), r1(me.z),
                 me.boost > 0 ? GHOST_BK.indexOf(me.boostKind) + 1 : 0, r1(me.spin > 0 ? me.spin : 0),
                 me.trickT > 0 ? GHOST_TK.indexOf(me.trickKind) + 1 : 0, r1(me.trickT > 0 ? me.trickT : 0), r1(me.hop > 0 ? me.hop : 0)];
      while (smp.length > 3 && !smp[smp.length - 1]) { smp.pop(); }   // (nothing going on: just where it is - keeps the save small)
      this.rec.push(smp);
    }
  }
  ghostPlay(this.ghost, this.ghostKart, t);
  ghostPlay(this.rival, this.rivalKart, t);
};
var GHOST_BK = ["pad", "item", "blue", "orange", "purple", "start", "draft", "star", "trick", "ramp"];
var GHOST_TK = ["spin", "front", "back", "rollL", "rollR"];
function ghostPlay(g, gk, t) {
  if (!g || !gk) { return; }
  var f = t / 0.05, a = Math.floor(f);
  if (a + 1 >= g.path.length) { gk.on = false; return; }
  var p0 = g.path[a], p1 = g.path[a + 1], u = f - a;
  gk.on = true;
  gk.x = p0[0] + (p1[0] - p0[0]) * u; gk.y = p0[1] + (p1[1] - p0[1]) * u;
  gk.heading = p0[2] + wrap(p1[2] - p0[2]) * u;
  {                                             // what the kart was doing too (older ghosts: just driving)
    var L = function (i) { return (p0[i] || 0) + ((p1[i] || 0) - (p0[i] || 0)) * u; };
    gk.drift = p0[3] ? L(3) : 0; gk.charge = L(4); gk.steerVis = L(5); gk.z = Math.max(0, L(6));
    gk.boost = p0[7] ? 0.2 : 0; gk.boostKind = p0[7] ? GHOST_BK[p0[7] - 1] || "pad" : gk.boostKind;
    gk.spin = p0[8] || 0;
    gk.trickT = p0[9] ? L(10) : 0; gk.trickKind = p0[9] ? GHOST_TK[p0[9] - 1] : null; if (p0[9]) { gk.trickDur = gk.trickDur || TRICK_T; }
    gk.hop = p0[11] || 0;
  }
}
// ---- rocket start. Hold gas during the countdown to rev the engine: the
// revs climb while you hold and drop when you let go. Start holding around
// the middle of "2" so the revs are in the sweet spot at GO (blue puffs on
// the kart). Hold too long and it over-revs (red flames) and stalls.
// A small boost is easy (anywhere from about half revs, or a little past
// the sweet spot); the big one still needs the sweet spot.
var RPM_UP = 0.55, RPM_DOWN = 0.9, RPM_OK = 0.45, RPM_GOOD = 0.66, RPM_PERFECT = [0.8, 0.93], RPM_BLOW = 1.12;
Race.prototype.revEngines = function (dt, inputs) {
  for (var i = 0; i < this.karts.length; i++) {
    var k = this.karts[i], gas;
    if (k.ai) {                     // CPUs: some nail it, some don't
      if (k.aiRev === undefined) {
        k.aiRev = this.mode === "battle" ? -1 :          // battle CPUs: no rocket start (it fired them off the edge)
                  Math.random() < 0.45 * k.skill ? rand(1.35, 1.65) : rand(0.3, 1.2);
      }
      gas = this.count <= k.aiRev;
    } else {
      // the real gas button/key only - auto gas doesn't rev the engine
      gas = !!(inputs && inputs[k.player] && inputs[k.player].gasManual);
    }
    k.rpm = Math.max(0, Math.min(1.25, (k.rpm || 0) + (gas ? RPM_UP : -RPM_DOWN) * dt));
  }
};
Race.prototype.launch = function () {
  for (var i = 0; i < this.karts.length; i++) {
    var k = this.karts[i], r = k.rpm || 0;
    if (missionBack(this.mission)) { k.rpm = 0; continue; }   // (reverse gear: no start boost - it'd shoot you forwards)
    if (r >= RPM_BLOW) {                                       // over-revved: stalls
      k.spin = 0.9; k.stall = 0.9;
    } else if (r >= RPM_PERFECT[0] && r <= RPM_PERFECT[1]) {   // the sweet spot: big boost
      k.giveBoost(1.4, "start"); k.v = 60;
    } else if (r >= RPM_GOOD) {                                // close: a decent one
      k.giveBoost(0.8, "start"); k.v = 40;
    } else if (r >= RPM_OK) {                                  // early-ish or late-ish: a little one
      k.giveBoost(0.45, "start"); k.v = 25;
    }
    k.rpm = 0;
  }
};
// a picked-up coin pops up into the air and drops into the kart; it only
// counts (and chimes) once it lands
Race.prototype.flyCoin = function (k, x, y) {
  this.coinFly.push({ k: k, x0: x, y0: y, x: x, y: y, z: 2, t: 0, life: 10 });
};
Race.prototype.updateCoinFly = function (dt) {
  for (var i = this.coinFly.length - 1; i >= 0; i--) {
    var c = this.coinFly[i], k = c.k;
    c.t += dt;
    var u = Math.min(1, c.t / 0.5), m = Math.min(1, u * 1.8);
    c.x = c.x0 + (k.x - c.x0) * m; c.y = c.y0 + (k.y - c.y0) * m;
    c.z = 2 + k.z + 20 * Math.sin(Math.PI * u) * (1 - u * 0.35);   // up, then down into the seat
    if (c.land) {                                 // landed: a little sparkle in the seat, then gone
      c.st += dt; c.x = k.x; c.y = k.y; c.z = k.z + 3;
      if (c.st > 0.35) { this.coinFly.splice(i, 1); }
      continue;
    }
    if (u >= 1) {
      c.land = true; c.st = 0;
      if (k.coins < COIN_MAX) { k.coins++; }
      else if (k.z <= 0 && k.spin <= 0) { k.giveBoost(0.5, "draft"); }   // full up: a little push instead
      k.nCoins = (k.nCoins || 0) + 1;
      if ((k.player >= 0 && !k.remote && !this.demo) || (this.demo && k === this.listener)) { Sfx.coin(k.coins); }
    }
  }
};
// tar hit: black splatter flying off
Race.prototype.tarSplat = function (x, y) {
  var drops = [];
  for (var n = 0; n < 14; n++) {
    var a = Math.random() * TAU, s = rand(14, 40);
    drops.push([Math.cos(a) * s, Math.sin(a) * s, rand(30, 75)]);
  }
  this.splashes.push({ x: x, y: y, age: 0, style: "tar", drops: drops });
};
// a held item knocked off: it bounces up off whoever hit it, then pops
Race.prototype.knockItem = function (it, x, y, away) {
  var spr = it === "FAKE" ? FAKE_FRAMES[0] : DRAG_SPR[it];
  if (!spr) { return; }
  this.debris.push({ spr: spr, it: it, x: x, y: y, z: 3, vz: 85,
                     vx: Math.cos(away) * 45, vy: Math.sin(away) * 45, age: 0 });
};
Race.prototype.orbBounce = function (spr, x, y, away) {
  if (!spr) { return; }
  this.debris.push({ spr: spr, it: "ORB", x: x, y: y, z: 3, vz: 110,
                     vx: Math.cos(away) * 60, vy: Math.sin(away) * 60, age: 0 });
};
Race.prototype.updateDebris = function (dt) {
  for (var i = this.debris.length - 1; i >= 0; i--) {
    var d = this.debris[i];
    d.age += dt;
    d.vz -= 300 * dt; d.z += d.vz * dt;
    if (d.z < 0) { d.z = 0; d.vz = Math.abs(d.vz) > 30 ? -d.vz * 0.4 : 0; }   // one little bounce
    d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 1 - dt * 1.5; d.vy *= 1 - dt * 1.5;
    if (d.age > 0.75) {                       // ...and gone
      this.blasts.push({ x: d.x, y: d.y, age: 0.15, col: "pop" });
      this.sound(d.it === "FAKE" ? "glass" : d.it === "ORB" ? "hititem" : "splat", d.x, d.y, { rate: 1.3, vol: 0.6 });
      this.debris.splice(i, 1);
    }
  }
};
Race.prototype.puddleSplash = function (x, y) {
  var drops = [];
  for (var n = 0; n < 9; n++) {
    var a = Math.random() * TAU, s = rand(10, 30);
    drops.push([Math.cos(a) * s, Math.sin(a) * s, rand(40, 80)]);
  }
  this.splashes.push({ x: x, y: y, age: 0.2, style: "water", drops: drops });
  if (this.sound) { this.sound("splash", x, y, { vol: 0.45, rate: 1.5 }); }
};
Race.prototype.splash = function (x, y) {
  var st = this.track.theme.voidStyle;
  if (isLiquid(st)) {
    var drops = [];
    for (var n = 0; n < 14; n++) {
      var a = Math.random() * TAU, s = rand(15, 45);
      drops.push([Math.cos(a) * s, Math.sin(a) * s, rand(60, 120)]);
    }
    var CLs = CLIFF_LOOK[st];
    this.splashes.push({ x: x, y: y, age: 0, style: st, drops: drops, base: CLs ? -CLs.sink : 0 });
  }
};
// team mode: points per side (races: by finishing place; battle: balloons left)
var TEAM_NAMES = ["RED", "BLUE"], TEAM_COLS = [[255, 90, 90], [90, 160, 255]];
Race.prototype.teamScores = function () {
  var sc = [0, 0], self = this;
  if (this.mode === "battle") { this.allKarts.forEach(function (k) { if (!k.out) { sc[k.team] += Math.max(0, k.balloons); } }); }
  else { this.ranked.forEach(function (k, n) { sc[k.team] += CUP_POINTS[n] || 0; }); }
  var win = sc[0] === sc[1] ? (this.ranked[0] ? this.ranked[0].team : 0) : sc[0] > sc[1] ? 0 : 1;
  return { sc: sc, win: win };
};
Race.prototype.results = function () {
  var out = [], N = this.track.N, self = this;
  if (this.mode === "battle") {
    return this.ranked.map(function (k) { return [k, k.balloons]; });
  }
  this.ranked.forEach(function (k) {
    var t = k.finished ? k.finishTime :
      self.time + (LAPS * N - k.absIdx) * 4 / 125;
    out.push([k, t]);
  });
  return out;
};
function fmtTime(t) {
  var m = Math.floor(t / 60), s = t - m * 60;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(2);
}

// an orb hitting a kart: a quick, focused POW flash
Race.prototype.sparks = function (x, y, kind) {
  this.blasts.push({ x: x, y: y, age: 0, col: "spark", kind: kind, rot: Math.random() * TAU });
};
