// ------------------------------------------------------ keyboard + loop
var held = {}, pressed = {}, hasFocus = false;
var GAME_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space",
                 "KeyW", "KeyA", "KeyS", "KeyD", "KeyZ", "KeyX", "KeyC",
                 "KeyQ", "KeyE", "Period", "Slash", "ShiftLeft", "ShiftRight",
                 "Enter", "NumpadEnter", "KeyP", "KeyN", "Escape", "KeyV", "KeyB", "KeyR",
                 "Quote", "AltLeft", "AltRight", "KeyF", "Semicolon"];
// 1 player: every key works. 2 players: the keyboard is split in two.
// one player on a PC keyboard: the usual WASD + Space, with one key for each item direction
var KEYS_ALL = { left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
  gas: ["ArrowUp", "KeyW"], brake: ["ArrowDown", "KeyS"],          // W + S together = burnout
  hop: ["Space", "ShiftLeft", "ShiftRight"],                         // the most-pressed button gets the biggest key
  item: ["KeyE"],                    // E: item AHEAD (tar and bombs too)
  itemBack: ["KeyQ"],                // Q: item BEHIND - tap to throw back, hold to drag it behind you
  itemFwd: ["KeyE"],
  look: ["KeyR"],                    // hold to look behind you
  air: ["KeyF"] };                   // battle: hold to blow up a spare balloon
var KEYS_P1 = { left: ["KeyA"], right: ["KeyD"], gas: ["KeyW"], brake: ["KeyS"],
  hop: ["Space", "ShiftLeft"], item: ["KeyE"], itemBack: ["KeyQ"],
  itemFwd: ["KeyE"], look: ["KeyR"], air: ["KeyF"] };
var KEYS_P2 = { left: ["ArrowLeft"], right: ["ArrowRight"], gas: ["ArrowUp"],
  brake: ["ArrowDown"], hop: ["ShiftRight", "Period"],
  item: ["Enter", "NumpadEnter", "Slash"], itemBack: ["Quote"],
  itemFwd: ["Semicolon"], look: ["Comma"], air: ["KeyL"] };
function keyName(e) {
  if (e.code) { return e.code; }
  var map = { 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight",
              40: "ArrowDown", 32: "Space", 13: "Enter", 27: "Escape",
              16: "ShiftLeft" };
  return map[e.keyCode] || ("Key" + String.fromCharCode(e.keyCode));
}
document.addEventListener("keydown", function (e) {
  if (typeof game !== "undefined" && game) { game.lastInputT = game.t; }
  Sfx.unlock();
  // typing in a text box (chat, names): every key is the box's - no game keys, no M = mute
  var tg = e.target, tn = tg && tg.tagName;
  if ((tn === "INPUT" || tn === "TEXTAREA" || (tg && tg.isContentEditable)) && keyName(e) !== "Escape") { return; }
  if (typeof game !== "undefined" && game && game.state === "type" && keyName(e) !== "Escape") { return; }
  if (keyName(e) === "KeyM") { Sfx.toggleMute(); }
  var k = keyName(e);
  hasFocus = true;
  if (!held[k]) { pressed[k] = true; }
  held[k] = true;
  if (GAME_KEYS.indexOf(k) >= 0) { e.preventDefault(); }
});
document.addEventListener("keyup", function (e) {
  var k = keyName(e);
  held[k] = false;
  if (k === "AltLeft" || k === "AltRight") { e.preventDefault(); }   // don't open browser menus
});
window.addEventListener("blur", function () { held = {}; });
canvas.addEventListener("mousedown", function () { hasFocus = true; canvas.focus(); });
// clicks / taps on the game screen go to the menus' clickable areas
// presses act when let go (still on the same thing); sliding off cancels.
// On touch, a list item is picked by the first tap and opened by the second.
function canvasXY(e) {
  var r = canvas.getBoundingClientRect(), cs = getComputedStyle(canvas);
  var bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
  return [(e.clientX - r.left - bl) * FBW / canvas.clientWidth, (e.clientY - r.top - bt) * H / canvas.clientHeight];
}
canvas.addEventListener("pointerdown", function (e) {
  hasFocus = true;
  if (!game) { return; }
  game.lastInputT = game.t;                       // (someone's using the menus: no attract demo)
  if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (pcErr) { } }
  var p = canvasXY(e);
  if (hudEditDown(e.pointerId, p[0], p[1])) { return; }     // HUD layout editor: drag / pinch
  game.pressAt(p[0], p[1], e.pointerType !== "mouse");
});
canvas.addEventListener("pointermove", function (e) {
  if (!game) { return; }
  game.lastInputT = game.t;
  var p = canvasXY(e);
  if (hudEditMove(e.pointerId, p[0], p[1])) { return; }
  if (game.press) { game.pressMove(p[0], p[1]); }
  else if (e.pointerType === "mouse") { game.hoverAt(p[0], p[1]); }     // mouse hover in menus
});
canvas.addEventListener("pointerup", function (e) {
  if (!game) { return; }
  var p = canvasXY(e);
  if (hudEditUp(e.pointerId)) { return; }
  game.pressUp(p[0], p[1]);
});
canvas.addEventListener("pointercancel", function (e) { hudEditUp(e.pointerId); if (game) { game.press = null; } });
function anyHeld(list) {
  for (var i = 0; i < list.length; i++) { if (held[list[i]]) { return true; } }
  return false;
}
function anyPressed(list) {
  for (var i = 0; i < list.length; i++) { if (pressed[list[i]]) { return true; } }
  return false;
}

