// Pixel Kart GP - offline cache. Bump VERSION when you update the game
// so phones download the new files.
var VERSION = "pixel-kart-v449";
var MUSIC = "pixel-kart-music";          // each track's song, kept across updates
var FILES = ["./", "index.html", "play.html", "sfx.js", "manifest.json",
             "icon-192.png", "icon-512.png", "apple-touch-icon.png",
             "shot-meadow.png", "shot-frost.png",
             "shot-dune.png", "shot-neon.png", "shot-sky.png",
             "shot-lava.png", "shot-coral.png", "shot-crystal.png", "race.mp3", "menu.mp3", "star.mp3", "lap2.mp3", "finallap.mp3", "win.mp3", "races.mp3", "lose.mp3", "achieve.mp3"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; })
      .filter(function (k) { return k !== MUSIC; })     // songs survive updates
      .map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
// Network first (so updates arrive), falling back to the cache offline.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") { return; }
  if (/\/beta(\/|$)/.test(new URL(e.request.url).pathname)) { return; }   // the beta test page: never cached, never swapped for the live game
  if (e.request.url.indexOf("/music/") >= 0) {   // songs: from the cache once downloaded
    e.respondWith(caches.open(MUSIC).then(function (c) {
      return c.match(e.request).then(function (m) {
        return m || fetch(e.request).then(function (r) { if (r.ok) { c.put(e.request, r.clone()); } return r; });
      });
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone();
    caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (m) {
      return m || caches.match("play.html");
    });
  }));
});
