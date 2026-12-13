// Dino-Kart Racer 2: Adventure mode. A small island hub with a portal to each world; every world has four
// challenges (Race, R-O-A-R, Crate Trial, Boss). Trophies open the later worlds; beating all four bosses
// crowns you Island Champion. Progress lives in DK.save.data.adv.
(function (DK) {
  'use strict';
  const WORLDS = [
    { track: 'island', need: 0, color: '#5fbf6a', boss: { racer: 'rex', paint: 2, name: 'King Rex', every: 3.8, top: 0.98 }, crates: [101, 96, 92] },
    { track: 'tar', need: 2, color: '#a0703f', boss: { racer: 'moss', paint: 1, name: 'Tar Titan', every: 3.4, top: 0.99 }, crates: [98, 93, 89] },
    { track: 'glacier', need: 5, color: '#7cc4ec', boss: { racer: 'frost', paint: 3, name: 'Frostmaw', every: 3.2, top: 1.01 }, crates: [114, 108, 104] },
    { track: 'volcano', need: 8, color: '#ff7a2a', boss: { racer: 'ember', paint: 1, name: 'Magmaw', every: 3.0, top: 1.02 }, crates: [112, 107, 103] }
  ];
  const EVENTS = [
    { id: 'race', name: 'Race', text: 'Win against seven rivals on Expert.', amber: 40 },
    { id: 'roar', name: 'R-O-A-R Challenge', text: 'Win on Expert and collect all four R-O-A-R letters in the same race.', amber: 50 },
    { id: 'crates', name: 'Crate Trial', text: 'Solo time trial. Every amber crate you smash freezes the clock for one second.', amber: [15, 30, 45] },
    { id: 'boss', name: 'Boss Race', text: 'One on one against a giant dinosaur that drops tar behind it. Win this world’s Race to unlock it.', amber: 80 }
  ];
  const MEDALS = ['bronze', 'silver', 'gold'];

  const data = () => { const d = DK.save.data; if (!d.adv) d.adv = {}; return d.adv; };
  const world = id => WORLDS.find(w => w.track === id);
  const rec = id => { const a = data(); if (!a[id]) a[id] = {}; return a[id]; };
  // Trophies: one each for Race, R-O-A-R and Boss, and one per medal step in the Crate Trial (up to 3).
  function trophiesIn(id) { const r = data()[id] || {}; return (r.race ? 1 : 0) + (r.roar ? 1 : 0) + (r.boss ? 1 : 0) + (r.crates ? MEDALS.indexOf(r.crates) + 1 : 0); }
  const trophies = () => WORLDS.reduce((n, w) => n + trophiesIn(w.track), 0);
  const MAX = WORLDS.length * 6;
  const open = id => trophies() >= world(id).need;
  const bossOpen = id => !!(data()[id] || {}).race;
  const champion = () => WORLDS.every(w => (data()[w.track] || {}).boss);

  // Crate layout for a track: twenty crates across one lap, in lines and zig-zags, two of them in the shortcut.
  function cratesFor(trk) {
    const out = [], L = trk.L, W = trk.W, pat = [-7, 0, 7, -3.5, 3.5, -8.5, 8.5, 0, -5, 5];
    for (let k = 0; k < 18; k++) {
      const s = L * (0.045 + k * 0.052), z = trk.zoneAt(s, pat[k % pat.length] * W / 12.8);
      out.push({ s, o: z === 'lava' ? 0 : pat[k % pat.length] * W / 12.8 });
    }
    for (const c of trk.cuts) for (const i of [9, 19]) { const p = c.pts[i], pr = trk.project(p.x, p.z, trk.nearest(p.x, p.z).i); out.push({ s: pr.s, o: pr.o, x: p.x, y: p.y, z: p.z }); }
    return out;
  }
  // Medal times for a Crate Trial: the clock shown already has the crate seconds taken off.
  const medalFor = (id, t) => { const m = world(id).crates; return t <= m[2] ? 'gold' : t <= m[1] ? 'silver' : t <= m[0] ? 'bronze' : null; };

  // Record a result; returns { won, first, amber, medal, unlocked: [track ids], champion }.
  function record(id, ev, result) {
    const r = rec(id), before = trophies(), wasChamp = champion(), out = { won: false, first: false, amber: 5, medal: null, unlocked: [], champion: false };
    const evDef = EVENTS.find(e => e.id === ev);
    if (ev === 'crates') {
      const m = medalFor(id, result.time); out.medal = m;
      if (m) {
        out.won = true; const old = r.crates ? MEDALS.indexOf(r.crates) : -1, now = MEDALS.indexOf(m);
        if (now > old) { out.first = true; out.amber = evDef.amber.slice(old + 1, now + 1).reduce((a, b) => a + b, 0); r.crates = m; }
      }
      r.bestCrates = Math.min(r.bestCrates || Infinity, result.time);
    } else {
      out.won = result.pos === 1 && (ev !== 'roar' || result.roar);
      if (out.won && !r[ev]) { r[ev] = true; out.first = true; out.amber = evDef.amber; }
    }
    for (const w of WORLDS) if (before < w.need && trophies() >= w.need) { out.unlocked.push(w.track); DK.save.ownTrack && DK.save.ownTrack(w.track); }
    if (!wasChamp && champion()) { out.champion = true; out.amber += 300; data().champion = true; }
    return out;
  }
  DK.ADV = { WORLDS, EVENTS, MEDALS, MAX, world, trophies, trophiesIn, open, bossOpen, champion, cratesFor, medalFor, record, data };
})(window.DK = window.DK || {});