// ---- game controllers (standard layout: A=0 B=1 X=2 Y=3 LB=4 RB=5
// LT=6 RT=7 Back=8 Start=9, d-pad 12-15)
// A controller only counts after you press one of its buttons, so a
// joystick, wheel or other device with an off-centre stick can't steer
// the kart on its own.
var padPrev = [], padActive = {};
var padsBlocked = false;
function getPads() {
  // some embedded previews (e.g. Claude on PC) forbid the gamepad API and it
  // throws - treat that as "no controllers" instead of crashing the game
  var list = [], raw = [];
  if (navigator.getGamepads && !padsBlocked) {
    try { raw = navigator.getGamepads() || []; } catch (e) { padsBlocked = true; raw = []; }
  }
  for (var i = 0; i < raw.length; i++) {
    var gp = raw[i];
    if (!gp || !gp.connected || gp.mapping !== "standard") { continue; }
    if (!padActive[gp.index]) {
      for (var bn = 0; bn < gp.buttons.length; bn++) {
        if (gp.buttons[bn] && gp.buttons[bn].pressed) { padActive[gp.index] = true; Sfx.unlock(); lastInput = "pad"; }
      }
    }
    if (padActive[gp.index]) { list.push(gp); }
  }
  return list;
}
function padCount() { return getPads().length; }
// a face / shoulder button set to ITEM BEHIND / AHEAD throws on its own
// (the d-pad ones just aim, with the item button)
function padBtnItem(pad, list) {
  for (var i = 0; i < (list || []).length; i++) {
    var n = list[i], bt = pad.buttons[n];
    if (n !== 12 && n !== 13 && bt && bt.pressed) { return true; }
  }
  return false;
}
function padState(pad, i) {
  var b = function (n) { return !!(pad.buttons[n] && pad.buttons[n].pressed); };
  var prev = padPrev[i] || {};
  var ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
  if (Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) { lastInput = "pad"; }
  for (var pbn = 0; pbn < pad.buttons.length; pbn++) { if (b(pbn)) { lastInput = "pad"; break; } }
  if (Math.abs(ax) < 0.35) { ax = 0; }            // dead zone
  if (Math.abs(ay) < 0.35) { ay = 0; }
  var now = { left: b(14) || ax < -0.5, right: b(15) || ax > 0.5,
              up: b(12) || ay < -0.5, down: b(13) || ay > 0.5,
              a: b(0), back: b(8), start: b(9), b: b(1), ls: padAny(pad, PAD_MAP.emote), rs: padAny(pad, PAD_MAP.spray) };
  var s = {
    steer: ax !== 0 ? Math.max(-1, Math.min(1, ax)) :
           (b(14) ? -1 : 0) + (b(15) ? 1 : 0),
    gas: padAny(pad, PAD_MAP.gas), brake: padAny(pad, PAD_MAP.brake), hop: padAny(pad, PAD_MAP.hop),
    item: padAny(pad, PAD_MAP.item) || padBtnItem(pad, PAD_MAP.itemBack) || padBtnItem(pad, PAD_MAP.itemFwd),
    left: now.left && !prev.left, right: now.right && !prev.right,
    up: now.up && !prev.up, down: now.down && !prev.down,
    confirm: (now.a && !prev.a) || (now.start && !prev.start),
    start: now.start && !prev.start, back: (now.back && !prev.back),
    bBtn: now.b && !prev.b,
    emote: now.ls && !prev.ls,                 // left stick click: shout an emote
    spray: now.rs && !prev.rs,                 // right stick click: spray your tag
    // d-pad, or the stick pushed firmly straight down / up (not while steering)
    aimBack: padAny(pad, PAD_MAP.itemBack) || (ay > 0.8 && Math.abs(ax) < 0.45),
    aimFwd: padAny(pad, PAD_MAP.itemFwd) || (ay < -0.8 && Math.abs(ax) < 0.45),
    look: padAny(pad, PAD_MAP.look) || (pad.axes.length > 3 && pad.axes[3] > 0.7),   // right stick down: look behind
    air: padAny(pad, PAD_MAP.air)
  };
  padPrev[i] = now;
  return s;
}

// ---- on-screen touch controls (phones / tablets)
var touchHeld = {}, padSteer = 0, autoGas = true, itemLocked = false, lockSawHeld = false, lockFiring = false;
var touchUI = document.getElementById("touch");
// 1 player with a controller in use: hide the on-screen buttons.
// Touch the screen again and they come back.
var lastInput = "touch";
document.addEventListener("touchstart", function () { lastInput = "touch"; }, true);
// Several players: the on-screen buttons are player 1's, unless there's a
// controller for every player - then they go away.
function syncTouchUI(nPads) {
  if (!IS_TOUCH) { return; }
  var np = game ? game.players : 1;
  var hide = np === 1 ? lastInput === "pad" : nPads >= np;
  if (game && game.state === "hudedit" && !editing) { hide = true; }   // the HUD-only editor needs the whole screen
  // menus get the whole screen (they're all tappable); the buttons come back for races and the layout editor
  if (game && game.state !== "race" && !editing) { hide = true; }
  var want = hide ? "none" : "";
  if (touchUI.style.display !== want) { touchUI.style.display = want; }
  var bat = !!(game && game.race && game.race.mode === "battle");     // AIR UP only shows in battles
  if (touchUI.classList.contains("battle") !== bat) { touchUI.classList.toggle("battle", bat); }
}
var padEl = document.getElementById("pad");
if (IS_TOUCH) { touchUI.className = ""; }
// Stop the phone zooming on double-taps / pinches anywhere in the game.
function noZoom(e) { if (e.cancelable) { e.preventDefault(); } }
touchUI.addEventListener("touchstart", noZoom, { passive: false });
touchUI.addEventListener("touchend", noZoom, { passive: false });
canvas.addEventListener("touchstart", noZoom, { passive: false });
canvas.addEventListener("touchend", noZoom, { passive: false });
document.addEventListener("gesturestart", noZoom, { passive: false });
document.addEventListener("dblclick", noZoom, { passive: false });
// sound can only start from a real tap / click (phones need touchend)
document.addEventListener("touchend", function () { Sfx.unlock(); }, true);
document.addEventListener("mousedown", function () { Sfx.unlock(); }, true);   // computers
var lastTouchEnd = 0;
document.addEventListener("touchend", function (e) {
  var now = Date.now();
  if (now - lastTouchEnd < 350) { noZoom(e); }
  lastTouchEnd = now;
}, { passive: false });
document.addEventListener("touchmove", function (e) {
  if (e.touches && e.touches.length > 1) { noZoom(e); }
}, { passive: false });

