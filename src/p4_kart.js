// -------------------------------------------------------------- input
function Controls() {
  this.steer = 0; this.gas = false; this.brake = false; this.drift = false; this.air = false;
  this.itemDown = false; this.confirm = false; this.back = false;
  this.left = false; this.right = false; this.up = false; this.down = false;
  this.pause = false; this.aimBack = false;   // aimBack: throw items behind
  this.aimFwd = false;                        // aimFwd: throw tar / bombs ahead
}

// -------------------------------------------------------------- karts
function Kart(racer, x, y, heading, absIdx, ai, skill) {
  this.name = racer[0]; this.color = racer[1];
  this.cls = CLASSES[racer[2] || "medium"];
  this.weight = this.cls.weight;
  this.frames = kartFrames(this.color, this.cls.model);
  this.framesUp = this.cls.lightsModel ? kartFrames(this.color, this.cls.lightsModel) : null;
  this.framesAlt = this.cls.gallop ? kartFrames(this.color, this.cls.gallop) : null;
  this.x = x; this.y = y; this.heading = heading; this.v = 0;
  this.z = 0; this.vz = 0;                     // height (ramp jumps)
  this.knx = 0; this.kny = 0;                  // bump / bounce push
  this.absIdx = absIdx; this.ai = ai; this.skill = skill; this.rubber = 1;
  this.drift = 0; this.charge = 0; this.driftReady = true; this.airDir = null;
  this.boost = 0; this.spin = 0; this.hop = 0; this.land = 0;
  this.bonk = 0; this.fall = 0; this.surge = 0; this.safeT = 0; this.shake = 0;
  this.justFell = false; this.aimBack = 0;
  this.tilt = 0; this.edgeN = 0; this.fallTilt = 0;      // edge tipping
  this.coins = 0; this.draftT = 0; this.draftCool = 0;  // coins, slipstream
  this.balloons = null; this.pops = 0; this.out = false;   // battle mode
  this.spares = 0; this.airT = 0; this.airHeld = false; this.gain = 0;   // battle: spare balloons, blowing one up, steals
  // item slots: "item" = the main slot; "held" = one item dragged behind
  // the kart while the button is held (frees the main slot for another)
  this.item = null; this.charges = 0; this.pending = null; this.roll = 0;
  this.tri = null; this.triN = 0;     // a deployed triple (orbs / seekers / tar / turbos)
  this.held = null; this.prevItemDown = false; this.orbitA = 0;
  this.itemTimer = rand(1, 3); this.aiHold = 0;
  this.finished = false; this.finishTime = null;
  this.lost = 0; this.wrong = 0;
  this.lane = rand(-12, 12); this.phase = rand(0, TAU);
  this.surf = 1; this.lapStart = 0; this.bestLap = null;
  this.steerVis = 0; this.ri = 0; this.player = -1;
}
Kart.prototype.update = function (dt, c, race) {
  this.lastC = c;                                   // (the HUD shows which way your item would go)
  this.lookBack = !!(c && c.lookBack);
  this.airHeld = !!(c && c.air);
  // tyre tread turning: in step with speed, but never faster than reads on screen
  this.treadT = ((this.treadT || 0) + Math.min(Math.abs(this.v) * dt * 0.14, 0.3) * (this.v < 0 ? -1 : 1) + 3) % 3;
  this.hopAge = (this.hopAge === undefined ? 9 : this.hopAge) + dt;   // (the item held behind follows the hop a beat late)
  var tr = race.track, grounded = this.z <= 0 || this.rampOn, cls = this.cls;
  this.surf = grounded ? tr.surface(this.x, this.y) : -1;
  // a flat jump pad still throws you if you're only just off the boards (a hop, a bump) as you cross it -
  // otherwise a hop at the wrong moment dropped you straight into the gap it's there to clear
  if (!grounded && this.z < 6 && !this.airV && this.fall <= 0 && tr.flatPadGeo && tr.flatPadGeo.length && tr.surface(this.x, this.y) === K_RAMP) { this.surf = K_RAMP; this.z = 0; this.vz = 0; grounded = true; }
  this.terr = (this.surf === K_GROUND || this.surf === K_ROAD) && tr.terr ? tr.terrAt(this.x, this.y) : 0;   // sand / sea / snow / ice / shallows
  this.rampLift = grounded && this.fall <= 0 ? tr.rampHeight(this.x, this.y) : 0;   // riding up a ramp wedge
  var steer = c.steer, gas = c.gas || (this.surge > 0 && this.ai), brake = c.brake;   // (star: brake/reverse still work)
  if (this.ai && c.air && this.balloons !== null) { gas = false; brake = this.v > 12; }   // CPUs pull up to blow up a balloon   // (star: you still press gas - auto gas does it on touch)
  if (this.jet > 0) { steer = 0; gas = false; brake = false; }   // the A-10 flies itself
  if (this.trickGround && !(this.trickT > 0)) { this.trickGround = false; }   // never leave steering locked
  if (this.hitFlipT > 0) {                          // flipping over from a hit
    this.hitFlipT = Math.max(0, this.hitFlipT - dt);
    if (this.hitStop) { this.v = 0; this.knx *= 0.5; this.kny *= 0.5; }
  }
  if (this.trickGround && this.z <= 0) { steer = 0; }       // finishing a trick spin on the ground
  if (this.hop > 0) {
    this.hop = Math.max(0, this.hop - dt);
    if (this.hop === 0) {                            // touchdown squash
      this.land = LAND_T;
      this.sndLand = "hop";                            // thud as any hop lands
    }
  }
  this.land = Math.max(0, this.land - dt);
  this.surge = Math.max(0, this.surge - dt);
  if (this.goldT > 0) {                                            // super turbo: spam it till the time runs out
    this.goldT -= dt;
    if (this.goldT <= 0 && this.tri === "GOLD") { this.tri = null; this.triN = 0; }
  }
  this.phantom = Math.max(0, (this.phantom || 0) - dt);            // ghost item: see-through, untouchable
  this.mini = Math.max(0, (this.mini || 0) - dt);                  // zapped: shrunk
  if (this.ink > INK_SLIDE && (this.surge > 0 || (this.boost > 0 && this.boostKind !== "blue" &&
      this.boostKind !== "orange" && this.boostKind !== "purple"))) { this.ink = INK_SLIDE; }   // any boost but a drift one: the ink's blown off
  this.ink = Math.max(0, (this.ink || 0) - dt);
  this.bonk = Math.max(0, this.bonk - dt);
  this.safeT = Math.max(0, this.safeT - dt);
  this.graceT = Math.max(0, (this.graceT || 0) - dt);
  this.shake = Math.max(0, this.shake - dt);
  this.orbCool = Math.max(0, (this.orbCool || 0) - dt);
  this.honkCool = Math.max(0, (this.honkCool || 0) - dt);
  this.trickPop = Math.max(0, (this.trickPop || 0) - dt);
  this.trickShine = Math.max(0, (this.trickShine || 0) - dt);
  // remember where we've been, so trailing tar can follow the path (snakes round bends)
  // (always kept: tyre smoke follows it too)
  var tp = this.trail || (this.trail = []);
  if (!tp.length || Math.hypot(tp[0][0] - this.x, tp[0][1] - this.y) > 1.5) {
    if (tp.length && Math.hypot(tp[0][0] - this.x, tp[0][1] - this.y) > 30) { tp.length = 0; }   // jumped (respawn)
    tp.unshift([this.x, this.y]);
    if (tp.length > 40) { tp.pop(); }
  }
  this.orbitA += dt * 6;
  this.steerVis += ((Math.abs(this.v) > 5 ? steer : 0) - this.steerVis) *   // (reversing too: wheels and head turn)
                   Math.min(1, dt * 10);
  this.gotAge = (this.gotAge === undefined ? 9 : this.gotAge) + dt;   // since the item landed
  if (this.roll > 0 && this.player >= 0 && c && c.itemDown && !this.prevItemDown && (this.rollAge || 0) > 0.2) {
    // tap ITEM while it spins: stop it now (that tap doesn't also use the item)
    if (!this.remote) { Sfx.rollStop(Math.max(0, this.local0 || 0)); }
    this.roll = 1e-4; this.prevItemDown = true; this.skipHeld = true;
  }
  if (this.skipHeld) { if (c && c.itemDown) { this.prevItemDown = true; } else { this.skipHeld = false; } }   // (until you let go)
  if (this.roll > 0) {
    this.roll -= dt;
    this.rollAge = (this.rollAge || 0) + dt;
    if (this.roll <= 0) {
      this.gotAge = 0;
      this.item = this.pending; this.pending = null;
      itemLog(this, this.item, 0);
      if (this.player >= 0 && !this.remote && !this.demo) { Sfx.rollGot(Math.max(0, this.local0 || 0)); }
      this.charges = 1;                      // a triple sits in the box until you deploy it
    }
  }
  if (this.fall > 0) {                       // dropping off the track
    this.fall -= dt;
    var fp = 1 - this.fall / FALL_T;
    if (fp < FALL_DROP) {                    // still dropping: carries on over the edge
      this.x += Math.cos(this.fallDir) * this.fallV * dt; this.y += Math.sin(this.fallDir) * this.fallV * dt;
      this.fallV *= Math.max(0, 1 - 1.5 * dt);
    } else if (!this.splashed) { this.splashed = true; this.justFell = true; }   // hits the water: splash now
    this.v *= Math.max(0, 1 - 3 * dt);
    if (this.fall <= 0) { this.respawn(tr); }
    return;
  }
  // aiming: Down / brake held now, or a moment ago, sends items backwards
  // (a tap of Down any time while you're holding an item behind you also
  // counts, so it still works if the keyboard drops a key or you let go early)
  if ((c.brake && this.ai) || c.aimBack) { this.aimBack = 0.6; this.aimFwd = 0; }   // (players aim on purpose: braking / reversing doesn't aim back)   // (aim = what you're doing as you let go, not a brake tap from ages ago)
  else { this.aimBack = Math.max(0, this.aimBack - dt); }
  if (c.aimFwd && !c.aimBack) { this.aimFwd = 0.6; this.aimBack = 0; }
  else { this.aimFwd = Math.max(0, (this.aimFwd || 0) - dt); }
  if (!this.predict) { this.handleItem(c, race); }   // online friend: items are the host's job
  if (this.spin > 0) {
    this.spin -= dt; steer = 0; gas = false; brake = false;
    this.drift = 0; this.charge = 0;
    this.v *= Math.max(0, 1 - 3 * dt);
  }
  if (this.bonk > 0) {                       // bounced off something
    gas = false; brake = false; this.drift = 0; this.charge = 0;
  }
  if (this.boost > 0) { this.boost -= dt; }
  this.sparkPop = Math.max(0, (this.sparkPop || 0) - dt);
  this.mtBoost = Math.max(0, (this.mtBoost || 0) - dt);
  var cc = race.ccMul || 1;                       // 50 / 100 / 150cc
  var top = BASE_SPEED * cls.top * this.skill * this.rubber * cc;
  // coins: 0 = 95% speed, 5 = 100%, 10 = 105%
  top *= COIN_BASE + COIN_STEP * this.coins;
  this.baseTop = top;
  var bk = BOOSTS[this.boostKind] || BOOSTS.pad;
  if (this.mini > 0) { top *= 0.7; }                             // shrunk: slower
  if (this.surge > 0) { top *= BOOSTS.star.spd; }
  else if (this.boost > 0) {
    top *= bk.spd * (this.boostKind === "blue" || this.boostKind === "orange" || this.boostKind === "purple" ? cls.mtSpeed || 1 : 1);
  }
  else if (this.surf === K_GROUND && this.terr === T_ICE) { top *= 0.85; }   // ice: quick, but you slide
  else if (this.surf === K_GROUND) {
    top *= Math.max(cls.offroad || 0.45, tr.theme.grassTop || 0);          // short grass: a real shortcut
    if (this.terr === T_WATER) {                                           // the deeper the sea, the slower
      var dpk = tr.depth ? tr.depth[((this.y | 0) * MAP + (this.x | 0))] || 20 : 20;
      top *= Math.max(0.35, 1 - dpk / 70);
    }
    if (this.terr === T_COLD) { top *= 0.45; }                             // freezing water: slow going
  }
  // in the sea: spray as you plough through (and a big splash going in)
  if (this.surf === K_ROAD && this.terr === T_SHALLOW && this.surge <= 0 && this.boost <= 0) { top *= tr.theme.shallowTop || 0.94; }
  this.wetT = Math.max(0, (this.wetT || 0) - dt);
  var wet = this.terr === T_WATER || this.terr === T_COLD || this.terr === T_SHALLOW;
  if (wet && race.wake && this.fall <= 0) {
    if (!this.inSea) { race.wake(this.x, this.y, true); this.wetT = 0.12; }
    else if (this.wetT <= 0 && Math.abs(this.v) > 15) { race.wake(this.x, this.y, false); this.wetT = 0.12; }
  }
  this.inSea = wet;
  if (this.aqua > 0 && this.surge <= 0) { top *= 0.72; }   // aquaplaning through a puddle
  if (this.edgeN > 0 && this.surge <= 0) { top *= 0.85; }   // wheels hanging off an edge
  // how wide the view should be: each boost type has its own width, and
  // after a boost it eases back in step with the speed running off
  if (this.surge > 0) { this.fovWant = BOOSTS.star.fov; this.lastFov = BOOSTS.star.fov; }
  else if (this.boost > 0) { this.fovWant = bk.fov; this.lastFov = bk.fov; }
  else {
    var over = Math.max(0, Math.min(1, (this.v - this.baseTop) / (this.baseTop * 0.3)));
    this.fovWant = 1 - (1 - (this.lastFov || 1)) * over;
  }

  // burnout: gas and brake together on the ground - wheels spin, the kart stays put and can
  // be turned on the spot. Hold it a second and letting go of the brake gives a little launch.
  var burn = (this.ai ? !!c.burn : c.gas && c.brake) && grounded && this.z <= 0 && !(this.hop > 0) && !this.drift &&
             this.surge <= 0 && !(this.jet > 0) && this.spin <= 0 && this.fall <= 0 && !(this.hitFlipT > 0);
  if (burn) { this.burnT = (this.burnT || 0) + dt; }
  else if (this.burnT > 0) {
    if (this.burnT > 1 && c.gas && grounded && this.spin <= 0) { this.giveBoost(0.35, "pad"); this.sndBoost = "pad"; }
    this.burnT = 0;
  }
  this.burnout = burn;
  if (grounded) {
    if (burn) {
      var bd = Math.min(Math.abs(this.v), 260 * dt); this.v -= this.v >= 0 ? bd : -bd;   // stays (or comes to a stop) here
    } else if (this.boost > 0 || (this.surge > 0 && gas)) {   // (star: only with gas held)
      this.v = Math.min(top, this.v + 400 * dt);
    } else if (gas) {
      if (this.v < top) {
        this.v = Math.min(top, this.v + (this.v >= 0 ? cls.accel * cc : 200) * dt);
      }
    } else if (brake) {
      if (this.v > 0 || this.ai) { this.v = Math.max(this.ai ? -45 : -top, this.v - 170 * dt); }   // braking (CPUs only creep back)
      else { this.v = Math.max(-top, this.v - cls.accel * cc * dt); }    // players reverse as hard and as fast as forwards
    }
    else {
      var dec = Math.min(Math.abs(this.v), 60 * dt);
      this.v -= this.v >= 0 ? dec : -dec;
    }
    if (this.v < -top) { this.v = Math.min(0, this.v + Math.min(-top - this.v, 140 * dt)); }   // (reversing onto grass)
    if (this.v > top) {                          // run off extra speed smoothly
      var excess = this.v - top;
      var rate = this.surf === K_GROUND ? 140 + excess * 3 :
                 (25 + excess * 1.6) / Math.min(1, this.weight);   // light karts shed it faster
      this.v -= Math.min(excess, rate * dt);
    }
    // surfaces: boost pads and ramps (a drift carries on through the jump)
    if (this.spin <= 0) {
      if (this.surf === K_PAD) { this.giveBoost(0.8, "pad"); }
      else if (this.surf === K_PUDDLE && this.surge <= 0 && !(this.aqua > 0.3)) {
        if (!(this.aqua > 0)) {                // just splashed in: lose grip for a moment
          this.v *= 0.85; this.aquaDir = Math.random() < 0.5 ? -1 : 1;
          if (race.puddleSplash) { race.puddleSplash(this.x, this.y); }
        }
        this.aqua = 0.75; this.drift = 0; this.charge = 0; this.hop = 0;
      }
      else if (this.surf === K_BUMP && this.v > 40) {   // dirt mound: a little hop, trickable
        var DJ = tr.dirtGeo && tr.dirtGeo.length ? tr.dirtJumpAt(this.x, this.y) : null;
        this.airV = this.v; this.vz = DJ ? (DJ[0].big ? 0.5 * this.v + 34 : 0.32 * this.v + 26) : 0.28 * this.v + 26;
        this.z = DJ ? Math.max(0.01, DJ[2]) : 0.01; grounded = false;
        this.trickCredit(); this.tricked = false; this.trickT = 0; this.trickGround = false; this.hop = 0; this.bumpAir = true;
        this.airDir = this.heading - this.drift * 0.35;
      }
      else if (this.surf === K_RAMP && this.v > 40 && !(tr.theme.arena && this.padAcross(tr))) {
        this.airV = RAMP_V;                   // same jump for every kart, boosted or not
        var RGk = tr.rampAt ? tr.rampAt(this.x, this.y) : null;     // (a hay ramp throws you less high)
        this.v = RAMP_V; this.vz = (0.6 * RAMP_V + 30) * (tr.theme.bigRamps || 1) * (RGk && RGk.lift || 1);
        this.z = Math.max(0.01, this.rampLift || 0); this.rampLift = 0; grounded = false;
        this.trickCredit(); this.tricked = false; this.trickT = 0; this.trickGround = false; this.bumpAir = false;
        this.hop = 0;
        // launch along the track (ramps guide you), unless badly off-line
        var ta = tr.ang[((this.absIdx % tr.N) + tr.N) % tr.N];
        var apad = tr.theme.arena ? tr.arenaPadAt(this.x, this.y) : null;   // (arenas: along the pad)
        if (apad) { ta = apad[0].a * Math.PI / 180; }
        // you fly the way you're pointing as you leave the lip - steer on the ramp to pick your line
        // (kept within about 25 degrees of the track, so a ramp still carries you over its gap)
        var cur = this.heading - this.drift * 0.35, off = wrap(cur - ta);
        this.airDir = Math.abs(off) < 0.9 ? wrap(ta + Math.max(-0.42, Math.min(0.42, off))) : cur;
        this.heading = wrap(this.heading + wrap(this.airDir - cur));
      }
    }
  }

  // Shift / HOP: a hop on every press; hold + steer to drift.
  // In the air off a ramp, a tap of HOP does a trick (a full spin).
  // Still in the air after one? Another tap chains another (each one worth more).
  if (c.drift && this.driftReady && !grounded && this.airV && this.spin <= 0 && !(this.hitFlipT > 0) &&
      (!this.tricked || (this.trickT <= 0 && this.trickN > 0))) {
    // a trick soon after landing the last one keeps the combo going (so little hops in a row build it up)
    this.trickN = this.tricked ? (this.trickN || 1) + 1 : this.comboT > 0 ? (this.comboN || 1) + 1 : 1;
    this.driftReady = false; this.tricked = true; this.trickT = this.trickDur = TRICK_T * (this.bumpAir ? 0.62 : 1); this.sndHop = true;
    this.trickShine = 0.6;                          // sparkle + chime right as you press for the trick
    // which trick: steer = barrel roll that way, ahead = front flip, back / brake = back flip, nothing = spin
    this.trickKind = c.steer > 0.5 ? "rollR" : c.steer < -0.5 ? "rollL" : c.aimFwd ? "front" :
                     (c.aimBack || c.brake) ? "back" : "spin";
  }
  // (the combo clock only runs on the ground - time in the air doesn't count against it; a hit or a fall ends it)
  if (this.comboT > 0) { this.comboT = this.spin > 0 || this.fall > 0 ? 0 : this.comboT - (this.z > 0.05 ? 0 : dt); }
  if (this.trickT > 0) {
    this.trickT = Math.max(0, this.trickT - dt);
    if (this.trickT <= 0 && this.trickGround) {    // spun round on the ground: boost now
      this.trickGround = false; this.tricked = false;
      if (this.spin <= 0) { this.giveBoost(Math.min(1.8, 0.9 + 0.3 * ((this.trickN || 1) - 1)), "orange"); this.trickPop = 0.6; this.comboT = TRICK_COMBO_T; this.comboN = this.trickN || 1; }
    }
  }
  if (!c.drift) { this.driftReady = true; }
  if (c.drift && this.driftReady && this.spin <= 0 && grounded) {
    this.driftReady = false;
    if (this.hop <= 0) { this.hop = HOP_T; this.sndHop = true; this.hopAge = 0; }
  }
  if (c.drift && !this.drift && this.hop > 0 && Math.abs(steer) > (c.tilt ? 0.15 : 0.3) && !c.noDriftStart &&   // (tilt: a lighter tip starts it)
      this.v > 60 && this.spin <= 0 && this.surf !== K_GROUND && grounded) {
    this.drift = steer > 0 ? 1 : -1;
    this.charge = 0; this.wigOut = false;
  }
  var move = this.heading;
  if (this.drift) {
    if (!c.drift || this.v < 45 || this.spin > 0) {
      // let go: mini-turbo, longer for light karts, shorter for heavy
      // (3 tiers: blue 0.4 s, orange 0.7 s, purple 1.0 s - blue/orange a bit shorter than before)
      if (this.charge >= MT_PURPLE) { this.giveBoost(1.0 * cls.drift, "purple"); this.nOrange = (this.nOrange || 0) + 1; }
      else if (this.charge >= 1.4) { this.giveBoost(0.7 * cls.drift, "orange"); this.nOrange = (this.nOrange || 0) + 1; }
      else if (this.charge >= 0.7) { this.giveBoost(0.4 * cls.drift, "blue"); }
      if (this.charge >= 0.7) { this.mtBoost = this.boost; }   // a mini-turbo (class speed)
      this.drift = 0; this.charge = 0;
    } else {
      var into = steer * this.drift;
      if (grounded && this.surf !== K_GROUND) {
        if (this.ai) {                       // CPUs: charge with time
          var was = this.charge;
          this.charge += dt * (1 + 0.8 * Math.max(0, into));
          if (sparkTier(was) !== sparkTier(this.charge)) { this.sparkPop = 0.3; this.popTier = sparkTier(this.charge); }
        } else {
          // players: wiggle to charge. In a left drift steer RIGHT then back
          // LEFT = blue sparks; do it again = orange sparks.
          // Tilt steering: holding the drift charges it (faster tipped harder into the turn),
          // and a wiggle of the thumb on the steering pad still adds a step
          var wig = c.tilt ? (c.padSteer || 0) * this.drift : into, mtTop = c.noCharge ? this.charge : c.mtCap || MT_PURPLE;
          if ((c.tilt || c.autoCharge) && this.charge < mtTop) {
            var was2 = this.charge;
            this.charge = Math.min(mtTop, this.charge + dt * (0.55 + 0.75 * Math.max(0, into)));
            if (sparkTier(was2) !== sparkTier(this.charge)) { this.sparkPop = 0.3; this.popTier = sparkTier(this.charge); }
          }
          if (wig < -0.35) { this.wigOut = true; }
          else if (wig > 0.35 && this.wigOut) {
            this.wigOut = false;
            if (this.charge < mtTop) {           // each wiggle: up a colour (blue, orange, purple)
              this.charge = Math.min(mtTop, this.charge < 0.7 ? 0.7 : this.charge < 1.4 ? 1.4 : MT_PURPLE);
              this.sparkPop = 0.3; this.popTier = sparkTier(this.charge);
            }
          }
        }
      }
      // in the air the drift is held but frozen, so you land where the ramp points
      if (grounded) {
        var dIn = cls.driftIn || 0.9, dOut = cls.driftOut || 0.9;
        this.heading += this.drift * ((cls.driftBase || 1.5) + (into > 0 ? dIn : dOut) * into) * dt;
      }
      move = this.heading - this.drift * 0.35;
    }
  }
  if (burn) {                                     // pivot on the spot
    this.heading += steer * 3.1 * (cls.steer || 1) * dt;
    move = this.heading;
  } else if (!this.drift) {
    var sf = Math.min(1, Math.abs(this.v) / 45);
    // nearly stopped (e.g. after hitting a tree): still let it pivot
    if (grounded && Math.abs(this.v) < 45 && (c.gas || c.brake)) {
      sf = Math.max(sf, 0.6);
    }
    if (!grounded) { sf *= 0.6; }                 // some air control
    var dir = this.v < -1 || (this.v <= 1 && c.brake && !c.gas) ? -1 : 1;
    this.heading += steer * 2.1 * (cls.steer || 1) * sf * dir * dt;
    move = this.heading;
  }
  if (!grounded && this.airDir !== null) {        // flying: keep the launch line
    this.airDir += steer * 0.6 * dt;                // (a bit of steering in the air too)
    if (!this.drift) { this.heading = this.airDir; }
    move = this.airDir;
  }
  if (grounded) { this.airDir = null; }
  if (this.aqua > 0) {                            // slithering: the back end wanders
    this.aqua = Math.max(0, this.aqua - dt);
    this.heading += Math.sin(this.aqua * 16) * 1.5 * (this.aquaDir || 1) * dt * Math.min(1, this.v / 60);
  }
  this.heading = wrap(this.heading);
  if (this.z > 0 && this.airV) { this.v = this.airV; }   // flying: fixed ramp speed
  // ice: the kart keeps going the way it was going and only slowly follows the wheels
  if (grounded && (this.terr === T_ICE || this.terr === T_MUD) && this.surge <= 0 && this.spin <= 0) {
    // (mud: slick, but it grips a bit sooner than ice)
    this.iceDir = this.iceDir === undefined ? move : this.iceDir + wrap(move - this.iceDir) * Math.min(1, (this.terr === T_MUD ? 2.4 : 1.4) * dt);
    move = this.iceDir;
  } else { this.iceDir = move; }
  this.squashT = Math.max(0, (this.squashT || 0) - dt);
  var ox = this.x, oy = this.y;
  var stepX = (Math.cos(move) * this.v + this.knx) * dt, stepY = (Math.sin(move) * this.v + this.kny) * dt;
  // walls: if this move would put any part of the kart into a wall, keep
  // only the part of it that runs along the wall (slide), or stay put in a
  // corner. Checked fresh every frame - nothing is remembered.
  if (this.z < 10 && this.fall <= 0 && !this.bodyFree(tr, this.x + stepX, this.y + stepY, 0)) {
    var wn = this.wallNormal(tr), stepIn = -(stepX * wn[0] + stepY * wn[1]);
    if (stepIn > 0) {
      var sX = stepX + wn[0] * stepIn, sY = stepY + wn[1] * stepIn;
      var slid = false;
      for (var nud = 0; nud <= 0.6 && !slid; nud += 0.15) {   // curved walls: ease off them a hair as you slide
        if (this.bodyFree(tr, this.x + sX + wn[0] * nud, this.y + sY + wn[1] * nud, 0)) {
          stepX = sX + wn[0] * nud; stepY = sY + wn[1] * nud; slid = true;
        }
      }
      if (!slid && this.bodyFree(tr, this.x, this.y, 0)) { stepX = 0; stepY = 0; }
    }
  }
  this.x += stepX;
  this.y += stepY;
  var kd = Math.max(0, 1 - 6 * dt);
  this.knx *= kd; this.kny *= kd;
  // walls / rails. The kart's whole body (an oval, longer than it is wide)
  // is checked, not just its middle, so it never sinks into the rail.
  //  - straight into it: you just stop dead
  //  - at an angle: you glance off it, losing speed (more the steeper)
  //  - your tail swinging into it on a drift: the drift's over (with a bump)
  //  No knockback: the wall just stops you going through it.
  if (this.z < 10 && this.fall <= 0 && !(this.jet > 0)) {
    var sz = this.cls.size, RX = 4.6 * sz, RY = 3.4 * sz,   // (the size of the kart as drawn: a bigger body stopped you short of the rail you could see)
        chh = Math.cos(this.heading), shh = Math.sin(this.heading);
    var front = 0, rear = 0, side = 0, wk;
    for (wk = 0; wk < 10; wk++) {
      var wa = wk * TAU / 10, lx = Math.cos(wa) * RX, ly = Math.sin(wa) * RY;
      var lxT = Math.cos(wa) * (RX + 1.2), lyT = Math.sin(wa) * (RY + 1.2);   // touching: just outside the body
      if (tr.surface(this.x + chh * lxT - shh * lyT, this.y + shh * lxT + chh * lyT) === K_WALL) {
        if (lx > RX * 0.35) { front++; } else if (lx < -0.5) { rear++; } else { side++; }   // rear = anywhere behind the middle
      }
    }
    if (front + rear + side > 0 || tr.surface(this.x, this.y) === K_WALL) {
      var wi2 = tr.nearest(this.x, this.y, ((this.absIdx % tr.N) + tr.N) % tr.N);
      var wdx = tr.px[wi2] - this.x, wdy = tr.py[wi2] - this.y, wl = Math.hypot(wdx, wdy) || 1;
      var nwx = wdx / wl, nwy = wdy / wl;               // away from the wall, back towards the road
      if (tr.theme.arena) {                             // arena walls: straight out of the wall, whichever way that is
        var gwx = 0, gwy = 0;
        for (var gq = 0; gq < 12; gq++) {
          var ga = gq * TAU / 12, gx2 = this.x + Math.cos(ga) * (RX + 2), gy2 = this.y + Math.sin(ga) * (RX + 2);
          if (tr.surface(gx2, gy2) === K_WALL) { gwx -= Math.cos(ga); gwy -= Math.sin(ga); }
        }
        var gl = Math.hypot(gwx, gwy);
        if (gl > 0.01) { nwx = gwx / gl; nwy = gwy / gl; }
      }
      var swW = tr.splitW(wi2);
      if (swW > 0) {                                     // the split's middle wall: away from it, out to your own lane
        var lsd = (this.x - tr.px[wi2]) * -tr.ty[wi2] + (this.y - tr.py[wi2]) * tr.tx[wi2];
        if (Math.abs(lsd) < swW + 12) { var sgw = lsd >= 0 ? 1 : -1; nwx = -tr.ty[wi2] * sgw; nwy = tr.tx[wi2] * sgw; }
      }
      var wasTouching = this.wallT > 0;                // already against it last frame
      var clearAt = function (px, py) {
        for (var wq = 0; wq < 10; wq++) {
          var wa2 = wq * TAU / 10, lx2 = Math.cos(wa2) * RX, ly2 = Math.sin(wa2) * RY;
          if (tr.surface(px + chh * lx2 - shh * ly2, py + shh * lx2 + chh * ly2) === K_WALL) { return false; }
        }
        return true;
      };
      // how far / fast we moved into the wall this frame (drift slides count too)
      var mvdx = this.x - ox, mvdy = this.y - oy, intoD = -(mvdx * nwx + mvdy * nwy);
      var into = intoD / Math.max(dt, 1e-3);
      // smooth: first take back just the part of the move that went into the
      // wall (so you slide along it), then ease out in small steps if still in
      if (intoD > 0 && clearAt(this.x + nwx * intoD, this.y + nwy * intoD)) { this.x += nwx * intoD; this.y += nwy * intoD; }
      for (wk = 0; wk < 48 && !clearAt(this.x, this.y); wk++) { this.x += nwx * 0.25; this.y += nwy * 0.25; }
      var head = -(chh * nwx + shh * nwy);              // 1 = nose pointing straight at the wall
      var kd = this.knx * nwx + this.kny * nwy;          // no knockback into or off the wall
      this.knx -= kd * nwx; this.kny -= kd * nwy;
      // a hit (not every frame you're touching): stars and a thud / clang
      var hitFx = function (self, vol) {
        if (self.hitCool > 0 || wasTouching) { return; }   // pressing on it isn't a new bump
        self.hitCool = 0.35; self.wallHits = (self.wallHits || 0) + 1;
        self.sndHit = tr.theme.rails ? "metal" : "thud"; self.sndHitV = vol;
        if (race && race.blasts) {
          race.blasts.push({ x: self.x - nwx * RX * 0.8, y: self.y - nwy * RX * 0.8, age: 0, col: "stars",
                             nx: -nwx, ny: -nwy, seed: Math.random() * 100 });
        }
      };
      if (front > 0 && head > 0.5 && wasTouching) {    // pushing on it: just creep (you can still turn away)
        if (this.surge <= 0) { this.v = Math.min(this.v, 4 + 16 * (1 - head)); }
        this.drift = 0; this.charge = 0;
      } else if (front > 0 && head > 0.8 && this.v > 20) {    // head on: stop
        if (this.surge > 0) { this.v *= 0.6; } else { this.v = Math.min(this.v, 4); }
        this.drift = 0; this.charge = 0;
        hitFx(this, 1);
      } else if (front > 0 && head > 0.15 && this.v > 15) {   // at an angle: lose speed, slide along it
        if (this.surge <= 0) { this.v *= wasTouching ? 1 - 0.9 * head * dt : 1 - 0.45 * head; }
        this.drift = 0; this.charge = 0;               // any wall hit ends a drift
        hitFx(this, 0.45 + 0.5 * head);
      } else if (front === 0 && this.drift) {           // tail / side swung into it on a drift: drift cancelled
        this.drift = 0; this.charge = 0;                // (no mini-turbo for that one)
        if (this.surge <= 0) { this.v *= 0.9; }
        hitFx(this, 0.75);
      } else if (into > 5 && this.surge <= 0) {         // side scraping along it
        this.v *= 0.985;
      }
      if (this.drift && front + rear + side > 0) {      // any touch of the wall - nose scrape too - ends a drift
        this.drift = 0; this.charge = 0;
        hitFx(this, 0.65);
      }
      if (this.airDir !== null && this.airDir !== undefined) { this.airDir = this.heading; }
      this.wallT = 0.3;
    }
  }
  this.wallT = Math.max(0, (this.wallT || 0) - dt);
  this.hitCool = Math.max(0, (this.hitCool || 0) - dt);
  this.x = Math.min(MAP - 6, Math.max(6, this.x));
  this.y = Math.min(MAP - 6, Math.max(6, this.y));
  // the big sloped ramp (figure 8): ride up it, then fly off the top
  // at whatever speed you hit it - boost strips get you over the crossing
  if (tr.jumps.length) {
    var Jm = this.rampOn ? this.rampJ : null, JL, onFoot = false;
    for (var jn = 0; jn < tr.jumps.length && !onFoot; jn++) {
      var Jc = this.rampOn ? this.rampJ : tr.jumps[jn];
      JL = tr.jumpLocal(Jc, this.x, this.y);
      onFoot = JL[0] >= 0 && JL[0] <= Jc.len && Math.abs(JL[1]) < Jc.w;
      if (onFoot || this.rampOn) { Jm = Jc; break; }
    }
    if (onFoot && this.fall <= 0) {
      var hz = jumpHeight(Jm, JL[0]);
      // (a landing ramp can only be landed on from above, not climbed from its tall end)
      if (this.rampOn || (this.z <= hz + 2 && this.vz <= 0 && (!Jm.land || this.z >= hz - 3))) {
        if (!this.rampOn && this.airV) {               // touched down on the landing ramp
          this.airV = 0; this.land = LAND_T; this.sndLand = true;
          if (this.tricked) {
            if (this.trickT <= 0) { this.giveBoost(Math.min(1.8, 0.9 + 0.3 * ((this.trickN || 1) - 1)), "orange"); this.trickPop = 0.6; this.comboT = TRICK_COMBO_T; this.comboN = this.trickN || 1; }
            else { this.trickGround = true; }          // finish the spin on the ground
          }
          this.tricked = false;
        }
        this.rampJ = Jm; this.z = hz; this.vz = 0; this.rampOn = true;
      } else if (this.z >= hz - 3 || this.crashT > 0) {
        // still flying above it
      } else if (Jm.land && tr.jumpLocal(Jm, ox, oy)[0] < 0.5) {   // smacked into its tall end
        this.crashT = 0.9; this.spin = 0.9; this.v = 0; this.crashBack = Jm.backIdx;
        if (race.sound) { race.sound("thud", this.x, this.y, {}); }
      } else {                                         // came back on from the edge: ride it
        this.rampJ = Jm; this.z = hz; this.vz = 0; this.rampOn = true;
        if (this.airV) { if (this.tricked && this.trickT <= 0) { this.trickCredit(true); } this.airV = 0; this.tricked = false; this.land = LAND_T; }
      }
    } else if (this.rampOn) {
      this.rampOn = false;
      if (Jm.land) { this.z = 0; this.vz = 0; }        // rolled off the bottom
      else if (JL[0] > Jm.len) {                        // off the lip
        this.v = Math.min(this.v, 185);
        this.airV = Math.max(0, this.v); this.vz = 0.5 * this.v + 15;
        var jA = Math.atan2(Jm.dy, Jm.dx), jOff = wrap(this.heading - jA);    // (the same: the way you point, within reason)
        this.airDir = Math.abs(jOff) > 0.9 ? this.heading : wrap(jA + Math.max(-0.42, Math.min(0.42, jOff)));
        this.trickCredit(); this.tricked = false; this.trickT = 0; this.trickGround = false; this.bumpAir = false; this.hop = 0;
      } else { this.vz = 0; }                         // slid off the side / back
    }
    // didn't make it: down in the gap between the ramps on your own pass
    // -> spin out, then you're put back before the boost strips to try again
    if (this.crashT > 0) {
      this.crashT -= dt; this.v = 0;
      if (this.crashT <= 0) {
        var Nn = tr.N, cn = ((this.absIdx % Nn) + Nn) % Nn, bi = this.crashBack;
        this.absIdx -= ((cn - bi) % Nn + Nn) % Nn;
        this.x = tr.px[bi]; this.y = tr.py[bi]; this.heading = tr.ang[bi];
        this.z = 0; this.vz = 0; this.airV = 0; this.spin = 0; this.knx = 0; this.kny = 0;
        this.safeT = 1.2; this.drift = 0; this.charge = 0;
      }
    } else if (this.z <= 0 && !this.rampOn && this.fall <= 0) {
      var ci2 = ((this.absIdx % tr.N) + tr.N) % tr.N;
      for (var gq = 0; gq < tr.jumps.length; gq++) {
        var GJ = tr.jumps[gq];
        if (!GJ.land) { continue; }
        var gin = ((ci2 - GJ.gapFrom) % tr.N + tr.N) % tr.N;
        if (gin <= GJ.gapLen) {
          this.crashT = 0.9; this.spin = 0.9; this.v = 0; this.crashBack = GJ.backIdx;
          if (race.sound) { race.sound("thud", this.x, this.y, {}); }
          break;
        }
      }
    }
  }
  if (this.jet > 0) { this.jetFly(dt, tr); }
  if ((!grounded || this.z > 0) && !this.rampOn) {   // flying off a ramp
    this.vz -= (tr.theme.grav || GRAV) * dt; this.z += this.vz * dt;   // the Moon is floaty
    if (this.z <= 0) {
      this.z = 0; this.vz = 0; this.land = LAND_T; this.sndLand = true;
      if (this.airV) {
        this.airV = 0;
        if (this.tricked) {
          if (this.trickT <= 0) { this.giveBoost(Math.min(1.8, 0.9 + 0.3 * ((this.trickN || 1) - 1)), "orange"); this.trickPop = 0.6; this.comboT = TRICK_COMBO_T; this.comboN = this.trickN || 1; }   // stuck it!
          else { this.trickGround = true; }       // landed mid-spin: finish it on the ground
        }
        this.tricked = false;
      }
    }
  }
  // Edges: check all four wheels. Some over the drop = tipping (lean + slower);
  // the middle of the kart over it too = you go over.
  var edgeN = 0, lean = 0, hopping = this.hop > 0;   // (a hop is in the air too: no tipping or falling till it comes down)
  if (this.z <= 0 && !hopping) {
    var hc = Math.cos(this.heading), hs = Math.sin(this.heading);
    for (var wi = 0; wi < 4; wi++) {
      var wf = wi < 2 ? 5 : -5, ws = wi % 2 ? 4.5 : -4.5;   // front/back, left/right
      if (tr.surface(this.x + hc * wf - hs * ws, this.y + hs * wf + hc * ws) === K_VOID) {
        edgeN++; lean += ws > 0 ? 1 : -1;
      }
    }
  }
  this.edgeN = edgeN;
  var tiltWant = edgeN > 0 && edgeN < 4 ? Math.max(-1, Math.min(1, lean / 2)) : 0;
  this.tilt += (tiltWant - this.tilt) * Math.min(1, dt * 10);
  // The same at every angle: over you go once the middle of the kart is past the edge by
  // EDGE_IN (a ring of points round it all over the drop). (Counting wheels went over sooner
  // coming at an edge on a slant: one corner of the kart dips in first.)
  var over = false;
  if (this.z <= 0 && !hopping && edgeN > 0 && tr.surface(this.x, this.y) === K_VOID) {
    over = true;
    for (var ri = 0; ri < 8 && over; ri++) {
      var ra = ri * TAU / 8;
      if (tr.surface(this.x + Math.cos(ra) * EDGE_IN, this.y + Math.sin(ra) * EDGE_IN) !== K_VOID) { over = false; }
    }
  }
  if (this.z <= 0 && !hopping && (over || edgeN >= 4)) {
    this.fallTilt = lean / 4 || this.tilt;   // tip over towards the drop
    this.fall = FALL_T; this.nFalls = (this.nFalls || 0) + 1;   // off the edge!
    this.splashed = false;                   // the splash comes when it lands in the liquid
    this.fallX = this.x; this.fallY = this.y;   // the edge it went over
    this.fallDir = Math.atan2(this.y - oy, this.x - ox); this.fallV = Math.min(90, Math.hypot(this.x - ox, this.y - oy) / Math.max(dt, 1e-3));
    this.drift = 0; this.charge = 0; this.boost = 0; this.surge = 0;
    this.loseItems();
  }
};
// an arena jump strip crossed sideways (or the wrong way) doesn't launch you: only driving along it does
Kart.prototype.padAcross = function (tr) {
  var q = tr.arenaPadAt(this.x, this.y);
  return !q || Math.abs(wrap(q[0].a * Math.PI / 180 - (this.heading - this.drift * 0.35))) > 0.9;
};
var EDGE_IN = 3.5;                            // how far past an edge the middle of the kart goes before it drops
// Item button. Tap = use. Oil / orbs / seeker / bomb: hold the button to
// drag it behind you (it blocks hits from behind and frees your item box
// for another pick-up); let go to throw. Everything goes FORWARD unless
// Down / brake is held (or was tapped just before) - then it goes BACK.
Kart.prototype.handleItem = function (c, race) {
  var down = !!c.itemDown;
  var press = down && !this.prevItemDown, release = !down && this.prevItemDown;
  this.prevItemDown = down;
  // still holding the button from before the item was ready (roulette still
  // spinning, or just got hit): grab it the moment it can be dragged
  if (press) { this.holdWait = true; }
  if (!down) { this.holdWait = false; }
  if (down && !press && this.holdWait && !this.held && this.spin <= 0 &&
      this.item && this.roll <= 0 && DRAGGABLE[this.item] && !this.tri) {
    this.held = this.item; this.useCharge(); this.holdWait = false;
    return;
  }
  if (this.spin > 0) { return; }
  if (release && this.held) {
    race.useItem(this, this.aimDir(c, this.held), this.held);
    this.held = null; this.aimBack = 0; this.aimFwd = 0;
    return;
  }
  if (!press || this.held) { return; }
  if (this.item && this.roll <= 0 || this.tri) { this.holdWait = false; }
  if (this.tri === "GOLD") {                 // super turbo running: every press is a boost
    race.useItem(this, 1, "GOLD");
    return;
  }
  if (this.tri) {                            // a deployed triple fires first
    var tt = this.tri;
    if (DRAGGABLE[tt]) {
      this.held = tt;
      if (!c.brake && !c.aimBack && this.aimBack > 0.6) { this.aimBack = 0; }
    } else {
      race.useItem(this, this.aimDir(c, tt), tt);
      this.aimBack = 0; this.aimFwd = 0;
    }
    this.useTri();
    return;
  }
  if (!this.item || this.roll > 0) { return; }
  var it = this.item;
  if (it === "GOLD") {                       // start the super turbo clock (and the first boost)
    this.item = null; this.charges = 0; this.tri = "GOLD"; this.triN = 1;
    this.goldT = race.goldTime(this); this.goldT0 = this.goldT;
    race.useItem(this, 1, "GOLD");
    return;
  }
  if (TRIPLES[it]) {                         // deploy it: circling / trailing, box freed up
    this.item = null; this.charges = 0;
    this.tri = it; this.triN = 3;
    if (it === "TURBO3") { race.useItem(this, 1, it); this.useTri(); }   // first turbo fires now
    else { this.sndDeploy = true; }
    return;
  }
  if (DRAGGABLE[it] && !this.held) {
    this.held = it;                          // now dragging it behind
    if (!c.brake && !c.aimBack && this.aimBack > 0.6) { this.aimBack = 0; }
    this.useCharge();
  } else {
    race.useItem(this, this.aimDir(c, it), it);
    this.aimBack = 0; this.aimFwd = 0;
    this.useCharge();
  }
};
// A boost of some kind for t seconds. A stronger kind takes over a weaker one.
Kart.prototype.giveBoost = function (t, kind) {
  var cur = BOOSTS[this.boostKind];
  // whoosh when a boost fires (not every frame you sit on a boost pad)
  if (this.boost <= 0.15 || (cur && BOOSTS[kind].spd > cur.spd)) { this.sndBoost = kind; }
  if (this.boost <= 0 || !cur || BOOSTS[kind].spd >= cur.spd) { this.boostKind = kind; }
  this.boost = Math.max(this.boost, t);
};
// Where an item goes: Down / back key = behind, Up / forward key = ahead.
// With neither: tar and bombs drop BEHIND, orbs and seekers fire FORWARD.
Kart.prototype.aimDir = function (c, it) {
  if (c.aimFwd) { return 1; }                      // an "item ahead" key / swipe up always wins
  if (c.aimBack) { return -1; }
  if ((c.brake && this.ai) || this.aimBack > 0) { return -1; }   // (CPUs aim back by braking; players have their own aim)
  // tar / bombs / fake boxes: only thrown ahead if you're aiming ahead right now
  if ((it === "OIL" || it === "OIL3" || it === "BOMB" || it === "FAKE") && !c.aimFwd) { return -1; }
  if (c.aimFwd || this.aimFwd > 0) { return 1; }
  return it === "OIL" || it === "OIL3" || it === "BOMB" || it === "FAKE" ? -1 : 1;
};
Kart.prototype.useTri = function () {
  if (this.triN > 1) { this.triN--; } else { this.tri = null; this.triN = 0; }
};
Kart.prototype.useCharge = function () {
  if (this.charges > 1) { this.charges--; }
  else { this.item = null; this.charges = 0; }
};
Kart.prototype.loseItems = function () {      // falls, comets, bombs
  this.item = null; this.charges = 0; this.held = null; this.tri = null; this.triN = 0;
  if (this.roll > 0 && this.player >= 0 && !this.remote) { Sfx.rollStop(Math.max(0, this.local0 || 0)); }
  this.pending = null; this.roll = 0;
};
// A-10: fly low and fast along the middle of the track, then set you down
var A10_T = 4.5, A10_SPEED = 1.6;
Kart.prototype.jetFly = function (dt, tr) {
  var N = tr.N, look = 10 + Math.floor(Math.max(this.v, 0) / 18);
  var j = (((this.absIdx + look) % N) + N) % N;
  var jl = 0;
  if (tr.splitW(j) > 0 || tr.splitW(this.absIdx) > 0) {          // a split road: fly down one lane, not into the middle wall
    if (!this.jetLane) { this.jetLane = tr.laneSafe(this.absIdx, (this.x - tr.px[j]) * -tr.ty[j] + (this.y - tr.py[j]) * tr.tx[j]) || 19; }
    jl = this.jetLane;
  } else { this.jetLane = 0; }
  var want = Math.atan2(tr.py[j] + tr.tx[j] * jl - this.y, tr.px[j] - tr.ty[j] * jl - this.x);
  var da = wrap(want - this.heading), turn = 7 * dt;                    // banks round the bends with the track
  var dh = Math.max(-turn, Math.min(turn, da));
  this.heading = wrap(this.heading + dh);
  this.jetBank = (this.jetBank || 0) + ((dh / Math.max(dt, 1e-3)) * 0.9 - (this.jetBank || 0)) * Math.min(1, dt * 6);   // lean into turns
  var top = (this.baseTop || BASE_SPEED) * A10_SPEED;
  this.v = this.v < top ? Math.min(top, this.v + 260 * dt) : top;
  this.jetAge = (this.jetAge || 0) + dt;
  var climb = Math.min(1, this.jetAge / 0.4);                    // lifts off, then hovers with a bob
  this.z = Math.max(this.z, climb * (5 + Math.sin(this.jetAge * 3.2) * 0.9)); this.vz = 0;
  this.spin = 0; this.drift = 0; this.charge = 0; this.knx = 0; this.kny = 0; this.hop = 0;
  // launched in mid-air (off a ramp): forget the jump's locked line and speed,
  // the jet steers itself along the track
  this.airDir = null; this.airV = 0; this.rampOn = false; this.trickT = 0; this.tricked = true;
  this.jet = Math.max(0, this.jet - dt);
  if (this.jet <= 0) {
    if (tr.surface(this.x, this.y) === K_VOID) { this.jet = 0.1; return; }   // not over a gap
    // set down pointing along the road, back towards the middle (never aimed at an edge)
    var ni = tr.nearest(this.x, this.y, this.absIdx), nj = (((ni + 8) % N) + N) % N, nk = ((ni % N) + N) % N;
    this.heading = Math.atan2(tr.py[nj] - tr.py[nk], tr.px[nj] - tr.px[nk]);
    var lo = tr.laneSafe(nk, this.jetLane || 1); this.jetLane = 0;
    this.x += (tr.px[nk] - tr.ty[nk] * lo - this.x) * 0.6; this.y += (tr.py[nk] + tr.tx[nk] * lo - this.y) * 0.6;
    this.vz = 20; this.safeT = 1.2; this.giveBoost(0.8, "pad");          // drop back down, still quick
    this.jetPuff = true; this.jetAge = 0; this.jetBank = 0;
  }
};
// Returns true if it hurt. bigHit (comet / bomb) also wipes your items.
Kart.prototype.hit = function (spinTime, bigHit) {
  if (this.surge > 0 || this.jet > 0 || this.safeT > 0 || this.fall > 0 || this.graceT > 0 || this.phantom > 0) { return false; }
  this.spin = Math.max(this.spin, spinTime);
  this.graceT = spinTime + 1.5;              // can't be hit again straight away
  this.trickGround = false;
  this.v *= 0.35; this.drift = 0; this.charge = 0; this.boost = 0;
  if (this.held) { this.dropHeld = this.held; }   // what you were dragging falls off behind you (the race puts it down)
  this.held = null;
  if (this.tri === "OIL3") { this.tri = null; this.triN = 0; }   // trailing tar is lost
  if (bigHit) { this.loseItems(); }
  if (this.coins > 0 && !this.finished) {   // 2 coins fly out (not after the finish line)
    this.coinsLost = Math.min(2, this.coins); this.coins -= this.coinsLost;
    this.coinDrop = (this.coinDrop || 0) + this.coinsLost;
  }
  if (this.balloons !== null) { this.pops++; this.safeT = 1.6; }   // battle
  return true;
};
// hit hard enough to flip over: a backflip / barrel roll in the air
// (stop = brought to a dead stop as well)
// taking off again (a bump / ramp) while the last trick is still spinning out on the ground, or landing a trick
// some other way: it still counts - the boost, and the combo carries on (it used to quietly drop it)
Kart.prototype.trickCredit = function (landed) {
  if (!(this.trickGround || landed)) { return; }
  this.trickGround = false;
  if (this.spin <= 0) { this.giveBoost(Math.min(1.8, 0.9 + 0.3 * ((this.trickN || 1) - 1)), "orange"); this.trickPop = 0.6; this.comboT = TRICK_COMBO_T; this.comboN = this.trickN || 1; }
};
Kart.prototype.flipHit = function (kind, stop, vz) {
  this.hitFlip = kind; this.hitFlipDur = Math.max(0.45, 2 * vz / GRAV); this.hitFlipT = this.hitFlipDur;
  this.hitStop = !!stop;
  this.vz = vz; this.z = Math.max(this.z, 0.01);
  this.trickT = 0; this.tricked = true; this.hop = 0;
  if (stop) { this.v = 0; this.knx = 0; this.kny = 0; this.airV = 0; this.airDir = null; this.rampOn = false; }   // (on a ramp too: no carrying on up and over)
};
Kart.prototype.respawn = function (tr) {
  var N = tr.N, a = tr.safeAhead(this.absIdx), i = ((a % N) + N) % N;
  var AB = tr.theme.arena && tr.theme.arena.boxes;
  for (var bs = 0; AB && bs < N; bs++) {          // arenas: never set down on (or right by) an item box
    var near = false;
    for (var bj = 0; bj < AB.length && !near; bj++) { if (Math.hypot(AB[bj][0] - tr.px[i], AB[bj][1] - tr.py[i]) < 22) { near = true; } }
    if (!near) { break; }
    a = tr.safeAhead(a + 3); i = ((a % N) + N) % N;
  }
  this.absIdx = a;
  var lo = tr.theme.arena ? 0 : tr.laneSafe(i, (this.x - tr.px[i]) * -tr.ty[i] + (this.y - tr.py[i]) * tr.tx[i]);   // split road: into a lane (arenas: the middle of the ring)
  this.x = tr.px[i] - tr.ty[i] * lo; this.y = tr.py[i] + tr.tx[i] * lo; this.heading = tr.ang[i];
  this.splitSide = lo > 0 ? 1 : lo < 0 ? -1 : this.splitSide;
  this.v = 0; this.spin = 0; this.drift = 0; this.charge = 0; this.lost = 0;
  this.z = 0; this.vz = 0; this.fall = 0; this.knx = 0; this.kny = 0;
  this.airV = 0; this.tricked = false; this.trickT = 0; this.rampOn = false; this.crashT = 0;
  this.trickGround = false; this.hitFlipT = 0;
  this.bonk = 0; this.boost = 0; this.safeT = 1.2;   // brief protection
};

