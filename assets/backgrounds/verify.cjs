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
    ["loose strip", 805, 542, 846, 598],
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
    "R0" + i,
    "pixels changing per frame",
    min,
    max,
    "on wrap",
    wrap,
    "exact loop + still OK",
  );
}