function bindButton(el) {
  var k = el.getAttribute("data-k");
  el.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    hasFocus = true;
    if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (pcErr) { } }
    if (k === "auto") {
      autoGas = !autoGas;
      el.textContent = autoGas ? "AUTO GAS ON" : "AUTO GAS OFF";
      return;
    }
    touchHeld[k] = true; pressed["T_" + k] = true;
    el.classList.add("on");
  });
  function release() {
    if (k === "item" && itemLocked) { return; }      // slid to lock: keep holding
    touchHeld[k] = false;
    el.classList.remove("on");
  }
  el.addEventListener("pointerup", release);
  el.addEventListener("pointercancel", release);
  el.addEventListener("lostpointercapture", release);
}
// ITEM button gestures:
//   hold                    = drag it behind you, let go to throw
//   swipe UP while holding  = LOCK it behind you (let go, it stays held);
//                             tap ITEM again to let it fly
//   swipe down while holding = throw it behind on release
(function () {
  var itemBtn = touchUI.querySelector('[data-k="item"]'), x0 = null, y0 = null, wasLocked = false;
  if (!itemBtn) { return; }
  var LOCK_PX = function () { return Math.max(26, Math.min(window.innerWidth, window.innerHeight) * 0.07); };
  function cls(name, on) {
    var c = itemBtn.className.replace(new RegExp(" ?\\b" + name + "\\b", "g"), "");
    itemBtn.className = on ? c + " " + name : c;
  }
  itemBtn.addEventListener("pointerdown", function (e) {
    x0 = e.clientX; y0 = e.clientY; itemSwipe = false;
    wasLocked = itemLocked; itemLocked = false;          // a tap on a locked item = let it fly
    lockFiring = wasLocked;                              // (and it flies forward - unless you swipe down)
    cls("lock", false);
    if (!wasLocked) { cls("arm", true); itemBtn.style.setProperty("--p", 0); }
  });
  itemBtn.addEventListener("pointermove", function (e) {
    if (y0 === null) { return; }
    var dx = e.clientX - x0, dy = e.clientY - y0;
    if (!wasLocked && !itemLocked) {
      var p = Math.max(0, Math.min(1, -dy / LOCK_PX()));
      itemBtn.style.setProperty("--p", p.toFixed(2));
      if (p >= 1 && Math.abs(dx) < -dy) {                 // swiped up far enough: lock
        itemLocked = true; cls("arm", false); cls("lock", true);
        if (navigator.vibrate) { try { navigator.vibrate(25); } catch (er) { } }
      }
    }
    if (dy > 18) { itemSwipe = "down"; }
  });
  function done() {
    setTimeout(function () { itemSwipe = false; lockFiring = false; }, 120); x0 = y0 = null;
    cls("arm", false); itemBtn.style.setProperty("--p", 0);
    if (itemLocked) { touchHeld.item = true; }           // keep holding it for you
    else { cls("lock", false); }
  }
  itemBtn.addEventListener("pointerup", done);
  itemBtn.addEventListener("pointercancel", done);
})();
function unlockItem() {           // item used up or lost: drop the lock
  if (!itemLocked) { return; }
  itemLocked = false; touchHeld.item = false; lockSawHeld = false;
  var ib = touchUI.querySelector('[data-k="item"]');
  if (ib) { ib.className = ib.className.replace(/ ?\b(lock|on|arm)\b/g, ""); }
}

// ---- tilt steering: tip the phone like a steering wheel. Uses which way
// gravity points across the screen, so it works however the phone is held.
var TILT_OK = IS_TOUCH && typeof DeviceOrientationEvent !== "undefined";
var tiltSteer = 0, tiltLive = false, tiltAsk = false, tiltBlocked = false;
function tiltOn() { return TILT_OK && Settings.get("tilt", false); }
window.addEventListener("deviceorientation", function (e) {
  if (e.beta === null || e.gamma === null) { return; }
  tiltLive = true;
  var d = Math.PI / 180, b = e.beta * d, g = e.gamma * d;
  var gx = Math.sin(g) * Math.cos(b), gy = -Math.sin(b);          // gravity across the phone
  var a = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * d;
  var across = gx * Math.cos(a) - gy * Math.sin(a);              // ... across the screen
  var deg = Math.asin(Math.max(-1, Math.min(1, across))) / d;
  var dz = 2.5, full = 24;                                       // dead zone, full lock (degrees)
  var v = Math.abs(deg) < dz ? 0 : (deg - (deg > 0 ? dz : -dz)) / (full - dz);
  tiltSteer = Math.max(-1, Math.min(1, v));
});
// iPhones ask permission first, and only from a real tap
function tiltPermission(cb) {
  var D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === "function") {
    D.requestPermission().then(function (r) { cb(r === "granted"); }).catch(function () { cb(false); });
  } else { cb(true); }
}
function tiltAskNow() {
  if (tiltAsk || (tiltOn() && !tiltLive)) {
    tiltAsk = false;
    tiltPermission(function (ok) { tiltBlocked = !ok; });
  }
}
document.addEventListener("touchend", tiltAskNow, true);
document.addEventListener("click", tiltAskNow, true);
// what the settings screen says about tilt
function tiltStatus() {
  if (!tiltOn()) { return "STEER BY TIPPING YOUR PHONE"; }
  if (tiltLive) { return "TIP THE PHONE LIKE A WHEEL TO STEER"; }
  if (tiltBlocked) { return "MOTION BLOCKED - OPEN THE GAME IN SAFARI/CHROME"; }
  return "TAP ANYWHERE TO ALLOW MOTION ACCESS";
}
function setTilt(on) {
  Settings.set("tilt", !!on);
  if (on) { tiltAsk = true; }
}
// ---- CRT filter overlay, lined up with the game screen
function applyCRT() {
  var on = !!Settings.get("crt", false), el = document.getElementById("crt");
  document.body.classList.toggle("crt", on);
  if (!on || !el) { return; }
  var r = canvas.getBoundingClientRect();
  el.style.left = Math.floor(r.left) + "px"; el.style.top = Math.floor(r.top) + "px";      // cover every pixel
  el.style.width = (Math.ceil(r.right) - Math.floor(r.left)) + "px";
  el.style.height = (Math.ceil(r.bottom) - Math.floor(r.top)) + "px";
  el.style.setProperty("--px", (r.height / H) + "px");
}
var tbtns = touchUI.getElementsByTagName("button");
for (var bi = 0; bi < tbtns.length; bi++) { bindButton(tbtns[bi]); }

