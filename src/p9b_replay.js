// =============================================================== replays
// Every race is recorded as it's driven (30 times a second: what each kart is
// doing, plus the items flying about). From the results: WATCH REPLAY. Pick
// whose kart to follow, slow it down, speed it up, pause.
var REC_EVERY = 2, REC_KEY = 60, REC_MAX = 30 * 60 * 8;      // 30 fps; a full picture every 2 s; up to 8 minutes
var raceStepLive = Game.prototype.raceStep;
Game.prototype.raceStep = function (dt, inputs) {
  raceStepLive.call(this, dt, inputs);
  var rc = this.race;
  if (rc && !rc.demo && !rc.replay && this.state !== "replay") { recFrame(rc); }
};
// every sound the race makes (wherever it is) is noted with the race clock,
// so the replay can play them back as it passes each one
var raceSoundBase = Race.prototype.sound0;
Race.prototype.sound0 = function (name, x, y, o) {
  if (!this.demo && !this.replay && !this.quiet && this.state !== "intro") {
    var L = this.rpSnd || (this.rpSnd = []);
    if (L.length < 6000) { var oc = {}; for (var q in (o || {})) { if (typeof o[q] !== "object") { oc[q] = o[q]; } } L.push([this.t, name, x, y, oc]); }
  }
  return raceSoundBase.call(this, name, x, y, o);
};
// each kart's own sounds (the ones only its driver hears): boosts, hops, bumps,
// landings, trick chimes, coins, laps. Noted per kart, so a replay plays the
// ones of whoever you're watching. (CPUs' flags are cleared here; a player's
// are used and cleared by the live sound code next frame.)
function recKartSounds(rc) {
  if (rc.paused) { return; }
  var E = rc.rpKev || (rc.rpKev = []), M = rc.rpKmem || (rc.rpKmem = []);
  rc.kAll().forEach(function (k, i) {
    var m = M[i] || (M[i] = { c: k.nCoins || 0, l: rc.lapOf(k), n: 0 }), t = rc.t;
    if (E.length < 20000) {
      if (k.sndBoost) { E.push([t, i, "b", k.sndBoost]); }
      if (k.sndHop) { E.push([t, i, "h"]); }
      if (k.sndHit) { E.push([t, i, "x", k.sndHit, k.sndHitV || 1]); }
      else if (k.sndLand) { E.push([t, i, "d", k.sndLand]); }
      if (k.trickShine > 0.5 && (k.trickN || 1) !== m.n) { m.n = k.trickN || 1; E.push([t, i, "t", m.n]); }
      if (!(k.trickShine > 0) && !k.tricked) { m.n = 0; }
      if ((k.nCoins || 0) > m.c) { E.push([t, i, "c", k.coins]); }   // every pick-up (even at the 10-coin cap)
      var lp = rc.lapOf(k);
      if (lp > m.l && lp > 1) { E.push([t, i, "l", lp]); }
      m.l = lp;
    }
    m.c = k.nCoins || 0;
    if (k.player < 0 || k.remote) { k.sndBoost = null; k.sndHop = false; k.sndHit = null; k.sndLand = false; }
  });
}
function recFrame(rc) {
  var R = rc.rpRec || (rc.rpRec = { frames: [], last: [], n: 0 });
  if (rc.state === "race" || rc.state === "finish") { recKartSounds(rc); }
  if (R.frames.length >= REC_MAX || rc.paused) { return; }
  if ((R.n++) % REC_EVERY) { return; }
  var full = R.frames.length % REC_KEY === 0, fr = { t: rc.t, K: {} };
  NET_RACE.forEach(function (f) { fr[f] = rc[f]; });
  rc.kAll().forEach(function (k, i) {
    var prev = full ? {} : (R.last[i] || {}), d = null;
    for (var f in k) {
      if (NET_SKIP[f]) { continue; }
      var v = k[f], ty = typeof v;
      if (ty === "number") { v = isFinite(v) ? Math.round(v * 100) / 100 : 0; }
      else if (v === null || v === undefined) { v = null; }
      else if (ty !== "string" && ty !== "boolean") { continue; }
      if (prev[f] !== v) { (d || (d = {}))[f] = v; prev[f] = v; }
    }
    R.last[i] = prev;
    if (d) { fr.K[i] = d; }
  });
  NET_LISTS.forEach(function (n) { if (rc[n] && rc[n].length) { fr[n] = rc.netEnc(rc[n], 0); } });
  var bx = rc.boxes.map(function (b) { return b[2] > 0 ? 1 : 0; }).join("");
  if (bx !== R.lastB) { fr.B = bx; R.lastB = bx; }
  var cn = rc.coinList.map(function (c) { return c[2] > 0 ? 1 : 0; }).join("");
  if (cn !== R.lastC) { fr.C = cn; R.lastC = cn; }
  fr.R = rc.ranked.map(function (k) { return rc.kAll().indexOf(k); });
  if (full) { fr.full = true; fr.B = bx; fr.C = cn; }
  R.frames.push(fr);
}

