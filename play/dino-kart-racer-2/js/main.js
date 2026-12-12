// Dino-Kart Racer 2: game flow (menu, race, results, Grand Prix, Time Trial), camera, drawing and rewards.
(function (DK) {
  'use strict';
  const { PI, TAU, clamp, mix, mod, timeText } = DK.util;
  const $ = id => document.getElementById(id);
  const S = DK.save, A = DK.audio, I = DK.input, UI = DK.ui;
  const canvas = $('game'), R = DK.gl.createRenderer(canvas);
  if (!R) { document.querySelector('.note').textContent = 'This browser cannot draw the game.'; $('startBtn').disabled = true; return; }
  const M = R.M, POINTS = [10, 8, 6, 5, 4, 3, 2, 1], AMBER = [25, 18, 14, 11, 9, 7, 5, 4], DIFF_MULT = [0.8, 1, 1.4], CUP_BONUS = [60, 40, 25];
  S.load();
  const st = S.data.settings;
  I.setBindings(st.bindings); I.autoGas = st.autoGas; I.touchSteer = st.touchSteer; I.autoDrift = st.touchDrift === 'auto'; I.haptics = st.haptics;
  A.setMusicVolume(st.musicVol / 100); A.setSfxVolume(st.sfxVol / 100);
  const props = DK.models.buildProps(R);

  // ---------- Caches for tracks and racer models ----------
  const worlds = new Map();
  function getTrack(id, mirror) {
    const key = id + (mirror ? '-mirror' : '');
    if (!worlds.has(key)) {
      if (worlds.size >= 2) { const [k, v] = worlds.entries().next().value; R.free(v.world.mesh); worlds.delete(k); }
      const trk = DK.buildTrack(DK.trackById(id), mirror);
      worlds.set(key, { trk, world: DK.buildWorld(R, trk) });
    }
    return worlds.get(key);
  }
  const models = new Map();
  function modelFor(idx, paint) {
    const key = idx + ':' + paint;
    if (!models.has(key)) models.set(key, DK.models.buildRacer(R, DK.ROSTER[idx], paint));
    return models.get(key);
  }
  const rosterIndex = id => Math.max(0, DK.ROSTER.findIndex(r => r.id === id));

  const G = { mode: 'menu', race: null, trk: null, world: null, session: null, camera: null, particles: [], visual: 0, podium: null, ghost: null, perf: { sum: 0, n: 0 } };

  // ---------- Building races ----------
  function fieldFor(playerIdx) { return [playerIdx, ...DK.ROSTER.map((_, i) => i).filter(i => i !== playerIdx)]; }
  function attachModels(race, playerPaint) {
    for (const r of race.racers) {
      r.model = modelFor(r.idx, r === race.player ? playerPaint : 0);
      r.colors = r.model.colors;
    }
  }
  function menuScene() {
    const t = getTrack(st.mode === 'gp' ? DK.TRACKS[0].id : st.track, st.mirror);
    G.trk = t.trk; G.world = t.world;
    const view = rosterIndex(UI.viewRacer || st.racer);
    G.race = new DK.Race(G.trk, { mode: 'race', field: fieldFor(view), difficulty: 1, combat: true, seed: 1 });
    attachModels(G.race, S.data.paint[DK.ROSTER[view].id] || 0);
    G.camera = null; G.podium = null; G.ghost = null;
  }
  function songFor(kind) {
    if (kind === 'menu') return st.menuMusic === 'shuffle' ? A.MENU_SONGS[Math.floor(Math.random() * A.MENU_SONGS.length)] : +st.menuMusic;
    if (st.raceMusic === 'track') { const list = G.trk.def.music; return list[Math.floor(Math.random() * list.length)]; }
    return st.raceMusic === 'shuffle' ? A.RACE_SONGS[Math.floor(Math.random() * A.RACE_SONGS.length)] : +st.raceMusic;
  }
  function startRace() {
    const s = G.session, t = getTrack(s.trackId, s.mirror);
    G.trk = t.trk; G.world = t.world;
    const pIdx = rosterIndex(st.racer);
    G.race = new DK.Race(G.trk, { mode: s.kind === 'tt' ? 'tt' : 'race', difficulty: s.difficulty, combat: s.combat, laps: 3, field: fieldFor(pIdx) });
    attachModels(G.race, S.data.paint[st.racer] || 0);
    const gh = s.kind === 'tt' ? S.data.ghosts[G.trk.key] : null;
    G.ghost = gh && gh.frames && gh.frames.length > 5 ? { ...gh, model: modelFor(gh.racer, gh.paint || 0) } : null;
    G.particles = []; G.camera = null; G.podium = null; G.mode = 'countdown'; G.acc = 0; G.lastRoulette = 0;
    I.keys.clear();
    UI.setupHud(G.race, G.trk, s.kind !== 'race'); UI.applyTouch(st); UI.setCounting(true); I.endDrag();
    UI.show('hud'); UI.clearNotice(); UI.announce('3', 1.2); A.sfx('count', 3);
    A.playSong(songFor('race'));
  }

  // ---------- Public actions used by the menus ----------
  Object.assign(G, {
    click: () => { A.init(); A.sfx('click'); },
    setSetting(name, value) {
      st[name] = value;
      if (name === 'musicVol') { A.setMusicVolume(value / 100); $('musicVolume').value = $('pauseVolume').value = value; S.save(); return; }
      if (name === 'sfxVol') { A.init(); A.setSfxVolume(value / 100); $('sfxVolume').value = $('pauseSfx').value = value; S.save(); return; }
      if (name === 'autoGas') I.autoGas = value;
      if (name === 'touchSteer') { I.touchSteer = value; if (value === 'tilt') I.requestTilt().then(() => UI.renderMenu()); }
      if (name === 'touchDrift') I.autoDrift = value === 'auto';
      if (name === 'haptics') { I.haptics = value; if (value) I.vibrate(30); }
      if (name === 'menuMusic' && A.musicOn) A.playSong(songFor('menu'));
      if (['mode', 'mirror', 'track'].includes(name)) menuScene();
      S.save(); UI.renderMenu();
    },
    pickTrack(id) {
      const t = DK.trackById(id);
      A.init();
      if (st.track === id && !S.owns('tracks', id)) {
        if (S.buy('tracks', id, t.price)) A.sfx('buy');
        else A.sfx('error');
      } else A.sfx('click');
      G.setSetting('track', id);
    },
    pickRacer(id) {
      A.init(); A.sfx('click');
      UI.viewRacer = id;
      if (S.owns('racers', id)) st.racer = id;
      S.save(); menuScene(); UI.renderMenu();
    },
    buyRacer(id) {
      const r = DK.ROSTER.find(x => x.id === id);
      if (S.buy('racers', id, r.price)) { A.sfx('buy'); st.racer = id; S.save(); menuScene(); } else A.sfx('error');
      UI.renderMenu();
    },
    pickPaint(id, i) {
      A.init();
      if (S.ownsPaint(id, i)) { S.data.paint[id] = i; S.save(); A.sfx('click'); }
      else if (S.buy('paints', id, DK.PAINTS[i].price, i)) A.sfx('buy'); else A.sfx('error');
      menuScene(); UI.renderMenu();
    },
    toggleMusic() {
      A.init(); A.musicOn = !A.musicOn;
      if (A.musicOn) A.playSong(songFor(G.mode === 'menu' ? 'menu' : 'race')); else A.pauseMusic();
      UI.renderMenu();
    },
    toggleSound() { A.setMuted(!A.muted); $('soundBtn').textContent = A.muted ? '♪ Muted' : '♪ Sound'; if (!A.muted) A.resumeMusic(); },
    saveBindings() { st.bindings = I.bindings; S.save(); },
    resetProgress() { S.reset(); UI.viewRacer = st.racer = 'rex'; if (!S.owns('tracks', st.track)) st.track = 'island'; S.save(); menuScene(); UI.renderMenu(); },
    start() {
      A.init(); A.musicOn = true;
      if (st.touchSteer === 'tilt' && I.tilt.allowed !== true) I.requestTilt();
      G.session = { kind: st.mode, difficulty: st.difficulty, combat: st.combat, mirror: st.mirror, trackId: st.mode === 'gp' ? DK.TRACKS[0].id : st.track, gpIndex: 0, gpPoints: {} };
      startRace();
    },
    pause() {
      if (G.mode === 'paused') { G.mode = G.pausedFrom; UI.show('hud'); A.resumeMusic(); I.keys.clear(); return; }
      if (!['countdown', 'race', 'post'].includes(G.mode)) return;
      G.pausedFrom = G.mode; G.mode = 'paused'; A.pauseMusic(); A.engineUpdate(false); A.driftUpdate(0, false); I.keys.clear();
      UI.show('paused'); setTimeout(() => $('resumeBtn').focus(), 30);
    },
    restart() { startRace(); },
    fullscreen() {
      const d = document, el = d.documentElement;
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;
      Promise.resolve(req.call(el)).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => {});
    },
    quit() { G.mode = 'menu'; G.session = null; menuScene(); UI.renderMenu(); UI.show('menu'); UI.clearNotice(); A.engineUpdate(false); A.driftUpdate(0, false); if (A.musicOn) A.playSong(songFor('menu')); },
    again() {
      const s = G.session;
      if (!s) return G.quit();
      if (s.kind === 'gp') {
        if (s.gpIndex < DK.TRACKS.length - 1) { s.gpIndex++; s.trackId = DK.TRACKS[s.gpIndex].id; }
        else { s.gpIndex = 0; s.gpPoints = {}; s.trackId = DK.TRACKS[0].id; }
      }
      startRace();
    }
  });
  I.racing = () => ['countdown', 'race', 'post'].includes(G.mode);
  I.onPause = () => G.pause();
  I.onBack = () => { if (G.mode === 'paused') G.pause(); else if (G.mode === 'results') G.quit(); };
  I.onRemapped = () => { G.saveBindings(); UI.renderMenu(); };
  I.onDrag = (on, x, y, f) => UI.dragVisual(on, x, y, f);

  // ---------- Race events: sounds, callouts, particles ----------
  const ITEM_NAMES = DK.race.ITEMS;
  function burst(r, n, kind = 'boost', speed = 1) {
    for (let i = 0; i < n && G.particles.length < 240; i++)
      G.particles.push({ x: r.wx + (Math.random() - 0.5) * 2, y: r.y + 0.6 + Math.random(), z: r.wz + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5) * 12 * speed, vy: Math.random() * 5 * speed, vz: (Math.random() - 0.5) * 12 * speed, life: 0.4 + Math.random() * 0.5, max: 0.9, mesh: props.spark[kind] });
  }
  function trail(r, kind, side = 0) {
    if (G.particles.length > 240) return;
    const a = r.yaw, s = Math.sin(a), c = Math.cos(a), x = r.wx - s * 1.9 + c * side, z = r.wz - c * 1.9 - s * side;
    G.particles.push({ x: x + (Math.random() - 0.5) * 0.8, y: r.y + 0.35 + Math.random() * 0.4, z: z + (Math.random() - 0.5) * 0.6, vx: (Math.random() - 0.5) * 6 - s * (4 + Math.random() * 6), vy: 0.5 + Math.random() * 3, vz: (Math.random() - 0.5) * 6 - c * (4 + Math.random() * 6), life: 0.25 + Math.random() * 0.3, max: 0.55, mesh: props.spark[kind] });
  }
  function handleEvents() {
    const race = G.race, p = race.player;
    for (const e of race.events) {
      const mine = e.r === p;
      switch (e.type) {
        case 'count': UI.announce(String(e.n), 1.2); A.sfx('count', e.n); break;
        case 'go': UI.announce('GO!', 1.2); A.sfx('go'); G.mode = 'race'; I.calibrate(); UI.setCounting(false); I.vibrate(40); break;
        case 'rocket': UI.announce('ROCKET START!', 1.4); A.sfx('rocket'); burst(p, 18); I.vibrate([20, 30, 40]); break;
        case 'stall': UI.announce('TOO EARLY! STALLED', 1.4); A.sfx('stall'); break;
        case 'pickup': if (mine) { A.sfx('pickup'); G.lastRoulette = 1; } break;
        case 'useItem':
          if (mine) { UI.announce(ITEM_NAMES[e.item][0], 1.1); A.sfx(e.item === 'boost' ? 'boost' : e.item === 'shock' ? 'shock' : 'item'); }
          if (e.item === 'boost' || e.item === 'shock') burst(e.r, 20, 'boost');
          break;
        case 'noTarget': if (mine) { UI.announce('NO TARGET AHEAD', 0.9); A.sfx('error'); } break;
        case 'hit':
          burst(e.r, 14, 'boost', 1.2);
          if (mine) { UI.announce('HIT! RECOVER!', 1.2); A.sfx('hit'); I.vibrate([60, 40, 60]); } else if (e.owner === p) { UI.announce('DIRECT HIT!', 1); A.sfx('hit'); I.vibrate(25); }
          break;
        case 'block':
          if (mine) { UI.announce({ shield: 'SHIELD BLOCK!', plates: 'PLATES BLOCKED IT!', armour: 'ARMOUR SHRUGS IT OFF!' }[e.by], 1.1); A.sfx('block'); }
          break;
        case 'pad': if (mine) { UI.announce('TURBO PAD!', 0.85); A.sfx('pad'); } break;
        case 'driftBoost': if (mine) { UI.announce(['MINI TURBO', 'SUPER TURBO!', 'ULTRA TURBO!'][e.tier - 1], 0.9); A.sfx('drift', e.tier); burst(p, 6 + e.tier * 4, 't' + e.tier); I.vibrate(12 * e.tier); } break;
        case 'jump': if (mine) A.sfx('jump'); break;
        case 'trick': if (mine) { A.sfx('trick'); UI.announce('TRICK!', 0.7); } break;
        case 'land': if (mine) { A.sfx('land'); I.vibrate(30); if (e.trick) { UI.announce('TRICK BOOST!', 0.9); burst(p, 10, 'boost'); } } break;
        case 'bump': if (e.a === p || e.b === p) { A.sfx('bump'); I.vibrate(15); const other = e.a === p ? e.b : e.a; if (p.trait === 'horns') UI.announce('HORN CHARGE!', 0.7); else if (p.trait === 'headbutt' && race.aheadDist(p, other) < race.L / 2) UI.announce('HEADBUTT! NITRO STOLEN', 0.9); } break;
        case 'wall': if (mine) { A.sfx('wall'); I.vibrate(20); } break;
        case 'lap': if (mine) { UI.announce(e.lap === race.laps ? 'FINAL LAP!' : 'LAP ' + e.lap, 2); A.sfx(e.lap === race.laps ? 'final' : 'lap'); } break;
        case 'finish': if (mine) { UI.announce('FINISH!', 2.3); A.sfx('finish'); G.mode = 'post'; G.postTimer = 2.2; I.vibrate([40, 50, 40, 50, 80]); } break;
        default: break;
      }
    }
    race.events.length = 0;
  }

  // ---------- Results, rewards and the Grand Prix ----------
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th');
  function finishRace() {
    const race = G.race, s = G.session, p = race.player, d = S.data;
    race.fastForward();
    const rank = race.rank(), pos = rank.indexOf(p) + 1, mult = DIFF_MULT[s.difficulty], tags = [];
    const rec = S.record(G.trk.key, race.bestLap, p.time);
    if (rec.lap) tags.push('NEW BEST LAP'); if (rec.race) tags.push('NEW BEST RACE TIME');
    let amber, rows, title, eyebrow, again, heading = null, podium = rank.slice(0, 3);
    d.stats.races++;
    if (s.kind === 'tt') {
      amber = 10 + (rec.race ? 15 : 0);
      if (rec.race) d.ghosts[G.trk.key] = { time: p.time, racer: p.idx, paint: d.paint[p.def.id] || 0, frames: race.ghost };
      title = rec.race ? 'NEW RECORD!' : 'TIME TRIAL DONE'; eyebrow = G.trk.def.name + (G.trk.mirror ? ' · mirror' : '') + ' · time trial';
      rows = p.lapTimes.map((t, i) => ({ pos: i + 1, name: 'Lap ' + (i + 1), color: p.colors.skin, you: t === race.bestLap, right: timeText(t) }));
      const g = G.ghost; if (g) rows.push({ pos: '—', name: 'Ghost to beat', color: '#d9f4ff', you: false, right: timeText(g.time) });
      again = 'TRY AGAIN ▸'; podium = [p];
    } else {
      amber = Math.round(AMBER[pos - 1] * mult);
      if (pos === 1) d.stats.wins++;
      rows = rank.map((r, i) => ({ pos: i + 1, name: r.def.name, color: r.colors.skin, you: r === p, right: r.finished ? timeText(r.time) : 'DNF' }));
      title = pos === 1 ? 'VICTORY!' : pos <= 3 ? 'PODIUM FINISH!' : 'RACE COMPLETE!';
      eyebrow = G.trk.def.name + (G.trk.mirror ? ' · mirror' : '') + ' · ' + DK.race.LEVELS[s.difficulty].name + ' · ' + ordinal(pos);
      again = 'RACE AGAIN ▸';
      if (s.kind === 'gp') {
        rank.forEach((r, i) => { s.gpPoints[r.idx] = (s.gpPoints[r.idx] || 0) + POINTS[i]; });
        const table = Object.keys(s.gpPoints).map(Number).sort((a, b) => s.gpPoints[b] - s.gpPoints[a]);
        const last = s.gpIndex === DK.TRACKS.length - 1, cupPos = table.indexOf(p.idx) + 1;
        heading = last ? 'Final cup standings' : `Cup standings after race ${s.gpIndex + 1} of ${DK.TRACKS.length}`;
        rows = table.map((idx, i) => { const r = race.racers.find(x => x.idx === idx); return { pos: i + 1, name: r.def.name, color: r.colors.skin, you: r === p, pts: s.gpPoints[idx], right: '+' + POINTS[rank.indexOf(r)] }; });
        if (last) {
          amber += cupPos <= 3 ? Math.round(CUP_BONUS[cupPos - 1] * mult) : 0;
          if (cupPos === 1) d.stats.cups++;
          title = cupPos === 1 ? 'FOSSIL CUP CHAMPION!' : cupPos <= 3 ? `CUP ${ordinal(cupPos).toUpperCase()} PLACE!` : 'CUP COMPLETE';
          tags.push(cupPos <= 3 ? ['GOLD TROPHY', 'SILVER TROPHY', 'BRONZE TROPHY'][cupPos - 1] : 'NO TROPHY THIS TIME');
          again = 'PLAY THE CUP AGAIN ▸';
          podium = table.slice(0, 3).map(idx => race.racers.find(x => x.idx === idx));
        } else again = `NEXT RACE: ${DK.TRACKS[s.gpIndex + 1].name.toUpperCase()} ▸`;
        eyebrow = 'Fossil Cup · race ' + (s.gpIndex + 1) + ' · ' + G.trk.def.name + ' · ' + ordinal(pos);
      }
    }
    d.amber += amber; S.save();
    G.mode = 'results'; G.podium = podium; G.camera = null;
    A.engineUpdate(false); A.driftUpdate(0, false);
    if (A.musicOn) A.playSong(songFor('menu'));
    UI.clearNotice();
    UI.showResults({ eyebrow, title, tags, time: timeText(p.time), lap: timeText(race.bestLap), amber, rows, heading, again });
  }

  // ---------- HUD ----------
  function ghostAt(time) {
    const g = G.ghost; if (!g) return null;
    const f = time / 0.1, i = Math.floor(f), a = g.frames[Math.min(i, g.frames.length - 1)], b = g.frames[Math.min(i + 1, g.frames.length - 1)], t = clamp(f - i, 0, 1);
    return { s: mix(a[0], b[0], t), o: mix(a[1], b[1], t), heading: mix(a[2], b[2], t), y: mix(a[3], b[3], t) };
  }
  function ghostDelta(p, elapsed) {
    const g = G.ghost; if (!g || p.s < 0) return null;
    let lo = 0, hi = g.frames.length - 1;
    if (g.frames[hi][0] < p.s) return null;
    while (lo + 1 < hi) { const m = (lo + hi) >> 1; if (g.frames[m][0] < p.s) lo = m; else hi = m; }
    const a = g.frames[lo], b = g.frames[hi], t = clamp((p.s - a[0]) / ((b[0] - a[0]) || 1), 0, 1);
    return elapsed - (lo + t) * 0.1;
  }
  function hud() {
    const race = G.race, p = race.player, s = G.session, items = ITEM_NAMES;
    let item = p.item ? items[p.item][0] : race.combat ? '— EMPTY —' : s.kind === 'tt' ? 'TIME TRIAL' : 'PURE RACING', desc = p.item ? items[p.item][1] : race.combat ? 'Drive through a glowing crystal' : '';
    const rolling = p.roulette > 0;
    if (rolling) { const keys = Object.keys(items); item = items[keys[Math.floor(G.visual * 14) % keys.length]][0]; desc = 'Rolling…'; }
    if (G.lastRoulette && !rolling && p.item) { G.lastRoulette = 0; UI.announce(items[p.item][0], 1); }
    const zone = G.trk.zoneAt(p.s, p.o), status = p.shield > 0 ? 'AMBER SHIELD · ' + Math.ceil(p.shield) + 's' : p.stun > 0 ? 'RECOVERING' : p.stall > 0 ? 'STALLED!' :
      p.slip ? 'SAIL DRAFT · SLIPSTREAM' : p.trait === 'plates' && !p.platesUsed && race.combat ? 'PLATES READY' : '';
    const drift = p.drifting ? 'DRIFT ' + (p.drift >= 2 ? '★★★' : p.drift >= 1.25 ? '★★' : p.drift >= 0.6 ? '★' : '…') :
      p.air ? (p.trick ? 'TRICK!' : 'AIRBORNE · DRIFT FOR A TRICK') : p.boosting > 0 ? '⚡ BOOST ACTIVE' : zone === 'tar' && p.trait !== 'armour' ? 'TAR! SLOW' : zone === 'ice' ? 'ICE! LOW GRIP' : Math.abs(p.o) > G.trk.W ? 'OFF ROAD · SLOW' : '';
    let info;
    if (s.kind === 'tt') {
      const dlt = ghostDelta(p, race.elapsed), best = S.best(G.trk.key).lap;
      info = (dlt === null ? 'GHOST —' : `GHOST <span class="${dlt <= 0 ? 'ahead' : 'behind'}">${dlt <= 0 ? '−' : '+'}${Math.abs(dlt).toFixed(2)}s</span>`) + ` · BEST LAP ${timeText(best)}`;
    } else if (s.kind === 'gp') info = `FOSSIL CUP · RACE ${s.gpIndex + 1}/${DK.TRACKS.length} · ${s.gpPoints[p.idx] || 0} PTS`;
    UI.hud({ pos: race.positionOf(p), of: race.racers.length, lap: Math.min(race.laps, p.lap), laps: race.laps, time: p.finished ? p.time : race.elapsed,
      kmh: Math.round(Math.abs(p.speed) * 3.6), speedFrac: Math.abs(p.speed) / DK.race.BOOST_TOP, boost: p.boost, item, itemDesc: desc, rolling, status, drift,
      sector: G.trk.sectorAt(p.s), music: A.musicOn ? A.songName() : '', info });
    UI.drawMap(race.racers, p, G.ghostPos);
  }

  // ---------- Drawing ----------
  function drawRacer(r, opts = {}) {
    const m = r.model, v = G.visual, spin = r.spin > 0 && !opts.cheer ? (1 - r.spin / 0.75) * TAU : 0;
    const pitch = r.air ? clamp(-r.vy * 0.025, -0.35, 0.35) : -(G.trk.at(r.s).slope || 0);
    const roll = r.drifting ? r.driftDir * 0.07 : 0, yaw = (opts.yaw !== undefined ? opts.yaw : r.yaw) + spin;
    const x = opts.x !== undefined ? opts.x : r.wx, y = opts.y !== undefined ? opts.y : r.y + 0.15, z = opts.z !== undefined ? opts.z : r.wz;
    const B = M.compose(x, y, z, yaw, pitch, roll), o = opts.ghost ? { alpha: 0.38, tint: [0.85, 0.95, 1, 0.45] } : undefined;
    const cheer = opts.cheer ? Math.sin(v * 9 + r.idx) * 0.35 : 0, moving = Math.min(1, Math.abs(r.speed || 0) / 20);
    const hp = m.headPivot, tp = m.tailPivot;
    const H = M.mul(B, M.compose(hp[0], hp[1] + Math.sin(v * 7 + r.idx) * 0.035 * (0.4 + moving) + (opts.cheer ? Math.abs(Math.sin(v * 9 + r.idx)) * 0.25 : 0), hp[2], -r.heading * 0.5, -0.1 * moving + cheer - (r.stun > 0 ? 0.25 : 0)));
    const T = M.mul(B, M.compose(tp[0], tp[1], tp[2], Math.sin(v * (3 + moving * 3) + r.idx) * (0.18 + 0.1 * moving) + r.heading * 0.8, opts.cheer ? Math.sin(v * 6) * 0.2 : 0));
    if (!opts.ghost) {
      const gy = opts.y !== undefined ? y - 0.15 : G.trk.surfaceAt(r.s, r.o), lift = clamp((y - 0.15 - gy) / 8, 0, 0.6);
      R.draw(props.shadow, M.compose(x, gy + 0.115, z, yaw, 0, 0, 1 - lift, 1, 1 - lift));
    }
    R.draw(m.body, B, o); R.draw(m.head, H, o); R.draw(m.tail, T, o);
    if (opts.ghost) return;
    if (r.shield > 0) R.draw(props.shield, M.compose(x, y, z, v * 0.6));
    if (r.boosting > 0) { const s = Math.sin(yaw), c = Math.cos(yaw); for (const o2 of [-0.7, 0.7]) R.draw(props.spark.boost, M.compose(x - s * 2.25 + c * o2, y + 0.53, z - c * 2.25 - s * o2, yaw, 0, 0, 1.7, 1.1, 2.8 + Math.sin(v * 28) * 0.4)); }
  }
  function render(dt) {
    const race = G.race, trk = G.trk, p = race.player, v = G.visual;
    let eye, target, fov = 58;
    if (G.mode === 'menu') {
      // Orbit the selected racer, shifted so it sits in the open space right of the menu panel.
      const a = v * 0.16 + 0.5, fx = -Math.sin(a), fz = -Math.cos(a), shift = innerWidth > 750 ? 5.2 : 0, rad = UI.tab === 'racers' ? 9.5 : 12;
      eye = [p.wx + Math.sin(a) * rad + fz * shift, p.y + (UI.tab === 'racers' ? 4.4 : 5.6), p.wz + Math.cos(a) * rad - fx * shift]; target = [p.wx + fz * shift, p.y + 1.9, p.wz - fx * shift];
    } else if (G.mode === 'results' && G.world.podium) {
      const P = G.world.podium, a = P.yaw + Math.sin(v * 0.25) * 0.5;
      eye = [P.x + Math.sin(a) * 23, P.y + 9, P.z + Math.cos(a) * 23]; target = [P.x, P.y + 3, P.z];
      const cx = Math.cos(P.yaw), sx = Math.sin(P.yaw);
      eye = [eye[0] - cx * 7, eye[1], eye[2] + sx * 7]; target = [target[0] - cx * 7, target[1], target[2] + sx * 7];
    } else {
      const t = trk.at(p.s), yaw = t.yaw - p.heading * 0.56, fx = Math.sin(yaw), fz = Math.cos(yaw), speed = Math.max(0, p.speed);
      // On a tall portrait screen, widen the view and lift the camera so the road ahead still fits.
      const tall = clamp(1 - canvas.clientWidth / Math.max(1, canvas.clientHeight), 0, 0.6);
      const back = 15 + speed * 0.065 + (p.boosting > 0 ? 2 : 0) + tall * 4, ahead = 12 + speed * 0.16;
      const desired = [p.wx - fx * back, p.y + 8.2 + speed * 0.035 + tall * 4, p.wz - fz * back], look = [p.wx + fx * ahead, p.y + 1.7, p.wz + fz * ahead];
      if (!G.camera) G.camera = { eye: desired, target: look };
      const k = 1 - Math.exp(-Math.min(dt, 0.05) * 8.2), ky = 1 - Math.exp(-Math.min(dt, 0.05) * 5);
      G.camera.eye = G.camera.eye.map((x, i) => mix(x, desired[i], i === 1 ? ky : k)); G.camera.target = G.camera.target.map((x, i) => mix(x, look[i], i === 1 ? ky : k));
      eye = G.camera.eye; target = G.camera.target; fov = 66 + speed * 0.1 + tall * 40;
    }
    R.begin(eye, target, fov, trk.def.fog, trk.def.theme === 'lava' ? [90, 380] : [125, 460]);
    R.draw(G.world.mesh, M.ident());
    const sm = G.world.smoke;
    if (sm) for (let j = 0; j < 9; j++) { const t = mod(v * 0.37 + j * 0.71, 6), a = j * 2.31; R.draw(props.smoke, M.compose(sm.x + Math.sin(a + t) * t * 0.9 + t * 1.6, sm.y + t * 3.2, sm.z + Math.cos(a + t) * t, v * 0.07, 0, 0, 2 + t * 0.5, 1.2 + t * 0.45, 2 + t * 0.5)); }
    if (race.combat) for (const pk of race.pickups) {
      if (pk.cool > 0) continue;
      const a = trk.road(pk.s, pk.o, 1.5 + Math.sin(v * 3 + pk.s) * 0.22);
      R.draw(props.crystal, M.compose(a[0], a[1], a[2], v * 1.6)); R.draw(props.ring, M.compose(a[0], a[1] - 1.3, a[2], v * 0.7));
    }
    for (const b of race.shots) { const a = trk.road(b.s, b.o, 0.24); R.draw(props.bug, M.compose(a[0], a[1], a[2], trk.at(b.s).yaw + Math.sin(v * 18) * 0.1)); }
    for (const t of race.traps) { const a = trk.road(t.s, t.o, 0.13); R.draw(props.tar, M.compose(a[0], a[1], a[2])); }
    if (G.mode === 'results' && G.world.podium && G.podium) {
      const P = G.world.podium, Pm = M.compose(P.x, P.y, P.z, P.yaw);
      R.draw(props.podium, Pm);
      [[0, 3.2], [-6.4, 2.0], [6.4, 1.2]].forEach(([dx, h], i) => {
        const r = G.podium[i]; if (!r) return;
        const q = M.point(Pm, [dx, h + 0.05, 0]);
        drawRacer(r, { x: q[0], y: q[1], z: q[2], yaw: P.yaw, cheer: true });
      });
    } else {
      const solo = G.mode === 'menu' && UI.tab === 'racers';
      for (const r of race.racers) if (!solo || r === p) drawRacer(r);
      G.ghostPos = null;
      if (G.ghost && G.mode !== 'menu') {
        const gp = ghostAt(race.elapsed);
        if (gp && race.phase === 'race') {
          const a = trk.at(gp.s), x = a.x + a.rx * gp.o, z = a.z + a.rz * gp.o;
          G.ghostPos = { x, z };
          drawRacer({ model: G.ghost.model, idx: 99, s: gp.s, o: gp.o, y: gp.y, heading: gp.heading, speed: 50, spin: 0, air: false, vy: 0 }, { x, y: gp.y + 0.15, z, yaw: a.yaw - gp.heading, ghost: true });
        }
      }
    }
    for (const e of G.particles) R.draw(e.mesh, M.compose(e.x, e.y, e.z, v * 5, 0, 0, e.life / e.max + 0.25));
    R.end(G.world);
  }

  // ---------- Main loop ----------
  let last = performance.now(), frame = 0;
  function loop(now) {
    const real = Math.min(0.2, Math.max(0.001, (now - last) / 1000)); last = now;
    if (G.mode !== 'paused') G.visual += real;
    if (['countdown', 'race', 'post'].includes(G.mode)) {
      const inp = I.state();
      if (G.mode !== 'paused') {
        G.acc += real;
        let first = true;
        while (G.acc >= 1 / 90) {
          G.race.step(1 / 90, first ? inp : Object.assign({}, inp, { item: false, driftEdge: false }));
          first = false; G.acc -= 1 / 90;
        }
        handleEvents();
        const p = G.race.player, trk = G.trk;
        if (p.boosting > 0 && Math.random() < real * 40) trail(p, 'boost', (Math.random() - 0.5) * 1.4);
        if (p.drifting && p.drift > 0.3) { const tier = p.drift >= 2 ? 't3' : p.drift >= 1.25 ? 't2' : p.drift >= 0.6 ? 't1' : 'dust'; for (const side of [-1.2, 1.2]) if (Math.random() < real * 30) trail(p, tier, side); }
        if (!p.air && Math.abs(p.o) > trk.W && Math.abs(p.speed) > 8 && Math.random() < real * 22) trail(p, trk.def.theme === 'ice' ? 'snow' : 'dust');
        const z = trk.zoneAt(p.s, p.o); if (z === 'tar' && Math.random() < real * 25) trail(p, 'tar');
        for (const r of G.race.racers) if (r !== p && r.boosting > 0 && Math.random() < real * 12) trail(r, 'boost');
        if (G.mode === 'post') { G.postTimer -= real; if (G.postTimer <= 0) finishRace(); }
        // Adaptive resolution: drop the render scale on slow devices, raise it again when there is headroom.
        G.perf.sum += real; G.perf.n++;
        if (G.perf.sum > 2) {
          const avg = G.perf.sum / G.perf.n;
          if (avg > 1 / 42 && R.scale > 0.55) R.scale = Math.max(0.55, R.scale - 0.15); else if (avg < 1 / 57 && R.scale < 1) R.scale = Math.min(1, R.scale + 0.1);
          G.perf = { sum: 0, n: 0 };
        }
      }
    } else {
      I.menuNav(real, UI.activeRoot());
    }
    if (G.mode !== 'paused') {
      for (const e of G.particles) { e.life -= real; e.x += e.vx * real; e.y += e.vy * real; e.z += e.vz * real; e.vy -= 9 * real; }
      G.particles = G.particles.filter(e => e.life > 0);
      UI.tick(real);
    }
    render(real);
    if (frame++ % 3 === 0) {
      const racing = ['countdown', 'race', 'post'].includes(G.mode);
      if (racing) {
        hud();
        if (I.touchSteer === 'tilt') UI.tiltMeter(I.tilt.v);
        const p = G.race.player, near = G.race.racers.filter(r => r !== p).map(r => ({ dist: Math.hypot(r.wx - p.wx, r.wz - p.wz), speed: r.speed })).sort((a, b) => a.dist - b.dist);
        A.engineUpdate(true, p, near);
        A.driftUpdate(p.drift >= 2 ? 3 : p.drift >= 1.25 ? 2 : p.drift >= 0.6 ? 1 : 0, p.drifting);
      }
      if (frame % 60 === 1) UI.padStatus();
    }
    requestAnimationFrame(loop);
  }

  addEventListener('blur', () => { if (['countdown', 'race', 'post'].includes(G.mode)) G.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && ['countdown', 'race', 'post'].includes(G.mode)) G.pause(); });
  document.addEventListener('pointerdown', () => A.init(), { once: true });

  UI.init(G); I.attach();
  UI.viewRacer = st.racer;
  if (!S.owns('racers', st.racer)) st.racer = 'rex';
  menuScene(); UI.renderMenu(); UI.show('menu');
  requestAnimationFrame(loop);

  // Read-only diagnostics for testing in a browser console.
  window.DinoKart2 = {
    get state() { const r = G.race, p = r && r.player; return { mode: G.mode, track: G.trk && G.trk.key, renderer: R.software ? 'Canvas 3D' : 'WebGL', elapsed: r && r.elapsed, player: p && { s: p.s, o: p.o, y: p.y, speed: p.speed, lap: p.lap, finished: p.finished, item: p.item, drifting: p.drifting, air: p.air }, amber: S.data.amber }; },
    game: G
  };
})(window.DK = window.DK || {});
