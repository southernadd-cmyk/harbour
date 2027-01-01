/* Ink between scenes: a mirrored blot spreads until the picture is gone, and draws back to a blot when the next one is ready.
   The idea of folding layered noise into a Rorschach blot comes from pentasir's Ink-blot-animation; this is drawn our own way, in the game's pixels. */
const HarbourInk = (() => {
  'use strict';
  const HALF = 209,
    W = HALF * 2,
    H = 236,
    INK = [7, 9, 18],
    SHEEN = [24, 27, 52],
    BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hash = (x, y, s) => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1597334677)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  function noise(x, y, s) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = smooth(x - i),
      v = smooth(y - j),
      a = hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u,
      b = hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u;
    return a * (1 - v) + b * v;
  }
  // A body on the fold and a few limbs reaching out from it, different for every seed: across from the fold, down, width, height,
  // all in hundredths of the picture's height.
  function shape(seed) {
    let k = 0;
    const r = (from, to) => from + (to - from) * hash(++k, 77, seed),
      parts = [[r(0, 12), r(34, 64), r(8, 22), r(14, 34)]],
      limbs = 3 + Math.floor(r(0, 3.99));
    if (r(0, 1) < 0.5) parts.push([0, r(10, 90), r(5, 12), r(7, 16)]); // a head, or a tail
    for (let n = 0; n < limbs; n++) parts.push([r(16, 70), r(14, 88), r(6, 21), r(6, 21)]);
    return { parts, grain: r(0.75, 1.5), ragged: r(1.9, 3.3), drops: Math.floor(r(6, 26)), tilt: r(0.3, 1.3) };
  }
  // When each pixel is reached, from 0 to 1, paced so that equal times cover equal areas.
  // Worked out a few rows at a time: each yield is a chance for the game to draw.
  function* working(seed) {
    const { parts, grain, ragged, drops: spatter, tilt } = shape(seed),
      cos = Math.cos(tilt),
      sin = Math.sin(tilt); // the noise lies at an angle, so its grain never lines up with the picture's edges
    const count = HALF * H,
      raw = new Float32Array(count),
      drops = Array.from({ length: spatter }, (_, k) => [hash(k, 1, seed) * 88, hash(k, 2, seed) * 100, 0.8 + hash(k, 3, seed) ** 2 * 3]);
    for (let y = 0; y < H; y++) {
      if (y % 12 === 11) yield;
      for (let x = 0; x < HALF; x++) {
        const u = (x / H) * 100,
          v = (y / H) * 100,
          a = u * cos - v * sin + 200,
          b = u * sin + v * cos + 200,
          rough = noise(a / (15 * grain), b / (15 * grain), seed + 1) * 0.5 + noise(a / (6.5 * grain), b / (6.5 * grain), seed + 2) * 0.28 + noise(a / 2.8, b / 2.8, seed + 3) * 0.15 + noise(a / 1.3, b / 1.3, seed + 4) * 0.07;
        let near = 9;
        for (const [cx, cy, rx, ry] of parts) near = Math.min(near, Math.hypot((u - cx) / (rx + 12), (v - cy) / (ry + 12)));
        let when = near + (rough - 0.5) * ragged;
        for (const [cx, cy, r] of drops) {
          const d = Math.hypot(u - cx, v - cy) / r;
          if (d < 1) when = Math.min(when, 0.35 + d * 0.5);
        }
        raw[y * HALF + x] = when;
      }
    }
    yield;
    const order = Float32Array.from(raw).sort(),
      out = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      let lo = 0,
        hi = count - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (order[mid] < raw[i]) lo = mid + 1;
        else hi = mid;
      }
      out[i] = lo / count;
    }
    return out;
  }
  function field(seed) {
    const work = working(seed);
    for (;;) {
      const { done, value } = work.next();
      if (done) return value;
    }
  }
  function paint(ctx, image, when, amount) {
    const data = image.data,
      wet = 0.07, // how far the damp edge runs ahead
      reach = amount * (1 + wet);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < HALF; x++) {
        const ahead = when[y * HALF + x] - reach,
          solid = ahead < -wet,
          on = amount >= 1 || (amount > 0 && (solid || ahead < -wet * ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16))),
          c = on && amount < 1 && ahead > -wet * 1.7 ? SHEEN : INK;
        for (const px of [HALF - 1 - x, HALF + x]) {
          const i = (y * W + px) * 4;
          data[i] = c[0];
          data[i + 1] = c[1];
          data[i + 2] = c[2];
          data[i + 3] = on ? 255 : 0;
        }
      }
    ctx.putImageData(image, 0, 0);
  }
  function on(canvas) {
    canvas.width = W;
    canvas.height = H;
    canvas.hidden = true;
    const ctx = canvas.getContext('2d'),
      image = ctx.createImageData(W, H);
    // Two are kept ready, one to come down and one to draw back, so nothing stops while they are worked out.
    const ready = [],
      seed = () => (Math.random() * 2 ** 31) | 0,
      fresh = () => field(seed()),
      stock = () => {
        if (busy || ready.length > 1) return;
        busy = true;
        const work = working(seed()),
          more = () => {
            const { done, value } = work.next();
            if (!done) {
              setTimeout(more, 8);
              return;
            }
            ready.push(value);
            busy = false;
            stock();
          };
        more();
      };
    let busy = false,
      amount = 0,
      when = null,
      job = 0;
    function go(to, ms) {
      const mine = ++job,
        from = amount,
        began = performance.now();
      // Ink already on the picture turns round where it is; otherwise it is a new blot.
      if (!when || from <= 0 || from >= 1) when = ready.shift() || fresh();
      canvas.hidden = false;
      const set = (k) => {
        amount = from + (to - from) * k;
        paint(ctx, image, when, amount);
        canvas.hidden = amount <= 0;
      };
      return new Promise((resolve) => {
        const step = () => {
          if (mine !== job) return;
          const k = Math.min(1, (performance.now() - began) / ms);
          if (k < 1) {
            set(k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
            requestAnimationFrame(step);
          }
        };
        step();
        // A timer finishes it, so a hidden tab is never left waiting.
        setTimeout(() => {
          if (mine === job) {
            job++;
            set(1);
            if (!to) setTimeout(stock, 200);
          }
          resolve();
        }, ms);
      });
    }
    stock();
    return {
      cover: (ms = 750) => go(1, ms),
      reveal: (ms = 950) => go(0, ms),
      full() {
        job++;
        amount = 1;
        when ||= ready[0] || fresh();
        paint(ctx, image, when, 1);
        canvas.hidden = false;
      },
      clear() {
        job++;
        amount = 0;
        canvas.hidden = true;
      },
      amount: () => amount,
    };
  }
  return { on, field, paint, W, H, HALF };
})();
if (typeof module !== 'undefined') module.exports = HarbourInk;