// ---- custom button layout (landscape): drag to move, size and see-through
// sliders. Saved on this device. Positions are fractions of the screen.
var LAYOUT_IDS = ["pad", "item", "drift", "brake", "gas"];
function layoutEl(id) { return id === "pad" ? padEl : touchUI.querySelector('[data-k="' + id + '"]'); }
function applyLayout() {
  var L = Settings.get("layout", null), land = touchUI.className.indexOf("land") >= 0;
  LAYOUT_IDS.forEach(function (id) {
    var el = layoutEl(id), c = L && L[id];
    if (!el) { return; }
    if (!c || !land) {
      el.style.position = el.style.left = el.style.top = el.style.right = el.style.bottom = "";
      el.style.transform = el.style.opacity = el.style.transformOrigin = "";
      return;
    }
    el.style.position = "fixed"; el.style.right = el.style.bottom = "auto";
    el.style.left = (c.x * window.innerWidth) + "px"; el.style.top = (c.y * window.innerHeight) + "px";
    el.style.transformOrigin = "0 0"; el.style.transform = "translateZ(0) scale(" + c.s + ")";
    el.style.opacity = c.o;
  });
}
var editing = null;
// One layout editor for everything on screen: tap any button OR any HUD item
// (lap/time, item box, place, map) to pick it, drag it to move it, pinch or
// use the SIZE slider to resize it. The slider bar itself can be dragged out
// of the way by its grip.
function openLayoutEditor() {
  if (!IS_TOUCH || editing) { return; }
  if (touchUI.className.indexOf("land") < 0) { return; }   // landscape only
  var L = Settings.get("layout", null) || {};
  LAYOUT_IDS.forEach(function (id) {       // start from where things are now
    if (L[id]) { return; }
    var r = layoutEl(id).getBoundingClientRect();
    L[id] = { x: r.left / window.innerWidth, y: r.top / window.innerHeight, s: 1, o: 1 };
  });
  editing = { L: L, sel: "gas" };
  Settings.set("layout", L); applyLayout();
  if (game) { game.hudHtml = true; game.hudEditOpen(game.state); game.hudSel = null; }   // the sample HUD behind, grabbable
  var bar = document.createElement("div");
  bar.id = "lbar";
  bar.innerHTML = '<span id="lgrip">&#8942;&#8942;</span><b id="lname"></b>' +
    '<label>SIZE <input id="lsize" type="range" min="0.6" max="1.8" step="0.05"></label>' +
    '<label id="lopl">OPACITY <input id="lop" type="range" min="0.15" max="1" step="0.05"></label>' +
    '<button id="lreset">RESET</button><button id="ldone">DONE</button>';
  document.body.appendChild(bar);
  var BP = Settings.get("lbarPos", null);             // where you last left the bar
  if (BP) { bar.style.left = (BP.x * window.innerWidth) + "px"; bar.style.top = (BP.y * window.innerHeight) + "px"; bar.style.transform = "none"; }
  document.body.className += " editing";
  var NAMES = { pad: "STEER PAD", item: "ITEM", drift: "HOP", brake: "BRAKE", gas: "GAS" };
  var sz = document.getElementById("lsize");
  function isHud() { return editing.sel.indexOf("hud:") === 0; }
  function show() {
    if (isHud()) {                                   // a HUD item: its size steps on the slider, no opacity
      var hid = editing.sel.slice(4), st = HUD_STEPS[hid], cur = hudOX(function () { return hudAt(hid).s; }), ci = 0;
      st.forEach(function (v, j) { if (Math.abs(v - cur) < Math.abs(st[ci] - cur)) { ci = j; } });
      document.getElementById("lname").textContent = HUD_NAMES[hid];
      sz.min = 0; sz.max = st.length - 1; sz.step = 1; sz.value = ci;
      document.getElementById("lop").value = hudOpacity(hid);
      if (game) { game.hudSel = hid; }
    } else {
      var c = editing.L[editing.sel];
      document.getElementById("lname").textContent = NAMES[editing.sel];
      sz.min = 0.6; sz.max = 1.8; sz.step = 0.05; sz.value = c.s;
      document.getElementById("lop").value = c.o; document.getElementById("lopl").style.display = "";
      if (game) { game.hudSel = null; }
    }
    LAYOUT_IDS.forEach(function (id) { layoutEl(id).classList.toggle("lsel", id === editing.sel); });
  }
  sz.oninput = function () {
    if (isHud()) { var hid = editing.sel.slice(4), v = +this.value; hudOX(function () { var h = hudAt(hid); hudSet(hid, h.x, h.y, HUD_STEPS[hid][v]); }); return; }
    editing.L[editing.sel].s = +this.value; Settings.set("layout", editing.L); applyLayout();
  };
  document.getElementById("lop").oninput = function () {
    if (isHud()) { var hid2 = editing.sel.slice(4), ov = +this.value; hudOX(function () { hudSetOpacity(hid2, ov); }); return; }
    editing.L[editing.sel].o = +this.value; Settings.set("layout", editing.L); applyLayout(); };
  document.getElementById("lreset").onclick = function () { closeLayoutEditor(true); };
  document.getElementById("ldone").onclick = function () { closeLayoutEditor(false); };
  // drag the bar by its grip
  document.getElementById("lgrip").addEventListener("pointerdown", function (e) {
    e.preventDefault(); e.stopPropagation();
    var r = bar.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top, pid = e.pointerId;
    bar.style.transform = "none";
    function mv(ev) {
      if (ev.pointerId !== pid) { return; }
      var nx = Math.max(0, Math.min(window.innerWidth - r.width, ev.clientX - ox)), ny = Math.max(0, Math.min(window.innerHeight - r.height, ev.clientY - oy));
      bar.style.left = nx + "px"; bar.style.top = ny + "px";
    }
    function up(ev) {
      if (ev.pointerId !== pid) { return; }
      document.removeEventListener("pointermove", mv, true); document.removeEventListener("pointerup", up, true);
      var rr = bar.getBoundingClientRect(); Settings.set("lbarPos", { x: rr.left / window.innerWidth, y: rr.top / window.innerHeight });
    }
    document.addEventListener("pointermove", mv, true); document.addEventListener("pointerup", up, true);
  });
  show();
  editing.show = show;
}
// a HUD item was tapped in the editor: pick it
function layoutPickHud(id) {
  if (!editing) { return; }
  editing.sel = "hud:" + id; if (editing.show) { editing.show(); }
}
function closeLayoutEditor(reset) {
  if (!editing) { return; }
  if (reset) { Settings.set("layout", null); Settings.set("hud", null); }
  var bar = document.getElementById("lbar"); if (bar) { bar.parentNode.removeChild(bar); }
  document.body.className = document.body.className.replace(/ editing/g, "");
  LAYOUT_IDS.forEach(function (id) { layoutEl(id).classList.remove("lsel"); });
  editing = null; applyLayout();
  if (game && game.state === "hudedit") { game.hudHtml = false; game.go(game.hudBack || "settings"); }
}
// while editing, every control is a drag handle instead of a button
document.addEventListener("pointerdown", function (e) {
  if (!editing) { return; }
  var id = null;
  LAYOUT_IDS.forEach(function (k) { if (layoutEl(k).contains(e.target)) { id = k; } });
  if (!id) { return; }
  e.preventDefault(); e.stopPropagation();
  editing.sel = id; editing.show();
  var c = editing.L[id], sx = e.clientX, sy = e.clientY, cx0 = c.x, cy0 = c.y, pid = e.pointerId;
  function mv(ev) {
    if (ev.pointerId !== pid || Object.keys(LPINCH.pts).length > 1) { return; }
    c.x = Math.max(0, Math.min(0.95, cx0 + (ev.clientX - sx) / window.innerWidth));
    c.y = Math.max(0, Math.min(0.95, cy0 + (ev.clientY - sy) / window.innerHeight));
    applyLayout();
  }
  function up(ev) {
    if (ev.pointerId !== pid) { return; }
    document.removeEventListener("pointermove", mv, true);
    document.removeEventListener("pointerup", up, true);
    Settings.set("layout", editing.L);
  }
  document.addEventListener("pointermove", mv, true);
  document.addEventListener("pointerup", up, true);
}, true);
// pinch with two fingers (anywhere) while editing: resizes the picked button
var LPINCH = { pts: {}, d0: 0, s0: 1 };
document.addEventListener("pointerdown", function (e) {
  if (!editing || e.pointerType === "mouse" || editing.sel.indexOf("hud:") === 0) { return; }
  LPINCH.pts[e.pointerId] = [e.clientX, e.clientY];
  var ks = Object.keys(LPINCH.pts);
  if (ks.length === 2) {
    var a = LPINCH.pts[ks[0]], b = LPINCH.pts[ks[1]];
    LPINCH.d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; LPINCH.s0 = editing.L[editing.sel].s;
  }
}, true);
document.addEventListener("pointermove", function (e) {
  if (!editing || !LPINCH.pts[e.pointerId]) { return; }
  LPINCH.pts[e.pointerId] = [e.clientX, e.clientY];
  var ks = Object.keys(LPINCH.pts);
  if (ks.length === 2) {
    var a = LPINCH.pts[ks[0]], b = LPINCH.pts[ks[1]], c = editing.L[editing.sel];
    c.s = Math.max(0.6, Math.min(1.8, LPINCH.s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / LPINCH.d0));
    applyLayout(); if (editing.show) { editing.show(); }
    e.preventDefault();
  }
}, true);
function lpinchEnd(e) {
  if (!LPINCH.pts[e.pointerId]) { return; }
  delete LPINCH.pts[e.pointerId];
  if (editing) { Settings.set("layout", editing.L); }
}
document.addEventListener("pointerup", lpinchEnd, true);
document.addEventListener("pointercancel", lpinchEnd, true);
// steering pad: analog - the further from the middle, the harder you turn
var padId = null, padDown = false, padAhead = false, itemSwipe = false, padLastXY = null;
function padLit(e) {                                    // the AHEAD / BACK label you're on lights up...
  var u = document.getElementById("padUp"), d = document.getElementById("padDn");
  if (u) { u.classList.toggle("lit", !!padAhead); }
  if (d) { d.classList.toggle("lit", !!padDown); }
  // ...and a bubble floats above your thumb (where you can see it) saying where your item will go
  var cue = document.getElementById("padCue");
  if (!cue) { return; }
  if (e) { padLastXY = [e.clientX, e.clientY]; }
  var racing = typeof game !== "undefined" && game && game.state === "race" && game.race && game.race.state === "race";
  var me = racing && game.race.humans[0], it = me && !me.ai && (me.held || (me.roll <= 0 && (me.item || me.tri)));
  if (padId === null || !padLastXY || !it || !AIM_SHOW[it]) { cue.style.display = "none"; return; }   // only with an item that can go either way
  var back = me.aimDir({ aimFwd: padAhead, aimBack: padDown }, it) < 0;   // (tar drops behind unless you push ahead)
  cue.className = back ? "back" : "";
  document.getElementById("padCueA").innerHTML = back ? "&#9660;" : "&#9650;";
  document.getElementById("padCueT").textContent = back ? "BEHIND" : "AHEAD";
  var lift = Math.min(window.innerWidth, window.innerHeight) * 0.13;   // well clear of your thumb
  cue.style.left = padLastXY[0] + "px"; cue.style.top = (padLastXY[1] - lift) + "px";
  cue.style.display = "block";
}
function padMove(e) {
  var r = padEl.getBoundingClientRect();
  var rel = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  padSteer = Math.max(-1, Math.min(1, rel * 1.6));
  // slide your thumb to the bottom of the pad = aim items behind
  var ry = (e.clientY - r.top) / r.height;
  // aim needs a deliberate push (not just steering): straight up / down near the middle
  padDown = ry > 0.72 && Math.abs(rel) < 0.55; padAhead = ry < 0.2 && Math.abs(rel) < 0.45;
  padLit(e);
  // menus: the pad is a 4-way d-pad. Pressing, or sliding into a new
  // direction, moves one step.
  var dx = rel, dy = (ry - 0.5) * 2, dir = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 0.25) {
    dir = Math.abs(dy) * 1.2 > Math.abs(dx) ? (dy < 0 ? "up" : "down") : (dx < 0 ? "left" : "right");
  }
  if (dir && dir !== padDir) { pressed["T_" + dir] = true; }
  padDir = dir;
}
var padDir = null;
padEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  hasFocus = true; padId = e.pointerId;
  if (padEl.setPointerCapture) { try { padEl.setPointerCapture(e.pointerId); } catch (pcErr) { } }
  padDir = null;
  padMove(e);                                           // (also a menu step)
  padEl.classList.add("on");
});
padEl.addEventListener("pointermove", function (e) {
  if (e.pointerId === padId) { padMove(e); }
});
function padUp(e) {
  if (e.pointerId !== padId) { return; }
  padId = null; padSteer = 0; padDown = false; padAhead = false; padDir = null; padEl.classList.remove("on"); padLit();
}
padEl.addEventListener("pointerup", padUp);
padEl.addEventListener("pointercancel", padUp);
padEl.addEventListener("lostpointercapture", padUp);
document.addEventListener("contextmenu", function (e) { e.preventDefault(); });

