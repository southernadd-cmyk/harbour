/* The Drowned Hour · winter ambience. No dependencies. Time is in seconds.
   Layer this canvas beneath game sprites. Native coordinates: 1672 x 941.
   const background = await Kingsport.load(canvas, 1);
   background.draw(seconds); // use background.still() to restore original art */
const Kingsport = (() => {
  "use strict";
  const W = 1672,
    H = 941,
    TAU = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    floor = Math.floor;
  const names = [
    "R01-Arrival-Pier",
    "R02-Harbour-Office",
    "R03-Cable-Office-Counter",
    "R04-Exchange-Test-Bench",
    "R05-Cable-Cabinet-Lane",
    "R06-Hospital-Reception",
    "R07-Hospital-Switchboard",
    "R08-Ward-Corridor",
    "R09-Town-Clock-Chamber",
    "R10-Newspaper-Counter",
    "R11-Newspaper-Archive",
    "R12-Inn-Parlour",
    "R13-Inn-Guest-Room",
    "R14-Central-Hill-Square",
    "R15-Municipal-Archive-Desk",
    "R16-Survey-Map-Room",
    "R17-Old-Deeds-Vault",
  ];
  const clamp = (v, hi = 1) => (v < 0 ? 0 : v > hi ? hi : v);
  // One-shot telegraph cue for P01. Native game pixels; no clock, DOM or random input.
  const register = (() => {
    const frames = 84,
      clamp = (n) => Math.max(0, Math.min(1, n)),
      round = Math.round;
    // One dot is five pixels of feed. Leave a leader, character spaces and a clear trailing margin.
    const marks = ".. -"; // IT, the last word of P01's THAT OUGHT TO DO IT
    function make(room, rgba) {
      if (room !== 3 && room !== 4)
        throw RangeError("No register in this room");
      const bench = room === 4,
        X = bench ? 700 : 1140,
        Y = bench ? 258 : 259;
      const cx = bench ? 183 : 159,
        cy = bench ? 88 : 104,
        rx = bench ? 54 : 46,
        ry = bench ? 62 : 56;
      const exit = bench ? 143 : 120,
        top = bench ? 183 : 191,
        edge = bench ? 264 : 258,
        width = bench ? 24 : 21;
      const night = 0x0e0913,
        umber = 0x4c251e,
        bronze = 0x985121,
        gold = 0xe69a42,
        sun = 0xffcf71,
        shine = 0xfff2bb;
      function rect(x, y, w, h, c) {
        const x0 = X + round(x),
          y0 = Y + round(y);
        for (let j = 0; j < h; j++) {
          let k = 4 * ((j + y0) * 1672 + x0);
          for (let i = 0; i < w; i++) {
            rgba[k++] = c >> 16;
            rgba[k++] = (c >> 8) & 255;
            rgba[k++] = c & 255;
            k++;
          }
        }
      }
      function line(x, y, a, b, w, c) {
        const n = Math.max(
          1,
          Math.ceil(Math.max(Math.abs(b - y), Math.abs(a - x)) / 2),
        );
        for (let j = 0; j <= n; j++)
          rect(
            x + ((a - x) * j) / n - w / 2,
            y + ((b - y) * j) / n - w / 2,
            w,
            w,
            c,
          );
      }
      function bolt(x, y, r) {
        for (let j = -r; j <= r; j++)
          for (let i = -r; i <= r; i++) {
            const d = Math.hypot(i, j);
            if (d <= r)
              rect(
                x + i,
                y + j,
                1,
                1,
                d > r - 1.4
                  ? night
                  : d < r * 0.4
                    ? umber
                    : i + j < -r * 0.55
                      ? shine
                      : i + j > r * 0.47
                        ? bronze
                        : gold,
              );
          }
        rect(x - 2, y - 2, 2, 2, shine);
      }
      // Lay the blank strip between the flanges, on the LEFT tangent of the roll.
      // Only the outer edge of the back flange is visible through the bent paper.
      function reel(turn) {
        for (let v = -ry - 2; v <= ry + 2; v += 2)
          for (let u = -rx - 2; u <= rx + 26; u += 2) {
            const r = Math.hypot(u / rx, v / ry) * ry,
              a = Math.atan2(v / ry, u / rx),
              light = -Math.sin(a + 0.67),
              rim = Math.hypot((u - 22) / rx, v / ry) * ry;
            let c = r <= ry ? (v < 0 ? 0x48261c : 0x32171a) : undefined;
            if (rim <= ry + 1)
              c =
                rim > ry - 2
                  ? night
                  : rim > ry - 5
                    ? light > 0.34
                      ? gold
                      : bronze
                    : rim > ry - 8
                      ? umber
                      : 0x16111a;
            const paper = Math.hypot((u - 17) / rx, v / ry) * ry;
            if (paper < ry - 6)
              c =
                paper < 14
                  ? umber
                  : paper % (bench ? 6 : 5) < 1.6
                    ? 0xaf7141
                    : v < -18
                      ? 0xffefc7
                      : v < 12
                        ? 0xfdd693
                        : 0xd79c5c;
            if (c !== undefined) rect(cx + u, cy + v, 2, 2, c);
          }
        const tx = cx + 4 - ((ry - 7) * rx) / ry;
        for (let y = cy - 2; y < top + 2; y++) {
          const u = clamp((y - cy) / (top - 13 - cy)),
            left = round(tx + (exit - width / 2 - tx) * u);
          rect(left - 2, y, width + 4, 1, night);
          rect(
            left,
            y,
            width,
            1,
            y < cy + 38 ? 0xe1ab6c : y < top - 24 ? 0xffe2aa : 0xde9e56,
          );
          rect(left, y, 2, 1, 0xffedbd);
          rect(left + width - 3, y, 3, 1, 0xc08143);
        }
        // Raised brass: light stays fixed in the room while the six spokes turn.
        for (let v = -ry - 2; v <= ry + 2; v += 2)
          for (let u = -rx - 2; u <= rx + 2; u += 2) {
            const r = Math.hypot(u / rx, v / ry) * ry,
              a = Math.atan2(v / ry, u / rx),
              lit = -Math.sin(a + 0.78),
              s = (Math.sin(3 * (a - turn)) * r) / 3;
            let c;
            if (r > ry + 1) continue;
            if (r > ry - 7)
              c =
                r > ry - 1
                  ? lit > 0.4
                    ? shine
                    : night
                  : r > ry - 3
                    ? lit > 0.3
                      ? sun
                      : lit > -0.3
                        ? gold
                        : bronze
                    : r > ry - 5
                      ? lit > -0.4
                        ? gold
                        : bronze
                      : lit < -0.1
                        ? sun
                        : umber;
            else if (Math.abs(s) < 5.4)
              c =
                Math.abs(s) > 4
                  ? umber
                  : s < -2.1
                    ? sun
                    : s > 2
                      ? bronze
                      : lit > -0.4
                        ? gold
                        : 0xd38435;
            else if (Math.abs(s) < 7) c = 0x5c331e;
            else if (r > ry - 10) c = 0x66361d;
            if (c !== undefined) rect(cx + u, cy + v, 2, 2, c);
          }
        bolt(cx, cy, 16);
        bolt(cx - 2, cy - 1, 10);
        rect(cx - 5, cy - 2, 7, 3, night);
        // A single balancing rivet makes the direction readable between successive spokes.
        bolt(cx + (rx - 4) * Math.cos(turn), cy + (ry - 4) * Math.sin(turn), 4);
      }
      function guide(x, y, w) {
        rect(x - 5, y - 6, w + 10, 13, night);
        [umber, gold, shine, sun, gold, bronze, umber].forEach((c, i) =>
          rect(x, y + i - 4, w, i === 6 ? 2 : 1, c),
        );
        bolt(x - 1, y, 6);
        bolt(x + w, y, 6);
      }
      function lead(t) {
        const pull = clamp((t - 4) / 7),
          drop = clamp((t - 11) / 6),
          x = bench ? 231 : 209,
          y = bench ? 208 : 213;
        const px = round(x + pull * 38 - drop * 7),
          py = round(
            y + drop * ((bench ? 252 : 248) - y) - Math.sin(drop * Math.PI) * 5,
          );
        const right = bench ? 302 : 287;
        const path = [
          [px + 19, py],
          [px + 28, py + 2],
          [px + 34, py + 7],
          [px + 38, py + 16],
          [right - 3, py + 32],
          [right, 294],
          [right - 3, 338],
          [right - 2, 382],
          [right + 2, 416],
          [right + 2, 463],
          [right - 5, 505],
          [right - 14, 564],
          [right - 16, 615],
          [right - 13, 678],
          [right - 13, H - Y - 4],
        ];
        // The flexible lead drops to the counter; keep the two test sockets unobstructed.

        for (const [w, c] of [
          [8, 0x07060e],
          [4, 0x392231],
          [2, 0x794839],
        ])
          for (let j = 1; j < path.length; j++) {
            const [a, b] = path[j - 1],
              [d, e] = path[j];
            line(a, b, d, e, w, c);
          }
        bolt(x, y, 11);
        rect(x - 5, y - 5, 11, 11, night);
        rect(x - 4, y - 4, 9, 2, 0x442027);
        rect(px - 18, py - 3, 20, 6, night);
        rect(px - 17, py - 2, 16, 4, bronze);
        rect(px - 17, py - 2, 16, 2, sun);
        rect(px - 3, py - 9, 23, 18, night);
        rect(px, py - 7, 16, 13, 0x35202a);
        rect(px, py - 6, 15, 2, 0x90604a);
        for (const i of [-1, 12]) {
          rect(px + i, py - 8, 5, 16, bronze);
          rect(px + i, py - 7, 4, 5, sun);
          rect(px + i, py - 7, 2, 2, shine);
        }
      }
      const pattern = [];
      for (const mark of marks) {
        for (let j = 0; j < (mark === "-" ? 3 : 1); j++)
          pattern.push(mark !== " ");
        pattern.push(false);
      }
      function draw(f, wind = 0) {
        f = Math.min(frames, Math.max(0, Math.floor(f)));
        const feed = 2 * round(64 * clamp((f - 24) / 54)),
          ink = (n) => n >= 0 && pattern[Math.floor(n / 5)];
        const active = f > 24 && f < 79,
          press = active && ink(feed - 12) ? 3 : 0;
        reel(0.41 - feed / (ry - 7));
        guide(exit - 13, top - 12, 26);
        const len = 31 + feed,
          cut = top + len;
        function pos(y) {
          const hang = Math.max(0, y - edge);
          return (
            exit -
            round(width / 2) -
            round(
              Math.min(12, (y - top) * 0.22) +
                clamp((y - edge + 8) / 12) * 9 +
                hang * 0.048 +
                2.8 * Math.sin(hang * 0.062),
            ) +
            round(
              (wind +
                2 * Math.sin((y - edge) * 0.058 + f * 0.22) * Number(active)) *
                (hang / 110) ** 2,
            )
          );
        }
        for (let y = top; y < cut; y++) {
          const k = pos(y);
          rect(k + 3, y + 4, width + 1, 1, 0x1c101a);
        }
        for (let y = top; y < cut; y++) {
          const k = pos(y),
            dy = y - edge;
          rect(k - 1, y, width + 2, 1, 0x74361c);
          rect(
            k,
            y,
            width,
            1,
            dy > 2
              ? dy < 7
                ? 0xd59b60
                : dy > 56
                  ? 0xf4ca8e
                  : 0xe6b578
              : dy >= -7
                ? 0xffe3a8
                : y < top + 7
                  ? 0xcd8645
                  : 0xffda96,
          );
          rect(k, y, 2, 1, 0xffeab4);
          if (y === top + 14 || dy === -4 || dy === 7 || dy === 56)
            rect(k + 2, y, width - 4, 1, 0xffedbd);
          rect(k + width - 2, y, 2, 1, 0xd68e4d);
          if (ink(feed - (y - top) - 12))
            rect(k + Math.floor(width / 2) - 2, y, 4, 1, 0x331b20);
          if (y % 9 === 0 && y > top + 6) rect(k + 4, y, 2, 1, 0xb27350);
        }
        // Striker pivots against the tape just before it leaves the output slot.
        const ax = exit + 37;
        line(ax, top + 1, exit, top - 5 + press, 7, night);
        line(ax, top, exit, top - 6 + press, 4, bronze);
        line(ax, top - 2, exit, top - 8 + press, 2, sun);
        rect(exit - 3, top - 5 + press, 6, 6, night);
        rect(exit - 2, top - 6 + press, 4, 3, gold);
        bolt(ax, top, 7);
        lead(f);
      }
      return draw;
    }
    return { frames, make };
  })();

  function create(room, base) {
    if (base.length !== W * H * 4 || !names[room - 1])
      throw Error("Expected an original R01–R17 RGBA background.");
    const frame = new Uint8ClampedArray(base);
    let seed = 12927 + room;
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const at = (x, y) => 4 * (x + W * y);
    const mix = (k, r, g, b, a) => {
      frame[k] += (r - frame[k]) * a;
      frame[k + 1] += (g - frame[k + 1]) * a;
      frame[k + 2] += (b - frame[k + 2]) * a;
    };
    const blocks = (x, y, w, h, r, g, b, a) => {
      for (let j = y; j < y + h; j++)
        for (let i = x; i < x + w; i++) mix(at(i, j), r, g, b, a);
    };
    const lights = [],
      water = [],
      snow = [],
      fire = [],
      details = [];
    function light(x, y, rx, ry, r, g, b, fn, select = () => true) {
      const cells = [];
      for (let j = Math.max(0, y - ry); j <= Math.min(H - 1, y + ry); j++)
        for (let i = Math.max(0, x - rx); i <= Math.min(W - 1, x + rx); i++) {
          const q = 1 - ((i - x) / rx) ** 2 - ((j - y) / ry) ** 2;
          if (q > 0 && select(i, j))
            cells.push(at(i, j), Math.round(32 * q * q) / 32);
        }
      lights.push((t) => {
        let v = fn(t);
        for (let i = 0; i < cells.length; i += 2) {
          const k = cells[i],
            m = cells[i + 1] * v;
          frame[k] += r * m;
          frame[k + 1] += g * m;
          frame[k + 2] += b * m;
        }
      });
    }
    function sea(x0, y0, x1, y1, check, strength) {
      const pts = [];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (!check(x, y)) continue;
          let k = at(x, y);
          if (base[k] > 125 && base[k + 2] > base[k + 1] + 15) continue;
          const d = (y - y0) / (y1 - y0),
            edge = clamp(Math.min(y - y0, y1 - y) / 6);
          pts.push(x, y, k, edge * (0.55 + d * 0.6) * strength);
        }
      water.push((t) => {
        for (let i = 0; i < pts.length; i += 4) {
          let x = pts[i],
            y = pts[i + 1],
            k = pts[i + 2],
            a = pts[i + 3],
            px = floor(x / 12),
            py = floor(y / 3);
          const s =
            sin(t * 4 + py * 1.63 + px * 0.33) +
            0.63 * sin(7 * t - py * 0.74 + px * 0.51) +
            0.46 * sin(2 * t - px * 0.94 + py * 0.25);
          const dx = 3 * Math.round(1.5 * s * a),
            dy = 2 * Math.round(0.7 * a * sin(5 * t + px * 0.42 + py * 0.51));
          const src = k + 4 * (dx + W * dy);
          const bright = base[k] > base[k + 2] + 12;
          if (!check(x + dx, y + dy)) continue;
          let q = clamp(a * 1.18);
          mix(k, base[src], base[src + 1], base[src + 2], q);
          let l = Math.round(5 * s) * a;
          if (bright || frame[k] > frame[k + 2] + 25) {
            frame[k] += l * 3.5;
            frame[k + 1] += l * 2;
            frame[k + 2] += l * 0.4;
          } else {
            frame[k] += l * 0.69;
            frame[k + 1] += l;
            frame[k + 2] += l * 1.1;
          }
        }
      });
    }
    function flakes(x, y, w, h, count, mask, opacity) {
      for (let i = 0; i < count; i++) {
        const a = rand(),
          b = rand(),
          p = rand() * TAU,
          depth = rand(),
          size = depth > 0.9 ? 5 : depth > 0.55 ? 4 : depth > 0.22 ? 3 : 2;
        const turns = Math.round((12 * (38 + depth * 60)) / h) || 1;
        snow.push((t) => {
          let v = (a + (t * turns) / TAU) % 1;
          const yy = y + floor(h * v),
            xx =
              x +
              floor(
                ((b +
                  v * 0.17 +
                  (sin(p + t * 2) * 11 +
                    sin(t * 4 + p * 2) * 3 +
                    9 * sin(6 * v + p)) /
                    w +
                  1) %
                  1) *
                  w,
              );
          let amp =
            opacity *
            (0.38 + depth * 0.55) *
            (0.83 + 0.17 * cos(p + 3 * t)) *
            clamp(Math.min(v, 1 - v) * 24) *
            clamp(Math.min(xx - x, x + w - xx) / 12);
          for (let j = yy; j < yy + size; j++)
            for (let k = xx; k < xx + size; k++) {
              if (mask(k, j)) mix(at(k, j), 219, 239, 255, amp);
            }
        });
      }
    }
    const flick = (t) =>
      0.44 * sin(t * 5) +
      0.24 * sin(t * 17 + 0.3) +
      0.22 * sin(t * 26 + 1) +
      0.12 * sin(t * 41 - 1);
    if (room === 1) {
      const bay = (x, y) =>
        x > Math.max(352, 389 - (y - 510) * 0.23) &&
        x < 1198 &&
        !(x < 492 && y > 594 + 0.57 * (x - 350)) &&
        !(x > 469 && x < 556 && y > 635) &&
        !(x > 637 && x < 714 && y > 620) &&
        !(x > 1074 && x < 1151 && y > 617);
      sea(349, 520, 1197, 700, bay, 1);
      light(
        1500,
        432,
        100,
        106,
        21,
        15,
        5,
        (t) => 0.22 * sin(t * 7) + 0.28 * flick(t),
      );
      light(
        1420,
        773,
        230,
        55,
        17,
        11,
        3,
        (t) => 0.22 * sin(t * 7) + 0.28 * flick(t),
      );
      light(1410, 541, 62, 48, 27, 19, 7, (t) => flick(t + 0.65));
      light(80, 404, 99, 63, 22, 13, 6, (t) => flick(t + 3));
      flakes(0, 0, W, H, 280, () => true, 0.71);
      flakes(0, 0, W, 800, 270, (x, y) => y < 706 && x > 397 && x < 1270, 0.46);
    } else if (room === 2) {
      const pane = (x, y) =>
        x >= 272 &&
        x < 733 &&
        y > 123 &&
        y < 414 &&
        ![361, 453, 554, 647].some((n) => Math.abs(x - n) < 6) &&
        Math.abs(y - 206) > 6 &&
        Math.abs(y - 307) > 6 &&
        !(x < 505 && x > 338 && y > 350 && base[at(x, y) + 2] < 109);
      const door = (x, y) =>
        x > 1543 &&
        x < 1630 &&
        y > 202 &&
        y < 670 &&
        !(y < 257 && x > 1574) &&
        !(x > 1571 && x < 1610 && y < 302);
      sea(
        557,
        328,
        731,
        399,
        (x, y) => pane(x, y) && !(x >= 680 && x <= 711 && y > 334),
        0.55,
      );
      sea(
        1546,
        419,
        1628,
        514,
        (x, y) => door(x, y) && !(x > 1582 && x < 1616 && y > 460),
        0.56,
      );
      flakes(270, 114, 464, 302, 122, pane, 0.94);
      flakes(1539, 196, 97, 497, 49, door, 0.94);
      for (let y = 544; y <= 610; y++)
        for (let x = 120; x < 199; x++) {
          const k = at(x, y);
          if (
            base[k] > 87 &&
            base[k] > base[k + 2] * 1.45 &&
            [
              [121, 130],
              [137, 146],
              [154, 164],
              [172, 180],
              [189, 196],
            ].some(([a, b]) => x >= a && x <= b)
          )
            fire.push([k, x, y]);
        }
      light(160, 581, 115, 113, 29, 13, 4, (t) => flame(t));
      light(180, 768, 145, 51, 18, 9, 2, (t) => flame(t) * 0.83);
      light(434, 809, 179, 76, 13, 7, 3, (t) => flame(t) * 0.7);
      light(1590, 279, 51, 60, 20, 13, 4, (t) => flick(t + 0.2) * 0.8);
    } else if (room === 3) {
      // Glass only: traced inside the painted glazing bars, which lean with the
      // perspective. The arch covers the top left corner of the street window.
      const pane = (x, y) =>
        ((x >= 210 && x < 257) ||
          (x >= 274 && x < 401) ||
          (x >= 415 && x < 539) ||
          (x >= 551 && x < 562)) &&
        (x >= 234 || y > 125) &&
        y > 31 + Math.max(0, x - 273) * 0.32 &&
        y < 502 - (x - 209) * 0.058 &&
        Math.abs(y - 274 - (x - 209) * 0.14) > 11;
      const side = (x, y) =>
        // Four panes in the door,
        (((x >= 35 && x < 71) || (x >= 83 && x < 122)) &&
          y > 217 + (x - 34) * 0.2 &&
          y < 508 - (x - 34) * 0.04 &&
          Math.abs(y - 358 - (x - 34) * 0.08) > 9) ||
        // and four in the light above it.
        (((x >= 21 && x < 45) ||
          (x >= 54 && x < 81) ||
          (x >= 91 && x < 116) ||
          (x >= 124 && x < 146)) &&
          y > 53 + (x - 20) * 0.4 &&
          y < 118 + (x - 20) * 0.31);
      flakes(206, 0, 366, 514, 166, pane, 0.94);
      flakes(16, 0, 142, 512, 63, side, 0.94);
      light(
        308,
        339,
        56,
        63,
        38,
        24,
        11,
        (t) => 0.5 * flick(t) + 0.24 * sin(3 * t),
      );
      const lamp = (t) =>
        0.48 * sin(t * 2) + 0.17 * sin(7 * t + 0.22) + 0.2 * sin(13 * t + 1);
      light(959, 142, 187, 135, 16, 12, 7, lamp);
      light(957, 509, 160, 36, 19, 12, 5, lamp);
      light(1460, 249, 90, 67, 20, 12, 7, (t) => flick(t + 1.5) * 0.73);
    } else if (room === 4) {
      // Interior: only the four clear panes see weather. The instruments must not
      // appear to react while the room is idle; their readings belong to P01.
      const pane = (x, y) =>
        x >= 1369 &&
        x <= 1624 &&
        y >= 49 &&
        y <= 489 &&
        (x < 1432 || x > 1446) &&
        (y < 254 || y > 267) &&
        !(x >= 1546 && x <= 1572 && y >= 299 && y <= 347);
      flakes(1366, 43, 262, 452, 119, pane, 0.97);
      light(
        1559,
        322,
        43,
        52,
        37,
        23,
        8,
        (t) => 0.62 * flick(t) + 0.19 * sin(4 * t),
      );
      light(94, 302, 90, 244, 25, 15, 6, (t) => flick(t + 1) * 0.54);
      light(161, 817, 205, 43, 17, 10, 4, (t) => flick(t + 1) * 0.45);
      const mains = (t) =>
        0.54 * sin(2 * t) +
        0.23 * sin(7 * t + 0.7) +
        0.13 * sin(19 * t + 1.8) +
        0.08 * sin(34 * t);
      light(507, 396, 123, 107, 22, 15, 5, mains);
      light(
        518,
        516,
        194,
        36,
        26,
        14,
        5,
        mains,
        (x, y) => !(x > 541 && x < 673 && y < 517),
      );
      light(520, 843, 263, 74, 17, 9, 3, mains);
      // Discrete bits of paper dust rise through the cone above the table.
      for (let i = 0; i < 38; i++) {
        const a = rand(),
          ux = rand(),
          phase = rand() * TAU;
        details.push((t) => {
          const u = (a + t / TAU) % 1,
            y = 487 - floor(103 * u);
          const x = floor(412 + ux * 218 + 11 * sin(phase + t * 2) - 22 * u);
          if ((x < 462 && y < 404) || (x > 555 && y < 399)) return;
          const opacity =
            sin(Math.PI * u) ** 2 * (0.38 + 0.21 * cos(phase + 4 * t));
          blocks(x, y, i % 4 === 0 ? 3 : 2, 2, 255, 224, 151, opacity);
        });
      }
    } else if (room === 5) {
      // Cold air, two independent lamps and their broken reflections.
      const street = (t) => 0.58 * flick(t) + 0.28 * sin(3 * t + 0.6);
      const wall = (t) => 0.5 * flick(t + 0.95) + 0.22 * cos(8 * t);
      light(546, 248, 148, 125, 33, 21, 8, wall);
      light(1379, 324, 96, 119, 42, 27, 11, street);
      light(996, 474, 49, 59, 30, 20, 7, (t) => 0.71 * flick(t + 1.4));
      light(1424, 828, 150, 98, 28, 17, 4, street);
      light(513, 811, 226, 77, 28, 17, 4, wall);
      light(
        1508,
        439,
        94,
        100,
        27,
        15,
        5,
        (t) => 0.38 * sin(3 * t) + 0.41 * flick(t + 0.75),
      );
      // Three depths: distant flakes disappear behind the railings; no snow
      // draws on top of the severed wire or its tag.
      flakes(
        765,
        0,
        562,
        738,
        342,
        (x, y) =>
          x > 777 &&
          x < 1316 &&
          y < 736 &&
          !(x > 1130 && y > 523) &&
          !(x > 1200 && x < 1238),
        0.54,
      );
      const open = (x, y) =>
        x >= 0 &&
        x < W &&
        y < H &&
        !(x >= 425 && x <= 657 && y >= 339 && y <= 661);
      flakes(0, 0, W, 779, 318, open, 0.69);
      flakes(0, 0, W, H, 126, open, 0.8);
      // Wisps of pixel smoke shear away from two distant chimney pots.
      function smoke(x, y, wind, phase) {
        for (let i = 0; i < 17; i++) {
          const p = rand() * TAU,
            dx = rand() - 0.5;
          details.push((t) => {
            const v = (phase + i / 17 + (2 * t) / TAU) % 1;
            const cx =
              x +
              floor(v * wind + dx * (11 + v * 26) + v * 7 * sin(t * 3 + v * 4));
            const cy = y - floor(v * 106);
            const size = 2 + floor(v * 6);
            const a = 0.18 * sin(v * Math.PI) ** 2;
            for (let j = -size; j <= size; j++) {
              let half = floor(
                (size - Math.abs(j) * 0.65) * 1.4 + sin(j + p) * 1.6,
              );
              blocks(
                cx - half * 2,
                cy + j * 3,
                half * 4 + 2,
                3,
                190,
                202,
                218,
                a * (1 - Math.abs(j) / (size + 1)),
              );
            }
          });
        }
      }
      smoke(822, 181, 74, 0.17);
      smoke(1093, 305, 44, 0.72);
      // Thaw water falls from the two icicles, then disturbs the puddles.
      function drip(x, top, y, periods, offset, reflect) {
        details.push((t) => {
          const v = ((t * periods) / TAU + offset) % 1;
          const blue = [168, 207, 229],
            gold = [255, 201, 127];
          const dot = (xx, yy, w, h, c, a) => blocks(xx, yy, w, h, ...c, a);
          if (v < 0.27) dot(x - 2, top, 4, 1 + floor(17 * v), blue, 0.84);
          else if (v < 0.43) {
            const u = (v - 0.27) / 0.16;
            const j = top + floor(u * u * (y - top));
            dot(x - 1, j, 3, 6, blue, 0.93);
            dot(x - 1, j - 5, 2, 5, blue, 0.51);
          } else if (v < 0.89) {
            const u = (v - 0.43) / 0.46,
              rx = floor(3 + 35 * u),
              ry = floor(1 + 7 * u);
            for (let i = 0; i < 22; i++) {
              if (i % 5 === 0) continue;
              const a = (i * TAU) / 22;
              dot(
                x + floor(rx * cos(a)),
                y + floor(ry * sin(a)),
                5,
                2,
                i % 3 ? blue : gold,
                0.7 * (1 - u) ** 2,
              );
            }
            if (u < 0.21) {
              const z = u / 0.21;
              for (const dir of [-1, 1])
                dot(
                  x + floor(dir * z * 13),
                  y - floor(38 * z * (1 - z)),
                  3,
                  3,
                  blue,
                  1 - z,
                );
            }
          }
          for (let j = 0; j < 13; j++) {
            const amp = (0.12 + 0.1 * sin(t * 5 + j * 1.8)) * (1 - j / 16);
            dot(
              x + floor(11 * sin(j * 2.3 + t * 2)),
              y + 3 + j * 5,
              7 + ((j * 7) % 17),
              2,
              reflect ? gold : blue,
              amp,
            );
          }
        });
      }
      drip(149, 565, 798, 2, 0.13, false);
      drip(1410, 155, 824, 3, 0.62, true);
    }
    function flame(t) {
      return (
        0.37 * sin(7 * t) +
        0.33 * sin(13 * t + 0.9) +
        0.23 * sin(19 * t) +
        0.12 * sin(43 * t + 1)
      );
    }
    // Batch 03: hospital. All displacements sample the unmodified master, not
    // last frame. Hold the skirting, floor, door frames and evidence in place.
    function hospitalGlass(ward) {
      const bars = ward
        ? [449, 542, 550, 636, 644, 733]
        : [1163, 1247, 1257, 1341, 1352, 1436];
      const horizontal = ward
        ? [158, 237, 248, 353, 363, 503]
        : [158, 234, 243, 348, 358, 500];
      const open = (p, a) =>
        (p >= a[0] && p < a[1]) ||
        (p >= a[2] && p < a[3]) ||
        (p >= a[4] && p < a[5]);
      const glass = (x, y) => open(x, bars) && open(y, horizontal);
      flakes(bars[0], 158, bars[5] - bars[0], 343, 89, glass, 0.74);
      if (ward) sea(450, 364, 731, 403, glass, 0.78);
      else sea(1165, 359, 1435, 390, glass, 0.78);
    }
    // Shift complete two-pixel rows, fixed at the suspension point and feathered
    // out into an empty margin. Pixels are never sampled from the neighbouring prop.
    function sway(x0, y0, x1, y1, travel, inset) {
      details.push((t) => {
        for (let y = y0; y < y1; y += 2) {
          const u = (y - y0) / (y1 - y0),
            move = travel(u, t);
          for (let x = x0; x < x1; x += 2) {
            const dx =
              2 *
              Math.round(0.5 * move * clamp(Math.min(x - x0, x1 - x) / inset));
            if (!dx) continue;
            for (let j = 0; j < 2; j++) {
              const k = at(x, y + j),
                source = k - dx * 4;
              frame.set(base.subarray(source, source + 8), k);
            }
          }
        }
      });
    }
    if (room === 6) {
      hospitalGlass(false);
      const door = (x, y) =>
        x >= 71 &&
        x < 215 &&
        y > 213 &&
        y < 504 &&
        // Behind the glazing bars and the street lantern.
        (x < 117 || x > 127) &&
        (x < 171 || x > 181) &&
        (y < 292 || y > 302) &&
        (y < 394 || y > 403) &&
        !(x < 125 && y > 325 && y < 400);
      flakes(70, 211, 147, 295, 48, door, 0.69);
      const lamp = (t) =>
        0.34 * sin(3 * t) + 0.19 * sin(7 * t + 1.3) + 0.2 * cos(5 * t);
      light(522, 457, 94, 83, 26, 17, 6, lamp);
      light(489, 837, 103, 140, 31, 21, 7, lamp);
      light(104, 367, 49, 58, 24, 13, 4, (t) => 0.54 * flick(t + 1.23));
      light(1383, 294, 17, 16, 50, 27, 4, (t) => 0.7 * cos(3 * t));
      // Cold harbour light slides over the glazing and breaks across tile joins.
      const passing = (t) => sin(2 * t + 0.6) * 0.57 + 0.34 * cos(3 * t);
      light(
        1304,
        852,
        187,
        126,
        28,
        39,
        50,
        passing,
        (x, y) =>
          y >= 740 && x > 1120 && x < 1450 && (x + floor(y * 0.23)) % 113 < 81,
      );
      // Warm risers carry condensation through the far side of the transom.
      for (let j = 0; j < 19; j++) {
        const phase = rand(),
          drift = rand() * TAU;
        details.push((t) => {
          const u = (phase + (3 * t) / TAU) % 1,
            x = 443 + floor(24 * sin(drift + 4 * u + t * 3) + 57 * u),
            y = 205 - floor(81 * u);
          const a = 0.19 * sin(Math.PI * u) ** 2,
            rad = 5 + floor(14 * u);
          for (let b = -rad; b < rad; b += 3) {
            const w = 2 * floor(Math.sqrt(rad * rad - b * b) * 0.86);
            for (let p = -w; p < w; p += 3) {
              let i = x + p,
                k = y + b;
              if (
                k > 137 &&
                k < 216 &&
                i > 437 &&
                i < 551 &&
                !(i >= 460 && i <= 476) &&
                ((i - 626) / 212) ** 2 + ((k - 249) / 110) ** 2 < 0.97
              )
                blocks(i, k, 3, 3, 208, 222, 222, a * (1 - (b / rad) ** 2));
            }
          }
        });
      }
      // Only the free lower left corner lifts; the clip and ruled area are fixed.
      details.push((t) => {
        const lift = Math.round(
          9 * ((1 + sin(2 * t + 0.3)) * 0.5) ** 4 * (0.77 + 0.23 * cos(7 * t)),
        );
        if (!lift) return;
        for (let i = 0; i < 23; i++) {
          const h = Math.round(lift * (1 - i / 23) ** 1.6);
          if (!h) continue;
          const x = 606 + i,
            y = 548;
          for (let j = 0; j < h; j++) {
            const k = at(x, y - j);
            frame.set(base.subarray(at(599, y - j), at(599, y - j) + 4), k);
            mix(k, 32, 15, 18, 0.48 * (1 - j / h));
          }
          blocks(x, y - h - 1, 1, 2, 153, 81, 35, 0.93);
          blocks(x, y - h - 3, 1, 2, 255, 248, 184, 0.9);
        }
      });
    } else if (room === 7) {
      // Only the unpatched spare cord moves. Give the heavy tip a slower return.
      sway(
        1336,
        297,
        1408,
        561,
        (u, t) =>
          u *
          (10 * sin(4 * t - u * 0.38) +
            4 * sin(7 * t - u * 0.7) +
            3 * cos(t - 0.45)),
        21,
      );
      const ward = (t) => 0.61 * cos(2 * t + 0.2) + 0.28 * sin(3 * t - 0.7);
      const task = (t) => 0.51 * sin(3 * t + 1.2) + 0.28 * cos(8 * t + 0.5);
      const frosted = (x, y) =>
        y > 214 &&
        y < 495 &&
        x >= 342 &&
        x < 607 &&
        !(x >= 423 && x <= 435) &&
        !(x >= 512 && x <= 524);
      light(395, 345, 130, 162, 48, 30, 13, ward, frosted);
      light(465, 316, 54, 55, 28, 18, 7, ward, frosted);
      light(461, 884, 141, 97, 30, 17, 5, ward);
      light(799, 469, 105, 79, 31, 19, 7, task, (x, y) => x < 802 || y > 542);
      light(781, 845, 127, 114, 32, 18, 5, task);
      light(
        1557,
        312,
        80,
        114,
        26,
        19,
        9,
        (t) => 0.43 * sin(3 * t + 1.5) + 0.29 * cos(2 * t),
      );
      light(
        1576,
        677,
        92,
        195,
        17,
        27,
        47,
        (t) => 0.55 * cos(t + 0.78) + 0.34 * sin(4 * t),
        (x, y) => x >= 1480 && y > 549 && y % 12 < 9,
      );
      // Central heating shimmer above the iron radiator; mullions stay fixed.
      details.push((t) => {
        for (let y = 529; y < 569; y += 2)
          for (let x = 372; x < 575; x += 2) {
            const dx =
              2 *
              Math.round(
                0.75 *
                  sin(t * 6 + y * 0.23 + x * 0.05) *
                  sin((y - 529) * 0.078),
              );
            if (!dx || x < 402 || x > 554) continue;
            const k = at(x, y),
              src = k + dx * 4;
            frame.set(base.subarray(src, src + 8), k);
          }
      });
    } else if (room === 8) {
      hospitalGlass(true);
      flakes(
        1249,
        286,
        110,
        176,
        22,
        (x, y) =>
          x > 1248 &&
          x < 1358 &&
          y < 463 &&
          Math.abs(y - 347) > 4 &&
          Math.abs(y - 411) > 4 &&
          Math.abs(x - 1284) > 4 &&
          Math.abs(x - 1323) > 4,
        0.51,
      );
      // Curtain rings stay pinned. The hem follows a draught a little later.
      sway(
        1436,
        247,
        1598,
        713,
        (u, t) => {
          const puff =
            sin(2 * t - 1.5 * u + 0.6) +
            0.47 * sin(5 * t - 1.9 * u) +
            0.19 * cos(9 * t - 2 * u);
          return u ** 1.55 * (15 * puff - 4);
        },
        40,
      );
      const lamp = (t) =>
        0.34 * cos(4 * t + 0.56) + 0.32 * sin(7 * t) + 0.12 * cos(12 * t);
      light(931, 478, 100, 49, 31, 18, 5, lamp);
      light(870, 837, 139, 110, 29, 17, 4, lamp);
      light(
        259,
        849,
        90,
        125,
        37,
        24,
        10,
        (t) => 0.41 * sin(5 * t + 1.2) + 0.33 * cos(9 * t),
      );
      // A cloud interrupts the window reflection. Its shape follows the
      // diagonal across each course of glazed tiles, never the desk or sketch.
      details.push((t) => {
        const shift = 530 + 401 * sin(t),
          depth = 0.39 * (1 + cos(t));
        for (let y = 738; y < 940; y += 3) {
          const lean = (y - 740) * 0.45,
            mid = shift - lean;
          for (
            let x = Math.max(14, floor(mid) - 221);
            x < Math.min(1165, mid + 222);
            x += 3
          ) {
            const k = at(x, y),
              glint = clamp((base[k + 2] - base[k] + 39) / 56);
            const d = (x - mid) / 222;
            blocks(
              x,
              y,
              3,
              3,
              15,
              27,
              50,
              (1 - d * d) ** 2 * depth * (0.42 + 0.58 * glint),
            );
          }
        }
      });
    }

    // Clock and newspaper house. Rebuild the moving components in small
    // isolated patches: the original image remains the exact reduced-motion still.
    function wheel(cx,cy,radius,hub,teeth,phase,angle,foreground){
      const iron=teeth>0,border=iron?radius-16:radius,grid=[];
      // Cache polar coordinates, the stationary rim and the frame occlusions once.
      for(let v=-radius-2;v<=radius+2;v+=2)
        for(let u=-radius-2;u<=radius+2;u+=2){
          const x=cx+u,y=cy+v,d=Math.hypot(u,v);
          if(d<hub||d>radius||foreground(x,y))continue;
          const a=Math.atan2(v,u),k=at(x,y);
          let back;
          if(iron){
            // Shadowed wall boards visible in the tooth gaps.
            back=(x%51<9)?0x090719:y%22<3?0x241729:0x151124;
          }else{
            // The press frame and its central standard are behind the spokes.
            back=Math.abs(u)<13?(u< -7?0x5a372a:u>6?0x100e19:0x372322):
             (Math.abs(v-28)<8||Math.abs(v+58)<7)?0x302125:
             (x%46<6||x%54<4)?0x100d18:(y%26<4)?0x291b21:0x191523;
          }
          grid.push([k,d,a,back,Math.round(6*(-u-v)/radius)]);
        }
      return t=>{
        const rot=angle(t)+phase;
        for(const [start,d,a,back,shine] of grid){
          const theta=a-rot;
          const side=Math.asin(sin(theta*3))/3*d;
          const width=(iron?4.2:3.7)+(iron?radius*.025:1.7)*(1-d/border);
          const brass=iron?0xc67729:0x98522e,shadow=iron?0x65301b:0x4a261f,
                glint=iron?0xffd36a:0xe5a059,ink=0x110b16;
          let colour=back;
          if(Math.abs(side)<width+2.6)
            colour=Math.abs(side)>width?ink:side<-width+1.9?glint:side>width-1.8?shadow:brass;
          if(iron){
            // A 36 : 18 pair. Six teeth per wheel pass the contact over a full cycle.
            const tip=Math.abs(Math.sin(theta*teeth/2))*d*2/teeth;
            if(d>=border-4&&d<border+6)
              colour=d<border-2?ink:d<border?glint:d<border+3?brass:shadow;
            if(d>=border+4&&tip<4.2)colour=tip<2.9?(d>radius-3?glint:brass):shadow;
          }
          const add=colour===back?0:shine*3+((start*13%109)%13)-6;
          for(let j=0;j<2;j++)for(let i=0;i<2;i++){
            const k=start+4*(j*W+i);
            frame[k]=(colour>>16)+add;
            frame[k+1]=((colour>>8)&255)+add*.75;
            frame[k+2]=(colour&255)+add*.38;
          }
        }
      };
    }
    function glowOnFloor(x,y,w,h,fn){
      light(x,y,w,h,39,22,8,fn,(xx,yy)=>yy%13<10);
    }
    if(room===9){
      const outside=(x,y)=>x>=155&&x<213&&y>=310&&y<456&&Math.abs(y-355)>4&&Math.abs(x-188)>3&&y<350+Math.sqrt(Math.max(0,53**2-(x-160)**2))+55;
      flakes(151,300,70,163,24,outside,.68);
      // Snow only in the translucent sectors, never on the metal hands or numerals.
      const glass=(x,y)=>{
        const k=at(x,y),d=Math.hypot(x-553,y-369);
        if (x>=436&&x<721&&y>=249&&y<402)return false;return d>47&&d<247&&base[k+2]>139&&Math.abs(x-554)>5&&Math.abs(y-374)>5;
      };
      flakes(294,134,514,466,150,glass,.54);
      sea(457,497,535,525,glass,.66);
      const beat=t=>6*t; // one complete tick / tock every two seconds
      const step=t=>{const n=beat(t)/Math.PI,i=floor(n),u=clamp((n-i-.36)*4);return i+u*u*(3-2*u)};
      const advance=t=>TAU*step(t)/72;
      const large=wheel(963,316,104,29,36,-.48,advance,(x,y)=>
        (x>=1032&&x<=1058)||(y<286&&x>1020)||(y<238&&x>998)||
        (x<944&&y>315&&Math.abs(x-(949-.58*(y-315)))<13)||
        (x<936&&y>377)||(x<931&&y>413)||Math.hypot(x-1011,y-428)<57);
      const small=wheel(1011,428,59,18,18,-.54,t=>-2*advance(t),()=>false);
      // Construct a clean recess from adjacent rows of the same woodwork.
      // Only the narrow rod, its collar and the brass bob move, pivoting at y=163.
      const cx=1145,cy=163,rest=new Uint8ClampedArray(base),rows=[];
  for(let y=163;y<=607;y++){
    let r=y<441?10:y<=468?19:y<584?Math.max(17,Math.ceil(Math.sqrt(Math.max(0,58**2-(y-526)**2)))+1):y<595?14:7;
    rows[y]=r;
    for(let x=cx-r;x<=cx+r;x++){
      const k=at(x,y),q=at(y>=468&&y<585?1072+x%10:(x<cx?1114:1165)+x%7,y);
      rest.set(base.subarray(q,q+4),k);
    }
  }
  const tickLamp=t=>flick(t)*.94+.1*cos(3*t);
      light(1583,472,94,92,39,23,6,tickLamp,(x,y)=>x>1510);
      glowOnFloor(1320,838,180,97,tickLamp);
      light(175,213,88,81,37,23,7,t=>.3*sin(7*t)+.43*sin(13*t));
      details.push(t=>{
        const swing=sin(beat(t)),angle=.073*swing;
        // Inverse sampling avoids holes or double images at the limits of travel.
  const s=sin(angle),c=cos(angle);
  for(let y=163;y<611;y++){
    const half=y<439?50:98;
    for(let x=cx-half;x<=cx+half;x++){
      if(y>=487&&x>=Math.max(1199,1277-(y-487)*.82))continue;
      const dx=x-cx,dy=y-cy,xx=Math.round(dx*c-dy*s),yy=cy+Math.round(dx*s+dy*c);
      const moving=Math.abs(xx)<=rows[yy];
      if(!moving&&Math.abs(dx)>(rows[y]||0)||yy<cy||(!moving&&y>607))continue;
      const p=at(x,y),k=moving?at(cx+xx,yy):p;
      const source=moving?base:rest;
      frame.set(source.subarray(k,k+4),p);
      if(moving&&yy>470&&yy<581&&Math.abs(xx+21+18*swing)<7){
        frame[p]+=22;frame[p+1]+=16;frame[p+2]+=9;
      }
    }
  }
  large(t);small(t);
        // Alternating pallets on the escape wheel, attached to the fixed pivot.
        for(let n=0;n<36;n++){
          const y=274-n, x=1027+Math.round(6*swing*n/36);
          blocks(x,y,8,1,40,22,25,1);
          blocks(x+2,y,3,1,247,176,70,1);
        }
        // The moving vane casts a long soft-edged shadow across the clock light.
        for(let y=717;y<914;y+=3){
          const centre=Math.round(580-(y-717)*1.38+89*swing);
          for(let x=centre-58;x<centre+58;x+=3){
            const k=at(x,y),mask=clamp((base[k+2]-base[k]+12)/90)*clamp((914-y)/25)*clamp((y-717)/15);
            if(mask)blocks(x,y,3,3,16,18,42,.51*mask*(1-((x-centre)/59)**2));
          }
        }
      });
    }

    if(room===10){
      const pane=(x,y)=>x>215&&x<571&&y>127&&y<515&&[286,360,435,501].every(a=>Math.abs(x-a)>5)&&[207,289,379,470].every(a=>Math.abs(y-a)>5)&&y<548-.12*x;
      flakes(212,125,362,395,124,pane,.78);
      const door=(x,y)=>x>=56&&x<137&&y>299+(x-54)*.25&&y<431&&Math.abs(x-82)>4&&Math.abs(x-111)>4&&Math.abs(y-356-(x-50)*.15)>5&&Math.abs(y-401-(x-50)*.07)>5;
      flakes(55,297,83,135,14,door,.68);
      const turn=t=>4*t+.034*sin(8*t),rim=wheel(1232,382,91,23,0,-.48,turn,()=>false);
      // The top pins stay fixed. Only the hanging proof's bottom half curls.
      sway(757,375,877,469,(u,t)=>-u*u*(6+5*sin(8*t-2*u)+3*sin(3*t-3*u)+3*cos(12*t-5*u)),17);
      details.push(t=>{
        rim(t);
        // Feed newsprint under the roller in short pulls, not over the brass rail.
        const cycle=(turn(t)*2/TAU+1)%1,travel=25*(cycle-sin(cycle*TAU)/TAU);
        for(let y=398;y<424;y++){
          const left=1009-Math.round((y-398)*1.16),right=left+75;
          for(let x=left;x<right;x++){
            const sy=398+(y-398+Math.round(travel))%26;
            const sx=x+Math.round(1.16*(y-sy));
            const k=at(x,y),from=at(sx,sy);
            if(base[k]>108&&base[from]>95){
              const w=clamp(Math.min(x-left,right-x,y-397,424-y)/3);
              mix(k,base[from],base[from+1],base[from+2],w);
            }
          }
        }
        // Piston arm attached to the upper linkage.
        const dip=Math.round(5*(1-cos(2*turn(t))));
        for(let y=344;y<360+dip;y++)
          for(let x=967;x<980;x++){
            const p=at(x,y),q=at(x,344+(y-344)%9);
            frame.set(base.subarray(q,q+4),p);
          }
        blocks(963,355+dip,21,4,12,10,21,1);
        blocks(965,355+dip,16,2,212,133,46,1);
      });
      const press=t=>.43*sin(8*t-.5)+.29*cos(t*3)+.21*flick(t);
      light(1029,256,128,120,32,16,6,press);
      light(511,360,52,53,40,24,9,flick);
      light(1560,383,93,129,38,22,7,t=>.41*cos(3*t)+.23*sin(7*t));
      light(1093,503,95,48,25,18,8,t=>.43*flick(t)+.32*sin(5*t));
      glowOnFloor(1098,849,127,78,t=>.38*flick(t)+.27*sin(5*t));
      glowOnFloor(1542,806,72,63,t=>.37*cos(3*t)+.21*sin(7*t));
    }
    if(room===11){
      // Inset edges of the seven lights at y=30 and y=132. Clip each flake
      // pixel, including its trailing edge, before it reaches wood or masonry.
      const glass=[
        [503,592,545,632], [619,710,655,736], [729,819,756,843],
        [843,936,872,952], [964,1051,982,1066], [1078,1161,1093,1153],
        [1184,1266,1174,1242]
      ];
      const pane=(x,y)=>{
        if(y<30||y>=133)return false;
        const f=(y-30)/102,k=at(x,y);
        return base[k+2]>base[k]+20&&glass.some(([a,b,c,d])=>
          x>=a+(c-a)*f&&x<b+(d-b)*f);
      };
      flakes(484,0,795,138,91,pane,.61);
      const cloud=t=>.57*cos(t+.9)+.27*sin(2*t+1)+.15*cos(5*t);
      light(884,45,449,171,32,27,14,cloud,pane);
      const bars=[[539,636],[656,745],[758,847],[868,945]];
      details.push(t=>{
        // Cloud shadow runs across each separate shaft, not over the entire room.
        for(const [a,b] of bars){
          for(let y=156;y<525;y+=3){
            const dx=floor((y-156)*.687),fade=clamp((525-y)/92)*clamp((y-156)/42);
            for(let x=a;x<b;x+=3){
              const strength=fade*clamp(Math.min(x-a,b-x)/13);
              const l=cloud(t)+.25*sin(t*2+x*.012);
              const k=at(x-dx,y);
              if(l<0)blocks(x-dx,y,3,3,11,12,27,-.29*strength*l);
              else blocks(x-dx,y,3,3,150,199,255,.23*l*strength*clamp((base[k+2]+36)/110));
            }
          }
        }
        // Cool pools on the parquet below the table; avoid its cross brace.
        for(let y=742;y<896;y+=3){
          const slide=floor((y-741)*.67);
          for(let x=150;x<891;x+=3){
            const i=x-slide,k=at(i,y);
            const m=clamp((base[k+2]-base[k]+4)/68)*clamp((896-y)/32);
            if(m>0)blocks(i,y,3,3,13,13,37,m*(.19-.18*cloud(t)));
          }
        }
      });
      const lamp=t=>.32*cos(3*t)+.18*sin(7*t)+.22*flick(t);
      light(1084,501,129,69,26,17,6,lamp,(x,y)=>y<541);
      light(125,155,88,87,38,20,5,t=>.75*flick(t));
      glowOnFloor(1089,852,112,88,lamp);
      glowOnFloor(146,820,101,85,t=>.76*flick(t));
    }

    // R12. Work back from the flame painted on the master. Pinned at the coal
    // bed and under the log, three columns draw air at different rates.
    if (room === 12) {
      const firelight=t=>.63*flick(t)+.27*sin(11*t+1.5)+.13*sin(25*t);
      const pane=(x,y)=>x>397&&x<652&&y>139&&y<494&&
        Math.abs(x-476)>5&&Math.abs(x-560)>5&&
        ![219,308,398].some(c=>Math.abs(y-c)<6)&&
        x<632+Math.max(0,y-163)*.104&&x>426-Math.max(0,y-167)*.075&&
        (y<454||x>549)&&base[at(x,y)+2]>base[at(x,y)]+22;
      flakes(396,133,260,365,90,pane,.75);
      sea(401,400,650,437,pane,.74);
      light(1056,610,270,228,54,33,11,firelight,(x,y)=>!(x>=1174&&x<=1235&&y>=619&&y<=636));
      light(1062,754,225,42,69,44,14,firelight);
      light(1062,837,315,130,37,17,5,firelight);
      light(1285,657,55,48,71,53,24,t=>.75*firelight(t)+.24*sin(23*t));
      light(661,579,27,20,67,49,23,t=>firelight(t-.06));
      light(608,623,80,93,42,21,7,firelight);
      light(1331,277,77,100,39,26,6,t=>.6*flick(t+.83));
      details.push(t=>{
        for(let y=476;y<638;y+=2){
          const rise=clamp((636-y)/88)*clamp((y-476)/21);
          for(let x=986;x<1142;x+=2){
            const edge=clamp(Math.min(x-986,1142-x)/20)*rise;
            if(!edge) continue;
            // Preserve the sloping front log, its highlights and the grate.
            if(x>=997&&x<1121&&y>632-(x-997)*.205)continue;
            const u=floor(x/5),v=floor(y/3);
            const sway=sin(12*t+v*.21+u*.27)+.53*sin(25*t+u*.63+v*.13);
            const lift=sin(13*t+u*.32-v*.09)+.66*sin(18*t-u*.48+v*.11)+.43*cos(29*t+u*.77);
            const dx=2*Math.round(edge*3.1*sway),
              dy=2*Math.round(edge*6.9*lift);
            for(let j=y;j<y+2;j++)for(let i=x;i<x+2;i++){
              const k=at(i,j),q=at(i+dx,j+dy);
              if(base[k]<76&&base[q]<76)continue;
              mix(k,base[q],base[q+1],base[q+2],1);
            }
          }
        }
        // Warm vapour comes from the copper spout, not the lid or the fire.
        // Successive curls narrow at the mouth, spread and vanish below the shelf.
        for(let i=0;i<33;i++){
          const v=(i/33+t*5/TAU)%1,age=v*TAU;
          const draft=sin(3*t-1.58*age)+.51*sin(7*t-1.84*age);
          const x=1187-31*v+v*(15*draft+6*cos(5*t-2*age));
          const y=614-123*v+2*sin(age*2+t*5);
          const a=.30*(1-v)*(.68+.26*cos(5*t-age)+.22*sin(3*t-2*age));
          const dx=2*floor(x/2),dy=2*floor(y/2),w=4+2*floor(v*5);
          blocks(dx-floor(w/2),dy,w,6,255,231,195,a);
          blocks(dx-floor(w/2)-3,dy-2,w+6,8,255,205,172,a*.36);
        }
        // The edge of the nearest pane catches the fire on a separate beat.
        for(let i=0;i<7;i++){
          const a=.29+.25*sin(t*17+i*2)+.14*cos(13*t+i);
          if(a>0)blocks(651+3*i,581-floor(sin(i*2)*5),3,2,255,230,167,a);
        }
      });
    }

    if (room === 13) {
      // A small draught below the closed sash. The upper cloth is tied;
      // just the skirt moves. Leave the bedpost, sill, trim and drawing alone.
      const gust = t => Math.pow(.5+.5*cos(2*t-1.7),4)+.62*Math.pow(.5+.5*cos(3*t+.65),6);
      sway(498,459,596,695,(u,t)=>
        u*u*(3+5.3*sin(3*t-3*u)+1.45*sin(7*t-u*5)+
          11*gust(t-.36*u)*(1+.34*sin(t*6-3*u))),14);
      // Pivot the pull about its fixed nail. A sample of the adjacent vertical
      // grain fills only the vacated cord, never the window or its jamb.
      details.push(t=>{
        const arc=gust(t-.37)*(14*sin(8*t-.85)+4*sin(16*t-.4))+2.3*sin(t*4);
        for(let y=119;y<383;y++){
          const end=y>=352, d=end?11:4, dx=Math.round(arc*clamp((y-119)/238));
          if(!dx)continue;
          const left=897-d, right=898+d;
          for(let x=left;x<right;x++){
            const k=at(x,y),q=at(x<897?885:908,y);
            frame.set(base.subarray(q,q+3),k);
          }
          const k=at(left,y),q=k+dx*4;
          frame.set(base.subarray(k,k+4*(right-left)),q);
        }
      });
      const harbour=(x,y)=>x>=596&&x<854&&y>314&&y<457&&
        (x<681||x>=693&&x<765||x>775)&&(y<396||y>406);
      sea(732,375,849,448,(x,y)=>harbour(x,y)&&
        y>379&&y<444&&y<434+.43*Math.abs(x-808)&&
        (x<773||y>388)&&!(x>757&&x<785&&y>423),.87);
      sea(608,408,734,457,(x,y)=>harbour(x,y)&&y<444&&y<425+.4*Math.abs(x-710)&&
        (x<617||x>633)&&(x<650||x>663),.65);
      const sweep=t=>Math.pow(.5+.5*cos(3*t-.43),7);
      light(817,337,21,12,71,55,22,sweep);
      light(815,413,25,38,59,43,17,sweep,harbour);
      light(714,803,145,144,14,25,44,t=>.48*sweep(t-.26)-.56*gust(t),
        (x,y)=>y>711&&base[at(x,y)+2]>base[at(x,y)]+11);
      // Electric lights, not open flames. No light is written onto the paper.
      const mains=t=>.34*sin(2*t+1)+.25*sin(5*t)+.24*flick(t);
      light(1014,415,124,83,37,24,10,mains,(x,y)=>y<486);
      light(1027,791,167,132,41,28,11,mains,(x,y)=>y>727);
      light(1524,137,119,94,26,18,8,mains);
      light(1520,783,110,117,32,23,10,mains,(x,y)=>y>710);
    }

    if(room===14){
      // The upper ward closes in sequence. The opposite corridor relights it
      // between passes. Only warm sash glass is replaced, not bars or brickwork.
      for(const [i,x] of [1327,1254,1182].entries()){
        const off=2.05+i*1.55,on=8.04+i*.84;
        const shade=t=>{
          const s=t*12/TAU;
          return clamp((s-off)*5)*clamp((on-s)*3);
        };
        const panes=[];
        for(let y=268;y<320;y++)for(let j=x;j<x+27;j++){
          const k=at(j,y);
          if(base[k]>66&&base[k]>base[k+2]+32){
            const q=at(j-x+1099,y);
            panes.push([k,18+base[q]*.23,26+base[q+1]*.31,44+base[q+2]*.39]);
          }
        }
        light(x+12,294,61,65,-30,-18,-7,shade,(a,b)=>a<x||a>x+26||b<268||b>319);
        details.push(t=>{
          const a=shade(t);
          for(const [k,r,g,b] of panes)mix(k,r,g,b,a);
        });
      }
      const gas=t=>.46*flick(t)+.24*sin(5*t)+.24*sin(11*t+.4);
      light(190,244,100,124,63,43,16,gas);
      light(189,862,135,133,58,35,6,gas,(x,y)=>y>=788&&base[at(x,y)]>base[at(x,y)+2]);
      for(const x of [747,923])
        light(x,453,58,85,45,29,9,t=>.72*flick(t+x/97));
      light(829,722,70,32,40,23,6,t=>.61*flick(t+1));
      sea(1455,415,1671,521,(x,y)=>x>1460&&x<1671&&
        (x<1516||x>1580)&&y>=415&&y<475&&(x<1581||y<430||y>=462)&&
        (x>1504||y<451),.72);
      // Powder peels off snow banks, not the well or the evidence outline.
      // Seeded chip clusters share a gust. Keep them low and cut out landmarks.
      const banks=[[246,785,460,23],[494,766,510,21],[712,700,440,15],
        [1070,701,428,20],[1485,766,282,14],[33,722,315,18],[644,840,506,22],
        [913,904,546,22],[63,878,516,23],[1224,808,463,20]];
      const safe=(x,y)=>x>=0&&x<W&&y>=700&&y<H&&
        !(x>=135&&x<=231&&y<=779)&&!(x>1240&&x<1494&&y<=768)&&
        !(x>326&&x<609&&y<=704)&&!(x>694&&x<989&&y<702)&&
        !(x>=1516&&x<=1587&&y<=705)&&
        !(y>=758&&y<=778&&x>428&&x<1132)&&
        !(y>=832&&y<=859&&x>331&&x<1260)&&
        !(y>=758&&y<=859&&Math.abs(x-(475-(y-760)*1.21))<39)&&
        !(y>=758&&y<=859&&Math.abs(x-(1110+(y-760)*1.24))<37);
      const drifts=banks.map(([x,y,len,h],i)=>{
        const phase=rand(),p=rand()*TAU,turns=i%3+2;
        const flecks=Array.from({length:53},()=>[rand(),rand(),rand(),rand()]);
        return t=>{
          const u=(turns*t/TAU+phase)%1, gust=sin(Math.PI*u);
          const front=x+len*(u*.84+u*u*.16),wave=h*gust*gust;
          for(const [a,b,c,d] of flecks){
            const j=front-a*148*gust+12*sin(p+b*5+u*8);
            const z=y+8*c-wave*(1-a)*(.63+.34*sin(p+u*7-3*a)+.38*d);
            const w=2+floor(c*4)*2,px=2*floor(j/2),py=2*floor(z/2);
            const alpha=(.11+.6*b*b)*gust*(1-.54*a)*(.66+.32*cos(6*t+p+d*6));
            for(let v=py;v<py+2;v++)for(let r=px;r<px+w;r++){
              if(safe(r,v))mix(at(r,v),181+57*b,204+40*b,253,alpha);
            }
          }
        }
      });
      details.push(t=>{for(const gust of drifts)gust(t)});
    }

    // Batch 06: the desk, survey office and deed vault. The selected permits,
    // map overlays and inventory are never determined by the ambient clock.
    if (room === 15) {
      const glass=(x,y)=>x>=1127&&x<1328&&y>=144&&y<456&&
        !(x>=1190&&x<=1198)&&!(x>=1259&&x<=1267)&&
        ![206,273,342,417].some(m=>Math.abs(m-y)<5)&&
        base[at(x,y)+2]>base[at(x,y)]+17;
      flakes(1126,140,204,319,83,glass,.82);
      const breeze=t=>.49*sin(2*t-.43)+.27*sin(5*t+1)+.24*cos(3*t);
      const outside=t=>.59*sin(t+.44)+.26*cos(3*t)+.14*sin(6*t);
      light(1219,286,175,257,27,33,46,outside,glass);
      light(1280,819,152,131,13,27,46,outside,(x,y)=>y>734&&base[at(x,y)+2]>base[at(x,y)]);
      light(159,157,122,109,31,19,7,t=>.65*flick(t));
      light(158,796,116,150,35,23,8,t=>.57*flick(t));
      light(837,794,136,167,42,29,11,t=>.44*sin(t*4)+.31*flick(t));
      light(833,180,149,96,31,20,5,t=>.3*sin(t*4)+.28*flick(t));
      // A reflection of the lattice sweeps along the recessed front, never the top.
      // Build a list of points on the oak; skip brass posts and the rail.
      const oak=[];
      for(let y=553;y<=657;y+=2){
        for(let x=460;x<1136;x+=2){
          if(y>633&&[685,1002].some(c=>Math.abs(x-c)<23))continue;
          let k=at(x,y);if(base[k]>58&&base[k]>base[k+2]*1.8)
            oak.push([x,y,clamp((y-553)/24)*clamp((658-y)/22)*clamp((x-460)/84)*clamp((1136-x)/102)]);
        }
      }
      details.push(t=>{
        const drift=16*breeze(t)+5*sin(t*4);
        for(const [x,y,a] of oak){
          const u=x+drift, d=Math.min(Math.abs(((u+y)%57)-29),Math.abs(((u-y+114)%57)-29));
          if(d<7)blocks(x,y,2,2,41,19,29,a*.27*clamp((7-d)/4));
        }
      });

      // Lift the free end of the queue roll. Rebuild only its narrow revealed
      // patch from neighbouring wood on the same panel, retaining the brass slot.
      const paper=[];
      for(let y=538;y<=619;y++){
        const left=y<560?380:369,right=y<560?413:421;
        for(let x=left;x<right;x++){
          const k=at(x,y);
          // Use matching rows above the joinery, then matching vertical grain
          // beneath it. Only the stationary cast shadow needs to be erased.
          const q=y<560?at(417+(x%7),y):at(x,626+((y-560)%17));
          paper.push([k,q]);
        }
      }
      details.push(t=>{
        const draft=.88*Math.pow(.5+.5*sin(2*t+.87),3)+.46*Math.pow(.5+.5*cos(3*t-1.6),5);
        const sweep=draft*(12+5*sin(5*t-.8))+.9+1.3*sin(4*t);
        for(const [k,q] of paper)frame.set(base.subarray(q,q+4),k);
        for(let y=538;y<604;y++){
          const v=(y-538)/66,dx=Math.round(sweep*v*v*(1.18+.23*cos(5*t-4*v)));
          const dy=Math.round(7*draft*v*v*v);
          const src=at(371,y),out=at(371+dx,y-dy);
          for(let x=0;x<41;x++){
            const k=src+4*x,p=out+4*x;
            if(base[k]<145||base[k+1]<101||base[k+2]<55)continue;
            // The paper throws a soft shadow a little behind the lifted edge.
            mix(p+4*(5+4*W),22,8,17,.65);
            mix(p+4*(4+4*W),22,8,17,.29);
          }
        }
        for(let y=538;y<604;y++){
          const v=(y-538)/66,dx=Math.round(sweep*v*v*(1.18+.23*cos(5*t-4*v)));
          const dy=Math.round(7*draft*v*v*v),curl=sin(4*t-v*5)*v*19;
          for(let x=371;x<=410;x++){
            const k=at(x,y),p=at(x+dx,y-dy);
            if(base[k]<145||base[k+1]<101||base[k+2]<55)continue;
            frame[p]=base[k]+curl*.47;frame[p+1]=base[k+1]+curl;frame[p+2]=base[k+2]+curl*.81;
          }
        }
      });
    }

    if (room === 16) {
      // Only the panes: the theodolite, branches, frame, muntins and rolls
      // stay in front. The plan, tracing and corner studs are not light masks.
      const outside=(x,y)=>x>=151&&x<363&&y>120&&y<485&&
        !(x<=202&&y>=328&&y<=401)&&!(x<=160&&y>=394)&&
        Math.abs(x-220)>5&&Math.abs(x-294)>5&&
        ![198,301,399].some(bar=>Math.abs(bar-y)<6)&&
        base[at(x,y)+2]>base[at(x,y)]+32;
      flakes(150,117,215,371,91,outside,.83);
      const wind=t=>.72*sin(4*t+.45)+.24*sin(7*t+1.3)+.19*sin(2*t);
      const glow=t=>.46*sin(t*2+1)+.24*sin(t*5)+.11*sin(t*7)+.07*sin(t*11);
      light(238,239,208,242,16,23,31,glow,outside);
      light(282,835,242,129,14,27,50,glow,(x,y)=>y>=778&&base[at(x,y)+2]>base[at(x,y)]);
      light(323,251,27,28,36,27,9,t=>.61*flick(t));
      light(1114,827,127,128,47,27,9,t=>.66*wind(t-.33),(x,y)=>y>=784);
      light(1344,811,92,107,26,17,4,t=>.55*wind(t-.25),(x,y)=>y>=754);
      // Preserve real painted pixels for brass, enamel and bulb. The run of
      // cord is pinned to its ceiling rose; the plate beneath is sampled once.
      const lamp=[], wall=[];
      for(let y=15;y<=320;y++){
        const half=y<218?5:y<232?10:y<249?16:y<262?25:
          y<302?Math.round(57*Math.sqrt(Math.max(.085,1-((y-302)/43)**2)))+2:
          y<311?60:y<315?52:20;
        const x0=1324-half,x1=1325+half;
        for(let x=x0;x<x1;x++){
          const k=at(x,y),q=at(x<1324?x0-7+(x%5):x1+2+(x%5),y);
          wall.push([k,q]);
        }
        lamp.push([at(x0,y),4*(x1-x0),(y-14)/289]);
      }
      // The raised front lip catches the pencil. Its two small movements leave
      // the paper alone and finish well before the 12-second boundary.
      const ramp=(s,d)=>{const p=clamp(s/d);return p*p*(3-2*p)};
      details.push(t=>{
        const v=wind(t), dx=15*v;
        for(const [k,q] of wall)frame.set(base.subarray(q,q+4),k);
        for(const [k,w,u] of lamp){
          const x=k+4*(Math.round(dx*clamp(u*.995))+W*Math.round(-u*dx*dx/580));
          frame.set(base.subarray(k,k+w),x);
        }
        const cx=1324+Math.round(dx)*2;
        for(let y=316;y<478;y+=3){
          const d=(y-316)/162;
          for(let x=1238;x<1406;x+=3){
            const g=clamp(1-((x-cx)/(60+d*29))**2);
            if(g>0)blocks(x,y,3,3,255,173,56,.18*g*g*(1-d)*(.68+.3*sin(3*t)));
          }
        }
        const s=t*12/TAU;
        const bounce=sin(s*16)*clamp((3.23-s)*2)*clamp((s-2.67)*6);
        const roll=ramp(s-1.1,1.66)-ramp(s-7.1,3.2);
        const d=Math.round(26*roll+1.8*bounce);
        if(!d)return;
        for(let y=555;y<575;y++){
          for(let x=1078;x<=1174;x++){
            let q=at(x,536+(y-555)%17),k=at(x,y);
            frame.set(base.subarray(q,q+4),k);
          }
        }
        for(let y=555;y<575;y++){
          const dy=d-Math.round((y-564)*roll*.05);
          for(let x=1078;x<=1174;x++){
            const k=at(x,y),p=at(x,y+dy);
            if(base[k+1]>base[k]&&base[k+1]>35)continue;
            frame.set(base.subarray(k,k+4),p);
            if(x>1100&&x<1155&&base[k]>120&&base[k+1]<84)
              mix(p,250,92,38,.34*clamp(cos(d*.64+(y-564)*.74)));
          }
        }
      });
    }

    if (room === 17) {
      // Narrow transom: pin the weather to the sloping outer panes. The
      // separate motes within the cone are small and warm, not bright flakes.
      const exterior=(x,y)=>x>=342&&x<=639&&y>=81+.10*(x-342)&&y<=139+.118*(x-342)&&
        base[at(x,y)+2]>135&&base[at(x,y)+2]>base[at(x,y)]+29;
      flakes(337,79,307,103,45,exterior,.73);
      const pass=t=>.53*cos(2*t+.93)+.31*sin(t+1)+.21*sin(4*t);
      const cone=(x,y)=>y>160&&y<496&&x>399+.88*(y-159)&&x<583+1.01*(y-159)&&
        base[at(x,y)+2]>base[at(x,y)]+33;
      light(655,341,398,336,34,44,57,pass,cone);
      light(833,785,274,106,23,33,42,pass,(x,y)=>y>744&&base[at(x,y)+2]>base[at(x,y)]+14);
      light(155,190,138,143,42,26,7,t=>.82*flick(t));
      light(1607,264,78,140,50,32,11,t=>.8*flick(t+.44));
      light(223,801,122,122,51,36,9,t=>.68*flick(t),(x,y)=>y>744);
      light(1502,811,130,135,49,26,6,t=>.7*flick(t+.44),(x,y)=>y>748);
      light(958,456,124,111,40,23,8,t=>.58*flick(t-.26),(x,y)=>y<495);
      // A seeded cloud of tiny brass-coloured specks hangs in a single shaft.
      // Each falls only a few centimetres before its glint fades out.
      const dust=Array.from({length:113},()=>[rand(),rand(),rand(),rand(),rand()*TAU]);
      details.push(t=>{
        for(const [h,u,a,b,q] of dust){
          const v=(h+(1+floor(b*2))*t/TAU)%1;
          const y=2*floor((164+263*a+62*v+4*cos(2*t+q))/2);
          const x=2*floor((407+.91*(y-160)+167*u+24*v+9*sin(3*t+q+4*v))/2);
          const amp=sin(Math.PI*v)**2*(.32+.18*cos(4*t+q)+.11*pass(t));
          for(let j=y;j<y+2;j++)for(let i=x;i<x+(b>.82?4:2);i++)
            if(cone(i,j))mix(at(i,j),255,210,126,amp);
        }
      });
      // Two slow passes in a tiled bank of brass escutcheons. The dark iron
      // and ivory tabs are excluded. No drawer ever opens in the idle cycle.
      const metal=[];
      for(let c=0;c<7;c++){
        const x=[1066,1137,1208,1285,1362,1440,1514][c];
        for(let r=0;r<7;r++){
          const y=Math.round(254+65*r+(c-3)*(-2.6+.7*r));
          for(let j=y-12;j<=y+11;j++)for(let i=x-11;i<=x+11;i++){
            const k=at(i,j);
            if(base[k]>107&&base[k]>base[k+2]+73&&base[k+1]>65)
              metal.push([k,j-254-.35*(i-x),c]);
          }
        }
      }
      details.push(t=>{
        for(const [k,z,c] of metal){
          const v=(2*t/TAU+1-c*.025)%1,d=Math.abs(z-(v*570-79));
          const g=clamp(1-d/27);
          if(g>0)mix(k,255,246,171,.82*g*g);
          else if(d<49)mix(k,226,112,24,.15*(1-(d-27)/22));
        }
      });
    }

    function burn(t) {
      for (const [k, x, y] of fire) {
        const u = floor(x / 3),
          v = floor(y / 3);
        let h =
          585 -
          y +
          7 * sin(t * 7) +
          5 * sin(t * 13 + 0.9) +
          10 * sin(u * 0.6 - t * 5 + v * 0.23) +
          6 * cos(u * 1.6 + t * 11 + v * 0.41) +
          4 * cos(u * 0.75 + v * 0.5 + t * 22);
        let val = clamp(1 - h / 45),
          c = clamp((val - 0.12) * 1.5);
        mix(
          k,
          Math.round(132 + 123 * clamp(val * 2.15)),
          Math.round(40 + 171 * c),
          Math.round(18 + 81 * c * c),
          0.76,
        );
      }
    }
    const machine =
      room === 3 || room === 4 ? register.make(room, frame) : null;
    return (f, cue) => {
      if (f < 0) {
        frame.set(base);
        if (machine && cue !== undefined) machine(cue);
        return frame;
      }
      const t = ((f % 144) * TAU) / 144;
      frame.set(base);
      for (const e of water) e(t);
      if (room === 1) surf(t, blocks);
      if (room === 2) burn(t);
      for (const e of lights) e(t);
      for (const e of details) e(t);
      for (const e of snow) e(t);
      if (machine) machine(cue ?? 0, 2.2 * sin(3 * t) + 1.2 * sin(7 * t));
      return frame;
    };
  }
  // Staggered waves. Each crest first gathers, then breaks, then drains away.
  function surf(t, rect) {
    function wave(x, y, dir, phase, cycles, width, height) {
      const a = ((t * cycles) / TAU + phase) % 1;
      if (a > 0.57) return;
      const power = sin((Math.PI * a) / 0.57);
      const reach = (0.18 + 0.82 * power) * width;
      const peak =
        y + floor((18 * Math.max(0, 0.24 - a)) / 0.24) - floor(4 * power);
      function line(dx, dy, len, h, color, alpha) {
        rect(
          Math.round(x + (dir < 0 ? -dx - len : dx)),
          Math.round(peak + dy),
          len,
          h,
          ...color,
          clamp(alpha),
        );
      }
      const dark = [24, 63, 80],
        blue = [60, 113, 133],
        light = [138, 191, 201],
        white = [215, 235, 232];
      for (let j = 0; j < reach; j += 6) {
        let b = j / reach,
          q = power * (1 - b),
          s = floor(3 * sin(1.15 * j + 18 * a) + 2 * cos(0.32 * j - 30 * a));
        let off = floor(4 * b + 2 * sin(j * 0.24 + 22 * a)),
          crest = floor(q * height * 0.39 + s * q);
        line(j, off, 7, 7, dark, q * 0.8);
        line(j, off - crest, 7, crest + 2, blue, q * 0.93);
        line(j, off - crest, 7, 3, light, q * 0.93);
        if (s > 0 || b < 0.22) line(j, off - crest - 1, 5, 3, white, q * 0.87);
        if ((j / 6) % 3 === 0)
          line(j + 2, off + 6 + (j % 5), 11, 2, light, q * 0.73);
      }
      let c = (a - 0.17) / 0.33;
      if (c < 0 || c > 1) return;
      for (let i = 0; i < 21; i++) {
        let v = c * (0.84 + ((i * 17) % 9) / 25) - (i % 4) * 0.035;
        if (v < 0 || v > 1) continue;
        let dx = 3 + floor(v * (8 + ((i * 13) % 43)) * (width / 67)),
          dy =
            -(height * (0.38 + ((i * 19) % 27) / 38) * 4 * v * (1 - v)) + v * 8;
        let size = i % 4 === 1 ? 2 : 3;
        line(
          dx,
          dy,
          size,
          size,
          i % 2 ? white : light,
          0.93 * sin(Math.PI * v),
        );
        if (i % 3 === 0 && v < 0.65)
          line(dx - 2, dy + 4, size + 1, 3, light, 0.56 * sin(Math.PI * v));
      }
    }
    wave(1203, 669, -1, 0.07, 2, 56, 35);
    wave(708, 685, 1, 0.56, 3, 76, 28);
    wave(643, 686, -1, 0.56, 3, 50, 19);
    wave(1081, 681, -1, 0.87, 2, 65, 23);
    wave(359, 663, 1, 0.41, 2, 83, 25);
  }
  async function load(canvas, room, url = "art/" + names[room - 1] + ".png") {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (img.naturalWidth !== W || img.naturalHeight !== H)
      throw Error("Wrong background size");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true,
    });
    ctx.drawImage(img, 0, 0);
    const base = ctx.getImageData(0, 0, W, H).data;
    const draw = create(room, base),
      output = new ImageData(draw(-1), W, H);
    let last = -1,
      lastCue;
    const render = (n, cue) => {
      if (last !== n || cue !== lastCue) {
        draw(n, cue);
        lastCue = cue;
        ctx.putImageData(output, 0, 0);
        last = n;
      }
    };
    return {
      draw(seconds, cue) {
        render(Math.floor(seconds * 12) % 144, cue);
      },
      still(cue) {
        render(-1, cue);
      },
    };
  }
  return {
    names,
    create,
    load,
    registerFrames: register.frames,
    width: W,
    height: H,
  };
})();
if (typeof module !== "undefined") module.exports = Kingsport;
