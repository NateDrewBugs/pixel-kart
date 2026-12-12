// ================================================================ online
// Room-code multiplayer: one phone/PC HOSTS (it runs the race), up to three
// friends JOIN with the 4-letter code. Devices find each other through the
// free PeerJS matchmaking service, then talk directly (WebRTC). The host
// sends what's happening 20 times a second; friends send their controls.
var NET_TEST = /[?&]nettest/.test(location.search);    // tests: tabs talk on this computer
var NET_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";            // no I / O (look like 1 / 0)
var NET_PREFIX = "pixelkartgp-";
var NET_SNAP = 0.05;                                     // seconds between updates

// ---- stand-in for PeerJS, for testing in two tabs of one browser
function LoopPeer(id) {
  var self = this;
  this.id = id || "anon" + Math.random().toString(36).slice(2, 9);
  this.h = {}; this.conns = {};
  this.bc = new BroadcastChannel("pkgp-loop");
  this.bc.onmessage = function (e) {
    var m = e.data, c;
    if (m.k === "taken!" && m.to === self.id && m.from === self.id) { self.clash = true; return; }
    if (m.to !== self.id || self.dead) { return; }
    if (m.k === "taken?") { if (!self.claiming) { self.bc.postMessage({ to: self.id, from: self.id, k: "taken!" }); } return; }
    if (m.k === "open?") {
      c = new LoopConn(self, m.from, m.cid); self.conns[m.cid] = c;
      self.bc.postMessage({ to: m.from, from: self.id, cid: m.cid, k: "open!" });
      self.emit("connection", c);
      setTimeout(function () { c.emit("open"); }, 0);
    } else if (m.k === "open!") { c = self.conns[m.cid]; if (c) { c.emit("open"); } }
    else if (m.k === "data") { c = self.conns[m.cid]; if (c) { c.emit("data", m.d); } }
    else if (m.k === "close") { c = self.conns[m.cid]; if (c) { delete self.conns[m.cid]; c.emit("close"); } }
  };
  if (id) {                                          // like the real server: an id can only be taken once
    this.bc.postMessage({ to: id, from: "?", k: "taken?" });
    this.claiming = true;
    setTimeout(function () {
      if (self.dead) { return; }
      self.claiming = false;
      if (self.clash) { self.dead = true; self.emit("error", { type: "unavailable-id" }); } else { self.emit("open", self.id); }
    }, 200);
  } else { setTimeout(function () { self.emit("open", self.id); }, 10); }
}
LoopPeer.prototype.on = function (n, f) { this.h[n] = f; };
LoopPeer.prototype.emit = function (n, a) { if (this.h[n]) { this.h[n](a); } };
LoopPeer.prototype.connect = function (to) {
  var cid = Math.random().toString(36).slice(2), c = new LoopConn(this, to, cid), me = this;
  this.conns[cid] = c;
  this.bc.postMessage({ to: to, from: this.id, cid: cid, k: "open?" });
  setTimeout(function () { if (!c.opened) { me.emit("error", { type: "peer-unavailable" }); } }, 1500);
  return c;
};
LoopPeer.prototype.destroy = function () {
  this.dead = true;
  for (var k in this.conns) { this.conns[k].close(); }
  try { this.bc.close(); } catch (e) { }
};
function LoopConn(peer, to, cid) { this.peer = peer; this.to = to; this.cid = cid; this.h = {}; this.open = false; }
LoopConn.prototype.on = function (n, f) { this.h[n] = f; };
LoopConn.prototype.emit = function (n, a) {
  if (n === "open") { this.opened = this.open = true; }
  if (this.h[n]) { this.h[n](a); }
};
var NET_LAG = +((/[?&]lag=(\d+)/.exec(location.search) || [])[1] || 0);   // tests: pretend the internet is slow
LoopConn.prototype.send = function (d) {
  var self = this, m = { to: this.to, from: this.peer.id, cid: this.cid, k: "data", d: d };
  if (NET_LAG) { setTimeout(function () { try { self.peer.bc.postMessage(m); } catch (e) { } }, NET_LAG * (0.8 + Math.random() * 0.4)); return; }
  try { this.peer.bc.postMessage(m); } catch (e) { }
};
LoopConn.prototype.close = function () {
  try { this.peer.bc.postMessage({ to: this.to, from: this.peer.id, cid: this.cid, k: "close" }); } catch (e) { }
  delete this.peer.conns[this.cid]; this.open = false;
};

// ---- the connection
var Net = { role: null, code: "", peer: null, conn: null, clients: [], me: 0,
            lobby: [], status: "", err: "", snapT: 0, inT: 0, lastIn: "", sent: 0, full: 0 };
// ICE servers: how two players' phones find a way through to each other.
// STUN is enough when at least one side's router is friendly (same Wi-Fi,
// most home Wi-Fi). Phones on mobile data or strict routers can't reach each
// other directly at all, so the game has to relay through a TURN server.
// PeerJS's own free TURN is used as a fallback, but it's unreliable: for
// solid play across networks, put a free Metered "Open Relay" key here
// (sign up at metered.ca: 20 GB a month free) - TURN_APP is the app name in
// your Metered address (NAME.metered.live).
var TURN_KEY = "", TURN_APP = "";
var NET_ICE = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
  { urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp" }
];
var netIceState = 0;                      // 0 not asked, 1 asking, 2 done
function netLoadIce(cb) {
  if (netIceState === 2 || !TURN_KEY || !TURN_APP || !window.fetch) { netIceState = 2; cb(); return; }
  var done = false, fin = function () { if (!done) { done = true; netIceState = 2; cb(); } };
  netIceState = 1;
  try {
    fetch("https://" + TURN_APP + ".metered.live/api/v1/turn/credentials?apiKey=" + encodeURIComponent(TURN_KEY))
      .then(function (r) { return r.json(); })
      .then(function (list) { if (Array.isArray(list) && list.length) { NET_ICE = list.concat(NET_ICE); } fin(); })
      .catch(fin);
  } catch (e) { fin(); }
  setTimeout(fin, 4000);                  // never hold up the lobby for long
}
function netLoadLib(cb) {
  if (NET_TEST) { cb(true); return; }
  if (window.Peer) { netLoadIce(function () { cb(true); }); return; }
  var s = document.createElement("script");
  s.src = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
  s.onload = function () { netLoadIce(function () { cb(!!window.Peer); }); };
  s.onerror = function () { cb(false); };
  document.head.appendChild(s);
}
function netPeer(id) {
  if (NET_TEST) { return new LoopPeer(id); }
  var opt = { debug: 0, config: { iceServers: NET_ICE, sdpSemantics: "unified-plan" } };
  return id ? new window.Peer(id, opt) : new window.Peer(opt);
}
function netCode() {
  var c = "";
  for (var i = 0; i < 4; i++) { c += NET_LETTERS.charAt(Math.floor(Math.random() * NET_LETTERS.length)); }
  return c;
}
Net.reset = function () {
  try { if (Net.conn) { Net.conn.close(); } } catch (e) { }
  Net.clients.forEach(function (c) { try { c.conn.close(); } catch (e) { } });
  try { if (Net.peer) { Net.peer.destroy(); } } catch (e) { }
  Net.role = null; Net.peer = null; Net.conn = null; Net.clients = []; Net.lobby = [];
  Net.status = ""; Net.code = "";
};
Net.send = function (conn, m) { try { if (conn && conn.open !== false) { conn.send(m); } } catch (e) { } };
Net.toAll = function (m) { Net.clients.forEach(function (c) { Net.send(c.conn, m); }); };
// for the constant stream (pictures of the race, where my kart is): if the
// line's backed up, skip this one - the next is newer anyway. Queuing them is
// what makes a slow connection fall further and further behind.
Net.sendFast = function (conn, m) {
  var dc = conn && conn.dataChannel;
  if (dc && dc.bufferedAmount > 24000) { Net.dropped = (Net.dropped || 0) + 1; return false; }
  Net.send(conn, m); return true;
};

