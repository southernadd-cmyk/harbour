/* Title theme (a file), footsteps, Morse and the sound of each room (made here). Browsers stay silent until the first press,
   so everything waits for that. Nothing in the game depends on hearing any of it. */
(() => {
  'use strict';
  // The file holds a quarter of a second more of the same loop at each end, so the repeat lands
  // on matching music however much silence an MP3 decoder leaves at the front.
  const THEME = { file: 'audio/title-loop.mp3', from: 0.25, length: 28.854 };
  const MUSIC = 0.35,
    SWELL = 6, // seconds for the theme to come up from nothing
    DUCK = 0.25;
  // What Edwin is walking on, room by room.
  const FLOOR = { 1: 'planks', 2: 'boards', 3: 'tile', 4: 'boards', 5: 'cobbles', 6: 'tile', 7: 'tile', 8: 'tile', 14: 'cobbles', 17: 'tile', 20: 'tile', 25: 'boards', 32: 'snow' };
  // A thud (Hz, seconds, level), then a scuff of filtered noise (Hz, Q, seconds, level).
  const STEP = {
    planks: { thud: [105, 0.11, 0.6], scuff: [900, 0.8, 0.07, 0.3], wet: 0.16 },
    boards: { thud: [135, 0.09, 0.55], scuff: [1200, 0.9, 0.045, 0.24], wet: 0 },
    tile: { thud: [190, 0.045, 0.3], scuff: [2300, 1.1, 0.035, 0.34], wet: 0 },
    cobbles: { thud: [150, 0.05, 0.32], scuff: [1500, 0.7, 0.06, 0.32], wet: 0.26 },
    snow: { thud: [90, 0.07, 0.22], scuff: [760, 0.5, 0.13, 0.34], wet: 0 },
  };
  // One dot of the register's tape. IT, the word it prints: see the marks in winter.js.
  const IT = [[0, 1], [2, 1], [6, 3]];
  let ctx = null,
    noise,
    master,
    effects,
    music,
    track = null,
    tune = null,
    began = 0,
    key = null,
    pulse = null,
    level = 'all',
    wanted = false,
    risen = 0,
    ducked = false,
    keyed = false,
    pauseTimer,
    air = null,
    tower = null,
    place = {};
  const layers = {},
    made = {},
    asked = {};
  let maker = null;
  const log = { steps: 0, floor: null, marks: 0 };
  const audible = () => level !== 'off' && !document.hidden;

  function build() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (ctx || !Audio) return !!ctx;
    ctx = new Audio();
    master = ctx.createDynamicsCompressor();
    master.connect(ctx.destination);
    effects = ctx.createGain();
    effects.connect(master);
    music = ctx.createGain();
    music.gain.value = 0;
    music.connect(master);
    air = ctx.createGain();
    air.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let seed = 1929;
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = (seed / 2147483647) * 2 - 1;
    }
    return true;
  }
  function glide(param, to, seconds) {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(to, t + seconds);
  }
  function fetchTune() {
    if (tune) return;
    tune = fetch(THEME.file)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        tune = buffer;
        settle(1.2);
      })
      .catch(() => {
        tune = null;
      });
  }
  function start() {
    track = ctx.createBufferSource();
    track.buffer = tune;
    track.loop = true;
    track.loopStart = THEME.from;
    track.loopEnd = THEME.from + THEME.length;
    track.connect(music);
    track.start(0, THEME.from);
    began = ctx.currentTime;
    music.gain.cancelScheduledValues(began);
    music.gain.value = 0;
    risen = began + SWELL;
  }
  function stop() {
    track?.stop();
    track = null;
  }
  // Bring what is playing into line with the settings, the page and the title screen.
  function settle(fade = 0.6) {
    clearTimeout(pauseTimer);
    const play = wanted && level === 'all' && !document.hidden;
    if (!ctx) return;
    if (!audible()) {
      if (level !== 'all') stop();
      ctx.suspend().catch(() => {});
      return;
    }
    if (ctx.state !== 'running') return;
    glide(effects.gain, ducked ? DUCK : 1, 0.15);
    glide(air.gain, ducked ? 0.5 : 1, 0.4);
    breathe();
    if (play) {
      if (!track) {
        if (tune instanceof AudioBuffer) start();
        else fetchTune();
      }
      glide(music.gain, MUSIC * (ducked ? DUCK : 1), ducked ? 0.25 : Math.max(fade, risen - ctx.currentTime)); // nothing hurries the first swell
    } else if (track) {
      glide(music.gain, 0, fade);
      pauseTimer = setTimeout(stop, fade * 1000 + 80);
    }
  }
  function make(name) {
    if (asked[name]) return;
    asked[name] = true;
    const here = () => {
        made[name] = HarbourAmbience.render(name);
        breathe();
      };
    try {
      if (!maker) {
        maker = new Worker('ambience.js');
        maker.addEventListener('message', ({ data }) => {
          made[data.name] = data.data;
          breathe();
        });
      }
      maker.addEventListener('error', () => !made[name] && !layers[name] && here(), { once: true });
      maker.postMessage(name);
    } catch {
      here();
    }
  }
  // Each layer of a room fades to what the room asks of it. One that has faded out is stopped.
  function breathe() {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    for (const name of HarbourAmbience.LAYERS) {
      const [amount, hz] = place[name] || [0, 0];
      let l = layers[name];
      if (amount && !l?.source) {
        if (!l) {
          const data = made[name];
          if (!data) {
            make(name);
            continue;
          }
          delete made[name];
          l = layers[name] = { buffer: ctx.createBuffer(1, data.length, HarbourAmbience.RATE), gain: ctx.createGain(), wall: ctx.createBiquadFilter() };
          l.buffer.copyToChannel(data, 0);
          l.wall.type = 'lowpass';
          l.wall.frequency.value = hz;
          l.gain.gain.value = 0;
          l.wall.connect(l.gain).connect(air);
        }
        l.source = ctx.createBufferSource();
        l.source.buffer = l.buffer;
        l.source.loop = true;
        l.source.connect(l.wall);
        l.source.start(0, Math.random() * l.buffer.duration);
      }
      if (!l?.source) continue;
      clearTimeout(l.ending);
      l.gain.gain.cancelScheduledValues(t);
      l.gain.gain.setTargetAtTime(amount, t, 0.7);
      if (amount) l.wall.frequency.setTargetAtTime(hz, t, 0.15);
      else
        l.ending = setTimeout(() => {
          l.source?.stop();
          l.source = null;
          l.gain.gain.value = 0;
        }, 4500);
    }
  }
  function wake() {
    if (!audible() || !build()) return;
    if (ctx.state === 'running') return;
    ctx.resume().then(() => settle(1.2), () => {});
  }
  // Registered before the title screen's own listeners, which stop the event travelling further.
  for (const type of ['keydown', 'pointerdown', 'touchend', 'click']) window.addEventListener(type, wake, true);
  document.addEventListener('visibilitychange', () => (document.hidden ? settle(0) : wake()));

  const live = () => ctx && ctx.state === 'running' && audible();
  function burst(at, [freq, q, length, gain], out, type = 'bandpass') {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = noise;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.7, length + 0.02);
  }
  function step(room, x = 0.5, nearness = 1, foot = 0, delay = 0) {
    if (!live()) return;
    const floor = FLOOR[room] || 'boards',
      s = STEP[floor],
      at = ctx.currentTime + 0.005 + delay,
      vary = 0.93 + Math.random() * 0.14,
      side = foot ? 1.06 : 0.96,
      out = ctx.createGain(),
      pan = ctx.createStereoPanner?.();
    out.gain.value = 0.48 * Math.min(1.1, 0.55 + 0.45 * nearness) * (0.88 + Math.random() * 0.24);
    if (pan) {
      pan.pan.value = Math.max(-0.6, Math.min(0.6, (x - 0.5) * 1.2));
      out.connect(pan).connect(effects);
    } else out.connect(effects);
    const [hz, length, gain] = s.thud,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(hz * vary * side, at);
    o.frequency.exponentialRampToValueAtTime(hz * 0.55, at + length);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + length + 0.02);
    const [f, q, l, v] = s.scuff;
    burst(at, [f * vary * side, q, l, v], out); // heel
    burst(at + 0.075, [f * 1.25 * vary, q, l * 0.8, v * 0.45], out); // toe
    if (s.wet) burst(at + 0.02, [3600 * vary, 0.6, 0.12, s.wet], out);
    log.steps++;
    log.floor = floor;
  }
  // The armature clicks on both strokes; the note sounds only while it is down.
  function setKey(on) {
    if (keyed === on) return;
    keyed = on;
    if (on) log.marks++;
    if (!live()) return;
    if (!pulse) {
      pulse = ctx.createOscillator();
      key = ctx.createGain();
      key.gain.value = 0;
      pulse.frequency.value = 640;
      const soft = ctx.createBiquadFilter();
      soft.type = 'lowpass';
      soft.frequency.value = 1500;
      pulse.connect(soft).connect(key).connect(effects);
      pulse.start();
    }
    key.gain.setTargetAtTime(on ? 0.13 : 0, ctx.currentTime, 0.004);
    burst(ctx.currentTime, [on ? 2600 : 1900, 2.2, 0.018, on ? 0.3 : 0.18], effects);
  }

  window.HarbourSound = {
    get level() {
      return level;
    },
    set(value) {
      level = ['all', 'effects', 'off'].includes(value) ? value : 'all';
      if (level === 'off') setKey(false);
      settle(0.3);
      wake();
    },
    // The theme belongs to the title screen; entering the game lets it fall away slowly.
    title(open) {
      if (open) this.bell();
      wanted = open;
      if (open) place = {};
      if (open) wake();
      settle(open ? 1.2 : 5);
    },
    duck(on) {
      if (ducked === on) return;
      ducked = on;
      settle(0.5);
    },
    step,
    // The bell on the hill, a long way off: a stroke at each of these seconds. With none, whatever is still to come is let go.
    // under: it is beneath the boards instead, deeper and close to, and the glasses on the ward ring with it.
    bell(strokes = [], under = false) {
      if (tower && ctx) glide(tower.gain, 0, 0.8);
      tower = null;
      if (!live() || !strokes.length) return;
      const far = ctx.createBiquadFilter();
      tower = ctx.createGain();
      tower.connect(effects);
      far.type = 'lowpass';
      far.frequency.value = under ? 2400 : 1300;
      far.connect(tower);
      const deep = under ? 0.75 : 1,
        loud = under ? 1.5 : 1,
        // Each note of a real bell is two, very slightly apart, which makes it waver.
        notes = [[147, 0.07, 5.5], [294, 0.06, 4], [350, 0.04, 3], [441, 0.03, 2.4], [588, 0.025, 1.6], [882, 0.012, 0.8]].flatMap(([hz, v, s]) => [[hz * deep, v * loud * 0.7, s], [hz * deep * 1.004, v * loud * 0.3, s]]);
      if (under) notes.push([1480, 0.006, 1.8], [1893, 0.005, 1.5], [2217, 0.004, 1.2]);
      for (const at of strokes.map((k) => ctx.currentTime + k))
       for (const [hz, v, s] of notes) {
        const o = ctx.createOscillator(),
          g = ctx.createGain();
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(v, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + s);
        o.connect(g).connect(far);
        o.start(at);
        o.stop(at + s + 0.05);
      }
      log.bells = (log.bells || 0) + strokes.length;
    },
    // The bell-set: two small gongs and a hammer between them. cut: somebody picks up before it has finished.
    trill(cut = false) {
      if (!live()) return;
      const at = ctx.currentTime + 0.25,
        beats = cut ? 9 : 24,
        end = at + beats * 0.05,
        out = ctx.createGain();
      out.gain.setValueAtTime(1, end);
      out.gain.exponentialRampToValueAtTime(0.0001, end + (cut ? 0.03 : 0.7));
      out.connect(effects);
      for (const [n, hz] of [1320, 1660].entries())
        for (const [part, loud] of [[1, 0.05], [2.72, 0.018]]) {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.frequency.value = hz * part;
          g.gain.setValueAtTime(0.0001, at);
          for (let k = n; k < beats; k += 2) {
            g.gain.setTargetAtTime(loud, at + k * 0.05, 0.002);
            g.gain.setTargetAtTime(loud * 0.25, at + k * 0.05 + 0.008, 0.04);
          }
          o.connect(g).connect(out);
          o.start(at);
          o.stop(end + 0.75);
        }
      log.trills = (log.trills || 0) + 1;
    },
    // What can be heard here; called freely, and does nothing unless something has changed.
    room(n, things) {
      const next = HarbourAmbience.mix(n, things);
      if (JSON.stringify(next) === JSON.stringify(place)) return;
      place = next;
      if (audible()) breathe();
    },
    // Seconds into the word, at the given length of a dot.
    morse(seconds, dot) {
      const u = seconds / dot;
      setKey(IT.some(([from, length]) => u >= from && u < from + length));
    },
    // The same key, held or released by the caller.
    key(on) {
      setKey(on);
    },
    quiet() {
      setKey(false);
    },
    state: () => ({
      ...log,
      level,
      air: Object.fromEntries(Object.entries(layers).filter(([, l]) => l.source).map(([n, l]) => [n, l.gain.gain.value])),
      keyed,
      running: ctx?.state === 'running',
      theme: !!track && ctx.state === 'running',
      at: track ? ctx.currentTime - began : 0,
      gain: music?.gain.value || 0,
    }),
  };
})();
