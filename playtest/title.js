// The book cover doubles as the menu. Keep the printed lettering and targets fixed.
(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const hubURL = 'https://southernadd-cmyk.github.io/switch/';

  function harbourLights(art, canvas) {
    const c = canvas.getContext('2d', { alpha: true });
    let time = 0,
      last = 0,
      timer,
      enabled = false,
      active = false,
      portrait = false;
    const tau = 2 * Math.PI,
      { sin, cos, floor, round } = Math;
    // Deterministic stipple positions. The entire harbour wraps after 24 s.
    let seed = 1929;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const flakes = Array.from({ length: 325 }, (_, i) => ({
      a: rand(),
      b: rand(),
      phase: rand() * tau,
      n: 1 + (i % 4),
      s: [2, 2, 3, 3, 4, 5][i % 6],
    }));
    const lights = Array.from({ length: 85 }, () => [rand(), rand(), rand() * tau]);
    function resize() {
      if (!art.naturalWidth) return;
      portrait = art.naturalHeight > art.naturalWidth;
      canvas.width = art.naturalWidth;
      canvas.height = art.naturalHeight;
      c.imageSmoothingEnabled = false;
    }
    function glow(x, y, r, alpha, colour = '255,161,53') {
      const gradient = c.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, 'rgba(' + colour + ',' + alpha + ')');
      gradient.addColorStop(0.45, 'rgba(' + colour + ',' + alpha * 0.38 + ')');
      gradient.addColorStop(1, 'rgba(' + colour + ',0)');
      c.fillStyle = gradient;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // Distort just two narrow runs of open water. Preserve the piers, coat and boat.
    function tide(x, y, w, h, t) {
      for (let r = 0; r < h; r += 3) {
        const dx = round(2.8 * sin(r * 0.42 + t * 6) + 2 * sin(10 * t - 0.33 * r));
        if (dx) c.drawImage(art, x + dx, y + r, w, 3, x, y + r, w, 3);
      }
      for (const [a, b, phase] of lights) {
        const depth = (b + t / tau) % 1,
          xx = x + floor(w * (0.1 + 0.76 * a) + 6 * sin(phase + t * 5)),
          yy = y + floor(depth * (h - 3));
        const glint = sin(phase + t * 9) ** 2 * sin(Math.PI * depth);
        c.fillStyle = a > 0.54 ? '#ffaf49' : '#9ee9ff';
        c.globalAlpha = 0.75 * glint;
        c.fillRect(xx, yy, 4 + floor(14 * b), b > 0.5 ? 3 : 2);
      }
      c.globalAlpha = 1;
    }
    function frame() {
      const { width: w, height: h } = canvas,
        t = (time * tau) / 24;
      c.clearRect(0, 0, w, h);
      const flame = 0.5 + 0.19 * sin(t * 11 + 0.8) + 0.12 * sin(t * 31) + 0.13 * cos(t * 51);
      const x = portrait ? 791 : 1512,
        y = portrait ? 601 : 286;
      if (portrait) {
        tide(270, 867, 222, 95, t);
      } else {
        tide(860, 531, 252, 129, t);
        tide(1329, 530, 169, 97, t);
        // Specular reflection from the lantern on the snow-melt below it.
        for (let i = 0; i < 21; i++) {
          let px = round(1468 + 31 * sin(i * 2.2) + 6 * cos(t * 4 + i)),
            py = 794 + 4 * i;
          c.fillStyle = 'rgba(255,190,92,' + ((0.13 + 0.18 * cos(i + t * 8)) * flame + 0.08) + ')';
          c.fillRect(px, py, 13 + ((i * 17) % 42), 3);
        }
        glow(1468, 835, 104, 0.28 * flame);
        glow(1057, 425, 162, 0.035 + 0.034 * cos(2 * t), '175,225,255');
        // A moving wash of amber from the boat cabin, independent of the pier lamp.
        glow(668, 533, 74, 0.11 + 0.09 * sin(t * 5 + 0.5));
      }
      c.globalCompositeOperation = 'screen';
      glow(x, y, 112, 0.4 * flame);
      glow(x, y, 40, 0.58 * flame, '255,207,96');
      c.globalCompositeOperation = 'source-over';
      // The breeze starts at the hand. Move the perforated tail, not the wrist.
      const [left, top, right, bottom] = portrait ? [758, 1101, 905, 1196] : [1334, 635, 1672, 757];
      for (let k = left; k < right; k += 2) {
        const u = (k - left) / (right - left);
        const lift = round(u * (6 * sin(4 * t - 4 * u) + 4 * sin(7 * t - 6 * u)));
        const boundary = portrait ? top + floor(30 * (1 - u) ** 5) : top + floor(74 * clamp((k - 1575) / 97));
        const end = portrait ? bottom : bottom + floor(23 * clamp((k - 1615) / 57));
        if (lift) c.drawImage(art, k, boundary - lift, 2, end - boundary, k, boundary, 2, end - boundary);
      }
      // Wind across the harbour, in discrete pixel clusters. Avoid the lettering.
      for (const f of flakes) {
        const z = (f.b + (f.n * t) / tau) % 1;
        const yy = floor(z * h);
        const xx = floor(
          ((f.a + 0.12 * z + 0.025 * sin(3 * t + f.phase) + 0.009 * sin(7 * t + 4 * z + f.phase) + 1) % 1) *
            w,
        );
        const fade = portrait
          ? clamp((yy - 399) / 66) * clamp((1132 - yy) / 143) * clamp((Math.min(xx, w - xx) - 44) / 52)
          : clamp((xx - 460) / 280) * clamp((yy - 11) / 36) * clamp((h - yy) / 70);
        if (!fade || (!portrait && xx < 730 && yy < 398)) continue;
        const op = fade * (0.22 + (0.64 * f.s) / 5) * (0.76 + 0.24 * sin(t * 5 + f.phase));
        c.fillStyle = '#d5ecff';
        c.globalAlpha = op;
        c.fillRect(xx, yy, f.s, f.s);
        if (f.s === 5) {
          c.globalAlpha = op * 0.54;
          c.fillRect(xx - 2, yy + 1, 9, 3);
          c.fillRect(xx + 1, yy - 2, 3, 9);
        }
      }
      c.globalAlpha = 1;
    }
    function clamp(a) {
      return Math.max(0, Math.min(1, a));
    }
    function animate() {
      timer = 0;
      if (!enabled || !active || document.hidden || !art.naturalWidth) return;
      const now = performance.now();
      if (last) time = (time + Math.min(now - last, 180) / 1000) % 24;
      last = now;
      frame();
      timer = setTimeout(animate, 1000 / 12);
    }
    function sync() {
      clearTimeout(timer);
      last = 0;
      if (!enabled || !active) {
        c.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      animate();
    }
    art.addEventListener('load', () => {
      resize();
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    if (art.complete) resize();
    return (visible, moving) => {
      enabled = moving;
      active = visible;
      sync();
    };
  }

  window.HarbourTitle = function (game) {
    const root = byId('title'),
      app = byId('adventure'),
      panel = byId('start-panel'),
      nav = byId('title-choices'),
      message = byId('title-question'),
      note = byId('title-note');
    const effects = harbourLights(byId('keyart'), byId('weather'));
    const held = new Set();
    let view = 'main',
      target = null,
      clock,
      scanPaused = false,
      pageActive = false,
      actions = [],
      busy = false;
    const names = { main: 'Main menu', preferences: 'Settings', replace: 'New game' };
    function setHint() {
      note.textContent = game.prefs.one ? (scanPaused ? 'Scanning paused · Select to resume' : '') : '';
    }
    function announce(button) {
      game.readButton(button.getAttribute('aria-label') || button.innerText);
    }
    function schedule() {
      clearTimeout(clock);
      if (!pageActive || !game.prefs.one || scanPaused || document.hidden || busy) return;
      clock = setTimeout(() => {
        if (!document.hasFocus() || game.reading) {
          schedule();
          return;
        }
        move(1);
      }, 1800);
    }
    function light(b, focus = false, read = true) {
      if (!b || b.disabled) return;
      target?.removeAttribute('data-lit');
      target = b;
      b.setAttribute('data-lit', '');
      if (focus && document.activeElement !== b) b.focus({ preventScroll: true });
      if (read) announce(b);
      schedule();
    }
    function move(dir) {
      const list = actions.filter((b) => !b.disabled),
        i = list.indexOf(target);
      light(list[(i + dir + list.length) % list.length], true);
    }
    function button(id, label, plate, fn, value) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.action = id;
      b.dataset.plate = plate;
      if (value) {
        const group = document.createElement('b'),
          state = document.createElement('small');
        group.textContent = label;
        state.textContent = value;
        group.append(state);
        b.append(group);
        b.setAttribute('aria-label', label + ': ' + value);
      } else b.textContent = label;
      b.disabled = !fn;
      if (fn) b.onclick = fn;
      b.addEventListener('focus', () => {
        if (target !== b) light(b, false);
      });
      b.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse' && !game.prefs.one && target !== b && !b.disabled)
          light(b, document.activeElement?.parentNode === nav, false);
      });
      actions.push(b);
    }
    function begin(save) {
      if (busy) return;
      busy = true;
      game.cancelSpeech();
      clearTimeout(clock);
      effects(false, false);
      root.hidden = true;
      app.hidden = false;
      document.body.classList.remove('at-title');
      pageActive = false;
      game.start(save);
      app.focus({ preventScroll: true });
    }
    function enter(which, focusId, focus = true) {
      view = which;
      actions = [];
      target = null;
      panel.dataset.view = which;
      message.hidden = which !== 'replace';
      message.textContent = which === 'replace' ? 'Replace your saved game?' : '';
      nav.setAttribute('aria-label', names[which]);
      const saved = game.saved(),
        { one, reduced, talk, voice } = game.prefs;
      if (which === 'main') {
        button('new', 'Start New Game', 'new', () =>
          game.saved() ? enter('replace', 'cancel') : begin(null),
        );
        button(
          'continue',
          'Continue Game',
          'continue',
          saved
            ? () => {
                const data = game.saved();
                data ? begin(data) : enter('main', 'new');
              }
            : null,
        );
        button('settings', 'Settings', 'settings', () => enter('preferences', 'mode'));
        button('hub', 'Back to Hub', 'hub', () => {
          game.cancelSpeech();
          location.assign(hubURL);
        });
      } else if (which === 'preferences') {
        const update = (id, prefs) => {
          game.cancelSpeech();
          game.setPrefs(prefs);
          if (!game.prefs.one) scanPaused = false;
          effects(true, !game.prefs.reduced);
          enter('preferences', id);
        };
        button('mode', 'Switches', 'settings', () => update('mode', { one: !one }), one ? 'One' : 'Two');
        button(
          'motion',
          'Motion',
          'settings',
          () => update('motion', { reduced: !reduced }),
          reduced ? 'Reduced' : 'Full',
        );
        if (game.voiced) button('talk', 'Voices', 'settings', () => update('talk', { talk: !talk }), talk ? 'On' : 'Off');
        button('voice', 'Read buttons', 'settings', () => update('voice', { voice: !voice }), voice ? 'On' : 'Off');
        button(
          'sound',
          'Sound',
          'settings',
          () => update('sound', { sound: game.nextSound() }),
          game.soundName(),
        );
        if (one)
          button('pause', scanPaused ? 'Resume scan' : 'Pause scan', 'settings', () => {
            scanPaused = !scanPaused;
            enter('preferences', 'pause');
          });
        button('back', 'Back', 'hub', () => enter('main', 'settings'));
      } else {
        button('cancel', 'Keep my progress', 'continue', () => enter('main', 'continue'));
        button('replace', 'Start New Game', 'new', () => begin(null));
      }
      nav.replaceChildren(...actions);
      setHint();
      light(
        actions.find((b) => b.dataset.action === focusId && !b.disabled) || actions.find((b) => !b.disabled),
        focus,
        focus,
      );
    }
    function open() {
      scanPaused = busy = false;
      pageActive = true;
      root.hidden = false;
      app.hidden = true;
      document.body.classList.add('at-title');
      HarbourSound.title(true);
      effects(true, !game.prefs.reduced);
      enter('main', game.saved() ? 'continue' : 'new', false);
    }
    window.addEventListener(
      'keydown',
      (e) => {
        if (!pageActive || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['Enter', ' ', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Escape'].includes(e.key))
          return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.repeat || held.has(e.key)) return;
        held.add(e.key);
        if (e.key === 'Escape') {
          if (view !== 'main') enter('main', view === 'replace' ? 'continue' : 'settings');
          return;
        }
        if (e.key === 'Enter' || (e.key === ' ' && game.prefs.one)) {
          if (scanPaused && view === 'main') {
            scanPaused = false;
            setHint();
            schedule();
          } else target?.click();
        } else move(e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1);
      },
      true,
    );
    window.addEventListener('keyup', (e) => held.delete(e.key));
    window.addEventListener('blur', () => {
      held.clear();
      clearTimeout(clock);
    });
    window.addEventListener('focus', schedule);
    window.addEventListener('pageshow', () => {
      if (pageActive) {
        if (view === 'main') enter('main', target?.dataset.action, false);
        schedule();
      }
    });
    document.addEventListener('visibilitychange', () => {
      held.clear();
      schedule();
    });
    return {
      open,
      get visible() {
        return pageActive;
      },
    };
  };
})();
