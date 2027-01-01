const assert = require("node:assert/strict"),
  K = require("./winter.js"),
  { PNG } = require("pngjs"),
  fs = require("fs");

const scenes = [
  [
    ["surf", 701, 645, 800, 702],
    ["water", 790, 540, 1045, 620],
  ],
  [
    ["flame", 127, 551, 192, 603],
    ["firelight", 129, 744, 225, 795],
    ["window", 483, 162, 701, 406],
  ],
  [
    ["snow", 220, 129, 385, 400],
    ["pendant", 911, 118, 1021, 165],
    ["brass reflection", 864, 502, 1041, 530],
  ],
  [
    ["idle tape", 805, 542, 846, 598, true],
    ["dust", 464, 404, 566, 480],
    ["snow", 1460, 64, 1610, 230],
    ["sockets", 1042, 409, 1237, 479, true],
    ["test card", 553, 490, 658, 511, true],
  ],
  [
    ["smoke", 795, 96, 878, 170],
    ["snow", 812, 321, 1157, 542],
    ["puddle", 1376, 812, 1459, 853],
    ["cabinet clue", 498, 423, 628, 581, true],
  ],

  [
    ["work order", 622, 517, 695, 543, true],
    ["free edge", 606, 535, 621, 549],
    ["hospital plan", 911, 274, 1109, 429, true],
    ["transom", 445, 170, 548, 218],
    ["harbour", 1262, 366, 1338, 385],
    ["radiator", 1192, 559, 1400, 673, true],
  ],
  [
    ["brass plug", 1340, 483, 1401, 555],
    ["anchored hook", 1351, 273, 1388, 297, true],
    ["bell register", 830, 554, 1024, 602, true],
    ["annunciators", 832, 291, 1246, 406, true],
    ["ward glow", 359, 228, 604, 477],
    ["gilt reflection", 681, 831, 817, 915],
  ],
  [
    ["linen", 1460, 544, 1594, 706],
    ["rail", 1208, 213, 1598, 244, true],
    ["sketch", 933, 537, 1031, 562, true],
    ["sea", 551, 365, 634, 399],
    ["window light", 389, 748, 749, 929],
    ["bed", 1223, 472, 1430, 615, true],
  ],

  [
    ["pendulum", 1095, 440, 1205, 574],
    ["gear", 887, 248, 1006, 383],
    ["vane shadow", 174, 729, 693, 881],
    ["clock hands", 444, 256, 711, 396, true],
    ["ledger", 1260, 497, 1506, 574, true],
  ],
  [
    ["flywheel", 1153, 304, 1313, 459],
    ["feed", 1010, 400, 1050, 421],
    ["loose proof", 767, 420, 871, 471],
    ["street", 231, 144, 550, 460],
    ["pass", 824, 562, 875, 586, true],
    ["blotter", 907, 555, 1020, 584, true],
    ["archive knob", 1481, 497, 1514, 545, true],
  ],
  [
    ["skylight", 586, 38, 778, 124],
    ["cloud shade on shelves", 471, 192, 761, 467],
    ["skylight crossbar", 515, 14, 1249, 22, true],
    ["below skylight", 440, 145, 1264, 155, true],
    ["book spines outside shafts", 970, 252, 1200, 413, true],
    ["cloud on boards", 161, 777, 318, 833],
    ["church report and photographs", 458, 542, 891, 625, true],
    ["plan", 925, 560, 1074, 621, true],
    ["index", 1440, 341, 1617, 548, true],
    ["door hardware", 45, 497, 93, 586, true],
  ],
  [
    ["hearth", 1013, 492, 1137, 609],
    ["spout steam", 1120, 497, 1215, 610],
    ["reflected fire on copper", 1246, 638, 1311, 687],
    ["fire on glass", 647, 561, 678, 593],
    ["floor reflection", 969, 739, 1148, 773],
    ["snow outside", 482, 146, 555, 212],
    ["window bars", 477, 137, 481, 441, true],
    ["window sill", 558, 504, 642, 516, true],
    ["chair seat", 458, 550, 524, 598, true],
    ["door latch", 214, 467, 252, 553, true],
    ["spout", 1182, 620, 1228, 635, true],
    ["glow on grate", 966, 665, 1197, 691],
    ["stairs", 1440, 324, 1666, 694, true],
  ],
  [
    ["curtain hem", 504, 610, 592, 692],
    ["cord", 872, 324, 925, 377],
    ["reflection off beacon", 792, 405, 843, 441],
    ["lamp on boards", 920, 742, 1090, 866],
    ["drawing and pencil", 989, 491, 1182, 542, true],
    ["ink", 1186, 463, 1225, 515, true],
    ["door latch", 1418, 449, 1461, 517, true],
    ["alarm clock", 419, 461, 469, 542, true],
    ["curtain tie", 511, 385, 559, 452, true],
    ["sash", 682, 149, 691, 499, true],
    ["bag", 1274, 618, 1381, 732, true],
  ],
  [
    ["powder", 567, 779, 912, 827],
    ["street lamp", 157, 204, 221, 275],
    ["lamp in meltwater", 140, 791, 224, 925],
    ["upper east ward A", 1327, 268, 1353, 320],
    ["upper east ward B", 1254, 268, 1280, 320],
    ["upper east ward C", 1182, 268, 1208, 320],
    ["harbour", 1596, 415, 1666, 480],
    ["hospital steps", 787, 567, 936, 688, true],
    ["arch and gate", 335, 426, 606, 700, true],
    ["well", 1250, 610, 1492, 763, true],
    ["conduit", 1518, 270, 1577, 694, true],
    ["church front", 349, 834, 1246, 854, true],
    ["church rear", 474, 760, 1116, 772, true],
  ],
  [
    ["ticket end", 371, 573, 437, 600],
    ["grille shadow", 519, 574, 887, 631],
    ["pendant on boards", 760, 742, 926, 900],
    ["outside windows", 1144, 150, 1189, 197],
    ["permit board", 284, 205, 465, 433, true],
    ["book and pad", 678, 478, 875, 530, true],
    ["stamp", 882, 458, 953, 531, true],
    ["ticket mechanism", 351, 440, 429, 533, true],
    ["bar between window panes", 1192, 145, 1197, 452, true],
    ["arch opening", 1440, 256, 1620, 568, true],
    ["exit latch", 201, 461, 232, 534, true],
  ],
  [
    ["sash", 158, 131, 211, 187],
    ["shade swing", 1240, 232, 1399, 308],
    ["pencil and stop", 1080, 560, 1168, 598],
    ["light on wall", 1241, 331, 1398, 444],
    ["floor reflections", 1099, 798, 1205, 871],
    ["city plate and overlay", 439, 96, 1232, 487, true],
    ["survey and studs", 628, 496, 1074, 602, true],
    ["rolled tracing", 515, 492, 592, 601, true],
    ["pencil stop", 1080, 600, 1183, 625, true],
    ["window bar", 218, 126, 223, 476, true],
    ["door", 1442, 255, 1627, 676, true],
    ["transit", 21, 332, 195, 395, true],
  ],
  [
    ["window", 353, 96, 550, 146],
    ["shaft", 563, 273, 669, 342],
    ["brass", 1055, 243, 1078, 263],
    ["far lock", 1505, 631, 1525, 656],
    ["gaslight", 1567, 199, 1659, 322],
    ["blue floor", 666, 767, 911, 822],
    ["deed packet and red seal", 646, 497, 866, 572, true],
    ["brass hand seal", 570, 454, 628, 564, true],
    ["rolled plans", 866, 505, 976, 574, true],
    ["wheel assembly and bolts", 213, 346, 442, 582, true],
    ["drawer tabs", 1044, 219, 1396, 235, true],
    ["lower title card", 1194, 599, 1226, 620, true],
    ["threshold", 157, 687, 451, 718, true],
  ],
];
assert.equal(
  scenes.length,
  K.names.length,
  "Add named motion checks for each new location.",
);
for (let i = 1; i <= K.names.length; i++) {
  const base = PNG.sync.read(
      fs.readFileSync("art/" + K.names[i - 1] + ".png"),
    ).data,
    fx = K.create(i, base);
  const first = Buffer.from(fx(0));
  const zones = scenes[i - 1].map(
    ([label, x1, y1, x2, y2, stable = false]) => ({
      label,
      x1,
      x2,
      y1,
      y2,
      stable,
      seen: false,
    }),
  );
  let prev = Buffer.from(first),
    max = 0,
    min = Infinity,
    wrap = 0;
  for (let n = 1; n <= 144; n++) {
    const next = fx(n);
    if (i === 11) {
      // The only source of brightening here is the blue skylight wash.
      // A white particle over the shelves would exceed its red-channel limit.
      for (let y = 167; y < 521; y++) {
        const start = (y * K.width + 239) * 4, end = start + (958 - 239) * 4;
        for (let k = start; k < end; k += 4) {
          const limit = base[k] + Math.max(0, Math.ceil((150 - base[k]) * 0.29));
          if (next[k] > limit)
            throw Error("R11: unexpected indoor highlight at frame " + n + ", pixel " + k / 4);
        }
      }
    }
    let changed = 0;
    for (let j = 0; j < next.length; j += 4)
      if (
        next[j] !== prev[j] ||
        next[j + 1] !== prev[j + 1] ||
        next[j + 2] !== prev[j + 2]
      )
        changed++;
    assert(changed > 500);
    for (const z of zones) {
      if (z.seen) continue;
      for (let y = z.y1; y < z.y2 && !z.seen; y++) {
        const start = (y * K.width + z.x1) * 4,
          end = (y * K.width + z.x2) * 4;
        z.seen = !first
          .subarray(start, end)
          .equals(Buffer.from(next.buffer, start, end - start));
      }
    }
    min = Math.min(min, changed);
    max = Math.max(max, changed);
    if (n === 144) wrap = changed;
    prev.set(next);
  }
  for (const z of zones)
    assert.equal(z.seen, !z.stable, "R" + i + ": " + z.label);
  assert(first.equals(Buffer.from(fx(144))));
  assert(base.equals(Buffer.from(fx(-1))));
  console.log(
    "R" + String(i).padStart(2, "0"),
    "pixels changing per frame",
    min,
    max,
    "on wrap",
    wrap,
    "exact loop + still OK",
  );
}

