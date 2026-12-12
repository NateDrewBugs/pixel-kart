// =============================================================== friends online
// Profile cards travel with the room's lobby messages. In the room menu:
// ADD FRIENDS (everyone here), GIFT (coins or gems to a friend in the room).
// Gifts only go to someone who's in the room with you right now - there's no
// server to hold them for later.
function cleanCard(c) {
  if (!c || typeof c !== "object") { return null; }
  var num = function (v) { v = +v; return isFinite(v) && v >= 0 ? Math.min(1e7, Math.floor(v)) : 0; };
  var txt = function (v, n) { return String(v || "").toUpperCase().replace(/[^A-Z0-9 \-!?']/g, "").slice(0, n); };
  return { pid: txt(c.pid, 12), name: txt(c.name, 10) || "FRIEND", theme: txt(c.theme, 12).toLowerCase() || "garage",
           races: num(c.races), wins: num(c.wins), podiums: num(c.podiums), cups: num(c.cups), battles: num(c.battles),
           hits: num(c.hits), ach: num(c.ach), fav: txt(c.fav, 14) || "-", karts: num(c.karts), gfx: txt(c.gfx, 12).toLowerCase(),
           banner: itemById(BANNERS, String(c.banner)) ? String(c.banner) : "plain",
           avatar: itemById(AVATARS, String(c.avatar)) ? String(c.avatar) : "helmet", lv: Math.min(LEVEL_MAX, Math.max(1, num(c.lv))) };
}
function netPids(rc, cards) {
  if (!rc || !cards) { return; }
  for (var i = 0; i < rc.all.length && i < cards.length; i++) {
    if (rc.all[i] && cards[i]) { rc.all[i].pid = cards[i].pid; rc.all[i].banner = cards[i].banner; }
  }
}
function netOthers() {                       // everyone else in the room: [card, index]
  var out = [], me = Net.role === "host" ? 0 : Net.me;
  (Net.cards || []).forEach(function (c, i) { if (c && i !== me && c.pid !== myPid()) { out.push([c, i]); } });
  return out;
}
function netNote(txt) { Net.note = txt; Net.noteT = 4; }
function netAddFriends() {
  var n = 0;
  netOthers().forEach(function (o) { if (!isFriend(o[0].pid)) { addFriend(o[0]); n++; } });
  netNote(n ? "ADDED " + n + " FRIEND" + (n > 1 ? "S" : "") + "!" : netOthers().length ? "ALREADY FRIENDS" : "NOBODY ELSE HERE YET");
  if (n) { Sfx.play("achieve"); }
}
// wins and losses against friends, after an online race
function netFriendResults(rc) {
  if (!Net.role || !rc || !rc.humans[0]) { return; }
  var S = profLoad(), me = rc.humans[0], myPlace = rc.ranked.indexOf(me), changed = false;
  rc.all.forEach(function (k) {
    if (!k || k === me || !k.pid || !S.friends || !S.friends[k.pid]) { return; }
    var p = rc.ranked.indexOf(k), f = S.friends[k.pid];
    if (myPlace < p) { f.w = (f.w || 0) + 1; } else { f.l = (f.l || 0) + 1; }
    f.seen = Date.now(); changed = true;
  });
  if (changed) { statsSave(S); }
}
// ---- gifts
Game.prototype.giftOpen = function () {
  var fr = netOthers().filter(function (o) { return isFriend(o[0].pid); });
  if (!fr.length) { netNote(netOthers().length ? "ADD THEM AS FRIENDS FIRST" : "NOBODY ELSE HERE YET"); return; }
  this.gift = { who: 0, gems: false, amt: 20, sel: 0 };
  this.go("gift");
};
Game.prototype.giftFriends = function () { return netOthers().filter(function (o) { return isFriend(o[0].pid); }); };
Game.prototype.giftNudge = function (row, d) {
  var g = this.gift, fr = this.giftFriends(), S = profLoad();
  if (row === 0 && fr.length) { g.who = (g.who + d + fr.length) % fr.length; }
  if (row === 1) { g.gems = !g.gems; g.amt = g.gems ? 1 : 20; }
  if (row === 2) {
    var have = g.gems ? (S.gems || 0) : (S.bank || 0), step = g.gems ? 1 : 10;
    g.amt = Math.max(step, Math.min(Math.max(step, have), g.amt + d * step));
  }
};
Game.prototype.giftSend = function () {
  var g = this.gift, fr = this.giftFriends()[g.who], S = profLoad();
  if (!fr) { this.go("lobby"); return; }
  var have = g.gems ? (S.gems || 0) : (S.bank || 0);
  if (g.amt <= 0 || g.amt > have) { netNote("NOT ENOUGH " + (g.gems ? "GEMS" : "COINS")); return; }
  if (g.gems) { S.gems -= g.amt; } else { S.bank -= g.amt; }
  statsSave(S);
  var msg = { t: "gift", to: fr[0].pid, from: profName(), c: g.gems ? 0 : g.amt, g: g.gems ? g.amt : 0 };
  if (Net.role === "host") { netGiftRoute(msg); } else if (Net.conn) { Net.send(Net.conn, msg); }
  netNote("SENT " + g.amt + (g.gems ? " GEMS" : " COINS") + " TO " + fr[0].name + "!");
  Sfx.play("select");
  this.go("lobby");
};
function netGiftRoute(m) {                     // host: deliver to whoever it's for
  if (m.to === myPid()) { netGiftGot(m); return; }
  Net.clients.forEach(function (c) { if (c.card && c.card.pid === m.to) { Net.send(c.conn, m); } });
}
function netGiftGot(m) {
  var c = Math.max(0, Math.min(100000, m.c | 0)), g = Math.max(0, Math.min(1000, m.g | 0));
  if (!c && !g) { return; }
  var S = profLoad(); S.bank = (S.bank || 0) + c; S.gems = (S.gems || 0) + g; statsSave(S);
  netNote(String(m.from || "A FRIEND").slice(0, 10).toUpperCase() + " SENT YOU " + (c ? c + " COINS" : g + " GEMS") + "!");
  Sfx.play("achieve");
}
// gifts and sprays arriving (cl = the friend it came from, on the host)
function netExtraGot(game, m, cl) {
  if (m.t === "gift") {
    if (Net.role === "host") { netGiftRoute(m); } else if (m.to === myPid()) { netGiftGot(m); }
  } else if (m.t === "spr") {
    var sp = { x: +m.x, y: +m.y, a: +m.a, g: String(m.g || ""), who: String(m.w || "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 10) };
    if (!isFinite(sp.x) || !isFinite(sp.y) || !isFinite(sp.a) || !itemById(GRAFFITI, sp.g)) { return; }
    var rc = game.race;
    if (rc && rc.track && (game.state === "race" || game.state === "placing")) { sprayAdd(rc.track, sp); }
    if (Net.role === "host") {                 // pass it on to the others
      Net.clients.forEach(function (c) { if (c !== cl) { Net.send(c.conn, m); } });
    }
  }
}
Net.sendSpray = function (sp) {
  var m = { t: "spr", x: Math.round(sp.x), y: Math.round(sp.y), a: Math.round(sp.a * 1000) / 1000, g: sp.g, w: sp.who };
  if (Net.role === "host") { Net.toAll(m); } else if (Net.conn) { Net.send(Net.conn, m); }
};
// ---- the gift screen (from the room menu)
Game.prototype.drawGift = function () {
  var self = this, g = this.gift, fr = this.giftFriends(), S = profLoad();
  if (!g || !fr.length) { this.go("lobby"); return; }
  if (g.who >= fr.length) { g.who = 0; }
  this.menuBg("SEND A GIFT", [140, 220, 255]);
  this.walletBar(24);
  var rows = [["TO", fr[g.who][0].name], ["GIFT", g.gems ? "GEMS" : "COINS"], ["HOW MANY", String(g.amt)]];
  darkenRect(30, 40, 180, 60, 0.55);
  rows.forEach(function (r, n) {
    var y = 46 + n * 18, on = g.sel === n;
    if (on) { fillRect(32, y - 4, 176, 15, pk([60, 54, 120])); }
    drawText(r[0], 40, y, [200, 200, 235], 1);
    drawText("< " + r[1] + " >", 160, y, on ? [255, 230, 90] : [255, 255, 255], 1, "c");
    self.addHot(110, y - 4, 50, 15, function () { g.sel = n; self.giftNudge(n, -1); });
    self.addHot(160, y - 4, 50, 15, function () { g.sel = n; self.giftNudge(n, 1); });
    self.addHot(32, y - 4, 78, 15, function () { g.sel = n; });
  });
  this.button(50, 112, 60, "SEND", g.sel === 3 ? [90, 240, 110] : [70, 180, 90], function () { g.sel = 3; self.giftSend(); });
  this.button(130, 112, 60, "CANCEL", g.sel === 4 ? [255, 140, 140] : [160, 110, 110], function () { self.go("lobby"); });
  drawText("FRIENDS IN THIS ROOM ONLY", W / 2, 136, [150, 150, 190], 1, "c");
};
Game.prototype.giftKeys = function (m) {
  var g = this.gift;
  if (!g) { this.go("lobby"); return; }
  if (m.up) { g.sel = (g.sel + 4) % 5; }
  if (m.down) { g.sel = (g.sel + 1) % 5; }
  if (g.sel < 3) { if (m.left) { this.giftNudge(g.sel, -1); } if (m.right) { this.giftNudge(g.sel, 1); } }
  else if (m.left || m.right) { g.sel = g.sel === 3 ? 4 : 3; }
  if (m.back) { this.go("lobby"); }
  else if (m.confirm) { if (g.sel === 3) { this.giftSend(); } else if (g.sel === 4) { this.go("lobby"); } else { g.sel = 3; } }
};
