// Dino-Kart Racer 2 balance check: a simple autopilot that drives the player's kart.
// It follows a racing line and can optionally use nitro, items and drifts. It never brakes,
// so treat its times as comparisons between builds and difficulty levels, not human lap times.
(function (DK) {
  'use strict';
  const { clamp, wrap } = DK.util;
  DK.autopilot = function (race, opts) {
    const p = race.player, trk = race.trk, sc = trk.W / 12.8;
    const look = Math.max(20, p.speed * 0.65), curve = wrap(trk.at(p.s + look).yaw - trk.at(p.s).yaw);
    let line = clamp(-curve * 17, -8, 8) * sc * (opts.line === false ? 0 : 1);
    // Steer around tar and ice patches ahead, like a person would.
    for (const z of trk.zones) {
      const d = ((z.s0 - p.s) % trk.L + trk.L) % trk.L, inside = d > trk.L - (z.s1 - z.s0);
      if ((d < 70 || inside) && line >= z.o0 - 2 && line <= z.o1 + 2) line = (z.o0 + z.o1) / 2 > 0 ? Math.max(-trk.W + 2, z.o0 - 3) : Math.min(trk.W - 2, z.o1 + 3);
    }
    const want = Math.atan2(line - p.o, Math.max(8, p.speed * 0.5));
    let steer = clamp((want - p.heading) * 5, -1, 1);
    if (opts.digital) steer = Math.abs(steer) > 0.2 ? Math.sign(steer) : 0;
    const inp = { gas: true, brake: false, steer, drift: false, driftEdge: false, nitro: false, item: false };
    if (opts.drift && Math.abs(curve) > 0.3 && p.speed > 32 && !p.air) {
      inp.drift = true;
      if (!p.drifting) inp.steer = curve > 0 ? -1 : 1;
    }
    if (opts.drift && p.air) { inp.driftEdge = !p.trick; }
    if (opts.nitro && Math.abs(curve) < 0.2 && p.boost > 30) inp.nitro = true;
    if (opts.items && p.item && p.roulette <= 0) inp.item = true;
    return inp;
  };
})(window.DK = window.DK || {});
