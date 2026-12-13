// Dino-Kart Racer 2: kart and dinosaur models, built from simple shapes.
// Each racer is three meshes: body (kart + torso + back feature), head and tail, so heads can bob and tails can sway.
// Local axes: +z is forward, +y is up, +x is the driver's left.
(function (DK) {
  'use strict';
  const { PI, TAU, tint } = DK.util;
  const { Mesh, box, ell, cone, beam, disc, plate } = DK.gl;
  const HORN = '#f3ead2', DARK = '#213039', MOUTH = '#385443';

  function chassis(m, c) {
    box(m, 0, 0.63, 0, 2.75, 0.53, 3.7, '#293438');
    ell(m, 0, 0.94, 0.1, 1.62, 0.51, 2.0, c.kart, 12, 5);
    ell(m, 0, 1.06, 1.2, 1.35, 0.39, 1.02, c.kart, 10, 5);
    box(m, 0, 0.65, 1.96, 2.25, 0.35, 0.25, c.accent);
    box(m, 0, 0.81, -1.8, 2.45, 0.32, 0.33, '#30363b');
    box(m, 0, 1.05, -1.75, 2.5, 0.14, 0.23, c.accent);
    box(m, 0, 1.42, -1.12, 1.12, 0.95, 0.35, '#2c343a');
    for (const x of [-0.8, 0.8]) { box(m, x, 1.12, 1.75, 0.38, 0.24, 0.12, '#fff4bf'); box(m, x, 0.88, -1.94, 0.45, 0.2, 0.11, '#ff7457'); }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, b = (i + 1) * TAU / 12;
      beam(m, [Math.cos(a) * 0.48, 1.4 + Math.sin(a) * 0.48, 0.91], [Math.cos(b) * 0.48, 1.4 + Math.sin(b) * 0.48, 0.91], 0.075, 0.075, '#273033', 5);
    }
    for (const x of [-1.0, 1.0]) beam(m, [x, 0.85, -1.45], [x, 0.91, -2.05], 0.18, 0.2, '#939b98', 8);
  }
  function eyes(m, ex, ey, ez, s = 1) {
    for (const side of [-1, 1]) {
      ell(m, side * ex, ey, ez, 0.28 * s, 0.33 * s, 0.29 * s, '#fff4dc', 10, 6);
      ell(m, side * (ex + 0.14 * s), ey, ez + 0.16 * s, 0.13 * s, 0.19 * s, 0.14 * s, DARK, 8, 5);
      ell(m, side * (ex + 0.18 * s), ey + 0.05 * s, ez + 0.22 * s, 0.05 * s, 0.06 * s, 0.05 * s, '#ffffff', 6, 4);
    }
  }
  function arms(m, skin, sh = 1.86) {
    for (const side of [-1, 1]) {
      beam(m, [side * 0.59, sh, 0.0], [side * 0.66, 1.38, 0.88], 0.22, 0.17, skin, 7);
      ell(m, side * 0.66, 1.38, 0.88, 0.23, 0.18, 0.24, skin, 8, 4);
    }
  }
  function torso(m, skin, rx = 0.73, ry = 0.83, rz = 0.65, y = 1.6, z = -0.25) {
    ell(m, 0, y, z, rx, ry, rz, skin, 10, 6);
    ell(m, 0, y - 0.05, z + 0.4, rx * 0.66, ry * 0.69, rz * 0.65, tint(skin, 1.25), 10, 5);
  }
  function rexTail(t, skin, long = 1) {
    beam(t, [0, 0, 0], [0, -0.4, -1.02 * long], 0.37, 0.25, skin, 8);
    beam(t, [0, -0.4, -1.02 * long], [0, -0.1, -2.0 * long], 0.25, 0.04, skin, 8);
  }

  // Each species fills body (b), head (h, relative to headPivot) and tail (t, relative to tailPivot).
  const SPECIES = {
    rex(b, h, t, c) {
      torso(b, c.skin); arms(b, c.skin);
      for (let i = 0; i < 4; i++) cone(b, 0, 2.15 - i * 0.22, -0.36 - i * 0.42, 0.22, 0, 0.45, c.accent, 5);
      ell(h, 0, 0.12, 0.03, 0.64, 0.73, 0.53, c.skin, 10, 6);
      ell(h, 0, 0.51, 0.43, 0.83, 0.67, 0.91, c.skin, 12, 7);
      ell(h, 0, 0.34, 1.09, 0.73, 0.35, 0.65, tint(c.skin, 1.13), 12, 6);
      ell(h, 0, 0.13, 0.96, 0.61, 0.12, 0.49, MOUTH, 10, 4);
      eyes(h, 0.64, 0.71, 0.7);
      for (const side of [-1, 1]) {
        ell(h, side * 0.29, 0.51, 1.52, 0.1, 0.065, 0.07, '#315047', 6, 4);
        for (let i = 0; i < 3; i++) cone(h, side * (0.43 + i * 0.05), 0.04, 0.77 + i * 0.19, 0.085, 0, 0.16, '#fff2cf', 5);
      }
      rexTail(t, c.skin);
      return { head: [0, 2.15, 0], tail: [0, 1.62, -0.6] };
    },
    trike(b, h, t, c) {
      torso(b, c.skin, 0.85, 0.8, 0.75, 1.55, -0.3); arms(b, c.skin, 1.8);
      ell(h, 0, 0.1, 0.0, 0.62, 0.62, 0.55, c.skin, 10, 6);
      ell(h, 0, 0.42, 0.45, 0.7, 0.58, 0.78, c.skin, 12, 7);
      beam(h, [0, 0.28, 0.95], [0, 0.12, 1.58], 0.3, 0.04, '#5b4a3c', 8);
      beam(h, [0, 0.6, 1.0], [0, 0.98, 1.3], 0.13, 0.02, HORN, 6);
      for (const side of [-1, 1]) beam(h, [side * 0.3, 0.85, 0.62], [side * 0.5, 1.55, 1.35], 0.13, 0.02, HORN, 6);
      ell(h, 0, 0.98, -0.1, 1.25, 1.08, 0.16, tint(c.skin, 0.78), 14, 7, 0, -0.35);
      ell(h, 0, 0.98, -0.05, 0.9, 0.78, 0.12, c.accent, 12, 6, 0, -0.35);
      for (let i = 0; i < 9; i++) {
        const a = -1.35 + i * 2.7 / 8;
        cone(h, Math.sin(a) * 1.2, 0.98 + Math.cos(a) * 1.02 - 0.1, -0.1 - Math.cos(a) * 0.36, 0.11, 0, 0.3, HORN, 5);
      }
      eyes(h, 0.48, 0.6, 0.86, 0.8);
      beam(t, [0, 0, 0], [0, -0.35, -0.9], 0.4, 0.24, c.skin, 8);
      beam(t, [0, -0.35, -0.9], [0, -0.25, -1.6], 0.24, 0.05, c.skin, 8);
      return { head: [0, 2.05, 0.05], tail: [0, 1.55, -0.7] };
    },
    stego(b, h, t, c) {
      torso(b, c.skin, 0.75, 0.78, 0.85, 1.55, -0.3); arms(b, c.skin, 1.78);
      for (let i = 0; i < 7; i++) {
        const f = i / 6, z = 0.3 - f * 1.5, yTop = 1.55 + 0.78 * Math.sqrt(Math.max(0, 1 - ((z + 0.3) / 0.85) ** 2)) - 0.08;
        const ph = 0.5 + 0.6 * Math.sin(PI * Math.min(1, f * 1.1)), w = 0.22 + 0.14 * Math.sin(PI * f), x = i % 2 ? 0.17 : -0.17;
        plate(b, [x, yTop, z], [x * 1.9, yTop + ph, z - 0.06], [x * 1.2, yTop + ph * 0.45, z + w], [x * 1.2, yTop + ph * 0.45, z - w], i % 2 ? c.accent : tint(c.accent, 0.85));
      }
      beam(h, [0, 0, 0], [0, 0.15, 0.45], 0.33, 0.25, c.skin, 8);
      ell(h, 0, 0.24, 0.62, 0.4, 0.33, 0.52, c.skin, 10, 6);
      ell(h, 0, 0.16, 1.0, 0.3, 0.21, 0.32, tint(c.skin, 1.12), 10, 5);
      ell(h, 0, 0.07, 0.96, 0.25, 0.05, 0.22, MOUTH, 8, 4);
      eyes(h, 0.3, 0.36, 0.72, 0.62);
      beam(t, [0, 0, 0], [0, -0.25, -1.1], 0.34, 0.22, c.skin, 8);
      beam(t, [0, -0.25, -1.1], [0, -0.05, -2.1], 0.22, 0.08, c.skin, 8);
      plate(t, [0, 0.25, -0.5], [0, 0.7, -0.6], [0, 0.4, -0.3], [0, 0.4, -0.8], c.accent);
      for (const side of [-1, 1]) {
        beam(t, [0, -0.05, -1.95], [side * 0.6, 0.3, -2.2], 0.09, 0.01, HORN, 5);
        beam(t, [0, -0.1, -1.7], [side * 0.55, 0.25, -1.8], 0.09, 0.01, HORN, 5);
      }
      return { head: [0, 2.0, 0.15], tail: [0, 1.55, -0.85] };
    },
    spino(b, h, t, c) {
      torso(b, c.skin, 0.7, 0.82, 0.65); arms(b, c.skin);
      const base = [], top = [];
      for (let i = 0; i <= 8; i++) {
        const f = i / 8, z = 0.35 - f * 1.7, inside = Math.max(0, 1 - ((z + 0.25) / 0.7) ** 2);
        const y0 = Math.max(1.75, 1.6 + 0.82 * Math.sqrt(inside) - 0.12);
        base.push([0, y0, z]); top.push([0, y0 + 0.2 + 1.75 * Math.pow(Math.sin(PI * f), 0.8), z - 0.08]);
      }
      for (let i = 0; i < 8; i++) {
        b.quad(base[i], base[i + 1], top[i + 1], top[i], c.accent, [1, 0, 0]);
        b.quad(base[i], top[i], top[i + 1], base[i + 1], c.accent, [-1, 0, 0]);
        beam(b, base[i], top[i], 0.05, 0.03, tint(c.skin, 0.7), 4);
      }
      ell(h, 0, 0.1, 0.05, 0.55, 0.65, 0.5, c.skin, 10, 6);
      ell(h, 0, 0.45, 0.45, 0.55, 0.45, 0.7, c.skin, 12, 6);
      ell(h, 0, 0.32, 1.25, 0.3, 0.22, 0.78, tint(c.skin, 1.12), 12, 6);
      ell(h, 0, 0.15, 1.12, 0.26, 0.09, 0.68, '#5a3424', 10, 4);
      ell(h, 0, 0.64, 0.95, 0.08, 0.13, 0.28, c.accent, 8, 4);
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) cone(h, side * 0.2, 0.08, 0.75 + i * 0.26, 0.06, 0, 0.13, '#fff2cf', 4);
      eyes(h, 0.44, 0.62, 0.62, 0.75);
      beam(t, [0, 0, 0], [0, -0.35, -1.1], 0.34, 0.24, c.skin, 8);
      beam(t, [0, -0.35, -1.1], [0, -0.15, -2.45], 0.24, 0.05, c.skin, 8);
      return { head: [0, 2.15, 0.0], tail: [0, 1.62, -0.6] };
    },
    raptor(b, h, t, c) {
      torso(b, c.skin, 0.55, 0.78, 0.55, 1.62, -0.2); arms(b, c.skin);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++)
        plate(b, [side * 0.62, 1.7 - i * 0.16, 0.2 + i * 0.22], [side * 0.95, 1.45 - i * 0.16, 0.05 + i * 0.22], [side * 0.7, 1.62 - i * 0.16, 0.32 + i * 0.22], [side * 0.7, 1.62 - i * 0.16, 0.08 + i * 0.22], c.accent);
      for (let i = 0; i < 3; i++) ell(b, 0, 2.2 - i * 0.2, -0.3 - i * 0.3, 0.35, 0.06, 0.12, tint(c.skin, 0.75), 6, 3);
      beam(h, [0, 0, 0], [0, 0.35, 0.25], 0.27, 0.2, c.skin, 8);
      ell(h, 0, 0.52, 0.45, 0.42, 0.35, 0.55, c.skin, 10, 6);
      ell(h, 0, 0.42, 0.98, 0.23, 0.17, 0.46, tint(c.skin, 1.12), 10, 5);
      ell(h, 0, 0.3, 0.95, 0.2, 0.05, 0.4, MOUTH, 8, 4);
      beam(h, [0, 0.78, 0.35], [0, 1.3, -0.2], 0.1, 0.01, c.accent, 5);
      for (const side of [-1, 1]) beam(h, [side * 0.13, 0.74, 0.28], [side * 0.34, 1.18, -0.3], 0.09, 0.01, c.accent, 5);
      beam(h, [0, 0.7, 0.1], [0, 1.06, -0.42], 0.09, 0.01, c.accent, 5);
      eyes(h, 0.34, 0.6, 0.56, 0.75);
      beam(t, [0, 0, 0], [0, -0.15, -1.3], 0.26, 0.16, c.skin, 8);
      beam(t, [0, -0.15, -1.3], [0, 0.05, -2.75], 0.16, 0.04, c.skin, 8);
      for (const side of [-1, 0, 1]) plate(t, [0, 0.02, -2.2], [side * 0.35, 0.1, -3.05], [side * 0.18, 0.18, -2.6], [side * 0.18, -0.06, -2.6], c.accent);
      return { head: [0, 2.2, 0.05], tail: [0, 1.6, -0.55] };
    },
    ankylo(b, h, t, c) {
      const shell = tint(c.skin, 0.78);
      ell(b, 0, 1.45, -0.35, 1.08, 0.74, 1.08, shell, 12, 6);
      ell(b, 0, 1.3, 0.22, 0.6, 0.5, 0.45, tint(c.skin, 1.2), 10, 5);
      arms(b, c.skin, 1.6);
      for (const [rr, n, y] of [[0.42, 6, 0.93], [0.74, 9, 0.7]]) for (let j = 0; j < n; j++) {
        const a = j * TAU / n + rr;
        cone(b, Math.cos(a) * 1.08 * rr, 1.45 + 0.74 * y, -0.35 + Math.sin(a) * 1.08 * rr, 0.12, 0, 0.22, c.accent, 5);
      }
      for (const [x, z] of [[0.3, -0.1], [-0.42, -0.45], [0.1, -0.75], [-0.15, 0.1], [0.55, -0.55]]) ell(b, x, 2.08, z, 0.2, 0.1, 0.18, '#5f9e45', 7, 3);
      for (const side of [-1, 1]) for (const z of [-0.95, -0.5, -0.05])
        beam(b, [side * 1.0, 1.42, z], [side * 1.5, 1.52, z - 0.12], 0.12, 0.01, HORN, 5);
      ell(h, 0, 0.2, 0.45, 0.52, 0.35, 0.52, c.skin, 10, 6);
      ell(h, 0, 0.38, 0.42, 0.48, 0.14, 0.46, shell, 10, 4);
      for (const side of [-1, 1]) beam(h, [side * 0.38, 0.36, 0.15], [side * 0.64, 0.46, -0.12], 0.1, 0.01, HORN, 5);
      ell(h, 0, 0.1, 0.86, 0.32, 0.18, 0.26, tint(c.skin, 1.15), 8, 4);
      eyes(h, 0.38, 0.32, 0.62, 0.6);
      beam(t, [0, 0, 0], [0, -0.15, -1.2], 0.28, 0.18, c.skin, 8);
      ell(t, 0, -0.15, -1.45, 0.5, 0.36, 0.44, '#d9c9a4', 10, 5);
      for (const side of [-1, 1]) cone(t, side * 0.42, -0.2, -1.45, 0.12, 0, 0.3, HORN, 5);
      return { head: [0, 1.92, 0.3], tail: [0, 1.35, -1.3] };
    },
    para(b, h, t, c) {
      torso(b, c.skin); arms(b, c.skin);
      for (let i = 0; i < 4; i++) ell(b, 0, 2.3 - i * 0.2, -0.3 - i * 0.35, 0.08, 0.14, 0.2, c.accent, 6, 3);
      ell(h, 0, 0.12, 0.05, 0.55, 0.68, 0.5, c.skin, 10, 6);
      ell(h, 0, 0.48, 0.42, 0.52, 0.48, 0.58, c.skin, 12, 6);
      ell(h, 0, 0.3, 1.0, 0.4, 0.15, 0.5, tint(c.skin, 1.22), 12, 5);
      beam(h, [0, 0.78, 0.3], [0, 1.25, -0.55], 0.17, 0.14, c.accent, 8);
      beam(h, [0, 1.25, -0.55], [0, 1.42, -1.3], 0.14, 0.08, c.accent, 8);
      eyes(h, 0.45, 0.62, 0.62, 0.8);
      rexTail(t, c.skin);
      return { head: [0, 2.15, 0], tail: [0, 1.62, -0.6] };
    },
    pachy(b, h, t, c) {
      torso(b, c.skin); arms(b, c.skin);
      ell(h, 0, 0.12, 0.03, 0.58, 0.68, 0.5, c.skin, 10, 6);
      ell(h, 0, 0.38, 0.55, 0.55, 0.42, 0.55, c.skin, 12, 6);
      ell(h, 0, 0.25, 1.0, 0.35, 0.22, 0.35, tint(c.skin, 1.12), 10, 5);
      ell(h, 0, 0.13, 0.95, 0.3, 0.06, 0.28, MOUTH, 8, 4);
      ell(h, 0, 0.84, 0.3, 0.64, 0.56, 0.64, c.accent, 14, 7);
      for (let j = 0; j < 11; j++) { const a = j * TAU / 11; cone(h, Math.cos(a) * 0.62, 0.52, 0.3 + Math.sin(a) * 0.62, 0.08, 0, 0.18, tint(c.skin, 0.65), 5); }
      eyes(h, 0.46, 0.56, 0.74, 0.8);
      rexTail(t, c.skin, 0.9);
      return { head: [0, 2.15, 0], tail: [0, 1.62, -0.6] };
    }
  };
  const SPECIES_OF = { rex: 'rex', frost: 'trike', spike: 'stego', ember: 'spino', tango: 'raptor', moss: 'ankylo', echo: 'para', pebble: 'pachy' };

  // One wheel at the origin, axle along x, so it can be drawn four times, steered and spun.
  function wheel(m, c) {
    ell(m, 0, 0, 0, 0.53, 0.61, 0.63, '#22282d', 12, 7);
    ell(m, 0.2, 0, 0, 0.16, 0.35, 0.37, '#d0bda1', 10, 5);
    ell(m, 0.26, 0, 0, 0.08, 0.18, 0.2, c.kart, 8, 4);
    box(m, 0.22, 0, 0, 0.05, 0.5, 0.08, '#3a3f44');
  }
  const WHEELS = [[-1.38, 1.2, true], [1.38, 1.2, true], [-1.38, -1.22, false], [1.38, -1.22, false]];
  function buildRacer(R, racer, paintIndex) {
    const c = DK.colorsFor(racer, paintIndex), b = new Mesh(), h = new Mesh(), t = new Mesh(), w = new Mesh();
    chassis(b, c); wheel(w, c);
    const piv = SPECIES[SPECIES_OF[racer.id]](b, h, t, c);
    return { body: R.upload(b), head: R.upload(h), tail: R.upload(t), wheel: R.upload(w), wheels: WHEELS, headPivot: piv.head, tailPivot: piv.tail, colors: c };
  }

  function buildProps(R) {
    const P = {}, mk = f => { const m = new Mesh(); f(m); return R.upload(m); };
    P.shadow = mk(m => disc(m, 0, 0, 0, 1.9, 2.3, '#343b35', 18));
    P.crystal = mk(m => { cone(m, 0, -0.8, 0, 0, 0.72, 0.8, '#51d8cf', 6); cone(m, 0, 0, 0, 0.72, 0, 1.05, '#99fff0', 6); });
    P.ring = mk(m => { for (let i = 0; i < 22; i++) { const a = i * TAU / 22, b = (i + 1) * TAU / 22; beam(m, [Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88], [Math.cos(b) * 0.88, 0, Math.sin(b) * 0.88], 0.065, 0.065, '#ffdb70', 5); } });
    P.spark = {};
    for (const [k, col] of [['boost', '#ffdc75'], ['t1', '#6fd3ff'], ['t2', '#ffa13d'], ['t3', '#d07bff'], ['dust', '#d8c7a6'], ['snow', '#f4fbff'], ['tar', '#3a2f36']])
      P.spark[k] = mk(m => ell(m, 0, 0, 0, 0.17, 0.17, 0.35, col, 6, 3));
    P.smoke = mk(m => ell(m, 0, 0, 0, 1, 1, 1, '#a69c8d', 7, 4));
    P.bug = mk(m => {
      ell(m, 0, 0.53, 0, 0.72, 0.48, 1.25, '#8457b7', 12, 5);
      for (let j = 0; j < 5; j++) ell(m, 0, 0.6 + (2 - Math.abs(2 - j)) * 0.06, -0.78 + j * 0.37, 0.69, 0.32, 0.21, j % 2 ? '#b28be8' : '#67399e', 9, 4);
      ell(m, 0, 0.55, 1.03, 0.63, 0.39, 0.43, '#e6c0ff', 9, 4);
      for (const d of [-1, 1]) { ell(m, d * 0.36, 0.69, 1.31, 0.12, 0.12, 0.12, '#ffdf72', 6, 4); for (let j = 0; j < 4; j++) beam(m, [d * 0.5, 0.45, -0.8 + j * 0.4], [d * 0.94, 0.13, -0.95 + j * 0.4], 0.07, 0.045, '#593480', 5); }
    });
    P.tar = mk(m => { ell(m, 0, 0.08, 0, 1.8, 0.11, 1.5, '#302b42', 12, 4); ell(m, 0.4, 0.16, 0.25, 0.8, 0.12, 0.65, '#674e72', 8, 4); });
    P.shield = mk(m => {
      for (const y of [0.85, 1.45, 2.05]) { const r = 1.95 - Math.abs(y - 1.45) * 0.5; for (let i = 0; i < 20; i++) { const a = i * TAU / 20, b = (i + 0.76) * TAU / 20; beam(m, [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r], 0.065, 0.065, '#79eaff', 4); } }
    });
    P.star = mk(m => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5, b2 = a + TAU / 10; m.tri([0, 0, 0], [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0], [Math.cos(b2) * 0.13, Math.sin(b2) * 0.13, 0], '#ffe066'); m.tri([0, 0, 0], [Math.cos(b2) * 0.13, Math.sin(b2) * 0.13, 0], [Math.cos(a + TAU / 5) * 0.32, Math.sin(a + TAU / 5) * 0.32, 0], '#ffd23f'); } });
    // Floating letters for the R-O-A-R challenge (about 2.2 m tall).
    const gold = '#ffcf61', rim = '#a35a12';
    P.letter = {
      R: mk(m => { box(m, -0.55, 0, 0, 0.42, 2.2, 0.42, gold); box(m, 0.05, 0.9, 0, 1.0, 0.4, 0.42, gold); box(m, 0.05, 0.1, 0, 1.0, 0.4, 0.42, gold); box(m, 0.6, 0.5, 0, 0.4, 0.8, 0.42, gold); beam(m, [0, 0.0, 0], [0.75, -1.1, 0], 0.22, 0.22, gold, 6); box(m, 0, 0, -0.24, 1.8, 2.4, 0.06, rim); }),
      O: mk(m => { for (let i = 0; i < 16; i++) { const a = i * TAU / 16, b2 = (i + 1) * TAU / 16; beam(m, [Math.cos(a) * 0.75, Math.sin(a) * 1.0, 0], [Math.cos(b2) * 0.75, Math.sin(b2) * 1.0, 0], 0.22, 0.22, gold, 6); } ell(m, 0, 0, -0.24, 0.95, 1.2, 0.04, rim, 12, 3); }),
      A: mk(m => { beam(m, [-0.75, -1.1, 0], [0, 1.1, 0], 0.22, 0.22, gold, 6); beam(m, [0.75, -1.1, 0], [0, 1.1, 0], 0.22, 0.22, gold, 6); box(m, 0, -0.25, 0, 0.9, 0.36, 0.42, gold); box(m, 0, 0, -0.24, 1.8, 2.4, 0.06, rim); })
    };
    P.meteor = mk(m => {
      ell(m, 0, 0, 0, 2.3, 2.1, 2.4, '#3d2b27', 9, 6); ell(m, 0.9, -0.5, 0.8, 1.3, 1.2, 1.3, '#4a3530', 8, 5);
      for (const [x, y, z] of [[0.8, 0.6, 1.6], [-1.3, 0.2, 1.4], [0.2, -1.4, 1.5], [1.6, 0.4, -0.6]]) ell(m, x, y, z, 0.5, 0.45, 0.4, '#ff8e3c', 6, 4);
      cone(m, 0, 1.4, 0, 1.6, 0, 3.2, '#ff7a2a', 7); cone(m, 0.5, 1.2, 0.4, 0.9, 0, 4.6, '#ffd36b', 6); cone(m, -0.5, 1.1, -0.3, 0.7, 0, 3.8, '#ffb347', 6);
    });
    P.warn = mk(m => { for (let i = 0; i < 24; i++) { const a = i * TAU / 24, b2 = (i + 1) * TAU / 24; beam(m, [Math.cos(a) * 3, 0, Math.sin(a) * 3], [Math.cos(b2) * 3, 0, Math.sin(b2) * 3], 0.14, 0.14, '#ff4b3a', 4); } });
    P.ptero = mk(m => {
      ell(m, 0, 0, 0, 0.6, 0.55, 1.6, '#c9784a', 10, 6); ell(m, 0, 0.4, 1.6, 0.4, 0.4, 0.7, '#c9784a', 8, 5);
      beam(m, [0, 0.45, 2.1], [0, 0.35, 3.3], 0.18, 0.02, '#f0c77a', 6); beam(m, [0, 0.6, 1.5], [0, 1.3, 0.6], 0.14, 0.02, '#a8582f', 6);
      for (const sd of [-1, 1]) { m.tri([0, 0.2, 0.9], [sd * 5.2, 0.9, -0.4], [0, 0.2, -0.9], '#b5643c'); m.tri([0, 0.2, 0.9], [0, 0.2, -0.9], [sd * 5.2, 0.9, -0.4], '#9c5131'); }
      for (const sd of [-1, 1]) beam(m, [sd * 0.3, -0.4, 0.2], [sd * 0.5, -1.6, 0.1], 0.08, 0.06, '#6b3b26', 5);
    });
    P.burst = mk(m => { for (let i = 0; i < 28; i++) { const a = i * TAU / 28, b2 = (i + 1) * TAU / 28; beam(m, [Math.cos(a), 0, Math.sin(a)], [Math.cos(b2), 0, Math.sin(b2)], 0.06, 0.06, '#ffffff', 4); } });
    // Hazards: a small walking herd dinosaur (faces +z), a snowball, a tar geyser column and a lava bomb.
    P.herd = mk(m => {
      ell(m, 0, 1.3, 0, 0.75, 0.7, 1.35, '#6f9a5a', 10, 6); ell(m, 0, 1.45, 0.2, 0.55, 0.45, 0.9, '#8cb874', 8, 5);
      beam(m, [0, 1.6, 1.1], [0, 2.3, 1.9], 0.32, 0.22, '#6f9a5a', 6); ell(m, 0, 2.4, 2.15, 0.34, 0.3, 0.5, '#7aa665', 8, 5);
      for (const sd of [-1, 1]) ell(m, sd * 0.18, 2.5, 2.35, 0.07, 0.07, 0.07, '#1b2226', 5, 3);
      beam(m, [0, 1.35, -1.2], [0, 1.0, -2.6], 0.3, 0.05, '#6f9a5a', 6);
      for (const [x, z] of [[-0.45, 0.7], [0.45, 0.7], [-0.45, -0.7], [0.45, -0.7]]) beam(m, [x, 1.0, z], [x, 0, z], 0.2, 0.17, '#557a45', 5);
      for (let k = 0; k < 4; k++) cone(m, 0, 1.85, 0.6 - k * 0.45, 0.16, 0, 0.45, '#d9b65a', 4);
    });
    P.snowball = mk(m => { ell(m, 0, 0, 0, 2.6, 2.6, 2.6, '#f4f9fc', 12, 8); for (const [x, y, z] of [[1.6, 1.2, 1.4], [-1.8, -0.4, 1.3], [0.3, -1.9, -1.4], [-0.8, 1.6, -1.7]]) ell(m, x, y, z, 0.9, 0.7, 0.8, '#dbe9f2', 7, 4); ell(m, 1.2, 0.4, -2.0, 0.4, 0.4, 0.4, '#6d7680', 5, 3); });
    P.geyser = mk(m => { cone(m, 0, 0, 0, 1.4, 0.55, 7, '#1d1719', 9); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ell(m, Math.cos(a) * 0.9, 6.6 + (k % 2) * 0.5, Math.sin(a) * 0.9, 0.75, 0.6, 0.75, '#2a2224', 7, 4); } ell(m, 0, 7.2, 0, 1.1, 0.8, 1.1, '#3a3032', 8, 5); });
    P.bomb = mk(m => { ell(m, 0, 0, 0, 1.3, 1.2, 1.3, '#2b2022', 8, 5); for (const [x, y, z] of [[0.7, 0.5, 0.8], [-0.8, 0.2, 0.7], [0.2, -0.8, -0.8], [-0.4, 0.8, -0.6]]) ell(m, x, y, z, 0.35, 0.3, 0.3, '#ff7a2a', 6, 4); cone(m, 0, 0.8, 0, 0.9, 0, 3.2, '#ff9a3c', 6); });
    // Adventure: a portal arch per world (gate faces the road, pillars along local z), lock bars, trophies and crates.
    P.portal = (DK.ADV ? DK.ADV.WORLDS : []).map(w => mk(m => {
      const shade = (col, f) => '#' + tint(col, f).map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''), c = w.color, dark = shade(c, 0.55), light = shade(c, 1.35);
      for (const z of [-4.8, 4.8]) { box(m, 0, 3.6, z, 1.4, 7.2, 1.4, '#d8b47c'); box(m, 0, 0.6, z, 2, 1.2, 2, '#65524b'); box(m, 0, 7.4, z, 1.8, 0.7, 1.8, c); }
      box(m, 0, 7.9, 0, 1.6, 1.1, 11.2, dark); box(m, 0, 8.6, 0, 1.2, 0.5, 6, c);
      box(m, 0.05, 3.6, 0, 0.12, 6.6, 8.2, light); box(m, 0.12, 3.6, 0, 0.08, 4.6, 6, c);
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; box(m, 0.2, 3.6 + Math.sin(a) * 2.6, Math.cos(a) * 3.2, 0.1, 0.5, 0.5, '#fff7d6'); }
    }));
    P.bars = mk(m => { for (let k = -3; k <= 3; k++) beam(m, [0.4, 0.2, k * 1.25], [0.4, 7.2, k * 1.25], 0.22, 0.22, '#3a3f44', 6); box(m, 0.4, 3.6, 0, 0.3, 0.5, 9, '#3a3f44'); });
    P.trophy = mk(m => { box(m, 0, 0.15, 0, 0.9, 0.3, 0.9, '#7a5320'); beam(m, [0, 0.3, 0], [0, 0.9, 0], 0.14, 0.14, '#ffcf61', 6); cone(m, 0, 0.9, 0, 0.18, 0.62, 0.9, '#ffcf61', 10); for (const sd of [-1, 1]) ell(m, sd * 0.68, 1.4, 0, 0.18, 0.3, 0.08, '#ffb347', 6, 4); });
    P.crate = mk(m => {
      box(m, 0, 0.85, 0, 1.7, 1.7, 1.7, '#ffb347');
      for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) box(m, x, 0.85, z, 0.22, 1.76, 0.22, '#a35a12');
      for (const y of [0.05, 1.65]) { box(m, 0, y, -0.8, 1.76, 0.22, 0.22, '#a35a12'); box(m, 0, y, 0.8, 1.76, 0.22, 0.22, '#a35a12'); box(m, -0.8, y, 0, 0.22, 0.22, 1.76, '#a35a12'); box(m, 0.8, y, 0, 0.22, 0.22, 1.76, '#a35a12'); }
      box(m, 0, 1.0, 0.87, 0.28, 0.75, 0.04, '#fff3c4'); box(m, 0, 0.45, 0.87, 0.28, 0.22, 0.04, '#fff3c4');
    });
    P.podium = mk(m => {
      box(m, 0, 1.6, 0, 6, 3.2, 6, '#ffcf61'); box(m, -6.4, 1.0, 0, 6, 2.0, 6, '#d8dde0'); box(m, 6.4, 0.6, 0, 6, 1.2, 6, '#d39a63');
      box(m, 0, 3.3, 3.02, 1.6, 0.9, 0.05, '#7a5a1c'); box(m, 0, -0.02, 0, 21, 0.2, 9, '#3b4b4f');
    });
    return P;
  }

  DK.models = { buildRacer, buildProps, SPECIES_OF };
})(window.DK = window.DK || {});
