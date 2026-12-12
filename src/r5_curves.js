// -------------------------------------------------------------- track
function catmull(P, steps) {
  var out = [], n = P.length;
  for (var i = 0; i < n; i++) {
    var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n];
    var p3 = P[(i + 2) % n];
    for (var s = 0; s < steps; s++) {
      var t = s / steps, t2 = t * t, t3 = t2 * t, pt = [];
      for (var d = 0; d < 2; d++) {
        pt.push(0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t +
          (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 +
          (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3));
      }
      out.push(pt);
    }
  }
  return out;
}
function resample(poly, sp) {
  var c = poly.concat([poly[0]]), cum = [0], i;
  for (i = 1; i < c.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0],
                                     c[i][1] - c[i - 1][1]));
  }
  var total = cum[cum.length - 1], n = Math.ceil(total / sp), out = [], j = 0;
  for (var k = 0; k < n; k++) {
    var s = k * sp;
    while (cum[j + 1] < s) { j++; }
    var t = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push([c[j][0] + (c[j + 1][0] - c[j][0]) * t,
              c[j][1] + (c[j + 1][1] - c[j][1]) * t]);
  }
  return out;
}

