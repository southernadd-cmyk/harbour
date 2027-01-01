/* The opening: six short scenes before Edwin steps ashore. Every line waits for the player, so nothing is timed.
   Scenes are framed from the game's own paintings at three screen pixels to one; the desk and the sea are drawn here. */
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
  // room: whose sounds are heard. bell: one stroke as the line appears.
  const LINES = [
    { scene: 'bench', room: 4, text: 'Kingsport, Massachusetts. Winter, 1929.' },
    { scene: 'register', room: 4, text: 'One night, with nobody at the bench, the register began to print.' },
    { scene: 'register', room: 4, text: 'It was unplugged at the time.' },
    { scene: 'wires', room: 5, text: 'Kingsport told Boston. Boston told London.' },
    { scene: 'desk', room: 2, text: 'London gave the job to Edwin Finch, who had been slow to leave the room.' },
    { scene: 'desk', room: 2, speaker: 'Edwin', text: 'Kindly make it stop. I suppose somebody has tried asking it.' },
    { scene: 'sea', room: 1, text: 'Nine days of North Atlantic followed.' },
    { scene: 'sea', room: 1, speaker: 'Edwin', text: 'It will be a loose contact. It is always a loose contact.' },
    { scene: 'church', room: 1, bell: true, text: 'He came in after dark. Somewhere above the town, a bell struck once.' },
    { scene: 'church', room: 1, speaker: 'Edwin', text: 'One o’clock, apparently. I make it twenty to six.' },
    { scene: 'stopped', room: 4, text: 'At the cable office, the register stopped in the middle of a word.' },
    { scene: 'stopped', room: 4, text: 'Nobody had told it he was coming.' },
  ];
  const ease = (v) => ((v = Math.max(0, Math.min(1, v))), v * v * (3 - 2 * v));
  const noise = (n) => {
    const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  async function load(base) {
    const at = (room) => base.backgrounds + { 4: 'R04-Exchange-Test-Bench.png', 5: 'R05-Cable-Cabinet-Lane.png' }[room],
      living = async (room) => {
        const canvas = document.createElement('canvas');
        return { canvas, painting: await Kingsport.load(canvas, room, at(room)) };
      },
      church = new Image();
    church.src = base.title;
    const [bench, lane] = [await living(4), await living(5)];
    await church.decode();
    const small = document.createElement('canvas');
    small.width = AW;
    small.height = AH;
    return { bench, lane, church, small, paper: workOrder() };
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
    row('Kindly make it stop.', 96);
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

  /* A drawn scene works in its own small pixels. */
  let top = null;
  function desk(g, t, line, still, paper) {
    if (!top) {
      top = document.createElement('canvas');
      top.width = AW;
      top.height = AH;
      boards(top.getContext('2d'));
    }
    g.drawImage(top, 0, 0);
    // The order slides in, and settles. Then London stamps it.
    const k = still || line > 0 ? 1 : ease(t / 0.9),
      px = 150,
      py = Math.round(44 + (1 - k) * 270);
    g.fillStyle = 'rgba(6,8,10,.5)';
    g.fillRect(px + 5, py + 5, 232, 190);
    g.drawImage(paper, px, py);
    stamp(g, px + 82, py + 140, still || line > 0 ? 1 : t - 1.7);
    g.drawImage(shade('desk', AW, AH, 262, 118, 250, 175, [12, 6, 22], 0.72), 0, 0);
  }
  function boards(g) {
    // Boards, then a leather top, then the lamp's light in steps rather than a smooth fade.
    g.fillStyle = '#24131a';
    g.fillRect(0, 0, AW, AH);
    for (let y = 0; y < AH; y += 26) {
      g.fillStyle = (y / 26) % 2 ? '#3c1f20' : '#432423';
      g.fillRect(0, y, AW, 24);
      for (let i = 0; i < 22; i++) {
        g.fillStyle = i % 2 ? '#4f2c28' : '#321a1d';
        g.fillRect(Math.floor(noise(y + i) * AW), y + 2 + Math.floor(noise(y * 3 + i) * 20), 14 + Math.floor(noise(i) * 30), 1);
      }
    }
    g.fillStyle = '#130d12';
    g.fillRect(70, 26, 418, 288);
    g.fillStyle = '#b98a45';
    g.fillRect(74, 30, 410, 284);
    g.fillStyle = '#1d3b35';
    g.fillRect(77, 33, 404, 281);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = i % 2 ? '#22443c' : '#19332f';
      g.fillRect(77 + Math.floor(noise(i * 5) * 402), 33 + Math.floor(noise(i * 7) * 280), 2, 1);
    }
    // Brass pen and an inkwell.
    g.fillStyle = '#0d0b10';
    g.fillRect(414, 70, 40, 40);
    g.fillStyle = '#2b2b3b';
    g.fillRect(417, 73, 34, 34);
    g.fillStyle = '#c99a4c';
    g.fillRect(421, 77, 26, 26);
    g.fillStyle = '#07070c';
    g.fillRect(425, 81, 18, 18);
    g.fillStyle = '#5d6484';
    g.fillRect(428, 84, 5, 2);
    for (let i = 0; i < 74; i++) {
      g.fillStyle = i < 12 ? '#e3c27a' : i > 62 ? '#8d8f9c' : '#7a2d2b';
      g.fillRect(412 + Math.floor(i / 3), 136 + i, i > 66 ? 2 : 5, 1);
      g.fillStyle = 'rgba(6,8,10,.45)';
      g.fillRect(418 + Math.floor(i / 3), 139 + i, 4, 1);
    }
  }
  let heaven = null;
  function stars(g) {
    const sky = ['#0b1030', '#101839', '#172347', '#1f3158', '#2a4269', '#375577'];
    for (let y = 0; y < 200; y += 2)
      for (let x = 0; x < AW; x += 2) {
        const v = (y / 176) * 5.2 + (((x >> 1) + (y >> 1)) % 2) * 0.35;
        g.fillStyle = sky[Math.min(5, Math.floor(v))];
        g.fillRect(x, y, 2, 2);
      }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = i % 5 ? '#5d77a8' : '#cfdcf2';
      g.fillRect(Math.floor(noise(i * 3) * AW), Math.floor(noise(i * 11) * 110), i % 7 ? 1 : 2, i % 7 ? 1 : 2);
    }
  }
  function sea(g, t, still) {
    if (!heaven) {
      heaven = document.createElement('canvas');
      heaven.width = AW;
      heaven.height = AH;
      stars(heaven.getContext('2d'));
    }
    g.drawImage(heaven, 0, 0);
    // Low cloud, drifting.
    for (let i = 0; i < 9; i++) {
      const x = ((((noise(i * 17) * (AW + 220) + t * (2 + (i % 3))) % (AW + 220)) + AW + 220) % (AW + 220)) - 200,
        y = 96 + Math.floor(noise(i * 23) * 60),
        w = 90 + Math.floor(noise(i) * 110);
      g.fillStyle = '#26395f';
      g.fillRect(Math.round(x), y, w, 4);
      g.fillRect(Math.round(x + 14), y - 4, w - 40, 4);
      g.fillStyle = '#3c5680';
      g.fillRect(Math.round(x + 18), y - 5, w - 60, 1);
    }
    const swell = (x, k) => Math.round((3 + k * 3.4) * Math.sin(x / (34 + k * 17) + t * (0.55 + k * 0.12) + k * 2.1) + (1.2 + k) * Math.sin(x / (13 + k * 6) - t * 0.8 + k)),
      tones = [
        ['#20406a', '#4d76a0'],
        ['#193459', '#41698f'],
        ['#122748', '#345a80'],
        ['#0c1b37', '#284a6f'],
        ['#071126', '#1c385b'],
      ],
      wave = (k) => {
        const base = 176 + k * 25 + k * k * 2;
        for (let x = 0; x < AW; x += 2) {
          const y = base + 2 * Math.round(swell(x, k) / 2);
          g.fillStyle = tones[k][0];
          g.fillRect(x, y, 2, AH - y);
          const crest = Math.sin(x / (34 + k * 17) + t * (0.55 + k * 0.12) + k * 2.1);
          if (crest < -0.35) {
            g.fillStyle = tones[k][1];
            g.fillRect(x, y, 2, crest < -0.8 ? 3 : 1);
            if (crest < -0.93 && noise(Math.floor(x / 6) + k * 50 + Math.floor(t * 1.5)) > 0.45) {
              g.fillStyle = '#c4d8e8';
              g.fillRect(x, y - 1, 2, 2);
            }
          }
          if ((x * 7 + k * 31) % 46 < 8) {
            g.fillStyle = tones[k][1];
            g.globalAlpha = 0.4;
            g.fillRect(x, y + 12 + ((x * 3) % 17), 2, 1);
            g.globalAlpha = 1;
          }
        }
      };
    wave(0);
    steamer(g, Math.round(178 + t * 3.2) % 620, 194 + 2 * Math.round(Math.sin(t * 0.67) * 1.6), t);
    for (let k = 1; k < 5; k++) wave(k);
    snow(g, t, 90, AW, AH, still);
  }
  function steamer(g, x, y, t) {
    const r = (c, a, b, w, h) => {
      g.fillStyle = c;
      g.fillRect(x + a, y + b, w, h);
    };
    for (let i = 0; i < 16; i++) {
      const v = (t * 0.11 + i / 16) % 1,
        s = 5 + Math.floor(v * 16);
      g.globalAlpha = 0.9 * (1 - v);
      g.fillStyle = i % 2 ? '#5a6788' : '#465274';
      g.fillRect(x + 92 - Math.round(v * 120), y - 62 - Math.round(v * 20 + 4 * Math.sin(v * 7 + i)), s, s - 2);
      g.globalAlpha = 1;
    }
    // Hull, with a raked bow to the right.
    for (let i = 0; i < 24; i++) {
      r('#0a0b18', 2 + Math.floor(i / 4), -10 + i, 196 - Math.floor(i * 0.9), 1);
      if (i > 15) r('#4a1c26', 2 + Math.floor(i / 4), -10 + i, 196 - Math.floor(i * 0.9), 1);
    }
    r('#c9d3e0', 2, -11, 197, 1);
    r('#2a3150', 4, -9, 192, 1);
    for (let i = 0; i < 15; i++) r(i % 4 === 2 ? '#3a3040' : '#ffc861', 16 + i * 11, -4, 3, 3);
    r('#20253d', 38, -25, 112, 14);
    r('#39415f', 38, -26, 112, 2);
    for (let i = 0; i < 11; i++) r(i % 5 === 3 ? '#3a3040' : '#ffd883', 43 + i * 10, -20, 5, 4);
    r('#20253d', 100, -38, 42, 12);
    r('#dfe7f0', 98, -40, 46, 2);
    for (let i = 0; i < 5; i++) r('#ffd883', 104 + i * 8, -34, 5, 4);
    r('#10111e', 84, -58, 14, 32);
    r('#8a2c31', 84, -52, 14, 8);
    r('#3b2130', 84, -58, 3, 32);
    for (const m of [26, 164]) {
      r('#0d0e1a', m, -72, 2, 61);
      r('#0d0e1a', m - 8, -58, 18, 1);
    }
    for (let i = 0; i < 46; i += 2) {
      r('#0d0e1a', 165 + Math.floor(i * 0.7), -70 + Math.floor(i * 1.28), 1, 1);
      r('#0d0e1a', 26 - Math.floor(i * 0.5), -70 + Math.floor(i * 1.28), 1, 1);
    }
    r('#ffe9b0', 163, -74, 4, 3);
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
      const feed = scene === 'bench' ? 0 : scene === 'register' ? (reduced ? 60 : Math.min(Kingsport.registerFrames, seconds * 12)) : Math.min(70, reduced ? 70 : 40 + seconds * 12);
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
    } else if (scene === 'desk' || scene === 'sea') {
      const g = art.small.getContext('2d');
      g.imageSmoothingEnabled = false;
      scene === 'desk' ? desk(g, t, index - first, reduced, art.paper) : sea(g, t, reduced);
      ctx.drawImage(art.small, 0, 0, AW * 3, AH * 3);
    } else {
      const x = Math.round(828 - 38 * u);
      frame(ctx, art.church, x, 0, 3);
      // The bell leans once each way after it has struck, by one of its own pixels at a time.
      if (!reduced && index === first) {
        const lean = Math.round(2.4 * Math.sin(since * 3.1) * Math.exp(-since / 2.6));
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
  return { LINES, load, draw };
});