// the nearest kart right behind k (within range, roughly in line), or null
function aiChaser(k, race, range) {
  var best = null, bd = range, ch = Math.cos(k.heading), sh = Math.sin(k.heading);
  for (var i = 0; i < race.karts.length; i++) {
    var o = race.karts[i];
    if (o === k || o.fall > 0 || o.finished) { continue; }
    var dx = o.x - k.x, dy = o.y - k.y, back = -(dx * ch + dy * sh), side = Math.abs(-dx * sh + dy * ch);
    if (back > 4 && side < 16 + back * 0.15 && back < bd) { bd = back; best = o; }
  }
  return best;
}
function aiItems(k, c, dt, race) {
  if (k.tri === "GOLD") {                   // super turbo: keep tapping it on a clear run
    k.aiGoldCd = (k.aiGoldCd || 0) - dt;
    if (k.aiGoldCd <= 0 && k.boost < 0.5 && Math.abs(c.steer) < 0.6) { c.itemDown = true; k.aiGoldCd = 0.25; }
    return;
  }
  // up front: defend. Keep tar / orbs / bombs / fake boxes held out behind as a
  // shield, and only let go (backwards) when someone is right on your tail.
  var front = race && race.karts.length > 3 && k.place && k.place <= 3;
  var cur3 = k.held || k.tri || k.item;
  if (cur3 !== k.aiShItem) {                            // new item: shield with it this time, or not?
    k.aiShItem = cur3; k.aiShOn = Math.random() < 0.6; k.aiShT = rand(4, 10);
  }
  if (front && k.aiShOn) {
    var it2 = k.held || (DRAGGABLE[k.tri] ? k.tri : null) ||
              (k.item && k.roll <= 0 && DRAGGABLE[k.item] ? k.item : null);
    if (it2) {
      if (!k.held) { c.itemDown = true; return; }        // pick it up and hold it out
      k.aiShT -= dt;
      if (k.aiShT <= 0) {                                 // got bored of guarding: use it
        c.itemDown = false;
        if (it2 === "RED" || it2 === "SEEKER" || (it2 === "BOMB" && Math.random() < 0.5)) { c.aimFwd = true; }
        else { c.aimBack = true; }
        return;
      }
      var close = aiChaser(k, race, it2 === "RED" || it2 === "SEEKER" ? 80 : 44);
      // someone's right on your tail: drop it on them (not always in time)
      if (close && (Math.random() < dt * (close.player >= 0 ? 2.2 : 1.8))) { c.itemDown = false; c.aimBack = true; return; }
      c.itemDown = true; return;                          // keep holding
    }
    if (ORBITERS[k.tri]) {                                // orbs circling: they guard you; fire one back
      var cl2 = aiChaser(k, race, 70);
      if (cl2 && Math.random() < dt * 1.2) { c.itemDown = true; c.aimBack = true; }
      return;
    }
  }
  if (k.held) {                           // dragging something behind
    k.aiHold -= dt;
    c.itemDown = k.aiHold > 0;
    if (!c.itemDown && k.held === "BOMB" && Math.random() < 0.5) { c.aimFwd = true; }
  } else if ((k.item && k.roll <= 0) || k.tri) {
    k.itemTimer -= dt;
    if (k.itemTimer <= 0) {
      k.itemTimer = rand(1, 4);
      c.itemDown = true;
      var nx = k.tri || k.item;
      k.aiHold = DRAGGABLE[nx] && Math.random() < 0.5 ? rand(1, 3) : 0;
    }
  }
}
function aiControls(k, race, dt) {
  var tr = race.track, N = tr.N;
  var cur = ((k.absIdx % N) + N) % N;
  var j = (((k.absIdx + 12 + ((Math.max(k.v, 0) / 25) | 0)) % N) + N) % N;
  var lane = k.lane + Math.sin(race.t * 0.7 + k.phase) * 6;
  // stay nearer the middle where the edge is a drop
  var th = tr.theme, risky = th.voidAll || inRanges(j / N, th.voidRanges);
  if (risky) { lane *= 0.4; }
  if (k.drift) { lane *= 0.5; }
  for (var jq = 0; jq < tr.jumps.length; jq++) {          // line up for the boost strips + ramp
    var JJ = tr.jumps[jq], ja2 = ((JJ.j0 - cur) % N + N) % N;
    if (!JJ.land && ja2 < 75) { lane *= Math.max(0, (ja2 - 60) / 15); }
  }
  // puddles coming up: steer round them (not always perfectly)
  for (var pq = 0; pq < tr.puddles.length; pq++) {
    var pd = tr.puddles[pq], ahead = ((pd[0] - cur) % N + N) % N;
    if (ahead < 4 || ahead > 40) { continue; }
    var room = pd[3] + 7;
    if (Math.abs(lane - pd[1]) < room) {
      var side = pd[1] > 4 ? -1 : pd[1] < -4 ? 1 : (k.lane >= 0 ? 1 : -1);
      var want = pd[1] + side * room;
      want = Math.max(-24, Math.min(24, want));
      lane += (want - lane) * Math.min(1, 0.5 + (k.skill - 0.85) * 3);
    }
  }
  if (race.hazards && race.hazards.length) { lane = hazardDodge(race, k, cur, lane); }
  if (tr.theme.splits) {                         // the road splits in two: pick a side early and keep to it
    var inSplit = splitHalf(tr.theme.splits, j / N) > 0 || splitHalf(tr.theme.splits, cur / N) > 0;
    if (inSplit) {
      if (!k.splitSide) { k.splitSide = (k.lane || 0) + (Math.random() - 0.5) * 10 >= 0 ? 1 : -1; }
      lane = k.splitSide * 19;
    } else { k.splitSide = 0; }
  }
  var tx = tr.px[j] - tr.ty[j] * lane, ty = tr.py[j] + tr.tx[j] * lane;
  var mv = k.heading - k.drift * 0.35;            // where the kart is going
  var diff = wrap(Math.atan2(ty - k.y, tx - k.x) - mv);
  var c = new Controls();
  c.steer = Math.max(-1, Math.min(1, diff * 2.5));
  c.gas = true;
  // ---- drifting: hop into bends, steer the slide, let go for the turbo
  var bend = wrap(tr.ang[(cur + 26) % N] - tr.ang[(cur + 4) % N]);
  var lat = (k.x - tr.px[cur]) * -tr.ty[cur] + (k.y - tr.py[cur]) * tr.tx[cur];
  k.aiDriftCool = Math.max(0, (k.aiDriftCool || 0) - dt);
  var grounded = k.z <= 0;
  // CPUs: sometimes do a trick off a ramp (better drivers more often)
  if (!grounded && k.airV && !k.drift && !k.tricked && k.vz < 50) {
    if (k.aiTrickRoll === undefined) { k.aiTrickRoll = Math.random() < (k.skill - 0.8) * 4; }
    if (k.aiTrickRoll) { c.drift = !c.drift; }
  }
  if (grounded) { k.aiTrickRoll = undefined; }
  if (k.drift) {
    var rate = diff * 5 * k.drift;                // turn rate wanted, into the bend
    var into = Math.max(-1, Math.min(1, (rate - 1.5) / 0.9));
    var endBend = bend * k.drift < 0.12, tooWide = Math.abs(lat) > (risky ? 12 : 22);
    if (!grounded) {
      c.drift = true; c.steer = 0;                // hold it through a jump
    } else if (endBend || tooWide || rate < 0.3 || k.v < 70) {
      c.drift = false; k.aiDriftCool = 0.5;       // let go: mini-turbo
    } else {
      c.drift = true; c.steer = into * k.drift;
    }
  } else if (grounded && k.aiDriftCool <= 0 && k.v > 95 && Math.abs(bend) > 0.5 &&
             k.spin <= 0 && Math.abs(lat) < (risky ? 8 : 14) && bend * diff >= 0) {
    c.drift = true;                               // hop...
    c.steer = (bend > 0 ? 1 : -1) * Math.max(0.6, Math.abs(c.steer));   // ...and lean in
  } else {
    if (Math.abs(diff) > 0.5 && k.v > 90) { c.gas = false; }
    if (risky && Math.abs(diff) > 0.35 && k.v > 115) { c.gas = false; }
    if (Math.abs(diff) > 0.9 && k.v > 60) { c.brake = true; }
  }
  aiItems(k, c, dt, race);
  return c;
}
// Battle CPU: grab an item, hunt the nearest kart, fire when lined up,
// and never drive into the water / hole.
// Battle CPUs play it two ways. Defensive by default: pick up items (boxes away from
// the others first), hold a draggable one out behind as a shield, keep moving round the
// arena and keep clear of trouble. Offensive when confronted - someone comes close and at
// them, someone just hit them - or when a shot lines up: then they chase and fire.
// Each CPU has its own nerve (aiAggr): how close is "confronted", how keen it is to hunt.
function aiBattle(k, race, dt) {
  var tr = race.track, N = tr.N, c = new Controls(), i, o;
  c.gas = true;
  if (k.aiAggr === undefined) { k.aiAggr = 0.25 + Math.random() * 0.55; }
  var ag = k.aiAggr;
  // the nearest rival, and who's coming at me
  var near = null, nearD = 1e9, threat = null, threatS = 0;
  for (i = 0; i < race.karts.length; i++) {
    o = race.karts[i];
    if (o === k || o.out || race.mates(k, o)) { continue; }
    var dx0 = k.x - o.x, dy0 = k.y - o.y, d0 = Math.hypot(dx0, dy0) || 1;
    if (d0 < nearD) { nearD = d0; near = o; }
    var facing = (Math.cos(o.heading) * dx0 + Math.sin(o.heading) * dy0) / d0;   // 1 = pointed straight at me
    var armed = o.item || o.held || o.tri;
    var R0 = 40 + 60 * ag;                                  // how close counts as "in my face"
    var sc = (1 - d0 / R0) + (facing > 0.6 ? 0.4 : 0) + (armed ? 0.2 : 0);
    if (d0 < R0 && (facing > 0.5 || d0 < 25) && sc > threatS) { threatS = sc; threat = o; }
  }
  k.aiRevT = (k.aiRevT || 0) - dt;                       // payback: whoever just hit me (set in itemHit)
  if (k.aiRevT > 0 && k.aiRevenge && k.aiRevenge.out) { k.aiRevT = 0; }
  var hasItem = k.item || k.held || k.roll > 0 || k.tri;
  var armedMe = (k.item && k.roll <= 0) || k.held || k.tri;
  // offensive: confronted, paid back, or a clean shot on someone in front
  var T = null;
  if (k.aiRevT > 0 && k.aiRevenge) { T = k.aiRevenge; }
  else if (threat && threatS > 0.75 - 0.3 * ag) { T = threat; }
  else if (armedMe && near && nearD < 70 + 90 * ag &&
           Math.abs(wrap(Math.atan2(near.y - k.y, near.x - k.x) - k.heading)) < 0.5 + 0.4 * ag) { T = near; }
  k.aiMode = T ? "attack" : "defend";
  k.aiTarget = T || near;                                // (the item code below aims at this)
  var gx, gy;
  if (k.spares > 0 && k.balloons < BAL_MAX) {     // nobody near: blow up a spare (two up is enough for most)
    c.air = k.balloons < 2 ? nearD > 45 : nearD > 110 && (k.aiAir || Math.random() < 0.3 * dt);
    if (T) { c.air = false; }
    k.aiAir = c.air && k.airT > 0;
  }
  if (T && (armedMe || k.balloons > 1 || ag > 0.6)) {   // go at them (leading the target a little)
    gx = T.x + Math.cos(T.heading) * T.v * 0.3; gy = T.y + Math.sin(T.heading) * T.v * 0.3;
  } else if (T) {                                  // confronted with nothing to fight with and one balloon: get away
    var fa = Math.atan2(k.y - T.y, k.x - T.x);
    gx = k.x + Math.cos(fa) * 120; gy = k.y + Math.sin(fa) * 120;
  } else if (!hasItem) {                           // defend: stock up - the nearest box that isn't next to a rival
    var bb = 1e18;
    for (i = 0; i < race.boxes.length; i++) {
      var b = race.boxes[i];
      if (b[2] > 0) { continue; }
      var d2 = (b[0] - k.x) * (b[0] - k.x) + (b[1] - k.y) * (b[1] - k.y);
      for (var oi = 0; oi < race.karts.length; oi++) {
        var ob2 = race.karts[oi];
        if (ob2 === k || ob2.out) { continue; }
        if (Math.hypot(ob2.x - b[0], ob2.y - b[1]) < 50) { d2 += 120 * 120; }   // someone's there: less tempting
      }
      if (d2 < bb) { bb = d2; gx = b[0]; gy = b[1]; }
    }
  }
  if (gx === undefined) {                          // defend, stocked up: keep moving, out where it's quiet
    k.aiPatrolT = (k.aiPatrolT || 0) - dt;
    if (!k.aiPatrol || k.aiPatrolT <= 0 || Math.hypot(k.aiPatrol[0] - k.x, k.aiPatrol[1] - k.y) < 30) {
      var best = null, bestS = -1e9;
      var AV = tr.theme.arena, span = AV ? (AV.view || 580) * 0.5 : 0;
      for (var tries = 0; tries < 40; tries++) {    // a spot on the floor, far from the others, not too far from me
        var pq = (Math.random() * N) | 0, px = tr.px[pq] + (Math.random() - 0.5) * 80, py = tr.py[pq] + (Math.random() - 0.5) * 80;
        if (AV && tries & 1) { px = AV.cx + (Math.random() * 2 - 1) * span; py = AV.cy + (Math.random() * 2 - 1) * span; }   // (anywhere in the arena)
        var sf = tr.surface(px, py);
        if (sf !== K_ROAD && sf !== K_BUMP && sf !== K_PAD) { continue; }
        var sc2 = -Math.hypot(px - k.x, py - k.y) * 0.3;
        for (var oj = 0; oj < race.karts.length; oj++) {
          var oq = race.karts[oj];
          if (oq !== k && !oq.out) { sc2 += Math.min(160, Math.hypot(oq.x - px, oq.y - py)) * 0.5; }
        }
        if (sc2 > bestS) { bestS = sc2; best = [px, py]; }
      }
      k.aiPatrol = best || [tr.px[0], tr.py[0]]; k.aiPatrolT = rand(3, 6);
    }
    gx = k.aiPatrol[0]; gy = k.aiPatrol[1];
  }
  var ang = Math.atan2(gy - k.y, gx - k.x);
  // safety: if the way there (or straight ahead) is a drop, follow the ring
  var danger = false, look = 30 + Math.max(0, k.v) * 0.45;
  var gd = Math.hypot(gx - k.x, gy - k.y);
  var clearWay = function (a, far) {              // floor all the way along a line (kart-wide)
    for (var dd3 = 8; dd3 <= far; dd3 += 6) {
      for (var sd = -7; sd <= 7; sd += 7) {
        var s3 = tr.surface(k.x + Math.cos(a) * dd3 - Math.sin(a) * sd, k.y + Math.sin(a) * dd3 + Math.cos(a) * sd);
        if (s3 !== K_ROAD && s3 !== K_BUMP && s3 !== K_PAD && s3 !== K_RAMP) { return false; }
      }
    }
    return true;
  };
  var dropWay = function (a, far) {              // no DROP along a line (walls don't count: they only bump you)
    for (var dd4 = 8; dd4 <= far; dd4 += 6) {
      for (var sd4 = -6; sd4 <= 6; sd4 += 6) {
        var s4 = tr.surface(k.x + Math.cos(a) * dd4 - Math.sin(a) * sd4, k.y + Math.sin(a) * dd4 + Math.cos(a) * sd4);
        if (s4 !== K_ROAD && s4 !== K_BUMP && s4 !== K_WALL && s4 !== K_PAD && s4 !== K_RAMP) { return false; }
        if (s4 === K_WALL) { return true; }          // (a wall first: nothing to fall off behind it)
      }
    }
    return true;
  };
  if (tr.wallSegs) {                              // arenas: find a way round the walls, pools and drops
    var far3 = Math.min(gd, 34 + Math.max(0, k.v) * 0.4);
    if (!clearWay(ang, Math.min(gd, 90))) {        // no straight run there: follow the floor plan round
      var wp = tr.navNext(k.x, k.y, gx, gy);
      if (wp && wp[2]) { k.aiRamp = wp[2]; k.aiRampT = 1.2; }
      if (wp) { ang = Math.atan2(wp[1] - k.y, wp[0] - k.x); }
      else if (!clearWay(ang, far3)) {
        var side3 = k.aiSide || (Math.random() < 0.5 ? 1 : -1), found = false;
        for (var off = 0.3; off <= 3.1 && !found; off += 0.3) {
          for (var sg3 = 0; sg3 < 2 && !found; sg3++) {
            var a3 = ang + off * (sg3 ? -side3 : side3);
            if (clearWay(a3, Math.max(24, far3 * 0.8))) { ang = a3; found = true; k.aiSide = sg3 ? -side3 : side3; }
          }
        }
      }
    } else { k.aiSide = 0; }
    // not getting anywhere (pinned on a wall, or dithering at an edge): turn to the most open
    // floor - reversing round if it's behind, creeping forward round if the back is blocked too
    k.aiPin = Math.abs(k.v) < 8 && race.time > 0.5 && k.spin <= 0 && !(k.aiEscT > 0) && !c.air ? (k.aiPin || 0) + dt : 0;
    if (k.aiPin > 0.9) {
      var bestD = k.heading, bestR = -1;
      for (var bq = 0; bq < 24; bq++) {
        var ba = bq * TAU / 24, run = 0;
        while (run < 90 && clearWay(ba, run + 10)) { run += 10; }
        if (run > bestR) { bestR = run; bestD = ba; }
      }
      k.aiEscT = 1.4; k.aiEscA = bestD; k.aiPin = 0;
    }
    if (k.aiEscT > 0) {
      k.aiEscT -= dt;
      var ed = wrap(k.aiEscA - k.heading);
      if (Math.abs(ed) < 0.35) { c.gas = true; c.brake = false; c.steer = Math.max(-1, Math.min(1, ed * 3)); if (k.aiEscT < 0.6) { k.aiEscT = 0; } }
      else if (clearWay(k.heading + Math.PI, 16)) { c.gas = false; c.brake = true; c.steer = ed > 0 ? -1 : 1; }   // back round
      else { c.gas = k.v < 10; c.brake = false; c.steer = ed > 0 ? 1 : -1; }                                     // creep round
      return c;
    }
  }
  // taking a ramp: line up behind it, then straight up the middle at full speed (no braking
  // for the drop at the end - that's the point)
  k.aiRampT = (k.aiRampT || 0) - dt;
  var rampRun = false;
  if (k.aiRampT > 0 && k.aiRamp) {
    var RJ = k.aiRamp, RL = tr.jumpLocal(RJ, k.x, k.y);
    if (RL[0] > RJ.len + 30) { k.aiRamp = null; }
    else if (k.z <= 0 && !k.rampOn && Math.hypot(RJ.x - k.x, RJ.y - k.y) > 60) { }   // still on the way there: the floor plan steers
    else {
      rampRun = true;
      var rHd = Math.abs(wrap(Math.atan2(RJ.dy, RJ.dx) - k.heading));
      var onLine = Math.abs(RL[1]) < RJ.w * 0.8, lined = k.z > 0 || k.rampOn || (onLine && rHd < 0.35 && RL[0] > -50);
      var tax, tay;
      if (lined) { tax = RJ.x + RJ.dx * (RJ.len + 20); tay = RJ.y + RJ.dy * (RJ.len + 20); k.aiRampSlow = false; }
      else {                                       // line up first: a run-up spot well behind it, then turn onto the line
        var bk2 = RL[0] > -10 ? 44 : 36;
        tax = RJ.x - RJ.dx * bk2; tay = RJ.y - RJ.dy * bk2;
        if (Math.hypot(tax - k.x, tay - k.y) < 16 || (onLine && RL[0] > -46 && RL[0] < -8)) { tax = RJ.x + RJ.dx * RJ.len; tay = RJ.y + RJ.dy * RJ.len; }
        k.aiRampSlow = true;
      }
      ang = Math.atan2(tay - k.y, tax - k.x);
      if (k.z > 0 || k.rampOn) { k.aiRampT = Math.max(k.aiRampT, 0.5); }
    }
  }
  for (var dd2 = 10; dd2 <= look && !danger && !tr.wallSegs; dd2 += 10) {   // (arenas steer by their floor plan instead)
    var sa = tr.surface(k.x + Math.cos(ang) * dd2, k.y + Math.sin(ang) * dd2),
        sb = tr.surface(k.x + Math.cos(k.heading) * dd2, k.y + Math.sin(k.heading) * dd2);
    if ((sa !== K_ROAD && sa !== K_BUMP && !(tr.wallSegs && sa === K_WALL)) ||
        (sb !== K_ROAD && sb !== K_BUMP && !(tr.wallSegs && sb === K_WALL))) {
      danger = true;
    }
  }
  if (danger) {
    var cur = tr.nearest(k.x, k.y, ((k.absIdx % N) + N) % N), w2 = (cur + (k.lane > 0 ? 18 : -18) + N) % N;
    ang = Math.atan2(tr.py[w2] - k.y, tr.px[w2] - k.x);
  }
  var diff = wrap(ang - k.heading);
  c.steer = Math.max(-1, Math.min(1, diff * 2.5));
  if (Math.abs(diff) > 1.1 && k.v > 55) { c.gas = false; }
  if (k.v > 120) { c.gas = false; }               // arenas are tight
  if (rampRun && !k.aiRampSlow) { c.gas = true; c.brake = false; }   // lined up: floor it
  else if (rampRun) {                             // lining up: easy does it, and turn on the spot if it's close
    var RJ2 = k.aiRamp, RL2 = tr.jumpLocal(RJ2, k.x, k.y), turnHd = Math.abs(wrap(Math.atan2(RJ2.dy, RJ2.dx) - k.heading));
    var closeIn = RL2[0] > -24 && Math.abs(RL2[1]) < RJ2.w + 10;
    if (closeIn && turnHd > 0.3) {               // right at it but pointing wrong: stop and pivot (never roll on crooked)
      if (k.v > 12) { c.gas = false; c.brake = true; }
      else { c.gas = true; c.brake = true; c.burn = true; c.steer = wrap(Math.atan2(RJ2.dy, RJ2.dx) - k.heading) > 0 ? 1 : -1; }
    } else { c.gas = k.v < 45; c.brake = k.v > 70; }
  }
  else if (tr.wallSegs && k.v > 70 && !dropWay(k.heading, 40 + k.v * 0.35)) { c.gas = false; if (k.v > 100) { c.brake = true; } }   // an edge coming up: slow down
  if (danger && Math.abs(diff) > 0.4 && k.v > 35) { c.gas = false; c.brake = true; }
  if (tr.wallSegs && !rampRun && !dropWay(k.heading, 12 + Math.max(0, k.v) * 0.3)) {   // an edge right ahead: ease off while turning away
    if (Math.abs(diff) < 0.5) { c.gas = k.v < 30; if (k.v > 30) { c.brake = true; } }   // already turning clear: creep on
    else if (k.v > 4) { c.gas = false; c.brake = true; }                                   // stop at the edge...
    else if (clearWay(k.heading + Math.PI, 14)) {                                         // ...then back up, turning round
      c.gas = false; c.brake = true; c.steer = -c.steer;
    } else { c.gas = false; }
  }
  // something close by off to the side or behind (an item box, usually): circling round it
  // never gets there - stop and spin round on the spot with a burnout, then go
  var gd2 = Math.hypot(gx - k.x, gy - k.y), gdiff = wrap(Math.atan2(gy - k.y, gx - k.x) - k.heading);
  var gAng = Math.atan2(gy - k.y, gx - k.x);
  if (!danger && !rampRun && k.spin <= 0 && !c.air && gd2 < 50 && (Math.abs(gdiff) > (k.aiBurn ? 0.3 : 1.0)) &&
      (!tr.wallSegs || clearWay(gAng, Math.max(8, gd2 - 4)))) {   // (only with a clear run to it once turned)
    k.aiBurn = true;
    c.gas = true; c.brake = true; c.burn = true; c.steer = gdiff > 0 ? 1 : -1;
  } else { k.aiBurn = false; }
  // items: defending, a draggable one is held out behind as a shield (let go when the
  // shot comes, or straight back at someone right on its tail)
  if (k.held) {
    if (k.aiShield) {
      var Tq = k.aiTarget, bk = 0, fw2 = 0;
      if (Tq) {
        var dq = Math.hypot(Tq.x - k.x, Tq.y - k.y), rq = Math.abs(wrap(Math.atan2(Tq.y - k.y, Tq.x - k.x) - k.heading));
        if (k.aiMode === "attack" && rq < 0.25 && dq < 160 && k.held !== "OIL" && k.held !== "OIL3" && k.held !== "FAKE") { fw2 = 1; }
        else if (rq > 2.7 && dq < 45 && Math.random() < dt * 1.5) { bk = 1; }
      }
      if (fw2 || bk) { k.aiShield = false; k.aiHold = 0; k.aiBack = !!bk; }
      c.itemDown = k.aiShield;
      if (!c.itemDown) { if (k.aiBack) { c.brake = true; } else { c.aimFwd = true; } }
    } else {
      k.aiHold -= dt; c.itemDown = k.aiHold > 0;
      if (!c.itemDown && k.aiBack) { c.brake = true; }
    }
  } else if (k.item && k.roll <= 0 && DRAGGABLE[k.item] && !k.tri && k.aiMode === "defend") {
    c.itemDown = true; k.aiShield = true;           // pick it up and hold it out behind
  } else if (((k.item && k.roll <= 0) || k.tri) && T) {
    var dist = Math.hypot(T.x - k.x, T.y - k.y);
    var rel = Math.abs(wrap(Math.atan2(T.y - k.y, T.x - k.x) - k.heading));
    var it = k.tri || k.item, fire = false, back = false;
    k.itemTimer -= dt;
    var react = Math.random() < dt * 1.2;        // don't fire the instant you line up
    if (it === "RED" || it === "RED3" || it === "BOMB" || it === "SEEK3") {
      if (rel < 0.22 && dist < 170 && react) { fire = true; }
      else if (rel > 2.8 && dist < 70 && react) { fire = true; back = true; }
    } else if (it === "SEEKER") { fire = dist < 300 && react; }
    else if (it === "OIL" || it === "OIL3" || it === "FAKE") {
      if (rel > 2.4 && dist < 120) { fire = true; back = true; }
      else if (k.itemTimer <= 0) { fire = true; back = true; }
    } else if (it === "TURBO" || it === "TURBO3") {   // boosts: ram someone lined up close, or only with a clear run ahead (not off an edge)
      var runway = !tr.wallSegs || dropWay(k.heading, 110);
      if (rel < 0.3 && dist < 110 && runway) { fire = true; }
      else if (k.itemTimer <= 0 && runway && Math.abs(c.steer) < 0.4) { fire = true; }
    } else if (k.itemTimer <= 0) { fire = true; }
    if (k.itemTimer <= 0) { k.itemTimer = rand(2, 5); }
    if (fire) {
      c.itemDown = true; k.aiHold = 0; k.aiBack = back;
      if (back) { c.brake = true; } else { c.aimFwd = true; }
    }
  }
  return c;
}

// is the kart's body (an oval round it, a bit longer than wide; grow = extra
// margin) clear of walls if it stood at (px, py)?
Kart.prototype.bodyFree = function (tr, px, py, grow) {
  var sz = this.cls.size, RX = 4.6 * sz + grow, RY = 3.4 * sz + grow, c = Math.cos(this.heading), s = Math.sin(this.heading);   // (same body as the wall hits: the kart as drawn)
  for (var q = 0; q < 10; q++) {
    var a = q * TAU / 10, lx = Math.cos(a) * RX, ly = Math.sin(a) * RY;
    if (tr.surface(px + c * lx - s * ly, py + s * lx + c * ly) === K_WALL) { return false; }
  }
  return true;
};
// which way is "off the wall" here: back towards the middle of this bit of road
Kart.prototype.wallNormal = function (tr) {
  var wi = tr.nearest(this.x, this.y, ((this.absIdx % tr.N) + tr.N) % tr.N);
  var dx = tr.px[wi] - this.x, dy = tr.py[wi] - this.y, l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
