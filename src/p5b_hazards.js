// ---------------------------------------------------------------- hazards
// Things on some tracks to steer round: taxis driving the lap, penguins
// waddling across the road, and spiked balls that slam down and rise again.
// Where each one is depends only on the race clock, so every phone works it
// out the same without sending anything (and replays get them for free).
var HAZ_VOX = {
  // a yellow taxi: chequered stripe, roof sign, chrome bumpers
  cab: vxModel(function (T) {
    var s, x;
    for (s = -1; s <= 1; s += 2) { T.wheel(9.5, s * 6.5, 2.8, 2, "G", true); T.wheel(-9.5, s * 6.5, 2.8, 2, "G", true); }
    T.box(-15, 15, -7, 7, 2.5, 7, "B");                    // body
    T.box(-15, 15, -7, 7, 2.5, 3, "D");                    // sill
    for (x = -14.5; x <= 14; x += 2) {                     // chequered stripe down each side
      var c1 = (Math.round(x / 2) & 1) ? "K" : "X";
      T.box(x, x + 1.5, -7, -7, 5.5, 6.5, c1); T.box(x, x + 1.5, 7, 7, 5.5, 6.5, c1);
    }
    T.box(-8, 6, -6, 6, 7, 12, "C");                       // windows
    T.box(-7.5, -6.5, -6, 6, 7, 12, "B"); T.box(-1.5, -0.5, -6, 6, 7, 12, "B"); T.box(5, 6, -6, 6, 7, 12, "B");   // pillars
    T.box(-7.5, 5.5, -6, 6, 12, 12.5, "B");                // roof
    T.box(-3, 1, -2.5, 2.5, 12.5, 14.5, "X");              // TAXI sign
    T.box(1, 1, -2, 2, 13, 14, "K");
    T.box(15, 15.5, -6.5, 6.5, 2.5, 4, "T"); T.box(-15.5, -15, -6.5, 6.5, 2.5, 4, "T");   // bumpers
    T.box(15, 15.5, -6, -4, 5, 6.5, "Y"); T.box(15, 15.5, 4, 6, 5, 6.5, "Y");               // headlights
    T.box(15, 15.5, -2.5, 2.5, 4.5, 5.5, "K");                                               // grille
    T.box(-15.5, -15, -6, -4, 5, 6.5, "R"); T.box(-15.5, -15, 4, 6, 5, 6.5, "R");           // tail lights
  }),
  // a penguin: black back, white front, orange beak and feet
  penguin: vxModel(function (T) {
    T.ball(0, 0, 3.2, 2.2, 2.2, 3.2, function (x) { return x > 0.9 ? "X" : "K"; });
    T.ball(0.3, 0, 6.8, 1.7, 1.7, 1.6, "K");
    T.box(1.5, 1.5, -1, -0.5, 7, 7.5, "X"); T.box(1.5, 1.5, 0.5, 1, 7, 7.5, "X");          // eyes
    T.box(2, 3, -0.5, 0.5, 6, 6.5, "A");                                                    // beak
    T.box(0, 1.5, -1.5, -0.5, 0, 0.5, "A"); T.box(0, 1.5, 0.5, 1.5, 0, 0.5, "A");           // feet
    T.box(-0.5, 0.5, -2.5, -2.5, 2, 5, "K"); T.box(-0.5, 0.5, 2.5, 2.5, 2, 5, "K");         // flippers
  }),
  // a heavy spiked ball with angry eyes
  spike: vxModel(function (T) {
    var C = 13, S = 1.45, q = function (v) { return Math.round(v * S * 2) / 2; };
    T.ball(0, 0, C, 10, 10, 10, function (x, y, z) { var l = x * 0.5 + (z - C) * 0.8 - y * 0.3; return l > 4.6 ? "G" : l < -4.4 ? "K" : "B"; });
    var dirs = [[-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
                [0.7, 0.7, 0], [0.7, -0.7, 0], [-0.7, 0.7, 0], [-0.7, -0.7, 0],
                [0.55, 0.55, 0.62], [0.55, -0.55, 0.62], [-0.55, 0.55, 0.62], [-0.55, -0.55, 0.62],
                [0.55, 0.55, -0.62], [0.55, -0.55, -0.62], [-0.55, 0.55, -0.62], [-0.55, -0.55, -0.62],
                [0.6, 0, 0.8], [-0.8, 0, 0.6], [0, 0.8, 0.6], [0, -0.8, 0.6], [-0.6, 0, -0.8], [0, 0.8, -0.6], [0, -0.8, -0.6]];
    dirs.forEach(function (d) {
      for (var r = 9.5; r <= 14; r += 0.5) {
        var w = r < 11 ? 1 : r < 12.5 ? 0.5 : 0;          // a fat base, a sharp point
        T.box(d[0] * r - w, d[0] * r + w, d[1] * r - w, d[1] * r + w, C + d[2] * r - w, C + d[2] * r + w, r > 13 ? "X" : "T");
      }
    });
    var fx = 9.5;                                         // the face, on the front
    T.box(fx - 0.5, fx, -q(4), -q(1.5), C + q(0.5), C + q(3), "X"); T.box(fx - 0.5, fx, q(1.5), q(4), C + q(0.5), C + q(3), "X");   // eyes
    T.box(fx, fx, -q(3), -q(2), C + q(1), C + q(2), "K"); T.box(fx, fx, q(2), q(3), C + q(1), C + q(2), "K");                   // pupils
    T.box(fx - 0.5, fx, -q(4.5), -q(1.5), C + q(3.5), C + q(4), "K"); T.box(fx - 0.5, fx, q(1.5), q(4.5), C + q(3.5), C + q(4), "K");   // brows
    T.box(fx - 0.5, fx, -q(3), q(3), C - q(3.5), C - q(2), "X");                                                               // teeth
    for (var tx = -3; tx <= 3; tx += 2) { T.box(fx, fx, q(tx), q(tx), C - q(3.5), C - q(2), "K"); }
  })
};
// more beach / snow / ice critters (added on to the list above)
HAZ_VOX.crab = vxModel(function (T) {                  // a red crab, eyes on stalks, big claws
  T.ball(0, 0, 2.5, 2.5, 4, 2, function (x, y, z) { return z > 3.2 ? "H" : "B"; });
  for (var s = -1; s <= 1; s += 2) {
    for (var l = -1; l <= 1; l++) { T.box(l * 1.5, l * 1.5 + 0.5, s * 3.5, s * 5.5, 0.5, 1.5, "D"); T.box(l * 1.5, l * 1.5 + 0.5, s * 5.5, s * 6, 0, 1, "D"); }
    T.ball(3, s * 5, 3.5, 1.8, 1.4, 1.4, "B");                                   // claws
    T.box(4.5, 5.5, s * 4.5, s * 5.5, 4, 4.5, "D"); T.box(4.5, 5.5, s * 4.5, s * 5.5, 2.5, 3, "D");
    T.box(1.5, 1.5, s * 1, s * 1, 4.5, 6, "D"); T.box(1.5, 2, s * 0.5, s * 1.5, 6, 7, "X"); T.box(2, 2, s * 1, s * 1, 6.5, 6.5, "K");
  }
});
HAZ_VOX.grumbug = vxModel(function (T) {               // a GRUMBUG: a grumpy round beetle - brown shell, tan face, big scowl, stubby legs
  T.ball(-0.5, 0, 3.6, 3.6, 3.4, 2.8, function (x, y, z) { return z > 5 ? "H" : (Math.abs(y) < 0.4 && x < 1 ? "D" : "B"); });   // shell (a line down the middle)
  T.ball(2.4, 0, 2.6, 1.6, 2.6, 2.2, "I");                                                     // face
  for (var s = -1; s <= 1; s += 2) {
    T.box(3.6, 3.9, s * 0.6, s * 1.6, 3, 4.2, "X"); T.box(3.9, 4, s * 0.8, s * 1.2, 3.2, 3.8, "K");   // eyes
    T.box(3.6, 4, s * 0.4, s * 1.9, 4.3, 4.6, "K");                                              // a scowling brow
    T.box(0.5, 1.5, s * 2.6, s * 3.4, 0, 1, "K"); T.box(-2, -1, s * 2.6, s * 3.4, 0, 1, "K");   // legs
    T.box(3, 3.3, s * 0.8, s * 1, 5, 6.5, "K"); T.box(3, 3.5, s * 0.8, s * 1.3, 6.5, 7, "K");  // antennae
  }
  T.box(4, 4.2, -0.8, 0.8, 1.8, 2.1, "K");                                                     // frown
});
HAZ_VOX.cow = vxModel(function (T) {                   // a dairy cow: white with black patches, pink nose, little horns
  T.ball(0, 0, 6.5, 7, 3.6, 3.4, function (x, y, z) {
    var hsh = Math.sin(x * 0.9 + 1) * Math.cos(y * 1.3) + Math.sin(z * 1.1 + x * 0.4);
    return hsh > 0.7 ? "K" : "X";
  });
  for (var s = -1; s <= 1; s += 2) { for (var l = -1; l <= 1; l += 2) { T.box(l * 4.5 - 0.8, l * 4.5 + 0.8, s * 2 - 0.8, s * 2 + 0.8, 0, 4, l > 0 ? "X" : "K"); T.box(l * 4.5 - 0.8, l * 4.5 + 0.8, s * 2 - 0.8, s * 2 + 0.8, 0, 0.6, "K"); } }
  T.ball(8, 0, 8.4, 2.4, 2, 2.2, "X");                                                       // head
  T.box(9.8, 10.8, -1.4, 1.4, 6.8, 8.2, "B");                                                 // pink nose
  T.box(9.2, 9.6, -1.2, -0.6, 9.2, 9.8, "K"); T.box(9.2, 9.6, 0.6, 1.2, 9.2, 9.8, "K");       // eyes
  T.box(7.4, 8, -2.6, -1.8, 10, 11.2, "E"); T.box(7.4, 8, 1.8, 2.6, 10, 11.2, "E");          // horns
  T.box(7, 7.6, -3.2, -2.2, 8.6, 9.4, "K"); T.box(7, 7.6, 2.2, 3.2, 8.6, 9.4, "K");           // ears
  T.box(-7.6, -7, -0.3, 0.3, 4, 7, "K");                                                      // tail
  T.box(-1, 1, -1.4, 1.4, 2.6, 3.2, "B");                                                     // udder
});
HAZ_VOX.snowman = vxModel(function (T) {               // three snowballs, coal eyes and buttons, a carrot nose, stick arms, a scarf and a little top hat
  T.ball(0, 0, 3.6, 4.2, 4.2, 3.6, "X");
  T.ball(0, 0, 8.6, 3.2, 3.2, 2.8, "X");
  T.ball(0, 0, 12.6, 2.4, 2.4, 2.3, "X");
  T.box(2.4, 2.9, -0.9, -0.4, 13.2, 13.8, "K"); T.box(2.4, 2.9, 0.4, 0.9, 13.2, 13.8, "K");                 // eyes
  T.box(2.3, 4.6, -0.3, 0.3, 12.3, 12.9, "B");                                                         // carrot
  T.box(3.1, 3.6, -0.3, 0.3, 9.4, 10, "K"); T.box(3.4, 3.9, -0.3, 0.3, 7.6, 8.2, "K");                // buttons
  T.box(-2.2, 2.2, -2.2, 2.2, 10.6, 11.4, "R"); T.box(1.6, 2.4, 1, 1.8, 8.2, 11, "R");                 // scarf
  T.box(-1.8, 1.8, -1.8, 1.8, 14.6, 15.2, "K"); T.box(-1.2, 1.2, -1.2, 1.2, 15.2, 17.4, "K");         // hat
  T.box(-0.3, 0.3, -6.6, -2.8, 9.6, 10.1, "N"); T.box(-0.3, 0.3, 2.8, 6.6, 9.6, 10.1, "N");           // arms
  T.box(-0.3, 0.3, -7.4, -6.6, 10.1, 11.2, "N"); T.box(-0.3, 0.3, 6.6, 7.4, 10.1, 11.2, "N");
});
HAZ_VOX.barrel = vxModel(function (T) {                // an old wooden barrel: staves, two iron hoops
  T.ball(0, 0, 4.4, 3.6, 3.6, 4.6, function (x, y, z) {
    if (Math.abs(z - 2.2) < 0.5 || Math.abs(z - 6.6) < 0.5) { return "K"; }
    return (Math.round(Math.atan2(y, x) * 4) & 1) ? "N" : "M";
  });
  T.box(-2.6, 2.6, -2.6, 2.6, 8.6, 9, "M");
});
HAZ_VOX.post = vxModel(function (T) {                  // a mooring post: a thick round timber with rope wound round it
  T.ball(0, 0, 5.5, 2.2, 2.2, 5.6, function (x, y, z) { return Math.abs(z - 7.4) < 0.7 || Math.abs(z - 8.6) < 0.5 ? "E" : z > 10.3 ? "I" : "N"; });
});
HAZ_VOX.mole = vxModel(function (T) {                  // a farm mole poking out of its hole: brown fur, pink nose, big digging claws
  T.ball(0, 0, 2.5, 2.6, 2.6, 3.2, function (x, y, z) { return z > 4.4 ? "D" : "B"; });
  T.box(2.4, 3.6, -0.7, 0.7, 2.8, 3.8, "I");                                                  // nose
  T.box(2, 2.3, -1.3, -0.7, 4, 4.5, "K"); T.box(2, 2.3, 0.7, 1.3, 4, 4.5, "K");               // eyes
  T.box(1.5, 3, -3.2, -2, 1, 2, "E"); T.box(1.5, 3, 2, 3.2, 1, 2, "E");                       // claws
});
HAZ_VOX.snowball = vxModel(function (T) {              // a giant rolling snowball, with bits of rock and twig stuck in it
  var C = 12;
  T.ball(0, 0, C, 11.5, 11.5, 11.5, function (x, y, z) {
    var l = x * 0.35 + (z - C) * 0.75 - y * 0.4, hsh = (Math.round(x * 2) * 7 + Math.round(y * 2) * 13 + Math.round(z * 2) * 5) % 23;
    if (hsh === 0) { return "G"; }
    return l > 4 ? "X" : l > -3 ? "B" : l > -7 ? "C" : "D";
  });
  T.box(3, 6, 10, 10.5, 15, 15.5, "N"); T.box(-8, -7, -9, -8, 6, 9, "N");
});
HAZ_VOX.slider = vxModel(function (T) {                // a penguin sliding along on its tummy
  T.ball(0, 0, 1.8, 4, 2.2, 1.8, function (x, y, z) { return z < 1.4 ? "X" : "K"; });
  T.ball(4.2, 0, 2.2, 1.7, 1.6, 1.5, "K");
  T.box(5.5, 5.5, -1, -0.5, 2.5, 3, "X"); T.box(5.5, 5.5, 0.5, 1, 2.5, 3, "X");
  T.box(5.5, 6.5, -0.5, 0.5, 1.5, 2, "A");
  T.box(-0.5, 1.5, -4, -2.5, 1, 1.5, "K"); T.box(-0.5, 1.5, 2.5, 4, 1, 1.5, "K");          // flippers out
  T.box(-5, -4, -1.5, -0.5, 1, 1.5, "A"); T.box(-5, -4, 0.5, 1.5, 1, 1.5, "A");           // feet
});
HAZ_VOX.cart = vxModel(function (T) {                  // a mine cart heaped with gold ore
  var s, x;
  for (s = -1; s <= 1; s += 2) { T.wheel(5, s * 5, 2, 1, "G"); T.wheel(-5, s * 5, 2, 1, "G"); }
  T.box(-8, 8, -5, 5, 2.5, 3, "M");                       // floor
  for (s = -1; s <= 1; s += 2) {
    T.box(-8, 8, s * 5, s * 5, 2.5, 9, "N"); T.box(s * 8, s * 8, -5, 5, 2.5, 9, "N");   // plank sides
    T.box(-8, 8, s * 5, s * 5, 5.5, 5.5, "M"); T.box(s * 8, s * 8, -5, 5, 5.5, 5.5, "M");
    for (x = -8; x <= 8; x += 16) { T.box(x - 0.5, x + 0.5, s * 4.5, s * 5.5, 2.5, 9.5, "G"); }   // iron corners
    T.box(-8.5, 8.5, s * 5, s * 5.5, 8.5, 9.5, "G"); T.box(s * 8, s * 8.5, -5, 5, 8.5, 9.5, "G");
  }
  T.ball(0, 0, 9, 7, 4.2, 3, function (x, y, z) {          // the ore
    var hsh = (Math.round(x * 2) * 7 + Math.round(y * 2) * 13 + Math.round(z * 2) * 5) % 11;
    return hsh === 0 ? "X" : hsh < 4 ? "F" : hsh < 6 ? "U" : "A";
  });
});
HAZ_VOX.pipe = vxModel(function (T) {                  // a big concrete drain pipe rolling end over end... well, rolling
  for (var x = -7; x <= 7; x += 0.5) {
    for (var z = 0; z <= 14; z += 0.5) {
      var r = Math.hypot(x, z - 7);
      if (r > 7 || r < 4) { continue; }
      for (var y = -8; y <= 8; y += 0.5) {
        var end = Math.abs(y) > 7;
        T.box(x, x, y, y, z, z, r < 4.6 ? "U" : end ? "G" : (Math.round(Math.atan2(z - 7, x) * 4 + 20) % 5 === 0 ? "G" : "W"));
      }
    }
  }
});
HAZ_VOX.plane = vxModel(function (T) {                 // a little twin-engine airliner: white, coloured tail
  T.ball(0, 0, 6, 17, 3.4, 3.4, function (x, y, z) { return z > 6.5 && Math.abs(y) > 2.6 && Math.abs(x) < 13 && (Math.round(x) & 1) ? "C" : z < 4 ? "G" : "X"; });
  T.box(12, 14, -2, 2, 6, 7.5, "C");                                       // cockpit windows
  T.box(-3, 3, -18, 18, 4.5, 5, "X"); T.box(-4, -3, -17, 17, 4.5, 5, "G");   // wings
  T.box(-17, -13, -7, 7, 7.5, 8, "X");                                      // tailplane
  T.box(-18, -12, -0.5, 0.5, 8, 16, "B"); T.box(-18, -16, -0.5, 0.5, 14, 16, "D");   // tail fin
  for (var s = -1; s <= 1; s += 2) { T.ball(1, s * 8, 3, 3.5, 1.6, 1.6, "G"); T.box(-2.5, -2, s * 8 - 1, s * 8 + 1, 2.5, 3.5, "K"); }   // engines
  T.box(9, 10, -0.5, 0.5, 0, 2.5, "K"); T.box(-2, -1, -3, -2, 0, 2.5, "K"); T.box(-2, -1, 2, 3, 0, 2.5, "K");   // wheels
});
var SNOWMAN_BACK = 5;                 // seconds for a knocked-down snowman to stand again
var HAZ_BOX = { barrel: [0, 0, 0], post: [0, 0, 0], snowman: [0, 0, 0], cow: [0, 0, 0], mole: [0, 0, 0], grumbug: [0, 0, 0], cab: [40, 30, 22], spike: [36, 36, 29], snowball: [32, 34, 28], penguin: [0, 0, 0], crab: [0, 0, 0], slider: [0, 0, 0], cart: [0, 0, 0], pipe: [32, 34, 28], plane: [64, 40, 28] };
for (var hzm in HAZ_VOX) {
  var hb = HAZ_BOX[hzm];
  MODELS["haz_" + hzm] = { vox: HAZ_VOX[hzm], top: voxTop(HAZ_VOX[hzm]), frames: 32, bw: hb[0] || 0, bh: hb[1] || 0, gy: hb[2] || 0 };
}
var HAZ_LOOK = {
  cab: { model: "haz_cab", col: [255, 200, 30], size: 1, shadow: 9 },
  penguin: { model: "haz_penguin", col: [40, 40, 50], size: 1, shadow: 2.5 },
  spike: { model: "haz_spike", col: [80, 84, 96], size: 1, shadow: 12 },
  crab: { model: "haz_crab", col: [236, 70, 50], size: 1.4, shadow: 5 },
  barrel: { model: "haz_barrel", col: [150, 100, 60], size: 1.45, shadow: 6 },
  post: { model: "haz_post", col: [120, 86, 54], size: 1.6, shadow: 4 },
  snowman: { model: "haz_snowman", col: [240, 120, 40], size: 1.5, shadow: 6 },
  cow: { model: "haz_cow", col: [240, 160, 170], size: 1.3, shadow: 9 },
  mole: { model: "haz_mole", col: [120, 86, 62], size: 2, shadow: 5 },
  grumbug: { model: "haz_grumbug", col: [130, 74, 40], size: 1.8, shadow: 7 },
  snowball: { model: "haz_snowball", col: [236, 242, 252], size: 1, shadow: 11 },
  slider: { model: "haz_slider", col: [40, 40, 50], size: 1.3, shadow: 5 },
  plane: { model: "haz_plane", col: [40, 110, 220], size: 1.4, shadow: 22 },
  pipe: { model: "haz_pipe", col: [200, 200, 204], size: 1, shadow: 10 },
  cart: { model: "haz_cart", col: [120, 84, 56], size: 1.1, shadow: 9 }
};
var HAZ_OF = { blast: "plane", rail: "cart", pipes: "pipe", carts: "cart", cartrun: "cart", penguins: "penguin", crabs: "crab", bugs: "grumbug", cows: "cow", moles: "mole", molefield: "mole", snowfield: "snowman", barrels: "barrel", sliders: "slider", rollers: "snowball" };
var SPIKE_UP = 32;                                     // how high the spiked balls hang

function hazReady(race) {
  if (race.hazards) { return; }
  var th = race.track.theme;
  race.hazards = (th.hazards || []).concat(th.traps || []).map(function (h) { return { kind: h[0], a: h }; });
  race.hazCache = null; race.hazT = -1;
  if (race.hazards.length) {
    var used = {};
    race.hazards.forEach(function (h) {
      var L = HAZ_LOOK[h.kind === "rail" && h.a[4] === "taxi" ? "plane" : (HAZ_OF[h.kind] || h.kind)];
      if (!L) { return; }                                   // (traps are drawn by hand, no model)
      if (!used[L.model]) { used[L.model] = 1; kartFrames(L.col, L.model); }   // build the pictures now, not mid-race
    });
  }
}
function frac(v) { return v - Math.floor(v); }
// every hazard piece where it is right now: {kind, x, y, z, head, ...}
function hazList(race) {
  hazReady(race);
  var t = race.time || 0;
  if (race.hazT === t && race.hazCache) { return race.hazCache; }
  var tr = race.track, N = tr.N, out = [], i, n;
  var at = function (s, lane) {                         // a point s (in track points) along, lane across
    s = ((s % N) + N) % N;
    var j = Math.floor(s), j2 = (j + 1) % N, u = s - j;
    var x = tr.px[j] + (tr.px[j2] - tr.px[j]) * u, y = tr.py[j] + (tr.py[j2] - tr.py[j]) * u;
    return [x - tr.ty[j] * lane, y + tr.tx[j] * lane, tr.ang[j], j];
  };
  for (i = 0; i < race.hazards.length; i++) {
    var H = race.hazards[i], a = H.a, p;
    if (H.kind === "cab") {                             // drives the lap, drifting between lanes
      var lane = a[2] + Math.sin(t * 0.25 + a[1] * 20) * 5;
      p = at(a[1] * N + t * a[3] / 4, lane);
      out.push({ kind: "cab", x: p[0], y: p[1], z: 0, head: p[2], j: p[3], lane: lane, src: H });
    } else if (H.kind === "penguins") {                 // a little line of them crossing, then back again
      var W = ROAD_R + 12;
      for (n = 0; n < a[3]; n++) {
        var q = frac((t + n * 0.35) / a[2]), pos, dir;
        if (q < 0.4) { pos = q / 0.4; dir = 1; }
        else if (q < 0.5) { pos = 1; dir = 0; }
        else if (q < 0.9) { pos = 1 - (q - 0.5) / 0.4; dir = -1; }
        else { pos = 0; dir = 0; }
        var off = -W + 2 * W * pos, wob = Math.sin(t * 11 + n * 2) * 0.35;
        p = at(a[1] * N + n * 3 - 4, off);
        var face = dir > 0 ? p[2] + Math.PI / 2 : dir < 0 ? p[2] - Math.PI / 2 : p[2] + Math.PI;
        out.push({ kind: "penguin", x: p[0], y: p[1], z: Math.abs(Math.sin(t * 11 + n * 2)) * (dir ? 0.8 : 0.2),
                   head: face + (dir ? wob : 0), j: p[3], lane: off, src: H });
      }
    } else if (H.kind === "crabs") {                    // scuttling sideways across the road and back
      var CW = ROAD_R + 8;
      for (n = 0; n < a[3]; n++) {
        // across (eased), a pause on the far side, back again, a pause - then round again
        var qc = frac((t + n * a[2] * 0.37) / (a[2] * 1.5)), pc;
        if (qc < 0.35) { pc = 0.5 - 0.5 * Math.cos(qc / 0.35 * Math.PI); }
        else if (qc < 0.5) { pc = 1; }
        else if (qc < 0.85) { pc = 0.5 + 0.5 * Math.cos((qc - 0.5) / 0.35 * Math.PI); }
        else { pc = 0; }
        var offc = -CW + 2 * CW * pc;
        p = at(a[1] * N + n * 7 - 7, offc);
        out.push({ kind: "crab", x: p[0], y: p[1], z: Math.abs(Math.sin(t * 22 + n)) * 0.35, head: p[2] + Math.PI + Math.sin(t * 3 + n) * 0.2,
                   j: p[3], lane: offc, src: H });
      }
    } else if (H.kind === "barrels") {                  // BARRELS AND POSTS standing on the boardwalk: [f, across, 0 barrel / 1 post]
      for (n = 0; n < a[1].length; n++) {
        var BR = a[1][n];
        p = at(BR[0] * N, BR[1]);
        out.push({ kind: BR[2] ? "post" : "barrel", x: p[0], y: p[1], z: 0, head: p[2] + n * 1.3, j: p[3], lane: BR[1], src: H });
      }
    } else if (H.kind === "snowfield") {                // SNOWMEN: stood still; knocked flat when hit, then they build back up out of the snow
      var SM = tr.snowmen || [], SB = race.snowBroke || {}, sf0 = Math.floor(a[1] * N), sf1 = Math.floor(a[2] * N);
      for (n = 0; n < SM.length; n++) {
        var sm = SM[n];
        if (sm.j < sf0 - 1 || sm.j > sf1 + 1) { continue; }
        var age = SB[sm.id] !== undefined ? race.time - SB[sm.id] : 99;
        if (age < 0) { age = 99; }
        if (age < SNOWMAN_BACK - 0.8) { continue; }                                    // gone (just the burst of snow)
        var rise = age < SNOWMAN_BACK ? 1 - (SNOWMAN_BACK - age) / 0.8 : 1;            // building back up
        out.push({ kind: "snowman", x: sm.x, y: sm.y, z: -17 * (1 - rise), head: sm.a + Math.sin(t * 0.6 + n) * 0.15, j: sm.j, lane: 999, src: H, sid: sm.id, up: rise > 0.8 ? 1 : 0 });
      }
    } else if (H.kind === "molefield") {                // MOLE FIELDS: each hole, now and then, a mole leaps out and drops back in
      {
        var MH = tr.moleHoles || [];
        for (n = 0; n < MH.length; n++) {
          var hl = MH[n], mjF = Math.floor(a[1] * N), mjT = Math.floor(a[2] * N);
          if (hl.j < mjF - 1 || hl.j > mjT + 1) { continue; }
          var qh = frac(t / hl.per + hl.ph), LEAP = 0.95 / hl.per;
          if (qh > LEAP) { continue; }
          var uh = qh / LEAP, zh = 15 * Math.sin(uh * Math.PI);
          out.push({ kind: "mole", x: hl.x, y: hl.y, z: zh - 3, head: hl.a + Math.PI + uh * 2, j: hl.j, lane: 999, src: H, up: zh < 9 ? 1 : 0, leap: 1 });
        }
      }
    } else if (H.kind === "cows") {                     // COWS: one plods out onto the road, stops to graze a while, plods off the far side
      // [f, seconds round, how many, side it comes from]
      var CWD = ROAD_R + 30, sdc = a[4] || 1;
      for (n = 0; n < a[3]; n++) {
        var qw = frac(t / a[2] + n / a[3]), pw, mv;
        if (qw < 0.25) { pw = qw / 0.25 * 0.5; mv = 1; } else if (qw < 0.55) { pw = 0.5; mv = 0; } else if (qw < 0.8) { pw = 0.5 + (qw - 0.55) / 0.25 * 0.5; mv = 1; } else { pw = 1; mv = 0; }
        var lw = sdc * (-CWD + 2 * CWD * pw) + (n % 2 ? 6 : -6);
        p = at(a[1] * N + n * 10, lw);
        out.push({ kind: "cow", x: p[0], y: p[1], z: 0, head: p[2] + (sdc > 0 ? Math.PI / 2 : -Math.PI / 2) + (mv ? 0 : Math.sin(t * 0.7 + n) * 0.5),
                   j: p[3], lane: Math.abs(lw) < ROAD_R + 10 ? lw : 999, vl: mv ? sdc * 2 * CWD / (0.5 * a[2]) : 0, src: H, graze: !mv });
      }
    } else if (H.kind === "moles") {                    // MOLES: a mound of earth racing across under the road... then one pops up
      // [f, seconds round, phase, side it starts from]
      var qm2 = frac(t / a[2] + (a[3] || 0)), sdm2 = a[4] || 1, pop = qm2 > 0.62 && qm2 < 0.8, lm2;
      var under = qm2 < 0.62, travel = Math.min(1, qm2 / 0.62);
      lm2 = sdm2 * (-(ROAD_R + 10) + (ROAD_R + 10) * 2 * (0.15 + 0.6 * travel));
      p = at(a[1] * N + Math.sin(travel * 3) * 6, lm2);
      if (under) { out.push({ kind: "mound", x: p[0], y: p[1], z: 0, head: p[2], j: p[3], lane: 999, src: H, u: travel }); }
      else if (pop) {
        var up = Math.min(1, (qm2 - 0.62) / 0.05) * Math.min(1, (0.8 - qm2) / 0.05);
        out.push({ kind: "mole", x: p[0], y: p[1], z: -5 * (1 - up), head: p[2] + Math.PI, j: p[3], lane: lm2, src: H, up: up });
      } else { out.push({ kind: "mound", x: p[0], y: p[1], z: 0, head: p[2], j: p[3], lane: 999, src: H, u: 1, hole: 1 }); }
    } else if (H.kind === "bugs") {                     // GRUMBUGS: a little group plodding across the road, a rest, then back
      // [f, seconds to cross, how many]
      var GW = ROAD_R + 14;
      for (n = 0; n < a[3]; n++) {
        var qg = frac((t + n * 1.3) / (a[2] * 2.6)), pg, dg;
        if (qg < 0.4) { pg = qg / 0.4; dg = 1; } else if (qg < 0.5) { pg = 1; dg = 0; }
        else if (qg < 0.9) { pg = 1 - (qg - 0.5) / 0.4; dg = -1; } else { pg = 0; dg = 0; }
        var offg = -GW + 2 * GW * pg;
        p = at(a[1] * N + n * 6 - 6, offg);
        out.push({ kind: "grumbug", x: p[0], y: p[1], z: Math.abs(Math.sin(t * 9 + n * 2)) * (dg ? 0.6 : 0.1),
                   head: p[2] + (dg > 0 ? Math.PI / 2 : dg < 0 ? -Math.PI / 2 : Math.PI) + (dg ? Math.sin(t * 9 + n) * 0.2 : 0),
                   j: p[3], lane: offg, src: H });
      }
    } else if (H.kind === "snowball") {                 // down off the snowy slope, across the road, off the other side
      // [f, seconds to cross, how many, from side (-1 left / 1 right)]
      var SA = 220, SB = 110;                                       // from well up the slope (so you see it coming) to off the far side
      for (n = 0; n < a[3]; n++) {
        var sb = frac(t / a[2] + n / a[3]), sd = a[4] || 1;
        var lane2 = sd * (-SA + (SA + SB) * sb);
        p = at(a[1] * N + sb * 14 + n * 9, lane2);                   // drifts down the road a little as it goes
        var vl = sd * (SA + SB) / a[2];
        out.push({ kind: "snowball", x: p[0], y: p[1], z: Math.abs(Math.sin(sb * 40)) * 0.8,
                   head: p[2] + (sd > 0 ? -Math.PI / 2 : Math.PI / 2) + 0.25 * sd,
                   j: p[3], lane: lane2, vl: vl, src: H, grow: Math.min(1, sb * 6, (1 - sb) * 6) });
      }
    } else if (H.kind === "trackball") {                // a snowball that rolls in over the side, follows the road a while (with you or at you), and rolls off the other side
      // [f start, f end, side it comes in from (-1 / 1), seconds for the run, how many, 1 = with traffic / -1 = against]
      var len2 = ((a[2] - a[1]) % 1 + 1) % 1 * N, dir2 = a[6] || 1, sd2 = a[3] || 1;
      if (H.tIn === undefined) {                       // how far out it starts / ends: just past the fence on that side (so it's never seen appear)
        var outTo = function (f, side) {
          var jj = ((Math.floor(f * N) % N) + N) % N;
          for (var ln = ROAD_R + 6; ln < 320; ln += 4) {
            if (tr.gridWallAt && tr.gridWallAt(tr.px[jj] - tr.ty[jj] * ln * side, tr.py[jj] + tr.tx[jj] * ln * side) === 2) { return ln + 26; }
          }
          return 160;
        };
        H.tIn = outTo(dir2 > 0 ? a[1] : a[2], sd2); H.tOut = outTo(dir2 > 0 ? a[2] : a[1], -sd2);
      }
      var TW = H.tIn, TW2 = H.tOut;
      for (n = 0; n < a[5]; n++) {
        var u2 = frac(t / a[4] + n / a[5]), EIN = 0.16;
        var lane0 = Math.sin(n * 2.3 + a[1] * 30) * 10, ln2;
        if (u2 < EIN) { var e1 = u2 / EIN; ln2 = sd2 * TW + (lane0 - sd2 * TW) * Math.sin(e1 * Math.PI / 2); }          // rolling down off the bank, onto the road
        else if (u2 > 1 - EIN) { var e2 = (u2 - (1 - EIN)) / EIN; ln2 = lane0 + (-sd2 * TW2 - lane0) * (1 - Math.cos(e2 * Math.PI / 2)); }   // off the far side
        else { ln2 = lane0; }
        var sAl = dir2 > 0 ? a[1] * N + u2 * len2 : a[2] * N - u2 * len2;
        p = at(sAl, ln2);
        var dlane = u2 < EIN ? (lane0 - sd2 * TW) / (EIN * a[4]) : u2 > 1 - EIN ? (-sd2 * TW2 - lane0) / (EIN * a[4]) : 0;
        out.push({ kind: "snowball", x: p[0], y: p[1], z: Math.abs(Math.sin(u2 * 60)) * 0.8,
                   head: p[2] + (dir2 > 0 ? 0 : Math.PI) + Math.atan2(dlane, len2 * 3 / a[4]) * (dir2 > 0 ? 1 : -1),
                   j: p[3], lane: ln2, vl: dlane, src: H, grow: 1 });
      }
    } else if (H.kind === "rollers" || H.kind === "pipes") {                  // head-on: rolling straight down the road at you
      var lenR = (a[1] - a[2]) * N;
      for (n = 0; n < a[5]; n++) {
        var sr = frac((t * a[4] / 4 + n * lenR / a[5]) / lenR);
        var laneR = a[3] + Math.sin(t * 0.6 + n * 2) * 4;
        p = at(a[1] * N - sr * lenR, laneR);
        out.push({ kind: H.kind === "pipes" ? "pipe" : "snowball", x: p[0], y: p[1], z: Math.abs(Math.sin(sr * lenR * 0.5)) * 0.8, head: p[2] + Math.PI,
                   j: p[3], lane: laneR, vl: 0, src: H, grow: Math.min(1, sr * 10, (1 - sr) * 10) });
      }
    } else if (H.kind === "sliders") {                  // round and round on their tummies, across the road
      var cj = Math.floor(a[1] * N) % N;
      for (n = 0; n < a[4]; n++) {
        var an = TAU * (t / a[3] + n / a[4]);
        var sx2 = tr.px[cj] + Math.cos(an) * a[2], sy2 = tr.py[cj] + Math.sin(an) * a[2];
        var lane3 = (sx2 - tr.px[cj]) * -tr.ty[cj] + (sy2 - tr.py[cj]) * tr.tx[cj];
        out.push({ kind: "slider", x: sx2, y: sy2, z: 0, head: an + Math.PI / 2, j: cj, lane: lane3, src: H });
      }
    } else if (H.kind === "carts") {                    // mine carts rumbling across the road on their rails
      // [f, seconds per cart, phase, from side (-1 / 1)]
      var MW = ROAD_R + 100, qm = frac(t / a[2] + a[3]), sdm = a[4] || 1, lm = sdm * (-MW + 2 * MW * qm);
      p = at(Math.floor(a[1] * N), lm);
      out.push({ kind: "cart", x: p[0], y: p[1], z: Math.abs(Math.sin(qm * 140)) * 0.4, head: p[2] + sdm * Math.PI / 2,
                 j: p[3], lane: lm, vl: sdm * 2 * MW / a[2], src: H });
    } else if (H.kind === "rail") {                     // round and round a railway / taxiway loop, never vanishing
      // [control points, seconds round, how many, style ("taxi" = planes)]
      var RL = tr.railLoop(a), what = a[4] === "taxi" ? "plane" : "cart", spd = RL.n / a[2];
      for (n = 0; n < a[3]; n++) {
        var sf = frac(t / a[2] + n / a[3]) * RL.n, i0 = Math.floor(sf) % RL.n, i1 = (i0 + 1) % RL.n, uf = sf - Math.floor(sf);
        var lnr = RL.lane[i0], vlr = (RL.lane[(i0 + 3) % RL.n] - lnr) / 3 * spd;
        out.push({ kind: what, x: RL.p[i0][0] + (RL.p[i1][0] - RL.p[i0][0]) * uf, y: RL.p[i0][1] + (RL.p[i1][1] - RL.p[i0][1]) * uf,
                   z: what === "cart" ? Math.abs(Math.sin(sf * 0.9)) * 0.4 : 0, head: RL.h[i0], j: RL.j[i0],
                   lane: Math.abs(lnr) < ROAD_R + 14 ? lnr : 999, vl: Math.abs(vlr) > 15 ? vlr : 0, src: H });
      }
    } else if (H.kind === "cartrun") {                  // a cart that rolls on, runs down the road a way, then off the other side
      // [f from, f to, seconds round, phase, lane, side it comes from (-1 / 1)]
      var RW = ROAD_R + 100, qr = frac(t / a[3] + a[4]), j0 = a[1] * N, j1 = a[2] * N, ln = a[5], es = a[6] || -1, sp2, lr, hr, vr = 0;
      var tIn = 0.18, tOut = 0.82, len = ((j1 - j0) % N + N) % N;
      if (qr < tIn) {
        var ui = qr / tIn; lr = es * RW + (ln - es * RW) * ui; sp2 = j0; vr = (ln - es * RW) / (tIn * a[3]); hr = vr > 0 ? 1 : -1;
      } else if (qr < tOut) {
        sp2 = j0 + len * (qr - tIn) / (tOut - tIn); lr = ln; hr = 0;
      } else {
        var uo = (qr - tOut) / (1 - tOut); lr = ln + (-es * RW - ln) * uo; sp2 = j0 + len; vr = (-es * RW - ln) / ((1 - tOut) * a[3]); hr = vr > 0 ? 1 : -1;
      }
      p = at(Math.floor(sp2), lr);
      out.push({ kind: "cart", x: p[0], y: p[1], z: Math.abs(Math.sin(qr * 300)) * 0.4, head: p[2] + hr * Math.PI / 2,
                 j: p[3], lane: lr, vl: vr, src: H });
    } else if (H.kind === "blast") {                    // a parked jet beside the road, its engines blowing across it
      // [f, side the plane is on (-1 / 1), period, phase]: warns, then a gale that shoves you to the far side
      var qb = frac(t / a[3] + a[4]), sdb = a[2], jb = Math.floor(a[1] * N);
      p = at(jb, sdb * (ROAD_R + 44));
      out.push({ kind: "plane", x: p[0], y: p[1], z: 0, head: p[2] + sdb * Math.PI / 2, j: p[3], lane: 999, src: H, parked: true });
      var onB = qb >= 0.3 && qb < 0.75, warnB = qb >= 0.15 && qb < 0.3;
      p = at(jb, 0);
      out.push({ kind: "blastzone", x: p[0], y: p[1], z: 0, head: p[2], j: p[3], lane: 999, src: H, on: onB, side: sdb });
      if (onB || warnB) {
        for (n = 0; n < (onB ? 14 : 3); n++) {
          var uq = frac(t * 1.6 + n * 0.137), lq = sdb * (ROAD_R + 24) - sdb * uq * (2 * ROAD_R + 60);
          p = at(jb + ((n * 7) % 13) - 6, lq);
          out.push({ kind: "puff", x: p[0], y: p[1], z: 2 + (n % 3) * 2, head: p[2], j: p[3], lane: 999, src: H, u: uq, warn: !onB, side: sdb });
        }
      }
    } else if (H.kind === "jet") {                      // a trap in the road: warns, then blasts up, then stops
      // [f, lane, period, phase, look]
      var qj = frac(t / a[3] + a[4]);
      p = at(a[1] * N, a[2]);
      out.push({ kind: "jet", x: p[0], y: p[1], z: 0, head: p[2], j: p[3], lane: a[2], src: H, look: a[5] || "fire",
                 warn: qj < 0.25, on: qj >= 0.25 && qj < 0.55, q: qj });
    } else if (H.kind === "spike") {                    // hangs, slams down, sits, rises
      var q2 = frac(t / a[3] + a[4]), z;
      if (q2 < 0.45) { z = SPIKE_UP; }
      else if (q2 < 0.52) { var fq = (q2 - 0.45) / 0.07; z = SPIKE_UP * (1 - fq * fq); }
      else if (q2 < 0.74) { z = 0; }
      else { var rq = (q2 - 0.74) / 0.26; z = SPIKE_UP * rq * rq * (3 - 2 * rq); }
      p = at(a[1] * N, a[2]);
      out.push({ kind: "spike", x: p[0], y: p[1], z: z, head: p[2] + Math.PI, j: p[3], lane: a[2], src: H, q: q2 });
    }
  }
  race.hazT = t; race.hazCache = out;
  return out;
}
// one kart against the hazards: bumped, spun, squashed
function hazHit(race, k) {
  if (!race.hazards || !race.hazards.length || k.fall > 0 || k.jet > 0 || k.out) { return; }
  var L = hazList(race), i;
  for (i = 0; i < L.length; i++) {
    var h = L[i], dx = k.x - h.x, dy = k.y - h.y;
    if (h.kind !== "blastzone" && dx * dx + dy * dy > (h.kind === "plane" ? 1000 : 400)) { continue; }
    if (h.kind === "blastzone") {                       // in the jet blast: blown sideways (jump it, or steer into it)
      if (!h.on || k.z > 8) { continue; }
      var tr0 = race.track, dj0 = ((((k.absIdx % tr0.N) + tr0.N) % tr0.N) - h.j + tr0.N + (tr0.N >> 1)) % tr0.N - (tr0.N >> 1);
      if (Math.abs(dj0) > 8) { continue; }
      var jx = tr0.ty[h.j] * h.side, jy = -tr0.tx[h.j] * h.side;     // away from the plane
      k.knx = jx * 70; k.kny = jy * 70; k.blown = 0.2;
      continue;
    }
    if (h.kind === "puff") { continue; }
    if (h.kind === "mound") { continue; }
    if (h.kind === "snowman") {                         // clip a snowman: flipped, and it bursts into snow
      if (k.z > 6 || dx * dx + dy * dy > 42 || !h.up) { continue; }
      race.snowBroke = race.snowBroke || {}; race.snowBroke[h.sid] = race.time;
      var dropsS = [];
      for (var sn = 0; sn < 18; sn++) { var saA = Math.random() * TAU, ssS = rand(12, 40); dropsS.push([Math.cos(saA) * ssS, Math.sin(saA) * ssS, rand(50, 110)]); }
      race.splashes.push({ x: h.x, y: h.y, age: 0, style: "snow", drops: dropsS });
      if (k.hit(1.0)) { race.hazHits = (race.hazHits || 0) + 1; k.flipHit("back", true, 110); }
      if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, "thud", k.x, k.y, { vol: 0.8, rate: 1.3 }); }
      continue;
    }
    if (h.kind === "mole") {                            // right on top of it as it pops up: flipped
      if (k.z > 4 || dx * dx + dy * dy > 49 || h.up < 0.5) { continue; }
      if (k.hit(1.0)) {
        race.hazHits = (race.hazHits || 0) + 1; k.flipHit("back", true, 110);
        if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, "thud", k.x, k.y, { vol: 0.9, rate: 0.8 }); }
      }
      continue;
    }
    if (h.kind === "cab" || h.kind === "cart" || h.kind === "plane" || h.kind === "cow" || h.kind === "barrel" || h.kind === "post") {
      if (k.z > (h.kind === "plane" ? 9 : 6)) { continue; }                          // jumped clean over it
      var ca = Math.cos(h.head), sa = Math.sin(h.head), lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
      var EA = h.kind === "plane" ? 24 : h.kind === "cow" ? 9 : h.kind === "barrel" ? 4.6 : h.kind === "post" ? 3.4 : 9.5, EB = h.kind === "plane" ? 6.3 : h.kind === "cow" ? 5 : h.kind === "barrel" ? 4.6 : h.kind === "post" ? 3.4 : 5.8;
      if (h.kind === "plane" && Math.abs(lx) < 5 && Math.abs(ly) < 25) { EB = 25; EA = 5; }   // the wings
      var e = (lx / EA) * (lx / EA) + (ly / EB) * (ly / EB);
      if (e >= 1) { continue; }
      var d = Math.sqrt(e) || 0.01, push = (1 - d);       // out of the car, the short way
      var ox = (lx / EA) / d, oy = (ly / EB) / d;
      var wx = ox * ca - oy * sa, wy = ox * sa + oy * ca;
      k.x += wx * push * 5; k.y += wy * push * 5;
      if (k.hit(1.0)) {
        race.hazHits = (race.hazHits || 0) + 1;
        k.flipHit(Math.abs(oy) > Math.abs(ox) ? "roll" : "back", false, 70);
        k.knx += wx * 70; k.kny += wy * 70;
        race.blasts.push({ x: h.x + (k.x - h.x) * 0.5, y: h.y + (k.y - h.y) * 0.5, age: 0, col: "stars", nx: wx, ny: wy, seed: Math.random() * 100 });
        if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, h.kind === "cow" || h.kind === "barrel" || h.kind === "post" ? "thud" : "metal", k.x, k.y, { vol: h.kind === "cart" ? 0.55 : 0.9 }); if (h.kind === "cab") { Sfx.honk(0.8, race.near(h.x, h.y)); } }
      }
    } else if (h.kind === "snowball" || h.kind === "pipe") {   // flattened by it (it rolls on)
      if (k.z > 10 || dx * dx + dy * dy > 70 || h.grow < 0.6) { continue; }
      if (k.hit(1.3)) {
        race.hazHits = (race.hazHits || 0) + 1;
        k.squashT = 1.3; k.v = 0; k.knx = 0; k.kny = 0;
        if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, "splat", k.x, k.y, { vol: 1, rate: 0.7 }); }
      }
    } else if (h.kind === "jet") {                     // caught in the blast: spun out
      if (!h.on || k.z > 14 || dx * dx + dy * dy > 49) { continue; }
      if (k.hit(1.0)) {
        race.hazHits = (race.hazHits || 0) + 1;
        k.flipHit("back", false, 60);
        if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, "boom", k.x, k.y, { vol: 0.6, rate: 1.4 }); }
      }
    } else if (h.kind === "crab" || h.kind === "slider" || h.kind === "penguin" || h.kind === "grumbug") {
      // solid little critters: hit one fast and you spin out, slowly and you just bump it
      var cr = h.kind === "crab" ? 5.5 : h.kind === "slider" ? 5 : h.kind === "grumbug" ? 6 : 4.2, d2c = dx * dx + dy * dy;
      if (k.z > 4 || d2c > cr * cr) { continue; }
      var dc = Math.sqrt(d2c) || 0.01, ucx = dx / dc, ucy = dy / dc;
      k.x = h.x + ucx * cr; k.y = h.y + ucy * cr;
      var intoC = -(Math.cos(k.heading) * ucx + Math.sin(k.heading) * ucy) * (k.v >= 0 ? 1 : -1);
      if (Math.abs(k.v) > 70 && intoC > 0.3) {
        if (k.hit(0.9) && (race.hazHits = (race.hazHits || 0) + 1) && !k.remote && !race.quiet) {
          race.blasts.push({ x: h.x, y: h.y, age: 0, col: "stars", nx: 0, ny: 0, seed: Math.random() * 100 });
          Race.prototype.sound0.call(race, "thud", k.x, k.y, { vol: 0.8, rate: 1.4 });
        }
      } else if (intoC > 0.2 && !(k.hitCool > 0)) {
        k.hitCool = 0.35; k.v *= 1 - 0.7 * intoC; k.drift = 0; k.charge = 0;
        k.sndHit = "thud"; k.sndHitV = 0.6;
        race.blasts.push({ x: h.x + ucx * 3, y: h.y + ucy * 3, age: 0, col: "stars", nx: -ucx, ny: -ucy, seed: Math.random() * 100 });
      }
    } else if (h.kind === "spike") {
      // only coming down on you squashes you; sitting on the road it's just in the way
      var d2s = dx * dx + dy * dy;
      if (d2s > 100 || k.z > 9 + h.z) { continue; }
      var dd = Math.sqrt(d2s) || 0.01, slam = h.q >= 0.45 && h.q < 0.535;
      if (slam && h.z < 9 && dd < 8.5) {
        if (k.hit(1.3)) {
          race.hazHits = (race.hazHits || 0) + 1;
          k.squashT = 1.3; k.v = 0; k.knx = 0; k.kny = 0;
          if (!k.remote && !race.quiet) { Race.prototype.sound0.call(race, "splat", k.x, k.y, { vol: 1, rate: 0.8 }); }
        }
      } else if (h.z < 3 && dd < 9) {                     // solid: bump off it like a rock
        var ux = dx / dd, uy = dy / dd, into = -(Math.cos(k.heading) * ux + Math.sin(k.heading) * uy);
        k.x = h.x + ux * 9; k.y = h.y + uy * 9;
        if (into > 0.2 && !(k.hitCool > 0) && Math.abs(k.v) > 15) {
          k.hitCool = 0.35; k.v *= 1 - 0.6 * into; k.drift = 0; k.charge = 0;
          k.sndHit = "metal"; k.sndHitV = 0.8;
          race.blasts.push({ x: h.x + ux * 7, y: h.y + uy * 7, age: 0, col: "stars", nx: -ux, ny: -uy, seed: Math.random() * 100 });
        }
      }
    }
  }
}
// slams and honks (each phone makes its own; nothing is sent)
function hazSounds(race, dt) {
  if (race.quiet || !race.hazards || !race.hazards.length || race.state !== "race") { return; }
  var L = hazList(race), i, j, ks = race.karts;
  for (i = 0; i < L.length; i++) {
    var h = L[i];
    if (h.kind === "spike") {
      var was = h.src.lastZ === undefined ? h.z : h.src.lastZ;
      if (was > 0 && h.z <= 0) {
        Race.prototype.sound0.call(race, "impact", h.x, h.y, { vol: 1, rate: 0.7 });
        var dust = [];
        for (var dn = 0; dn < 12; dn++) { var da = dn / 12 * TAU; dust.push([Math.cos(da) * 34, Math.sin(da) * 34, rand(20, 40)]); }
        race.splashes.push({ x: h.x, y: h.y, age: 0.05, style: race.track.theme.rainbow ? "glitter" : "dust", drops: dust });
        for (j = 0; j < race.humans.length; j++) {         // the ground shakes if you're close
          var hk = race.humans[j], d2 = (hk.x - h.x) * (hk.x - h.x) + (hk.y - h.y) * (hk.y - h.y);
          if (d2 < 90 * 90) { hk.shake = Math.max(hk.shake || 0, 0.25); }
        }
      }
      h.src.lastZ = h.z;
    } else if (h.kind === "jet") {                          // whoomph as it goes off
      if (h.on && !h.src.wasOn) { Race.prototype.sound0.call(race, "whoosh", h.x, h.y, { vol: 0.7, rate: h.look === "laser" || h.look === "code" ? 1.5 : 0.8 }); }
      h.src.wasOn = h.on;
    } else if (h.kind === "cart") {                         // clatters as it rolls onto the road
      var onR = Math.abs(h.lane) < ROAD_R + 20;
      if (onR && !h.src.wasOn) { Race.prototype.sound0.call(race, "metal", h.x, h.y, { vol: 0.3, rate: 0.6 }); }
      h.src.wasOn = onR;
    } else if (h.kind === "cab") {                          // honks at karts sitting right behind it
      h.src.honkT = Math.max(0, (h.src.honkT || 0) - dt);
      if (h.src.honkT > 0) { continue; }
      for (j = 0; j < ks.length; j++) {
        var kk = ks[j], ddx = kk.x - h.x, ddy = kk.y - h.y;
        if (ddx * ddx + ddy * ddy < 34 * 34 && kk.player >= 0 && !kk.remote) {
          h.src.honkT = 2.5 + Math.random() * 2; Sfx.honk(0.72, race.near(h.x, h.y) * 0.8); break;
        }
      }
    }
  }
}
// CPUs: steer round whatever is coming up
function hazardDodge(race, k, cur, lane) {
  var L = hazList(race), N = race.track.N, skill = Math.min(1, 0.45 + (k.skill - 0.85) * 3);
  for (var i = 0; i < L.length; i++) {
    var h = L[i], ahead = ((h.j - cur) % N + N) % N;
    if (ahead < 2 || ahead > (h.kind === "snowball" || h.kind === "pipe" || h.kind === "cart" || h.kind === "plane" ? 60 : h.kind === "cab" ? 34 : 22)) { continue; }
    if (h.kind === "spike" && h.z > SPIKE_UP * 0.9 && h.q < 0.3) { continue; }   // up for a while yet: go under
    if (h.kind === "jet" && !(h.q > 0.05 && h.q < 0.6)) { continue; }           // off for now: drive over it
    if ((h.kind === "snowball" || h.kind === "cart" || h.kind === "plane") && h.vl) {              // crossing: aim to pass behind where it'll be
      var tA = ahead * 4 / Math.max(40, k.v), fut = h.lane + h.vl * tA;
      if (Math.abs(fut - lane) < 12) {
        var behind = fut - (h.vl > 0 ? 1 : -1) * 14;
        lane += (Math.max(-24, Math.min(24, behind)) - lane) * Math.max(0.7, skill);
      }
      continue;
    }
    var room = h.kind === "cab" ? 9 : h.kind === "cart" ? 11 : h.kind === "plane" ? 22 : h.kind === "spike" ? 10 : h.kind === "snowball" || h.kind === "pipe" ? 15 : h.kind === "jet" ? 9 : 7;
    if (Math.abs(lane - h.lane) < room) {
      var side = h.lane > 3 ? -1 : h.lane < -3 ? 1 : (k.lane >= 0 ? 1 : -1);
      var want = Math.max(-24, Math.min(24, h.lane + side * room));
      lane += (want - lane) * (h.kind === "snowball" || h.kind === "pipe" ? 1 : skill);
    }
  }
  return lane;
}
// hook into the race: every kart this phone looks after
(function () {
  var up = Race.prototype.update;
  Race.prototype.update = function (dt, inputs) {
    hazReady(this);
    up.call(this, dt, inputs);
    if (this.hazards.length && this.state === "race") {
      for (var i = 0; i < this.karts.length; i++) { hazHit(this, this.karts[i]); }
      hazSounds(this, dt);
    }
    for (var d = 0; d < this.karts.length; d++) {        // hit while dragging something: it's dropped on the road
      var kd = this.karts[d], it = kd.dropHeld;
      if (!it) { continue; }
      kd.dropHeld = null;
      if (it === "RED" || it === "SEEKER") { var hq = heldPoint(kd); this.knockItem(it, hq[0], hq[1], kd.heading + Math.PI); }
      else { this.useItem(kd, -1, it); }
    }
  };
  var ns = Race.prototype.netStep;
  Race.prototype.netStep = function (dt, myCtrl) {
    hazReady(this);
    ns.call(this, dt, myCtrl);
    var me = this.humans[0];
    if (this.hazards.length && this.state === "race") {
      if (me && me.predict) { hazHit(this, me); }
      hazSounds(this, dt);
    }
  };
})();
// sea spray behind a kart wading through the water (a big one going in)
Race.prototype.wake = function (x, y, big) {
  var drops = [], n = big ? 10 : 4;
  for (var i = 0; i < n; i++) {
    var a = Math.random() * TAU, sp = big ? rand(10, 28) : rand(4, 12);
    drops.push([Math.cos(a) * sp, Math.sin(a) * sp, big ? rand(40, 75) : rand(25, 45)]);
  }
  this.splashes.push({ x: x, y: y, age: big ? 0.15 : 0.1, style: "water", drops: drops });
  if (big && this.sound0) { this.sound0("splash", x, y, { vol: 0.35, rate: 1.4 }); }
};
