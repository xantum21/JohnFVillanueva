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
    const circ = (s, t) => Math.abs(mod(s - t + L / 2, L) - L / 2);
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

    return { def, mirror: !!mirror, key: def.id + (mirror ? '-mirror' : ''), pts, L, W, at, road, heightAt, curvAt, nearest, circ,
      pads, pickups, ramps, rampHeight, surfaceAt, zones, zoneAt, sectorAt, bounds };
  }

  DK.buildTrack = buildTrack;
})(window.DK = window.DK || {});
