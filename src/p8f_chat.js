// ---- chat: GLOBAL (everyone with the game open) and FRIENDS (private), plus
// sending a time trial ghost to a friend.
// There's no server: whoever opens the chat first holds a well-known address
// (the "hub") and passes messages round; if they leave, the next one takes over.
var HUB_ID = NET_PREFIX + "global-hub-1";
var CHAT_MAX = 40;
var BAD_WORDS = ["FUCK", "SHIT", "CUNT", "BITCH", "NIGG", "FAG", "SLUT", "WHORE", "DICK", "PUSSY", "RAPE", "RETARD", "COCK", "ASSHOLE"];
function chatClean(txt) {                                   // capitals, our font's letters, no swearing
  var s = String(txt || "").toUpperCase().replace(/[^A-Z0-9 .,!?'+\-:()=*&%<>\/]/g, "").replace(/\s+/g, " ").trim().slice(0, CHAT_MAX);
  BAD_WORDS.forEach(function (w) { var re = new RegExp(w, "g"); s = s.replace(re, new Array(w.length + 1).join("*")); });
  return s;
}
var GChat = { on: false, hub: null, hubConns: [], conn: null, hist: [], n: 0, state: "off", lastSend: 0, retryAt: 0, rates: {} };
function gchatPush(msg) {
  GChat.hist.push(msg); if (GChat.hist.length > 40) { GChat.hist.shift(); }
}
function gchatStart() {
  if (GChat.on) { return; }
  GChat.on = true; GChat.state = "connecting";
  presStart(true);
  gchatConnect();
}
function gchatConnect() {
  if (!Pres.peer || !Pres.on) { setTimeout(gchatConnect, 700); return; }
  if (GChat.hub) { return; }
  var c;
  try { c = Pres.peer.connect(HUB_ID, { reliable: true, serialization: "json" }); } catch (e) { gchatBecomeHub(); return; }
  GChat.conn = c; GChat.state = "connecting";
  var opened = false;
  c.on("open", function () {
    opened = true; GChat.state = "in"; GChat.lastHub = performance.now();
    try { c.send({ t: "gj", name: profName(), pid: myPid() }); } catch (e) { }
  });
  c.on("data", function (m) {
    if (!m) { return; }
    GChat.lastHub = performance.now();
    if (m.t === "gh") { GChat.hist = (m.hist || []).slice(-40).map(gchatSafe).filter(Boolean); GChat.n = m.n | 0; }
    else if (m.t === "gm") { var g = gchatSafe(m); if (g) { gchatPush(g); } }
    else if (m.t === "gn") { GChat.n = m.n | 0; }
  });
  c.on("close", function () {
    if (GChat.conn !== c) { return; }
    GChat.conn = null; GChat.state = "connecting";
    setTimeout(gchatBecomeHub, 300 + Math.random() * 1500);   // the hub left: someone takes over
  });
  setTimeout(function () { if (!opened && GChat.conn === c) { GChat.conn = null; try { c.close(); } catch (e) { } gchatBecomeHub(); } }, 6000);
}
function gchatSafe(m) {
  if (!m || typeof m.m !== "string") { return null; }
  var txt = chatClean(m.m); if (!txt) { return null; }
  return { n: chatClean(m.n || "PLAYER").slice(0, 10) || "PLAYER", m: txt, pid: String(m.pid || "").slice(0, 12) };
}
function gchatBecomeHub() {
  if (GChat.hub || (GChat.conn && GChat.conn.open)) { return; }
  var h;
  try { h = netPeer(HUB_ID); } catch (e) { setTimeout(gchatConnect, 2000); return; }
  GChat.hubTry = h;
  h.on("open", function () {
    GChat.hub = h; GChat.state = "hub"; GChat.n = 1;
  });
  h.on("error", function (e) {
    if (e && e.type === "unavailable-id") {                // somebody else is the hub now: join them
      try { h.destroy(); } catch (e2) { }
      if (GChat.hubTry === h) { GChat.hubTry = null; }
      setTimeout(gchatConnect, 400);
    }
  });
  h.on("connection", function (conn) {
    conn.on("data", function (m) { gchatHubGot(conn, m); });
    conn.on("close", function () {
      GChat.hubConns = GChat.hubConns.filter(function (c) { return c !== conn; });
      GChat.n = GChat.hubConns.length + 1; gchatHubAll({ t: "gn", n: GChat.n });
    });
  });
}
// heartbeat: a hub that's gone quiet (its game was closed) gets replaced
setInterval(function () {
  if (!GChat.on) { return; }
  var now = performance.now();
  if (GChat.conn && GChat.conn.open) {
    try { GChat.conn.send({ t: "gp" }); } catch (e) { }
    if (now - (GChat.lastHub || now) > 12000) {
      var c = GChat.conn; GChat.conn = null; GChat.state = "connecting";
      try { c.close(); } catch (e2) { }
      setTimeout(gchatBecomeHub, Math.random() * 1500);
    }
  }
  if (GChat.hub) {
    GChat.hubConns = GChat.hubConns.filter(function (c2) {
      if (now - (c2.lastT || now) > 15000 || !c2.open) { try { c2.close(); } catch (e3) { } return false; }
      return true;
    });
    GChat.n = GChat.hubConns.length + 1;
  }
}, 4000);
function gchatHubAll(m) { GChat.hubConns.forEach(function (c) { try { if (c.open) { c.send(m); } } catch (e) { } }); }
function gchatHubGot(conn, m) {
  if (!m) { return; }
  conn.lastT = performance.now();
  if (m.t === "gp") { try { conn.send({ t: "gn", n: GChat.n }); } catch (e) { } return; }
  if (m.t === "gj") {
    if (GChat.hubConns.indexOf(conn) < 0) { GChat.hubConns.push(conn); }
    GChat.n = GChat.hubConns.length + 1;
    try { conn.send({ t: "gh", hist: GChat.hist.slice(-30), n: GChat.n }); } catch (e) { }
    gchatHubAll({ t: "gn", n: GChat.n });
  } else if (m.t === "gm") {
    var now = performance.now(), key = String(m.pid || "?");
    if (now - (GChat.rates[key] || 0) < 1500) { return; }  // slow down
    GChat.rates[key] = now;
    var g = gchatSafe(m); if (!g) { return; }
    gchatPush(g); gchatHubAll({ t: "gm", n: g.n, m: g.m, pid: g.pid });
  }
}
function gchatSend(txt) {
  txt = chatClean(txt);
  if (!txt) { return false; }
  var now = performance.now();
  if (now - GChat.lastSend < 1500) { return false; }
  GChat.lastSend = now;
  var g = { n: chatClean(profName()).slice(0, 10), m: txt, pid: myPid() };
  if (GChat.hub) { gchatPush(g); gchatHubAll({ t: "gm", n: g.n, m: g.m, pid: g.pid }); return true; }
  if (GChat.conn && GChat.conn.open) { try { GChat.conn.send({ t: "gm", n: g.n, m: g.m, pid: g.pid }); return true; } catch (e) { } }
  return false;
}

// ---- private messages with friends (over the friends-online connections)
function pmLoad() { try { return JSON.parse(localStorage.getItem("pkgp_pm")) || {}; } catch (e) { return {}; } }
function pmSave(P) { try { localStorage.setItem("pkgp_pm", JSON.stringify(P)); } catch (e) { } }
function pmAdd(pid, from, txt, extra) {
  var P = pmLoad(), th = P[pid] || (P[pid] = []);
  var e = { f: from, m: txt, t: Date.now() };
  if (extra) { for (var k in extra) { e[k] = extra[k]; } }
  th.push(e); if (th.length > 30) { th.splice(0, th.length - 30); }
  pmSave(P);
}
function chatGot(m) {
  if (!m || !isFriend(m.pid)) { return; }                  // friends only
  var f = (profLoad().friends || {})[m.pid], nm = f ? f.name : "FRIEND";
  if (m.t === "pm") {
    var txt = chatClean(m.m); if (!txt) { return; }
    pmAdd(m.pid, "them", txt);
    if (!(game && game.state === "pm" && game.pmPid === m.pid)) { chatToast(nm + ": " + txt); }
    Sfx.play("hover", { rate: 1.6, vol: 0.6 });
  } else if (m.t === "ghost" && typeof m.code === "string" && m.code.length < 20000) {
    var tn = THEMES[m.ti | 0] ? THEMES[m.ti | 0].name : "?";
    pmAdd(m.pid, "them", "SENT A GHOST: " + tn, { ghost: m.code.slice(0, 20000), ti: m.ti | 0 });
    chatToast(nm + " SENT YOU A GHOST!");
    Sfx.play("achieve", { vol: 0.6 });
  }
}
function pmConn(pid) {
  var c = Pres.conns[pid];
  if (c && c.open) { return c; }
  c = Pres.inConns[pid];
  return c && c.open ? c : null;
}
function pmSend(pid, txt) {
  txt = chatClean(txt); if (!txt) { return "EMPTY"; }
  var c = pmConn(pid);
  if (!c) { presCheck(pid); return "OFFLINE"; }
  try { c.send({ t: "pm", m: txt, pid: myPid() }); } catch (e) { return "OFFLINE"; }
  pmAdd(pid, "me", txt);
  return "OK";
}
function chatToast(txt) { if (game) { game.toast = { txt: String(txt).slice(0, 52), t: 3.5 }; } }

// ---- the screens: CHAT (global / friends), a friend's thread, typing
Game.prototype.chatOpen = function () {
  gchatStart(); presCheckAll();
  this.chatTab = this.chatTab || 0; this.chatSel = 0; this.go("chat");
};
Game.prototype.drawChat = function () {
  var self = this, tab = this.chatTab || 0;
  this.menuBg("CHAT", [140, 220, 255]);
  ["GLOBAL", "FRIENDS"].forEach(function (nm, n) {
    var x = 40 + n * 84, on = tab === n;
    fillRect(x, 22, 76, 12, pk(on ? [255, 230, 90] : [90, 90, 140]));
    fillRect(x + 1, 23, 74, 10, pk(on ? [70, 60, 20] : [30, 26, 66]));
    drawText(nm, x + 38, 25, [255, 255, 255], 1, "c");
    self.addHot(x, 22, 76, 12, function () { self.chatTab = n; self.chatSel = 0; });
  });
  if (tab === 0) {
    var st = GChat.state === "hub" || GChat.state === "in" ? GChat.n + " ONLINE" : "CONNECTING...";
    drawText(st, W - 6, 25, GChat.state === "connecting" ? [255, 200, 120] : [120, 240, 140], 1, "r");
    darkenRect(8, 38, 224, 92, 0.6);
    var lines = [];
    GChat.hist.forEach(function (g) {                        // wrap to the box
      var head = g.n + ": ", txt = head + g.m, mine = g.pid === myPid();
      while (txt.length > 54) { var cut = txt.lastIndexOf(" ", 54); if (cut < 20) { cut = 54; } lines.push([txt.slice(0, cut), mine, lines.length && 0]); txt = "  " + txt.slice(cut).trim(); }
      lines.push([txt, mine]);
    });
    lines.slice(-10).forEach(function (l, n) {
      var c = l[0].indexOf(": ");
      if (c > 0 && c < 12 && l[0].charAt(0) !== " ") {
        drawText(l[0].slice(0, c + 1), 12, 41 + n * 9, l[1] ? [255, 230, 90] : [140, 220, 255], 1);
        drawText(l[0].slice(c + 1), 12 + textW(l[0].slice(0, c + 1), 1), 41 + n * 9, [235, 235, 245], 1);
      } else { drawText(l[0], 12, 41 + n * 9, [235, 235, 245], 1); }
    });
    if (!GChat.hist.length) { drawText("SAY HI! BE NICE - EVERYONE CAN SEE THIS", W / 2, 80, [170, 170, 210], 1, "c"); }
    this.button(20, 136, 80, "TYPE", [90, 240, 110], function () { self.typeOpen("SAY TO EVERYONE", function (t) { if (!gchatSend(t)) { chatToast("WAIT A MOMENT..."); } }); });
    this.button(110, 136, 110, "QUICK: " + this.quickTxt(), [140, 220, 255], function () {
      if (!gchatSend(self.quickTxt())) { chatToast("WAIT A MOMENT..."); } else { self.quickN = (self.quickN || 0) + 1; }
    });
  } else {
    var fr = friendList();
    darkenRect(8, 38, 224, 108, 0.6);
    if (!fr.length) { drawText("NO FRIENDS YET - ADD SOME IN A ROOM", W / 2, 80, [200, 200, 235], 1, "c"); }
    var P = pmLoad();
    this.chatSel = Math.min(this.chatSel || 0, Math.max(0, fr.length - 1));
    fr.slice(0, 9).forEach(function (f, n) {
      var y = 42 + n * 11, on = n === self.chatSel, st = Pres.st[f.pid];
      if (on) { fillRect(10, y - 2, 220, 10, pk([60, 54, 120])); }
      blit(avatarSprite((f.card || {}).avatar || "helmet"), 17, y + 8, 1, false, 0);
      drawText(f.name || "FRIEND", 26, y, [255, 255, 255], 1);
      var th = P[f.pid], last = th && th[th.length - 1];
      if (last) { drawText((last.f === "me" ? "YOU: " : "") + last.m.slice(0, 22), 84, y, [170, 170, 210], 1); }
      var on2 = st === "on" || st === "busy" || st === "sent";
      fillRect(222, y + 1, 4, 4, pk(on2 ? [90, 240, 110] : [90, 90, 110]));
      self.addHot(10, y - 2, 220, 10, function () { self.chatSel = n; self.pmOpen(f.pid); }, function () { self.chatSel = n; });
    });
  }
};
Game.prototype.quickTxt = function () {
  var S = profLoad(), list = (S.emotes || []).map(function (id) { var e = itemById(EMOTES, id); return e ? e.text : null; }).filter(Boolean);
  list = list.concat(["HI!", "GG!", "RACE?", "BRB"]);
  return list[(this.quickN || 0) % list.length];
};
Game.prototype.chatKeys = function (m) {
  if (m.left || m.right) { this.chatTab = 1 - (this.chatTab || 0); this.chatSel = 0; }
  if (this.chatTab === 1) {
    var n = Math.min(9, friendList().length);
    if (n && m.up) { this.chatSel = (this.chatSel + n - 1) % n; }
    if (n && m.down) { this.chatSel = (this.chatSel + 1) % n; }
    if (m.confirm && n) { this.pmOpen(friendList()[this.chatSel].pid); return; }
  } else if (m.confirm) {
    var self = this; this.typeOpen("SAY TO EVERYONE", function (t) { if (!gchatSend(t)) { chatToast("WAIT A MOMENT..."); } }); return;
  }
  if (m.back) { this.go(this.chatFrom || "online"); this.cursor = 0; }
};
// a friend's thread
Game.prototype.pmOpen = function (pid) { this.pmPid = pid; presCheck(pid); this.pmSel = 0; this.go("pm"); };
Game.prototype.drawPm = function () {
  var self = this, pid = this.pmPid, f = (profLoad().friends || {})[pid];
  if (!f) { this.go("chat"); return; }
  var st = Pres.st[pid], on = st === "on" || st === "busy" || st === "sent";
  this.menuBg(f.name || "FRIEND", [140, 220, 255]);
  drawText(on ? "ONLINE" : st === "check" || st === "wait" ? "CHECKING..." : "OFFLINE", W / 2, 24, on ? [120, 240, 140] : [170, 170, 200], 1, "c");
  darkenRect(8, 34, 224, 94, 0.6);
  var th = (pmLoad()[pid] || []).slice(-9);
  th.forEach(function (e, n) {
    var y = 38 + n * 10, me = e.f === "me";
    var txt = e.m.slice(0, 50);
    drawText(txt, me ? 228 : 12, y, me ? [255, 230, 90] : [235, 235, 245], 1, me ? "r" : "l");
    if (e.ghost) {                                      // a ghost they sent: race it
      self.button(170, y - 3, 56, e.used ? "SAVED" : "RACE IT", e.used ? [120, 120, 140] : [255, 150, 230], function () { self.pmTakeGhost(pid, e.t); });
    }
  });
  if (!th.length) { drawText(on ? "SAY HELLO!" : "THEY'LL GET IT WHEN YOU'RE BOTH ON", W / 2, 76, [170, 170, 210], 1, "c"); }
  this.button(14, 136, 66, "TYPE", [90, 240, 110], function () {
    self.typeOpen("TO " + (f.name || "FRIEND"), function (t) { var r = pmSend(pid, t); if (r !== "OK") { chatToast(r === "OFFLINE" ? "THEY'RE NOT ONLINE RIGHT NOW" : ""); } }, "pm");
  });
  this.button(88, 136, 66, this.quickTxt(), [140, 220, 255], function () {
    var r = pmSend(pid, self.quickTxt()); if (r === "OK") { self.quickN = (self.quickN || 0) + 1; } else { chatToast("THEY'RE NOT ONLINE RIGHT NOW"); }
  });
  this.button(162, 136, 66, "SEND GHOST", [255, 150, 230], function () { self.ghostPickOpen(pid); });
  this.button(170, 20, 56, "PROFILE", [140, 220, 255], function () {        // their garage: theme, banner, stats
    var L = friendList(); for (var i = 0; i < L.length; i++) { if (L[i].pid === pid) { self.friendBack = "pm"; self.openFriend(i); return; } }
  });
};
Game.prototype.pmKeys = function (m) {
  if (m.back) { this.go("chat"); this.chatTab = 1; }
  else if (m.confirm) { var self = this, pid = this.pmPid; this.typeOpen("MESSAGE", function (t) { if (pmSend(pid, t) !== "OK") { chatToast("THEY'RE NOT ONLINE RIGHT NOW"); } }, "pm"); }
};
Game.prototype.pmTakeGhost = function (pid, t) {
  var P = pmLoad(), th = P[pid] || [], e = th.filter(function (x) { return x.t === t; })[0];
  if (!e || !e.ghost) { return; }
  ghostDecode(e.ghost).then(function (g) {
    rivalSave(g.ti, g.rec); e.used = true; pmSave(P);
    chatToast("SAVED! RACE IT IN TIME TRIALS: " + THEMES[g.ti].name);
  }, function () { chatToast("THAT GHOST WAS DAMAGED"); });
};
// pick one of your time trial records to send
Game.prototype.ghostPickOpen = function (pid) {
  var list = [];
  for (var ti = 0; ti < THEMES.length; ti++) { var r = this.ttRecord(ti); if (r && r.ghost !== undefined || r && r.time) { list.push(ti); } }
  if (!list.length) { chatToast("SET A TIME TRIAL RECORD FIRST"); return; }
  this.ghostList = list; this.ghostSel = 0; this.ghostTo = pid; this.go("ghostpick");
};
Game.prototype.drawGhostPick = function () {
  var self = this, list = this.ghostList || [];
  this.menuBg("SEND A GHOST", [255, 150, 230]);
  darkenRect(20, 26, 200, 114, 0.6);
  var top = Math.max(0, Math.min(this.ghostSel - 4, list.length - 10));
  list.slice(top, top + 10).forEach(function (ti, n) {
    var i = n + top, y = 30 + n * 11, on = i === self.ghostSel, r = self.ttRecord(ti);
    if (on) { fillRect(22, y - 2, 196, 10, pk([60, 54, 120])); }
    drawText(THEMES[ti].name, 28, y, [255, 255, 255], 1);
    drawText(fmtTime(r.time), 212, y, [140, 220, 255], 1, "r");
    self.addHot(22, y - 2, 196, 10, function () { self.ghostSel = i; self.ghostSend(); }, function () { self.ghostSel = i; });
  });
  drawText("PICK A TRACK TO SEND YOUR BEST RUN", W / 2, 144, [200, 200, 235], 1, "c");
};
Game.prototype.ghostKeys = function (m) {
  var n = (this.ghostList || []).length;
  if (n && m.up) { this.ghostSel = (this.ghostSel + n - 1) % n; }
  if (n && m.down) { this.ghostSel = (this.ghostSel + 1) % n; }
  if (m.back) { this.go("pm"); } else if (m.confirm) { this.ghostSend(); }
};
Game.prototype.ghostSend = function () {
  var self = this, ti = this.ghostList[this.ghostSel], rec = this.ttRecord(ti), pid = this.ghostTo;
  var c = pmConn(pid);
  if (!c) { presCheck(pid); chatToast("THEY'RE NOT ONLINE RIGHT NOW"); return; }
  ghostEncode(ti, rec).then(function (code) {
    try { c.send({ t: "ghost", ti: ti, code: code, pid: myPid() }); } catch (e) { chatToast("COULDN'T SEND IT"); return; }
    pmAdd(pid, "me", "SENT A GHOST: " + THEMES[ti].name);
    chatToast("GHOST SENT!"); self.go("pm");
  }, function () { chatToast("COULDN'T PACK THAT RUN"); });
};
// typing (chat): a keyboard like the name screen's, or a real one
var TYPE_KEYS = "QWERTYUIOPASDFGHJKLZXCVBNM1234567890!?".split("").concat(["SPC", "DEL", "SEND"]);
// on phones the phone's own keyboard pops up (a hidden text box takes the typing)
var NATIVE_IN = null;
function nativeInput() {
  if (NATIVE_IN) { return NATIVE_IN; }
  var el = document.createElement("input");
  el.type = "text"; el.autocomplete = "off"; el.setAttribute("autocapitalize", "characters"); el.setAttribute("autocorrect", "off");
  el.setAttribute("enterkeyhint", "send"); el.maxLength = CHAT_MAX;
  el.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0.01;font-size:16px;border:0;padding:0;z-index:-1;";
  document.body.appendChild(el);
  el.addEventListener("input", function () {
    if (!game || game.state !== "type") { return; }
    var v = chatClean(el.value).slice(0, CHAT_MAX); game.typeBuf = v;
  });
  el.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (game && game.state === "type") { game.typeKey("SEND"); } }
  });
  el.addEventListener("blur", function () { if (game && game.state === "type" && game.typeNative) { game.typeKbdGone = true; } });
  NATIVE_IN = el; return el;
}
Game.prototype.typeOpen = function (title, done, back) {
  this.typeBuf = ""; this.typeTitle = title; this.typeDone = done; this.typeBack = back || "chat"; this.cursor = 0; this.go("type");
  this.typeNative = IS_TOUCH; this.typeKbdGone = false;
  if (IS_TOUCH) { var el = nativeInput(); el.value = ""; try { el.focus(); } catch (e) { } }    // (inside the tap: the keyboard is allowed to show)
};
Game.prototype.typeShowKbd = function () { var el = nativeInput(); el.value = this.typeBuf || ""; this.typeKbdGone = false; try { el.focus(); } catch (e) { } };
function typeClose() { if (NATIVE_IN) { try { NATIVE_IN.blur(); } catch (e) { } } }
Game.prototype.drawType = function () {
  var self = this, tb = this.typeBuf || "";
  this.menuBg(this.typeTitle || "TYPE", [140, 220, 255]);
  fillRect(10, 22, 220, 14, pk([255, 230, 90]));
  fillRect(11, 23, 218, 12, pk([24, 20, 56]));
  drawText(tb.slice(-52) + (Math.floor(this.t * 3) % 2 ? "_" : ""), 14, 26, [255, 255, 255], 1);
  drawText(tb.length + "/" + CHAT_MAX, 228, 38, [150, 150, 190], 1, "r");
  if (this.typeNative) {                               // phone keyboard: just the box, SEND and (if it closed) KEYBOARD
    this.addHot(10, 22, 220, 14, function () { self.typeShowKbd(); });
    this.button(30, 46, 80, "SEND", [90, 240, 110], function () { self.typeKey("SEND"); });
    this.button(130, 46, 80, "KEYBOARD", [140, 220, 255], function () { self.typeShowKbd(); });
    drawText("TYPE WITH YOUR PHONE'S KEYBOARD", W / 2, 66, [200, 200, 235], 1, "c");
    return;
  }
  TYPE_KEYS.forEach(function (ch, n) {
    var x, y, w = 20;
    if (n < 10) { x = 10 + n * 22; y = 46; }
    else if (n < 19) { x = 21 + (n - 10) * 22; y = 66; }
    else if (n < 26) { x = 43 + (n - 19) * 22; y = 86; }
    else if (n < 38) { x = 10 + (n - 26) * 18.4; y = 106; w = 16; }
    else { x = [20, 96, 160][n - 38]; y = 126; w = [70, 58, 60][n - 38]; }
    x = Math.round(x);
    var on = n === self.cursor;
    fillRect(x, y, w, 18, pk(on ? [255, 230, 90] : [90, 90, 140]));
    fillRect(x + 1, y + 1, w - 2, 16, pk(ch === "SEND" ? [50, 140, 70] : [30, 26, 66]));
    if (ch.length > 1) { drawText(ch === "SPC" ? "SPACE" : ch, x + w / 2, y + 6, [255, 255, 255], 1, "c"); }
    else if (FONT57[ch]) { drawCode(ch, x + w / 2, y + 2, [255, 255, 255], 2, "c"); }
    else { drawText(ch, x + w / 2, y + 4, [255, 255, 255], 2, "c"); }
    self.addHot(x, y, w, 18, function () { self.cursor = n; self.typeKey(ch); }, function () { self.cursor = n; });
  });
};
Game.prototype.typeKey = function (ch) {
  var tb = this.typeBuf || "";
  if (ch === "DEL") { tb = tb.slice(0, -1); }
  else if (ch === "SEND") {
    var fn = this.typeDone, back = this.typeBack;
    typeClose(); this.go(back); if (fn && tb.trim()) { fn(tb); }
    return;
  } else if (ch === "SPC") { if (tb.length && tb.length < CHAT_MAX) { tb += " "; } }
  else if (tb.length < CHAT_MAX) { tb += ch; }
  this.typeBuf = tb;
};
Game.prototype.typeKeys = function (m) {
  var n = TYPE_KEYS.length;
  if (m.left) { this.cursor = (this.cursor + n - 1) % n; }
  if (m.right) { this.cursor = (this.cursor + 1) % n; }
  if (m.up) { this.cursor = this.cursor < 10 ? 38 : this.cursor < 19 ? this.cursor - 10 : this.cursor < 26 ? this.cursor - 9 : this.cursor < 38 ? Math.min(25, 19 + Math.round((this.cursor - 26) * 0.6)) : 26 + (this.cursor - 38) * 5; }
  else if (m.down) { this.cursor = this.cursor < 10 ? Math.min(18, this.cursor + 10) : this.cursor < 19 ? Math.min(25, this.cursor + 9) : this.cursor < 26 ? 26 + Math.round((this.cursor - 19) * 1.6) : this.cursor < 38 ? 38 + Math.min(2, Math.floor((this.cursor - 26) / 4)) : this.cursor - 38; }
  if (m.back) { typeClose(); this.go(this.typeBack); }
  else if (m.confirm && !this.typeNative) { this.typeKey(TYPE_KEYS[this.cursor]); }
};
document.addEventListener("keydown", function (e) {     // a real keyboard types straight in
  if (typeof game === "undefined" || !game || game.state !== "type") { return; }
  if (NATIVE_IN && e.target === NATIVE_IN) { return; }      // the phone keyboard's box handles itself
  var k = e.key || "";
  if (k === "Enter") { game.typeKey("SEND"); e.preventDefault(); e.stopPropagation(); return; }
  if (k === "Backspace") { game.typeKey("DEL"); e.preventDefault(); e.stopPropagation(); return; }
  if (k === " ") { game.typeKey("SPC"); e.preventDefault(); e.stopPropagation(); return; }
  if (k.length === 1 && chatClean(k)) { game.typeKey(chatClean(k)); e.preventDefault(); e.stopPropagation(); }
}, true);
// a little message across the top of any menu (a friend messaged, a ghost arrived)
Game.prototype.drawToast = function () {
  var ts = this.toast;
  if (!ts || ts.t <= 0) { return; }
  ts.t -= 1 / 60;
  var w = Math.min(232, textW(ts.txt, 1) + 10), x = (W - w) / 2;
  fillRect(x - 1, 140, w + 2, 12, pk([140, 220, 255]));
  fillRect(x, 141, w, 10, pk([24, 20, 56]));
  drawText(ts.txt, W / 2, 143, [255, 255, 255], 1, "c");
};
