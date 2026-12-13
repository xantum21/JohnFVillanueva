// Dino-Kart Racer 2: builds the static world for a track: terrain that follows the road's hills,
// the road itself, ramps, boost pads, signs and themed scenery. Everything is merged into one mesh.
(function (DK) {
  'use strict';
  const { PI, TAU, clamp, mix, mod, wrap, makeRng, tint } = DK.util;
  const { Mesh, box, ell, cone, beam, disc } = DK.gl;

  const THEMES = {
    island: { road: '#4b5051', road2: '#494e50', shoulder: '#af9670', edge: '#f0ddab', curbA: '#f4dfb8', curbB: '#df794f', center: '#a2a4a0', mountains: ['#78958d', '#8ca49b', '#6d958b'], amp: 1, signPost: '#5e4c3d', sign: '#263d41', arrow: '#ffdf78' },
    tar: { road: '#4a4746', road2: '#474443', shoulder: '#8f7a5c', edge: '#e8d3a3', curbA: '#e9d7b0', curbB: '#b9583c', center: '#a29d94', mountains: ['#8b6f55', '#9a7c5e', '#7a604a'], amp: 0.8, signPost: '#4a3a2c', sign: '#3a2a20', arrow: '#ffcf61' },
    ice: { road: '#5d6873', road2: '#5a6570', shoulder: '#c4d3dc', edge: '#ffffff', curbA: '#ffffff', curbB: '#4f9fd6', center: '#c7d3db', mountains: ['#c7d8e2', '#b5c9d6', '#dbe7ee'], amp: 1.7, signPost: '#5b6a75', sign: '#1f4a66', arrow: '#ffffff' },
    lava: { road: '#2f3134', road2: '#2c2e31', shoulder: '#5a4a45', edge: '#ffb347', curbA: '#ffcf61', curbB: '#c8442c', center: '#7a7470', mountains: ['#4a3a3a', '#5a4342', '#3f3133'], amp: 1.2, signPost: '#2a2224', sign: '#3d1d1a', arrow: '#ffb347' }
  };

  function groundColors(theme, x, z, rng, def, mirror) {
    const mx = mirror ? -x : x;
    if (theme === 'island') {
      if (mx > 205 && z < -65) return ['#947454', '#aa8153', '#9b7654'];
      if (z > 135 && mx < 40) return ['#6b9f55', '#78ad60', '#6d9f64'];
      if (mx > 260 && z > 55) return ['#c0ad76', '#bda36c', '#cdb982'];
      if (z < -205) return ['#8caa63', '#99b56c', '#92af6a'];
      return ['#659a54', '#73a65c', '#6da15a'];
    }
    if (theme === 'tar') return (Math.sin(x * 0.011) + Math.cos(z * 0.013)) > 0.6 ? ['#5d5040', '#66573f', '#54493a'] : ['#7d6a4c', '#8a7552', '#71603f'];
    if (theme === 'ice') return (Math.sin(x * 0.017 + z * 0.009)) > 0.75 ? ['#b9cfdc', '#c4d8e4', '#aec6d4'] : ['#e9f2f6', '#dfeaf0', '#f4f9fb'];
    return (Math.sin(x * 0.02) * Math.cos(z * 0.018)) > 0.5 ? ['#4a2f2a', '#55352d', '#422a26'] : ['#3c3236', '#463a3d', '#352c30'];
  }

  function buildWorld(R, trk) {
    const def = trk.def, th = THEMES[def.theme], rng = makeRng(def.seed), { range, pick, rnd } = rng;
    const world = new Mesh(), W = trk.W, L = trk.L, b = trk.bounds;
    const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    const heights = new Map();
    function ground(x, z) {
      const n = trk.nearest(x, z), rise = clamp((n.d - 25) / 58, 0, 1);
      const far = -0.7 + n.y * 0.6 + th.amp * (1.9 * Math.sin(x * 0.023) + 1.4 * Math.cos(z * 0.026) + 0.8 * Math.sin((x + z) * 0.041));
      // Flat run-off beside the road (karts can drive here), then the land rolls away.
      if (n.d < W + 9) return n.y - 0.05;
      const land = mix(mix(n.y - 0.05, n.y - 0.7, clamp((n.d - W - 9) / 8, 0, 1)), far, rise);
      // Shortcut corridors are levelled, with the land easing back up beside them.
      for (const c of trk.cuts) {
        const q = trk.cutLocal(c, x, z);
        if (q.t > -0.08 && q.t < 1.08 && Math.abs(q.d) < c.hw + 16) return mix(q.y - 0.05, land, clamp((Math.abs(q.d) - c.hw - 5) / 11, 0, 1));
      }
      return land;
    }
    // Terrain height, flattened under the podium so it stands level.
    const flat = (x, z) => { const y = ground(x, z); if (!podium) return y; const d = Math.hypot(x - podium.x, z - podium.z); return d > 30 ? y : mix(podium.y, y, clamp((d - 16) / 14, 0, 1)); };
    const gy = (x, z) => { const k = x + ',' + z; if (!heights.has(k)) heights.set(k, flat(x, z)); return heights.get(k); };

    // Podium spot for the end-of-race ceremony: beside the start, away from the road.
    let podium = null;
    for (const [s, o] of [[40, -(W + 34)], [40, W + 34], [-60, -(W + 34)], [-60, W + 34], [120, -(W + 40)], [120, W + 40]]) {
      const p = trk.road(s, o, 0), n = trk.nearest(p[0], p[2]);
      if (n.d > W + 24) { const a = trk.at(s); podium = { x: p[0], z: p[2], y: ground(p[0], p[2]), yaw: a.yaw + (o < 0 ? -PI / 2 : PI / 2) }; break; }
    }
    // Keep the podium and the ceremony camera's orbit free of trees and rocks.
    const clear = (x, z, r) => (!podium || Math.hypot(x - podium.x, z - podium.z) > r + 22) && (!trk.cuts.length || trk.cutDist(x, z) > 12 + r * 0.3);

    // Terrain.
    const step = 15, minX = Math.floor((b.minX - 230) / step) * step, maxX = b.maxX + 230, minZ = Math.floor((b.minZ - 230) / step) * step, maxZ = b.maxZ + 230;
    for (let x = minX; x < maxX; x += step) for (let z = minZ; z < maxZ; z += step) {
      const a = [x, gy(x, z), z], bb = [x, gy(x, z + step), z + step], c = [x + step, gy(x + step, z + step), z + step], d = [x + step, gy(x + step, z), z];
      const pal = groundColors(def.theme, x, z, rng, def, trk.mirror);
      world.tri(a, bb, c, pick(pal)); world.tri(a, c, d, pick(pal));
    }
    const waterY = def.theme === 'lava' ? -2.4 : -3;
    world.quad([cx - 2400, waterY, cz - 2400], [cx - 2400, waterY, cz + 2400], [cx + 2400, waterY, cz + 2400], [cx + 2400, waterY, cz - 2400], def.water, [0, 1, 0]);
    for (let i = 0; i < 35; i++) {
      const a = i * TAU / 35 + range(-0.07, 0.07), r = range(670, 1000), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = range(40, 125);
      cone(world, x, -4, z, range(55, 125), range(0, 12), h, pick(th.mountains), 7);
      if (def.theme === 'ice' || (def.theme === 'tar' && h > 100)) cone(world, x, -4 + h * 0.72, z, 30, 0, h * 0.3, def.theme === 'ice' ? '#ffffff' : '#a8906f', 7);
    }
    const baseEnd = world.v.length / 9;

    // Road, in three passes so the canvas fallback can layer it: shoulder, asphalt, then markings.
    function strip(s0, s1, o0, o1, y, col) { world.quad(trk.road(s0, o0, y), trk.road(s1, o0, y), trk.road(s1, o1, y), trk.road(s0, o1, y), col, [0, 1, 0]); }
    const roadN = Math.ceil(L / 2.6), segs = [];
    for (let i = 0; i < roadN; i++) segs.push([i * L / roadN, (i + 1) * L / roadN, i]);
    for (const [a, bS] of segs) strip(a, bS, -W - 2.2, W + 2.2, 0.01, th.shoulder);
    const shoulderEnd = world.v.length / 9;
    for (const [a, bS, i] of segs) strip(a, bS, -W, W, 0.065, i % 7 === 0 ? th.road2 : th.road);
    const asphaltEnd = world.v.length / 9;
    for (const [a, bS] of segs) {
      strip(a, bS, -W + 0.15, -W + 0.55, 0.09, th.edge); strip(a, bS, W - 0.55, W - 0.15, 0.09, th.edge);
      const c = Math.floor(a / 4) % 2 ? th.curbA : th.curbB;
      strip(a, bS, -W - 1.35, -W, 0.08, c); strip(a, bS, W, W + 1.35, 0.08, c);
      if (Math.floor(a / 10) % 2 === 0) strip(a, bS, -0.1, 0.1, 0.095, th.center);
    }
    for (const z of trk.zones) {
      if (z.type === 'lava') {
        const n = Math.ceil((z.s1 - z.s0) / 2.6);
        for (let i = 0; i < n; i++) {
          const a = mix(z.s0, z.s1, i / n), bS = mix(z.s0, z.s1, (i + 1) / n);
          strip(a, bS, z.o0, z.o1, 0.04, i % 3 ? '#ff6a1f' : '#ff8e3c');
          strip(a, bS, z.o0 > 0 ? z.o0 - 0.4 : z.o1, z.o0 > 0 ? z.o0 : z.o1 + 0.4, 0.045, '#3a2420');
        }
        continue;
      }
      const col = z.type === 'tar' ? '#1d1719' : '#cfeeff', n = Math.max(4, Math.ceil((z.s1 - z.s0) / 1.3));
      for (let i = 0; i < n; i++) {
        // An oval patch: narrow at both ends, full width in the middle.
        const a = mix(z.s0, z.s1, i / n), bS = mix(z.s0, z.s1, (i + 1) / n), w = 0.3 + 0.7 * Math.sqrt(Math.sin(PI * (i + 0.5) / n));
        const o0 = mix(z.o0, (z.o0 + z.o1) / 2, 1 - w), o1 = mix(z.o1, (z.o0 + z.o1) / 2, 1 - w);
        strip(a, bS, Math.max(o0, -W), Math.min(o1, W), 0.1, col);
      }
    }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) strip(i * 1.25 - 1.25, (i + 1) * 1.25 - 1.25, -W + j * W / 8, -W + (j + 1) * W / 8, 0.105, (i + j) % 2 ? '#172f36' : '#f5eddb');
    for (let k = 0; k < 8; k++) {
      const s = -7 - Math.floor(k / 2) * 6, o = k % 2 ? 4.3 : -4.3;
      strip(s - 1.9, s - 1.55, o - 1.8, o + 1.8, 0.105, '#f7e6bb'); strip(s - 1.9, s + 1.3, o - 1.8, o - 1.55, 0.105, '#f7e6bb'); strip(s - 1.9, s + 1.3, o + 1.55, o + 1.8, 0.105, '#f7e6bb');
    }
    const padStart = world.v.length / 9;
    for (const pad of trk.pads) {
      const s = pad.s;
      for (let k = 0; k < 3; k++) {
        strip(s - 3 + k * 2.1, s - 1.2 + k * 2.1, -5, 5, 0.125, '#289c9e');
        world.tri(trk.road(s - 2.5 + k * 2.1, -3.8, 0.14), trk.road(s - 2.5 + k * 2.1, 3.8, 0.14), trk.road(s - 1.0 + k * 2.1, 0, 0.14), '#b0ffce', [0, 1, 0]);
      }
    }
    const roadEnd = world.v.length / 9;

    // Ramps: a striped wedge that the physics follows exactly (see track.surfaceAt).
    for (const r of trk.ramps) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const s0 = r.s - r.len + i * r.len / n, s1 = s0 + r.len / n, h0 = r.h * i / n, h1 = r.h * (i + 1) / n;
        for (let j = 0; j < 8; j++) {
          const o0 = -W + j * W / 4, o1 = o0 + W / 4, col = (i + j) % 2 ? '#2b2b2b' : '#ffb627';
          world.quad(trk.road(s0, o0, 0.13 + h0), trk.road(s1, o0, 0.13 + h1), trk.road(s1, o1, 0.13 + h1), trk.road(s0, o1, 0.13 + h0), col, [0, 1, 0]);
        }
      }
      for (const o of [-W, W]) world.quad(trk.road(r.s - r.len, o, 0.13), trk.road(r.s, o, 0.13), trk.road(r.s, o, 0.13 + r.h), trk.road(r.s, o, 0.13), '#3a3a3a');
      world.quad(trk.road(r.s, -W, 0.13), trk.road(r.s, W, 0.13), trk.road(r.s, W, 0.13 + r.h), trk.road(r.s, -W, 0.13 + r.h), '#3a3a3a');
    }

    // Walls at the edge of the run-off: the karts bounce off these.
    const WALL = W + 6.6, wallCols = { island: ['#e8ca94', '#e46b47'], tar: ['#8a6a4a', '#5e4632'], ice: ['#ffffff', '#4f9fd6'], lava: ['#3a2f30', '#ff8e3c'] }[def.theme];
    const inGap = (s, o) => trk.cuts.some(c => { const p = trk.road(s, o, 0), q = trk.cutLocal(c, p[0], p[2]); return q.t > -0.1 && q.t < 1.1 && Math.abs(q.d) < c.hw + 0.6; });
    for (const [a, bS, i] of segs) for (const side of [-1, 1]) {
      const o = side * WALL, o2 = side * (WALL + 0.5), c = wallCols[Math.floor(i / 3) % 2];
      if (inGap((a + bS) / 2, o)) continue;
      world.quad(trk.road(a, o, 0), trk.road(bS, o, 0), trk.road(bS, o, 0.95), trk.road(a, o, 0.95), c);
      world.quad(trk.road(a, o, 0.95), trk.road(bS, o, 0.95), trk.road(bS, o2, 0.95), trk.road(a, o2, 0.95), wallCols[1 - Math.floor(i / 3) % 2]);
    }
    // Shortcut corridors: a dirt track with tyre ruts, rocks along both edges and marker posts at the entry.
    const CUT_COL = { island: ['#b98d58', '#a57b4b', '#8f6a40'], tar: ['#6b5238', '#5c4630', '#4a3826'], ice: ['#e3f1f8', '#d2e6f0', '#b9d3e1'], lava: ['#5a3b30', '#4b3128', '#3a2620'] }[def.theme];
    for (const c of trk.cuts) {
      const P = c.pts;
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b2 = P[i + 1], dx = b2.x - a.x, dz = b2.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        const q = (p, d, y) => [p.x + nx * d, p.y + y, p.z + nz * d];
        world.quad(q(a, -c.hw, 0.1), q(b2, -c.hw, 0.1), q(b2, c.hw, 0.1), q(a, c.hw, 0.1), CUT_COL[i % 2], [0, 1, 0]);
        for (const d of [-1.4, 1.4]) world.quad(q(a, d - 0.35, 0.12), q(b2, d - 0.35, 0.12), q(b2, d + 0.35, 0.12), q(a, d + 0.35, 0.12), CUT_COL[2], [0, 1, 0]);
      }
      for (let k = 2; k < c.len; k += 6.5) for (const sd of [-1, 1]) {
        const q = P[Math.min(P.length - 1, Math.round(k / c.len * (P.length - 1)))], j = Math.min(P.length - 2, Math.round(k / c.len * (P.length - 1)));
        const dx = P[j + 1].x - P[j].x, dz = P[j + 1].z - P[j].z, l = Math.hypot(dx, dz) || 1, x = q.x - dz / l * sd * (c.hw + 0.8), z = q.z + dx / l * sd * (c.hw + 0.8);
        if (trk.nearest(x, z).d < W + 7) continue;
        rock(world, x, q.y - 0.1, z, range(0.6, 1.1), def.theme === 'ice' ? ['#dfeaf0', '#c9d6de'] : def.theme === 'lava' ? ['#2a2427', '#3a3033'] : ['#8f8171', '#a99a82', '#746f63']);
      }
      const e = P[2], dx = P[3].x - P[1].x, dz = P[3].z - P[1].z, l = Math.hypot(dx, dz) || 1;
      for (const sd of [-1, 1]) { const x = e.x - dz / l * sd * (c.hw + 1.2), z = e.z + dx / l * sd * (c.hw + 1.2); box(world, x, e.y + 1.4, z, 0.3, 2.8, 0.3, th.signPost, 0); box(world, x, e.y + 2.9, z, 0.7, 0.7, 0.7, th.arrow, 0.785); }
    }
    // Warning signs before a crossing hazard: a yellow diamond with a little dino or snowball silhouette.
    for (const h of def.hazards || []) {
      if (h.type !== 'herd' && h.type !== 'snowball') continue;
      for (const ds of [-55, 55]) for (const side of [-1, 1]) {
        const s = h.at * L + ds, p = trk.road(s, side * (W + 8.2), 0); if (trk.cuts.length && trk.cutDist(p[0], p[2]) < 9) continue;
        roadBox(s, side * (W + 8.2), 1.6, 0.25, 3.2, 0.25, th.signPost);
        roadBox(s, side * (W + 8.2), 3.6, 1.9, 1.9, 0.18, '#ffcf3a', Math.PI / 4 * 0 + 0.0001);
        roadBox(s, side * (W + 8.2), 3.6, 1.2, 0.6, 0.22, '#1b2226');
        roadBox(s, side * (W + 8.2), 3.95, h.type === 'herd' ? 0.25 : 0.8, h.type === 'herd' ? 0.5 : 0.25, 0.22, '#1b2226');
      }
    }
    // Finish arch and direction signs on bends.
    function roadBox(s, o, y, w, h, d, col, angle = 0) { const p = trk.at(s), r = trk.road(s, o, y); box(world, ...r, w, h, d, col, p.yaw + angle); }
    // The arch banner sits above the chase camera's highest point so the camera never passes through it.
    for (const o of [-W - 7.8, W + 7.8]) { roadBox(0, o, 6.0, 2.4, 12, 2.4, '#d8b47c'); roadBox(0, o, 1.1, 3.3, 2.2, 3.3, '#65524b'); roadBox(0, o, 11.4, 2.8, 1.5, 2.8, '#ea8348'); }
    roadBox(0, 0, 12.2, 2 * W + 16, 2.2, 2.1, '#264c50'); roadBox(0, 0, 13.45, 2 * W + 16, 0.45, 2.4, '#ffcf61');
    for (let i = 0; i < 15; i++) roadBox(0, -14 + i * 2, 12.2, 0.95, 0.9, 2.2, i % 2 ? '#ebdfb9' : '#1e3338');
    for (let s = 20; s < L; s += 17) {
      const p = trk.at(s), q = trk.at(s + 16), curvature = wrap(q.yaw - p.yaw);
      if (Math.abs(curvature) > 0.13) {
        const side = curvature > 0 ? 1 : -1, sp = trk.road(s, side * (W + 8.2), 0);
        if (trk.cuts.length && trk.cutDist(sp[0], sp[2]) < 9) continue;
        roadBox(s, side * (W + 8.2), 2.3, 0.28, 4.5, 0.28, th.signPost); roadBox(s, side * (W + 8.2), 3.6, 3.3, 1.8, 0.25, th.sign);
        for (let j = 0; j < 2; j++) {
          const base = trk.road(s, side * (W + 8.2) + (j - 0.5) * 1.15, 3.6), zz = trk.at(s), u = zz.rx, v = zz.rz, dir = curvature > 0 ? -1 : 1;
          for (const qq of [-1, 1]) {
            const a = [base[0] - dir * 0.4 * u, base[1] + qq * 0.5, base[2] - dir * 0.4 * v], bb = [base[0] + dir * 0.4 * u, base[1], base[2] + dir * 0.4 * v], c = [base[0] + dir * 0.12 * u, base[1] + qq * 0.12, base[2] + dir * 0.12 * v], d = [base[0] - dir * 0.4 * u, base[1] + qq * 0.24, base[2] - dir * 0.4 * v];
            for (const off of [-0.16, 0.16]) world.quad(...[a, bb, c, d].map(pp => [pp[0] + zz.tx * off, pp[1], pp[2] + zz.tz * off]), th.arrow);
          }
        }
      }
    }

    // ---------- Scenery ----------
    function palm(m, x, y, z, h) {
      const bend = range(-1.4, 1.4), tp = [x + bend, y + h, z + range(-0.9, 0.9)];
      beam(m, [x, y, z], [x + bend * 0.35, y + h * 0.47, z], 0.5, 0.39, '#886344', 7); beam(m, [x + bend * 0.35, y + h * 0.47, z], tp, 0.39, 0.25, '#a07b4e', 7);
      for (let j = 0; j < 7; j++) {
        const a = j * TAU / 7 + range(-0.18, 0.18), r = range(3.2, 5.8) * h / 9, tip = [tp[0] + Math.cos(a) * r, tp[1] - r * 0.44, tp[2] + Math.sin(a) * r], mid = [tp[0] + Math.cos(a) * r * 0.48, tp[1] + r * 0.24, tp[2] + Math.sin(a) * r * 0.48], side = [-Math.sin(a) * r * 0.24, 0, Math.cos(a) * r * 0.24];
        m.tri(tp, [mid[0] + side[0], mid[1], mid[2] + side[2]], tip, pick(['#2a8053', '#438e51', '#5fa95b']), [0, 1, 0]);
        m.tri(tp, tip, [mid[0] - side[0], mid[1] - 0.25, mid[2] - side[2]], '#35794d', [0, 1, 0]);
      }
      ell(m, tp[0], tp[1] - 0.35, tp[2], 0.65, 0.45, 0.65, '#a4773f', 6, 3);
    }
    function fern(m, x, y, z, h, cols = ['#397f4e', '#5baa61']) {
      for (let j = 0; j < 6; j++) {
        const a = j * TAU / 6 + range(-0.2, 0.2), r = h * range(0.8, 1.3), tip = [x + Math.cos(a) * r, y + 0.12, z + Math.sin(a) * r], mid = [x + Math.cos(a) * r * 0.48, y + h * 0.65, z + Math.sin(a) * r * 0.48], side = [-Math.sin(a) * h * 0.24, 0, Math.cos(a) * h * 0.24];
        m.tri([x, y, z], [mid[0] + side[0], mid[1], mid[2] + side[2]], tip, cols[0], [0, 1, 0]); m.tri([x, y, z], tip, [mid[0] - side[0], mid[1], mid[2] - side[2]], cols[1], [0, 1, 0]);
      }
    }
    function tree(m, x, y, z, h, snow) {
      beam(m, [x, y, z], [x + 0.3, y + h * 0.75, z], 0.65, 0.35, '#765843', 7);
      for (let i = 0; i < 3; i++) {
        cone(m, x, y + h * 0.22 + i * h * 0.2, z, h * (0.31 - i * 0.06), 0.15, h * 0.51, pick(snow ? ['#2f5f52', '#3a6c5b'] : ['#2c694c', '#397b50', '#438855']), 7, range(0, PI));
        if (snow) cone(m, x, y + h * 0.5 + i * h * 0.2, z, h * (0.17 - i * 0.03), 0.05, h * 0.26, '#f4fbff', 7);
      }
    }
    function rock(m, x, y, z, r, cols = ['#8f8171', '#a99a82', '#746f63', '#b9a68a']) { ell(m, x, y + r * 0.25, z, r, r * range(0.55, 0.9), r * range(0.6, 1.1), pick(cols), 7, 4, range(0, TAU)); }
    function deadTree(m, x, y, z, h) {
      const top = [x + range(-1, 1), y + h, z + range(-1, 1)];
      beam(m, [x, y, z], top, 0.45, 0.12, '#4a3a2e', 6);
      for (let j = 0; j < 4; j++) { const a = range(0, TAU), at = y + h * range(0.45, 0.85); beam(m, [x, at, z], [x + Math.cos(a) * h * 0.35, at + h * 0.25, z + Math.sin(a) * h * 0.35], 0.16, 0.03, '#4a3a2e', 5); }
    }
    function bones(m, x, y, z, s) {
      for (let i = 0; i < 5; i++) { const a = range(0, TAU); beam(m, [x, y + 0.2, z], [x + Math.cos(a) * s, y + 0.3, z + Math.sin(a) * s], 0.18, 0.15, '#e6d6af', 5); }
      ell(m, x, y + 0.5, z, s * 0.35, s * 0.25, s * 0.45, '#dfd0a5', 7, 4);
    }
    function tarPool(m, x, y, z, r) {
      disc(m, x, y + 0.06, z, r, r * range(0.7, 1), '#1b1518', 16);
      for (let i = 0; i < 5; i++) ell(m, x + range(-r, r) * 0.6, y + 0.1, z + range(-r, r) * 0.5, range(0.4, 1.1), 0.35, range(0.4, 1.1), '#3a2f36', 6, 3);
    }
    function iceSpire(m, x, y, z, h) { cone(m, x, y - 1, z, h * 0.22, 0, h, pick(['#bfe6f5', '#a6d8ee', '#d7f1fb']), 6, range(0, PI)); }
    function basalt(m, x, y, z, h) { for (let i = 0; i < 4; i++) cone(m, x + range(-1.5, 1.5), y - 0.5, z + range(-1.5, 1.5), range(0.8, 1.3), range(0.7, 1.1), h * range(0.5, 1), pick(['#2a2427', '#352d31', '#221d20']), 6); }
    function crystal(m, x, y, z, h) { for (let i = 0; i < 3; i++) { const a = range(0, TAU), l = range(0.2, 0.5); beam(m, [x, y - 0.3, z], [x + Math.cos(a) * h * l, y + h * range(0.6, 1), z + Math.sin(a) * h * l], h * 0.12, 0.02, pick(['#ff9a3c', '#ffcf61', '#c86bff']), 6); } }

    function placeNearRoad(fn) {
      for (let i = 0; i < 490; i++) {
        const s = range(0, L), o = range(W + 9.5, W + 60) * (rnd() < 0.5 ? -1 : 1), p = trk.road(s, o, 0), x = p[0], z = p[2];
        if (trk.nearest(x, z).d < W + 9 || !clear(x, z, 16)) continue;
        fn(x, ground(x, z), z, rnd());
      }
      for (let i = 0; i < 190; i++) {
        const x = range(b.minX - 120, b.maxX + 120), z = range(b.minZ - 120, b.maxZ + 120), d = trk.nearest(x, z).d;
        if (d < 35 || d > 175 || !clear(x, z, 18)) continue;
        fn(x, ground(x, z), z, rnd(), true);
      }
    }
    const theme = def.theme;
    if (theme === 'island') {
      const mx = trk.mirror ? -1 : 1;
      placeNearRoad((x, y, z, r, far) => {
        if (far) { if (r < 0.6) tree(world, x, y, z, range(9, 19)); else rock(world, x, y, z, range(3, 9)); return; }
        if (x * mx > 205 && z < -65) { if (r < 0.65) rock(world, x, y, z, range(1.4, 4.5)); else fern(world, x, y, z, range(0.9, 2.8)); }
        else if (r < 0.43) palm(world, x, y, z, range(6, 13)); else if (r < 0.65) tree(world, x, y, z, range(7, 13)); else if (r < 0.84) fern(world, x, y, z, range(1.4, 3)); else rock(world, x, y, z, range(1, 3.8));
      });
      const [vx, vz] = def.volcano || [100 * mx, -70];
      for (let k = 0; k < 3; k++) cone(world, vx, -1 + k * 11, vz, 65 - k * 17, 48 - k * 15, 18 + k * 4, pick(['#77645e', '#8b6d5c', '#8e7564']), 12, k * 0.13);
      cone(world, vx, 32, vz, 24, 15, 12, '#614c4b', 12); disc(world, vx, 44.1, vz, 15, 15, '#ff8e3c', 24); disc(world, vx, 44.2, vz, 9, 9, '#ffca62', 18);
      for (let j = 0; j < 4; j++) {
        const a = j * 1.6 + 0.4, pts = [];
        for (let i = 0; i < 6; i++) { const r = 13 + i * 7, aa = a + Math.sin(i * 1.3 + j) * 0.13; pts.push([vx + Math.cos(aa) * r, Math.max(0, 44 - i * 8.5), vz + Math.sin(aa) * r]); }
        for (let i = 0; i < 5; i++) beam(world, pts[i], pts[i + 1], 2.2, 1.3, '#e97c3e', 5);
      }
      world.smoke = { x: vx, y: 45, z: vz };
      const fs = L * 0.245, fp = trk.road(fs, -29 * mx, 0);
      if (trk.nearest(fp[0], fp[2]).d > 19) {
        const pp = trk.at(fs), x = fp[0], z = fp[2], y = ground(x, z);
        for (let i = 0; i < 9; i++) {
          const a = [x + pp.tx * (i - 4) * 2.5, y + 6.5, z + pp.tz * (i - 4) * 2.5];
          ell(world, ...a, 1.6, 0.75, 1.6, '#dfd0a5', 8, 4);
          for (const side of [-1, 1]) { let prev = a; for (let j = 1; j <= 5; j++) { const t = j * PI / 5, rr = 5 * Math.sin(t), bb = [a[0] + pp.rx * rr * side, y + 6.5 - 5.4 * (1 - Math.cos(t)) / 2, a[2] + pp.rz * rr * side]; beam(world, prev, bb, 0.28, 0.25, '#e6d6af', 6); prev = bb; } }
        }
        ell(world, x + pp.tx * 13, y + 5, z + pp.tz * 13, 2.8, 2.2, 3.0, '#dfd0a5', 8, 5, pp.yaw);
      }
    } else if (theme === 'tar') {
      placeNearRoad((x, y, z, r, far) => {
        if (far) { if (r < 0.35) tarPool(world, x, y, z, range(5, 14)); else if (r < 0.7) deadTree(world, x, y, z, range(7, 14)); else rock(world, x, y, z, range(3, 8), ['#7a6650', '#8c7558', '#5f5040']); return; }
        if (r < 0.25) deadTree(world, x, y, z, range(5, 10)); else if (r < 0.45) fern(world, x, y, z, range(1.2, 2.6), ['#6b6a3a', '#8a8446']); else if (r < 0.6) bones(world, x, y, z, range(1.2, 2.6)); else if (r < 0.8) tarPool(world, x, y, z, range(2, 5)); else rock(world, x, y, z, range(1, 3.5), ['#7a6650', '#8c7558', '#5f5040']);
      });
      for (let k = 0; k < 3; k++) {
        const s = L * (0.15 + k * 0.3), side = k % 2 ? 1 : -1, p = trk.road(s, side * (W + 32), 0);
        if (trk.nearest(p[0], p[2]).d < W + 20 || !clear(p[0], p[2], 20)) continue;
        const y = ground(p[0], p[2]), a = trk.at(s);
        tarPool(world, p[0], y, p[2], 14);
        for (let i = 0; i < 7; i++) { const c = [p[0] + a.tx * (i - 3) * 2.2, y + 3.2, p[2] + a.tz * (i - 3) * 2.2]; ell(world, ...c, 1.1, 0.5, 1.1, '#dfd0a5', 7, 3); for (const sd of [-1, 1]) beam(world, c, [c[0] + a.rx * 3.6 * sd, y + 0.2, c[2] + a.rz * 3.6 * sd], 0.22, 0.18, '#e6d6af', 5); }
      }
    } else if (theme === 'ice') {
      placeNearRoad((x, y, z, r, far) => {
        if (far) { if (r < 0.55) tree(world, x, y, z, range(9, 18), true); else iceSpire(world, x, y, z, range(8, 22)); return; }
        if (r < 0.45) tree(world, x, y, z, range(6, 12), true); else if (r < 0.65) iceSpire(world, x, y, z, range(3, 9)); else if (r < 0.85) rock(world, x, y, z, range(1, 3.5), ['#dfeaf0', '#c9d6de', '#eef5f8']); else rock(world, x, y, z, range(1, 3), ['#6c7882', '#7b8791']);
      });
      for (let k = 0; k < 2; k++) {
        const p = trk.road(L * (0.3 + k * 0.4), (k ? 1 : -1) * (W + 45), 0);
        if (trk.nearest(p[0], p[2]).d > W + 30 && clear(p[0], p[2], 30)) disc(world, p[0], ground(p[0], p[2]) + 0.15, p[2], 22, 16, '#bfe3f2', 20);
      }
    } else {
      placeNearRoad((x, y, z, r, far) => {
        if (far) { if (r < 0.5) basalt(world, x, y, z, range(6, 16)); else if (r < 0.75) crystal(world, x, y, z, range(3, 7)); else disc(world, x, y + 0.12, z, range(5, 12), range(4, 9), '#ff7a2a', 14); return; }
        if (r < 0.4) basalt(world, x, y, z, range(3, 8)); else if (r < 0.6) crystal(world, x, y, z, range(1.5, 3.5)); else if (r < 0.75) disc(world, x, y + 0.12, z, range(2, 5), range(2, 4), '#ff8e3c', 12); else rock(world, x, y, z, range(1, 3.5), ['#2e2729', '#3a3134', '#4a3a3a']);
      });
      const vx = cx, vz = cz;
      for (let k = 0; k < 4; k++) cone(world, vx + (trk.mirror ? 300 : -300), -2 + k * 14, vz + 420, 120 - k * 26, 95 - k * 26, 20, pick(['#3a2e30', '#4a3a3a']), 12);
      disc(world, vx + (trk.mirror ? 300 : -300), 54.1, vz + 420, 30, 30, '#ff8e3c', 20);
      world.smoke = { x: vx + (trk.mirror ? 300 : -300), y: 55, z: vz + 420 };
    }

    const mesh = R.upload(world);
    return { mesh, baseEnd, shoulderEnd, asphaltEnd, roadEnd, padStart, podium, smoke: world.smoke || null, ground };
  }

  DK.buildWorld = buildWorld;
})(window.DK = window.DK || {});
