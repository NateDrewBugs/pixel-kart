// =============================================================== profile
// Your name, coins and gems, the shop (emotes + graffiti), chests,
// achievements, the item collection and kart records. All kept on this
// device in the same save as the stats ("pkgp_stats").
//
// Gems are meant to be rare: a few from achievements, a small chance in
// chests (better chests for better finishes). There is no way to buy them
// with real money in this build - the GEMS tab says so.

// ---- small icons
var COIN_ICON = sprite([".YYY.", "YLYYD", "YLYYD", "YYYYD", ".DDD."],
                       { Y: [255, 214, 60], L: [255, 246, 170], D: [200, 140, 30] });
var GEM_ICON = sprite([".LBB.", "LLBBB", "BBBBD", ".BBD.", "..D.."],
                      { L: [200, 250, 255], B: [80, 200, 255], D: [30, 110, 200] });
var TICK = sprite(["....G", "...GG", "G.GG.", "GGG..", ".G..."], { G: [120, 240, 130] });
var LOCK_ICON = sprite([".KKK.", "K...K", "KKKKK", "KKYKK", "KKKKK"], { K: [150, 150, 170], Y: [60, 60, 80] });

// ---- emotes: a short shout in a speech bubble over your kart
// tier: 0 common (coins), 1 rare (gems), 2 epic (gems, sparkly bubble)
var EMOTES = [
  { id: "gg", text: "GG!", tier: 0, coins: 0 },
  { id: "nice", text: "NICE!", tier: 0, coins: 0 },
  { id: "oops", text: "OOPS!", tier: 0, coins: 150 },
  { id: "seeya", text: "SEE YA!", tier: 0, coins: 200 },
  { id: "beep", text: "BEEP BEEP!", tier: 0, coins: 200 },
  { id: "zoom", text: "ZOOM!", tier: 0, coins: 250 },
  { id: "close", text: "TOO CLOSE!", tier: 0, coins: 300 },
  { id: "lol", text: "LOL", tier: 1, gems: 15 },
  { id: "why", text: "WHY?!", tier: 1, gems: 15 },
  { id: "rematch", text: "REMATCH?", tier: 1, gems: 20 },
  { id: "back", text: "I'M BACK!", tier: 1, gems: 20 },
  { id: "easy", text: "TOO EASY", tier: 1, gems: 25 },
  { id: "nyoom", text: "NYOOM!", tier: 1, gems: 25 },
  { id: "sorry", text: "SORRY! NOT", tier: 1, gems: 25 },
  { id: "catch", text: "CATCH ME!", tier: 2, gems: 40 },
  { id: "unstop", text: "UNSTOPPABLE", tier: 2, gems: 50 },
  { id: "legend", text: "LEGENDARY", tier: 2, gems: 60 },
  { id: "photo", text: "PHOTO FINISH", tier: 2, gems: 60 },
  { id: "bow", text: "BOW DOWN", tier: 2, gems: 60 }
];
var TIER_NAMES = ["COMMON", "RARE", "EPIC"], TIER_COLS = [[200, 200, 220], [90, 200, 255], [230, 120, 255]];
// ---- graffiti: a spray-painted tag on the road at the start of every track
var GRAFFITI = [
  { id: "star", name: "STAR", tier: 0, coins: 200, pal: { A: [255, 220, 60], B: [230, 120, 30] }, art: [
    ".......A.......", "......AAA......", "......ABA......", ".....AABAA.....", "AAAAAAABAAAAAAA", ".AABBBBBBBBBAA.",
    "..AABBBBBBBAA..", "...AABBBBBAA...", "...AABBBBBAA...", "..AABBAAABBAA..", "..ABBAA.AABBA..", ".AABA.....ABAA.",
    ".AAA.......AAA."] },
  { id: "arrow", name: "ARROWS", tier: 0, coins: 200, pal: { A: [255, 255, 255], B: [60, 200, 255] }, art: [
    "......A......", ".....ABA.....", "....ABBBA....", "...ABBBBBA...", "..ABBBABBBA..", ".ABBBA.ABBBA.", "ABBBA...ABBBA",
    "......A......", ".....ABA.....", "....ABBBA....", "...ABBBBBA...", "..ABBBABBBA..", ".ABBBA.ABBBA.", "ABBBA...ABBBA"] },
  { id: "smile", name: "SMILEY", tier: 0, coins: 250, pal: { A: [255, 220, 40], B: [40, 30, 20] }, art: [
    "....AAAAA....", "..AAAAAAAAA..", ".AAAAAAAAAAA.", ".AAABAAABAAA.", "AAAABAAABAAAA", "AAAAAAAAAAAAA", "AAAAAAAAAAAAA",
    "AABAAAAAAABAA", ".AABAAAAABAA.", ".AAABBBBBAAA.", "..AAAAAAAAA..", "....AAAAA...."] },
  { id: "heart", name: "HEART", tier: 0, coins: 300, pal: { A: [255, 80, 120], B: [255, 200, 220] }, art: [
    "..AAA...AAA..", ".AABAA.AAAAA.", "AABBAAAAAAAAA", "AABAAAAAAAAAA", "AAAAAAAAAAAAA", ".AAAAAAAAAAA.", "..AAAAAAAAA..",
    "...AAAAAAA...", "....AAAAA....", ".....AAA.....", "......A......"] },
  { id: "flame", name: "FLAMES", tier: 1, gems: 25, pal: { A: [255, 90, 30], B: [255, 200, 40], C: [255, 250, 200] }, art: [
    "....A.....A....", "...AA....AA..A.", "..AAA...AAA.AA.", "..AABA..ABA.AA.", ".AABBA.AABAAAA.", ".ABBBAAABBBABA.",
    "AABBCBAABCBBBAA", "ABBCCBBBCCBCBBA", "ABCCCCBCCCCCCBA", "ABCCCCCCCCCCCBA", ".ABCCCCCCCCCBA.", "..AABBBBBBBAA.."] },
  { id: "bolt", name: "BOLT", tier: 1, gems: 25, pal: { A: [255, 240, 60], B: [255, 160, 20] }, art: [
    "......AAAA", ".....AAAB.", "....AAAB..", "...AAAB...", "..AAAAAAAA", ".AAAAAAAB.", "....AAAB..", "...AAAB...",
    "..AAAB....", ".AAB......", "AAB.......", "AB........"] },
  { id: "crown", name: "CROWN", tier: 1, gems: 30, pal: { A: [255, 205, 40], B: [200, 130, 20], C: [230, 40, 60] }, art: [
    "A.....A.....A", "AA...AAA...AA", "AAA.AACAA.AAA", "AAAAAAAAAAAAA", "AACAAAAAAACAA", "AAAAACACAAAAA", "BBBBBBBBBBBBB",
    "BABABABABABAB"] },
  { id: "nametag", name: "YOUR NAME", tier: 1, gems: 30, pal: { A: [255, 255, 255], B: [255, 80, 200] }, text: true },
  { id: "rainbow", name: "RAINBOW", tier: 2, gems: 50, pal: { A: [240, 60, 60], B: [255, 160, 40], C: [255, 230, 60],
    D: [80, 210, 90], E: [60, 140, 240], F: [160, 90, 230] }, art: [
    ".....AAAAAAA.....", "...AAABBBBBAAA...", "..AABBCCCCCBBAA..", ".AABCCDDDDDCCBAA.", ".ABCCDDEEEDDCCBA.", "AABCDDEEFEEDDCBAA",
    "ABCDDEFF.FFEDDCBA", "ABCDEFF...FFEDCBA", "ABCDEF.....FEDCBA", "ABCDEF.....FEDCBA"] },
  { id: "skull", name: "SKULL", tier: 2, gems: 50, pal: { A: [245, 245, 240], B: [30, 30, 36] }, art: [
    "...AAAAAAA...", ".AAAAAAAAAAA.", "AAAAAAAAAAAAA", "AABBBAAABBBAA", "AABBBAAABBBAA", "AAAAAABAAAAAA", ".AAAAABBAAAA.",
    "..AAAAAAAAA..", "..ABABABABA..", "..AAAAAAAAA.."] },
  { id: "nd", name: "ND LOGO", tier: 2, gems: 70, pal: { A: [255, 255, 255], B: [255, 60, 60], C: [40, 40, 60] }, art: [
    "CCCCCCCCCCCCCCCCC", "CBBC..BCBBBBBC..C", "CBBBC.BCBBC.BBC.C", "CBBCBCBCBBC..BCAC", "CBBC.BBCBBC.BBCAC",
    "CBBC..BCBBBBBCAAC", "CCCCCCCCCCCCCCCCC"] },
  { id: "flag", name: "CHECKER FLAG", tier: 1, gems: 25, pal: { A: [250, 250, 250], B: [30, 30, 34], C: [150, 150, 160] }, art: [
    "CABABABAB", "CBABABABA", "CABABABAB", "CBABABABA", "CABABABAB", "C........", "C........", "C........", "C........"] },
  { id: "trophy", name: "TROPHY", tier: 2, gems: 60, pal: { A: [255, 210, 50], B: [200, 130, 20], C: [120, 80, 40] }, art: [
    "AAA.....AAA", "A.AAAAAAA.A", "A.AAAAAAB.A", ".AAAAAAAB..", "..AAAAAB...", "...AAAB....", "....AB.....", "....AB.....",
    "...CCCC....", "..CCCCCC..."] },
  // newer, bigger tags (with drips and overspray, like all of them now)
  { id: "bubble", name: "BUBBLE NAME", tier: 2, gems: 60, pal: { A: [255, 230, 70], B: [30, 20, 60], C: [255, 80, 160], W: [255, 255, 255] }, text: true, bubble: true },
  { id: "penguin", name: "PENGUIN", tier: 0, coins: 300, pal: { K: [20, 20, 30], B: [40, 50, 80], W: [250, 250, 255], O: [255, 150, 40] }, art: [
    "....KKKKKK....", "...KBBBBBBK...", "..KBBBBBBBBK..", "..KBWWBBWWBK..", ".KBWKWWWWKWBK.", ".KBWWWOOWWWBK.", ".KBBWWOOWWBBK.",
    "KBBWWWWWWWWBBK", "KBBWWWWWWWWBBK", "KBBWWWWWWWWBBK", ".KBWWWWWWWWBK.", "..KBWWWWWWBK..", "...KOOKKOOK...", "...KKK..KKK..."] },
  { id: "spikeball", name: "SPIKE BALL", tier: 1, gems: 30, pal: { K: [20, 20, 28], G: [120, 124, 140], L: [190, 196, 210], W: [255, 255, 255] }, art: [
    ".......K.......", "..K...KGK...K..", "...K.KGGGK.K...", "....KGLLGGK....", "...KGLLGGGGK...", "KKKGLWWGWWGGKKK", ".KGGWKWGWKWGGK.",
    "..KGGWWGWWGGK..", ".KGGGGGGGGGGGK.", "KKKGGKKKKKGGKKK", "...KGKWKWKGK...", "....KGGGGGK....", "...K.KGGGK.K...", "..K...KGK...K..",
    ".......K......."] },
  { id: "prism", name: "PRISM", tier: 2, gems: 50, pal: { A: [240, 60, 80], B: [255, 150, 40], C: [255, 230, 60], D: [80, 220, 100],
    E: [60, 170, 255], F: [170, 90, 240], W: [255, 255, 255] }, art: [
    ".......A.......", "......ABA......", ".....ABCBA.....", "....ABCDCBA....", "...ABCDEDCBA...", "..ABCDEFEDCBA..", ".ABCDEFWFEDCBA.",
    "ABCDEFWWWFEDCBA", ".ABCDEFWFEDCBA.", "..ABCDEFEDCBA..", "...ABCDEDCBA...", "....ABCDCBA....", ".....ABCBA.....", "......ABA......",
    ".......A......."] },
  { id: "kart", name: "KART", tier: 0, coins: 300, pal: { K: [24, 24, 32], R: [230, 50, 50], W: [255, 255, 255], Y: [255, 220, 60], G: [160, 160, 170] }, art: [
    "........KKK.......", ".......KYYYK......", ".......KYWWK......", "..KKKKKKRRKKKKK...", ".KRRRRRRRRRRRRRK..", "KRRWWRRRRRRRRRRRK.",
    "KKKKKKKKKKKKKKKKKK", ".KKK.........KKK..", "KKGKK.......KKGKK.", ".KKK.........KKK.."] },
  { id: "wings", name: "WINGS", tier: 1, gems: 30, pal: { A: [250, 250, 255], B: [170, 190, 230], C: [255, 200, 40], W: [255, 255, 200] }, art: [
    "AAAA.............AAAA", ".AAAAA.........AAAAA.", "..AAAAAA.....AAAAAA..", "...BBAAAA.C.AAAABB...", "....BBBAACCCAABBB....",
    ".....BBBCCWCCBBB.....", "......BBBCCCBBB......", ".......BBBCBBB.......", "..........C.........."] }
];
function itemById(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }

// ---- the save
function profLoad() {
  var S = statsLoad();
  if (!S.own) { S.own = { e_gg: 1, e_nice: 1 }; }
  if (!S.emotes) { S.emotes = ["gg", "nice"]; }
  if (S.gems === undefined) { S.gems = 0; }
  return S;
}
function profName() { var n = statsLoad().name; return n && n.trim() ? n : "PLAYER"; }
function gemTxt(n) { return n + " GEM" + (n === 1 ? "" : "S"); }