// Builds everyone's controls for this frame.
// Who drives what:
//  - 1 player: everything (keys, every controller, the touch buttons)
//  - more: the touch buttons are player 1 (unless every player has a
//    controller), and controllers go to the other players in order;
//    the keyboard is split WASD = P1, arrows = P2.
var MAX_PLAYERS = 4;
function touchIsP1(nPads, players) { return IS_TOUCH && players > 1 && nPads < players; }
function readInputs(state, players) {
  var pads = getPads().map(padState), inRace = state === "race";
  players = players || 1;
  syncTouchUI(pads.length);
  var tP1 = touchIsP1(pads.length, players);
  var padsFor = function (pl) {
    if (players <= 1) { return pl === 0 ? pads : []; }
    var ix = tP1 ? pl - 1 : pl;
    return ix >= 0 && pads[ix] ? [pads[ix]] : [];
  };
  var menu = new Controls(), i;
  menu.confirm = !!(pressed.Enter || pressed.NumpadEnter ||
    (!inRace && (pressed.Space || pressed.T_start || pressed.T_gas)));
  menu.back = !!(pressed.Escape || pressed.T_back);
  menu.pause = !!(pressed.KeyP || (inRace && pressed.T_start));
  menu.mapView = !!(inRace && pressed.KeyN);              // N: swap the map / live top-down view
  menu.left = anyPressed(["ArrowLeft", "KeyA", "T_left"]);
  menu.right = anyPressed(["ArrowRight", "KeyD", "T_right"]);
  menu.up = anyPressed(["ArrowUp", "KeyW", "T_up"]);
  menu.down = anyPressed(["ArrowDown", "KeyS", "T_down"]);
  for (i = 0; i < pads.length; i++) {
    var ps = pads[i];
    var menuish = !inRace || (game && game.race && (game.race.paused || game.race.state === "finish"));   // pause menu: pads drive it too
    if (inRace) { menu.pause = menu.pause || ps.start; menu.back = menu.back || ps.back; }
    if (menuish) {
      menu.confirm = menu.confirm || ps.confirm;
      menu.back = menu.back || ps.back || ps.bBtn;
    }
    menu.left = menu.left || ps.left; menu.right = menu.right || ps.right;
    menu.up = menu.up || ps.up; menu.down = menu.down || ps.down;
  }
  // per-player menu nav (driver / kart select): nav[0..3], nav.any = anyone
  var KEYNAV = [["KeyA", "KeyD", "KeyW", "KeyS"], ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]];
  var nav = [];
  for (i = 0; i < MAX_PLAYERS; i++) {
    var kn = KEYNAV[i] || [], pp = padsFor(i), nv = { left: !!pressed[kn[0]], right: !!pressed[kn[1]], up: !!pressed[kn[2]], down: !!pressed[kn[3]] };
    for (var pj = 0; pj < pp.length; pj++) {
      nv.left = nv.left || pp[pj].left; nv.right = nv.right || pp[pj].right;
      nv.up = nv.up || pp[pj].up; nv.down = nv.down || pp[pj].down;
    }
    if (i === 0 && (tP1 || players === 1)) {           // the touch d-pad is player 1's
      nv.left = nv.left || !!pressed.T_left; nv.right = nv.right || !!pressed.T_right;
      nv.up = nv.up || !!pressed.T_up; nv.down = nv.down || !!pressed.T_down;
    }
    nav.push(nv);
  }
  nav.any = { left: menu.left, right: menu.right, up: menu.up, down: menu.down };
  // emotes: keys 1-4 pick one; the CHAT button / a stick click goes round them
  var emote = pressed.Digit1 ? 1 : pressed.Digit2 ? 2 : pressed.Digit3 ? 3 : pressed.Digit4 ? 4 : pressed.T_emote ? "next" : 0;
  for (i = 0; i < pads.length && !emote; i++) { if (pads[i].emote) { emote = "next"; } }
  var spray = !!(anyPressed(KEYS_ALL.spray || ["KeyG"]) || pressed.T_spray);
  if (!emote && anyPressed(KEYS_ALL.emote || [])) { emote = "next"; }
  for (i = 0; i < pads.length; i++) { if (pads[i].spray) { spray = true; } }
  // driving controls
  var p = [];
  for (i = 0; i < Math.max(2, players); i++) {
    var keys = players === 1 ? KEYS_ALL : i === 0 ? KEYS_P1 : i === 1 ? KEYS_P2 : null;
    var c = new Controls(), steer = 0;
    if (keys) {
      steer = (anyHeld(keys.right) ? 1 : 0) - (anyHeld(keys.left) ? 1 : 0);
      c.gas = anyHeld(keys.gas); c.brake = anyHeld(keys.brake);
      // a tap shorter than one frame still counts (pressed = this frame)
      c.drift = anyHeld(keys.hop) || anyPressed(keys.hop);
      c.itemDown = anyHeld(keys.item) || anyPressed(keys.item);
      var ib = anyHeld(keys.itemBack) || anyPressed(keys.itemBack);
      if (ib) { c.itemDown = true; c.aimBack = true; }
      if (anyHeld(keys.itemFwd) || anyPressed(keys.itemFwd)) { c.itemDown = true; c.aimFwd = true; }
      c.lookBack = anyHeld(keys.look || []);
      c.air = anyHeld(keys.air || []);
    }
    var myPads = padsFor(i);
    for (var j = 0; j < myPads.length; j++) {
      var q = myPads[j];
      steer += q.steer; c.gas = c.gas || q.gas; c.brake = c.brake || q.brake;
      c.drift = c.drift || q.hop; c.itemDown = c.itemDown || q.item;
      c.aimBack = c.aimBack || q.aimBack; c.aimFwd = c.aimFwd || q.aimFwd;
      c.lookBack = c.lookBack || q.look; c.air = c.air || q.air;
    }
    if (i === 0 && (players === 1 || tP1)) {   // touch drives player 1
      steer += padSteer;
      c.brake = c.brake || !!touchHeld.brake || !!touchHeld.burn;   // BURN: gas and brake together
      c.gas = c.gas || !!touchHeld.gas || !!touchHeld.burn;
      c.burnHeld = !!touchHeld.burn;           // (BURN's brake isn't "aim backwards")
      c.air = c.air || !!touchHeld.air;
      c.gasManual = c.gas;                     // what the player is actually pressing
      // auto gas takes over once the race is on (not during the countdown)
      if (IS_TOUCH && autoGas && !c.brake && !(game && game.race && game.race.state !== "race")) {   // (BURN holds brake: no auto gas fight)
        c.gas = true;
      }
      c.drift = c.drift || !!touchHeld.drift || !!pressed.T_drift;
      c.lookBack = c.lookBack || !!touchHeld.look;
      if (itemLocked) {           // locked item gone (used, hit, race over)? drop the lock
        var lk = game && game.race && game.race.humans && game.race.humans[0];
        if (lk && lk.held) { lockSawHeld = true; }
        // gone: used, or knocked off by a hit (even if a new item's waiting in the box)
        if (!inRace || !lk || (!lk.item && !lk.held) || (lockSawHeld && !lk.held)) { unlockItem(); }
      }
      c.itemDown = c.itemDown || !!touchHeld.item || !!pressed.T_item;
      // the steering thumb drifting into BACK doesn't count while an item's locked behind you
      c.aimBack = c.aimBack || (padDown && !itemLocked && !lockFiring) || itemSwipe === "down";
      c.aimFwd = c.aimFwd || padAhead;
      if (IS_TOUCH) { padLit(); }                // (the cue keeps up when an item arrives under a still thumb)
      if (tiltOn() && inRace) { steer += tiltSteer; c.tilt = true; c.padSteer = padSteer; }   // (tilt: drifts charge by holding)
    }
    if (c.gasManual === undefined) { c.gasManual = c.gas; }
    if (game && game.race && game.race.mirror && inRace) { steer = -steer; if (c.padSteer) { c.padSteer = -c.padSteer; } }   // mirror mode
    c.steer = Math.max(-1, Math.min(1, steer));
    p.push(c);
  }
  return { menu: menu, nav: nav, p: p, emote: emote, spray: spray };
}

