// =============================================================== controls
// Settings > CONTROLS: change which key / controller button does what.
// Kept on this device ("pkgp_binds"). Keyboard changes are for one player
// (two players sharing a keyboard keep their own split layout).
var BIND_ACTS = [
  { id: "gas", n: "GAS" }, { id: "brake", n: "BRAKE" },
  { id: "left", n: "STEER LEFT", padNo: "STICK / D-PAD" }, { id: "right", n: "STEER RIGHT", padNo: "STICK / D-PAD" },
  { id: "hop", n: "HOP / DRIFT" }, { id: "item", n: "USE ITEM" },
  { id: "itemBack", n: "ITEM BEHIND" }, { id: "itemFwd", n: "ITEM AHEAD" },
  { id: "look", n: "LOOK BEHIND" }, { id: "air", n: "AIR UP BALLOON" }, { id: "emote", n: "CHAT (EMOTE)" }, { id: "spray", n: "SPRAY TAG" }
];
var KEY_DEF = {}, PAD_DEF = { gas: [0, 7], brake: [1, 2, 6], hop: [5], item: [4, 3], itemBack: [13], itemFwd: [12],
                              emote: [10], spray: [11], look: [], air: [14] };
var PAD_MAP = {};
(function () { for (var k in KEYS_ALL) { KEY_DEF[k] = KEYS_ALL[k].slice(); } KEY_DEF.emote = ["KeyT"]; KEY_DEF.spray = ["KeyG"]; })();
function bindsLoad() { try { return JSON.parse(localStorage.getItem("pkgp_binds") || "{}") || {}; } catch (e) { return {}; } }
function bindsSave(b) { try { localStorage.setItem("pkgp_binds", JSON.stringify(b)); } catch (e) { } }
function applyBinds() {
  var b = bindsLoad(), kb = b.key || {}, pb = b.pad || {}, a;
  for (a in KEY_DEF) { KEYS_ALL[a] = kb[a] ? [kb[a]] : KEY_DEF[a].slice(); }
  for (a in PAD_DEF) { PAD_MAP[a] = pb[a] !== undefined ? [pb[a]] : PAD_DEF[a].slice(); }
  for (a in KEYS_ALL) { KEYS_ALL[a].forEach(function (k) { if (GAME_KEYS.indexOf(k) < 0) { GAME_KEYS.push(k); } }); }
}
applyBinds();
function padAny(pad, list) {
  for (var i = 0; i < (list || []).length; i++) { var bt = pad.buttons[list[i]]; if (bt && bt.pressed) { return true; } }
  return false;
}
function keyLabel(k) {
  if (!k) { return "-"; }
  var m = { ArrowUp: "UP", ArrowDown: "DOWN", ArrowLeft: "LEFT", ArrowRight: "RIGHT", Space: "SPACE", ShiftLeft: "L SHIFT",
            ShiftRight: "R SHIFT", AltLeft: "L ALT", AltRight: "R ALT", ControlLeft: "L CTRL", ControlRight: "R CTRL",
            Enter: "ENTER", NumpadEnter: "NUM ENTER", Period: ".", Slash: "/", Semicolon: ";", Quote: "'", Comma: ",",
            Backspace: "BKSP", Tab: "TAB", CapsLock: "CAPS" };
  if (m[k]) { return m[k]; }
  return k.replace(/^Key/, "").replace(/^Digit/, "").replace(/^Numpad/, "NUM ").toUpperCase().slice(0, 8);
}
var PAD_NAMES = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "BACK", "START", "L3", "R3", "D-UP", "D-DOWN", "D-LEFT", "D-RIGHT"];
function padLabel(n) { return n === undefined ? "-" : PAD_NAMES[n] || "BTN " + n; }
function bindText(list, f) { var s = (list || []).map(f).join("/"); return s.length > 13 ? s.slice(0, 12) + "+" : s || "-"; }
// set one: if another action had that key / button, it takes this one's old one (a swap)
function bindSet(col, act, val) {
  var b = bindsLoad(), side = col === 0 ? "key" : "pad", cur = col === 0 ? KEYS_ALL : PAD_MAP;
  b[side] = b[side] || {};
  var mine = (cur[act] || [])[0];
  for (var other in cur) {
    if (other !== act && (cur[other] || []).indexOf(val) >= 0) { b[side][other] = mine !== undefined ? mine : null; }
  }
  b[side][act] = val;
  for (var o2 in b[side]) { if (b[side][o2] === null) { delete b[side][o2]; } }
  bindsSave(b); applyBinds();
}
Game.prototype.drawBinds = function () {
  var self = this, rows = BIND_ACTS.length + 2;
  this.menuBg("CONTROLS", [170, 200, 255]);
  darkenRect(8, 20, 224, rows * 9 + 22, 0.6);
  drawText("KEYBOARD", 142, 24, [150, 150, 190], 1, "c");
  drawText("CONTROLLER", 202, 24, [150, 150, 190], 1, "c");
  var bw = this.bindWait;
  for (var r = 0; r < rows; r++) {
    (function (n) {
      var y = 33 + n * 9, on = n === self.bindRow;
      if (n < BIND_ACTS.length) {
        var A = BIND_ACTS[n];
        drawText(A.n, 14, y, on ? [255, 255, 255] : [190, 190, 220], 1);
        [0, 1].forEach(function (col) {
          var x = col ? 174 : 114, sel = on && self.bindCol === col, waiting = bw && bw.act === A.id && bw.col === col;
          var txt = waiting ? (Math.floor(self.t * 3) % 2 ? "PRESS..." : "") :
                    col === 0 ? bindText(KEYS_ALL[A.id], keyLabel) : A.padNo ? A.padNo : bindText(PAD_MAP[A.id], padLabel);
          if (sel) { fillRect(x - 1, y - 2, 58, 9, pk(waiting ? [120, 60, 40] : [60, 54, 120])); }
          drawText(txt, x + 28, y, A.padNo && col ? [120, 120, 150] : sel ? [255, 230, 90] : [220, 220, 240], 1, "c");
          self.addHot(x - 1, y - 2, 58, 10, function () { self.bindRow = n; self.bindCol = col; self.bindStart(); },
                      function () { if (!self.bindWait) { self.bindRow = n; self.bindCol = col; } });
        });
      } else {
        var lb = n === BIND_ACTS.length ? "RESET TO DEFAULTS" : "BACK";
        if (on) { fillRect(60, y - 2, 120, 9, pk([60, 54, 120])); }
        drawText(lb, W / 2, y, on ? [255, 230, 90] : [190, 190, 220], 1, "c");
        self.addHot(60, y - 2, 120, 10, function () { self.bindRow = n; self.bindDo(); }, function () { self.bindRow = n; });
      }
    })(r);
  }
  drawText(bw ? (bw.col ? "PRESS A CONTROLLER BUTTON (ESC TO CANCEL)" : "PRESS A KEY (ESC TO CANCEL)") :
           "PICK ONE, THEN PRESS THE NEW KEY / BUTTON", W / 2, 33 + rows * 9 + 3, [255, 230, 140], 1, "c");
};
Game.prototype.bindStart = function () {
  var A = BIND_ACTS[this.bindRow];
  if (!A || (this.bindCol === 1 && A.padNo)) { return; }
  var snap = [];
  (navigator.getGamepads ? navigator.getGamepads() : []).forEach(function (p, i) {
    if (p) { snap[i] = p.buttons.map(function (b) { return b.pressed; }); }
  });
  this.bindWait = { act: A.id, col: this.bindCol, t: 0, snap: snap };
};
Game.prototype.bindDo = function () {
  if (this.bindRow < BIND_ACTS.length) { this.bindStart(); return; }
  if (this.bindRow === BIND_ACTS.length) { bindsSave({}); applyBinds(); Sfx.play("select"); return; }
  this.bindWait = null; this.go("settings"); this.setSel = this.setItems(false).findIndex(function (it) { return it.act === "binds"; });
};
Game.prototype.bindKeys = function (m, dt) {
  var bw = this.bindWait, rows = BIND_ACTS.length + 2;
  if (bw) {                                       // waiting for the new button
    bw.t += dt;
    if (bw.col === 1 && bw.t > 0.15) {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (var i = 0; i < pads.length; i++) {
        var p = pads[i]; if (!p) { continue; }
        for (var j = 0; j < p.buttons.length; j++) {
          var was = bw.snap[i] && bw.snap[i][j];
          if (p.buttons[j].pressed && !was) { bindSet(1, bw.act, j); this.bindWait = null; Sfx.play("select"); padPrev[i] = {}; return; }
          if (!p.buttons[j].pressed && bw.snap[i]) { bw.snap[i][j] = false; }
        }
      }
    }
    if (bw.t > 8) { this.bindWait = null; }       // gave up waiting
    return;
  }
  if (this.bindRow === undefined) { this.bindRow = 0; this.bindCol = 0; }
  if (m.up) { this.bindRow = (this.bindRow + rows - 1) % rows; }
  if (m.down) { this.bindRow = (this.bindRow + 1) % rows; }
  if (m.left || m.right) { this.bindCol = 1 - (this.bindCol || 0); }
  if (m.back) { this.bindRow = rows - 1; this.bindDo(); }
  else if (m.confirm) { this.bindDo(); }
};
document.addEventListener("keydown", function (e) {      // catching the new key
  if (typeof game === "undefined" || !game || game.state !== "binds" || !game.bindWait || game.bindWait.col !== 0) { return; }
  var k = keyName(e);
  e.preventDefault(); e.stopImmediatePropagation();
  if (k !== "Escape") { bindSet(0, game.bindWait.act, k); Sfx.play("select"); }
  game.bindWait = null;
}, true);