// ---- achievements. Each checks the saved stats; prog gives [have, need].
function cnt(k, n) { return { prog: function (S) { return [Math.min(n, S[k] || 0), n]; } }; }
function ach(id, name, desc, coins, gems, test) {
  var a = { id: id, name: name, desc: desc, coins: coins, gems: gems || 0 };
  for (var k in test) { a[k] = test[k]; }
  return a;
}
function cupsWonAll(S, cc) {
  for (var c = 0; c < CUPS.length; c++) {
    var ok = false;
    for (var e = 0; e < 3; e++) {
      if ((cc === undefined || cc === e) && S.cups && S.cups[c + "_" + e] === 0) { ok = true; }
    }
    if (!ok) { return false; }
  }
  return true;
}
function cupsWonCount(S, cc) {
  var n = 0;
  for (var c = 0; c < CUPS.length; c++) {
    for (var e = 0; e < 3; e++) {
      if ((cc === undefined || cc === e) && S.cups && S.cups[c + "_" + e] === 0) { n++; break; }
    }
  }
  return n;
}
var ACHS = [
  ach("race1", "ROOKIE", "FINISH YOUR FIRST RACE", 50, 0, cnt("races", 1)),
  ach("race25", "REGULAR", "FINISH 25 RACES", 150, 0, cnt("races", 25)),
  ach("race100", "ROAD WARRIOR", "FINISH 100 RACES", 400, 2, cnt("races", 100)),
  ach("race250", "LIFER", "FINISH 250 RACES", 800, 4, cnt("races", 250)),
  ach("win1", "FIRST WIN", "WIN A RACE", 100, 0, cnt("wins", 1)),
  ach("win10", "WINNER", "WIN 10 RACES", 250, 1, cnt("wins", 10)),
  ach("win50", "CHAMPION", "WIN 50 RACES", 600, 3, cnt("wins", 50)),
  ach("win100", "LEGEND", "WIN 100 RACES", 1000, 5, cnt("wins", 100)),
  ach("pod25", "PODIUM REGULAR", "FINISH TOP 3 IN 25 RACES", 200, 0, cnt("podiums", 25)),
  ach("cup1", "CUP WINNER", "WIN A GRAND PRIX CUP", 200, 1, cnt("cupWins", 1)),
  ach("cupall", "TROPHY CASE", "WIN EVERY CUP", 1000, 5,
      { prog: function (S) { return [cupsWonCount(S), CUPS.length]; } }),
  ach("cup150", "150CC MASTER", "WIN EVERY CUP ON 150CC", 1500, 8,
      { prog: function (S) { return [cupsWonCount(S, 2), CUPS.length]; } }),
  ach("star3", "THREE STARS", "GET A *** RANK IN A CUP", 300, 2, cnt("star3", 1)),
  ach("hit50", "SHARPSHOOTER", "HIT RIVALS WITH ITEMS 50 TIMES", 150, 0, cnt("hits", 50)),
  ach("hit500", "MENACE", "HIT RIVALS WITH ITEMS 500 TIMES", 500, 2, cnt("hits", 500)),
  ach("itemsall", "COLLECTOR", "FIND EVERY KIND OF ITEM", 400, 2,
      { prog: function (S) { var n = 0; ITEMS.forEach(function (it) { if (S.itemLog && S.itemLog[it] && S.itemLog[it][0]) { n++; } }); return [n, ITEMS.length]; } }),
  ach("a10", "AIR SUPPORT", "CALL IN THE A-10", 100, 0, cnt("a10", 1)),
  ach("coin500", "PIGGY BANK", "GRAB 500 COINS", 150, 0, cnt("coins", 500)),
  ach("coin5k", "TREASURE HUNTER", "GRAB 5000 COINS", 600, 2, cnt("coins", 5000)),
  ach("drift100", "DRIFT KING", "100 ORANGE-SPARK BOOSTS", 300, 1, cnt("orange", 100)),
  ach("falls25", "GRAVITY CHECK", "FALL OFF THE TRACK 25 TIMES", 50, 0, cnt("falls", 25)),
  ach("battle10", "BALLOON POPPER", "WIN 10 BATTLES", 300, 1, cnt("battleWins", 10)),
  ach("tt1", "AGAINST THE CLOCK", "SET A TIME TRIAL RECORD", 100, 0, cnt("ttRecords", 1)),
  ach("online1", "SOCIAL RACER", "FINISH AN ONLINE RACE", 150, 0, cnt("online", 1)),
  ach("karts", "GARAGE FULL", "OWN EVERY KART", 300, 2,
      { prog: function (S) { var n = 0; KARTS.forEach(function (k) { if (!k.cost || (S.owned && S.owned[k.id])) { n++; } }); return [n, KARTS.length]; } }),
  ach("chest10", "LOOTER", "OPEN 10 CHESTS", 200, 1, cnt("chests", 10)),
  ach("emote", "SAY SOMETHING", "USE AN EMOTE IN A RACE", 50, 0, cnt("emotesUsed", 1)),
  ach("tagger", "STREET ARTIST", "BUY A GRAFFITI TAG", 100, 0,
      { prog: function (S) { var n = 0; GRAFFITI.forEach(function (g) { if (S.own && S.own["g_" + g.id]) { n++; } }); return [Math.min(1, n), 1]; } }),
  ach("named", "WHO'S THAT?", "ENTER YOUR NAME", 50, 0,
      { prog: function (S) { return [S.name ? 1 : 0, 1]; } })
];
function achDone(a, S) { var p = a.prog(S); return p[0] >= p[1]; }
// new ones since last time: marked earned and paid out now
function achGrant() {
  var S = profLoad(), got = [];
  S.ach = S.ach || {};
  ACHS.forEach(function (a) {
    if (!S.ach[a.id] && achDone(a, S)) {
      S.ach[a.id] = 1; got.push(a);
      S.bank = (S.bank || 0) + a.coins; S.gems = (S.gems || 0) + a.gems; addXP(S, 25);
    }
  });
  if (got.length) { statsSave(S); }
  return got;
}

// ---- chests: placing decides the chest, the chest decides the loot
var CHESTS = [
  { name: "GOLD CHEST", col: [255, 205, 40], trim: [200, 120, 20], coins: [100, 170], gem: 0.4, gems: [1, 2], bonus: 0.35 },
  { name: "SILVER CHEST", col: [205, 212, 226], trim: [120, 126, 150], coins: [50, 95], gem: 0.12, gems: [1, 1], bonus: 0.15 },
  { name: "WOODEN CHEST", col: [170, 112, 60], trim: [96, 60, 30], coins: [20, 45], gem: 0.03, gems: [1, 1], bonus: 0.05 }
];
function chestFor(place) { return place === 0 ? 0 : place < 3 ? 1 : 2; }
function rollChest(tier, cc) {
  var C = CHESTS[tier], m = [0.8, 0.9, 1.15][cc] || 1;
  var loot = { coins: Math.round((C.coins[0] + Math.random() * (C.coins[1] - C.coins[0])) * m), gems: 0, item: null };
  var gemOdds = C.gem * (cc === 2 ? 1.25 : cc === 0 ? 0.6 : 1);
  if (Math.random() < gemOdds) { loot.gems = C.gems[0] + Math.floor(Math.random() * (C.gems[1] - C.gems[0] + 1)); }
  if (Math.random() < C.bonus) {                     // sometimes a common shop item you don't have yet
    var S = profLoad(), pool = [];
    EMOTES.forEach(function (e) { if (e.tier === 0 && !S.own["e_" + e.id]) { pool.push(["e_" + e.id, "EMOTE: " + e.text]); } });
    GRAFFITI.forEach(function (g) { if (g.tier === 0 && !S.own["g_" + g.id]) { pool.push(["g_" + g.id, "GRAFFITI: " + g.name]); } });
    if (pool.length) { loot.item = pool[Math.floor(Math.random() * pool.length)]; }
  }
  return loot;
}
function chestSprite(tier, open) {
  var C = CHESTS[tier];
  var rows = open ? [
    ".LLLLLLLLLLLL.", "LTTTTTTTTTTTTL", "L............L", "LTTTTTTTTTTTTL",
    "BBBBBBBBBBBBBB", "BYYYYYYYYYYYYB", "BWWBBBBBBBBWWB", "BBBBBTTTTBBBBB", "BBBBBTKKTBBBBB", "BBBBBTTTTBBBBB",
    "BWWBBBBBBBBWWB", "TTTTTTTTTTTTTT"] : [
    "..LLLLLLLLLL..", ".LLLLLLLLLLLL.", "LLLLLLLLLLLLLL", "LTTTTTTTTTTTTL",
    "BBBBBBBBBBBBBB", "BWWBBBBBBBBWWB", "BBBBBTTTTBBBBB", "BBBBBTKKTBBBBB", "BBBBBTTTTBBBBB", "BBBBBBBBBBBBBB",
    "BWWBBBBBBBBWWB", "TTTTTTTTTTTTTT"];
  return sprite(rows, { L: mix(C.col, [255, 255, 255], 0.25), B: C.col, T: C.trim, W: mix(C.col, [255, 255, 255], 0.6),
                        K: [30, 30, 36], Y: [255, 250, 200] });
}
var CHEST_SPR = [0, 1, 2].map(function (t) { return [chestSprite(t, false), chestSprite(t, true)]; });

// ---- emote bubble (also used in the shop preview)
function drawBubble(text, tier, cx, by, t, scaleTxt) {
  var s = scaleTxt || 1, w = textW(text, s) + 6, h = 5 * s + 5, x = Math.round(cx - w / 2), y = Math.round(by - h - 3);
  var edge = tier === 2 ? pk([[255, 90, 90], [255, 220, 60], [90, 220, 255], [220, 120, 255]][Math.floor(t * 8) % 4]) :
             pk(tier === 1 ? [90, 200, 255] : [40, 40, 56]);
  fillRectC(x - 1, y - 1, w + 2, h + 2, edge);
  fillRectC(x, y, w, h, pk([255, 255, 255]));
  fillRectC(Math.round(cx) - 1, y + h + 1, 3, 1, edge); fillRectC(Math.round(cx), y + h + 2, 1, 1, edge);
  var oOX = OX, oOY = OY; OX = 0; OY = 0;
  plotText(text, x + 3 + oOX, y + 3 + oOY, s, pk([30, 30, 44]), 0);   // same place as the box
  OX = oOX; OY = oOY;
}

