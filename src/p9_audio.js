// ---------------------------------------------------------------- sound
// Web Audio. Browsers only allow sound after the player presses something,
// so everything starts on the first key / click / tap / controller button.
// M = mute.
var Sfx = (function () {
  var ctx = null, bufs = {}, master, musicBus, sfxBus, musicUser, sfxUser, muted = false;
  function setVolumes(m, s) {
    if (!ctx) { return; }
    musicUser.gain.value = m * m; sfxUser.gain.value = s * s;   // squared feels more even
  }
  var music = null, musicName = null, wantMusic = null, musicRate = 1;
  var engines = [], introDone = false, introUntil = 0;
  // menu.mp3 = 0.25 s lead-in + a 16.5 s loop + 0.25 s tail, so it never
  // reaches the original song's fade-out
  var LOOPS = { menu: [0.25, 0.25 + 16.5], sparks: [0.25, 3.25], screech: [0.25, 3.25],
                engine: [0.1, 2.6128], idle: [0.1, 3.1766], alarm: [0.03, 3.75],
                buzz: [0.1, 3.1], shock: [0.1, 3.1] };
  // these loops replay their opening (the skid's bite) each time they start up
  var ATTACK = { screech: true };
  var loops = {};
  // per-sound loudness and, for the 2-in-1 file, which part to play
  var MIX = { buzz: 0.55, shock: 0.5, alarm: 0.45, cometgo: 0.9, a10: 0.85, star: 0.8, lap2: 0.8, cometspin: 0.9, win: 0.5, hover: 0.5, select: 0.7, whoosh: 0.75, glass: 0.7, idle: 0.40, sparks: 0.55, screech: 0.22, hop: 0.6, thud: 0.9, splash: 0.85, ready: 0.6, menu: 0.3, race: 0.26, intro: 0.9, races: 0.8, finallap: 0.8,
              lose: 0.8, achieve: 0.8, pass: 0.7, splat: 0.9, count: 0.8,
              hititem: 0.75, boom: 1.0, engine: 0.28, roll: 0.42,
              impact: 0.9, leaves: 0.75, metal: 0.6 };
  // each track's own song (in music/ next to the page; fetched when you race it)
  // [loopStart, loopEnd] in seconds; *_c = the faster final-lap version
  var SONG_LOOPS = { meadow: [0.3, 96.3], meadow_c: [0.3, 88.0714], frost: [49.025, 85.02], neon: [0.3, 99.6103], neon_c: [0.3, 90.3], sky: [0.3, 116.6637], sky_c: [0.3, 106.9667], lava: [0.3, 128.3], lava_c: [0.3, 117.6333], coral: [49.2, 145.52], crystal: [28.434, 180.42], autumn: [0.3, 80.3], autumn_c: [0.3, 71.4111], cherry: [0.3, 103.1571], cherry_c: [0.3, 93.2032], jungle: [0.3, 86.0143], jungle_c: [0.3, 77.7194], moon: [0.3, 117.1695], rainy: [3.14, 27.14], fig8: [0.3, 89.4429], fig8_c: [0.3, 80.8161], derby: [0.3, 86.1182], derby_c: [0.3, 78.9667], ghost: [0.3, 91.5], ghost_c: [0.3, 93.9] };
  LOOPS.menu = [1.3, 122.4952];               // the menu song plays all the way through, then round
  for (var sk in SONG_LOOPS) { LOOPS['music/' + sk] = SONG_LOOPS[sk]; MIX['music/' + sk] = 0.31; }
  function decode(name) {
    if (!SFX_DATA[name]) {                    // website build: big files sit next to the page
      if (window.fetch) {
        fetch(name + ".mp3").then(function (r) { if (!r.ok) { throw 0; } return r.arrayBuffer(); }).then(function (buf) {
          var p = ctx.decodeAudioData(buf, function (b) {
            bufs[name] = b;
            if (wantMusic === name) { startMusic(name); }
          }, function () { });
          if (p && p.catch) { p.catch(function () { failed[name] = true; }); }
        }).catch(function () { failed[name] = true; });
      }
      return;
    }
    var bin = atob(SFX_DATA[name]), ab = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { ab[i] = bin.charCodeAt(i); }
    var ok = function (b) {
      bufs[name] = b;
      if (wantMusic === name) { startMusic(name); }
    };
    try {
      var p = ctx.decodeAudioData(ab.buffer, ok, function () { });
      if (p && p.catch) { p.catch(function () { }); }
    } catch (e) { }
  }
  // Sounds are unpacked a few at a time (not all on the first tap, which
  // froze the game for a moment), and the audio engine is set up as soon as
  // the page loads; a tap only has to switch it on.
  var decodeQueue = [];
  function pumpDecode() {
    if (!decodeQueue.length) { return; }
    decode(decodeQueue.shift());
    setTimeout(pumpDecode, 30);
  }
  function setup() {
    if (ctx) { return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { return; }
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain(); master.connect(ctx.destination);
    musicUser = ctx.createGain(); musicUser.connect(master);
    sfxUser = ctx.createGain(); sfxUser.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(musicUser);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.65; sfxBus.connect(sfxUser);
    setVolumes(Settings.get("music", 1), Settings.get("sfx", 1));
    decodeQueue = ["intro", "hover", "select", "win", "buzz", "shock", "alarm", "cometgo", "a10", "star", "lap2", "cometspin", "menu", "ready", "count", "idle", "glass", "whoosh", "hop", "thud", "screech", "sparks", "splash", "engine", "splat", "pass", "hititem", "boom",
       "finallap", "achieve", "lose", "races", "race", "roll", "impact", "leaves", "metal"];
    setTimeout(pumpDecode, 0);
  }
  setTimeout(setup, 50);
  // Only one copy of the game makes sound. A hidden page (in the background,
  // another tab, a home-screen app you switched away from) goes quiet, and
  // if two copies are open, the one you last touched wins.
  var me = Math.random(), yielded = false, bc = null;
  try {
    bc = new BroadcastChannel("pixel-kart-audio");
    bc.onmessage = function (e) {
      if (e.data && e.data.hi !== undefined && e.data.hi !== me && ctx) {
        yielded = true;
        try { ctx.suspend(); } catch (x) { }
      }
    };
  } catch (e) { bc = null; }
  function claim() { if (bc) { try { bc.postMessage({ hi: me }); } catch (e) { } } }
  document.addEventListener("visibilitychange", function () {
    if (!ctx) { return; }
    if (document.hidden) { try { ctx.suspend(); } catch (e) { } }
    else if (!yielded) { try { ctx.resume(); } catch (e) { } claim(); }
  });
  // Switching the audio on can be slow on iPhones (and inside some apps it
  // never sticks), so don't retry it on every single tap: at most once every
  // 2 seconds, and give up after a handful of tries.
  var lastTry = -1e9, tries = 0;
  function unlock() {
    if (yielded && ctx) {                    // another copy had the sound: take it back
      yielded = false; claim();
      try { ctx.resume(); } catch (e) { }
      return;
    }
    if (ctx && ctx.state === "running") { return; }   // already on: nothing to do
    claim();
    var now = Date.now();
    if (now - lastTry < 2000 || tries >= 6) { return; }
    lastTry = now; tries++;
    setup();
    if (!ctx) { return; }
    try { ctx.resume(); } catch (e) { }
    try {                                    // iPhones: a silent blip inside the tap really wakes it
      var sb = ctx.createBuffer(1, 1, 22050), ss = ctx.createBufferSource();
      ss.buffer = sb; ss.connect(ctx.destination); ss.start(0);
    } catch (e) { }
  }
  var JINGLE = { win: 1, achieve: 1, lose: 1 };
  function play(name, o) {
    o = o || {};
    if (!ctx || !bufs[name] || muted) { return null; }
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufs[name];
    src.playbackRate.value = o.rate || 1;
    g.gain.value = (o.vol === undefined ? 1 : o.vol) * (MIX[name] || 1);
    if (JINGLE[name]) { g.gain.value *= 0.65; g.connect(musicUser); }   // victory / placing jingles: the MUSIC volume
    else { g.connect(sfxBus); }
    src.connect(g);
    var when = ctx.currentTime + (o.delay || 0);
    if (o.dur) { src.start(when, o.offset || 0, o.dur); } else { src.start(when, o.offset || 0); }
    if (o.fadeOut) {                         // soften the tail of a cut clip
      var end = when + (o.dur || src.buffer.duration) / (o.rate || 1);
      g.gain.setValueAtTime(g.gain.value, end - o.fadeOut);
      g.gain.linearRampToValueAtTime(0, end);
    }
    return src;
  }
  // item roulette: the blips play while it spins; when your item lands the
  // spin is cut and the last 4 blips ("got it!") play
  var ROLL_GOT = 2.36, ROLL_RATE = 1.19, rolls = {};   // pitched up 3 semitones
  function rollStop(p, fade) {
    var r = rolls[p];
    if (!r) { return; }
    var t = ctx.currentTime;
    r.g.gain.setTargetAtTime(0, t, fade || 0.01);
    try { r.src.stop(t + 0.08); } catch (e) { }
    rolls[p] = null;
  }
  function rollStart(p) {
    if (!ctx || !bufs.roll || muted) { return; }
    rollStop(p);
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufs.roll; g.gain.value = MIX.roll; src.playbackRate.value = ROLL_RATE;
    src.connect(g); g.connect(sfxBus);
    src.start(ctx.currentTime, 0, ROLL_GOT - 0.03);
    rolls[p] = { src: src, g: g };
  }
  function rollGot(p) {
    if (!ctx || !bufs.roll) { return; }
    rollStop(p);
    play("roll", { offset: ROLL_GOT, rate: ROLL_RATE });
  }
  var musicPos = {};                        // where each song was left off
  function stopMusic(fade) {
    if (!music) { return; }
    var m = music, t = ctx.currentTime;
    var lp = m.loop, p = m.off + (t - m.t0) * m.rate;
    if (p > lp[1]) { p = lp[0] + (p - lp[0]) % (lp[1] - lp[0]); }
    musicPos[musicName] = p;
    m.g.gain.cancelScheduledValues(t);
    m.g.gain.setValueAtTime(m.g.gain.value, t);
    m.g.gain.linearRampToValueAtTime(0, t + fade);
    try { m.src.stop(t + fade + 0.05); } catch (e) { }
    music = null; musicName = null;
  }
  function startMusic(name) {
    if (!bufs[name]) { return; }
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufs[name]; src.loop = true;
    var lp = LOOPS[name] || [0.03, src.buffer.duration - 0.03];  // musical loop / skip mp3 padding
    src.loopStart = lp[0]; src.loopEnd = lp[1];
    var rate = name === "race" || (song && name === song.main) ? musicRate : 1;   // (final-lap versions are already faster)
    src.playbackRate.value = rate;
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(MIX[name], ctx.currentTime + 0.6);
    src.connect(g); g.connect(musicBus);
    var off = musicPos[name] || 0;           // carry on where it was left (after a pause)
    src.start(0, off);
    music = { src: src, g: g, t0: ctx.currentTime, off: off, rate: rate, loop: lp };
    musicName = name;
  }
  var song = null, finalLap = false, asked = {}, failed = {};
  function need(n) { if (ctx && !bufs[n] && !asked[n]) { asked[n] = true; decode(n); } }
  // a race starts: which song goes with this track (null = the usual race song)
  function raceSong(key) {
    finalLap = false;
    song = key && SONG_LOOPS[key] ? { main: "music/" + key, fin: SONG_LOOPS[key + "_c"] ? "music/" + key + "_c" : null } : null;
    if (song) { musicPos[song.main] = 0; if (song.fin) { musicPos[song.fin] = 0; } need(song.main); if (song.fin) { need(song.fin); } }
  }
  function isRaceSong(n) { return n === "race" || (song && (n === song.main || n === song.fin)); }
  // "race" -> this track's song (its final-lap version on the last lap); while
  // it's still downloading, nothing; if it can't be had, the usual race song
  function resolve(name) {
    if (name !== "race" || !song) { return name; }
    var n = finalLap && song.fin ? song.fin : song.main;
    if (bufs[n]) { return n; }
    if (n === song.fin && bufs[song.main]) { return song.main; }
    if (failed[n] || failed[song.main]) { return "race"; }
    return null;
  }
  // called every frame with the music the screen wants
  function setMusic(name) {
    if (!ctx) { return; }
    if (!introDone) { return; }              // the boot screen plays the fly-by first
    if (ctx.currentTime < introUntil) { return; }
    if (ctx.currentTime < musicHold && (name === "race" || winSrc)) { name = null; }   // jingle / win song still playing
    if (winSrc && ctx.currentTime >= musicHold) { winSrc = null; }
    name = resolve(name);
    if (name === musicName) { return; }
    wantMusic = name;
    stopMusic(0.5);
    if (name) { startMusic(name); }
  }
  // boot screen: the motorcycle fly-by. True once it has played.
  function flyby() {
    if (introDone) { return true; }
    if (!ctx || ctx.state !== "running" || !bufs.intro) { return false; }
    introDone = true;
    play("intro");
    introUntil = ctx.currentTime + 2.3;
    return true;
  }
  function skipFlyby() { introDone = true; }     // no sound possible: just go on
  function setMusicRate(r) {                 // final lap: a little faster
    musicRate = r;
    if (music && (musicName === "race" || (song && musicName === song.main))) {
      var t = ctx.currentTime;
      music.off = music.off + (t - music.t0) * music.rate; music.t0 = t; music.rate = r;
      music.src.playbackRate.setTargetAtTime(r, t, 0.4);
    }
  }
  // new lap: final lap = race music stops, the jingle plays out, then the
  // song comes back a little faster. Lap 2 = same jingle, lower, music dipped.
  var musicHold = 0, winSrc = null;
  // finished 1st: the race music stops, the win song plays all the way
  // through, and only then does the menu music start
  function winSong() {
    if (!ctx || !bufs.win) { return; }
    stopMusic(0.3);
    winSrc = play("win", { delay: 0.3 });
    musicHold = ctx.currentTime + 0.3 + bufs.win.duration;
  }
  function lapSound(final) {
    if (!ctx) { return; }
    var t = ctx.currentTime;
    if (final) {
      if (isRaceSong(musicName)) { stopMusic(0.25); }
      play("finallap");                      // NateDrew's final-lap jingle (3.6 s)
      finalLap = true;
      musicRate = song && song.fin ? 1 : 1.06;     // a final-lap version, or the same song a bit faster
      musicHold = t + 3.5;                   // the song comes back as the jingle ends
    } else {
      play("lap2");                          // NateDrew's lap-2 jingle (4.7 s); the song ducks under it
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setValueAtTime(musicBus.gain.value, t);
      musicBus.gain.linearRampToValueAtTime(0.35, t + 0.25);
      musicBus.gain.setValueAtTime(0.35, t + 4.1);
      musicBus.gain.linearRampToValueAtTime(1, t + 4.8);
    }
  }
  // star power: NateDrew's star tune plays over a ducked song while your star
  // lasts, then fades out (on(false) when it ends)
  var starSrc = null, starGain = null;
  function starPower(on) {
    if (!ctx || !musicBus) { return; }
    var t = ctx.currentTime;
    if (on && !starSrc && bufs.star && !muted) {
      starSrc = ctx.createBufferSource(); starGain = ctx.createGain();
      starSrc.buffer = bufs.star; starGain.gain.value = MIX.star;
      starSrc.connect(starGain); starGain.connect(sfxBus); starSrc.start(t);
      var done = starSrc;
      starSrc.onended = function () { if (starSrc === done) { starSrc = null; } };
      musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t);
      musicBus.gain.linearRampToValueAtTime(0.25, t + 0.2);
    } else if (!on && starSrc) {
      var s0 = starSrc, g0 = starGain; starSrc = null;
      g0.gain.cancelScheduledValues(t); g0.gain.setValueAtTime(g0.gain.value, t); g0.gain.linearRampToValueAtTime(0, t + 0.5);
      try { s0.stop(t + 0.55); } catch (e) { }
      musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t);
      musicBus.gain.linearRampToValueAtTime(1, t + 0.8);
    }
  }
  function restartSong(name) {
    starPower(false);
    musicPos[name] = 0; musicHold = 0; musicRate = 1;
    if (winSrc) { try { winSrc.stop(); } catch (e) { } winSrc = null; }   // racing again
    if (musicBus) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.value = 1; }
  }  // a new race starts its song from the top
  // engine for player i: speed 0..1 (and more when boosting), on = racing.
  // Two loops crossfade: the idle engine at a standstill / low speed, and the
  // chainsaw drive sound as you pick up speed. Both pitch up with speed.
  function engineLoop(name) {
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufs[name]; src.loop = true;
    var lp = LOOPS[name];
    src.loopStart = lp[0]; src.loopEnd = lp[1];
    g.gain.value = 0;
    src.connect(g); g.connect(sfxBus);
    src.start(0, lp[0] + Math.random() * (lp[1] - lp[0]));
    return { src: src, g: g };
  }
  // Engine: your loop (made in Loop Maker: 4.797s-7.481s of your clip,
  // 171ms crossfade), pitched up with speed. Your idle loop and the engine
  // both play all the time at matched levels (no fading).
  // i = 0/1: the players. 2+ = nearby CPUs (vol = how close, pitch = their
  // own engine note; no idle layer for them)
  function engine(i, speed, on, vol, pitch) {
    if (!ctx || !bufs.engine) { return; }
    var e = engines[i];
    if (!e) {
      e = engines[i] = { drive: engineLoop("engine") };
      if (bufs.idle && i < 4) { e.idle = engineLoop("idle"); }   // players' karts idle too
    }
    if (vol === undefined) { vol = 1; }
    if (!pitch) { pitch = 1; }
    var now = ctx.currentTime, s = Math.max(0, speed);
    var live = on && !muted ? vol : 0;
    var mu = Math.max(0, Math.min(1, (s - 0.05) / 0.6)), mix = mu * mu * (3 - 2 * mu);
    if (e.idle) {
      // no fade: the idle plays at the same level as the engine the whole time
      e.idle.g.gain.setTargetAtTime(live * MIX.idle, now, 0.15);
      e.idle.src.playbackRate.setTargetAtTime(0.9 + 0.8 * s, now, 0.06);
    }
    e.drive.g.gain.setTargetAtTime(live * MIX.engine, now, 0.15);   // steady level, no fade
    // above normal top speed (boosts) the pitch only creeps up a little
    var sc = s <= 1 ? s : 1 + Math.min(0.5, s - 1) * 0.25;
    e.drive.src.playbackRate.setTargetAtTime((0.62 + 0.6 * sc) * pitch, now, 0.06);
  }
  // a looping sound (drift skid, spark crackle) faded to vol, at rate
  function loop(id, name, vol, rate) {
    if (!ctx || !bufs[name]) { return; }
    var L = loops[id];
    if (L && ATTACK[name] && vol > 0 && L.vol <= 0) {     // starting again: fresh attack
      try { L.src.stop(); } catch (e) { }
      L = loops[id] = null;
    }
    if (!L) {
      if (vol <= 0) { return; }
      var src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = bufs[name]; src.loop = true;
      var lp = LOOPS[name];
      if (lp) { src.loopStart = lp[0]; src.loopEnd = lp[1]; }
      g.gain.value = 0;
      src.connect(g); g.connect(sfxBus);
      src.start(0, lp && !ATTACK[name] ? lp[0] : 0);
      L = loops[id] = { src: src, g: g, vol: 0 };
      if (ATTACK[name]) { g.gain.value = vol * (MIX[name] || 1); }   // no fade-in on the bite
    }
    L.vol = vol;
    var t = ctx.currentTime;
    L.g.gain.setTargetAtTime(muted ? 0 : vol * (MIX[name] || 1), t, 0.05);
    L.src.playbackRate.setTargetAtTime(rate || 1, t, 0.05);
  }
  // little two-note chime for a coin (made on the fly, no file)
  function coin(n) {               // n = coins you now have: each one a step higher
    if (!ctx || muted) { return; }
    var t = ctx.currentTime, up = Math.pow(2, Math.max(0, (n || 1) - 1) / 12);   // a semitone per coin
    [988, 1319].forEach(function (f, n) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = f * up;
      g.gain.setValueAtTime(0, t + n * 0.07);
      g.gain.linearRampToValueAtTime(0.09, t + n * 0.07 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + n * 0.07 + (n ? 0.22 : 0.08));
      o.connect(g); g.connect(sfxBus);
      o.start(t + n * 0.07); o.stop(t + n * 0.07 + 0.25);
    });
  }
  // a stuck trick: a bright rising sparkle of notes, with a shimmer on top
  function chime(step) {             // step 1, 2, 3...: each trick in a row two notes higher
    if (!ctx || muted) { return; }
    var t = ctx.currentTime, up = Math.pow(2, Math.min(12, ((step || 1) - 1) * 4) / 12);
    [1047, 1319, 1568, 2093, 2637].forEach(function (f, n) {
      f *= up;
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), at = t + n * 0.055;
      o.type = "triangle"; o.frequency.value = f;
      o2.type = "square"; o2.frequency.value = f * 2.003;           // a thin glassy edge
      var g2 = ctx.createGain(); g2.gain.value = 0.18;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(n === 4 ? 0.11 : 0.08, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, at + (n === 4 ? 0.55 : 0.2));
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(sfxBus);
      o.start(at); o2.start(at); o.stop(at + 0.6); o2.stop(at + 0.6);
    });
  }
  // crossing the line for the last time: a bright fanfare stab and a cheer
  function finishLine() {
    if (!ctx || muted) { return; }
    var t = ctx.currentTime;
    [[784, 0], [1047, 0.09], [1319, 0.18], [1568, 0.27], [2093, 0.27]].forEach(function (nf) {
      var o = ctx.createOscillator(), g = ctx.createGain(), at = t + nf[1], long = nf[1] > 0.2;
      o.type = "square"; o.frequency.value = nf[0];
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.07, at + 0.01);
      g.gain.setValueAtTime(0.07, at + (long ? 0.35 : 0.07));
      g.gain.exponentialRampToValueAtTime(0.001, at + (long ? 0.9 : 0.12));
      o.connect(g); g.connect(sfxBus); o.start(at); o.stop(at + 1);
    });
    // the crowd: filtered noise swelling up and away
    var n = Math.floor(ctx.sampleRate * 1.6), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) { d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900)); }
    var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gn = ctx.createGain();
    src.buffer = b; bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.7;
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.16, t + 0.25); gn.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    src.connect(bp); bp.connect(gn); gn.connect(sfxBus); src.start(t); src.stop(t + 1.6);
  }
  // kart horn: two reedy notes together, lower for heavier karts
  function honk(pitch, vol) {
    if (!ctx || muted || !(vol > 0.02) || !isFinite(pitch)) { return; }
    var t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1800;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11 * vol, t + 0.015);
    g.gain.setValueAtTime(0.11 * vol, t + 0.16);
    g.gain.linearRampToValueAtTime(0, t + 0.24);
    lp.connect(g); g.connect(sfxBus);
    [415, 523].forEach(function (f) {
      var o = ctx.createOscillator();
      o.type = "sawtooth"; o.frequency.value = f * pitch;
      o.connect(lp); o.start(t); o.stop(t + 0.26);
    });
  }
  function setPan(i, p) { if (engines[i] && engines[i].pan) { engines[i].pan.pan.value = p; } }
  function toggleMute() {
    muted = !muted;
    if (master) { master.gain.value = muted ? 0 : 1; }
    return muted;
  }
  return { unlock: unlock, play: play, flyby: flyby, skipFlyby: skipFlyby, setMusic: setMusic, setMusicRate: setMusicRate, raceSong: raceSong,
           engine: engine, loop: loop, setPan: setPan, restartSong: restartSong, lapSound: lapSound, starPower: starPower, winSong: winSong, setVolumes: setVolumes, coin: coin, chime: chime, finishLine: finishLine, honk: honk, rollStart: rollStart, rollGot: rollGot, rollStop: rollStop,
           status: function () { return { tries: tries, ctx: ctx ? ctx.state : "none", loaded: Object.keys(bufs).length, music: musicName, win: !!winSrc,
             hold: ctx ? Math.max(0, musicHold - ctx.currentTime) : 0 }; }, toggleMute: toggleMute,
           isMuted: function () { return muted; },
           ready: function () { return !!ctx; } };
})();