function fit() {
  setFBW(wantFBW(), wantH());             // match the screen's shape (wide or tall)
  var vw = window.innerWidth, vh = window.innerHeight;
  var sys = document.getElementById("sys");
  var portrait = vh > vw, vmin = Math.min(vw, vh) / 100;
  var safe = document.getElementById("safe").getBoundingClientRect();
  var insetTop = safe.top, insetSide = Math.max(safe.left, vw - safe.right);
  // landscape on a phone: the game fills the whole screen and the
  // see-through buttons float on top of it
  var bezel = IS_TOUCH && portrait ? 4.4 * vmin : 0;
  vw -= 2 * insetSide + bezel; vh -= insetTop + bezel;
  var availH = IS_TOUCH && portrait ? vh * 0.55 : vh;
  var s = Math.min(vw / FBW, availH / H);
  if (IS_TOUCH) {
    touchUI.className = portrait ? "" : "land";
    document.body.className = portrait ? "app" : "app full";
    TOUCH_FULL = !portrait;
  }
  var top = IS_TOUCH && portrait ? Math.max(8, vh * 0.04) :
            Math.floor((vh - H * s) / 2);
  canvas.style.width = Math.floor(FBW * s) + "px";
  canvas.style.height = Math.floor(H * s) + "px";
  canvas.style.marginTop = Math.floor(top + insetTop) + "px";
  if (IS_TOUCH && !portrait) {              // phone sideways: edge to edge, under the notch too
    var fw = window.innerWidth, fh = window.innerHeight;
    canvas.style.width = fw + "px"; canvas.style.height = fh + "px"; canvas.style.marginTop = "0px";
    canvas.style.marginLeft = "0px";
  }
  var below = Math.floor(insetTop + top + H * s + bezel);
  sys.style.top = (IS_TOUCH && portrait ? below + 10 : insetTop + 8) + "px";
  var brand = document.getElementById("brand");
  brand.style.display = IS_TOUCH && portrait ? "block" : "none";
  brand.style.top = (below + 14 + 9 * vmin) + "px";
  applyCRT();
}
window.addEventListener("resize", function () { fit(); applyLayout(); });
fit();
if (IS_TOUCH) { fit(); applyLayout(); }
// Offline support: cache the game the first time it's opened.
if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) {
  navigator.serviceWorker.register("sw.js").catch(function () {});
}

