// ---- friends online: invite them to your room
// While the game is open, anyone with friends listens on an address made from
// their player id. A friend in a room can knock on it: if it answers they're
// online, and they can be sent the room code. Only friends' invites are shown.
var Pres = { peer: null, on: false, tried: false, inv: null, queue: [], st: {}, conns: {}, inConns: {}, retryT: 0 };
function presId(pid) { return NET_PREFIX + "u-" + pid; }
function presStart(force) {
  if (Pres.peer || Pres.tried || (!force && !friendList().length)) { return; }
  Pres.tried = true;
  netLoadLib(function (ok) {
    if (!ok) { Pres.tried = false; return; }
    var p;
    try { p = netPeer(presId(myPid())); } catch (e) { Pres.tried = false; return; }
    Pres.peer = p;
    p.on("open", function () { Pres.on = true; });
    p.on("disconnected", function () { Pres.on = false; try { p.reconnect(); } catch (e) { } });
    p.on("error", function (e) {
      if (e && e.type === "unavailable-id") {            // the game's open somewhere else already
        try { p.destroy(); } catch (e2) { } Pres.peer = null; Pres.on = false;
      }
    });
    p.on("connection", function (conn) {
      conn.on("data", function (m) { presGot(conn, m); });
      conn.on("close", function () { for (var k in Pres.inConns) { if (Pres.inConns[k] === conn) { delete Pres.inConns[k]; } } });
    });
  });
}
function presGot(conn, m) {
  if (!m || !m.t) { return; }
  if (m.pid && isFriend(m.pid)) { Pres.inConns[m.pid] = conn; }   // (so I can answer them on it)
  if (m.t === "pm" || m.t === "ghost") { chatGot(m); return; }
  if (m.t === "hi") {                                     // a friend checking if I'm here
    var busy = !!(Net.role || (game && game.race && game.state === "race"));
    try { conn.send({ t: "here", busy: busy }); } catch (e) { }
  } else if (m.t === "inv") {
    if (!isFriend(m.pid) || typeof m.code !== "string") { return; }
    var code = m.code.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
    if (code.length !== 4) { return; }
    var nm = String(m.name || "A FRIEND").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 10);
    Pres.queue = Pres.queue.filter(function (q) { return q.code !== code; });
    Pres.queue.push({ code: code, name: nm, t: performance.now() });
    try { conn.send({ t: "got" }); } catch (e) { }
    Sfx.play("achieve", { vol: 0.7 });
  }
}
// from the room: knock on every friend's door
function presCheckAll() {
  presStart();
  friendList().forEach(function (f) { presCheck(f.pid); });
}
function presCheck(pid) {
  if (!Pres.peer || !Pres.on) { Pres.st[pid] = "wait"; return; }
  var old = Pres.conns[pid];
  if (old && old.open) { try { old.send({ t: "hi", pid: myPid() }); } catch (e) { } return; }
  Pres.st[pid] = "check";
  var c;
  try { c = Pres.peer.connect(presId(pid), { reliable: true, serialization: "json" }); } catch (e) { Pres.st[pid] = "off"; return; }
  Pres.conns[pid] = c;
  c.on("open", function () { try { c.send({ t: "hi", pid: myPid() }); } catch (e) { } });
  c.on("data", function (m) {
    if (m && m.t === "here") { Pres.st[pid] = m.busy ? "busy" : "on"; }
    if (m && m.t === "got") { Pres.st[pid] = "sent"; }
    if (m && (m.t === "pm" || m.t === "ghost")) { chatGot(m); }
  });
  c.on("close", function () { if (Pres.conns[pid] === c) { delete Pres.conns[pid]; if (Pres.st[pid] !== "sent") { Pres.st[pid] = "off"; } } });
  setTimeout(function () { if (Pres.st[pid] === "check") { Pres.st[pid] = "off"; } }, 7000);
}
function presInvite(pid) {
  var c = Pres.conns[pid];
  if (!c || !c.open || !Net.code) { return false; }
  try { c.send({ t: "inv", code: Net.code, name: profName(), pid: myPid() }); } catch (e) { return false; }
  Pres.st[pid] = "sending";
  return true;
}

