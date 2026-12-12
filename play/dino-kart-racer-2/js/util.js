// Dino-Kart Racer 2: shared maths helpers and a seeded random number generator.
// Every game file adds itself to the global DK object; there is no build step.
(function (DK) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (x, m) => ((x % m) + m) % m;
  const wrap = x => mod(x + PI, TAU) - PI;
  const len = (x, z) => Math.hypot(x, z);
  const sign = x => (x > 0 ? 1 : x < 0 ? -1 : 0);

  // Small linear congruential generator, so tracks and scenery look the same on every visit.
  function makeRng(seed) {
    let s = seed >>> 0;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    return { rnd, range: (a, b) => mix(a, b, rnd()), pick: arr => arr[Math.floor(rnd() * arr.length)] };
  }

  const hex = h => {
    if (Array.isArray(h)) return h;
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };
  const tint = (c, f) => hex(c).map(v => clamp(v * f, 0, 1));
  const toHex = c => '#' + hex(c).map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');

  function timeText(t) {
    if (!Number.isFinite(t)) return '—';
    const cs = Math.floor(t * 100), m = Math.floor(cs / 6000), s = Math.floor(cs / 100) % 60;
    return `${m}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
  }

  DK.util = { PI, TAU, clamp, mix, mod, wrap, len, sign, makeRng, hex, tint, toHex, timeText };
})(window.DK = window.DK || {});
