/* The sound of each place, made from noise here rather than fetched: waves, wind, the stove and the radiators.
   Every layer is a loop whose end runs into its start. Nothing in the game depends on hearing one. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined') module.exports = api;
  // As a worker it makes one layer at a time, so walking into a room never stutters.
  else if (typeof importScripts === 'function')
    root.onmessage = ({ data: name }) => {
      const data = api.render(name);
      root.postMessage({ name, data }, [data.buffer]);
    };
  else root.HarbourAmbience = api;
})(globalThis, function () {
  'use strict';
  const RATE = 24000,
    TAU = Math.PI * 2;
  const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // One pole each: below a frequency, in Hz.
  const low = (hz) => {
    const k = 1 - Math.exp((-TAU * hz) / RATE);
    let y = 0;
    return (x) => (y += k * (x - y));
  };
  // Render a little too much, then fold the surplus back over the start.
  function loop(seconds, sample) {
    const n = Math.round(seconds * RATE),
      over = RATE,
      raw = new Float32Array(n + over);
    for (let i = 0; i < raw.length; i++) raw[i] = sample(i / RATE);
    const out = raw.slice(0, n);
    for (let i = 0; i < over; i++) {
      const u = (i / over) * (Math.PI / 2);
      out[i] = raw[i] * Math.sin(u) + raw[n + i] * Math.cos(u);
    }
    return out;
  }
  function level(data, rms) {
    let sum = 0;
    for (const v of data) sum += v * v;
    const k = rms / Math.sqrt(sum / data.length);
    // Rounded off at the top, so a loud crackle is never harsh.
    for (let i = 0; i < data.length; i++) data[i] = 0.6 * Math.tanh((data[i] * k) / 0.6);
    return data;
  }
  const MAKE = {
    // Waves against the piles: each one gathers, breaks and drains, at uneven intervals.
    waves() {
      const r = random(1929),
        body = [low(420), low(420)],
        wash = low(2200),
        floor = low(700),
        long = 31,
        waves = [0.5, 7.4, 13.2, 20.9, 26.1].map((at, i) => ({ at, size: [1, 0.7, 0.92, 0.62, 0.8][i], rise: 1.9 + (i % 3) * 0.35, fall: 2.6 + (i % 2) * 0.7 }));
      return loop(long, (t) => {
        let swell = 0,
          foam = 0;
        for (const w of waves)
          for (const shift of [-long, 0, long]) {
            const u = t - w.at - shift;
            if (u < 0 || u > 14) continue;
            const up = Math.min(1, u / w.rise),
              e = up * up * (3 - 2 * up) * Math.exp(-Math.max(0, u - w.rise) / w.fall);
            swell += w.size * e;
            const f = Math.max(0, u - w.rise * 0.75);
            foam += w.size * Math.min(1, f / 0.7) * Math.exp(-f / (w.fall * 0.8));
          }
        const n = r() * 2 - 1,
          deep = body[1](body[0](n)),
          hiss = n - floor(n);
        return deep * (0.35 + 2.3 * swell) + wash(hiss) * 0.42 * foam;
      });
    },
    // Wind between buildings: no whistle, only air that leans and eases.
    wind() {
      const r = random(77),
        a = low(520),
        b = low(520),
        c = low(110);
      return loop(23, (t) => {
        const n = b(a(r() * 2 - 1)),
          lean = 0.55 + 0.25 * Math.sin((TAU * t * 2) / 23) + 0.2 * Math.sin((TAU * t * 5) / 23 + 1);
        return (n - c(n)) * lean;
      });
    },
    // The stove: a low draught, with cracks that come singly or in a run.
    fire() {
      const r = random(4242),
        a = low(190),
        b = low(190),
        soft = low(5200),
        cracks = [];
      for (let t = 0; t < 20; t += -Math.log(1 - r() * 0.999) * 0.34) {
        const run = r() < 0.16 ? 3 + Math.floor(r() * 5) : 1;
        for (let k = 0, at = t; k < run; k++, at += 0.018 + r() * 0.07) cracks.push({ at, size: 0.12 + 0.88 * r() ** 4, decay: 0.0012 + 0.006 * r() ** 2, hz: 900 + 2600 * r() });
      }
      cracks.sort((x, y) => x.at - y.at);
      let next = 0,
        live = [];
      return loop(19, (t) => {
        while (next < cracks.length && cracks[next].at <= t) live.push(cracks[next++]);
        live = live.filter((c) => t - c.at < c.decay * 7);
        const n = r() * 2 - 1;
        let snap = 0;
        for (const c of live) {
          const u = t - c.at;
          snap += c.size * Math.exp(-u / c.decay) * (0.6 * n + 0.4 * Math.sin(TAU * c.hz * u));
        }
        return b(a(n)) * (1.5 + 0.4 * Math.sin((TAU * t * 3) / 19)) + soft(snap) * 1.5;
      });
    },
    // A radiator with its valve open: a hum low in the pipes and a breath of steam.
    pipes() {
      const r = random(303),
        a = low(3000),
        b = low(1400),
        hum = [
          [104, 0.5],
          [156, 0.34],
          [208, 0.3],
          [312, 0.1],
        ];
      return loop(12, (t) => {
        const n = a(r() * 2 - 1);
        let s = 0;
        hum.forEach(([hz, v], i) => (s += v * Math.sin(TAU * hz * t) * (0.8 + 0.2 * Math.sin((TAU * t * (i + 1)) / 12 + i))));
        return s * 0.11 + (n - b(n)) * 0.07;
      });
    },
  };
  const LOUD = { waves: 0.1, wind: 0.07, fire: 0.06, pipes: 0.05 };
  const render = (name) => level(MAKE[name](), LOUD[name]);
  /* What can be heard in a room: how much of each layer, and the pitch above which walls or an iron door keep it out. */
  function mix(room, { stove = 'open', valve = 'open' } = {}) {
    if (room === 1) return { waves: [0.8, 9000], wind: [0.25, 2000] };
    if (room === 5) return { waves: [0.3, 750], wind: [0.6, 2500] };
    if (room === 2) return { fire: stove === 'open' ? [0.85, 9000] : [0.4, 480], waves: [0.2, 420] };
    if (room === 3 || room === 4) return { pipes: [0.4, 2500] };
    return valve === 'open' ? { pipes: [0.7, 4000] } : {};
  }
  return { RATE, LAYERS: Object.keys(MAKE), render, mix };
});