// If anything goes wrong, show the error on screen instead of freezing.
function showError(err) {
  setClip(0, 0, W, H);
  fillRect(0, 0, W, H, pk([70, 12, 28]));
  drawText("SOMETHING WENT WRONG", W / 2, 34, [255, 220, 90], 2, "c");
  var msg = String((err && err.message) || err).toUpperCase();
  for (var ln = 0; ln < 4; ln++) {
    drawText(msg.slice(ln * 56, ln * 56 + 56), W / 2, 56 + ln * 10,
             [255, 255, 255], 1, "c");
  }
  // where it happened (the first few function names), and what screen
  var where = String((err && err.stack) || "").split("\n").map(function (l) {        // Safari: "name@url", Chrome: "at name (url)"
      var m2 = /^\s*at\s+([^\s(]+)/.exec(l); return m2 ? m2[1] : l.indexOf("@") > 0 ? l.split("@")[0].trim() : ""; })
    .filter(function (f) { return f && f.length < 40; }).slice(0, 4).join(" < ").toUpperCase();
  drawText("IN: " + (where || "?").slice(0, 56), W / 2, 100, [255, 200, 140], 1, "c");
  drawText("SCREEN: " + String((game && game.state) || "?").toUpperCase() + "  V" + BUILD, W / 2, 112, [255, 200, 140], 1, "c");
  drawText("SCREENSHOT THIS FOR HELP", W / 2, 130, [255, 200, 200], 1, "c");
  ctx.putImageData(img, 0, 0);
}

var game = null, last = 0;
// play.html?debug shows frame timing in the corner (for chasing lag on phones)
var DEBUG_PERF = /[?&]debug/.test(location.search) || Settings.get("fps", false), perfGaps = [], perfWork = [];
function perfOverlay(now, work) {
  perfGaps.push(last && perfGaps.length ? now - perfOverlay.prev : 16.7); perfOverlay.prev = now;
  perfWork.push(work);
  if (perfGaps.length > 120) { perfGaps.shift(); perfWork.shift(); }
  var worst = Math.max.apply(null, perfGaps), avgW = perfWork.reduce(function (a, b) { return a + b; }, 0) / perfWork.length;
  // one small line along the bottom edge, out of the way of the HUD and menus
  var fps = Math.round(1000 / (perfGaps.reduce(function (a, b) { return a + b; }, 0) / perfGaps.length));
  var txt = fps + " FPS  " + avgW.toFixed(1) + "MS  MAX " + Math.round(worst), tw = textW(txt, 1) + 6, px = (FBW - tw) >> 1, py = H - 9;
  darkenRect(px, py, tw, 9, 0.35);
  drawText(txt, px + 3, py + 1, worst > 40 ? [255, 130, 110] : fps < 50 ? [255, 230, 120] : [170, 255, 170], 1);
}
try { game = new Game(); } catch (err) { showError(err); }
function frame(now) {
  var dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
  last = now;
  try {
    game.update(dt, readInputs(game.state, game.players));
    pressed = {};
    game.render();
  } catch (err) {
    // the page being shown inside another site's frame (like a file preview)
    // can block things the game tries now and then: skip that frame, carry on
    var se = err && (err.name === "SecurityError" || /cross-origin|insecure/i.test(String(err.message)));
    if (se && (frame.skips = (frame.skips || 0) + 1) < 600) {
      frame.lastErr = err; ctx.putImageData(img, 0, 0); window.requestAnimationFrame(frame); return;
    }
    showError(err);
    return;                        // stop the loop so the message stays
  }
  if (DEBUG_PERF) { perfOverlay(now, performance.now() - now); }
  ctx.putImageData(img, 0, 0);
  window.requestAnimationFrame(frame);
}
if (game) { window.requestAnimationFrame(frame); }

// ---- drift smoke tuning panel: sliders over the running race, saved on
// this device. Open it from the pause menu (SMOKE).
var SMOKE_UI = [
  ["every", "Time between puffs", 0.02, 0.4, 0.005, "s"],
  ["back", "Start: how far back", 0, 12, 0.1, ""],
  ["side", "Start: how far out", 0, 10, 0.05, ""],
  ["height", "Start: height off road", -3, 4, 0.05, ""],
  ["size", "Start size", 0.3, 5, 0.05, ""],
  ["grow", "Growth as it fades", 0, 6, 0.1, ""],
  ["scale", "Overall size", 0.05, 1.5, 0.01, "x"],
  ["maxpx", "Max size on screen", 1, 30, 0.5, "px"],
  ["life", "How long it lasts", 0.05, 2, 0.01, "s"],
  ["rise", "Rise speed", 0, 12, 0.1, ""],
  ["follow", "Follows the kart", 0, 1, 0.01, ""]];
var smokePanel = null;
function openSmokePanel() {
  if (smokePanel) { return; }
  var d = document.createElement("div");
  d.id = "smokePanel";
  // top middle, clear of the steering pad and buttons, so you can drive
  // (and drift) while you tune it
  d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:4px;z-index:60;" +
    "background:rgba(18,14,44,0.82);color:#fff;font:11px system-ui,sans-serif;border-radius:10px;" +
    "padding:6px 9px;width:min(300px,42vw);max-height:40vh;overflow:auto;touch-action:pan-y;" +
    "user-select:none;-webkit-user-select:none";
  var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
    '<b style="color:#ffd84a">DRIFT SMOKE</b><span>' +
    '<button id="smReset" style="margin-right:6px">Reset</button><button id="smClose">Done</button></span></div>';
  SMOKE_UI.forEach(function (u) {
    html += '<div style="display:grid;grid-template-columns:1fr 48px;gap:0 6px;align-items:center;margin:1px 0">' +
      '<span>' + u[1] + '</span><span id="smv_' + u[0] + '" style="text-align:right;color:#ffd84a"></span>' +
      '<input id="sm_' + u[0] + '" type="range" min="' + u[2] + '" max="' + u[3] + '" step="' + u[4] +
      '" style="grid-column:1/3;width:100%"></div>';
  });
  html += '<div style="display:grid;grid-template-columns:1fr 48px;gap:0 6px;align-items:center;margin:4px 0 1px;' +
    'border-top:1px solid #4a4580;padding-top:4px"><span style="color:#8fd8ff">Camera: pull back to look</span>' +
    '<span id="smv_cam" style="text-align:right;color:#8fd8ff"></span>' +
    '<input id="sm_cam" type="range" min="1" max="4" step="0.05" style="grid-column:1/3;width:100%"></div>';
  html += '<div style="color:#aaa;margin-top:4px">Drift to see it. Screenshot this when it looks right. ' +
    'The camera goes back to normal when you tap Done.</div>';
  d.innerHTML = html;
  ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "click"].forEach(function (ev) {
    d.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
  });
  document.body.appendChild(d);
  smokePanel = d;
  function show() {
    SMOKE_UI.forEach(function (u) {
      var el = document.getElementById("sm_" + u[0]); el.value = SMOKE[u[0]];
      document.getElementById("smv_" + u[0]).textContent = (+SMOKE[u[0]]).toFixed(u[4] < 0.05 ? 3 : 2) + u[5];
    });
  }
  SMOKE_UI.forEach(function (u) {
    document.getElementById("sm_" + u[0]).addEventListener("input", function () {
      SMOKE[u[0]] = +this.value; Settings.set("smoke", SMOKE); show();
    });
  });
  document.getElementById("smReset").onclick = function () {
    for (var k in SMOKE_DEF) { SMOKE[k] = SMOKE_DEF[k]; }
    Settings.set("smoke", SMOKE); show();
  };
  document.getElementById("smClose").onclick = function () {
    CAM_TUNE = 1;                            // camera back to normal
    if (smokePanel) { smokePanel.parentNode.removeChild(smokePanel); smokePanel = null; }
  };
  var camEl = document.getElementById("sm_cam");
  function showCam() { camEl.value = CAM_TUNE; document.getElementById("smv_cam").textContent = CAM_TUNE.toFixed(2) + "x"; }
  camEl.addEventListener("input", function () { CAM_TUNE = +this.value; showCam(); });
  showCam();
  show();
}
// ---- ghost code panel: copy your code, or paste a friend's
var ghostPanel = null;
function openGhostPanel(o) {
  if (ghostPanel) { ghostPanel.parentNode.removeChild(ghostPanel); ghostPanel = null; }
  var d = document.createElement("div");
  d.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;" +
    "background:rgba(18,14,44,0.95);color:#fff;font:13px system-ui,sans-serif;border-radius:12px;" +
    "padding:12px;width:min(420px,88vw);box-shadow:0 6px 30px rgba(0,0,0,0.6)";
  var share = o.mode === "share";
  d.innerHTML =
    '<b style="color:' + (share ? '#8fd8ff' : '#ff96e6') + '">' + (share ? 'YOUR GHOST CODE' : 'LOAD A GHOST') + '</b>' +
    '<div style="color:#bbb;margin:4px 0 8px">' + (share ? (o.title + ' &mdash; send this to a friend. They paste it in Time Trials &rarr; Load Ghost.') :
      'Paste a ghost code from a friend. It loads on its own track as your rival.') + '</div>' +
    '<textarea id="gcText" spellcheck="false" style="width:100%;box-sizing:border-box;height:110px;font:11px monospace;' +
    'background:#0d0b22;color:#dfe;border:1px solid #4a4580;border-radius:6px;padding:6px;word-break:break-all"' +
    (share ? ' readonly' : ' placeholder="PKG1..."') + '></textarea>' +
    '<div id="gcMsg" style="min-height:16px;margin:6px 0;color:#ffd84a"></div>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end">' +
    (share ? '<button id="gcGo">Copy</button>' : '<button id="gcPaste">Paste</button><button id="gcGo">Load</button>') +
    '<button id="gcClose">Close</button></div>';
  ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "click", "keydown", "keyup"].forEach(function (ev) {
    d.addEventListener(ev, function (e) { e.stopPropagation(); }, false);
  });
  document.body.appendChild(d);
  ghostPanel = d;
  var ta = document.getElementById("gcText"), msg = document.getElementById("gcMsg");
  function close() { if (ghostPanel) { ghostPanel.parentNode.removeChild(ghostPanel); ghostPanel = null; } }
  document.getElementById("gcClose").onclick = close;
  if (share) {
    ta.value = o.code;
    msg.textContent = o.code.length + " characters";
    document.getElementById("gcGo").onclick = function () {
      ta.focus(); ta.select();
      var ok = function () { msg.textContent = "Copied!"; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(o.code).then(ok, function () {
          try { document.execCommand("copy"); ok(); } catch (e) { msg.textContent = "Select the text and copy it."; }
        });
      } else { try { document.execCommand("copy"); ok(); } catch (e) { msg.textContent = "Select the text and copy it."; } }
    };
  } else {
    document.getElementById("gcPaste").onclick = function () {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (t) { ta.value = t; }, function () { msg.textContent = "Long-press the box and choose Paste."; });
      } else { msg.textContent = "Long-press the box and choose Paste."; }
    };
    document.getElementById("gcGo").onclick = function () {
      msg.textContent = "Loading...";
      o.onCode(ta.value, function (err) { if (err) { msg.textContent = err; } else { close(); } });
    };
    setTimeout(function () { ta.focus(); }, 50);
  }
}
