/* The opening: six short scenes before Edwin steps ashore. Every line waits for the player, so nothing is timed.
   Scenes are framed from the game's own paintings. London and the ship have paintings of their own, cut into layers:
   the glass of the windows, so fog can pass it, and the sea, so it can rise and fall behind the rail. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined') module.exports = api;
  else root.HarbourIntro = api;
})(globalThis, function () {
  'use strict';
  const W = 1672,
    H = 941,
    AW = 558,
    AH = 314; // the small canvas that drawn scenes use, enlarged three times
  // The knell: five strokes for a woman, a pause, then her years. One when he landed, and one more for each puzzle solved.
  // Edwin takes it for a clock. Seconds from the start of the scene.
  const knell = (years) => [0, 1, 2, 3, 4, ...Array.from({ length: years }, (_, n) => 6 + n)].map((n) => 0.2 + n * 1.6),
    KNELL = knell(1);
  // room: whose sounds are heard. bell: the knell begins with this line.
  const LINES = [
    { scene: 'bench', room: 4, text: 'Kingsport, Massachusetts. Winter, 1929.' },
    { scene: 'register', room: 4, text: 'One night, with nobody at the bench, the register began to print.' },
    { scene: 'register', room: 4, text: 'Its line had been cut that morning.' },
    { scene: 'wires', room: 5, text: 'Kingsport told Boston. Boston told London.' },
    { scene: 'london', room: 2, text: 'London gave the job to Edwin Finch, who had been slow to leave the room.' },
    { scene: 'london', room: 2, speaker: 'Edwin', text: 'Kindly make it stop. I suppose somebody has tried asking it.' },
    { scene: 'ship', room: 1, text: 'Nine days of North Atlantic followed.' },
    { scene: 'ship', room: 1, speaker: 'Edwin', text: 'It will be a loose contact. It is always a loose contact.' },
    { scene: 'church', room: 1, bell: true, text: 'He came in after dark. Up on the hill, a bell: five strokes, a pause, then one.' },
    { scene: 'church', room: 1, speaker: 'Edwin', text: 'Six o’clock, then. I make it twenty to.' },
    { scene: 'stopped', room: 4, text: 'All the while he was at sea, the register had gone on printing.' },
    { scene: 'stopped', room: 4, text: 'The moment he stepped ashore, it stopped.' },
  ];
  const ease = (v) => ((v = Math.max(0, Math.min(1, v))), v * v * (3 - 2 * v));
  const noise = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  const pictures = (base) => [base.title, 'art/opening-london.webp', 'art/opening-glass.png', 'art/opening-ship.webp', 'art/opening-sea.webp', base.backgrounds + 'R04-Exchange-Test-Bench.webp', base.backgrounds + 'R05-Cable-Cabinet-Lane.webp'];
  async function load(base) {
    const at = (room) => base.backgrounds + { 4: 'R04-Exchange-Test-Bench.webp', 5: 'R05-Cable-Cabinet-Lane.webp' }[room],
      living = async (room) => {
        const canvas = document.createElement('canvas');
        return { canvas, painting: await Kingsport.load(canvas, room, at(room)) };
      },
      picture = (src) => {
        const i = new Image();
        i.src = src;
        return i;
      },
      church = picture(base.title),
      own = { london: picture('art/opening-london.webp'), glass: picture('art/opening-glass.png'), ship: picture('art/opening-ship.webp'), sea: picture('art/opening-sea.webp'), edwin: picture(base.edwin) };
    const [bench, lane] = await Promise.all([living(4), living(5)]);
    await Promise.all([church, ...Object.values(own)].map((i) => i.decode()));
    const small = document.createElement('canvas');
    small.width = AW;
    small.height = AH;
    return { bench, lane, church, ...own, small, paper: workOrder() };
  }

  // The work order, typed.
  function workOrder() {
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      row = (text, y, ink = 0x3a2c28, max = 200) => {
        const t = document.createElement('canvas');
        HarbourLettering.draw(t, text, ink, max, true);
        g.drawImage(t, Math.round((c.width - t.width) / 2), y);
        return y + t.height;
      };
    c.width = 232;
    c.height = 190;
    g.fillStyle = '#e9d9b0';
    g.fillRect(0, 0, 232, 190);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = i % 2 ? '#decb9c' : '#f1e4c0';
      g.fillRect(Math.floor(noise(i) * 230), Math.floor(noise(i + 999) * 188), 2 + (i % 3), 1);
    }
    g.fillStyle = '#c9b184';
    g.fillRect(0, 188, 232, 2);
    g.fillRect(230, 0, 2, 190);
    row('LONDON CABLE BUREAU', 10, 0x6d2f2b);
    g.fillStyle = '#6d2f2b';
    g.fillRect(18, 27, 196, 1);
    g.fillRect(18, 29, 196, 1);
    row('WORK ORDER', 34);
    row('A receiver in Kingsport prints when its line is disconnected.', 56);
    row('Kindly make it stop.', 92);
    row('Report to Mabel.', 112);
    return c;
  }
  function stamp(g, x, y, t) {
    if (t < 0) return;
    const c = document.createElement('canvas');
    HarbourLettering.draw(c, 'E. FINCH', 0x9c2f35, 200, true);
    g.fillStyle = '#9c2f35';
    const w = c.width + 16,
      h = c.height + 8;
    g.fillRect(x, y, w, 2);
    g.fillRect(x, y + h - 2, w, 2);
    g.fillRect(x, y, 2, h);
    g.fillRect(x + w - 2, y, 2, h);
    g.drawImage(c, x + 8, y + 4);
  }

  // A tile of fog, in the painting's own blocks, that meets itself at each side.
  let fogTile = null;
  function fog() {
    if (fogTile) return fogTile;
    const w = 384,
      h = 234;
    fogTile = document.createElement('canvas');
    fogTile.width = w;
    fogTile.height = h;
    const g = fogTile.getContext('2d'),
      im = g.createImageData(w, h),
      value = (x, y, n, m) => {
        const a = Math.floor(x),
          b = Math.floor(y),
          u = ease(x - a),
          v = ease(y - b),
          q = (i, j) => noise((((a + i) % n) + n) % n * 13 + (b + j) * 57 + m);
        return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v;
      };
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = 0.6 * value(x / 48, y / 26, 8, 1) + 0.4 * value(x / 16, y / 11, 24, 9),
          step = Math.floor(ease((v - 0.34) / 0.4) * 5 + ((x + y) % 2) * 0.5) / 5,
          k = (y * w + x) * 4;
        im.data[k] = 205;
        im.data[k + 1] = 212;
        im.data[k + 2] = 224;
        im.data[k + 3] = 150 * Math.min(1, step);
      }
    g.putImageData(im, 0, 0);
    return fogTile;
  }
  function glow(ctx, x, y, r, colour, a) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = a;
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  let panes = null;
  function london(ctx, art, t) {
    ctx.drawImage(art.london, 0, 0);
    if (!panes) {
      panes = document.createElement('canvas');
      panes.width = 1110;
      panes.height = 700;
    }
    const g = panes.getContext('2d'),
      tile = fog(),
      w = tile.width * 3,
      h = tile.height * 3;
    g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, 1110, 700);
    for (const [speed, y, a] of [[15, 0, 0.5], [-9, -60, 0.35]]) {
      const x = 3 * Math.round(((((t * speed) % w) + w) % w) / 3);
      g.globalAlpha = a;
      g.drawImage(tile, x - w, y, w, h + 60);
      g.drawImage(tile, x, y, w, h + 60);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(art.glass, 0, 0);
    ctx.drawImage(panes, 0, 0);
    // The street lamp swells and dims as the fog passes it; the far candle is never quite still.
    glow(ctx, 419, 318, 190, '#ffb45a', 0.24 + 0.1 * Math.sin(t * 0.7) + 0.04 * Math.sin(t * 1.9));
    glow(ctx, 1448, 484, 70, '#ff9c40', 0.24 + 0.08 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 5.3));
  }
  // The work order, held up to the light.
  function order(ctx, art, t) {
    const k = ease(t / 0.8),
      g = art.small.getContext('2d');
    ctx.fillStyle = 'rgba(8,6,16,' + 0.58 * k + ')';
    ctx.fillRect(0, 0, W, H);
    g.clearRect(0, 0, AW, AH);
    const x = 163,
      y = Math.round(22 + (1 - k) * 300);
    g.fillStyle = 'rgba(4,4,10,.5)';
    g.fillRect(x + 5, y + 5, 232, 190);
    g.drawImage(art.paper, x, y);
    stamp(g, x + 82, y + 140, t - 1.5);
    ctx.drawImage(art.small, 0, 0, AW * 3, AH * 3);
  }

  const SEA = 384; // where the sea's own picture begins
  function ship(ctx, art, t) {
    const horizon = 312,
      heave = Math.round(6 * Math.sin(t * 0.62) + 2.5 * Math.sin(t * 1.07 + 1)),
      w = art.sea.width,
      h = art.sea.height;
    ctx.drawImage(art.sea, SEA, 0);
    ctx.drawImage(art.sea, 0, 0, w, horizon, SEA, heave, w, horizon);
    // Nearer water moves further, each row a little behind the last.
    for (let y = horizon; y < h; y += 4) {
      const near = (y - horizon) / (h - horizon);
      ctx.drawImage(art.sea, 0, y, w, 4, SEA + Math.round((2 + 9 * near) * Math.sin(t * 0.8 - near * 7) + 2 * Math.sin(t * 1.7 + y * 0.09)), y + heave + Math.round(3 * near * Math.sin(t * 1.1 - near * 5)), w, 5);
    }
    gale(ctx, t, 120, 0);
    ctx.drawImage(art.ship, 0, 0);
    // Lamplight trembles on the wet boards.
    for (let y = 728; y < 934; y += 4) {
      const dx = Math.round(3 * Math.sin(t * 1.6 + y * 0.11) + 1.4 * Math.sin(t * 2.7 + y * 0.05));
      if (dx) ctx.drawImage(art.ship, 296, y, 80, 4, 296 + dx, y, 80, 4);
    }
    glow(ctx, 257, 365, 210, '#ffae4a', 0.2 + 0.06 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 3.7));
    figure(ctx, art.edwin, 742, 655);
    gale(ctx, t, 26, 500);
  }
  // Edwin from behind, in this light, with a little of him in the wet deck.
  let back = null;
  function figure(ctx, sheet, x, y) {
    if (!back) {
      back = document.createElement('canvas');
      back.width = 208;
      back.height = 360;
      const g = back.getContext('2d'),
        put = (mode) => {
          g.globalCompositeOperation = mode;
          g.drawImage(sheet, 0, 360 * 4, 208, 360, 0, 0, 208, 360);
        };
      put('source-over');
      g.globalCompositeOperation = 'multiply';
      const light = g.createLinearGradient(60, 0, 150, 0);
      light.addColorStop(0, '#ffd9a8');
      light.addColorStop(0.45, '#b9bfe0');
      light.addColorStop(1, '#8e9fce');
      g.fillStyle = light;
      g.fillRect(0, 0, 208, 360);
      put('destination-in');
    }
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.translate(x - 104, y + 326 * 0.55);
    ctx.scale(1, -0.55);
    ctx.drawImage(back, 0, 0);
    ctx.restore();
    ctx.fillStyle = 'rgba(8,8,18,.5)';
    ctx.fillRect(x - 42, y - 6, 84, 9);
    ctx.drawImage(back, x - 104, y - 326);
  }
  // Snow on a hard wind, from right to left.
  function gale(ctx, t, n, seed) {
    for (let i = seed; i < seed + n; i++) {
      const v = 120 + noise(i * 5) * 150,
        x = (((noise(i * 13) * W - t * v) % W) + W) % W,
        y = (((noise(i * 9) * H + t * v * 0.42 + 10 * Math.sin(t + i)) % H) + H) % H,
        s = i % 3 ? 3 : 5;
      ctx.fillStyle = i % 3 ? '#8fa6cc' : '#dfe9fb';
      ctx.fillRect(3 * Math.round(x / 3), 3 * Math.round(y / 3), s, s);
    }
  }
  function snow(g, t, n, w, h, still, size = 2) {
    for (let i = 0; i < n; i++) {
      const fall = 16 + noise(i * 5) * 26,
        y = (noise(i * 9) * h + (still ? 0 : t * fall * size * 0.5)) % h,
        x = (((noise(i * 13) * w + Math.sin(t * 0.5 + i) * 6 * size - (still ? 0 : t * 7)) % w) + w) % w,
        s = i % 4 ? size / 2 : size;
      g.fillStyle = i % 3 ? '#aebfe0' : '#eef4ff';
      g.fillRect(size * Math.round(x / size), size * Math.round(y / size), Math.max(1, s), Math.max(1, s));
    }
  }
  // Part of a painting, enlarged by whole pixels.
  function frame(ctx, image, x, y, zoom) {
    const w = Math.ceil(W / zoom),
      h = Math.ceil(H / zoom);
    ctx.drawImage(image, Math.max(0, Math.min(W - w, Math.round(x))), Math.max(0, Math.min(H - h, Math.round(y))), w, h, 0, 0, w * zoom, h * zoom);
  }
  // The three wires in the lane, traced from the painting.
  const WIRES = [
      [[636, 131], [700, 142], [788, 142], [836, 141], [884, 135], [932, 124], [980, 114], [1028, 98], [1076, 79], [1136, 47]],
      [[636, 140], [700, 150], [788, 157], [836, 156], [884, 152], [932, 144], [980, 135], [1028, 118], [1076, 100], [1124, 74], [1152, 53]],
      [[636, 153], [700, 167], [790, 173], [836, 173], [884, 172], [932, 166], [980, 158], [1028, 145], [1076, 129], [1124, 105], [1140, 94]],
    ],
    MARKS = [[0, 5], [14, 5], [28, 17]]; // dot, dot, dash: the word the register printed
  const height = (wire, x) => {
    const i = Math.max(1, wire.findIndex(([a]) => a >= x)),
      [a, b] = wire[i - 1],
      [c, d] = wire[i];
    return b + ((d - b) * (x - a)) / (c - a);
  };
  /* seconds: since this scene began. since: since this line began. Reduced motion holds one finished picture for each line. */
  function draw(ctx, art, index, seconds, since, reduced) {
    const { scene } = LINES[index],
      first = LINES.findIndex((l) => l.scene === scene),
      t = reduced ? 6 : seconds,
      u = reduced ? 1 : ease(seconds / 9);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#05040a';
    ctx.fillRect(0, 0, W, H);
    if (scene === 'bench' || scene === 'register' || scene === 'stopped') {
      const feed = scene === 'bench' ? 0 : scene === 'register' ? (reduced ? 60 : Math.min(Kingsport.registerFrames, seconds * 12)) : reduced ? 60 : 18 + Math.min(Kingsport.registerFrames - 18, (index > first ? seconds - since + Math.min(since, 0.25) : seconds) * 5); // running, until he lands
      reduced ? art.bench.painting.still(feed) : art.bench.painting.draw(seconds, feed);
      if (scene === 'bench') frame(ctx, art.bench.canvas, 0, 0, 1);
      else if (scene === 'register') frame(ctx, art.bench.canvas, 648, 222 + 10 * u, 3);
      else frame(ctx, art.bench.canvas, 648, 232, 3);
      if (scene === 'bench') night(ctx, scene, 500, 410, 620);
      else night(ctx, scene, 620, 500, scene === 'stopped' ? 560 : 800);
    } else if (scene === 'wires') {
      reduced ? art.lane.painting.still(0) : art.lane.painting.draw(seconds, 0);
      const x = 470 + 60 * u;
      frame(ctx, art.lane.canvas, x, 0, 2);
      // The message, going away.
      for (const [w, wire] of WIRES.entries()) {
        const from = wire[0][0],
          to = wire.at(-1)[0];
        for (let n = 0; n < 3; n++) {
          const head = from + ((t * 74 + n * 205 + w * 83) % 615) - 50;
          for (const [at, long] of MARKS)
            for (let k = 0; k < long; k++) {
              const wx = Math.round(head - at - k);
              if (wx < from || wx > to) continue;
              const sx = 2 * (wx - Math.round(x)),
                sy = 2 * Math.round(height(wire, wx));
              ctx.fillStyle = 'rgba(255,200,96,.10)';
              ctx.fillRect(sx - 6, sy - 8, 14, 18);
              ctx.fillStyle = '#fff1bd';
              ctx.fillRect(sx, sy - 2, 2, 5);
            }
        }
      }
    } else if (scene === 'london') {
      london(ctx, art, t);
      if (index > first) order(ctx, art, reduced ? 6 : since);
    } else if (scene === 'ship') {
      ship(ctx, art, t);
    } else {
      const x = Math.round(828 - 38 * u);
      frame(ctx, art.church, x, 0, 3);
      // The bell leans each way after every stroke, by one of its own pixels at a time.
      if (!reduced) {
        const ago = seconds - KNELL.filter((k) => k <= seconds).at(-1),
          lean = Math.round(2.4 * Math.sin(ago * 3.9) * Math.exp(-ago / 2.2)) || 0;
        if (lean) {
          ctx.drawImage(art.church, 1026, 205, 28, 24, (1026 - x) * 3, 615, 84, 72);
          ctx.fillStyle = '#e9c796';
          ctx.fillRect((1030 - x) * 3, 621, 60, 66);
          ctx.drawImage(art.church, 1030, 207, 20, 22, (1030 - x + lean) * 3, 621, 60, 66);
        }
      }
      snow(ctx, t, 110, W, H, reduced, 6);
    }
    if (!reduced && seconds < 0.7) {
      ctx.fillStyle = 'rgba(5,4,10,' + (1 - ease(seconds / 0.7)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }
  // Dark beyond the lamp, dithered once for each scene and kept.
  const shades = {};
  function shade(key, w, h, x, y, rx, ry, rgb, most) {
    if (shades[key]) return shades[key];
    const c = (shades[key] = document.createElement('canvas'));
    c.width = w;
    c.height = h;
    const g = c.getContext('2d'),
      im = g.createImageData(w, h),
      GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const d = ease((Math.hypot((i - x) / rx, (j - y) / ry) - 0.55) / 1.1) * 9 + GRID[(j % 4) * 4 + (i % 4)] / 16,
          k = (j * w + i) * 4;
        [im.data[k], im.data[k + 1], im.data[k + 2]] = rgb;
        im.data[k + 3] = (255 * most * Math.min(9, Math.floor(d))) / 9;
      }
    g.putImageData(im, 0, 0);
    return c;
  }
  function night(ctx, key, x, y, r) {
    ctx.drawImage(shade(key, AW, AH, x / 3, y / 3, r / 3, (r * 0.75) / 3, [8, 7, 26], 0.8), 0, 0, AW * 3, AH * 3);
  }
  return { LINES, KNELL, knell, pictures, load, draw };
});