// ---- watching it back
Game.prototype.replayOpen = function () {
  var rc = this.race;
  if (!rc || !rc.rpRec || rc.rpRec.frames.length < 10 || !rc.args) { return; }
  netSprites();
  var a = rc.args, pr = new Race(rc.track, a.humans, a.opts);
  pr.replay = true; pr.demo = false; pr.ghostKart = null; pr.rivalKart = null;
  pr.kAll().forEach(function (k, i) { var o = rc.kAll()[i]; if (o) { k.tag = o.tag; k.banner = o.banner; k.team = o.team; } });
  var me = rc.humans[0] ? rc.kAll().indexOf(rc.humans[0]) : 0;
  this.rp = { live: rc, rc: pr, fr: rc.rpRec.frames, i: -1, t: rc.rpRec.frames[0].t, cam: Math.max(0, me), speed: 1, paused: false, hud: 3 };
  pr.views = [{ camAng: 0, camX: 0, camY: 0, shownLap: 1, banner: null, bannerT: 0, fov: 1 }];
  // how every kart (and the race) started: seeking back resets to this first, so
  // nothing from later on (a spin, a flip, a squash...) is left hanging about
  var prim = function (o) { var c = {}; for (var f in o) { var v = o[f], ty = typeof v; if (v === null || ty === "number" || ty === "string" || ty === "boolean") { c[f] = v; } } return c; };
  this.rp.base = pr.kAll().map(prim);
  this.rp.baseR = {}; var self0 = this; NET_RACE.forEach(function (f) { self0.rp.baseR[f] = pr[f]; });
  // start just before the action: skip the fly-round (a race keeps its countdown and
  // rocket starts, a battle starts as the fight begins)
  var F0 = this.rp.fr, go = -1;
  for (var gi = 0; gi < F0.length; gi++) { if (F0[gi].state === "race") { go = F0[gi].t; break; } }
  this.rp.t0 = go < 0 ? F0[0].t : Math.max(F0[0].t, go - (rc.mode === "battle" ? 0.4 : 3.2));
  this.replaySeek(this.rp.t0);
  this.rp.back = this.state;
  if (typeof hazReady === "function") { hazReady(pr); }        // the track's hazards (they move by the race clock, so they replay too)
  this.rp.snd = rc.rpSnd || []; this.rp.si = 0; this.rp.kev = rc.rpKev || []; this.rp.ki = 0;                           // where DONE goes back to (results, what next, the cup's end)
  this.race = pr; this.state = "replay";
};
function replayKartSound(e) {
  var a = e[3];
  if (e[2] === "b") {
    var bw = { item: [1, 1], orange: [0.8, 1.05], start: [0.9, 1], pad: [0.7, 1.05], blue: [0.55, 1.15] }[a] || [0.8, 1];
    Sfx.play("whoosh", { vol: bw[0], rate: bw[1] });
  } else if (e[2] === "h") { Sfx.play("hop"); }
  else if (e[2] === "x") {
    if (a === "metal") { Sfx.play("metal", { vol: e[4] }); }
    else { Sfx.play("impact", { vol: e[4] }); if (a === "tree") { Sfx.play("leaves", { vol: 0.6 + 0.4 * e[4], delay: 0.03 }); } }
  } else if (e[2] === "d") { Sfx.play("thud", a === "hop" ? { vol: 0.6, rate: 1.1 } : {}); }
  else if (e[2] === "t") { Sfx.chime(a); }
  else if (e[2] === "c") { Sfx.coin(a); }
  else if (e[2] === "l") { Sfx.lapSound(a === LAPS); }
}
Game.prototype.replayApply = function (fr) {          // one recorded moment onto the replay's karts
  var P = this.rp, pr = P.rc;
  NET_RACE.forEach(function (f) { if (fr[f] !== undefined) { pr[f] = fr[f]; } });
  for (var i in fr.K) {
    var k = pr.kAll()[i], d = fr.K[i]; if (!k) { continue; }
    for (var f in d) { k[f] = d[f]; }
  }
  NET_LISTS.forEach(function (n) { pr[n] = fr[n] ? pr.netDec(fr[n]) : []; });
  if (fr.B) {                                        // boxes: smashed just now = the full shatter (then it counts down)
    for (var b = 0; b < pr.boxes.length; b++) {
      var tk0 = fr.B.charAt(b) === "1", bb = pr.boxes[b];
      if (!tk0) { bb[2] = 0; } else if (!(bb[2] > 0)) { bb[2] = P.seeking ? 0.01 : BOX_T; }
    }
  }
  if (fr.C) { for (var c = 0; c < pr.coinList.length; c++) { pr.coinList[c][2] = fr.C.charAt(c) === "1" ? 1 : 0; } }
  if (fr.R) { pr.ranked = fr.R.map(function (j) { return pr.kAll()[j]; }).filter(Boolean); }
  if (pr.mode === "battle") { pr.karts = pr.allKarts.filter(function (k) { return !k.out || k.podium; }); }   // knocked out: gone
};
Game.prototype.replaySeek = function (t) {            // jump: back to the full picture before t, then forward
  var P = this.rp, F = P.fr, i = 0;
  for (var j = 0; j < F.length && F[j].t <= t; j++) { if (F[j].full) { i = j; } }
  var pr = P.rc;
  pr.kAll().forEach(function (k, n) {                  // back to the start state, then the keyframe on top
    var b = P.base[n] || {};
    for (var f in k) { var ty = typeof k[f]; if (!(f in b) && (ty === "number" || ty === "boolean" || ty === "string")) { delete k[f]; } }
    for (var f2 in b) { k[f2] = b[f2]; }
    k.rFrame = -1;
  });
  for (var rf in P.baseR) { pr[rf] = P.baseR[rf]; }
  P.i = i - 1;
  pr.boxes.forEach(function (bb) { bb[2] = 0; });
  P.seeking = true;
  while (P.i + 1 < F.length && F[P.i + 1].t <= t) { P.i++; this.replayApply(F[P.i]); }
  P.seeking = false;
  P.t = t;
  P.sJump = true;
  P.si = 0; while (P.snd && P.si < P.snd.length && P.snd[P.si][0] <= t) { P.si++; }
  P.ki = 0; while (P.kev && P.ki < P.kev.length && P.kev[P.ki][0] <= t) { P.ki++; }
};
Game.prototype.replayStep = function (dt, m) {
  var P = this.rp, F = P.fr, pr = P.rc;
  if (!P) { return; }
  if (m.back) { this.replayClose(); return; }
  if (m.left || m.right) { this.replayCam(m.right ? 1 : -1); }
  if (m.up) { this.replaySpeed(1); } if (m.down) { this.replaySpeed(-1); }
  if (m.confirm || m.pause) { P.paused = !P.paused; }
  if (!P.paused) {
    pr.boxes.forEach(function (bb) { if (bb[2] > 0.01) { bb[2] = Math.max(0.01, bb[2] - dt * P.speed); } });
    P.t += dt * P.speed;
    if (P.t > F[F.length - 1].t) { P.t = F[F.length - 1].t; P.paused = true; P.ended = true; }
    while (P.i + 1 < F.length && F[P.i + 1].t <= P.t) { P.i++; this.replayApply(F[P.i]); }
  }
  // smooth: slide the karts between this moment and the next
  var nx = F[P.i + 1], cur = F[P.i];
  if (nx && cur) {
    var u = Math.max(0, Math.min(1, (P.t - cur.t) / Math.max(1e-3, nx.t - cur.t)));
    if (cur.time !== undefined && nx.time !== undefined && nx.time >= cur.time) { pr.time = cur.time + (nx.time - cur.time) * u; }   // hazards glide too
    pr.kAll().forEach(function (k, i) {
      var d = nx.K[i];
      if (k.rx0 === undefined || k.rFrame !== P.i) { k.rx0 = k.x; k.ry0 = k.y; k.rh0 = k.heading; k.rz0 = k.z; k.rFrame = P.i; }
      if (d && d.x !== undefined && Math.abs(d.x - k.rx0) < 60 && Math.abs(d.y - k.ry0) < 60) {
        k.x = k.rx0 + (d.x - k.rx0) * u; k.y = k.ry0 + ((d.y === undefined ? k.ry0 : d.y) - k.ry0) * u;
        if (d.heading !== undefined) { k.heading = k.rh0 + wrap(d.heading - k.rh0) * u; }
        if (d.z !== undefined) { k.z = k.rz0 + (d.z - k.rz0) * u; }
      }
    });
  }
  // the camera: follows whoever you've picked
  var tk = pr.kAll()[P.cam] || pr.kAll()[0];
  pr.all = [tk]; pr.humans = [tk]; pr.listener = tk;
  // the watched kart's own sounds (boosts, hops, bumps, tricks, coins, laps), from the recording
  if (!P.paused && P.kev) {
    while (P.ki < P.kev.length && P.kev[P.ki][0] <= P.t) {
      var ke = P.kev[P.ki++];
      if (ke[1] === P.cam && P.t - ke[0] < 0.5) { replayKartSound(ke); }
    }
  }
  if (!P.paused && P.snd) {                             // the race's sounds, as the replay reaches them
    var played = 0;
    while (P.si < P.snd.length && P.snd[P.si][0] <= P.t) {
      var e = P.snd[P.si++];
      if (played++ < 6) { var oe = {}; for (var q in e[4]) { oe[q] = e[4][q]; } if (P.speed !== 1) { oe.rate = (oe.rate || 1) * Math.min(1.5, Math.max(0.7, P.speed)); } raceSoundBase.call(pr, e[1], e[2] === null ? undefined : e[2], e[3], oe); }
    }
  }
  pr.updateCameras(P.paused ? 0 : dt * P.speed);
  if (!P.paused) { pr.t += dt * P.speed; }
};
Game.prototype.replayCam = function (d) {
  var P = this.rp, n = P.rc.kAll().length;
  P.cam = (P.cam + d + n) % n;
  var v = P.rc.views[0], k = P.rc.kAll()[P.cam]; if (v && k) { v.camAng = k.heading; }
};
Game.prototype.replaySpeed = function (d) {
  var S = [0.25, 0.5, 1, 2, 4], P = this.rp, i = S.indexOf(P.speed); if (i < 0) { i = 2; }
  P.speed = S[Math.max(0, Math.min(S.length - 1, i + d))];
};
Game.prototype.replayClose = function () {
  var P = this.rp; if (!P) { return; }
  this.race = P.live; this.rp = null; this.state = P.back || "results"; this.stT = 3;
  if (this.state === "trophy") { this.trophyMenu = true; this.stSeen = "trophy"; }
};
Game.prototype.drawReplayHud = function () {
  var self = this, P = this.rp, pr = P.rc, k = pr.kAll()[P.cam];
  // the controls along the top (the kart you're watching is low on the screen)
  var by = 4;
  darkenRect(0, 0, W, 34, 0.5);
  this.button(4, by, 24, "<", [140, 220, 255], function () { self.replayCam(-1); });
  this.button(32, by, 24, ">", [140, 220, 255], function () { self.replayCam(1); });
  this.button(62, by, 44, P.paused ? (P.ended ? "AGAIN" : "PLAY") : "PAUSE", [90, 240, 110], function () {
    if (P.ended) { P.ended = false; self.replaySeek(P.t0); }
    P.paused = !P.paused;
  });
  this.button(110, by, 22, "-", [255, 200, 120], function () { self.replaySpeed(-1); });
  drawText(P.speed + "X", 145, by + 3, [255, 255, 255], 1, "c");
  this.button(158, by, 22, "+", [255, 200, 120], function () { self.replaySpeed(1); });
  this.button(186, by, 50, "DONE", [255, 140, 140], function () { self.replayClose(); });
  // the timeline: tap or drag to jump
  var F = P.fr, t0 = P.t0, t1 = F[F.length - 1].t, u = (P.t - t0) / Math.max(1e-3, t1 - t0), ty = 24;
  fillRect(4, ty, W - 8, 3, pk([70, 70, 110]));
  fillRect(4, ty, Math.round((W - 8) * u), 3, pk([255, 90, 90]));
  fillRect(4 + Math.round((W - 8) * u) - 1, ty - 2, 3, 7, pk([255, 255, 255]));
  this.addDrag(4, ty - 5, W - 8, 12, function (f) { self.replaySeek(t0 + f * (t1 - t0)); });
  if (Math.floor(this.t * 1.5) % 2 === 0) { drawText("REPLAY", 6, 38, [255, 90, 90], 2); }
  drawText(fmtTime(Math.max(0, pr.time || 0)), 6, 52, [255, 240, 160], 1);
  var place = pr.ranked.indexOf(k);
  if (k) {
    var who = (k.tag || k.nameTxt) ? (k.tag || k.nameTxt) + " (" + k.name + ")" : k.name;
    drawText(who, W - 6, 38, [255, 255, 255], 1, "r");
    if (place >= 0) { drawText(PLACE[place], W - 6, 48, PLACE_COL[place], 2, "r"); }
  }
  if (!IS_TOUCH) { drawText("ARROWS: WHO / SPEED - " + K_OK + ": PAUSE - BACK: DONE", W / 2, H - 9, [200, 200, 235], 1, "c"); }
};