// HOST: make a room
Net.host = function (game) {
  Net.reset(); Net.err = ""; Net.role = "host"; Net.status = "MAKING A ROOM...";
  netLoadLib(function (ok) {
    if (!ok) { Net.fail("COULDN'T REACH THE ONLINE SERVICE"); return; }
    var tries = 0;
    (function attempt() {
      Net.code = netCode();
      var p;
      try { p = netPeer(NET_PREFIX + Net.code); } catch (e) { Net.fail("ONLINE PLAY NOT SUPPORTED HERE"); return; }
      Net.peer = p;
      p.on("open", function () { Net.status = "ROOM READY"; Net.hostLobby(game); });
      // lost the matchmaking link (phone napped, network blip): get it back so friends can still find the room
      p.on("disconnected", function () { setTimeout(function () { try { if (Net.peer === p && !p.destroyed) { p.reconnect(); } } catch (e) { } }, 800); });
      p.on("error", function (e) {
        if (e && e.type === "unavailable-id" && tries++ < 5) { try { p.destroy(); } catch (er) { } attempt(); return; }
        if (Net.role === "host" && !Net.clients.length) { Net.fail("ONLINE ERROR: " + ((e && e.type) || "?").toUpperCase()); }
      });
      p.on("connection", function (conn) {
        conn.on("open", function () {
          if (Net.clients.length >= 3) { Net.send(conn, { t: "full" }); setTimeout(function () { conn.close(); }, 300); return; }
          var cl = { conn: conn, ri: -1, ctrl: new Controls(), idx: 0 };
          Net.clients.push(cl);
          conn.on("data", function (m) { Net.hostGot(game, cl, m); });
          conn.on("close", function () { Net.dropClient(game, cl); });
          conn.on("error", function () { Net.dropClient(game, cl); });
        });
      });
    })();
  });
};
Net.fail = function (msg) {
  Net.reset(); Net.err = msg;
  if (game && (game.state === "lobby" || game.state === "join")) { game.go("online"); }
};
Net.takenRi = function (ri, notCl) {
  if (game.sel[0] === ri) { return true; }
  return Net.clients.some(function (c) { return c !== notCl && c.ri === ri; });
};
Net.freeRi = function (want, cl) {
  var ri = ((want % N_RACERS) + N_RACERS) % N_RACERS;
  for (var n = 0; n < N_RACERS && Net.takenRi(ri, cl); n++) { ri = (ri + 1) % N_RACERS; }
  return ri;
};
Net.hostGot = function (game, cl, m) {
  if (!m || !m.t) { return; }
  if (m.t === "hello" || m.t === "pick") {
    if (m.t === "pick" && m.done) { cl.picked = true; }
    cl.ri = Net.freeRi(m.ri | 0, cl);
    if (typeof m.kt === "string" && CLASSES[m.kt]) { cl.kart = m.kt; }
    if (typeof m.nm === "string") { cl.name = m.nm.toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 10); }
    if (m.card) { cl.card = cleanCard(m.card); refreshFriend(cl.card); }
    if (m.t === "hello") { cl.v = m.v | 0; }
    Net.hostLobby(game);
    game.netPickCheck();
  } else if (m.t === "ready") {
    cl.readyId = m.id | 0;
  } else if (m.t === "gift" || m.t === "spr") {
    netExtraGot(game, m, cl);
  } else if (m.t === "emo") {                       // a friend's emote: show it, tell everyone
    var rc0 = game.race, kk = rc0 && rc0.all[cl.idx];
    var txt = String(m.e || "").toUpperCase().replace(/[^A-Z0-9 !?'.]/g, "").slice(0, 12);
    if (kk && txt) { showEmote(kk, txt, m.r | 0); Net.toAll({ t: "emo", i: cl.idx, e: txt, r: m.r | 0 }); }
  } else if (m.t === "in") {
    var c = new Controls(), f = m.f | 0;
    c.steer = Math.max(-1, Math.min(1, (m.s | 0) / 100));
    c.gas = !!(f & 1); c.brake = !!(f & 2); c.drift = !!(f & 4); c.itemDown = !!(f & 8);
    c.aimBack = !!(f & 16); c.aimFwd = !!(f & 32); c.gasManual = !!(f & 64); c.air = !!(f & 128); c.tilt = !!(f & 256); c.padSteer = (m.ps | 0) / 100;
    // a quick tap can land between two of the host's frames and be lost:
    // a press holds on for a few frames here so it's always seen
    if ((m.ip | 0) > (cl.itemN || 0) || (c.itemDown && !cl.lastItem)) { cl.itemLatch = 3; }
    if ((m.dp | 0) > (cl.driftN || 0) || (c.drift && !cl.lastDrift)) { cl.driftLatch = 3; }
    cl.itemN = Math.max(cl.itemN || 0, m.ip | 0); cl.driftN = Math.max(cl.driftN || 0, m.dp | 0);
    cl.lastItem = c.itemDown; cl.lastDrift = c.drift;
    if (m.e) { cl.ping = Math.max(0, Math.round(performance.now() - m.e)); }
    if ((m.q | 0) < (cl.seq || 0)) { return; }      // an old one arriving late
    cl.ctrl = c; cl.seq = m.q | 0;
    if (Array.isArray(m.k) && m.k.length >= 13 && m.k.slice(0, 10).every(function (v) { return isFinite(+v); })) { cl.st = m.k; cl.stT = performance.now(); }
  } else if (m.t === "bmp") {                      // a friend bonked a CPU (their phone saw it): shove it here
    var rcm = game.race, km = rcm && rcm.kAll()[m.i | 0], pk0 = rcm && rcm.all[cl.idx];
    if (km && km.ai && pk0 && rcm.netHost && Math.hypot(km.x - pk0.x, km.y - pk0.y) < 40) {
      var cl3 = function (v, a) { v = +v || 0; return Math.max(-a, Math.min(a, v)); };
      km.x += cl3(m.px, 9); km.y += cl3(m.py, 9);
      km.knx += cl3(m.kx, 200); km.kny += cl3(m.ky, 200);
      km.v *= Math.max(0.2, Math.min(1, +m.vm || 1));
      if (m.hit) { km.hit(1.0); }
      km.netBmpT = rcm.t;
    }
  } else if (m.t === "box" || m.t === "coin") {     // a friend drove through one (their phone saw it)
    var rcb = game.race, kb = rcb && rcb.all[cl.idx];
    if (kb && rcb.netHost && rcb.state === "race" && !kb.finished) {
      var near = function (o) { return o && Math.hypot(o[0] - kb.x, o[1] - kb.y) < 60; };    // (sanity: they're close by)
      if (m.t === "box" && near(rcb.boxes[m.j | 0])) { rcb.boxHit(kb, m.j | 0); }
      if (m.t === "coin" && near(rcb.coinList[m.j | 0])) { rcb.coinHit(kb, m.j | 0); }
    }
  }
};
Net.dropClient = function (game, cl) {
  var i = Net.clients.indexOf(cl);
  if (i < 0) { return; }
  Net.clients.splice(i, 1);
  var rc = game.race;
  if (rc && rc.netHost && cl.idx > 0 && rc.all[cl.idx]) { rc.all[cl.idx].ai = true; }   // a CPU takes over
  Net.hostLobby(game);
};
// who's in: [host, friends...] (racer numbers), told to everyone
Net.hostLobby = function (game) {
  Net.picking = game.netAllPick ? [!game.netPick].concat(Net.clients.map(function (c) { return !!c.picked; })) : null;
  Net.lobby = [game.sel[0]].concat(Net.clients.map(function (c) { return c.ri; }));
  Net.karts = [game.kartSel[0] || RACERS[game.sel[0]][2]].concat(Net.clients.map(function (c) { return c.kart || RACERS[Math.max(0, c.ri)][2]; }));
  Net.names = [profName()].concat(Net.clients.map(function (c) { return c.name || "FRIEND"; }));
  Net.cards = [myCard()].concat(Net.clients.map(function (c) { return c.card || null; }));
  Net.clients.forEach(function (c, i) {
    Net.send(c.conn, { t: "lobby", ri: Net.lobby, you: i + 1, code: Net.code, v: BUILD, busy: game.state !== "lobby", nm: Net.names, cards: Net.cards, kt: Net.karts, pk: Net.picking });
  });
};
// the race the host is starting: everyone's racer and kart
Net.raceSetup = function (game) {
  Net.clients.forEach(function (c) { if (c.ri < 0 || Net.takenRi(c.ri, c)) { c.ri = Net.freeRi(c.ri + 1, c); } });
  var humans = [game.sel[0]], karts = [game.kartSel[0]], names = [profName()];
  Net.clients.forEach(function (c, i) {
    c.idx = i + 1; c.ctrl = new Controls();
    humans.push(c.ri); karts.push(c.kart || RACERS[c.ri][2]); names.push(c.name || "FRIEND");
  });
  return { humans: humans, karts: karts, names: names };
};

// JOIN: connect with a code
Net.join = function (game, code) {
  Net.reset(); Net.err = ""; Net.role = "client"; Net.code = code; Net.status = "LOOKING FOR ROOM " + code + "...";
  game.go("lobby");
  netLoadLib(function (ok) {
    if (!ok) { Net.fail("COULDN'T REACH THE ONLINE SERVICE"); return; }
    var p;
    try { p = netPeer(null); } catch (e) { Net.fail("ONLINE PLAY NOT SUPPORTED HERE"); return; }
    Net.peer = p;
    p.on("error", function (e) {
      if (Net.role !== "client") { return; }
      Net.fail(e && e.type === "peer-unavailable" ? "NO ROOM WITH CODE " + code : "ONLINE ERROR: " + ((e && e.type) || "?").toUpperCase());
    });
    var tries = 0;
    function connect() {
      if (Net.role !== "client" || Net.peer !== p) { return; }
      tries++;
      var conn = p.connect(NET_PREFIX + code, { reliable: true, serialization: "json" });
      Net.conn = conn; Net.gotLobby = false;
      conn.on("open", function () {
        Net.status = "IN ROOM " + code;
        (function hello() {                        // say hi until the room answers
          if (Net.conn !== conn || Net.gotLobby || Net.role !== "client") { return; }
          Net.send(conn, { t: "hello", v: BUILD, ri: game.sel[0], nm: profName(), card: myCard(), kt: game.kartSel[0] });
          setTimeout(hello, 1200);
        })();
      });
      conn.on("data", function (m) { if (m && m.t === "lobby") { Net.gotLobby = true; } Net.clientGot(game, m); });
      conn.on("close", function () { if (Net.role === "client" && Net.conn === conn && Net.gotLobby) { Net.hostGone(game); } });
      conn.on("error", function () { });
      setTimeout(function () {                     // no answer: try again (phones can be slow to connect)
        if (Net.conn === conn && !Net.gotLobby && Net.role === "client") {
          try { conn.close(); } catch (e) { }
          if (tries < 4) { Net.status = "STILL TRYING ROOM " + code + "... (" + (tries + 1) + "/4)"; connect(); }
          else { Net.fail("COULDN'T CONNECT TO ROOM " + code + (TURN_KEY ? ". TRY AGAIN" : ". ON DIFFERENT NETWORKS? TRY THE SAME WI-FI")); }
        }
      }, 7000);
    }
    p.on("open", connect);
    p.on("disconnected", function () { try { if (!p.destroyed) { p.reconnect(); } } catch (e) { } });
  });
};
Net.hostGone = function (game) {
  Net.reset(); Net.err = "THE HOST LEFT THE ROOM";
  game.race = null; game.go("online");
};
Net.clientGot = function (game, m) {
  if (!m || !m.t) { return; }
  if (m.t === "lobby") {
    Net.hostV = m.v | 0;
    Net.lobby = m.ri; Net.me = m.you; Net.busy = m.busy; Net.names = m.nm || null; Net.karts = m.kt || null;
    Net.picking = Array.isArray(m.pk) ? m.pk.map(function (v) { return !!v; }) : null;
    Net.cards = (m.cards || []).map(cleanCard); Net.cards.forEach(function (c) { if (c) { refreshFriend(c); } });
    if (m.ri[m.you] !== undefined) { game.sel[0] = m.ri[m.you]; }
  } else if (m.t === "pickall") {                    // the host pressed START: pick your racer and kart
    if (game.state === "lobby" || game.state === "gift" || game.state === "invite" || game.state === "chat") { game.netPickOpen(); game.netPickAsked = true; }
  } else if (m.t === "full") {
    Net.fail("THAT ROOM IS FULL (4 PLAYERS)");
  } else if (m.t === "start") {
    Net.picking = null;
    Net.me = m.you; game.netStart = m; game.mode = "vs"; game.netPick = false; game.cc = m.cc; game.players = 1; game.cup = null;
    game.loadTrack(m.track, "netrace");
  } else if (m.t === "gift" || m.t === "spr") {
    netExtraGot(game, m, null);
  } else if (m.t === "emo") {
    var rc1 = game.race, k1 = rc1 && rc1.all[m.i | 0];
    if (k1 && (m.i | 0) !== Net.me) { showEmote(k1, String(m.e || "").slice(0, 12), m.r | 0); }
  } else if (m.t === "snap") {
    var rc = game.race;
    if (rc && rc.netClient && rc.netId === m.id) { rc.netApply(m); }
  } else if (m.t === "wait") {
    if (game.state !== "lobby") { game.race = null; game.go("lobby"); }
  } else if (m.t === "end") {
    Net.hostGone(game);
  }
};
Net.leave = function (game) {
  if (Net.role === "host") { Net.toAll({ t: "end" }); }
  Net.reset();
};

// ---- the race over the network ------------------------------------------
// fields of a kart that are this device's own business
var NET_SKIP = { local0: 1, remote: 1, player: 1, ai: 1, skill: 1, rubber: 1, scMem: 1, trail: 1,
                 nx: 1, ny: 1, nh: 1, prevItemDown: 1, holdWait: 1, trot: 1, cls: 1, frames: 1,
                 framesUp: 1, framesAlt: 1, name: 1, color: 1, weight: 1, ri: 1, doneShown: 1,
                 lastRank: 1, passCool: 1, hudPlace: 1, hudPT: 1, hudWait: 1, hudHop: 1 };
var NET_ONCE = ["sndBoost", "sndHop", "sndHit", "sndHitV", "sndLand"];   // sounds: sent once, then cleared
var NET_LISTS = ["shots", "oils", "bombs", "comets", "blasts", "splashes", "debris", "loose", "coinFly"];
var NET_RACE = ["state", "introT", "count", "time", "go", "finishT", "waitPress", "timeLimit", "cometFiredT", "endWhy"];
var SPR_NAME = null, SPR_BY = null;
function netSprites() {                         // name every sprite so it can be sent
  if (SPR_NAME) { return; }
  SPR_NAME = new Map(); SPR_BY = {};
  // every name a sprite goes by can be read back (phones list them in a different
  // order, so the host may send ICONS.SEEKER where this side says SEEKER_SPR)
  var add = function (name, v) {
    if (!(v && v.px && v.a && v.w)) { return; }
    if (!SPR_BY[name]) { SPR_BY[name] = v; }
    if (!SPR_NAME.has(v) || name.indexOf(".") < 0 && SPR_NAME.get(v).indexOf(".") >= 0) { SPR_NAME.set(v, name); }
  };
  for (var key in window) {
    // (inside another site's frame, top / parent / frames are that site's
    // window: even looking at them throws, so every look is guarded)
    if (key === "top" || key === "parent" || key === "frames" || key === "opener" || key === "self" || key === "window") { continue; }
    try {
      var v = window[key];
      if (!v || typeof v !== "object") { continue; }
      if (v.px && v.a) { add(key, v); }
      else if (Array.isArray(v) && v.length && v[0] && v[0].px) { v.forEach(function (s, i) { add(key + "." + i, s); }); }
      else if (key === "ICONS" || key === "DRAG_SPR") { for (var k2 in v) { add(key + "." + k2, v[k2]); } }
    } catch (e) { }
  }
}
function netRound(v) { return v === Math.round(v) ? v : Math.round(v * 100) / 100; }
Race.prototype.netEnc = function (v, d) {
  if (v === null || v === undefined) { return null; }
  var t = typeof v;
  if (t === "number") { return isFinite(v) ? netRound(v) : 0; }
  if (t === "string" || t === "boolean") { return v; }
  if (t !== "object" || d > 4) { return null; }
  if (v instanceof Kart) { return { $k: this.kAll().indexOf(v) }; }
  if (v.px && v.a) { netSprites(); return { $s: SPR_NAME.get(v) || null }; }
  if (ArrayBuffer.isView(v)) { return null; }
  var self = this;
  if (Array.isArray(v)) { return v.map(function (x) { return self.netEnc(x, d + 1); }); }
  var o = {};
  for (var key in v) { if (typeof v[key] !== "function") { o[key] = this.netEnc(v[key], d + 1); } }
  return o;
};
Race.prototype.netDec = function (v) {
  if (v === null || typeof v !== "object") { return v; }
  var self = this;
  if (Array.isArray(v)) { return v.map(function (x) { return self.netDec(x); }); }
  if (v.$k !== undefined) { return this.kAll()[v.$k] || null; }
  if (v.$s !== undefined) { netSprites(); return SPR_BY[v.$s] || RED_SPR; }
  var o = {};
  for (var key in v) { o[key] = this.netDec(v[key]); }
  return o;
};
// host: what's happening right now (karts: only what changed, a full copy now and then)
// karts are numbered by their place in the full list: in a battle, knocked-out
// karts leave race.karts, which would shift everyone after them
Race.prototype.kAll = function () { return this.allKarts || this.karts; };
Race.prototype.netSnap = function (full) {
  var self = this, last = this.netLast || (this.netLast = []);
  var s = { t: "snap", id: this.netId, rt: netRound(this.t), K: {} };
  NET_RACE.forEach(function (f) { s[f] = self.netEnc(self[f], 0); });
  this.kAll().forEach(function (k, i) {
    var prev = full ? {} : (last[i] || {}), d = {}, any = false;
    for (var f in k) {
      if (NET_SKIP[f]) { continue; }
      var v = k[f], t = typeof v;
      if (t === "number") { v = isFinite(v) ? netRound(v) : 0; }
      else if (v === null || v === undefined) { v = null; }
      else if (t !== "string" && t !== "boolean") { continue; }
      if (prev[f] !== v) { d[f] = v; prev[f] = v; any = true; }
    }
    NET_ONCE.forEach(function (f) { if (k[f] && k.remote) { k[f] = f === "sndHitV" ? k[f] : null; } });
    last[i] = prev;
    if (any) { s.K[i] = d; }
  });
  NET_LISTS.forEach(function (n) { s[n] = self.netEnc(self[n], 0); });
  s.boxes = this.boxes.map(function (b) { return netRound(b[2]); });
  s.coins = this.coinList.map(function (c) { return netRound(c[2]); });
  s.ranked = this.ranked.map(function (k) { return self.kAll().indexOf(k); });
  s.views = this.views.map(function (v) { return [v.banner, netRound(v.bannerT), v.shownLap]; });
  s.ev = this.netEv || []; this.netEv = [];
  s.hp = !!this.paused;
  s.ack = {};                                       // the last controls used for each friend
  Net.clients.forEach(function (c) { if (c.idx > 0) { s.ack[c.idx] = c.seq || 0; } });
  return s;
};
// client: take the host's picture of the race
Race.prototype.netApply = function (s) {
  var self = this;
  if (s.ts) { Net.lastTs = s.ts; }
  Net.lastSnapAt = performance.now();
  if (s.pg && s.pg[Net.me] !== undefined) { Net.ping = s.pg[Net.me]; }
  NET_RACE.forEach(function (f) {
    if (s[f] === undefined) { return; }
    if ((f === "introT" || f === "count") && typeof self[f] === "number" && Math.abs(self[f] - s[f]) < 0.25) { return; }   // ticking along here already
    self[f] = s[f];
  });
  this.netT = s.rt; this.netFrozen = !!s.hp;
  var me = this.humans[0];
  for (var i in s.K) {
    var k = this.kAll()[i], d = s.K[i];
    if (!k) { continue; }
    if (k === me && me.predict) {                   // my kart: I drive it here
      ["sndHop", "sndHit", "sndHitV", "sndLand", "sndBoost"].forEach(function (f1) { delete d[f1]; });
      if (d.hitFlipT > (me.hitFlipT || 0) + 0.1 && d.hitFlipDur) {   // the host flipped me: up I go, here
        me.flipHit(d.hitFlip || me.hitFlip || "back", d.hitStop !== undefined ? d.hitStop : me.hitStop, d.hitFlipDur * GRAV / 2);
        me.hitFlipT = d.hitFlipT;
      }
      ["hitFlipT", "hitFlipDur"].forEach(function (f2) { delete d[f2]; });
      var keepC = me.coinsAt !== undefined && this.t - me.coinsAt < 2 && d.coins !== undefined && d.coins < me.coins;
      for (var f0 in d) { if (!NET_OWN[f0] && !(f0 === "coins" && keepC)) { me[f0] = d[f0]; } }
      if (d.boost > (me.boost || 0) + 0.25) { me.boost = d.boost; if (d.boostKind) { me.boostKind = d.boostKind; } me.sndBoost = d.boostKind || me.boostKind || "item"; }   // a turbo item
      continue;
    }
    if (k.netShove && this.t - k.netShove.t < 0.4) {   // I just shoved it: the host's picture is from before that
      if (d.x !== undefined) { d.x += k.netShove.x; } if (d.y !== undefined) { d.y += k.netShove.y; }
    }
    for (var f in d) {
      if (f === "honkCool") { continue; }            // horns: this phone decides
      if (f === "x") { k.nx = d.x; } else if (f === "y") { k.ny = d.y; } else if (f === "heading") { k.nh = d.heading; }
      else { k[f] = d[f]; }
    }
    if (k.nx !== undefined && (k.x === undefined || Math.hypot(k.nx - k.x, k.ny - k.y) > 40 || !this.netSeen)) {
      k.x = k.nx; k.y = k.ny; k.heading = k.nh === undefined ? k.heading : k.nh;   // jumped: snap there
    }
  }
  this.netSeen = true;
  var myBl = me && me.predict ? this.blasts.filter(function (b) { return b.mine && b.age < 0.45; }) : [];
  NET_LISTS.forEach(function (n) { if (s[n]) { self[n] = self.netDec(s[n]); } });
  if (me && me.predict) {
    this.blasts = this.blasts.filter(function (b) { return !(b.col === "stars" && Math.hypot(b.x - me.x, b.y - me.y) < 20); }).concat(myBl);
  }
  if (me && me.predict) {                         // my coins fly here (the host's copies would double up)
    this.coinFly = this.coinFly.filter(function (c) { return c.k !== me; }).concat(this.netMyFly || []);
  }
  var cool = this.netAsked || {};                  // ones I just took: stay gone till the host agrees
  if (s.boxes) { s.boxes.forEach(function (t, j) { var b = self.boxes[j]; if (b && !(cool["b" + j] > self.t && t <= 0)) { b[2] = t; } }); }
  if (s.coins) { s.coins.forEach(function (t, j) { var c = self.coinList[j]; if (c && !(cool["c" + j] > self.t && t <= 0)) { c[2] = t; } }); }
  this.netSnapN = (this.netSnapN || 0) + 1;
  if (s.ranked) { this.ranked = s.ranked.map(function (j) { return self.kAll()[j]; }).filter(Boolean); }
  if (this.mode === "battle" && this.allKarts) {   // knocked-out karts leave the arena here too
    this.karts = this.allKarts.filter(function (k) { return !k.out || k.podium; });
    this.outList = this.allKarts.filter(function (k) { return k.out; });
  }
  if (s.views) {
    s.views.forEach(function (v, j) {
      var w = self.views[j]; if (!w) { return; }
      if (v[0] !== w.banner || v[1] > w.bannerT + 0.2) { w.banner = v[0]; w.bannerT = v[1]; }
      w.shownLap = v[2];
    });
  }
  (s.ev || []).forEach(function (e) { Race.prototype.sound0.call(self, e[0], e[1] === null ? undefined : e[1], e[2], e[3] || {}); });
};
// client: between pictures, keep things moving smoothly
// my own kart's movement, run here so it answers the controls instantly
// (a friend's phone drives its own kart and tells the host where it is - so
// it never gets pulled about by the host's copy arriving late)
var NET_OWN = { x: 1, y: 1, heading: 1, v: 1, knx: 1, kny: 1, z: 1, vz: 1, drift: 1, charge: 1, hop: 1,
                steerVis: 1, land: 1, popTier: 1, sparkPop: 1, rampOn: 1, rampLift: 1, surf: 1,
                airDir: 1, airV: 1, tricked: 1, trickT: 1, trickGround: 1, trickPop: 1, trickShine: 1, trickN: 1, trickKind: 1, trickDur: 1,
                driftReady: 1, fall: 1, fallV: 1, fallDir: 1, fallTilt: 1, fallX: 1, fallY: 1, crashT: 1, crashBack: 1,
                bumpAir: 1, boost: 1, boostKind: 1, mtBoost: 1, lost: 1, trail: 1 };
// my kart (driven here) vs everyone else's: push me out of them, with a knock
Race.prototype.netBumpKarts = function (me) {
  if (me.fall > 0) { return; }
  for (var i = 0; i < this.karts.length; i++) {
    var o = this.karts[i];
    if (o === me || o.fall > 0 || Math.abs((o.z || 0) - (me.z || 0)) > 6) { continue; }
    var dx = o.x - me.x, dy = o.y - me.y, d = Math.hypot(dx, dy);
    if (!(d > 0 && d < 9)) { continue; }
    var b0 = [o.x, o.y, o.knx || 0, o.kny || 0, o.v, o.spin || 0];
    o.knx = o.knx || 0; o.kny = o.kny || 0;
    this.bumpPair(me, o, dx, dy, d, !o.ai);         // same bonk + honk as the host's
    if (o.ai) {                                      // a CPU: shove it here now, and tell the host to shove it there
      var px = o.x - b0[0], py = o.y - b0[1];
      if (o.nx !== undefined) { o.nx += px; o.ny += py; }
      o.netShove = { x: px, y: py, t: this.t };
      Net.send(Net.conn, { t: "bmp", i: this.kAll().indexOf(o), px: netRound(px), py: netRound(py), kx: netRound(o.knx - b0[2]), ky: netRound(o.kny - b0[3]),
                           vm: b0[4] ? netRound(o.v / b0[4]) : 1, hit: (o.spin || 0) > b0[5] ? 1 : 0 });
    }
  }
};
Race.prototype.netStep = function (dt, myCtrl) {
  var self = this, me = this.humans[0];
  if (me) {
    var canPredict = this.state === "race" && !me.finished && !this.netFrozen;
    if (canPredict && !me.predict) { me.predict = true; }
    if (!canPredict && me.predict) { me.predict = false; me.nx = me.x; me.ny = me.y; me.nh = me.heading; }
    if (me.predict) {
      var c = new Controls();
      if (myCtrl) { for (var key in myCtrl) { c[key] = myCtrl[key]; } }
      c.itemDown = false;
      var nb0 = this.blasts.length;
      me.update(dt, c, this);
      this.treeBump(me);                            // trees, rocks, crates: solid here too
      this.netBumpKarts(me);                        // and the other karts
      for (var bl = nb0; bl < this.blasts.length; bl++) { this.blasts[bl].mine = true; }   // walls, trees: my stars
      if (me.lost > 1.6) { me.lost = 0; me.respawn(this.track); }   // way off: back on the road
      // boxes and coins I drive through: tell the host straight away
      if (me.fall <= 0) {
        var cool = this.netAsked || (this.netAsked = {});
        for (var bi = 0; bi < this.boxes.length; bi++) {
          var bb = this.boxes[bi];
          if (bb[2] <= 0 && me.z <= 8 && (me.x - bb[0]) * (me.x - bb[0]) + (me.y - bb[1]) * (me.y - bb[1]) < 81 &&
              !(cool["b" + bi] > this.t)) {
            cool["b" + bi] = this.t + 1.5; Net.send(Net.conn, { t: "box", j: bi });
            bb[2] = BOX_T; Race.prototype.sound0.call(this, "glass", bb[0], bb[1], { vol: 1, rate: rand(0.95, 1.08) });   // smash it now
            if (me.item === null && me.pending === null && !(me.roll > 0)) { Sfx.rollStart(0); this.netRollAt = this.t; }
          }
        }
        for (var ci = 0; ci < this.coinList.length; ci++) {
          var cc2 = this.coinList[ci];
          if (cc2[2] <= 0 && me.z <= 4 && (me.x - cc2[0]) * (me.x - cc2[0]) + (me.y - cc2[1]) * (me.y - cc2[1]) < 64 &&
              !(cool["c" + ci] > this.t)) {
            cool["c" + ci] = this.t + 1.5; Net.send(Net.conn, { t: "coin", j: ci });
            cc2[2] = COIN_RESPAWN;                    // gone from the road now: hops up into my seat
            this.flyCoin(me, cc2[0], cc2[1]); this.coinFly[this.coinFly.length - 1].mine = true;
          }
        }
      }
      me.nx = me.x; me.ny = me.y; me.nh = me.heading;
    }
  }
  this.t += dt;
  if (this.state === "race" || this.state === "finish") { this.time += dt; }
  if (this.state === "countdown") { this.count -= dt; }
  if (this.state === "intro" && !this.netFrozen) { this.introT = (this.introT || 0) + dt; }
  var grav = this.track.theme.grav || GRAV;
  if (!this.netFrozen) {
    this.karts.forEach(function (k) {                 // between the host's pictures: hops, spins, tricks keep moving
      if (k.predict) { return; }
      if (k.honkCool > 0) { k.honkCool = Math.max(0, k.honkCool - dt); }
      if ((k.z > 0 || k.vz > 0) && !(k.jet > 0)) { k.vz -= grav * dt; k.z = Math.max(0, k.z + k.vz * dt); if (k.z <= 0) { k.vz = 0; } }
      if (k.spin > 0) { k.spin = Math.max(0, k.spin - dt); }
      if (k.trickT > 0) { k.trickT = Math.max(0, k.trickT - dt); }
      if (k.hitFlipT > 0) { k.hitFlipT = Math.max(0, k.hitFlipT - dt); }
      if (k.hitT > 0) { k.hitT = Math.max(0, k.hitT - dt); }
    });
    this.oils.forEach(function (o) { o.age = (o.age || 0) + dt; });          // thrown tar / fake boxes: still flying
    this.bombs.forEach(function (bm) {
      bm.age = (bm.age || 0) + dt;
      if (bm.z > 0 || bm.vz > 0) { bm.vz -= grav * dt; bm.z += bm.vz * dt; if (bm.z <= 0) { bm.z = 0; bm.vz = 0; } }
      bm.x += (bm.vx || 0) * dt; bm.y += (bm.vy || 0) * dt;
      var bf = Math.max(0, 1 - (bm.z > 0 ? 0.5 : 5) * dt); bm.vx *= bf; bm.vy *= bf;
    });
    this.loose.forEach(function (lc) {
      if (lc.z > 0 || lc.vz > 0) {
        lc.x += lc.vx * dt; lc.y += lc.vy * dt; lc.vz -= 260 * dt; lc.z += lc.vz * dt;
        if (lc.z <= 0) { lc.z = 0; lc.vz = Math.abs(lc.vz) > 40 ? -lc.vz * 0.35 : 0; lc.vx *= 0.5; lc.vy *= 0.5; }
      }
    });
    this.debris.forEach(function (dd) {
      dd.age = (dd.age || 0) + dt; dd.vz -= 300 * dt; dd.z += dd.vz * dt;
      if (dd.z < 0) { dd.z = 0; dd.vz = Math.abs(dd.vz) > 30 ? -dd.vz * 0.4 : 0; }
      dd.x += dd.vx * dt; dd.y += dd.vy * dt; dd.vx *= 1 - dt * 1.5; dd.vy *= 1 - dt * 1.5;
    });
    this.splashes.forEach(function (sp) { sp.age = (sp.age || 0) + dt; });
  }
  this.karts.forEach(function (k) {
    if (k.nx === undefined || self.netFrozen || k.predict) { return; }
    var c = Math.cos(k.nh), s = Math.sin(k.nh);
    k.nx += c * k.v * dt; k.ny += s * k.v * dt;            // where it'll be by now
    var f = Math.min(1, dt * 14);
    k.x += (k.nx - k.x) * f; k.y += (k.ny - k.y) * f;
    k.heading = wrap(k.heading + wrap(k.nh - k.heading) * f);
    var tp = k.trail || (k.trail = []);                    // path for trailing tar / held items
    if (!tp.length || Math.hypot(tp[0][0] - k.x, tp[0][1] - k.y) > 1.5) {
      if (tp.length && Math.hypot(tp[0][0] - k.x, tp[0][1] - k.y) > 30) { tp.length = 0; }
      tp.unshift([k.x, k.y]); if (tp.length > 40) { tp.pop(); }
    }
    k.orbitA = (k.orbitA || 0) + dt * 6;
  });
  this.blasts.forEach(function (b) { b.age += dt; });
  this.blasts = this.blasts.filter(function (b) { return !b.mine || b.age < 0.45; });
  for (var fi = this.coinFly.length - 1; fi >= 0; fi--) {    // my coins: up, then down into the seat, then counted
    var fc = this.coinFly[fi]; if (!fc.mine) { continue; }
    fc.t += dt;
    var fu = Math.min(1, fc.t / 0.5), fm = Math.min(1, fu * 1.8);
    fc.x = fc.x0 + (me.x - fc.x0) * fm; fc.y = fc.y0 + (me.y - fc.y0) * fm;
    fc.z = 2 + me.z + 20 * Math.sin(Math.PI * fu) * (1 - fu * 0.35);
    if (fu >= 1) {
      this.coinFly.splice(fi, 1);
      if (me.coins < COIN_MAX) { me.coins++; }
      me.coinsAt = this.t; Sfx.coin(me.coins);
      if (this.netPrev) { this.netPrev.coins = me.coins; }
    }
  }
  this.netMyFly = this.coinFly.filter(function (c) { return c.mine; });
  // orbs and seekers: keep them flying between the host's updates (smooth, not jumpy)
  if (!this.netFrozen) {
    this.shots.forEach(function (sh) {
      var sp = sh.type === "red" ? 270 : 240, tg = sh.target;
      if (sh.type === "seek" && tg && tg.x !== undefined) {
        var want = Math.atan2(tg.y - sh.y, tg.x - sh.x);
        sh.h += Math.max(-7 * dt, Math.min(7 * dt, wrap(want - sh.h)));
        var sd = Math.hypot(tg.x - sh.x, tg.y - sh.y);
        if (sd < 55) { sp = Math.min(240, Math.max(Math.abs(tg.v || 0) + 30, 70 + Math.max(0, sd - 10) / 45 * 170)); }
      }
      sh.x += Math.cos(sh.h) * sp * dt; sh.y += Math.sin(sh.h) * sp * dt;
      sh.age = (sh.age || 0) + dt;
    });
    this.comets.forEach(function (cm) { cm.age = (cm.age || 0) + dt; });
  }
  // this phone's own sounds: countdown, laps, finish, item roulette, coins
  var n = this.netPrev || (this.netPrev = { state: this.state, count: 9, lap: 1, roll: 0, coins: 0, fin: false });
  if (this.state === "intro" && !this.introSnd && n.state !== "introdone") {
    this.introSnd = Sfx.play("ready", { offset: Math.min(7.8, this.introT || 0) }); n.state = "introdone";
  }
  if (this.state === "countdown") {
    var c2 = Math.ceil(this.count);
    if (c2 !== n.count && c2 <= 3 && c2 > 0) { Sfx.play("count", { vol: 0.75 }); }
    n.count = c2;
  }
  if (this.state === "race" && n.count !== 0 && n.count < 9) {
    n.count = 0; Sfx.play("count", { rate: 1.5, vol: 1 }); Sfx.musicGo && Sfx.musicGo();
  }
  if (me) {
    var lap = this.lapOf(me);
    if (lap > n.lap && !me.finished) {
      if (lap === LAPS && !this.finalLapSnd) { this.finalLapSnd = true; Sfx.lapSound(true); }
      else if (lap === LAPS - 1 && lap > 1 && !this.lap2Snd) { this.lap2Snd = true; Sfx.lapSound(false); }
    }
    n.lap = lap;
    if (me.roll > 0 && !(n.roll > 0) && !(this.t - (this.netRollAt || -9) < 1.5)) { Sfx.rollStart(0); }
    if (!(me.roll > 0) && n.roll > 0 && me.item) { Sfx.rollGot(0); }
    n.roll = me.roll;
    if (me.coins > n.coins) { Sfx.coin(me.coins); }
    n.coins = me.coins;
    if (me.finished && !n.fin) {
      n.fin = true;
      var place = this.ranked.indexOf(me); Sfx.finishLine();
      if (place === 0) { Sfx.winSong(); } else { Sfx.play(place < 3 ? "achieve" : "lose"); }
    }
  }
  this.passSounds(dt);
  this.updateCameras(dt);
  if (this.state === "finish") { this.finishT -= dt; }
};
// host: remember sounds so friends hear them too
Race.prototype.sound0 = Race.prototype.sound;
Race.prototype.sound = function (name, x, y, o) {
  if (this.netHost) {
    var oc = {}; for (var k in (o || {})) { oc[k] = o[k]; }
    (this.netEv || (this.netEv = [])).push([name, x === undefined ? null : netRound(x), y === undefined ? null : netRound(y), oc]);
  }
  return this.sound0(name, x, y, o);
};

// ---- the game side --------------------------------------------------------
// one step of the race: run it (here, or the host), or follow the host
Game.prototype.raceStep = function (dt, inputs) {
  var rc = this.race;
  if (!rc) { return; }
  if (rc.netClient) { rc.netStep(dt, inputs && inputs[0]); return; }
  if (rc.netHost) {
    if (rc.netWait) {                               // everyone's track still loading: hold the start
      rc.netWaitT = (rc.netWaitT || 0) + dt;
      var all = Net.clients.every(function (c) { return c.readyId === rc.netId; });
      if (all || rc.netWaitT > 30) { rc.netWait = false; } else { rc.updateCameras(dt); return; }
    }
    var arr = [inputs[0] || new Controls()];
    for (var p = 1; p < rc.all.length; p++) { arr[p] = new Controls(); }
    Net.clients.forEach(function (c) {
      if (c.idx <= 0) { return; }
      var cc = new Controls(); for (var key in c.ctrl) { cc[key] = c.ctrl[key]; }
      if (c.itemLatch > 0) { cc.itemDown = true; c.itemLatch--; }
      if (c.driftLatch > 0) { cc.drift = true; c.driftLatch--; }
      arr[c.idx] = cc;
    });
    inputs = arr;
  }
  rc.update(dt, inputs);
  if (rc.netHost) {                                 // friends drive their own karts: copy where they are
    Net.clients.forEach(function (c) {
      var k = rc.all[c.idx], st = c.st;
      if (!k || !st || k.ai || k.finished || rc.state !== "race") { return; }
      if (performance.now() - (c.stT || 0) > 1500) { k.netPuppet = false; return; }   // gone quiet: run it here
      k.netPuppet = true;
      k.x = +st[0]; k.y = +st[1]; k.heading = +st[2]; k.v = +st[3]; k.z = +st[4]; k.vz = +st[5];
      k.drift = st[6] | 0; k.charge = +st[7]; k.fall = +st[8]; k.trickT = +st[9]; k.trickKind = String(st[10] || "") || null;
      k.steerVis = +st[11]; k.lost = 0;
    });
  }
};
// every frame: send updates (host) or controls (friend)
Game.prototype.netTick = function (dt, inp) {
  if (!Net.role) { return; }
  var rc = this.race, racing = rc && (this.state === "race" || this.state === "placing" || this.state === "coins" ||
                                     this.state === "results" || this.state === "after");
  if (Net.role === "host" && racing && rc.netHost && Net.clients.length) {
    Net.snapT += dt;
    if (Net.snapT >= NET_SNAP) {
      Net.snapT = 0; Net.full = (Net.full + 1) % 40;
      var snap = rc.netSnap(Net.full === 0);
      snap.ts = Math.round(performance.now());       // (friends send it back: that's their ping)
      snap.pg = {}; Net.clients.forEach(function (c) { if (c.idx) { snap.pg[c.idx] = c.ping || 0; } });
      Net.clients.forEach(function (c) {
        if (!Net.sendFast(c.conn, snap)) { Net.full = 39; }    // skipped one: send everything next time
      });
    }
  } else if (Net.role === "client" && rc && rc.netClient && this.state === "race") {
    var c = inp.p[0] || new Controls();
    var f = (c.gas ? 1 : 0) | (c.brake ? 2 : 0) | (c.drift ? 4 : 0) | (c.itemDown ? 8 : 0) |
            (c.aimBack ? 16 : 0) | (c.aimFwd ? 32 : 0) | (c.gasManual ? 64 : 0) | (c.air ? 128 : 0) | (c.tilt ? 256 : 0);
    Net.seq = (Net.seq || 0) + 1;                   // every frame, numbered (for smoothing)
    var me = rc.humans[0];
    if (c.itemDown && !Net.prevItem) { Net.itemN = (Net.itemN || 0) + 1; }   // presses, counted: a lost message can't lose one
    if (c.drift && !Net.prevDrift) { Net.driftN = (Net.driftN || 0) + 1; }
    Net.prevItem = c.itemDown; Net.prevDrift = c.drift;
    var m = { t: "in", s: Math.round((c.steer || 0) * 100), f: f, q: Net.seq, ip: Net.itemN || 0, dp: Net.driftN || 0, e: Net.lastTs || 0,
              ps: Math.round((c.padSteer || 0) * 100) };
    if (me && me.predict) {                         // where my kart is (I drive it; the host copies it)
      m.k = [netRound(me.x), netRound(me.y), netRound(me.heading), netRound(me.v), netRound(me.z || 0), netRound(me.vz || 0),
             me.drift || 0, netRound(me.charge || 0), netRound(me.fall || 0), netRound(me.trickT || 0), me.trickKind || "",
             netRound(me.steerVis || 0), me.hop ? 1 : 0];
    }
    if (!Net.sendFast(Net.conn, m)) { delete m.k; Net.send(Net.conn, m); }   // backed up: just the controls
  }
};
// host starts a race: everyone's in it
Game.prototype.startNetHostRace = function () {
  var su = Net.raceSetup(this);
  var rules = this.houseRules();
  this.race = new Race(this.track, su.humans, { mode: "vs", cc: this.cc, karts: su.karts, local: [0], rules: rules });
  this.race.args = { humans: su.humans, opts: { mode: "vs", cc: this.cc, karts: su.karts, rules: rules } };
  netTags(this.race, su.names); netPids(this.race, Net.cards);
  this.race.netHost = true; this.race.netId = (Net.sent = (Net.sent || 0) + 1);
  this.race.netWait = Net.clients.length > 0; this.race.netWaitT = 0;   // start once everyone has the track
  Net.snapT = 0; Net.full = 39;
  var self = this;
  Net.clients.forEach(function (c) {
    Net.send(c.conn, { t: "start", track: self.trackIdx, cc: self.cc, humans: su.humans, karts: su.karts, names: su.names, cards: Net.cards, rules: rules,
                       id: self.race.netId, you: c.idx });
  });
  this.ttNew = false; this.state = "race";
};
// a friend: the host's race is loaded here
Game.prototype.startNetClientRace = function () {
  var m = this.netStart;
  var mr = m.rules || null;
  if (mr) { mr = { cpus: mr.cpus !== false, teams: !!mr.teams, cpuLv: Math.max(0, Math.min(2, mr.cpuLv | 0)), items: ITEM_SETS[mr.items] ? mr.items : "all" }; }
  this.race = new Race(this.track, m.humans, { mode: "vs", cc: m.cc, karts: m.karts, local: [Net.me], rules: mr });
  this.race.args = { humans: m.humans, opts: { mode: "vs", cc: m.cc, karts: m.karts, rules: mr } };
  netTags(this.race, m.names); netPids(this.race, (m.cards || []).map(cleanCard));
  this.race.netClient = true; this.race.netId = m.id;
  Net.send(Net.conn, { t: "ready", id: m.id });   // tell the host this track's loaded
  this.kartSel[0] = m.karts[Net.me];
  this.state = "race";
};

// ---- menus: ONLINE (host / join), code entry, the room
Game.prototype.drawOnline = function () {
  this.menuBg("ONLINE");
  drawText("PLAY ON SEPARATE PHONES / PCS", W / 2, 26, [220, 220, 255], 1, "c");
  darkenRect(30, 40, 180, 58, 0.45);
  this.drawList(["HOST A ROOM", "JOIN A ROOM", "CHAT"], [[120, 240, 140], [120, 200, 255], [255, 200, 120]], 44, 18, 2);
  drawText(this.cursor === 0 ? "YOU PICK THE TRACKS, FRIENDS JOIN WITH A CODE" : this.cursor === 1 ? "TYPE IN YOUR FRIEND'S 4-LETTER CODE" :
           "TALK TO EVERYONE ONLINE, OR YOUR FRIENDS", W / 2, 106, [220, 220, 255], 1, "c");
  drawText("UP TO 4 PLAYERS. NEEDS THE INTERNET", W / 2, 120, [150, 150, 190], 1, "c");
  if (Net.err) { drawText(Net.err, W / 2, 138, [255, 120, 120], 1, "c"); }
};
var JOIN_KEYS = null;
function joinKeys() {                              // QWERTY: where each key sits
  if (JOIN_KEYS) { return JOIN_KEYS; }
  JOIN_KEYS = [];
  ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach(function (row, r) {
    var x0 = 10 + [0, 11, 33][r];
    row.split("").forEach(function (ch, c) { JOIN_KEYS.push({ ch: ch, x: x0 + c * 22, y: 50 + r * 20, w: 20 }); });
  });
  JOIN_KEYS.push({ ch: "DEL", x: 64, y: 110, w: 50 }, { ch: "JOIN", x: 126, y: 110, w: 50 });
  return JOIN_KEYS;
}
Game.prototype.drawJoin = function () {
  var self = this, code = this.joinCode || "";
  this.menuBg("JOIN A ROOM");
  for (var i = 0; i < 4; i++) {                       // the four letters
    var bx = 80 + i * 21;
    fillRect(bx, 26, 18, 20, pk(i === code.length ? [255, 230, 90] : [120, 120, 170]));
    fillRect(bx + 1, 27, 16, 18, pk([24, 20, 56]));
    if (code.charAt(i)) { drawCode(code.charAt(i), bx + 9, 29, [255, 255, 255], 2, "c"); }
  }
  joinKeys().forEach(function (kk, n) {                  // a normal keyboard: QWERTY rows, then DEL / JOIN
    var ch = kk.ch, x = kk.x, y = kk.y, w = kk.w;
    var on = n === self.cursor, can = ch === "JOIN" ? code.length === 4 : ch === "DEL" || NET_LETTERS.indexOf(ch) >= 0;
    fillRect(x, y, w, 18, pk(on ? [255, 230, 90] : [90, 90, 140]));
    fillRect(x + 1, y + 1, w - 2, 16, pk(ch === "JOIN" ? (can ? [50, 140, 70] : [50, 60, 60]) : [30, 26, 66]));
    if (ch.length > 1) { drawText(ch, x + w / 2, y + 6, can ? [255, 255, 255] : [90, 90, 120], 1, "c"); }
    else { drawCode(ch, x + w / 2, y + 2, can ? [255, 255, 255] : [90, 90, 120], 2, "c"); }
    self.addHot(x, y, w, 18, function () { self.cursor = n; self.joinKey(ch); }, function () { self.cursor = n; });
  });
  drawText(IS_TOUCH ? "TAP THE LETTERS" : "TYPE THE CODE, THEN ENTER", W / 2, 134, [200, 200, 230], 1, "c");
  if (Net.err) { drawText(Net.err, W / 2, 142, [255, 120, 120], 1, "c"); }
};
Game.prototype.joinKey = function (ch) {
  var code = this.joinCode || "";
  if (ch === "DEL") { code = code.slice(0, -1); }
  else if (ch === "JOIN") { if (code.length === 4) { Net.join(this, code); return; } }
  else if (code.length < 4 && NET_LETTERS.indexOf(ch) >= 0) { code += ch; }
  this.joinCode = code; Net.err = "";
  if (code.length === 4) { this.cursor = joinKeys().length - 1; }   // jump to JOIN
};
// the room: everyone's racer, then a little menu (racer / start / leave)
Game.prototype.lobbyItems = function () {
  if (Net.role === "host" && this.netAllPick) { return ["RACER + KART", "START ANYWAY", "RULES", "INVITE FRIENDS", "CLOSE ROOM"]; }
  return Net.role === "host" ? ["RACER + KART", "START", "RULES", "INVITE FRIENDS", "ADD FRIENDS", "GIFT", "CLOSE ROOM"] : ["RACER + KART", "INVITE FRIENDS", "ADD FRIENDS", "GIFT", "LEAVE ROOM"];
};
Game.prototype.drawLobby = function () {
  var self = this, host = Net.role === "host", items = this.lobbyItems();
  this.menuBg(host ? "YOUR ROOM" : "ROOM " + (Net.code || ""));
  if (host) {
    drawText("CODE", W / 2, 23, [200, 200, 235], 1, "c");
    drawCode(Net.code || "....", W / 2, 30, [255, 230, 90], 2, "c");
  } else {
    drawText(Net.status, W / 2, 26, [200, 200, 235], 1, "c");
  }
  var badV = host ? Net.clients.filter(function (c) { return c.v !== BUILD; }).map(function (c) { return c.v || "OLD"; })
                   : (Net.gotLobby && Net.hostV !== BUILD ? [Net.hostV || "OLD"] : []);
  if (badV.length) {                                // different versions don't race well together
    darkenRect(0, 45, W, 10, 0.8);
    drawText((host ? "FRIEND HAS V" + badV[0] : "HOST HAS V" + badV[0]) + ", YOU HAVE V" + BUILD + " - UPDATE BOTH",
             W / 2, 47, [255, 120, 120], 1, "c");
  }
  var list = host ? [this.sel[0]].concat(Net.clients.map(function (c) { return c.ri; })) : Net.lobby;
  darkenRect(26, 50, 190, 50, 0.5);
  for (var i = 0; i < 4; i++) {
    var y = 53 + i * 12, ri = list[i], mine = host ? i === 0 : i === Net.me;
    var cd = Net.cards && Net.cards[i];
    if (cd && !mine && isFriend(cd.pid)) { blit(RANK_STAR, 206, y + 5, 1, false, 0); }   // a friend
    drawText("P" + (i + 1), 50, y, PLAYER_COLS[i], 1);
    if (ri === undefined || ri < 0) { drawText(host ? "WAITING..." : "-", 70, y, [120, 120, 160], 1); continue; }
    var R = RACERS[ri];
    fillRect(68, y - 1, 6, 7, pk(R[1]));
    var nmL = Net.names && Net.names[i] ? Net.names[i] : "";
    if (cd) {                                     // their picture, banner and level
      drawBanner(cd.banner || "plain", 78, y - 2, 104, 9, this.t);
      blit(avatarSprite(cd.avatar || "helmet"), 34, y + 9, 1, false, 0);
      drawText("LV" + (cd.lv || 1), 186, y, [255, 230, 90], 1);
    }
    var kid = Net.karts && Net.karts[i], kl = kid && CLASSES[kid] ? CLASSES[kid].label : "";
    var maxW = (cd ? 184 : 200) - 80, you = mine ? " (YOU)" : "";      // fit before the level
    var opts = [(nmL ? nmL + " - " : "") + R[0] + (kl ? " " + kl : "") + you, (nmL ? nmL + " - " : "") + (kl || R[0]) + you,
                (nmL || R[0]) + you, (nmL || R[0])];
    var txt = opts.filter(function (o) { return textW(o, 1) <= maxW; })[0] || opts[3].slice(0, Math.floor(maxW / 4));
    drawText(txt, 80, y, mine ? [255, 255, 255] : [210, 210, 235], 1);
    var pkd = Net.picking;                              // START pressed: who's still choosing
    if (pkd && pkd[i] !== undefined) {
      var rdy = pkd[i];
      fillRect(218, y - 1, 20, 7, pk(rdy ? [40, 120, 50] : [120, 90, 20]));
      drawText(rdy ? "OK" : "...", 228, y, [255, 255, 255], 1, "c");
    }
  }
  if (Net.picking || (!host && Net.busy)) {
    var waitTxt = host ? (this.netAllPicked() ? "" : "WAITING FOR EVERYONE TO PICK A RACER AND KART") :
                  Net.busy && !(Net.picking && !Net.picking[0]) ? "THE HOST IS PICKING THE TRACK" : "WAITING FOR EVERYONE TO PICK";
    if (waitTxt) { drawText(waitTxt, W / 2, 96, [255, 230, 90], 1, "c"); }
  }
  this.lobSel = Math.min(this.lobSel || 0, items.length - 1);
  items.forEach(function (it, n) {                 // the menu
    var y = 103 + n * 7, on = n === self.lobSel, w = 140, x = (W - w) / 2;
    if (on) { fillRect(x, y - 1, w, 7, pk([60, 54, 120])); }
    var kn = (KARTS.filter(function (k) { return k.id === self.kartSel[0]; })[0] || KARTS[1]).name;
    var hr = self.houseRules();
    var label = it === "RACER + KART" ? "CHANGE RACER + KART" :
                it === "RULES" ? "RULES: " + (hr.cpus ? "CPUS" : "NO CPUS") + (hr.teams ? ", TEAMS" : "") + (hr.items !== "all" ? ", " + ITEM_SETS[hr.items].name : "") :
                it === "START" ? (Net.clients.length ? "START" : "START ALONE") : it;
    var col = it === "START" ? [140, 255, 150] : it === "RACER + KART" ? [255, 230, 90] : it === "ADD FRIENDS" || it === "GIFT" || it === "INVITE FRIENDS" ? [140, 220, 255] : it === "RULES" ? [255, 200, 90] : [255, 160, 160];
    drawText(label, W / 2, y, on ? col : [190, 190, 220], 1, "c");
    self.addHot(x, y - 1, w, 7, function () { self.lobSel = n; self.lobbyDo(it); }, function () { self.lobSel = n; });
  });
  var msg = Net.err ? Net.err : Net.noteT > 0 ? Net.note : host ? Net.clients.length + " FRIEND" + (Net.clients.length === 1 ? "" : "S") + " IN THE ROOM" :
            Net.busy ? "THE HOST IS PICKING A TRACK..." : "WAITING FOR THE HOST TO START";
  drawText(msg, W / 2, 152, Net.err ? [255, 120, 120] : Net.noteT > 0 ? [255, 230, 90] : [200, 200, 235], 1, "c");
};
Game.prototype.lobbyDo = function (it) {
  if (it === "RACER + KART") { this.netPickOpen(); return; }
  if (it === "START") { if (Net.code) { this.netStartPicks(); } }
  else if (it === "START ANYWAY") { this.netAllPick = false; this.lobbyStart(); }
  else if (it === "ADD FRIENDS") { netAddFriends(); presStart(); }
  else if (it === "INVITE FRIENDS") { this.inviteOpen(); }
  else if (it === "RULES") { this.rulesOpen(true); }
  else if (it === "GIFT") { this.giftOpen(); }
  else if (it === "CLOSE ROOM" || it === "LEAVE ROOM") { Net.leave(this); this.go("online"); this.cursor = 0; }
};
Game.prototype.lobbyPick = function (d) {
  if (Net.role === "host") {
    var ri = this.sel[0];
    for (var n = 0; n < N_RACERS; n++) { ri = (ri + d + N_RACERS) % N_RACERS; if (!Net.takenRi(ri, null) || ri === this.sel[0]) { break; } }
    this.sel[0] = ri; this.kartSel[0] = RACERS[ri][2]; Net.hostLobby(this);
  } else if (Net.conn) {
    var cur = Net.lobby[Net.me], want = cur;
    for (var m = 0; m < N_RACERS; m++) { want = (want + d + N_RACERS) % N_RACERS; if (Net.lobby.indexOf(want) < 0) { break; } }
    Net.send(Net.conn, { t: "pick", ri: want, nm: profName(), kt: this.kartSel[0] });
  }
};
// pick your kart in the room (any you own on this device)
Game.prototype.lobbyKart = function (d) {
  var own = KARTS.filter(function (k) { return kartOwned(k.id); }).map(function (k) { return k.id; });
  if (!own.length) { return; }
  var i = own.indexOf(this.kartSel[0]);
  this.kartSel[0] = own[((i < 0 ? 0 : i) + d + own.length) % own.length];
  Sfx.play("hover");
  if (Net.role === "host") { Net.hostLobby(this); }
  else if (Net.conn) { Net.send(Net.conn, { t: "pick", ri: Net.lobby[Net.me] === undefined ? this.sel[0] : Net.lobby[Net.me], nm: profName(), kt: this.kartSel[0] }); }
};
// START: every player picks a racer and kart (the same screens as a normal race). Once
// everyone has, the host picks the speed, cup and track.
Game.prototype.netStartPicks = function () {
  this.netAllPick = true;
  Net.clients.forEach(function (c) { c.picked = false; Net.send(c.conn, { t: "pickall" }); });
  this.netPickOpen();
  Net.hostLobby(this);
};
Game.prototype.netAllPicked = function () { return Net.clients.every(function (c) { return c.picked || !c.conn || !c.conn.open; }); };
Game.prototype.netPickCheck = function () {          // host: everyone's chosen? on to the cup
  if (this.netAllPick && !this.netPick && this.state === "lobby" && this.netAllPicked()) { this.netAllPick = false; this.lobbyStart(); }
};
Game.prototype.lobbyStart = function () {
  this.netAllPick = false; Net.picking = null;
  this.mode = "vs"; this.players = 1; this.cup = null;
  this.go("cc"); this.cursor = this.cc;
  Net.hostLobby(this);
};
Game.prototype.netKeys = function (m) {            // menu controls on the online screens
  var st = this.state;
  if (st === "online") {
    if (m.up) { this.cursor = (this.cursor + 2) % 3; }
    if (m.down) { this.cursor = (this.cursor + 1) % 3; }
    if (m.back) { this.go("multi"); this.cursor = 3; Net.err = ""; }
    else if (m.confirm) { this.onlinePick(this.cursor); }
  } else if (st === "join") {
    var ks = joinKeys(), n = ks.length, cu = Math.min(this.cursor, n - 1);
    if (m.left) { cu = (cu + n - 1) % n; }
    if (m.right) { cu = (cu + 1) % n; }
    if (m.up || m.down) {                            // the key above / below (nearest across)
      var me = ks[cu], ry = me.y + (m.up ? -20 : 20), best = -1, bd = 1e9;
      if (ry < 50) { ry = 110; } if (ry > 110) { ry = 50; }
      ks.forEach(function (k, j) { var dd = Math.abs(k.x + k.w / 2 - me.x - me.w / 2); if (k.y === ry && dd < bd) { bd = dd; best = j; } });
      if (best >= 0) { cu = best; }
    }
    this.cursor = cu;
    if (m.back) { this.go("online"); this.cursor = 1; }
    else if (m.confirm) { this.joinKey(joinKeys()[Math.min(this.cursor, joinKeys().length - 1)].ch); }
  } else if (st === "lobby") {
    var li = this.lobbyItems(), ls = Math.min(this.lobSel || 0, li.length - 1);
    if (m.up) { ls = (ls + li.length - 1) % li.length; }
    if (m.down) { ls = (ls + 1) % li.length; }
    this.lobSel = ls;

    if (m.back) { this.lobSel = li.length - 1; }    // points at leave; still needs a confirm
    else if (m.confirm && li[ls] !== "RACER") { this.lobbyDo(li[ls]); }

  }
};
Game.prototype.onlinePick = function (n) {
  Net.err = "";
  if (n === 0) { this.go("lobby"); Net.host(this); this.kartSel[0] = this.kartSel[0] || RACERS[this.sel[0]][2]; }
  else if (n === 2) { this.chatFrom = "online"; this.chatOpen(); }
  else { this.joinCode = ""; this.go("join"); }
};
// typing the code on a keyboard
document.addEventListener("keydown", function (e) {
  if (!game || game.state !== "join") { return; }
  var ch = (e.key || "").toUpperCase();
  if (ch.length === 1 && NET_LETTERS.indexOf(ch) >= 0) { game.joinKey(ch); e.preventDefault(); }
  else if (e.key === "Backspace") { game.joinKey("DEL"); e.preventDefault(); }
});
// test mode: keep a hidden tab's game running (browsers pause hidden tabs)
if (NET_TEST) {
  setInterval(function () { if (game && performance.now() - last > 100) { frame(performance.now()); } }, 16);
}

// names over everyone's kart in an online race (rc.all is in the same order)
function netTags(rc, names) {
  if (!rc || !names) { return; }
  for (var i = 0; i < rc.all.length && i < names.length; i++) {
    if (!rc.all[i]) { continue; }
    rc.all[i].tag = String(names[i] || "").slice(0, 10);
    var cd = Net.cards && Net.cards[i];
    if (cd && cd.banner) { rc.all[i].banner = cd.banner; }             // their name banner over their kart
  }
}
Net.sendEmote = function (game, text, tier) {
  if (Net.role === "client" && Net.conn) { Net.send(Net.conn, { t: "emo", e: text, r: tier }); }
  else if (Net.role === "host") { Net.toAll({ t: "emo", i: 0, e: text, r: tier }); }
};

// RACER + KART in the room: the same picking screens as a normal race
Game.prototype.netPickOpen = function () {
  this.netPick = true; this.players = 1; this.mode = "vs";
  var mine = Net.lobby && Net.lobby[Net.role === "host" ? 0 : Net.me];
  if (mine !== undefined && mine >= 0) { this.sel[0] = mine; }
  this.go("racers");
};
Game.prototype.netPickDone = function () {          // chose a kart: back to the room with it
  this.netPick = false;
  if (Net.role === "host") {
    if (Net.takenRi(this.sel[0], null) && Net.clients.some(function (c) { return c.ri === game.sel[0]; })) { this.sel[0] = Net.freeRi(this.sel[0], null); }
    Net.hostLobby(this);
  } else if (Net.conn) {
    Net.send(Net.conn, { t: "pick", ri: this.sel[0], nm: profName(), kt: this.kartSel[0], done: 1 });
    this.netPickAsked = false;
  }
  this.go("lobby"); this.lobSel = 0;
  if (Net.role === "host") { this.netPickCheck(); }
};