// ---- graffiti on the track: painted onto the road (and its smaller copies)
function graffitiArt(g, who) {
  if (!g.text) { return { rows: g.art, pal: g.pal }; }
  var name = (who || profName()).slice(0, 8), rows = [], y, x, line;     // a name in the pixel font, with an outline
  var w = textW(name, 1) + 4;
  for (y = 0; y < 9; y++) { line = ""; for (x = 0; x < w; x++) { line += "."; } rows.push(line.split("")); }
  for (var i = 0; i < name.length; i++) {
    var gl = FONT[name.charAt(i)] || FONT["?"];
    for (var gy = 0; gy < 5; gy++) {
      for (var gx = 0; gx < 3; gx++) {
        if (!gl[gy * 3 + gx]) { continue; }
        var px = 2 + i * 4 + gx, py = 2 + gy;
        rows[py][px] = "A";
        for (var oy = -1; oy <= 1; oy++) { for (var ox = -1; ox <= 1; ox++) { if (rows[py + oy][px + ox] === ".") { rows[py + oy][px + ox] = "B"; } } }
      }
    }
  }
  return { rows: rows.map(function (r) { return r.join(""); }), pal: g.pal };
}
// fat bubble letters: each letter twice the size, white shine, a thick dark
// outline and a coloured drop shadow
function bubbleArt(g, who) {
  var name = (who || profName()).slice(0, 8), w = name.length * 8 + 6, h = 16, rows = [], x, y, i;
  for (y = 0; y < h; y++) { rows.push(new Array(w + 1).join(".").split("")); }
  var put = function (px, py, c, only) { if (px >= 0 && py >= 0 && px < w && py < h && (!only || rows[py][px] === only)) { rows[py][px] = c; } };
  var fill = [];
  for (i = 0; i < name.length; i++) {
    var gl = FONT[name.charAt(i)] || FONT["?"];
    for (var gy = 0; gy < 5; gy++) { for (var gx = 0; gx < 3; gx++) {
      if (!gl[gy * 3 + gx]) { continue; }
      for (var sy = 0; sy < 2; sy++) { for (var sx = 0; sx < 2; sx++) { fill.push([3 + i * 8 + gx * 2 + sx, 3 + gy * 2 + sy]); } }
    } }
  }
  fill.forEach(function (p) { for (var oy = -2; oy <= 3; oy++) { for (var ox = -2; ox <= 3; ox++) { if (Math.abs(ox) + Math.abs(oy) <= 4) { put(p[0] + ox, p[1] + oy, "C", "."); } } } });
  fill.forEach(function (p) { for (var oy = -2; oy <= 2; oy++) { for (var ox = -2; ox <= 2; ox++) { if (Math.abs(ox) + Math.abs(oy) <= 3) { put(p[0] + ox, p[1] + oy, "B"); } } } });
  fill.forEach(function (p) { put(p[0], p[1], "A"); });
  fill.forEach(function (p) { if (rows[p[1] - 1] && rows[p[1] - 1][p[0]] === "B" && rows[p[1]][p[0] - 1] === "B") { put(p[0], p[1], "W"); } });
  return { rows: rows.map(function (r) { return r.join(""); }), pal: g.pal };
}
// paint drips: here and there, a run of paint below the art's edges
function withDrips(art, seed) {
  var rows = art.rows.map(function (r) { return r.split(""); }), H = rows.length, W = rows[0].length, x, y;
  var add = 3;
  for (y = 0; y < add; y++) { rows.push(new Array(W + 1).join(".").split("")); }
  for (x = 0; x < W; x++) {
    for (y = H - 1; y >= 0; y--) {
      var c = rows[y][x];
      if (c === ".") { continue; }
      if (rows[y + 1][x] === "." && ghash(x * 13 + seed, y * 7 + 3) < 0.16) {
        var len = 1 + Math.floor(ghash(x + 5, y + seed) * 3);
        for (var d = 1; d <= len && rows[y + d] && rows[y + d][x] === "."; d++) { rows[y + d][x] = c; }
      }
      break;                                       // only from the bottom edge of each column
    }
  }
  return { rows: rows.map(function (r) { return r.join(""); }), pal: art.pal };
}
// Spraying: press SPRAY (G / right stick click / the SPRAY button) and your
// tag goes on the road where you are. Each track keeps the last few; a new
// one past the limit wipes the oldest. Sprays come and go by repainting the
// road underneath from a saved copy of the plain pixels.
var SPRAY_MAX = 6, SPRAY_COOL = 2.5;
function sprayAdd(tr, sp) {
  tr.sprays = tr.sprays || [];
  tr.sprays.push(sp);
  while (tr.sprays.length > SPRAY_MAX) { tr.sprays.shift(); }
  sprayRepaint(tr);
}
function sprayRepaint(tr) {
  var base = tr.sprayBase || (tr.sprayBase = {}), box = [1e9, 1e9, -1e9, -1e9], idx;
  for (idx in base) { tr.tex[idx] = base[idx]; }               // plain road back first
  var grow = function (x, y) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  for (idx in base) { grow(idx % MAP, (idx / MAP) | 0); }
  tr.sprayBase = base = {};
  (tr.sprays || []).forEach(function (sp, n) {
    var g = itemById(GRAFFITI, sp.g);
    if (!g) { return; }
    var art = withDrips(g.bubble ? bubbleArt(g, sp.who) : graffitiArt(g, sp.who), g.id.length), rows = art.rows, Hh = rows.length, Ww = rows[0].length;
    var sc = g.bubble ? Math.max(0.75, Math.min(1.2, 48 / Ww)) : Math.min(1.5, 28 / Ww), fx = Math.cos(sp.a), fy = Math.sin(sp.a), rx = -fy, ry = fx;
    var R = Math.ceil(Math.max(Ww, Hh) * sc * 0.75);
    for (var dy = -R; dy <= R; dy++) {
      for (var dx = -R; dx <= R; dx++) {
        var wx = Math.round(sp.x + dx), wy = Math.round(sp.y + dy);
        if (wx < 0 || wy < 0 || wx >= MAP || wy >= MAP) { continue; }
        var ex = wx - sp.x, ey = wy - sp.y;
        var ci = Math.floor((ex * rx + ey * ry) / sc + Ww / 2), ri = Math.floor(Hh / 2 - (ex * fx + ey * fy) / sc);
        if (ci < 0 || ri < 0 || ci >= Ww || ri >= Hh) { continue; }
        var ch = rows[ri].charAt(ci), h = ghash(wx * 3 + n, wy * 7), a2 = h > 0.92 ? 0.7 : 0.92;
        if (ch === ".") {                                         // overspray: a light mist round the edges
          if (h > 0.3) { continue; }
          var nbs = [(rows[ri - 1] || "").charAt(ci), (rows[ri + 1] || "").charAt(ci), rows[ri].charAt(ci - 1), rows[ri].charAt(ci + 1)], nb2 = "";
          for (var q2 = 0; q2 < 4; q2++) { if (nbs[q2] && nbs[q2] !== ".") { nb2 = nbs[q2]; break; } }
          if (!nb2) { continue; }
          ch = nb2; a2 = 0.3;
        }
        if (!art.pal[ch]) { continue; }
        var id2 = wy * MAP + wx, kd = tr.kind[id2];
        if (kd !== K_ROAD && kd !== K_KERB && kd !== K_GROUND && kd !== K_PAD) { continue; }
        if (h < 0.04) { continue; }                               // sprayed: a few gaps
        if (base[id2] === undefined) { base[id2] = tr.tex[id2]; }
        var c = art.pal[ch], o = tr.tex[id2];
        tr.tex[id2] = (0xFF000000 | ((((o >> 16) & 255) * (1 - a2) + c[2] * a2) << 16) |
                       ((((o >> 8) & 255) * (1 - a2) + c[1] * a2) << 8) | ((o & 255) * (1 - a2) + c[0] * a2)) >>> 0;
        grow(wx, wy);
      }
    }
  });
  if (tr.mips && box[2] >= box[0]) { mipPatch(tr, box[0], box[1], box[2], box[3]); }
}
// the player's spray button in a race
Game.prototype.sprayIn = function (inp, dt) {
  var rc = this.race;
  this.sprayCool = Math.max(0, (this.sprayCool || 0) - dt);
  if (!rc || this.state !== "race" || rc.paused || !inp.spray || rc.state !== "race") { return; }
  var me = rc.humans[0], S = profLoad();
  if (!me || me.z > 0 || me.fall > 0) { return; }
  if (!S.gfx || !(TEST_UNLOCKS || S.own["g_" + S.gfx])) { me.emote = "NO TAG! GET ONE IN THE SHOP"; me.emoteTier = 0; me.emoteT = 1.6; return; }
  if (this.sprayCool > 0) { return; }
  var sp = { x: me.x - Math.cos(me.heading) * 12, y: me.y - Math.sin(me.heading) * 12, a: me.heading, g: S.gfx, who: profName() };
  var kd = rc.track.surface(sp.x, sp.y);
  if (kd !== K_ROAD && kd !== K_KERB && kd !== K_PAD) { return; }        // on the road only
  this.sprayCool = SPRAY_COOL;
  sprayAdd(rc.track, sp);
  Sfx.play("splat", { rate: 1.8, vol: 0.5 });
  if (Net.role && Net.sendSpray) { Net.sendSpray(sp); }
};
function mipPatch(tr, x0, y0, x1, y1) {           // redo the smaller copies over one area
  var n = MAP, src = tr.tex;
  for (var L = 1; L < tr.mips.length; L++) {
    var m = n >> 1, dst = tr.mips[L];
    x0 >>= 1; y0 >>= 1; x1 = (x1 >> 1) + 1; y1 = (y1 >> 1) + 1;
    for (var y = Math.max(0, y0); y < Math.min(m, y1); y++) {
      var r0 = (y * 2) * n, r1 = r0 + n;
      for (var x = Math.max(0, x0); x < Math.min(m, x1); x++) {
        var a = src[r0 + x * 2], b = src[r0 + x * 2 + 1], c = src[r1 + x * 2], d = src[r1 + x * 2 + 1];
        var rr = ((a & 255) + (b & 255) + (c & 255) + (d & 255) + 2) >> 2;
        var gg = (((a >> 8) & 255) + ((b >> 8) & 255) + ((c >> 8) & 255) + ((d >> 8) & 255) + 2) >> 2;
        var bb = (((a >> 16) & 255) + ((b >> 16) & 255) + ((c >> 16) & 255) + ((d >> 16) & 255) + 2) >> 2;
        dst[y * m + x] = (0xFF000000 | (bb << 16) | (gg << 8) | rr) >>> 0;
      }
    }
    src = dst; n = m;
  }
}

// =============================================================== screens
var PROF_ITEMS = ["NAME", "THEME", "SHOP", "FRIENDS", "ACHIEVEMENTS", "ITEM COLLECTION", "KART RECORDS", "TRACK RECORDS", "STATS"];
var PROF_STATES = { profile: 1, name: 1, shop: 1, ach: 1, items: 1, kartstats: 1, trackrec: 1, themes: 1, friends: 1, friend: 1 };
var NAME_KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("").concat(["SPC", "DEL", "DONE"]);
var SHOP_TABS = ["EMOTES", "GRAFFITI", "BANNERS", "AVATARS", "GEMS"];

