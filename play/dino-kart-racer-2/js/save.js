// Dino-Kart Racer 2: progress and settings, kept in this browser's local storage.
(function (DK) {
  'use strict';
  const KEY = 'dkr2-save-v2';
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const defaults = () => ({
    v: 2, amber: 0,
    owned: { racers: ['rex', 'frost', 'spike', 'ember'], tracks: ['island', 'tar'], paints: {} },
    paint: {}, best: {}, ghosts: {}, roar: {}, adv: {}, stats: { races: 0, wins: 0, cups: 0 },
    settings: { mode: 'race', track: 'island', mirror: false, difficulty: 1, combat: true, racer: 'rex',
      menuMusic: 'shuffle', raceMusic: 'track', musicVol: 65, sfxVol: 80, autoGas: touch, bindings: null,
      touchSteer: 'drag', touchDrift: 'button', haptics: true, turboAssist: 'phone',
      reduceShake: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches }
  });
  function merge(base, extra) {
    for (const k of Object.keys(extra || {})) {
      if (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], extra[k]);
      else base[k] = extra[k];
    }
    return base;
  }
  const S = {
    data: defaults(),
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) S.data = merge(defaults(), JSON.parse(raw));
        else {
          const old = +localStorage.getItem('dkr2-best');
          if (old && Number.isFinite(old)) S.data.best.island = { lap: old };
        }
      } catch (e) { S.data = defaults(); }
      return S.data;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(S.data)); }
      catch (e) { try { S.data.ghosts = {}; localStorage.setItem(KEY, JSON.stringify(S.data)); } catch (e2) { /* storage unavailable */ } }
    },
    reset() { const keep = S.data.settings; S.data = defaults(); S.data.settings = keep; S.save(); },
    owns(kind, id) { return S.data.owned[kind].includes(id); },
    // Adventure unlocks a track for every mode once its world opens.
    ownTrack(id) { if (!S.data.owned.tracks.includes(id)) S.data.owned.tracks.push(id); },
    ownsPaint(racerId, i) { return i === 0 || (S.data.owned.paints[racerId] || []).includes(i); },
    buy(kind, id, price, paintIndex) {
      if (S.data.amber < price) return false;
      S.data.amber -= price;
      if (kind === 'paints') { (S.data.owned.paints[id] = S.data.owned.paints[id] || []).push(paintIndex); S.data.paint[id] = paintIndex; }
      else S.data.owned[kind].push(id);
      S.save(); return true;
    },
    best(key) { return S.data.best[key] || {}; },
    record(key, lap, raceTime) {
      const b = S.data.best[key] = S.data.best[key] || {}, out = { lap: false, race: false };
      if (Number.isFinite(lap) && (!b.lap || lap < b.lap)) { b.lap = lap; out.lap = true; }
      if (Number.isFinite(raceTime) && (!b.race || raceTime < b.race)) { b.race = raceTime; out.race = true; }
      S.save(); return out;
    }
  };
  DK.save = S;
})(window.DK = window.DK || {});
