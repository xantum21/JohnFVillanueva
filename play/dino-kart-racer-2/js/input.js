// Dino-Kart Racer 2: keyboard (remappable), gamepads (including arcade sticks that report as standard
// gamepads) and phone controls: drag-to-steer, tilt-to-steer or buttons, with an optional auto-drift.
(function (DK) {
  'use strict';
  const { clamp, wrap } = DK.util;
  const ACTIONS = [['gas', 'Accelerate'], ['brake', 'Brake / reverse'], ['left', 'Steer left'], ['right', 'Steer right'], ['drift', 'Hop and drift (and air trick)'], ['nitro', 'Nitro / turbo tap'], ['item', 'Use power-up'], ['primal', 'Primal Rush'], ['pause', 'Pause']];
  const DEFAULTS = { gas: ['KeyW', 'ArrowUp'], brake: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], drift: ['Space'], nitro: ['ShiftLeft', 'ShiftRight'], item: ['KeyE'], primal: ['KeyQ'], pause: ['KeyP', 'Escape'] };
  const NAMES = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl', AltLeft: 'L Alt', AltRight: 'R Alt', Escape: 'Esc', Space: 'Space', Enter: 'Enter' };
  const keyName = c => !c ? '—' : NAMES[c] || c.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
  const touchDevice = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

  const I = {
    ACTIONS, touchDevice, keys: new Set(), touch: new Set(), bindings: JSON.parse(JSON.stringify(DEFAULTS)), autoGas: false,
    touchSteer: 'drag', autoDrift: false, haptics: true,
    racing: () => false, onPause: () => {}, onBack: () => {}, onDrag: () => {}, listening: null, onRemapped: () => {},
    prevDrift: false, prevItem: false, prevPause: false, pad: null, padPrev: {}, navTimer: 0,
    drag: { id: null, x0: 0, v: 0 }, tilt: { raw: null, zero: 0, v: 0, allowed: null, seen: false }, ad: { since: 0, on: false },
    setBindings(b) {
      I.bindings = JSON.parse(JSON.stringify(DEFAULTS));
      if (b) for (const k of Object.keys(DEFAULTS)) if (Array.isArray(b[k]) && b[k][0]) I.bindings[k] = b[k];
    },
    keyLabel: act => keyName(I.bindings[act][0]) + (I.bindings[act][1] ? ' / ' + keyName(I.bindings[act][1]) : ''),
    remap(act) { I.listening = act; },
    resetBindings() { I.bindings = JSON.parse(JSON.stringify(DEFAULTS)); },
    actionFor(code) { for (const [a] of ACTIONS) if (I.bindings[a].includes(code)) return a; return null; },
    // How far a finger moves sideways for full steering lock.
    dragRange: () => Math.max(46, Math.min(88, innerWidth * 0.1)),
    vibrate(p) { if (I.haptics && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* not supported */ } },

    attach() {
      addEventListener('keydown', e => {
        if (I.listening) {
          e.preventDefault();
          if (e.code !== 'Escape') {
            for (const [a] of ACTIONS) I.bindings[a] = I.bindings[a].filter(c => c !== e.code);
            const list = I.bindings[I.listening]; list.unshift(e.code); if (list.length > 2) list.length = 2;
          }
          const a = I.listening; I.listening = null; I.onRemapped(a); return;
        }
        const act = I.actionFor(e.code);
        if (!act) return;
        if (I.racing() || act === 'drift' || act === 'nitro') e.preventDefault();
        if (act === 'pause' && !e.repeat) { I.onPause(); return; }
        I.keys.add(e.code);
      });
      addEventListener('keyup', e => { I.keys.delete(e.code); });
      addEventListener('blur', () => { I.keys.clear(); I.touch.clear(); I.endDrag(); });
      // Touch buttons: each holds its action while pressed; several can be held at once.
      document.querySelectorAll('[data-act]').forEach(b => {
        const act = b.dataset.act, release = () => { I.touch.delete(act); b.classList.remove('active'); };
        b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } I.touch.add(act); b.classList.add('active'); I.vibrate(8); });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, release);
        b.addEventListener('contextmenu', e => e.preventDefault());
      });
      // Drag-to-steer: put a thumb down anywhere on the left half and slide it sideways.
      const zone = document.getElementById('steerZone');
      if (zone) {
        zone.addEventListener('pointerdown', e => {
          if (I.touchSteer !== 'drag' || I.drag.id !== null) return;
          e.preventDefault(); try { zone.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
          I.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, v: 0 }; I.onDrag(true, e.clientX, e.clientY, 0);
        });
        zone.addEventListener('pointermove', e => {
          if (e.pointerId !== I.drag.id) return;
          const range = I.dragRange(); let dx = e.clientX - I.drag.x0;
          // A floating centre: pushing past full lock drags the centre along, so reversing responds at once.
          if (Math.abs(dx) > range) { I.drag.x0 = e.clientX - Math.sign(dx) * range; dx = Math.sign(dx) * range; }
          const f = dx / range, dead = 0.06;
          I.drag.v = Math.abs(f) < dead ? 0 : Math.sign(f) * (Math.abs(f) - dead) / (1 - dead);
          I.onDrag(true, I.drag.x0, I.drag.y0, dx / range);
        });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, e => { if (e.pointerId === I.drag.id) I.endDrag(); });
        zone.addEventListener('contextmenu', e => e.preventDefault());
      }
      // Tilt-to-steer: turn the phone like a steering wheel. The angle is measured in the plane of the
      // screen and compared with the angle at the start of the race, so it works in any orientation.
      addEventListener('devicemotion', e => {
        const g = e.accelerationIncludingGravity;
        if (!g || g.x == null || g.y == null) return;
        const ang = ((screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0)) * Math.PI / 180;
        const sx = g.x * Math.cos(ang) - g.y * Math.sin(ang), sy = g.x * Math.sin(ang) + g.y * Math.cos(ang);
        if (Math.hypot(sx, sy) < 2.5) return; // phone lying flat: no reliable angle
        I.tilt.raw = Math.atan2(-sx, sy); I.tilt.seen = true;
      });
      // Stop the page from scrolling, bouncing or zooming under your thumbs while racing.
      document.addEventListener('touchmove', e => { if (I.racing()) e.preventDefault(); }, { passive: false });
      document.addEventListener('gesturestart', e => e.preventDefault());
    },
    endDrag() { I.drag = { id: null, x0: 0, v: 0 }; I.onDrag(false); },
    // iPhones ask permission for motion sensors; this must run from a tap.
    requestTilt() {
      const D = window.DeviceMotionEvent;
      if (D && typeof D.requestPermission === 'function') {
        return D.requestPermission().then(r => { I.tilt.allowed = r === 'granted'; return I.tilt.allowed; }).catch(() => { I.tilt.allowed = false; return false; });
      }
      I.tilt.allowed = !!D;
      return Promise.resolve(I.tilt.allowed);
    },
    calibrate() { if (I.tilt.raw !== null) I.tilt.zero = I.tilt.raw; I.tilt.v = 0; },
    tiltSteer() {
      if (I.tilt.raw === null) return 0;
      const d = wrap(I.tilt.raw - I.tilt.zero), dead = 0.035, full = 0.4;
      const s = Math.sign(d) * clamp((Math.abs(d) - dead) / (full - dead), 0, 1);
      I.tilt.v += (s - I.tilt.v) * 0.35;
      return I.tilt.v;
    },
    down(act) { return I.bindings[act].some(c => I.keys.has(c)) || I.touch.has(act); },
    pollPad() {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
      I.pad = pads[0] || null;
      if (!I.pad) return null;
      const b = i => I.pad.buttons[i] && (I.pad.buttons[i].pressed || I.pad.buttons[i].value > 0.4);
      const ax = I.pad.axes[0] || 0;
      const steer = Math.abs(ax) > 0.18 ? Math.sign(ax) * (Math.abs(ax) - 0.18) / 0.82 : (b(15) ? 1 : 0) - (b(14) ? 1 : 0);
      return { steer, gas: b(0) || b(7), brake: b(1) || b(6), drift: b(5) || b(10), nitro: b(2), item: b(4), primal: b(3), pause: b(9) || b(8),
        up: b(12) || (I.pad.axes[1] || 0) < -0.5, down: b(13) || (I.pad.axes[1] || 0) > 0.5, left: b(14) || ax < -0.5, right: b(15) || ax > 0.5, a: b(0), bk: b(1) };
    },
    // The combined input for one frame of racing.
    state() {
      const g = I.pollPad() || {};
      const steerKeys = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      const steerTouch = I.touchSteer === 'drag' ? I.drag.v : I.touchSteer === 'tilt' ? I.tiltSteer() : 0;
      const steer = clamp(steerKeys + (g.steer || 0) + steerTouch, -1, 1);
      let drift = I.down('drift') || !!g.drift;
      // Auto-drift (phones): steering hard for a moment starts a drift; easing off releases the boost.
      if (I.autoDrift) {
        const now = performance.now(), hard = Math.abs(steerTouch);
        if (hard > 0.72) { if (!I.ad.since) I.ad.since = now; if (now - I.ad.since > 180) I.ad.on = true; }
        else if (hard < 0.35) { I.ad.since = 0; I.ad.on = false; }
        drift = drift || I.ad.on;
      }
      const item = I.down('item') || !!g.item, pause = !!g.pause;
      const out = {
        gas: I.down('gas') || !!g.gas || (I.autoGas && !I.down('brake') && !g.brake), brake: I.down('brake') || !!g.brake,
        manualGas: I.down('gas') || !!g.gas, steer, drift, nitro: I.down('nitro') || !!g.nitro, primal: I.down('primal') || !!g.primal,
        driftEdge: drift && !I.prevDrift, item: item && !I.prevItem, pauseEdge: pause && !I.prevPause
      };
      I.prevDrift = drift; I.prevItem = item; I.prevPause = pause; I.padPrev = { ...g };
      if (out.pauseEdge) I.onPause();
      return out;
    },
    // Gamepad menu navigation: d-pad/stick moves focus, A activates, B goes back, Start pauses.
    menuNav(dt, root) {
      const g = I.pollPad();
      if (!g || !root) { I.padPrev = {}; return; }
      const edge = k => g[k] && !I.padPrev[k];
      I.navTimer -= dt;
      const dir = g.up ? 'up' : g.down ? 'down' : g.left ? 'left' : g.right ? 'right' : null;
      if (dir && (edge(dir) || I.navTimer <= 0)) {
        I.navTimer = edge(dir) ? 0.35 : 0.12;
        const items = [...root.querySelectorAll('button:not([disabled]), select, input[type=range]')].filter(el => el.offsetParent !== null);
        const cur = document.activeElement, i = items.indexOf(cur);
        if ((dir === 'left' || dir === 'right') && cur && (cur.tagName === 'SELECT' || cur.type === 'range')) {
          const d = dir === 'right' ? 1 : -1;
          if (cur.tagName === 'SELECT') cur.selectedIndex = clamp(cur.selectedIndex + d, 0, cur.options.length - 1);
          else cur.value = clamp(+cur.value + d * 5, +cur.min, +cur.max);
          cur.dispatchEvent(new Event(cur.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        } else if (items.length) {
          const d = dir === 'down' || dir === 'right' ? 1 : -1;
          (items[i < 0 ? 0 : (i + d + items.length) % items.length]).focus();
        }
      }
      if (!dir) I.navTimer = 0;
      if (edge('a') && document.activeElement && root.contains(document.activeElement)) {
        const el = document.activeElement;
        if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (el.tagName === 'BUTTON') el.click();
      } else if (edge('a')) { const first = root.querySelector('.mainBtn, button'); if (first) first.focus(); }
      if (edge('bk')) I.onBack();
      if (edge('pause')) I.onPause();
      I.padPrev = { ...g }; I.prevPause = !!g.pause; I.prevItem = !!g.item; I.prevDrift = !!g.drift;
    }
  };
  DK.input = I;
})(window.DK = window.DK || {});