// Compare event and idle at the same ambient time, including when paused.
for (const room of [3, 4]) {
  const base = PNG.sync.read(
    fs.readFileSync("art/" + K.names[room - 1] + ".png"),
  ).data;
  const render = K.create(room, base),
    bench = room === 4,
    x0 = bench ? 700 : 1140,
    y0 = bench ? 258 : 259;
  const crop = (frame, x, y, w, h) =>
    Buffer.concat(
      Array.from({ length: h }, (_, j) => {
        const k = 4 * ((y0 + y + j) * K.width + x0 + x);
        return Buffer.from(frame.subarray(k, k + 4 * w));
      }),
    );
  const wheel = (f) => crop(f, bench ? 128 : 110, 30, 115, 125),
    tail = (f) => crop(f, 79, 275, 70, 80);
  const idle = Buffer.from(render(0)),
    unplugged = Buffer.from(render(19, 19)),
    final = Buffer.from(render(0, K.registerFrames));
  assert(wheel(idle).equals(wheel(unplugged)));
  assert(tail(idle).equals(tail(unplugged)));
  assert(
    !crop(idle, 200, 196, 62, 61).equals(crop(unplugged, 200, 196, 62, 61)),
  );
  assert(!wheel(idle).equals(wheel(final)));
  assert(!tail(idle).equals(tail(final)));
  assert(final.equals(Buffer.from(render(144, K.registerFrames + 150))));
  assert(idle.equals(Buffer.from(render(0, 0))));
  for (const frame of [0, 18, 25, 52, 78, K.registerFrames]) {
    const still = render(-1, frame);
    assert(
      crop(still, 44, 22, 208, 334).equals(
        crop(render(0, frame), 44, 22, 208, 334),
      ),
    );
  }
  assert(base.equals(Buffer.from(render(-1))));
  console.log(
    "R0" + room,
    "idle, disconnect, print, held result, stills and reset OK",
  );
}