// ---- race events -> sounds (only what matters to a human player)
var RACE_MILESTONES = [1, 5, 10, 25, 50, 100, 250, 500, 1000];
function raceCountUp() {                     // total races finished, kept on this device
  var n = 0;
  try { n = (parseInt(localStorage.getItem("pkgp_races"), 10) || 0) + 1;
        localStorage.setItem("pkgp_races", String(n)); }
  catch (e) { n = (window.__pkRaces || 0) + 1; window.__pkRaces = n; }
  return n;
}
// how loud something at (x,y) is for the nearest player
Race.prototype.near = function (x, y) {
  var best = 1e9, LS = this.listener ? [this.listener] : this.humans;   // (demo / replay: the kart being watched)
  for (var i = 0; i < LS.length; i++) {
    var h = LS[i];
    best = Math.min(best, Math.hypot(h.x - x, h.y - y));
  }
  return Math.max(0, 1 - best / 350);
};
Race.prototype.sound = function (name, x, y, o) {
  if (this.quiet) { return null; }
  var v = x === undefined ? 1 : this.near(x, y);
  if (v <= 0.02) { return; }
  o = o || {};
  o.vol = (o.vol === undefined ? 1 : o.vol) * v;
  Sfx.play(name, o);
};
// passing: first half of the "pass" clip = you passed someone,
// second half = someone passed you
// falling into water or lava: a splash (a bit deeper for lava)
var raceSplash0 = Race.prototype.splash;
Race.prototype.splash = function (x, y) {
  var st = this.track.theme.voidStyle;
  if (isLiquid(st)) {
    this.sound("splash", x, y, { rate: st === "lava" ? 0.8 : 1 });
  }
  return raceSplash0.call(this, x, y);
};
Race.prototype.passSounds = function (dt) {
  if (this.demo) { return; }
  if (this.state !== "race" || this.mode === "tt" || this.mode === "battle" || this.time < 2) {
    return;
  }
  for (var i = 0; i < this.humans.length; i++) {
    var h = this.humans[i], r = this.ranked.indexOf(h);
    h.passCool = Math.max(0, (h.passCool || 0) - dt);
    if (h.lastRank !== undefined && r !== h.lastRank && !h.finished && h.passCool <= 0) {
      if (r < h.lastRank) { Sfx.play("pass", { offset: 0, dur: 1.6, fadeOut: 0.4 }); }
      else {
        Sfx.play("pass", { offset: 2.0, dur: 1.7, fadeOut: 0.4 });
        var by = this.ranked[r - 1];                         // whoever just went by you might say something
        if (by && Math.hypot(by.x - h.x, by.y - h.y) < 70) { this.cpuSay(by, "pass", 0.55); }
      }
      h.passCool = 0.7;
    }
    h.lastRank = r;
  }
};