// ---- the invite screen (from the room menu)
Game.prototype.inviteOpen = function () {
  if (!friendList().length) { netNote("NO FRIENDS YET - ADD SOME IN A ROOM"); return; }
  presCheckAll(); this.invSel = 0; this.invT = 0; this.go("invite");
};
Game.prototype.inviteRows = function () {
  var inRoom = {};
  (Net.cards || []).forEach(function (c) { if (c) { inRoom[c.pid] = 1; } });
  return friendList().filter(function (f) { return !inRoom[f.pid]; }).slice(0, 8);
};
Game.prototype.drawInviteList = function () {
  var self = this, rows = this.inviteRows();
  this.menuBg("INVITE FRIENDS", [140, 220, 255]);
  drawText("ROOM CODE", W / 2 - 22, 25, [200, 200, 235], 1, "c");
  drawCode(Net.code || "....", W / 2 + 26, 23, [255, 230, 90], 1, "c");
  darkenRect(24, 34, 192, 96, 0.55);
  var LBL = { on: ["ONLINE - INVITE", [120, 255, 140]], busy: ["ONLINE (BUSY)", [255, 220, 120]], off: ["OFFLINE", [130, 130, 160]],
              check: ["CHECKING...", [200, 200, 235]], wait: ["CHECKING...", [200, 200, 235]],
              sending: ["SENDING...", [200, 200, 235]], sent: ["INVITE SENT!", [140, 220, 255]] };
  if (!rows.length) { drawText("ALL YOUR FRIENDS ARE IN THE ROOM", W / 2, 70, [200, 200, 235], 1, "c"); }
  this.invSel = Math.min(this.invSel || 0, Math.max(0, rows.length - 1));
  rows.forEach(function (f, n) {
    var y = 38 + n * 11, on = n === self.invSel, st = Pres.st[f.pid] || "check", lb = LBL[st] || LBL.check;
    if (on) { fillRect(26, y - 2, 188, 10, pk([60, 54, 120])); }
    var cd = f.card || {};
    blit(avatarSprite(cd.avatar || "helmet"), 33, y + 8, 1, false, 0);
    drawText(f.name || "FRIEND", 42, y, on ? [255, 255, 255] : [210, 210, 235], 1);
    drawText(lb[0], 210, y, lb[1], 1, "r");
    self.addHot(26, y - 2, 188, 10, function () { self.invSel = n; self.invitePick(f); }, function () { self.invSel = n; });
  });
  this.button(90, 136, 60, "BACK", [160, 110, 110], function () { self.go("lobby"); });
};
Game.prototype.invitePick = function (f) {
  var st = Pres.st[f.pid];
  if (st === "on" || st === "busy" || st === "sent") { presInvite(f.pid); }
  else if (st === "off") { presCheck(f.pid); }          // try them again
};
Game.prototype.inviteKeys = function (m, dt) {
  var rows = this.inviteRows();
  this.invT = (this.invT || 0) + dt;
  if (this.invT > 6) { this.invT = 0; rows.forEach(function (f) { if (Pres.st[f.pid] === "off" || Pres.st[f.pid] === "wait") { presCheck(f.pid); } }); }
  if (m.up && rows.length) { this.invSel = (this.invSel + rows.length - 1) % rows.length; }
  if (m.down && rows.length) { this.invSel = (this.invSel + 1) % rows.length; }
  if (m.back) { this.go("lobby"); }
  else if (m.confirm && rows[this.invSel]) { this.invitePick(rows[this.invSel]); }
};

// ---- getting one: a box over whatever menu you're on
Game.prototype.invitePopup = function () {
  var q = Pres.queue;
  while (q.length && performance.now() - q[0].t > 60000) { q.shift(); }   // a minute old: let it go
  return q.length && !Net.role && this.state !== "race" && this.state !== "loading" && this.state !== "demo" ? q[0] : null;
};
Game.prototype.drawInvite = function () {
  var self = this, iv = this.invitePopup();
  if (!iv) { return; }
  this.hot = [];                                         // only the box's buttons work while it's up
  darkenRect(0, 0, W, H, 0.55);
  fillRect(28, 46, 184, 70, pk([140, 220, 255]));
  fillRect(29, 47, 182, 68, pk([24, 20, 56]));
  drawText(iv.name, W / 2, 54, [255, 230, 90], 2, "c");
  drawText("INVITES YOU TO RACE!", W / 2, 70, [255, 255, 255], 1, "c");
  drawText("ROOM", W / 2 - 20, 80, [200, 200, 235], 1, "c"); drawCode(iv.code, W / 2 + 16, 78, [255, 230, 90], 1, "c");
  this.invPick = this.invPick === 1 ? 1 : 0;
  this.button(46, 96, 64, "JOIN", this.invPick === 0 ? [90, 240, 110] : [70, 150, 90], function () { self.inviteAnswer(true); });
  this.button(130, 96, 64, "NO THANKS", this.invPick === 1 ? [255, 140, 140] : [160, 110, 110], function () { self.inviteAnswer(false); });
};
Game.prototype.inviteAnswer = function (yes) {
  var iv = Pres.queue.shift();
  this.invPick = 0;
  if (yes && iv) { this.joinCode = iv.code; Net.join(this, iv.code); }
};
Game.prototype.inviteStep = function (m) {               // true = the box took the controls this frame
  if (!this.invitePopup()) { return false; }
  if (m.left || m.right) { this.invPick = this.invPick ? 0 : 1; }
  if (m.back) { this.inviteAnswer(false); }
  else if (m.confirm) { this.inviteAnswer(this.invPick === 0); }
  return true;
};
