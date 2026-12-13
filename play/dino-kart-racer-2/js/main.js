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
    const pIdx = rosterIndex(st.racer), adv = s.kind === 'adv', w = adv ? DK.ADV.world(s.world) : null, bossIdx = adv && s.ev === 'boss' ? rosterIndex(w.boss.racer) : -1;
    const field = bossIdx >= 0 ? [pIdx, bossIdx === pIdx ? (pIdx + 1) % DK.ROSTER.length : bossIdx] : fieldFor(pIdx);
    G.race = new DK.Race(G.trk, { mode: s.kind === 'tt' || (adv && s.ev === 'crates') ? 'tt' : 'race', difficulty: s.difficulty, combat: s.combat, laps: 3, field,
      crates: adv && s.ev === 'crates' ? DK.ADV.cratesFor(G.trk) : null, boss: bossIdx >= 0 ? { name: w.boss.name, every: w.boss.every, top: w.boss.top } : null,
      turboAssist: st.turboAssist === 'on' || (st.turboAssist === 'phone' && I.touchDevice) });
    attachModels(G.race, S.data.paint[st.racer] || 0);
    if (bossIdx >= 0) { const b = G.race.racers[1]; b.model = modelFor(b.idx, w.boss.paint); b.colors = b.model.colors; }
    const gh = s.kind === 'tt' ? S.data.ghosts[G.trk.key] : null; G.hubSpots = null;
    // Ghosts recorded before v2.0 stored track positions instead of world positions; those are dropped.
    G.ghost = gh && gh.frames && gh.frames.length > 5 && gh.frames[0].length === 5 ? { ...gh, model: modelFor(gh.racer, gh.paint || 0) } : null;
    G.particles = []; G.rings = []; G.camera = null; FX.camYaw = null; FX.shake = 0; clearSkids();
    $('letters').style.display = G.race.letters.length ? '' : 'none';
    for (const b of $('letters').children) b.classList.remove('got'); G.podium = null; G.mode = 'countdown'; G.acc = 0; G.lastRoulette = 0;
    I.keys.clear();
    UI.setupHud(G.race, G.trk, s.kind !== 'race'); $('raceStats').style.display = ''; UI.applyTouch(st); UI.setCounting(true); I.endDrag();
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
      if (st.mode === 'adv') return startHub();
      G.session = { kind: st.mode, difficulty: st.difficulty, combat: st.combat, mirror: st.mirror, trackId: st.mode === 'gp' ? DK.TRACKS[0].id : st.track, gpIndex: 0, gpPoints: {} };
      startRace();
    },
    pause() {
      if (G.mode === 'paused') { G.mode = G.pausedFrom; UI.show('hud'); A.resumeMusic(); I.keys.clear(); return; }
      if (!['countdown', 'race', 'post'].includes(G.mode)) return;
      G.pausedFrom = G.mode; G.mode = 'paused'; A.pauseMusic(); A.engineUpdate(false); A.driftUpdate(0, false); I.keys.clear();
      UI.show('paused'); setTimeout(() => $('resumeBtn').focus(), 30);
    },
    restart() { if (G.session && G.session.hub) startHub(G.session.portal); else startRace(); },
    advStart(world, ev, portal) {
      A.init();
      G.session = { kind: 'adv', world, ev, portal, trackId: world, mirror: false, difficulty: 1, combat: ev !== 'crates', gpIndex: 0, gpPoints: {} };
      startRace();
      if (ev === 'boss') setTimeout(() => { if (G.mode === 'countdown') UI.notice('BOSS RACE · ' + DK.ADV.world(world).boss.name.toUpperCase(), 3); }, 200);
      if (ev === 'crates') setTimeout(() => { if (G.mode === 'countdown') UI.notice('SMASH CRATES TO FREEZE THE CLOCK', 3); }, 200);
    },
    closePortal() {
      if (G.mode !== 'portal') return;
      const p = G.race.player, h = G.hubSpots[G.portalAt], a = G.trk.at(h.s - 6);
      p.x = a.x; p.z = a.z; p.yaw = a.yaw; p.vx = p.vz = 0; G.race.project(p); p.y = G.trk.surfaceAt(p.s, p.o);
      G.mode = 'race'; G.portalCool = 1.2; G.camera = null; FX.camYaw = null; UI.show('hud'); I.keys.clear();
    },
    toHub() { const s = G.session; startHub(s ? s.portal : -1, s && s.news ? s.news : []); },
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
      if (s.kind === 'adv') { if (s.lastWon) return G.toHub(); return startRace(); }
      if (s.kind === 'gp') {
        if (s.gpIndex < DK.TRACKS.length - 1) { s.gpIndex++; s.trackId = DK.TRACKS[s.gpIndex].id; }
        else { s.gpIndex = 0; s.gpPoints = {}; s.trackId = DK.TRACKS[0].id; }
      }
      startRace();
    }
  });
  I.racing = () => ['countdown', 'race', 'post'].includes(G.mode);
  I.onPause = () => G.pause();
  I.onBack = () => { if (G.mode === 'paused') G.pause(); else if (G.mode === 'portal') G.closePortal(); else if (G.mode === 'results') G.quit(); };
  I.onRemapped = () => { G.saveBindings(); UI.renderMenu(); };
  I.onDrag = (on, x, y, f) => UI.dragVisual(on, x, y, f);

  // ---------- Feel: screen shake, flashes, skid marks ----------
  const FX = { shake: 0, kick: 0, camYaw: null, flashT: 0 };
  const flashEl = $('flash');
  function flash(color, strength = 0.6) {
    flashEl.style.setProperty('--fc', color); flashEl.style.transition = 'none'; flashEl.style.opacity = strength;
    requestAnimationFrame(() => { flashEl.style.transition = 'opacity .45s ease-out'; flashEl.style.opacity = 0; });
  }
  const shake = n => { if (st.reduceShake) return; FX.shake = Math.max(FX.shake, n); };
  const SKID_MAX = 900, skidArr = new Float32Array(SKID_MAX * 54);
  const skids = { mesh: R.software ? null : R.dynamic(), n: 0, head: 0, dirty: false };
  function clearSkids() { skids.n = 0; skids.head = 0; skids.dirty = true; for (const r of (G.race ? G.race.racers : [])) r._sk = null; }
  function skidQuad(a0, a1, b0, b1, col) {
    const o = skids.head * 54, v = [a0, b0, b1, a0, b1, a1];
    for (let k = 0; k < 6; k++) { const q = v[k], j = o + k * 9; skidArr[j] = q[0]; skidArr[j + 1] = q[1]; skidArr[j + 2] = q[2]; skidArr[j + 3] = 0; skidArr[j + 4] = 1; skidArr[j + 5] = 0; skidArr[j + 6] = col[0]; skidArr[j + 7] = col[1]; skidArr[j + 8] = col[2]; }
    skids.head = (skids.head + 1) % SKID_MAX; skids.n = Math.min(SKID_MAX, skids.n + 1); skids.dirty = true;
  }
  function updateSkids() {
    if (!skids.mesh) return;
    const race = G.race, p = race.player, col = G.trk.def.theme === 'ice' ? [0.7, 0.82, 0.9] : G.trk.def.theme === 'lava' ? [0.17, 0.14, 0.14] : [0.22, 0.21, 0.21];
    for (const r of race.racers) {
      const sp = Math.hypot(r.vx, r.vz), slide = Math.abs(r.vx * Math.cos(r.yaw) - r.vz * Math.sin(r.yaw));
      const marking = !r.air && r.rescue <= 0 && sp > 10 && (r.drifting || slide > 7 || (r === p && r._braking && sp > 20)) && Math.hypot(r.x - p.x, r.z - p.z) < 120;
      if (!marking) { r._sk = null; continue; }
      const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), rx = -fz, rz = fx, y = r.y + 0.07;
      const pts = [-1, 1].map(sd => { const cx = r.x + rx * sd * 1.38 - fx * 1.22, cz = r.z + rz * sd * 1.38 - fz * 1.22; return [[cx + rx * 0.2, y, cz + rz * 0.2], [cx - rx * 0.2, y, cz - rz * 0.2]]; });
      if (r._sk && Math.hypot(r.x - r._sk.x, r.z - r._sk.z) > 0.7) {
        for (let k = 0; k < 2; k++) skidQuad(r._sk.pts[k][0], r._sk.pts[k][1], pts[k][0], pts[k][1], col);
        r._sk = { x: r.x, z: r.z, pts };
      } else if (!r._sk) r._sk = { x: r.x, z: r.z, pts };
    }
    if (skids.dirty) { R.setDynamic(skids.mesh, skidArr.subarray(0, skids.n * 54)); skids.dirty = false; }
  }

  // ---------- Race events: sounds, callouts, particles ----------
  const ITEM_NAMES = DK.race.ITEMS;
  function burst(r, n, kind = 'boost', speed = 1, at) {
    const x0 = at ? at[0] : r.x, y0 = at ? at[1] : r.y, z0 = at ? at[2] : r.z;
    for (let i = 0; i < n && G.particles.length < 300; i++)
      G.particles.push({ x: x0 + (Math.random() - 0.5) * 2, y: y0 + 0.6 + Math.random(), z: z0 + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5) * 12 * speed, vy: Math.random() * 5 * speed, vz: (Math.random() - 0.5) * 12 * speed, life: 0.4 + Math.random() * 0.5, max: 0.9, mesh: props.spark[kind] });
  }
  function trail(r, kind, side = 0) {
    if (G.particles.length > 300) return;
    const a = r.yaw, s = Math.sin(a), c = Math.cos(a), x = r.x - s * 1.9 - c * side, z = r.z - c * 1.9 + s * side;
    G.particles.push({ x: x + (Math.random() - 0.5) * 0.8, y: r.y + 0.35 + Math.random() * 0.4, z: z + (Math.random() - 0.5) * 0.6, vx: (Math.random() - 0.5) * 6 - s * (4 + Math.random() * 6), vy: 0.5 + Math.random() * 3, vz: (Math.random() - 0.5) * 6 - c * (4 + Math.random() * 6), life: 0.25 + Math.random() * 0.3, max: 0.55, mesh: props.spark[kind] });
  }
  const ringFx = (x, y, z, color, size = 6) => G.rings.push({ x, y, z, t: 0, max: 0.45, size, color });
  const TURBO_COL = ['#56e6cf', '#ffcf61', '#ff9a3c', '#d07bff'];
  function handleEvents() {
    const race = G.race, p = race.player;
    for (const e of race.events) {
      const mine = e.r === p, near = e.r ? Math.hypot(e.r.x - p.x, e.r.z - p.z) : 999;
      switch (e.type) {
        case 'count': UI.announce(String(e.n), 1.2); A.sfx('count', e.n); break;
        case 'go': UI.announce('GO!', 1.2); A.sfx('go'); G.mode = 'race'; I.calibrate(); UI.setCounting(false); I.vibrate(40); break;
        case 'rocket': UI.announce('ROCKET START!', 1.4); A.sfx('rocket'); burst(p, 18); I.vibrate([20, 30, 40]); flash('#ffcf61', 0.35); FX.kick = 1; break;
        case 'stall': UI.announce('TOO EARLY! STALLED', 1.4); A.sfx('stall'); break;
        case 'pickup': if (mine) { A.sfx('pickup'); G.lastRoulette = 1; } break;
        case 'useItem':
          if (mine) { UI.announce(ITEM_NAMES[e.item][0], 1.1); A.sfx(e.item === 'boost' ? 'boost' : e.item === 'shock' ? 'shock' : 'item'); }
          if (e.item === 'boost' || e.item === 'shock') burst(e.r, 20, 'boost');
          if (e.item === 'shock' && near < 80) { ringFx(e.r.x, e.r.y + 1, e.r.z, '#ffe066', 40); shake(0.25); }
          break;
        case 'noTarget': if (mine) { UI.announce('NO TARGET AHEAD', 0.9); A.sfx('error'); } break;
        case 'hit':
          burst(e.r, 14, 'boost', 1.2);
          if (mine) { UI.announce({ meteor: 'METEOR STRIKE!', herd: 'STAMPEDE!', snowball: 'SNOWBALLED!', geyser: 'TAR GEYSER!', bomb: 'LAVA BOMB!' }[e.kind] || 'HIT! RECOVER!', 1.2); A.voice('hit', p.trait); A.sfx('hit'); I.vibrate([60, 40, 60]); shake(0.7); flash('#ff4b3a', 0.45); }
          else if (e.owner === p) { UI.announce('DIRECT HIT!', 1); A.sfx('hit'); I.vibrate(25); }
          break;
        case 'block':
          if (mine) { UI.announce({ shield: 'SHIELD BLOCK!', plates: 'PLATES BLOCKED IT!', armour: 'ARMOUR SHRUGS IT OFF!', primal: 'PRIMAL GUARD!' }[e.by], 1.1); A.sfx('block'); }
          break;
        case 'pad': if (mine) { UI.announce('TURBO PAD!', 0.85); A.sfx('pad'); FX.kick = 0.8; } break;
        case 'hop': if (near < 60) e.r._hopT = 0; if (mine) { A.sfx('hop'); burst(p, 4, 'dust', 0.35); I.vibrate(8); } break;
        case 'hopLand': if (near < 60) e.r._squash = 0.22; if (mine) { A.sfx('hopLand'); burst(p, 3, 'dust', 0.3); } break;
        case 'driftStart': if (mine) { A.sfx('skid'); burst(p, 6, 't1', 0.5); I.vibrate(14); } break;
        case 'turbo':
          burst(e.r, 6 + e.level * 5, 't' + Math.min(3, e.level));
          if (mine) {
            UI.announce(['TURBO!', 'SUPER TURBO!', 'ULTRA TURBO!'][e.level - 1], 0.8); A.sfx('turbo', e.level);
            flash(TURBO_COL[e.level], 0.25 + e.level * 0.08); shake(0.12 + e.level * 0.06); FX.kick = 0.6 + e.level * 0.2; I.vibrate(10 + e.level * 10);
            ringFx(p.x, p.y + 0.8, p.z, TURBO_COL[e.level], 3 + e.level);
          }
          break;
        case 'fizzle': if (mine) { UI.announce('TOO EARLY!', 0.6); A.sfx('fizzle'); burst(p, 8, 'dust', 0.6); I.vibrate(8); } break;
        case 'gaugeMiss': if (mine) { UI.announce('TOO LATE!', 0.6); A.sfx('fizzle'); } break;
        case 'driftBoost': if (mine) { UI.announce(e.tier === 2 ? 'LONG SLIDE BOOST!' : 'SLIDE BOOST', 0.8); A.sfx('drift', e.tier); burst(p, 6 + e.tier * 4, 't' + e.tier); I.vibrate(12 * e.tier); FX.kick = 0.5; } break;
        case 'primal':
          burst(e.r, 30, e.r.trait === 'roar' || e.r.trait === 'echo' ? 't3' : 'boost', 1.6);
          if (near < 70) ringFx(e.r.x, e.r.y + 1, e.r.z, '#ff7a2a', e.r.trait === 'roar' ? 35 : e.r.trait === 'echo' ? 50 : 10);
          if (near < 80) A.voice('primal', e.r.trait, mine ? 1 : 0.55 * (1 - near / 80));
          if (mine) { UI.announce(e.r.def.primalName.toUpperCase() + '!', 1.4); A.sfx('primal'); flash('#ff7a2a', 0.5); shake(0.5); FX.kick = 1.2; I.vibrate([30, 30, 80]); }
          else if (near < 60) { UI.notice(e.r.def.name + ': ' + e.r.def.primalName + '!', 1.6); A.sfx('primal', 0.5); shake(0.2); }
          break;
        case 'meteorCall':
          if (e.target === p) { UI.announce('☄ METEOR INCOMING!', 1.8); A.sfx('meteor'); I.vibrate([80, 60, 80]); }
          else if (mine) { UI.announce('METEOR CALLED ON ' + e.target.def.name.toUpperCase(), 1.4); A.sfx('meteor'); }
          break;
        case 'crate':
          burst(null, 14, 't2', 1.2, [e.x, e.y + 1, e.z]); A.sfx('crate'); I.vibrate(10); flash('#ffcf61', 0.18);
          UI.notice(`CRATE ${e.count}/${race.crates.length} · CLOCK FROZEN 1s`, 1.2); break;
        case 'bossDrop': if (Math.hypot(e.r.x - p.x, e.r.z - p.z) < 70) { A.voice('primal', e.r.trait, 0.35); UI.notice(e.r.boss.name + ' dropped tar!', 1.2); } break;
        case 'bomb': {
          const d = Math.hypot(e.x - p.x, e.z - p.z);
          if (d < 140) { burst(null, 18, 'boost', 1.6, [e.x, e.y, e.z]); ringFx(e.x, e.y + 0.4, e.z, '#ff7a2a', 7); }
          if (d < 60) { A.sfx('boom', 0.5 * (1 - d / 60)); shake(0.5 * (1 - d / 60)); }
          break;
        }
        case 'meteorHit': {
          const d = Math.hypot(e.x - p.x, e.z - p.z);
          burst(null, 36, 'boost', 2.2, [e.x, e.y, e.z]); burst(null, 18, 'dust', 1.6, [e.x, e.y, e.z]); ringFx(e.x, e.y + 0.5, e.z, '#ff7a2a', 18);
          if (d < 90) { A.sfx('boom', 1 - d / 90); shake(1.1 * (1 - d / 90)); }
          break;
        }
        case 'letter':
          if (mine) {
            const got = race.letters.map(l => l.got ? l.ch : '·').join(' ');
            burst(p, 20, 't2', 1.2); A.sfx('letter', e.count); I.vibrate(20);
            UI.announce(e.count === 4 ? 'R-O-A-R! +15 AMBER' : got, e.count === 4 ? 1.8 : 1);
            if (e.count === 4) flash('#ffcf61', 0.5);
          }
          break;
        case 'rescue': if (mine) { UI.announce(G.trk.zoneAt(p.s, p.o) === 'lava' ? 'TOO HOT! PTERO RESCUE' : 'PTERO RESCUE', 1.4); A.sfx('rescue'); I.vibrate([40, 40]); } break;
        case 'jump': if (mine) A.sfx('jump'); break;
        case 'trick': if (mine) { A.sfx('trick'); UI.announce('TRICK!', 0.7); } break;
        case 'land':
          if (mine) { A.sfx('land'); I.vibrate(30); if (e.impact > 9) shake(Math.min(0.5, e.impact / 40)); if (e.trick) { UI.announce('TRICK BOOST!', 0.9); burst(p, 10, 'boost'); FX.kick = 0.7; } }
          if (near < 80) e.r._squash = Math.min(0.3, 0.08 + (e.impact || 0) / 60);
          break;
        case 'bump':
          if (e.a === p || e.b === p) {
            A.sfx('bump'); I.vibrate(15); shake(Math.min(0.35, (e.power || 5) / 40));
            const other = e.a === p ? e.b : e.a;
            if (p.trait === 'horns') UI.announce('HORN CHARGE!', 0.7); else if (p.trait === 'headbutt' && race.aheadDist(p, other) < race.L / 2) UI.announce('HEADBUTT! NITRO STOLEN', 0.9);
          }
          break;
        case 'wall': if (mine) { A.sfx('wall', clamp(e.power / 30, 0.2, 1)); I.vibrate(Math.round(10 + e.power)); shake(clamp(e.power / 45, 0.05, 0.6)); burst(p, Math.min(12, Math.round(e.power / 3)), 'dust', 0.8); } break;
        case 'lap': if (mine) { UI.announce(e.lap === race.laps ? 'FINAL LAP!' : 'LAP ' + e.lap, 2); A.sfx(e.lap === race.laps ? 'final' : 'lap'); if (e.lap === race.laps) A.setTempo(1.07); } break;
        case 'finish': if (mine) { UI.announce('FINISH!', 2.3); A.sfx('finish'); A.setTempo(1); if (race.positionOf(p) <= 3) setTimeout(() => A.voice('cheer', p.trait), 450); G.mode = 'post'; G.postTimer = 2.2; I.vibrate([40, 50, 40, 50, 80]); } break;
        default: break;
      }
    }
    race.events.length = 0;
  }

  // ---------- Results, rewards and the Grand Prix ----------
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th');
  function finishAdventure(rank, pos, tags) {
    const race = G.race, s = G.session, p = race.player, d = S.data, w = DK.ADV.world(s.world), t = DK.trackById(s.world);
    const crateTime = p.time - race.bonus, roar = race.letters.length && race.letters.every(l => l.got);
    const out = DK.ADV.record(s.world, s.ev, { pos, roar, time: crateTime });
    s.lastWon = out.won; s.news = out.unlocked.map(id => 'NEW WORLD OPEN: ' + DK.trackById(id).name.toUpperCase());
    let amber = out.amber, title, rows, podium = rank.slice(0, 3), right = timeText(p.time);
    if (s.ev === 'crates') {
      title = out.medal ? `${out.medal.toUpperCase()} RELIC!` : 'NO RELIC THIS TIME';
      rows = [{ pos: '◆', name: `Crates smashed: ${race.bonus} of ${race.crates.length}`, color: '#ffb347', you: false, right: '−' + race.bonus + 's' },
        ...['gold', 'silver', 'bronze'].map((m, i) => ({ pos: ['🥇', '🥈', '🥉'][i], name: m[0].toUpperCase() + m.slice(1) + ' relic', color: ['#ffcf61', '#cfd8dc', '#c88a4a'][i], you: out.medal === m, right: timeText(w.crates[2 - i]) }))];
      right = timeText(crateTime); podium = [p];
      if (!out.medal) tags.push(`BRONZE NEEDS ${timeText(w.crates[0])}`);
    } else {
      rows = rank.map((r, i) => ({ pos: i + 1, name: r.boss ? r.boss.name : r.def.name, color: r.colors.skin, you: r === p, right: r.finished ? timeText(r.time) : 'DNF' }));
      title = out.won ? (s.ev === 'boss' ? `${w.boss.name.toUpperCase()} DEFEATED!` : 'TROPHY WON!') : s.ev === 'roar' && pos === 1 ? 'MISSED A LETTER!' : 'NOT THIS TIME';
      if (!out.won) tags.push(s.ev === 'roar' ? (pos === 1 ? 'WIN AND COLLECT ALL FOUR LETTERS' : 'YOU NEED TO WIN') : 'ONLY A WIN EARNS THE TROPHY');
      if (s.ev === 'boss') podium = [rank[0]];
    }
    if (out.first) tags.unshift(out.medal ? `NEW ${out.medal.toUpperCase()} RELIC` : 'NEW TROPHY');
    else if (out.won) tags.unshift('ALREADY WON · PRACTICE RUN');
    for (const n of s.news) tags.push(n);
    if (out.champion) { tags.push('ISLAND CHAMPION! +300 AMBER'); title = 'ISLAND CHAMPION!'; }
    if (roar && s.ev !== 'crates' && !d.roar[G.trk.key]) d.roar[G.trk.key] = true;
    d.stats.races++; if (pos === 1 && s.ev !== 'crates') d.stats.wins++;
    d.amber += amber; S.save();
    G.mode = 'results'; G.podium = podium; G.camera = null;
    A.engineUpdate(false); A.driftUpdate(0, false); A.setTempo(1);
    if (A.musicOn) A.playSong(songFor('menu'));
    UI.clearNotice();
    const evName = s.ev === 'boss' ? 'Boss race' : DK.ADV.EVENTS.find(e => e.id === s.ev).name;
    UI.showResults({ eyebrow: `Adventure · ${t.name} · ${evName}`, title, tags, time: right, lap: timeText(race.bestLap), amber, rows, heading: null,
      again: out.won ? 'BACK TO ADVENTURE ISLAND ▸' : 'TRY AGAIN ▸', hub: !out.won });
  }
  // ---------- Adventure: the island hub and its portals ----------
  function hubSpots(trk) {
    const b = trk.bounds, cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    return trk.def.portals.map((f, i) => {
      const s = f * trk.L, a = trk.at(s), side = Math.sign((a.x - cx) * a.rx + (a.z - cz) * a.rz) || 1, o = side * (trk.W + 4.2), p = trk.road(s, o, 0);
      return { i, s, side, o, x: p[0], y: trk.surfaceAt(s, 0), z: p[2], yaw: a.yaw, world: DK.ADV.WORLDS[i] };
    });
  }
  function startHub(fromPortal = -1, news = []) {
    const t = getTrack('hub', false); G.trk = t.trk; G.world = t.world; G.hubSpots = hubSpots(G.trk);
    G.trk.portalSpots = G.hubSpots;
    G.session = { kind: 'adv', hub: true, difficulty: 1, combat: false, mirror: false, trackId: 'hub', portal: fromPortal };
    G.race = new DK.Race(G.trk, { mode: 'hub', field: [rosterIndex(st.racer)], difficulty: 1, turboAssist: st.turboAssist === 'on' || (st.turboAssist === 'phone' && I.touchDevice) });
    attachModels(G.race, S.data.paint[st.racer] || 0);
    const p = G.race.player, s0 = fromPortal >= 0 ? G.hubSpots[fromPortal].s - 22 : 8, a = G.trk.at(s0);
    p.x = a.x; p.z = a.z; p.yaw = a.yaw; p.vx = p.vz = 0; p.seg = G.trk.project(p.x, p.z).i; G.race.project(p); p.y = G.trk.surfaceAt(p.s, p.o); p.lastGoodS = p.s;
    G.ghost = null; G.particles = []; G.rings = []; G.camera = null; FX.camYaw = null; FX.shake = 0; clearSkids();
    G.podium = null; G.mode = 'race'; G.acc = 0; G.lastRoulette = 0; G.portalCool = 1.5; I.keys.clear();
    UI.setupHud(G.race, G.trk, true); UI.applyTouch(st); UI.setCounting(false); I.endDrag();
    $('raceStats').style.display = 'none'; $('letters').style.display = 'none';
    UI.show('hud'); UI.clearNotice();
    UI.announce(news.length ? news[0] : 'ADVENTURE ISLAND', 2.2);
    if (A.musicOn) A.playSong(songFor('menu'));
  }
  function hubTick(dt) {
    const p = G.race.player; G.portalCool = Math.max(0, G.portalCool - dt);
    let near = null;
    for (const h of G.hubSpots) { const d = Math.hypot(p.x - h.x, p.z - h.z); if (!near || d < near.d) near = { h, d }; }
    if (!near) return;
    const w = near.h.world, open = DK.ADV.open(w.track), name = DK.trackById(w.track).name;
    if (near.d < 45 && (G.feedFor !== near.h.i || UI.feedTime <= 0.2)) {
      G.feedFor = near.h.i;
      UI.notice(open ? `${name.toUpperCase()} · ${'★'.repeat(DK.ADV.trophiesIn(w.track))}${'☆'.repeat(6 - DK.ADV.trophiesIn(w.track))} · DRIVE IN` : `${name.toUpperCase()} · OPENS AT ${w.need} TROPHIES (YOU HAVE ${DK.ADV.trophies()})`, 1);
    }
    if (open && near.d < 4.6 && G.portalCool <= 0) openPortal(near.h.i);
  }
  function openPortal(i) {
    G.mode = 'portal'; G.portalAt = i; A.sfx('pad'); A.engineUpdate(false); A.driftUpdate(0, false); I.keys.clear();
    const p = G.race.player; p.vx = p.vz = 0;
    UI.showPortal(G.hubSpots[i].world.track, ev => G.advStart(G.hubSpots[i].world.track, ev, i));
  }
  function finishRace() {
    const race = G.race, s = G.session, p = race.player, d = S.data;
    race.fastForward();
    const rank = race.rank(), pos = rank.indexOf(p) + 1, mult = DIFF_MULT[s.difficulty], tags = [];
    const rec = S.record(G.trk.key, race.bestLap, p.time);
    if (rec.lap) tags.push('NEW BEST LAP'); if (rec.race) tags.push('NEW BEST RACE TIME');
    let amber, rows, title, eyebrow, again, heading = null, podium = rank.slice(0, 3);
    d.stats.races++;
    if (s.kind === 'adv') return finishAdventure(rank, pos, tags);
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
    if (G.race.letters.length && G.race.letters.every(l => l.got)) {
      amber += 15; tags.push('R-O-A-R COLLECTED +15');
      if (!d.roar[G.trk.key]) { d.roar[G.trk.key] = true; tags.push('FIRST ROAR ON THIS TRACK'); }
    }
    d.amber += amber; S.save();
    G.mode = 'results'; G.podium = podium; G.camera = null;
    A.engineUpdate(false); A.driftUpdate(0, false);
    if (A.musicOn) A.playSong(songFor('menu'));
    UI.clearNotice();
    UI.showResults({ eyebrow, title, tags, time: timeText(p.time), lap: timeText(race.bestLap), amber, rows, heading, again });
  }

  // ---------- HUD ----------
  const { wrap } = DK.util, GL = DK.race;
  function ghostAt(time) {
    const g = G.ghost; if (!g) return null;
    const f = time / 0.1, i = Math.floor(f), a = g.frames[Math.min(i, g.frames.length - 1)], b = g.frames[Math.min(i + 1, g.frames.length - 1)], t = clamp(f - i, 0, 1);
    return { x: mix(a[0], b[0], t), z: mix(a[1], b[1], t), yaw: a[2] + wrap(b[2] - a[2]) * t, y: mix(a[3], b[3], t) };
  }
  function ghostDelta(p, elapsed) {
    const g = G.ghost; if (!g || p.s < 0) return null;
    let lo = 0, hi = g.frames.length - 1;
    if (g.frames[hi][4] < p.s) return null;
    while (lo + 1 < hi) { const m = (lo + hi) >> 1; if (g.frames[m][4] < p.s) lo = m; else hi = m; }
    const a = g.frames[lo], b = g.frames[hi], t = clamp((p.s - a[4]) / ((b[4] - a[4]) || 1), 0, 1);
    return elapsed - (lo + t) * 0.1;
  }
  const el = {}; ['gaugeBox', 'gauge', 'gaugeFill', 'gaugeZone', 'chain', 'primalBox', 'primalName', 'primalFill', 'primalLabel', 'tPrimal', 'wrongWay', 'speedLines', 'letters', 'gaugeLabel'].forEach(k => { el[k] = $(k); });
  el.gaugeZone.style.left = (GL.GAUGE_LO / GL.GAUGE_MAX * 100) + '%'; el.gaugeZone.style.width = ((GL.GAUGE_HI - GL.GAUGE_LO) / GL.GAUGE_MAX * 100) + '%';
  function hud() {
    const race = G.race, p = race.player, s = G.session, items = ITEM_NAMES;
    let item = p.item ? items[p.item][0] : race.combat ? '— EMPTY —' : s.kind === 'tt' ? 'TIME TRIAL' : 'PURE RACING', desc = p.item ? items[p.item][1] : race.combat ? 'Drive through a glowing crystal' : '';
    const rolling = p.roulette > 0;
    if (rolling) { const keys = Object.keys(items); item = items[keys[Math.floor(G.visual * 14) % keys.length]][0]; desc = 'Rolling…'; }
    if (G.lastRoulette && !rolling && p.item) { G.lastRoulette = 0; UI.announce(items[p.item][0], 1); }
    const zone = G.trk.zoneAt(p.s, p.o), threat = race.meteors.some(m => m.target === p);
    const status = threat ? '☄ METEOR ON YOU! GRAB A SHIELD OR GET CLEAR' : p.primalT > 0 ? p.def.primalName.toUpperCase() + ' · ' + p.primalT.toFixed(1) + 's' : p.shield > 0 ? 'AMBER SHIELD · ' + Math.ceil(p.shield) + 's' : p.stun > 0 ? 'RECOVERING' : p.stall > 0 ? 'STALLED!' :
      p.slip ? 'SLIPSTREAM' : p.trait === 'plates' && !p.platesUsed && race.combat ? 'PLATES READY' : '';
    const speedNow = Math.hypot(p.vx, p.vz), reversing = p.vx * Math.sin(p.yaw) + p.vz * Math.cos(p.yaw) < -2;
    const drift = p.drifting ? (p.chain >= 3 ? 'MAX TURBO CHAIN!' : 'DRIFTING') : p.air && !p.hop ? (p.trick ? 'TRICK!' : 'AIRBORNE · DRIFT FOR A TRICK') : p.boosting > 0 ? '⚡ TURBO' :
      reversing ? 'REVERSE' : zone === 'tar' && p.trait !== 'armour' ? 'TAR! SLOW' : zone === 'ice' ? 'ICE! LOW GRIP' : p.cut ? (p.boosting > 0 ? 'SHORTCUT! ⚡' : 'SHORTCUT · NITRO OR TURBO PAYS HERE') : Math.abs(p.o) > G.trk.W + 0.4 ? 'OFF ROAD · SLOW' : '';
    let info;
    if (s.kind === 'tt') {
      const dlt = ghostDelta(p, race.elapsed), best = S.best(G.trk.key).lap;
      info = (dlt === null ? 'GHOST —' : `GHOST <span class="${dlt <= 0 ? 'ahead' : 'behind'}">${dlt <= 0 ? '−' : '+'}${Math.abs(dlt).toFixed(2)}s</span>`) + ` · BEST LAP ${timeText(best)}`;
    } else if (s.kind === 'gp') info = `FOSSIL CUP · RACE ${s.gpIndex + 1}/${DK.TRACKS.length} · ${s.gpPoints[p.idx] || 0} PTS`;
    else if (s.kind === 'adv' && s.hub) info = `🏆 ${DK.ADV.trophies()} OF ${DK.ADV.MAX} TROPHIES · DRIVE INTO A PORTAL`;
    else if (s.kind === 'adv' && s.ev === 'crates') { const w = DK.ADV.world(s.world); info = `CRATES ${race.bonus}/${race.crates.length} · GOLD ${timeText(w.crates[2])}`; }
    else if (s.kind === 'adv') info = s.ev === 'boss' ? `BOSS RACE · ${DK.ADV.world(s.world).boss.name.toUpperCase()}` : s.ev === 'roar' ? 'R-O-A-R CHALLENGE · WIN WITH ALL FOUR LETTERS' : 'ADVENTURE RACE · WIN FOR A TROPHY';
    UI.hud({ pos: race.positionOf(p), of: race.racers.length, lap: Math.min(race.laps, p.lap), laps: race.laps, time: (p.finished ? p.time : race.elapsed) - (race.bonus || 0),
      kmh: Math.round(speedNow * 3.6), speedFrac: speedNow / GL.BOOST_TOP, boost: p.boost, item, itemDesc: desc, rolling, status, drift,
      sector: G.trk.sectorAt(p.s), music: A.musicOn ? A.songName() : '', info });
    UI.drawMap(race.racers, p, G.ghostPos);
    // Turbo gauge: shown while sliding; tap Nitro when the bar is in the gold zone.
    const showGauge = p.drifting && p.chain < 3 && !p.finished;
    el.gaugeBox.classList.toggle('on', showGauge || (p.drifting && p.chain >= 3));
    el.gaugeFill.style.width = clamp(p.gauge / GL.GAUGE_MAX * 100, 0, 100) + '%';
    el.gauge.classList.toggle('ready', p.gauge >= GL.GAUGE_LO && p.gauge <= GL.GAUGE_HI);
    el.gaugeLabel.textContent = p.chain >= 3 ? 'ULTRA TURBO CHAIN!' : I.touchDevice ? 'DRIFT · TAP NITRO ON GOLD' : 'DRIFT · TAP ' + I.keyLabel('nitro').split(' / ')[0].toUpperCase() + ' ON GOLD';
    [...el.chain.children].forEach((d, i) => { d.className = i < p.chain ? 'on l' + (i + 1) : ''; });
    const ready = p.primal >= 100;
    el.primalFill.style.width = clamp(p.primal, 0, 100) + '%'; el.primalBox.classList.toggle('ready', ready && !p.finished);
    el.primalName.textContent = p.def.primalName + (ready ? ' · READY!' : '');
    el.tPrimal.classList.toggle('ready', ready);
    el.wrongWay.classList.toggle('on', !!p.wrongWay && !p.finished && G.mode === 'race' && !(s && s.hub));
    el.speedLines.classList.toggle('on', !st.reduceShake && (p.boosting > 0 || p.primalT > 0 && ['sail', 'horns', 'headbutt'].includes(p.trait)) && speedNow > 40);
    if (race.letters.length) race.letters.forEach((l, i) => el.letters.children[i].classList.toggle('got', l.got));
  }

  // ---------- Drawing ----------
  const STUN = { alpha: 1 }, AURA = { alpha: 0.42, tint: [1, 0.48, 0.12, 0.6] }, GHOST = { alpha: 0.38, tint: [0.85, 0.95, 1, 0.45] };
  function drawRacer(r, opts = {}) {
    const m = r.model, v = G.visual, spin = r.spin > 0 && !opts.cheer ? (1 - r.spin / 0.75) * TAU : 0;
    const onRoad = Math.abs(r.o || 0) <= G.trk.W + 1;
    const pitch = opts.cheer ? 0 : r.air ? clamp(-r.vy * 0.025, -0.35, 0.35) : onRoad ? -(G.trk.at(r.s).slope || 0) : 0;
    const sp = Math.hypot(r.vx || 0, r.vz || 0), moving = Math.min(1, sp / 20);
    const lean = r.drifting ? r.driftDir * 0.13 : (r.steerS || 0) * 0.06 * moving;
    const yaw = (opts.yaw !== undefined ? opts.yaw : r.yaw) + spin;
    const lift = opts.cheer ? 0 : rescueLift(r);
    // The hop is drawn about three times as high as it really is, so it reads clearly from the chase camera.
    const hopLift = r.hop && !opts.cheer && r.s !== undefined ? Math.max(0, r.y - (r.cut ? r.cut.y : G.trk.surfaceAt(r.s, r.o))) * 2.2 : 0;
    const x = opts.x !== undefined ? opts.x : r.x, y = (opts.y !== undefined ? opts.y : r.y + 0.15) + lift + hopLift, z = opts.z !== undefined ? opts.z : r.z;
    r._squash = Math.max(0, (r._squash || 0) - 0.016);
    // Squash on landing, stretch on the way up from a hop.
    const st = r.hop && !opts.cheer ? clamp((r.vy || 0) / 6.4, 0, 1) * 0.26 : 0;
    const sq = r._squash || 0, sc = r.boss && !opts.ghost ? 1.75 : 1, B = M.mul(M.compose(x, y, z, yaw, pitch + (r.hop ? -0.08 : 0), lean), sc !== 1 ? M.compose(0, 0, 0, 0, 0, 0, sc, sc, sc) : M.ident()), Bs = sq || st ? M.mul(B, M.compose(0, 0, 0, 0, 0, 0, 1 + sq * 0.4 - st * 0.35, 1 - sq + st, 1 + sq * 0.4 - st * 0.35)) : B;
    const o = opts.ghost ? GHOST : undefined;
    const cheer = opts.cheer ? Math.sin(v * 9 + r.idx) * 0.35 : 0;
    const hp = m.headPivot, tp = m.tailPivot, steerLook = -(r.steerS || 0) * 0.35 + (r.drifting ? -r.driftDir * 0.25 : 0);
    const H = M.mul(Bs, M.compose(hp[0], hp[1] + Math.sin(v * 7 + r.idx) * 0.035 * (0.4 + moving) + (opts.cheer ? Math.abs(Math.sin(v * 9 + r.idx)) * 0.25 : 0), hp[2], steerLook, -0.1 * moving + cheer - (r.stun > 0 ? 0.25 : 0)));
    const T = M.mul(Bs, M.compose(tp[0], tp[1], tp[2], Math.sin(v * (3 + moving * 3) + r.idx) * (0.18 + 0.1 * moving) - steerLook * 1.4, opts.cheer ? Math.sin(v * 6) * 0.2 : 0));
    if (!opts.ghost && r.rescue <= 0) {
      const gy = opts.y !== undefined ? y - 0.15 : r.cut ? r.cut.y : (onRoad ? G.trk.surfaceAt(r.s, r.o) : G.trk.heightAt(r.s) - 0.05), l2 = clamp((y - 0.15 - gy) / 8, 0, 0.6);
      R.draw(props.shadow, M.compose(x, gy + 0.115, z, yaw, 0, 0, (1 - l2) * sc, 1, (1 - l2) * sc));
    }
    R.draw(m.body, Bs, o); R.draw(m.head, H, o); R.draw(m.tail, T, o);
    // Wheels steer and roll.
    r._roll = (r._roll || 0) + (opts.cheer ? 0 : sp * 0.016 / 0.6 * (r._dir || 1));
    const steerYaw = -(r.steerS || 0) * 0.45;
    for (const [wx, wz, front] of m.wheels) {
      const left = wx < 0, wy = front ? steerYaw : 0;
      R.draw(m.wheel, M.mul(B, M.compose(wx, 0.54 - 0.15 - (sq * 0.2), wz, wy + (left ? PI : 0), left ? -r._roll : r._roll)), o);
    }
    if (opts.ghost || opts.cheer) return;
    if (r.shield > 0) R.draw(props.shield, M.compose(x, y, z, v * 0.6));
    if (r.primalT > 0) R.draw(props.shield, M.compose(x, y, z, -v * 1.2, 0, 0, 1.15, 1.1, 1.15), AURA);
    if (r.stun > 0) for (let k = 0; k < 3; k++) { const a = v * 6 + k * 2.09; R.draw(props.star, M.compose(x + Math.cos(a) * 1.2, y + 3.4 + Math.sin(v * 9 + k) * 0.15, z + Math.sin(a) * 1.2, v * 4 + k)); }
    if (r.boosting > 0 || r.primalT > 0 && ['sail', 'horns', 'headbutt', 'feet'].includes(r.trait)) {
      const s = Math.sin(yaw), c = Math.cos(yaw), len = 2.4 + (r.boostPow || 1) * 0.8 + Math.sin(v * 28) * 0.4;
      for (const o2 of [-0.7, 0.7]) R.draw(props.spark.boost, M.compose(x - s * 2.25 - c * o2, y + 0.53, z - c * 2.25 + s * o2, yaw, 0, 0, 1.7, 1.1, len));
    }
    if (r.rescue > 0) {
      const flap = Math.sin(v * 14) * 0.35;
      R.draw(props.ptero, M.compose(x, y + 3.6, z, yaw, 0.05, 0, 1, 1 + flap * 0.3, 1));
    }
  }
  const rescueLift = r => (r.rescue > 0 ? Math.sin((1 - r.rescue / 1.5) * PI) * 4.5 : 0);
  function cameraFor(dt) {
    const p = G.race.player, lift = rescueLift(p);
    const sp = Math.hypot(p.vx, p.vz), fwd = p.vx * Math.sin(p.yaw) + p.vz * Math.cos(p.yaw);
    // Follow a blend of where the kart points and where it is travelling, so drifts read as a slide.
    let want = p.yaw;
    if (sp > 6 && fwd > 0 && p.rescue <= 0) want = p.yaw + wrap(Math.atan2(p.vx, p.vz) - p.yaw) * 0.3;
    if (FX.camYaw === null) FX.camYaw = want;
    FX.camYaw += wrap(want - FX.camYaw) * (1 - Math.exp(-Math.min(dt, 0.05) * (p.rescue > 0 ? 1.5 : 8.5)));
    FX.kick = Math.max(0, FX.kick - dt * 1.4);
    const boostK = p.boosting > 0 ? 0.5 + 0.25 * (p.boostPow || 1) : 0;
    FX.boostK = mix(FX.boostK || 0, boostK, 1 - Math.exp(-dt * 6));
    const fx = Math.sin(FX.camYaw), fz = Math.cos(FX.camYaw), speed = Math.max(0, fwd);
    const tall = clamp(1 - canvas.clientWidth / Math.max(1, canvas.clientHeight), 0, 0.6);
    const back = 13.5 + speed * 0.06 + FX.boostK * 2.4 + tall * 4 + lift * 1.2, up = 6.4 + speed * 0.03 + tall * 4, ahead = 10 + speed * 0.14;
    const desired = [p.x - fx * back, p.y + up + lift * 0.8, p.z - fz * back], look = [p.x + fx * ahead * (1 - tall * 0.5), p.y + 1.6 + lift - tall * 5, p.z + fz * ahead * (1 - tall * 0.5)];
    if (!G.camera) G.camera = { eye: desired.slice(), target: look.slice() };
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 12), ky = 1 - Math.exp(-Math.min(dt, 0.05) * 5);
    G.camera.eye = G.camera.eye.map((q, i) => mix(q, desired[i], i === 1 ? ky : k)); G.camera.target = G.camera.target.map((q, i) => mix(q, look[i], i === 1 ? ky : k));
    // Do not let the camera sink into a hill behind the kart.
    const ground = G.trk.heightAt(G.trk.project(G.camera.eye[0], G.camera.eye[2], p.seg).s) + 2;
    if (G.camera.eye[1] < ground) G.camera.eye[1] = ground;
    FX.shake *= Math.exp(-dt * 7); if (FX.shake < 0.01) FX.shake = 0;
    const sh = FX.shake, j = () => (Math.random() - 0.5) * sh;
    const eye = [G.camera.eye[0] + j() * 1.2, G.camera.eye[1] + j() * 0.9, G.camera.eye[2] + j() * 1.2], target = [G.camera.target[0] + j() * 0.6, G.camera.target[1] + j() * 0.6, G.camera.target[2] + j() * 0.6];
    return { eye, target, fov: 62 + speed * 0.12 + FX.boostK * 9 + FX.kick * 7 + tall * 40 };
  }
  function render(dt) {
    const race = G.race, trk = G.trk, p = race.player, v = G.visual;
    let eye, target, fov = 58;
    if (G.mode === 'menu') {
      // Orbit the selected racer, shifted so it sits in the open space right of the menu panel.
      const a = v * 0.16 + 0.5, fx = -Math.sin(a), fz = -Math.cos(a), shift = innerWidth > 750 ? 5.2 : 0, rad = UI.tab === 'racers' ? 9.5 : 12;
      eye = [p.x + Math.sin(a) * rad + fz * shift, p.y + (UI.tab === 'racers' ? 4.4 : 5.6), p.z + Math.cos(a) * rad - fx * shift]; target = [p.x + fz * shift, p.y + 1.9, p.z - fx * shift];
    } else if (G.mode === 'results' && G.world.podium) {
      const P = G.world.podium, a = P.yaw + Math.sin(v * 0.25) * 0.5;
      eye = [P.x + Math.sin(a) * 23, P.y + 9, P.z + Math.cos(a) * 23]; target = [P.x, P.y + 3, P.z];
      const cx = Math.cos(P.yaw), sx = Math.sin(P.yaw);
      eye = [eye[0] - cx * 7, eye[1], eye[2] + sx * 7]; target = [target[0] - cx * 7, target[1], target[2] + sx * 7];
    } else ({ eye, target, fov } = cameraFor(dt));
    R.begin(eye, target, fov, trk.def.fog, trk.def.theme === 'lava' ? [90, 380] : [125, 460]);
    R.draw(G.world.mesh, M.ident());
    if (skids.mesh && skids.n && G.mode !== 'menu' && G.mode !== 'results') R.draw(skids.mesh, M.ident());
    const sm = G.world.smoke;
    if (sm) for (let j = 0; j < 9; j++) { const t = mod(v * 0.37 + j * 0.71, 6), a = j * 2.31; R.draw(props.smoke, M.compose(sm.x + Math.sin(a + t) * t * 0.9 + t * 1.6, sm.y + t * 3.2, sm.z + Math.cos(a + t) * t, v * 0.07, 0, 0, 2 + t * 0.5, 1.2 + t * 0.45, 2 + t * 0.5)); }
    if (race.combat) for (const pk of race.pickups) {
      if (pk.cool > 0) continue;
      const bob = Math.sin(v * 3 + pk.s) * 0.22;
      R.draw(props.crystal, M.compose(pk.x, pk.y + bob, pk.z, v * 1.6)); R.draw(props.ring, M.compose(pk.x, pk.y + bob - 1.3, pk.z, v * 0.7));
    }
    if (G.mode !== 'menu') for (const l of race.letters) if (!l.got) R.draw(props.letter[l.ch], M.compose(l.x, l.y + 0.6 + Math.sin(v * 2.4 + l.s) * 0.3, l.z, v * 1.8));
    for (const b of race.shots) { const a = trk.road(b.s, b.o, 0.24); R.draw(props.bug, M.compose(a[0], a[1], a[2], trk.at(b.s).yaw + Math.sin(v * 18) * 0.1)); }
    for (const t of race.traps) { const a = trk.road(t.s, t.o, 0.13); R.draw(props.tar, M.compose(a[0], a[1], a[2])); }
    if (G.hubSpots && G.session && G.session.hub) for (const h of G.hubSpots) {
      const Pm = M.compose(h.x, h.y, h.z, h.yaw);
      R.draw(props.portal[h.i], Pm);
      if (!DK.ADV.open(h.world.track)) R.draw(props.bars, Pm);
      const n = DK.ADV.trophiesIn(h.world.track), a = G.trk.at(h.s);
      for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 1.5; R.draw(props.trophy, M.compose(h.x + a.tx * off, h.y + 9.3 + Math.sin(v * 2 + k) * 0.15, h.z + a.tz * off, v * 1.4 + k)); }
    }
    for (const c of race.crates) if (!c.got) R.draw(props.crate, M.compose(c.x, c.y + 0.15 + Math.sin(v * 3 + c.s) * 0.12, c.z, v * 0.7 + c.s));
    for (const h of race.hz) {
      if (h.k === 'herd') { const step = Math.abs(Math.sin(v * 8 + h.i)); R.draw(props.herd, M.compose(h.x, h.y + step * 0.18, h.z, h.yaw, 0, Math.sin(v * 8 + h.i) * 0.06)); }
      else if (h.k === 'snowball') R.draw(props.snowball, M.compose(h.x, h.y + 2.5, h.z, h.yaw, -h.f * 9));
      else if (h.k === 'geyser') {
        R.draw(props.tar, M.compose(h.x, h.y + 0.09, h.z, 0, 0, 0, 1.4, 1, 1.4));
        if (h.state === 'warn' && Math.random() < 0.35) G.particles.push({ x: h.x + (Math.random() - 0.5) * 3, y: h.y + 0.3, z: h.z + (Math.random() - 0.5) * 3, vx: 0, vy: 2 + Math.random() * 2, vz: 0, life: 0.35, max: 0.4, mesh: props.spark.tar });
        if (h.state === 'erupt') {
          const k = h.f < 0.12 ? 0.15 + h.f / 0.12 * 0.85 : h.f > 0.8 ? Math.max(0.1, (1 - h.f) / 0.2) : 1;
          R.draw(props.geyser, M.compose(h.x, h.y, h.z, v * 2, 0, 0, 1, k, 1));
          if (Math.random() < 0.6) G.particles.push({ x: h.x, y: h.y + 7 * k, z: h.z, vx: (Math.random() - 0.5) * 9, vy: 3 + Math.random() * 4, vz: (Math.random() - 0.5) * 9, life: 0.6, max: 0.7, mesh: props.spark.tar });
        }
      } else if (h.k === 'bomb') {
        const pulse = 0.75 + 0.25 * Math.sin(v * 22);
        R.draw(props.warn, M.compose(h.x, h.y + 0.2, h.z, v, 0, 0, 1.55 * pulse, 1, 1.55 * pulse));
        R.draw(props.bomb, M.compose(h.x + h.f * 9, h.y + 1.2 + h.f * h.f * 45, h.z - h.f * 5, v * 4, 0.5, 0));
      }
    }
    for (const m of race.meteors) {
      const tg = m.target, fall = m.t / 2.4, pulse = 0.7 + 0.3 * Math.sin(v * 20);
      R.draw(props.warn, M.compose(tg.x, tg.y + 0.2, tg.z, v, 0, 0, pulse * (0.6 + fall * 0.8), 1, pulse * (0.6 + fall * 0.8)));
      const hx = tg.x + fall * 14, hy = tg.y + 1 + fall * fall * 60, hz = tg.z + fall * 8;
      R.draw(props.meteor, M.compose(hx, hy, hz, v * 3, 0.6, 0));
      if (Math.random() < 0.5) G.particles.push({ x: hx, y: hy + 1, z: hz, vx: 0, vy: 2, vz: 0, life: 0.4, max: 0.5, mesh: props.spark.boost });
    }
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
          G.ghostPos = { x: gp.x, z: gp.z };
          drawRacer({ model: G.ghost.model, idx: 99, s: 0, o: 0, y: gp.y, yaw: gp.yaw, vx: 0, vz: 0, spin: 0, air: false, vy: 0, rescue: 0 }, { x: gp.x, y: gp.y + 0.15, z: gp.z, yaw: gp.yaw, ghost: true });
        }
      }
    }
    for (const e of G.particles) R.draw(e.mesh, M.compose(e.x, e.y, e.z, v * 5, 0, 0, e.life / e.max + 0.25));
    for (const g of G.rings) { const f = g.t / g.max, sc = 1 + f * g.size; R.draw(props.burst, M.compose(g.x, g.y, g.z, 0, 0, 0, sc, 1, sc), { alpha: 1 - f, tint: [...DK.util.hex(g.color), 1] }); }
    R.end(G.world);
  }

  // ---------- Main loop ----------
  let last = performance.now(), frame = 0;
  G.rings = [];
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
        const p = G.race.player, trk = G.trk;
        p._braking = inp.brake;
        if (G.session && G.session.hub && G.mode === 'race') hubTick(real);
        handleEvents();
        for (const r of G.race.racers) r._dir = r.vx * Math.sin(r.yaw) + r.vz * Math.cos(r.yaw) < 0 ? -1 : 1;
        updateSkids();
        if (p.boosting > 0 && Math.random() < real * 40) trail(p, 'boost', (Math.random() - 0.5) * 1.4);
        if (p.drifting && p.driftT > 0.15) {
          const ready = p.gauge >= DK.race.GAUGE_LO && p.gauge <= DK.race.GAUGE_HI, tier = 't' + Math.min(3, p.chain + 1);
          for (const side of [-1.3, 1.3]) if (Math.random() < real * (ready ? 45 : 22)) trail(p, ready ? 't2' : tier, side);
        }
        if (!p.air && Math.abs(p.o) > trk.W + 0.4 && Math.hypot(p.vx, p.vz) > 8 && Math.random() < real * 22) trail(p, trk.def.theme === 'ice' ? 'snow' : 'dust');
        const z = trk.zoneAt(p.s, p.o); if (z === 'tar' && Math.random() < real * 25) trail(p, 'tar');
        for (const r of G.race.racers) if (r !== p) {
          if (r.boosting > 0 && Math.random() < real * 12) trail(r, 'boost');
          if (r.drifting && r.driftT > 0.3 && Math.random() < real * 10 && Math.hypot(r.x - p.x, r.z - p.z) < 70) trail(r, 't' + Math.min(3, r.chain + 1), (Math.random() < 0.5 ? -1.3 : 1.3));
        }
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
      for (const g of G.rings) g.t += real;
      G.rings = G.rings.filter(g => g.t < g.max);
      UI.tick(real);
    }
    render(real);
    if (frame++ % 3 === 0) {
      const racing = ['countdown', 'race', 'post'].includes(G.mode);
      if (racing) {
        hud();
        if (I.touchSteer === 'tilt') UI.tiltMeter(I.tilt.v);
        const p = G.race.player, near = G.race.racers.filter(r => r !== p).map(r => ({ dist: Math.hypot(r.x - p.x, r.z - p.z), speed: Math.hypot(r.vx, r.vz) })).sort((a, b) => a.dist - b.dist);
        A.engineUpdate(true, p, near);
        A.driftUpdate(p.drifting ? Math.min(3, p.chain + 1) : 0, p.drifting && !p.air);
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
    get state() { const r = G.race, p = r && r.player; return { mode: G.mode, track: G.trk && G.trk.key, renderer: R.software ? 'Canvas 3D' : 'WebGL', elapsed: r && r.elapsed, player: p && { x: p.x, z: p.z, yaw: p.yaw, s: p.s, o: p.o, y: p.y, speed: Math.hypot(p.vx, p.vz), lap: p.lap, finished: p.finished, item: p.item, drifting: p.drifting, air: p.air, gauge: p.gauge, chain: p.chain, primal: p.primal, wrongWay: p.wrongWay, rescue: p.rescue }, amber: S.data.amber }; },
    game: G
  };
})(window.DK = window.DK || {});
