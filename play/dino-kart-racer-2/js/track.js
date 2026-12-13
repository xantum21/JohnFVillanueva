// Dino-Kart Racer 2: turns a track definition into a closed racing line.
// Positions are measured along the centre line (s, in metres) and across it (o, metres, + is screen-right).
(function (DK) {
  'use strict';
  const { clamp, mix, mod, wrap, len } = DK.util;

  function cat(p0, p1, p2, p3, t) {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }

  function buildTrack(def, mirror) {
    const anchors = def.anchors.map(([x, z]) => [mirror ? -x : x, z]);
    const n = anchors.length, pts = [];
    let L = 0;
    for (let k = 0; k < n; k++) {
      const a = anchors[mod(k - 1, n)], b = anchors[k], c = anchors[(k + 1) % n], d = anchors[(k + 2) % n];
      for (let j = 0; j < 48; j++) {
        const t = j / 48, x = cat(a[0], b[0], c[0], d[0], t), z = cat(a[1], b[1], c[1], d[1], t);
        if (pts.length) { const q = pts[pts.length - 1]; L += len(x - q.x, z - q.z); }
        pts.push({ x, z, s: L });
      }
    }
    L += len(pts[0].x - pts[pts.length - 1].x, pts[0].z - pts[pts.length - 1].z);
    const N = pts.length;
    pts.forEach((p, i) => {
      const a = pts[mod(i - 1, N)], b = pts[(i + 1) % N], d = len(b.x - a.x, b.z - a.z);
      p.tx = (b.x - a.x) / d; p.tz = (b.z - a.z) / d; p.yaw = Math.atan2(p.tx, p.tz);
    });
    // Signed curvature in radians per metre: positive turns left (towards screen-left).
    pts.forEach((p, i) => {
      const a = pts[mod(i - 3, N)], b = pts[(i + 3) % N];
      p.k = wrap(b.yaw - a.yaw) / (mod(b.s - a.s, L) || 1);
    });
    const hills = def.hills || [];
    const hAt = s => {
      let y = 0;
      for (const h of hills) {
        const d = Math.abs(mod(s - h.at * L + L / 2, L) - L / 2);
        y += h.h * Math.exp(-((d / h.w) ** 2));
      }
      return y;
    };
    pts.forEach(p => { p.y = hAt(p.s); });

    const W = def.width || 12.8;

    function seg(s) {
      s = mod(s, L);
      let lo = 0, hi = N;
      while (lo + 1 < hi) { const m = (lo + hi) >> 1; if (pts[m].s <= s) lo = m; else hi = m; }
      const a = pts[lo], b = pts[(lo + 1) % N], span = (lo === N - 1 ? L : b.s) - a.s || 1;
      return { a, b, f: (s - a.s) / span, span };
    }
    function at(s) {
      const { a, b, f, span } = seg(s);
      let tx = mix(a.tx, b.tx, f), tz = mix(a.tz, b.tz, f);
      const d = len(tx, tz); tx /= d; tz /= d;
      return { x: mix(a.x, b.x, f), z: mix(a.z, b.z, f), y: mix(a.y, b.y, f), tx, tz, rx: -tz, rz: tx,
        yaw: Math.atan2(tx, tz), k: mix(a.k, b.k, f), slope: (b.y - a.y) / span };
    }
    const heightAt = s => { const { a, b, f } = seg(s); return mix(a.y, b.y, f); };
    const curvAt = s => { const { a, b, f } = seg(s); return mix(a.k, b.k, f); };
    function road(s, o = 0, y = 0.13) {
      const p = at(s);
      return [p.x + p.rx * o, p.y + y, p.z + p.rz * o];
    }
    // Nearest centre-line point to a world position (coarse pass, then refined).
    function nearest(x, z) {
      let best = 1e18, bi = 0;
      for (let i = 0; i < N; i += 4) { const p = pts[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = i; } }
      for (let i = bi - 4; i <= bi + 4; i++) { const p = pts[mod(i, N)], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = mod(i, N); } }
      return { d: Math.sqrt(best), i: bi, y: pts[bi].y, s: pts[bi].s };
    }
    // Where a free-moving kart is relative to the track: index hint, distance along (s, 0..L) and across (o).
    // Searches near the previous index first, so it is cheap and never jumps to a different part of the track.
    function project(x, z, hint) {
      const h0 = hint | 0;
      let best = 1e18, bi = h0;
      for (let k = -16; k <= 16; k++) { const i = mod(h0 + k, N), p = pts[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = i; } }
      if (best > 3600) { const n = nearest(x, z); bi = n.i; }
      // Pick the segment on the right side of the nearest point and project onto it.
      const a0 = pts[mod(bi - 1, N)], a1 = pts[bi], a2 = pts[(bi + 1) % N];
      const fwd = (x - a1.x) * a1.tx + (z - a1.z) * a1.tz >= 0;
      const a = fwd ? a1 : a0, b = fwd ? a2 : a1, ia = fwd ? bi : mod(bi - 1, N);
      const sx = b.x - a.x, sz = b.z - a.z, seg = Math.hypot(sx, sz) || 1;
      const t = clamp(((x - a.x) * sx + (z - a.z) * sz) / (seg * seg), 0, 1);
      const px = a.x + sx * t, pz = a.z + sz * t, tx = sx / seg, tz = sz / seg;
      return { i: ia, s: mod(a.s + seg * t, L), o: (x - px) * -tz + (z - pz) * tx };
    }
    const circ = (s, t) => Math.abs(mod(s - t + L / 2, L) - L / 2);
    // Shortcuts: curved dirt corridors across the inside of a bend, entered through a gap in the wall. They
    // peel off the road at a gentle angle and merge back the same way. The ground is rough, so they only pay
    // off if you carry a turbo through them.
    const CUT_HW = 5, CUT_ANGLE = 0.38;
    const cuts = (def.cuts || []).map(c => {
      const side = mirror ? -c.side : c.side, e = (W + 6.4) - 1.5, s0 = c.at * L, s1 = s0 + c.len, A = at(s0), B = at(s1);
      const p0 = road(s0, side * e, 0), p3 = road(s1, side * e, 0), chord = Math.hypot(p3[0] - p0[0], p3[2] - p0[2]), h = chord * 0.38;
      const ca = Math.cos(CUT_ANGLE), sa = Math.sin(CUT_ANGLE) * side;
      const d0 = [A.tx * ca + A.rx * sa, A.tz * ca + A.rz * sa], d1 = [B.tx * ca - B.rx * sa, B.tz * ca - B.rz * sa];
      const p1 = [p0[0] + d0[0] * h, p0[2] + d0[1] * h], p2 = [p3[0] - d1[0] * h, p3[2] - d1[1] * h];
      const pts2 = [];
      for (let i = 0; i <= 28; i++) {
        const t = i / 28, u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
        pts2.push({ x: b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0], z: b0 * p0[2] + b1 * p1[1] + b2 * p2[1] + b3 * p3[2], y: mix(A.y, B.y, t) });
      }
      let cum = 0; pts2.forEach((q, i) => { if (i) cum += Math.hypot(q.x - pts2[i - 1].x, q.z - pts2[i - 1].z); q.cum = cum; });
      return { s0, s1, side, pts: pts2, len: cum, hw: CUT_HW, ay: A.y, by: B.y };
    });
    // Where a point sits relative to one shortcut: t (0 at the entry, 1 at the exit), d (signed distance across),
    // the outward normal of the nearest stretch, and the ground height there.
    function cutLocal(c, x, z) {
      let best = 1e18, bt = 0, bd = 0, bn = [0, 0], by = c.ay;
      const P = c.pts;
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b = P[i + 1], sx = b.x - a.x, sz = b.z - a.z, l2 = sx * sx + sz * sz || 1;
        const raw = ((x - a.x) * sx + (z - a.z) * sz) / l2, f = clamp(raw, i === 0 ? -0.5 : 0, i === P.length - 2 ? 1.5 : 1);
        const qx = a.x + sx * f, qz = a.z + sz * f, dd = (x - qx) ** 2 + (z - qz) ** 2;
        if (dd < best) { const l = Math.sqrt(l2), nx = -sz / l, nz = sx / l; best = dd; bd = (x - qx) * nx + (z - qz) * nz; bn = [nx, nz]; bt = (a.cum + f * l) / c.len; by = mix(a.y, b.y, clamp(f, 0, 1)); }
      }
      return { c, t: bt, d: bd, nx: bn[0], nz: bn[1], y: by };
    }
    function cutAt(x, z) { for (const c of cuts) { const q = cutLocal(c, x, z); if (q.t > -0.03 && q.t < 1.03 && Math.abs(q.d) < c.hw) return q; } return null; }
    const cutDist = (x, z) => { let best = 1e9; for (const c of cuts) { const q = cutLocal(c, x, z); best = Math.min(best, Math.abs(q.d) + Math.max(0, -q.t, q.t - 1) * c.len); } return best; };
    // Floating R-O-A-R letters: optional collectibles placed off the racing line. A track's shortcut holds one of them.
    const letters = (def.letters || []).map((l, k) => ({ s: l.at * L, o: (mirror ? -l.o : l.o) * (W / 12.8), h: l.h || 1.8, ch: 'ROAR'[k] }));
    for (const [i, c] of cuts.entries()) {
      const k = (def.cuts[i].letter ?? -1); if (!letters[k]) continue;
      const m = c.pts[14], pr = project(m.x, m.z, nearest(m.x, m.z).i);
      letters[k].s = pr.s; letters[k].o = pr.o; letters[k].cutY = m.y;
    }
    const scaleO = W / 12.8;
    const pads = (def.pads || [0.105, 0.31, 0.51, 0.69, 0.88]).map(f => ({ s: f * L, o: 0 }));
    const pickups = [];
    for (const f of (def.items || [0.035, 0.105, 0.18, 0.265, 0.345, 0.43, 0.51, 0.6, 0.69, 0.78, 0.88, 0.95]))
      for (const o of [-7, 0, 7]) pickups.push({ s: f * L, o: o * scaleO, cool: 0 });
    // A ramp is a short wedge across the road that ends at s; karts ride up it and fly off the end.
    const RAMP_LEN = 7, RAMP_H = 1.3;
    const ramps = (def.ramps || []).map(f => ({ s: f * L, len: RAMP_LEN, h: RAMP_H }));
    function rampHeight(s, o) {
      if (Math.abs(o) > W + 0.5) return 0;
      s = mod(s, L);
      for (const r of ramps) { const d = r.s - s; if (d >= 0 && d < r.len) return r.h * (1 - d / r.len); }
      return 0;
    }
    // Height of the driving surface under a kart, including ramps.
    const surfaceAt = (s, o) => heightAt(s) + rampHeight(s, o);
    const zones = (def.zones || []).map(z => ({ s0: z.from * L, s1: z.to * L, o0: mirror ? -z.o1 : z.o0, o1: mirror ? -z.o0 : z.o1, type: z.type }));
    function zoneAt(s, o) {
      s = mod(s, L);
      for (const z of zones) if (s >= z.s0 && s <= z.s1 && o >= z.o0 && o <= z.o1) return z.type;
      return null;
    }
    const sectors = def.sectors || [{ until: 1, name: def.name }];
    const sectorAt = s => { const f = mod(s, L) / L; return (sectors.find(x => f < x.until) || sectors[sectors.length - 1]).name; };
    const bounds = { minX: Math.min(...pts.map(p => p.x)), maxX: Math.max(...pts.map(p => p.x)), minZ: Math.min(...pts.map(p => p.z)), maxZ: Math.max(...pts.map(p => p.z)) };

    return { def, mirror: !!mirror, key: def.id + (mirror ? '-mirror' : ''), pts, L, W, BARRIER: W + 6.4, at, road, heightAt, curvAt, nearest, project, circ, cuts, cutAt, cutLocal, cutDist,
      pads, pickups, ramps, rampHeight, surfaceAt, zones, zoneAt, sectorAt, bounds, letters };
  }

  DK.buildTrack = buildTrack;
})(window.DK = window.DK || {});