Game.prototype.walletBar = function (y) {
  var S = profLoad(), hold = this.walletHold || { c: 0, g: 0 };   // (coins still flying in from a chest)
  var c = String(Math.max(0, (S.bank || 0) - hold.c)), g = String(Math.max(0, (S.gems || 0) - hold.g));
  var x = W - 6 - textW(g, 1);
  var pg = this.walletPop && this.walletPop.g > 0, pc = this.walletPop && this.walletPop.c > 0;
  drawText(g, x, y, pg ? [255, 255, 255] : [140, 220, 255], 1); blit(GEM_ICON, x - 5, y + 5, 1, false, 0);
  this.walletPos = { g: [x - 5, y + 2] };
  x -= 14 + textW(c, 1);
  drawText(c, x, y, pc ? [255, 255, 255] : [255, 230, 120], 1); blit(COIN_ICON, x - 5, y + 5, 1, false, 0);
  this.walletPos.c = [x - 5, y + 2];
};
// "+120 (coin) +2 (gem)" with the little pictures instead of letters
function drawAmt(x, y, coins, gems, align, col) {
  var parts = [];
  if (coins) { parts.push(["+" + coins, COIN_ICON, [255, 230, 120]]); }
  if (gems) { parts.push(["+" + gems, GEM_ICON, [140, 220, 255]]); }
  var w = 0;
  parts.forEach(function (p, n) { w += textW(p[0], 1) + 7 + (n ? 4 : 0); });
  if (align === "r") { x -= w; } else if (align === "c") { x -= w >> 1; }
  parts.forEach(function (p, n) {
    if (n) { x += 4; }
    drawText(p[0], x, y, col || p[2], 1); x += textW(p[0], 1) + 2;
    blit(p[1], x + 2, y + 5, 1, false, 0); x += 5;
  });
  return w;
}
Game.prototype.drawProfile = function () {
  var self = this, S = profLoad(), nA = 0, nF = 0;
  ACHS.forEach(function (a) { if (S.ach && S.ach[a.id]) { nA++; } });
  for (var f in (S.friends || {})) { nF++; }
  this.garageBg("MY GARAGE");
  this.walletBar(24);
  drawAvatar(S.avatar || "helmet", 30, 23, 2);       // picture, name on its banner, level
  drawBanner(S.banner || "plain", 54, 23, 112, 11, this.t);
  drawText(profName(), 110, 26, [255, 255, 255], 1, "c");
  drawLevelBar(54, 36, 112, S);
  var th = itemById(GARAGE_THEMES, S.theme || "garage") || GARAGE_THEMES[0];
  var info = ["CHANGE", th.name, "EMOTES, TAGS, BANNERS...", nF + " FRIEND" + (nF === 1 ? "" : "S"), nA + " / " + ACHS.length + " EARNED",
              "ITEMS FOUND + YOUR AIM", "WINS + LOSSES PER KART", "BESTS ON EVERY TRACK", "YOUR RECORDS"];
  darkenRect(26, 45, 188, PROF_ITEMS.length * 12 + 3, 0.6);
  PROF_ITEMS.forEach(function (lb, n) {
    var y = 48 + n * 12, on = n === self.cursor;
    if (on) { darkenRect(28, y - 2, 184, 11, 0.6); }
    drawText((on ? "> " : "") + (n === 0 ? "NAME: " + profName() : lb), 34, y + 1, on ? [255, 230, 90] : [210, 210, 240], 1);
    drawText(info[n], 208, y + 1, [160, 160, 200], 1, "r");
    self.addHot(26, y - 2, 188, 12, function () { self.cursor = n; self.profPick(n); }, function () { self.cursor = n; });
  });
};
Game.prototype.profPick = function (n) {
  var lb = PROF_ITEMS[n];
  if (lb === "NAME") { this.nameBuf = (statsLoad().name || "").slice(0, 10); this.go("name"); }
  else if (lb === "THEME") { this.go("themes"); var cur = profLoad().theme || "garage"; this.cursor = Math.max(0, GARAGE_THEMES.map(function (t) { return t.id; }).indexOf(cur)); }
  else if (lb === "SHOP") { this.go("shop"); this.shopTab = this.shopTab || 0; this.cursor = 0; this.shopScroll = 0; }
  else if (lb === "FRIENDS") { this.go("friends"); }
  else if (lb === "ACHIEVEMENTS") { this.go("ach"); this.achScroll = 0; }
  else if (lb === "ITEM COLLECTION") { this.go("items"); }
  else if (lb === "KART RECORDS") { this.go("kartstats"); }
  else if (lb === "TRACK RECORDS") { this.go("trackrec"); this.recPage = 0; }
  else { this.go("stats"); }
};
// ---- name entry
Game.prototype.drawName = function () {
  var self = this, nm = this.nameBuf || "";
  this.garageBg("YOUR NAME");
  fillRect(48, 24, 144, 18, pk([255, 230, 90]));
  fillRect(49, 25, 142, 16, pk([24, 20, 56]));
  drawText(nm + (Math.floor(this.t * 3) % 2 && nm.length < 10 ? "_" : ""), W / 2, 29, [255, 255, 255], 2, "c");
  NAME_KEYS.forEach(function (ch, n) {
    var col = n % 10, row = Math.floor(n / 10), w = ch.length > 1 ? 28 : 18, x = 21 + col * 20, y = 48 + row * 19;
    if (n >= 36) { x = [60, 100, 140][n - 36]; y = 48 + 4 * 19 - 3; w = 36; }
    var on = n === self.cursor;
    fillRect(x, y, w, 17, pk(on ? [255, 230, 90] : [90, 90, 140]));
    fillRect(x + 1, y + 1, w - 2, 15, pk(ch === "DONE" ? [50, 140, 70] : [30, 26, 66]));
    drawText(ch === "SPC" ? "SPACE" : ch, x + w / 2, y + 5, [255, 255, 255], 1, "c");
    self.addHot(x, y, w, 17, function () { self.cursor = n; self.nameKey(ch); }, function () { self.cursor = n; });
  });
  drawText(IS_TOUCH ? "TAP LETTERS - UP TO 10" : "TYPE YOUR NAME, THEN ENTER", W / 2, 146, [200, 200, 230], 1, "c");
};
Game.prototype.nameKey = function (ch) {
  var nm = this.nameBuf || "";
  if (ch === "DEL") { nm = nm.slice(0, -1); }
  else if (ch === "DONE") {
    var S = profLoad(); S.name = nm.trim().slice(0, 10); statsSave(S);
    this.garageBack(); return;
  } else if (ch === "SPC") { if (nm.length && nm.length < 10) { nm += " "; } }
  else if (nm.length < 10) { nm += ch; }
  this.nameBuf = nm;
};
document.addEventListener("keydown", function (e) {
  if (typeof game === "undefined" || !game || game.state !== "name") { return; }
  var ch = (e.key || "").toUpperCase();
  if (ch.length === 1 && /[A-Z0-9]/.test(ch)) { game.nameKey(ch); e.preventDefault(); e.stopPropagation(); }
  else if (ch === " ") { game.nameKey("SPC"); e.preventDefault(); e.stopPropagation(); }
  else if (e.key === "Backspace") { game.nameKey("DEL"); e.preventDefault(); }
}, true);
// ---- the shop
Game.prototype.shopList = function () { var tb = this.shopTab || 0; return [EMOTES, GRAFFITI, BANNERS, AVATARS, []][tb] || []; };
var SHOP_KEY = ["e_", "g_", "b_", "a_"];
Game.prototype.drawShop = function () {
  var self = this, S = profLoad(), tab = this.shopTab || 0, list = this.shopList(), key0 = SHOP_KEY[tab];
  this.garageBg("SHOP", [255, 210, 90]);
  this.walletBar(24);
  SHOP_TABS.forEach(function (tb, n) {                 // tabs
    var x = 4 + n * 47, on = n === tab;
    fillRect(x, 33, 45, 11, pk(on ? [255, 230, 90] : [70, 70, 110]));
    fillRect(x + 1, 34, 43, 9, pk(on ? [70, 60, 20] : [30, 26, 60]));
    drawText(tb, x + 23, 36, on ? [255, 240, 160] : [190, 190, 220], 1, "c");
    self.addHot(x, 31, 45, 14, function () { self.shopTab = n; self.cursor = 0; self.shopScroll = 0; });
  });
  if (tab === 4) {                                    // gems: honest about it
    darkenRect(20, 50, 200, 96, 0.6);
    blit(GEM_ICON, W / 2, 68, 3, false, 0);
    drawText("GEM STORE - COMING SOON", W / 2, 74, [140, 220, 255], 1, "c");
    drawText("FOR NOW, EARN GEMS FROM:", W / 2, 88, [220, 220, 255], 1, "c");
    drawText("ACHIEVEMENTS, LEVELS (EVERY 10)", W / 2, 99, [255, 230, 120], 1, "c");
    drawText("AND GRAND PRIX CHESTS", W / 2, 108, [255, 230, 120], 1, "c");
    drawText("(BETTER PLACE, BETTER CHEST)", W / 2, 117, [255, 230, 120], 1, "c");
    drawText("YOU HAVE " + gemTxt(S.gems || 0), W / 2, 132, [200, 200, 235], 1, "c");
    return;
  }
  var rows = 8, sc = this.shopScroll || 0;
  if (this.cursor < sc) { sc = this.cursor; }
  if (this.cursor >= sc + rows) { sc = this.cursor - rows + 1; }
  this.shopScroll = sc;
  darkenRect(4, 47, 134, rows * 12 + 14, 0.6);
  for (var r = 0; r < rows && sc + r < list.length; r++) {
    (function (n) {
      var it = list[n], y = 50 + r * 12, on = n === self.cursor, key = key0 + it.id;
      var owned = tab >= 2 ? cosOpen(it, S, key) : (TEST_UNLOCKS || !!S.own[key]);
      var eq = tab === 0 ? S.emotes.indexOf(it.id) >= 0 : tab === 1 ? S.gfx === it.id :
               tab === 2 ? (S.banner || "plain") === it.id : (S.avatar || "helmet") === it.id;
      var tier = it.tier !== undefined ? it.tier : it.gems ? (it.gems >= 50 ? 2 : 1) : 0;
      if (on) { fillRect(5, y - 1, 132, 11, pk([60, 54, 120])); }
      drawText(tab === 0 ? it.text : it.name, 8, y + 2, TIER_COLS[tier], 1);
      if (eq) { drawText("ON", 134, y + 2, [120, 240, 130], 1, "r"); }
      else if (owned) { blit(TICK, 130, y + 7, 1, false, 0); }
      else if (it.lv) { drawText("LV" + it.lv, 134, y + 2, [200, 200, 235], 1, "r"); }
      else if (it.gems) { drawText(String(it.gems), 128, y + 2, [140, 220, 255], 1, "r"); blit(GEM_ICON, 133, y + 7, 1, false, 0); }
      else { drawText(String(it.coins), 128, y + 2, [255, 230, 120], 1, "r"); blit(COIN_ICON, 133, y + 7, 1, false, 0); }
      self.addHot(5, y - 1, 132, 12, function () { if (self.cursor === n) { self.shopDo(); } else { self.cursor = n; } },
                  function () { self.cursor = n; });
    })(sc + r);
  }
  if (sc + rows < list.length || sc > 0) {        // more rows: tap here to go down (and round)
    drawText(sc + rows < list.length ? "V MORE V" : "^ TOP ^", 71, 50 + rows * 12 + 1, [200, 200, 235], 1, "c");
    this.addHot(4, 48 + rows * 12, 134, 12, function () {
      self.cursor = sc + rows < list.length ? Math.min(list.length - 1, sc + rows) : 0;
      self.shopScroll = sc + rows < list.length ? sc + rows : 0;
    });
  }
  // the picked one, big, on the right
  if (!list[this.cursor]) { this.cursor = 0; }
  var it2 = list[this.cursor], key2 = key0 + it2.id, own2 = tab >= 2 ? cosOpen(it2, S, key2) : (TEST_UNLOCKS || !!S.own[key2]);
  var tier2 = it2.tier !== undefined ? it2.tier : it2.gems ? (it2.gems >= 50 ? 2 : 1) : 0;
  darkenRect(142, 47, 94, 101, 0.6);
  drawText(TIER_NAMES[tier2], 189, 50, TIER_COLS[tier2], 1, "c");
  if (tab === 0) {
    drawBubble(it2.text, it2.tier, 189, 92, this.t, 1);
    drawText("SHOUT IT IN A RACE", 189, 100, [190, 190, 220], 1, "c");
    drawText(IS_TOUCH ? "CHAT BUTTON" : "KEYS 1-4 / L3", 189, 108, [150, 150, 190], 1, "c");
    drawText(S.emotes.length + "/4 IN USE", 189, 116, [150, 150, 190], 1, "c");
  } else if (tab === 1) {
    var art = withDrips(it2.bubble ? bubbleArt(it2) : graffitiArt(it2), it2.id.length), aw = art.rows[0].length, ah = art.rows.length, ps = Math.max(1, Math.floor(Math.min(80 / aw, 40 / ah)));
    var ax = 189 - Math.floor(aw * ps / 2), ay = 80 - Math.floor(ah * ps / 2);
    fillRect(ax - 2, ay - 2, aw * ps + 4, ah * ps + 4, pk([96, 96, 106]));
    for (var yy = 0; yy < ah; yy++) {
      for (var xx = 0; xx < aw; xx++) {
        var c = art.pal[art.rows[yy].charAt(xx)];
        if (c) { fillRect(ax + xx * ps, ay + yy * ps, ps, ps, pk(c)); }
      }
    }
    drawText("SPRAY IT ON THE ROAD", 189, 106, [190, 190, 220], 1, "c");
    drawText(IS_TOUCH ? "SPRAY BUTTON" : "G KEY / R3", 189, 114, [150, 150, 190], 1, "c");
  } else if (tab === 2) {
    drawBanner(it2.id, 146, 66, 86, 11, this.t);
    drawText(profName(), 189, 69, [255, 255, 255], 1, "c");
    drawText("BEHIND YOUR NAME", 189, 92, [190, 190, 220], 1, "c");
    drawText("IN ROOMS + ONLINE RACES", 189, 100, [150, 150, 190], 1, "c");
    if (!own2) { drawText(cosHow(it2), 189, 112, [255, 200, 120], 1, "c"); }
  } else {
    drawAvatar(it2.id, 174, 60, 3);
    if (!own2) { drawText(cosHow(it2), 189, 112, [255, 200, 120], 1, "c"); }
  }
  var eq2 = tab === 0 ? S.emotes.indexOf(it2.id) >= 0 : tab === 1 ? S.gfx === it2.id :
            tab === 2 ? (S.banner || "plain") === it2.id : (S.avatar || "helmet") === it2.id;
  var label = !own2 ? (it2.lv ? "LEVEL " + it2.lv : it2.gems ? "BUY " + it2.gems + " GEMS" : "BUY " + it2.coins) :
              eq2 ? (tab === 0 ? "REMOVE" : tab === 1 ? "TAKE OFF" : "IN USE") : "USE IT";
  var can = own2 || (!it2.lv && (it2.gems ? (S.gems || 0) >= it2.gems : (S.bank || 0) >= it2.coins));
  this.button(149, 126, 80, label, can ? [90, 240, 110] : [140, 140, 150], function () { self.shopDo(); });
  if (this.buyMsgT > 0) { drawText(this.shopMsg || "", W / 2, 152, [255, 140, 140], 1, "c"); }
};
Game.prototype.shopDo = function () {
  var S = profLoad(), tab = this.shopTab || 0, it = this.shopList()[this.cursor];
  if (!it) { return; }
  var key = SHOP_KEY[tab] + it.id, owned = tab >= 2 ? cosOpen(it, S, key) : (TEST_UNLOCKS || !!S.own[key]);
  if (!owned) {                                       // buy it
    if (it.lv) { this.shopMsg = "UNLOCKS AT LEVEL " + it.lv; this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
    if (it.gems) {
      if ((S.gems || 0) < it.gems) { this.shopMsg = "NOT ENOUGH GEMS"; this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
      S.gems -= it.gems;
    } else {
      if ((S.bank || 0) < it.coins) { this.shopMsg = "NOT ENOUGH COINS"; this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); return; }
      S.bank -= it.coins;
    }
    S.own[key] = 1; Sfx.play("achieve");
    if (tab === 0 && S.emotes.length < 4) { S.emotes.push(it.id); }
    if (tab === 1) { S.gfx = it.id; }
    if (tab === 2) { S.banner = it.id; }
    if (tab === 3) { S.avatar = it.id; }
  } else if (tab === 0) {                             // owned emote: in / out of your 4
    var at = S.emotes.indexOf(it.id);
    if (at >= 0) { if (S.emotes.length > 1) { S.emotes.splice(at, 1); } }
    else { if (S.emotes.length >= 4) { S.emotes.shift(); } S.emotes.push(it.id); }
  } else if (tab === 1) {
    S.gfx = S.gfx === it.id ? null : it.id;
  } else if (tab === 2) { S.banner = it.id; }
  else { S.avatar = it.id; }
  statsSave(S);
};
// ---- achievements list
Game.prototype.drawAch = function () {
  var self = this, S = profLoad(), rows = 6, sc = Math.max(0, Math.min(this.achScroll || 0, ACHS.length - rows)), nA = 0;
  ACHS.forEach(function (a) { if (S.ach && S.ach[a.id]) { nA++; } });
  this.garageBg("ACHIEVEMENTS", [255, 215, 60]);
  drawText(nA + " / " + ACHS.length + " EARNED", W / 2, 24, [220, 220, 255], 1, "c");
  this.achScroll = sc;
  for (var r = 0; r < rows; r++) {
    var a = ACHS[sc + r], y = 34 + r * 19, done = S.ach && S.ach[a.id], p = a.prog(S);
    darkenRect(10, y, 220, 17, done ? 0.35 : 0.55);
    fillRect(10, y, 2, 17, pk(done ? [255, 215, 60] : [80, 80, 110]));
    drawText(a.name, 16, y + 3, done ? [255, 230, 90] : [200, 200, 235], 1);
    drawText(a.desc, 16, y + 10, [150, 150, 190], 1);
    drawAmt(226, y + 3, a.coins, a.gems, "r", done ? [140, 140, 160] : null);
    if (done) { blit(TICK, 222, y + 16, 1, false, 0); }
    else if (p[0] >= p[1]) { drawText("READY - FINISH A RACE", 226, y + 10, [120, 240, 130], 1, "r"); }
    else if (p[1] > 1) {                               // progress bar
      fillRect(170, y + 11, 56, 3, pk([50, 50, 80]));
      fillRect(170, y + 11, Math.round(56 * p[0] / p[1]), 3, pk([120, 220, 140]));
    }
  }
  // page buttons (tap / click), or up / down
  this.button(14, 147, 70, "^ UP", sc > 0 ? [120, 200, 255] : [90, 90, 110], function () { self.achScroll = Math.max(0, (self.achScroll || 0) - rows); });
  this.button(156, 147, 70, "v DOWN", sc + rows < ACHS.length ? [120, 200, 255] : [90, 90, 110], function () { self.achScroll = Math.min(ACHS.length - rows, (self.achScroll || 0) + rows); });
  drawText((sc + 1) + "-" + Math.min(ACHS.length, sc + rows), W / 2, 150, [200, 200, 235], 1, "c");
};
// ---- item collection
var ITEM_INFO = {
  OIL: ["TAR SLICK", "DROP IT BEHIND OR LOB IT AHEAD. HOLD IT TO BLOCK"],
  OIL3: ["TRIPLE TAR", "THREE SLICKS TRAILING BEHIND YOU"],
  RED: ["RED ORB", "FIRES STRAIGHT. BOUNCES OFF WALLS"],
  RED3: ["TRIPLE RED", "THREE ORBS CIRCLE YOU - A SHIELD TOO"],
  SEEKER: ["SEEKER", "HUNTS THE RACER AHEAD OF YOU"],
  SEEK3: ["TRIPLE SEEKER", "THREE HUNTERS CIRCLING YOU"],
  TURBO: ["TURBO", "THE FASTEST BOOST"],
  TURBO3: ["TRIPLE TURBO", "THREE TURBOS, ONE AT A TIME"],
  COMET: ["COMET", "FLIES TO 1ST PLACE AND BLOWS UP"],
  SURGE: ["STAR POWER", "6 SECONDS: FAST + NOTHING HURTS YOU"],
  BOMB: ["BOMB", "THROW IT. BIG BLAST AFTER A SHORT FUSE"],
  FAKE: ["FAKE BOX", "LOOKS LIKE AN ITEM BOX. ISN'T"],
  A10: ["A-10", "LAST 2 PLACES: THE JET FLIES YOU UP"],
  GHOST: ["GHOST", "GO SEE-THROUGH + STEAL SOMEONE'S ITEM"],
  ZAP: ["LIGHTNING", "EVERYONE ELSE SPINS, DROPS ITEMS + SHRINKS"],
  INK: ["SQUID INK", "SPLATS THE SCREENS OF EVERYONE AHEAD"],
  GOLD: ["SUPER TURBO", "SPAM BOOSTS FOR A WHILE - LONGER FURTHER BACK"]
};
var AIMED = { OIL: 1, OIL3: 1, RED: 1, RED3: 1, SEEKER: 1, SEEK3: 1, COMET: 1, BOMB: 1, FAKE: 1 };
Game.prototype.drawItems = function () {
  var self = this, S = profLoad(), L = S.itemLog || {}, n0 = 0;
  this.garageBg("ITEM COLLECTION", [140, 220, 255]);
  ITEMS.forEach(function (it) { if (L[it] && L[it][0]) { n0++; } });
  drawText(n0 + " / " + ITEMS.length + " FOUND", W / 2, 24, [220, 220, 255], 1, "c");
  ITEMS.forEach(function (it, n) {
    var x = 5 + (n % 9) * 26, y = 34 + Math.floor(n / 9) * 29, on = n === self.cursor, f = L[it] && L[it][0];
    fillRect(x - 1, y - 1, 26, 26, pk(on ? [255, 230, 90] : [90, 90, 140]));
    fillRect(x, y, 24, 24, pk([24, 24, 56]));
    var ic = ICONS[it];
    if (ic) {
      var s = 18 / Math.max(ic.w, ic.h);
      blit(f ? ic : silhouette(ic), x + 12, y + 21 - (18 - ic.h * s) / 2, s, false, 0);
    }
    if (!f) { drawText("?", x + 12, y + 9, [200, 200, 235], 1, "c"); }
    self.addHot(x - 1, y - 1, 26, 26, function () { self.cursor = n; }, function () { self.cursor = n; });
  });
  var it = ITEMS[this.cursor] || ITEMS[0], lg = L[it] || [0, 0, 0], inf = ITEM_INFO[it] || [it, ""];
  darkenRect(10, 96, 220, 52, 0.5);
  if (!lg[0]) {
    drawText("???", W / 2, 102, [200, 200, 235], 2, "c");
    drawText("NOT FOUND YET - KEEP RACING", W / 2, 120, [150, 150, 190], 1, "c");
    return;
  }
  drawText(inf[0], W / 2, 100, [255, 230, 90], 1, "c");
  drawText(inf[1], W / 2, 110, [200, 200, 235], 1, "c");
  drawText("FOUND " + lg[0] + "   USED " + lg[1], W / 2, 124, [255, 255, 255], 1, "c");
  if (AIMED[it]) {
    var acc = lg[1] ? Math.min(100, Math.round(100 * lg[2] / lg[1])) : 0;
    drawText("HITS " + lg[2] + "   ACCURACY " + acc + "%", W / 2, 134, [140, 230, 140], 1, "c");
  }
};
// ---- kart records
Game.prototype.drawKartStats = function () {
  var self = this, S = profLoad(), WL = S.kartWL || {};
  this.garageBg("KART RECORDS", [255, 150, 120]);
  drawText("GRAND PRIX + VS RACES", W / 2, 22, [220, 220, 255], 1, "c");
  drawText("RACES", 130, 32, [150, 150, 190], 1, "c"); drawText("WINS", 160, 32, [150, 150, 190], 1, "c");
  drawText("LOSSES", 192, 32, [150, 150, 190], 1, "c"); drawText("WIN%", 222, 32, [150, 150, 190], 1, "c");
  KARTS.forEach(function (kd, n) {
    var y = 41 + n * 8, r = WL[kd.id] || [0, 0], owned = kartOwned(kd.id);
    darkenRect(8, y - 1, 224, 7, n % 2 ? 0.35 : 0.5);
    drawText(owned ? kd.name : "???", 14, y, owned ? [255, 255, 255] : [130, 130, 150], 1);
    drawText(String(r[0]), 130, y, [220, 220, 240], 1, "c");
    drawText(String(r[1]), 160, y, [120, 240, 130], 1, "c");
    drawText(String(r[0] - r[1]), 192, y, [255, 140, 140], 1, "c");
    drawText(r[0] ? Math.round(100 * r[1] / r[0]) + "%" : "-", 222, y, [255, 230, 120], 1, "c");
  });
};
// ---- every track: your best finish, best lap and time-trial record (3 cups a page)
var REC_CUPS = 3;
Game.prototype.drawTrackRec = function () {
  var self = this, TB = statsLoad().trk || {}, npg = Math.ceil(CUPS.length / REC_CUPS), pg = this.recPage || 0;
  this.garageBg("TRACK RECORDS", [140, 220, 255]);
  drawText("BEST", 150, 23, [150, 150, 190], 1, "c"); drawText("LAP", 180, 23, [150, 150, 190], 1, "c");
  drawText("TIME TRIAL", 216, 23, [150, 150, 190], 1, "c");
  var y = 32;
  for (var c = pg * REC_CUPS; c < Math.min(CUPS.length, (pg + 1) * REC_CUPS); c++) {
    var cup = CUPS[c];
    drawText(cup.name, 10, y, cup.col, 1); y += 8;
    cup.tracks.forEach(function (ti) {
      var tb = TB[ti], tt = self.ttRecord(ti), lap = Math.min(tb && tb.l ? tb.l : 1e9, tt && tt.lap ? tt.lap : 1e9);
      darkenRect(8, y - 1, 224, 7, 0.45);
      fillRect(12, y, 3, 5, pk(THEMES[ti].kerbA));
      drawText(THEMES[ti].name, 19, y, [235, 235, 250], 1);
      drawText(tb && tb.p !== undefined ? PLACE[tb.p] : "-", 150, y, tb && tb.p !== undefined ? PLACE_COL[Math.min(tb.p, PLACE_COL.length - 1)] : [110, 110, 140], 1, "c");
      drawText(lap < 1e9 ? (lap < 60 ? lap.toFixed(2) : fmtTime(lap)) : "-", 180, y, lap < 1e9 ? [160, 220, 255] : [110, 110, 140], 1, "c");
      drawText(tt ? fmtTime(tt.time) : "-", 216, y, tt ? [255, 230, 120] : [110, 110, 140], 1, "c");
      y += 7;
    });
    y += 2;
  }
  drawText("< PAGE " + (pg + 1) + "/" + npg + " >", W / 2, 150, [255, 240, 160], 1, "c");
  this.addHot(60, 146, 40, 12, function () { self.recPage = (pg + npg - 1) % npg; });
  this.addHot(140, 146, 40, 12, function () { self.recPage = (pg + 1) % npg; });
};

// =============================================================== rewards
// After a Grand Prix (once you press on from the last standings, past the
// podium): your chest, then any achievements you've earned. Other modes show
// new achievements here too, before the "what next?" menu.
Game.prototype.startRewards = function (place, after) {
  var tier = place >= 0 ? chestFor(place) : -1;
  var achs = achGrant(), S0 = profLoad(), xpTo = S0.xp || 0;
  var xpFrom = S0.xpShown !== undefined ? Math.min(S0.xpShown, xpTo) : Math.max(0, xpTo - (this.lastXP || 0));
  S0.xpShown = xpTo; statsSave(S0);
  this.rw = { tier: tier, loot: null, opened: false, t: 0, achs: achs, after: after, shown: false, lv: levelGrant(),
              xp: xpTo - xpFrom, xpFrom: xpFrom, xpTo: xpTo, barT: -1, lvShown: levelOf(xpFrom).lv };
  this.lastXP = 0;
  if (tier < 0 && !this.rw.achs.length && !this.rw.lv.length && !this.rw.xp) { this.rwDone(); return; }
  this.state = "rewards";
};
Game.prototype.rwOpen = function () {
  var rw = this.rw;
  if (rw.tier < 0 || rw.opened) { return; }
  rw.opened = true; rw.t = 0;
  rw.loot = rollChest(rw.tier, this.cc);
  var S = profLoad();
  S.bank = (S.bank || 0) + rw.loot.coins; S.gems = (S.gems || 0) + rw.loot.gems;
  if (rw.loot.item) { S.own[rw.loot.item[0]] = 1; }
  S.chests = (S.chests || 0) + 1; statsSave(S);
  this.walletHold = { c: rw.loot.coins, g: rw.loot.gems || 0 };   // the bank fills as they fly in
  var more = achGrant();                               // (the LOOTER one can land right here)
  rw.achs = rw.achs.concat(more); rw.lv = rw.lv.concat(levelGrant());
  var S3 = profLoad(); rw.xpTo = S3.xp || 0; rw.xp = rw.xpTo - rw.xpFrom; S3.xpShown = rw.xpTo; statsSave(S3);
  Sfx.play(rw.loot.gems ? "achieve" : "select");
};
Game.prototype.rwNext = function () {
  var rw = this.rw;
  if (rw.t < 0.5) { return; }
  if (rw.tier >= 0 && !rw.opened) { this.rwOpen(); return; }
  this.rwDone();
};
Game.prototype.rwDone = function () {
  var after = this.rw && this.rw.after;
  this.walletHold = null;
  this.rw = null;
  if (after === "trophy") {
    this.state = "trophy"; this.stSeen = "trophy"; this.stT = 3; this.trophyMenu = true; this.cursor = 0; this.trophySnd = true;
  }
  else { this.state = "after"; this.cursor = 0; }
};
// coins and gems pour out of the chest and fly up into the bank
Game.prototype.chestFlow = function (rw, cx, cy) {
  var L = rw.loot;
  if (!rw.flow) {
    rw.flow = [];
    var nC = Math.min(16, Math.max(L.coins ? 3 : 0, Math.round(L.coins / 15))), nG = Math.min(8, L.gems || 0);
    for (var i = 0; i < nC; i++) { rw.flow.push({ k: "c", d: 0.35 + i * 0.07, amt: Math.floor(L.coins / nC) + (i < L.coins % nC ? 1 : 0), sx: rand(-10, 10) }); }
    for (var j = 0; j < nG; j++) { rw.flow.push({ k: "g", d: 0.45 + nC * 0.07 + j * 0.12, amt: Math.floor(L.gems / nG) + (j < L.gems % nG ? 1 : 0), sx: rand(-8, 8) }); }
  }
  var hold = { c: 0, g: 0 }, pos = this.walletPos || { c: [W - 40, 8], g: [W - 12, 8] };
  this.walletPop = this.walletPop || { c: 0, g: 0 };
  this.walletPop.c -= 1 / 60; this.walletPop.g -= 1 / 60;
  var self = this;
  rw.flow.forEach(function (f) {
    var u = (rw.t - f.d) / 0.55;
    if (u >= 1) {
      if (!f.landed) { f.landed = true; self.walletPop[f.k] = 0.15; Sfx.play(f.k === "c" ? "coin" : "hover", { vol: 0.45, rate: f.k === "c" ? 1.2 : 1.8 }); }
      return;
    }
    hold[f.k] += f.amt;
    if (u < 0) { return; }
    var tx = pos[f.k][0], ty = pos[f.k][1], e = u * u * (3 - 2 * u);
    var x = cx + f.sx * (1 - e) + (tx - cx) * e, y = cy + (ty - cy) * e + Math.sin(Math.PI * u) * 20;   // underhand: swoops low, then up into the bank
    blit(f.k === "c" ? COIN_ICON : GEM_ICON, Math.round(x), Math.round(y) + 3, 1 + (1 - u) * 0.5, false, 0);
  });
  this.walletHold = hold;
};
Game.prototype.drawRewards = function () {
  var self = this, rw = this.rw;
  if (!rw) { return; }
  darkenRect(0, 0, W, H, 0.6);
  drawText("REWARDS", W / 2, 6, [255, 230, 90], 2, "c");
  this.walletBar(6);
  var y = 24;
  if (rw.tier >= 0) {
    var C = CHESTS[rw.tier];
    drawText(C.name, W / 2, y, C.col, 1, "c");
    var shake = !rw.opened ? Math.round(Math.sin(this.t * 18) * (Math.sin(this.t * 2) > 0.6 ? 1.5 : 0)) : 0;
    blit(CHEST_SPR[rw.tier][rw.opened ? 1 : 0], W / 2 + shake, y + 40, 2.5, false, 0);
    if (rw.opened) {
      var u = Math.min(1, rw.t / 0.6);
      for (var s = 0; s < 10; s++) {                  // sparkles out of the lid
        var a = s / 10 * TAU + this.t, rr = 6 + u * 22;
        fillRect(Math.round(W / 2 + Math.cos(a) * rr), Math.round(y + 14 + Math.sin(a) * rr * 0.5), 1, 1,
                 pk(s & 1 ? [255, 255, 255] : C.col));
      }
      var ly = y + 46;
      if (rw.t > 0.3) { drawAmt(W / 2, ly, rw.loot.coins, rw.loot.gems, "c"); }
      if (rw.loot.item && rw.t > 0.6) { drawText("NEW " + rw.loot.item[1], W / 2, ly + 9, [230, 140, 255], 1, "c"); }
      y = ly + (rw.loot.item ? 2 : 1) * 9 + 4;
      this.chestFlow(rw, W / 2, y - 40 - (rw.loot.item ? 18 : 9));
    } else {
      if (Math.floor(this.t * 2) % 2 === 0) { drawText(IS_TOUCH ? "TAP TO OPEN" : K_OK + " TO OPEN", W / 2, y + 48, [255, 255, 255], 1, "c"); }
      y = y + 60;
    }
  }
  if (rw.tier < 0) {                                          // no chest: the XP bar sits in the middle
    var nAch = Math.min(3, rw.achs.length);
    y = Math.round(H / 2 - (10 + 18 + (nAch ? 9 + nAch * 10 : 0)) / 2);
  }
  if (rw.tier < 0 || (rw.opened && rw.t > 0.9)) {             // XP filling the bar, levelling up as it goes
    if (rw.barT < 0) { rw.barT = 0; }
    var dur = Math.min(3.5, 1 + 0.6 * (levelOf(rw.xpTo).lv - levelOf(rw.xpFrom).lv)), u = Math.min(1, rw.barT / dur);
    var ease = 1 - (1 - u) * (1 - u), xpNow = Math.round(rw.xpFrom + (rw.xpTo - rw.xpFrom) * ease), lvN = levelOf(xpNow);
    if (lvN.lv > rw.lvShown) { rw.lvShown = lvN.lv; rw.flashT = 0.6; Sfx.play("achieve"); }
    else if (u < 1 && Math.floor(rw.barT * 14) !== rw.tickN) { rw.tickN = Math.floor(rw.barT * 14); Sfx.play("hover", { rate: 1.4 + u, vol: 0.35 }); }
    var fl = rw.flashT > 0;
    if (fl) { rw.flashT -= 1 / 60; }
    drawText("LV " + lvN.lv, 52, y, fl ? [255, 255, 255] : [255, 230, 90], fl ? 1 : 1);
    var bx = 80, bw = 104;
    fillRect(bx - 1, y, bw + 2, 7, pk(fl ? [255, 255, 255] : [20, 20, 40]));
    fillRect(bx, y + 1, bw, 5, pk([40, 40, 70]));
    fillRect(bx, y + 1, lvN.need ? Math.round(bw * lvN.into / lvN.need) : bw, 5, pk(fl ? [255, 240, 150] : [120, 220, 255]));
    drawText("+" + Math.round(rw.xp * ease) + " XP", 190, y, [120, 220, 255], 1);
    if (fl) { drawText("LEVEL UP!", W / 2, y - 9, [255, 255, 120], 1, "c"); }
    y += 10;
    rw.lv.filter(function (L) { return L[0] <= lvN.lv && (L[1] || L[0] > levelOf(rw.xpFrom).lv); }).slice(-2).forEach(function (L) {
      drawText("LEVEL " + L[0] + "!" + (L[1] ? "  +" + L[1].gems + " GEMS +" + L[1].coins + " COINS" : ""), W / 2, y, [255, 215, 60], 1, "c");
      y += 9;
    });
  }
  if (rw.achs.length && (rw.tier < 0 || (rw.opened && rw.t > 0.9))) {
    drawText("ACHIEVEMENT" + (rw.achs.length > 1 ? "S" : "") + " UNLOCKED!", W / 2, y, [255, 215, 60], 1, "c");
    if (!rw.shown) { rw.shown = true; Sfx.play("races"); }
    rw.achs.slice(0, 3).forEach(function (a, n) {
      var yy = y + 9 + n * 10;
      darkenRect(24, yy - 1, 192, 9, 0.5);
      drawText(a.name, 28, yy + 1, [255, 255, 255], 1);
      drawAmt(212, yy + 1, a.coins, a.gems, "r");
    });
    if (rw.achs.length > 3) { drawText("+" + (rw.achs.length - 3) + " MORE", W / 2, y + 40, [200, 200, 235], 1, "c"); }
  }
  if ((rw.tier < 0 || rw.opened) && rw.t > 0.8 && Math.floor(this.t * 2) % 2 === 0) {
    drawText(K_OK + " OR TAP - NEXT", W / 2, 150, [255, 255, 255], 1, "c");
  }
  this.addHot(0, 20, W, H - 20, function () { self.rwNext(); });
};

// =============================================================== podium
// The winners' circle after a Grand Prix: the top three on the steps.
var CONFETTI = [];
Game.prototype.drawPodium = function () {
  var order = this.cupOrder(), t = this.stT, self = this;
  var tr = this.track, i0 = 6 % tr.N, a = tr.ang[i0];
  if (this.r && tr.ready) {                           // the start line, the race over, the stands cheering
    var vp = VIEW_FULL[0];
    this.r.world(vp, tr.px[i0] - Math.cos(a + 0.3) * 60, tr.py[i0] - Math.sin(a + 0.3) * 60, a + 0.3, null, this.t);
    setClip(0, 0, FBW, H);
  }
  OX = this.hotOX; OY = this.hotOY;
  darkenRect(0, 0, W, H, 0.35);
  drawText("WINNERS' CIRCLE", W / 2, 6, [255, 230, 90], 2, "c");
  drawText(CUPS[this.cup.cup].name + " " + CCS[this.cc].name, W / 2, 21, [220, 220, 255], 1, "c");
  // steps: 2nd | 1st | 3rd
  var steps = [[1, 60, 26], [0, 120, 38], [2, 180, 18]], base = 130;
  steps.forEach(function (s) {
    var p = s[0], x = s[1], h = s[2], up = Math.min(1, Math.max(0, (t - 0.2 * (2 - p)) / 0.5)), hh = Math.round(h * up);
    var col = [[255, 205, 40], [205, 210, 225], [205, 130, 60]][p];
    fillRect(x - 25, base - hh, 50, hh, pk(shade(col, 0.75)));
    fillRect(x - 25, base - hh, 50, 2, pk(col));
    if (hh > 10) { drawText(String(p + 1), x, base - hh + 5, [255, 255, 255], 2, "c"); }
    var ri = order[p], R = RACERS[ri], hp = self.isHuman(ri);
    var cls = CLASSES[hp >= 0 ? self.kartSel[hp] : R[2]] || CLASSES.medium;
    var fr = kartFrames(R[1], cls.model), drop = Math.max(0, 1 - (t - 0.8 - 0.25 * p) / 0.35);
    if (fr && t > 0.8 + 0.25 * p) {
      var nf = fr.n || KART_FRAMES, ang = Math.PI + Math.sin(self.t * 1.5 + p) * 0.5;
      blit(fr[kartFrameIndex(ang, nf)], x, base - hh - Math.round(drop * 40) + 1, 2.4 * (cls.size || 1), false, 0);
      if (hp >= 0) {                                   // a player: their name on their banner
        var pn = humanName(self, hp), bw = textW(pn, 1) + 6;
        drawBanner(hp === 0 ? (profLoad().banner || "plain") : "plain", x - (bw >> 1), base + 1, bw, 9, self.t);
        drawText(pn, x, base + 3, [255, 255, 120], 1, "c");
        drawText(R[0] + " - " + self.cup.pts[ri] + " PTS", x, base + 12, [200, 200, 230], 1, "c");
      } else {
        drawText(R[0], x, base + 3, [235, 235, 245], 1, "c");
        drawText(self.cup.pts[ri] + " PTS", x, base + 11, [200, 200, 230], 1, "c");
      }
    }
  });
  if (t > 1.6) {                                       // the trophy over the winner
    var best = 99;
    for (var i = 0; i < this.players; i++) { best = Math.min(best, order.indexOf(this.sel[i])); }
    blit(trophySprite(CUPS[this.cup.cup].col), 120, 62 + Math.round(Math.sin(this.t * 3) * 1.5), 2, false, 0);
    if (!this.podSnd) { this.podSnd = true; Sfx.play(best === 0 ? "achieve" : best < 3 ? "achieve" : "lose"); }
    if (CONFETTI.length < 70) {
      CONFETTI.push({ x: Math.random() * W, y: -4, vx: (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 30,
                      c: pk([[255, 90, 90], [255, 220, 60], [90, 220, 255], [140, 240, 120], [230, 130, 255]][Math.floor(Math.random() * 5)]) });
    }
  }
  if (t > 2.1 && this.cupRankNow !== undefined) {     // your rank for the cup: up top on the left
    var rk = this.cupRankNow, rt = t - 2.1;
    fillRect(4, 31, 70, 30, pk([20, 18, 46])); fillRect(4, 31, 70, 1, pk([255, 230, 90]));
    drawText(this.players > 1 ? "BEST RANK" : "YOUR RANK", 39, 34, [220, 220, 255], 1, "c");
    if (rk <= 2) {
      for (var sr = 0; sr < 3; sr++) {               // the stars pop in one by one (lit ones you earned)
        var at = rt - sr * 0.25;
        if (at < 0) { continue; }
        var pop = at < 0.15 ? 2 + (0.15 - at) * 8 : 2;
        blit(sr < 3 - rk ? RANK_STAR : RANK_STAR_DIM, 20 + sr * 19, 59, pop, false, 0);
        if (!((this.rankSnd || 0) & (1 << sr))) { this.rankSnd = (this.rankSnd || 0) | (1 << sr); if (sr < 3 - rk) { Sfx.play("coin"); } }
      }
    } else if (rt > 0.2) {
      drawText(RANK_NAMES[rk], 39, 44, [255, 240, 160], 2, "c");
    }
  }
  for (var c = CONFETTI.length - 1; c >= 0; c--) {
    var q = CONFETTI[c];
    q.x += q.vx / 60; q.y += q.vy / 60; q.vx += Math.sin(this.t * 3 + c) * 0.6;
    if (q.y > H) { CONFETTI.splice(c, 1); continue; }
    fillRect(Math.round(q.x), Math.round(q.y), 2, 1, q.c);
  }
  if (t > 2 && Math.floor(this.t * 2) % 2 === 0) { drawText(K_OK + " OR TAP - REWARDS", W / 2, 151, [255, 255, 255], 1, "c"); }
  this.addHot(0, 20, W, H - 20, function () { self.podNext(); });
};
Game.prototype.podNext = function () {
  if (this.stT < 2) { return; }
  CONFETTI.length = 0; this.podSnd = false;
  var order = this.cupOrder(), best = 99;
  for (var i = 0; i < this.players; i++) { best = Math.min(best, order.indexOf(this.sel[i])); }
  this.startRewards(best, "trophy");
};

// =============================================================== demo
// Left on the title for a while: a race of computer drivers on the track
// behind the menu, the camera circling one of them. Any button: back.
var DEMO_IDLE = 25;
Game.prototype.demoReady = function () {          // kart pictures for everyone (a few per frame)
  var all = true;
  for (var i = 0; i < RACERS.length; i++) {
    if (!kartFramesStep(RACERS[i][1], 6)) { all = false; break; }
  }
  return all;
};
Game.prototype.startDemo = function () {
  var tr = this.track;
  if (!tr || !tr.ready || !this.r || tr.theme.arena) { return false; }
  var ri = Math.floor(Math.random() * N_RACERS);
  var rc = new Race(tr, [ri], { mode: "vs", cc: 2, karts: [RACERS[ri][2]] });
  rc.humans.forEach(function (h) { h.ai = true; h.demo = true; });
  rc.skipIntro(); rc.demo = true;
  this.demoWinT = 0;
  this.demoRace = rc; this.demoFollow = Math.floor(Math.random() * rc.karts.length); this.demoT = 0;
  this.state = "demo"; this.idleT = 0;
  return true;
};
Game.prototype.endDemo = function () {
  this.demoRace = null; this.race = null;
  this.go("title"); this.idleT = 0;
  Sfx.setMusicRate(1);
};
Game.prototype.demoStep = function (dt) {
  var rc = this.demoRace;
  if (!rc) { this.endDemo(); return; }
  this.demoT += dt;
  rc.update(dt, [new Controls(), new Controls()]);
  if (this.demoT > 14) { this.demoT = 0; this.demoFollow = Math.floor(Math.random() * rc.karts.length); this.demoCam = null; }
  // the fly-round camera eases after the kart (its heading wobbles in drifts and turns)
  var dk = rc.karts[this.demoFollow % rc.karts.length], want = dk.heading + this.demoT * 0.35;
  if (!this.demoCam || this.demoCam.k !== dk) { this.demoCam = { k: dk, ang: want }; }
  this.demoCam.ang = wrap(this.demoCam.ang + wrap(want - this.demoCam.ang) * Math.min(1, dt * 2.5));
  var won = rc.karts.some(function (k) { return k.finished; });
  if (won) { this.demoWinT = (this.demoWinT || 0) + dt; } else { this.demoWinT = 0; }
  if (won && this.demoWinT > 2.5) { this.endDemo(); }               // the winner's crossed: back to the menu
  else if (won && this.demoWinT < dt * 1.5) {                        // swing round to watch the winner
    for (var wi = 0; wi < rc.karts.length; wi++) { if (rc.karts[wi].finished) { this.demoFollow = wi; } }
  }
};
Game.prototype.drawDemo = function () {
  var rc = this.demoRace, tr = this.track;
  if (!rc || !this.r) { return; }
  var k = rc.karts[this.demoFollow % rc.karts.length], t = this.demoT;
  var ang = this.demoCam && this.demoCam.k === k ? this.demoCam.ang : k.heading + t * 0.35, back = CAM_BACK * 1.7;
  var vp = VIEW_FULL[0];
  this.r.self = null;
  this.r.world(vp, k.x - Math.cos(ang) * back, k.y - Math.sin(ang) * back, ang, rc, this.t);
  setClip(0, 0, FBW, H);
  OX = this.hotOX; OY = this.hotOY;
  darkenRect(0, 0, W, 12, 0.5);
  drawText("DEMO - " + tr.theme.name, 6, 3, [255, 230, 90], 1);
  drawText(k.name, W - 6, 3, k.color, 1, "r");
  if (Math.floor(this.t * 1.5) % 2 === 0) {
    darkenRect(0, H - 14, W, 12, 0.5);
    drawText(IS_TOUCH ? "TAP TO PLAY" : "PRESS ANY BUTTON", W / 2, H - 11, [255, 255, 255], 1, "c");
  }
  var self = this;
  this.addHot(0, 0, W, H, function () { self.endDemo(); });
};

// =============================================================== hooks
// called from Game.update: true = handled this frame
Game.prototype.profStep = function (dt, inp) {
  var st = this.state, m = inp.menu, p0 = inp.p && inp.p[0];
  var any = m.confirm || m.back || m.pause || m.left || m.right || m.up || m.down || this.tapped ||
            (p0 && (p0.itemDown || p0.drift || p0.brake || (p0.gasManual && !IS_TOUCH) || Math.abs(p0.steer) > 0.5));
  if (this.t - (this.lastInputT === undefined ? -99 : this.lastInputT) < 1) { any = true; }   // touching / moving the mouse / any key
  if (any || st !== "title") { this.idleT = 0; } else { this.idleT = (this.idleT || 0) + dt; }
  if (st === "title" && this.idleT > DEMO_IDLE && !this.boot && !Net.role) {
    if (this.demoReady() && this.bgDark() === 0) { this.startDemo(); }
    return false;
  }
  if (st === "demo") {
    if (any && this.demoT > 0.5) { this.tapped = false; this.endDemo(); return true; }
    this.demoStep(dt);
    return true;
  }
  if (st === "profile") {
    var n = PROF_ITEMS.length;
    if (m.up) { this.cursor = (this.cursor + n - 1) % n; }
    if (m.down) { this.cursor = (this.cursor + 1) % n; }
    if (m.back) { this.garageBack(); }
    else if (m.confirm) { this.profPick(this.cursor); }
    return true;
  }
  if (st === "name") {
    var nk = NAME_KEYS.length, cu = this.cursor;
    if (m.left) { cu = (cu + nk - 1) % nk; }
    if (m.right) { cu = (cu + 1) % nk; }
    if (m.up) { cu = cu >= 36 ? 26 + (cu - 36) * 3 : cu < 10 ? 36 + Math.min(2, Math.floor(cu / 4)) : cu - 10; }
    else if (m.down) { cu = cu >= 36 ? (cu - 36) * 4 : cu >= 26 ? 36 + Math.min(2, Math.floor((cu - 26) / 4)) : cu + 10; }
    this.cursor = cu;
    if (m.back) { this.garageBack(); }
    else if (m.confirm) { this.nameKey(NAME_KEYS[this.cursor]); }
    return true;
  }
  if (st === "shop") {
    var list = this.shopList();
    if (m.left) { this.shopTab = ((this.shopTab || 0) + 4) % 5; this.cursor = 0; this.shopScroll = 0; }
    if (m.right) { this.shopTab = ((this.shopTab || 0) + 1) % 5; this.cursor = 0; this.shopScroll = 0; }
    if (list.length) {
      if (m.up) { this.cursor = (this.cursor + list.length - 1) % list.length; }
      if (m.down) { this.cursor = (this.cursor + 1) % list.length; }
    }
    if (m.back) { this.garageBack(); }
    else if (m.confirm && list.length) { this.shopDo(); }
    return true;
  }
  if (st === "ach") {
    if (m.up) { this.achScroll = Math.max(0, (this.achScroll || 0) - 1); }
    if (m.down) { this.achScroll = (this.achScroll || 0) + 1; }
    if (m.back || m.confirm) { this.garageBack(); }
    return true;
  }
  if (st === "items") {
    var ni = ITEMS.length;
    if (m.left) { this.cursor = (this.cursor + ni - 1) % ni; }
    if (m.right) { this.cursor = (this.cursor + 1) % ni; }
    if (m.up) { this.cursor = (this.cursor + ni - 9) % ni; }
    if (m.down) { this.cursor = (this.cursor + 9) % ni; }
    if (m.back) { this.garageBack(); }
    return true;
  }
  if (st === "themes") {
    var nt = GARAGE_THEMES.length;
    if (m.up) { this.cursor = (this.cursor + nt - 1) % nt; }
    if (m.down) { this.cursor = (this.cursor + 1) % nt; }
    if (m.back) { this.garageBack(); } else if (m.confirm) { this.themeDo(); }
    return true;
  }
  if (st === "friends") {
    var nf = friendList().length;
    if (nf && m.up) { this.cursor = (this.cursor + nf - 1) % nf; }
    if (nf && m.down) { this.cursor = (this.cursor + 1) % nf; }
    if (m.back) { this.garageBack(); } else if (m.confirm && nf) { this.openFriend(this.cursor); }
    return true;
  }
  if (st === "friend") {
    if (m.left || m.right) { this.cursor = 1 - this.cursor; }
    if (m.back) { this.garageBack(); } else if (m.confirm) { this.friendDo(this.cursor); }
    return true;
  }
  if (st === "kartstats") {
    if (m.back || m.confirm) { this.garageBack(); }
    return true;
  }
  if (st === "trackrec") {
    var npg = Math.ceil(CUPS.length / REC_CUPS);
    if (m.left) { this.recPage = (this.recPage + npg - 1) % npg; } if (m.right) { this.recPage = (this.recPage + 1) % npg; }
    if (m.back || m.confirm) { this.garageBack(); }
    return true;
  }
  if (st === "podium") {
    if (this.raceStep && this.race) { this.raceStep(dt, [new Controls(), new Controls()]); }
    if (m.confirm) { this.podNext(); }
    return true;
  }
  if (st === "rewards") {
    if (this.race && !this.race.replay) { this.raceStep(dt, [new Controls(), new Controls()]); }   // the race carries on behind, like the other screens
    if (this.rw) { this.rw.t += dt; if (this.rw.barT >= 0) { this.rw.barT += dt; } }
    if (m.confirm) { this.rwNext(); }
    return true;
  }
  return false;
};
// ---- emotes in a race: keys 1-4, a controller's stick click, the CHAT button
Game.prototype.emoteIn = function (inp) {
  var rc = this.race;
  if (!rc || this.state !== "race" || rc.paused || !inp.emote) { return; }
  var me = rc.humans[0];
  if (!me || (me.emoteT || 0) > 1.6) { return; }
  var S = profLoad(), slots = S.emotes, i;
  if (!slots.length) { return; }
  if (inp.emote === "next") { i = this.emoteNext = ((this.emoteNext === undefined ? -1 : this.emoteNext) + 1) % slots.length; }
  else { i = Math.min(slots.length - 1, inp.emote - 1); }
  var e = itemById(EMOTES, slots[i]);
  if (!e) { return; }
  showEmote(me, e.text, e.tier);
  S.emotesUsed = (S.emotesUsed || 0) + 1; statsSave(S);
  if (Net.role && Net.sendEmote) { Net.sendEmote(this, e.text, e.tier); }
};
function showEmote(k, text, tier) { k.emote = text; k.emoteTier = tier; k.emoteT = 2.4; }

// =============================================================== garage looks
// The garage screens get their own backdrop (no track behind them). Pick one
// on THEME; more unlock as you play.
var GARAGE_THEMES = [
  { id: "garage", name: "WORKSHOP", how: "" },
  { id: "checker", name: "CHECKERED", how: "EARN 5 ACHIEVEMENTS", test: function (S) { return achCount(S) >= 5; } },
  { id: "sunset", name: "SUNSET", how: "WIN A GRAND PRIX CUP", test: function (S) { return (S.cupWins || 0) >= 1; } },
  { id: "neon", name: "NEON GRID", how: "EARN 10 ACHIEVEMENTS", test: function (S) { return achCount(S) >= 10; } },
  { id: "candy", name: "CANDY STRIPES", how: "BUY FOR 400 COINS", coins: 400 },
  { id: "space", name: "DEEP SPACE", how: "BUY FOR 30 GEMS", gems: 30 },
  { id: "gold", name: "SOLID GOLD", how: "WIN EVERY CUP", test: function (S) { return cupsWonAll(S); } }
];
function achCount(S) { var n = 0; for (var k in (S.ach || {})) { n++; } return n; }
function themeOpen(th, S) { return TEST_UNLOCKS || !th.test && !th.coins && !th.gems || (S.own && S.own["t_" + th.id]) || (th.test && th.test(S)); }
function garagePaint(id, t) {             // the backdrop, over the whole screen
  if (garagePaintNew(id, t)) { return; }
  var x, y, i = 0, c, w = FBW, h = H, T = Math.floor(t * 20);
  for (y = 0; y < h; y++) {
    for (x = 0; x < w; x++, i++) {
      if (id === "checker") {
        var u = ((x + T) >> 4) + ((y + (T >> 1)) >> 4);
        c = u & 1 ? 0xFF2A2A30 : 0xFF14141A;
      } else if (id === "neon") {
        var hz = 70;
        if (y < hz) { c = 0xFF000000 | ((20 + (y >> 2)) << 16) | (8 << 8) | (24 + (y >> 3)); }
        else {
          var dz = (y - hz + 1), zz = 600 / dz, gx = (x - w / 2) * zz / 60;
          var ln = Math.abs(((zz + t * 8) % 8)) < 0.5 || Math.abs(gx % 6) < 0.18 * zz / 6;
          c = ln ? 0xFFFF40E0 : 0xFF300818;
        }
      } else if (id === "sunset") {
        var g = y / h;
        var r0 = Math.round(250 - g * 150), g0 = Math.round(140 - g * 110), b0 = Math.round(90 + g * 60);
        var dx = x - w / 2, dy = y - 78, sun = dx * dx + dy * dy < 34 * 34 && !(y > 60 && ((y >> 2) & 1));
        c = sun ? 0xFF50D2FF : (0xFF000000 | (b0 << 16) | (g0 << 8) | r0);
        if (y > 112) { c = 0xFF301830; if (((x + y * 3 + T) & 31) === 0) { c = 0xFF6040A0; } }
      } else if (id === "candy") {
        c = (((x + y + T) >> 3) & 1) ? 0xFFC8A0FF : 0xFFF4EAFF;
      } else if (id === "space") {
        var hs = ghash(x, y);
        c = hs > 0.996 ? 0xFFFFFFFF : hs > 0.99 ? 0xFFA0A0C0 : 0xFF180A0A;
        var px = x - w * 0.78, py = y - 40;
        if (px * px + py * py < 22 * 22) { c = (px + py < 0) ? 0xFF3C8CE0 : 0xFF285AA0; }
      } else if (id === "gold") {
        var dd = (Math.abs(((x + T) % 16) - 8) + Math.abs((y % 16) - 8));
        c = dd < 6 ? 0xFF30C8FF : dd < 7 ? 0xFF60E8FF : 0xFF1870B0;
      } else {                              // workshop: brick wall, pegboard, hazard floor
        if (y > h - 6) { c = ((x + y) >> 2) & 1 ? 0xFF20D2FF : 0xFF202020; }
        else if (y > h - 7) { c = 0xFF404040; }
        else {
          var row = (y / 9) | 0, bx = (x + (row & 1) * 9) % 18;
          c = (y % 9 === 0 || bx === 0) ? 0xFF2A2A36 : 0xFF4A4A5C;
          if (y > 36 && y < 120 && (x % 8 === 4) && (y % 8 === 4)) { c = 0xFF22222C; }   // pegboard holes
        }
      }
      fb[i] = c;
    }
  }
}
Game.prototype.garageBg = function (title, col) {
  var S = profLoad(), id = (this.state === "themes" || this.state === "friend") && this.themePreview || S.theme || "garage";
  var ox = OX, oy = OY; OX = 0; OY = 0;
  garagePaint(id, this.t);
  OX = ox; OY = oy;
  OX = this.hotOX; OY = this.hotOY;
  darkenRect(0, 0, W, 20, 0.45);
  drawText(title, W / 2, 4, col || [255, 230, 90], 2, "c");
  var self = this;
  this.backButton(function () { self.garageBack(); });
};
Game.prototype.garageBack = function () {         // back one step in the garage
  var st = this.state, at = { name: "NAME", themes: "THEME", shop: "SHOP", friends: "FRIENDS", ach: "ACHIEVEMENTS",
    items: "ITEM COLLECTION", kartstats: "KART RECORDS", trackrec: "TRACK RECORDS", stats: "STATS" }[st];
  this.themePreview = null;
  if (st === "friend") {
    if (this.friendBack === "pm") { this.friendBack = null; this.go("pm"); return; }   // came from their chat
    this.go("friends"); this.cursor = this.friendSel || 0; return;
  }
  if (st === "profile") { this.go("title"); this.cursor = 2; return; }
  this.go("profile"); this.cursor = Math.max(0, PROF_ITEMS.indexOf(at));
};
// ---- THEME picker
Game.prototype.drawThemes = function () {
  var self = this, S = profLoad(), th = GARAGE_THEMES[this.cursor] || GARAGE_THEMES[0];
  this.themePreview = th.id;
  this.garageBg("THEME");
  this.walletBar(24);
  var rh = GARAGE_THEMES.length > 8 ? 9 : 13;
  darkenRect(10, 34, 120, GARAGE_THEMES.length * rh + 4, 0.6);
  GARAGE_THEMES.forEach(function (t, n) {
    var y = 36 + n * rh, on = n === self.cursor, open = themeOpen(t, S), cur = (S.theme || "garage") === t.id;
    if (on) { fillRect(11, y - 1, 118, rh - 1, pk([60, 54, 120])); }
    drawText(t.name, 16, y + 1, open ? [255, 255, 255] : [140, 140, 160], 1);
    if (cur) { drawText("ON", 126, y + 1, [120, 240, 130], 1, "r"); } else if (!open) { blit(LOCK_ICON, 122, y + 7, 1, false, 0); }
    self.addHot(10, y - 1, 120, rh, function () { if (self.cursor === n) { self.themeDo(); } else { self.cursor = n; } }, function () { self.cursor = n; });
  });
  darkenRect(136, 34, 96, 64, 0.6);
  var open2 = themeOpen(th, S);
  drawText(th.name, 184, 40, [255, 230, 90], 1, "c");
  drawText(open2 ? ((S.theme || "garage") === th.id ? "IN USE" : "UNLOCKED") : "LOCKED", 184, 52, open2 ? [120, 240, 130] : [255, 140, 140], 1, "c");
  if (!open2) { drawText(th.how, 184, 64, [220, 220, 240], 1, "c"); }
  var can = open2 || (th.coins ? (S.bank || 0) >= th.coins : th.gems ? (S.gems || 0) >= th.gems : false);
  var label = open2 ? "USE IT" : th.coins ? "BUY " + th.coins : th.gems ? "BUY " + th.gems + " GEMS" : "LOCKED";
  this.button(144, 80, 80, label, can ? [90, 240, 110] : [140, 140, 150], function () { self.themeDo(); });
  if (this.buyMsgT > 0) { drawText(this.shopMsg || "", 184, 104, [255, 140, 140], 1, "c"); }
};
Game.prototype.themeDo = function () {
  var S = profLoad(), th = GARAGE_THEMES[this.cursor];
  if (!th) { return; }
  if (!themeOpen(th, S)) {
    if (th.coins && (S.bank || 0) >= th.coins) { S.bank -= th.coins; S.own["t_" + th.id] = 1; Sfx.play("achieve"); }
    else if (th.gems && (S.gems || 0) >= th.gems) { S.gems -= th.gems; S.own["t_" + th.id] = 1; Sfx.play("achieve"); }
    else { this.shopMsg = th.coins ? "NOT ENOUGH COINS" : th.gems ? "NOT ENOUGH GEMS" : th.how; this.buyMsgT = 1.5; Sfx.play("hover", { rate: 0.6 }); statsSave(S); return; }
  }
  S.theme = th.id; statsSave(S);
};

// =============================================================== friends
// Everyone has an ID on this device. In an online room you swap profile
// cards; add someone and they're kept here (their card is refreshed every
// time you're in a room together), with your wins and losses against them.
function myPid() {
  var S = profLoad();
  if (!S.pid) {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", p = "";
    for (var i = 0; i < 8; i++) { p += a.charAt(Math.floor(Math.random() * a.length)); }
    S.pid = p; statsSave(S);
  }
  return S.pid;
}
function myCard() {
  var S = profLoad(), fav = topKey(S.karts || {}), favK = fav ? (KARTS.filter(function (k) { return k.id === fav; })[0] || {}).name : "-";
  var nk = 0; KARTS.forEach(function (k) { if (kartOwned(k.id)) { nk++; } });
  return { pid: myPid(), name: profName(), theme: S.theme || "garage", races: S.races || 0, wins: S.wins || 0,
           podiums: S.podiums || 0, cups: S.cupWins || 0, battles: S.battleWins || 0, hits: S.hits || 0,
           ach: achCount(S), fav: favK || "-", karts: nk, gfx: S.gfx || "",
           banner: S.banner || "plain", avatar: S.avatar || "helmet", lv: levelOf(S.xp || 0).lv };
}
function friendList() {
  var S = profLoad(), out = [];
  for (var id in (S.friends || {})) { out.push(S.friends[id]); }
  out.sort(function (a, b) { return (b.seen || 0) - (a.seen || 0); });
  return out;
}
function isFriend(pid) { var S = profLoad(); return !!(pid && S.friends && S.friends[pid]); }
function addFriend(card) {
  if (!card || !card.pid || card.pid === myPid()) { return false; }
  var S = profLoad(); S.friends = S.friends || {};
  var f = S.friends[card.pid] || { w: 0, l: 0 };
  f.pid = card.pid; f.name = card.name; f.card = card; f.seen = Date.now();
  S.friends[card.pid] = f; statsSave(S);
  return true;
}
function refreshFriend(card) {                     // seen again: newest card, same record
  if (isFriend(card.pid)) { addFriend(card); }
}
Game.prototype.drawFriends = function () {
  var self = this, L = friendList();
  this.garageBg("FRIENDS", [140, 220, 255]);
  drawText("ADD FRIENDS IN AN ONLINE ROOM", W / 2, 24, [200, 200, 235], 1, "c");
  if (!L.length) {
    darkenRect(20, 44, 200, 60, 0.55);
    drawText("NO FRIENDS YET", W / 2, 54, [255, 255, 255], 2, "c");
    drawText("HOST OR JOIN A ROOM, THEN PICK", W / 2, 76, [200, 200, 235], 1, "c");
    drawText("ADD FRIENDS IN THE ROOM MENU", W / 2, 86, [200, 200, 235], 1, "c");
    return;
  }
  if (this.cursor >= L.length) { this.cursor = L.length - 1; }
  var rows = 8, sc = Math.max(0, Math.min(this.cursor - rows + 1, L.length - rows));
  sc = Math.max(0, Math.min(sc, this.cursor));
  drawText("W-L VS YOU", 222, 34, [150, 150, 190], 1, "r");
  for (var r = 0; r < rows && sc + r < L.length; r++) {
    (function (n) {
      var f = L[n], y = 44 + r * 13, on = n === self.cursor;
      darkenRect(14, y - 2, 212, 12, on ? 0.7 : 0.5);
      if (on) { fillRect(14, y - 2, 2, 12, pk([255, 230, 90])); }
      drawText((f.name || "?") + (f.card && f.card.lv ? " LV" + f.card.lv : ""), 20, y + 1, on ? [255, 230, 90] : [255, 255, 255], 1);
      drawText((f.w || 0) + "-" + (f.l || 0), 222, y + 1, [120, 240, 130], 1, "r");
      drawText(f.seen ? new Date(f.seen).toLocaleDateString().toUpperCase() : "", 150, y + 1, [150, 150, 190], 1, "r");
      self.addHot(14, y - 2, 212, 13, function () { self.openFriend(n); }, function () { self.cursor = n; });
    })(sc + r);
  }
  drawText(IS_TOUCH ? "TAP TWICE TO SEE THEIR GARAGE" : K_OK + " - SEE THEIR GARAGE", W / 2, 151, [200, 200, 235], 1, "c");
};
Game.prototype.openFriend = function (n) {
  var L = friendList();
  if (!L[n]) { return; }
  this.friendSel = n; this.friendPid = L[n].pid; this.go("friend"); this.cursor = 0;
};
Game.prototype.drawFriend = function () {
  var self = this, S = profLoad(), f = S.friends && S.friends[this.friendPid];
  if (!f) { this.garageBack(); return; }
  var c = f.card || {};
  this.themePreview = c.theme || "garage";
  this.garageBg((f.name || "FRIEND") + "'S GARAGE", [140, 220, 255]);
  this.themePreview = null;
  darkenRect(16, 24, 208, 104, 0.6);
  drawBanner(c.banner || "plain", 118, 27, 104, 22, this.t);        // their name banner, big, with their emblem
  drawAvatar(c.avatar || "helmet", 122, 29, 2);
  drawText(f.name, 146, 30, [255, 255, 255], 2);
  drawText("LV " + (c.lv || 1), 146, 42, [255, 240, 160], 1);
  var thm = itemById(GARAGE_THEMES, c.theme || "garage");
  drawText("THEME: " + (thm ? thm.name : "GARAGE"), 170, 54, [200, 200, 235], 1, "c");
  var rows = [["RACES", c.races], ["WINS", c.wins], ["PODIUMS", c.podiums], ["CUPS WON", c.cups], ["BATTLES WON", c.battles],
              ["ITEM HITS", c.hits], ["ACHIEVEMENTS", (c.ach || 0) + " / " + ACHS.length], ["KARTS OWNED", (c.karts || 0) + " / " + KARTS.length],
              ["FAVOURITE KART", c.fav || "-"]];
  rows.forEach(function (r, n) {
    drawText(r[0], 24, 28 + n * 9, [200, 200, 235], 1);
    drawText(String(r[1] === undefined ? 0 : r[1]), 112, 28 + n * 9, [255, 240, 160], 1, "r");
  });
  if (this.buyMsgT > 0) { drawText(this.shopMsg || "", W / 2, 124, [255, 140, 140], 1, "c"); }
  drawText("YOU VS " + f.name + ": " + (f.w || 0) + " WINS - " + (f.l || 0) + " LOSSES", W / 2, 114, [120, 240, 130], 1, "c");
  var items = ["BACK", "REMOVE FRIEND"];
  items.forEach(function (it, n) {
    var x = 40 + n * 90, on = n === self.cursor;
    self.button(x, 134, 74, it, on ? (n ? [255, 120, 120] : [90, 240, 110]) : [120, 120, 150], function () { self.cursor = n; self.friendDo(n); });
  });
};
Game.prototype.friendDo = function (n) {
  if (n === 1) {
    if (this.removeAsk !== this.friendPid) { this.removeAsk = this.friendPid; this.shopMsg = "PRESS AGAIN TO REMOVE"; this.buyMsgT = 2; return; }
    var S = profLoad(); delete S.friends[this.friendPid]; statsSave(S); this.removeAsk = null;
  }
  this.garageBack();
};

// =============================================================== levels
// XP from every race (more for a better place), Grand Prix cups and
// achievements. Every 10 levels: 5 gems + 500 coins. Level 100: 100 gems.
var LEVEL_MAX = 100;
function xpNeed(L) { return 80 + 10 * (L - 1); }          // XP from level L to L+1
function levelOf(xp) {
  var L = 1;
  while (L < LEVEL_MAX && xp >= xpNeed(L)) { xp -= xpNeed(L); L++; }
  return { lv: L, into: xp, need: L < LEVEL_MAX ? xpNeed(L) : 0 };
}
function myLevel() { return levelOf(profLoad().xp || 0).lv; }
function addXP(S, n) { S.xp = (S.xp || 0) + Math.max(0, Math.round(n)); }
function levelPrize(L) {                                     // what reaching level L gives
  if (L === LEVEL_MAX) { return { coins: 1000, gems: 100 }; }
  if (L % 10 === 0) { return { coins: 500, gems: 5 }; }
  return null;
}
function levelGrant() {                                      // pay out new levels; [[level, prize]]
  var S = profLoad(), L = levelOf(S.xp || 0).lv, from = S.lvPaid || 1, out = [];
  for (var l = from + 1; l <= L; l++) {
    var p = levelPrize(l);
    if (p) { S.bank = (S.bank || 0) + p.coins; S.gems = (S.gems || 0) + p.gems; }
    out.push([l, p]);
  }
  if (L !== from) { S.lvPaid = L; statsSave(S); }
  return out;
}
function drawLevelBar(x, y, w, S) {
  var lv = levelOf(S.xp || 0);
  drawText("LV " + lv.lv, x, y, [255, 230, 90], 1);
  var bx = x + 26, bw = w - 26;
  fillRect(bx, y + 1, bw, 4, pk([40, 40, 70]));
  fillRect(bx, y + 1, lv.need ? Math.round(bw * lv.into / lv.need) : bw, 4, pk([120, 220, 255]));
}

// =============================================================== banners + avatars
// Banner = the plate behind your name (garage, rooms, over your kart online).
// Avatar = your little picture. Unlock by level, or buy with coins / gems.
var AV_SPR = {};
function avatarSprite(id) {
  var a = itemById(AVATARS, id) || AVATARS[0];
  return AV_SPR[a.id] || (AV_SPR[a.id] = sprite(a.art, AV_PAL));
}
function drawAvatar(id, x, y, s, racerCol) {     // x,y = top-left; framed
  var sz = 10 * s;
  fillRect(x - 1, y - 1, sz + 2, sz + 2, pk([250, 250, 250]));
  fillRect(x, y, sz, sz, pk([34, 34, 54]));
  blit(avatarSprite(id), x + sz / 2, y + sz, s, false, 0);
}
// what does it take to get one?
function cosOpen(it, S, key) {
  if (TEST_UNLOCKS || (S.own && S.own[key])) { return true; }
  if (it.lv) { return levelOf(S.xp || 0).lv >= it.lv; }
  return !it.coins && !it.gems;
}
function cosHow(it) { return it.lv ? "REACH LEVEL " + it.lv : it.gems ? it.gems + " GEMS" : it.coins ? it.coins + " COINS" : "FREE"; }
