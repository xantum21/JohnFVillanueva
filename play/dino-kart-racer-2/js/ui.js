// Dino-Kart Racer 2: menus, HUD, minimap and results screens. Game logic lives in main.js (DK.game).
(function (DK) {
  'use strict';
  const { timeText, clamp, TAU } = DK.util;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const UI = { G: null, tab: 'race', viewRacer: null, noticeTime: 0, resetArmed: false };
  const MODE_NOTES = {
    race: 'One race against seven rivals. Better finishes and harder rivals earn more amber.',
    gp: 'The Fossil Cup: all four tracks in a row, locked ones included. Points for every finish: 10, 8, 6, 5, 4, 3, 2, 1.',
    tt: 'Race the clock alone, with no rivals or power-ups. Your best run comes back as a ghost to chase.'
  };

  UI.init = G => {
    UI.G = G;
    document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { G.click(); UI.tab = b.dataset.tab; UI.renderMenu(); });
    $('modePick').querySelectorAll('button').forEach(b => b.onclick = () => { G.click(); G.setSetting('mode', b.dataset.mode); });
    $('difficulty').onchange = e => G.setSetting('difficulty', +e.target.value);
    $('combatMode').onchange = e => G.setSetting('combat', e.target.value === 'on');
    $('mirror').onchange = e => G.setSetting('mirror', e.target.value === '1');
    $('menuTrack').onchange = e => G.setSetting('menuMusic', e.target.value);
    $('raceTrack').onchange = e => G.setSetting('raceMusic', e.target.value);
    $('autoGas').onchange = e => G.setSetting('autoGas', e.target.value === '1');
    $('touchSteer').onchange = e => G.setSetting('touchSteer', e.target.value);
    $('touchDrift').onchange = e => G.setSetting('touchDrift', e.target.value);
    $('haptics').onchange = e => G.setSetting('haptics', e.target.value === '1');
    const fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    $('fullBtn').hidden = $('fsBtn').hidden = !fsOK;
    $('fullBtn').onclick = $('fsBtn').onclick = () => G.fullscreen();
    $('recalBtn').addEventListener('pointerdown', e => { e.preventDefault(); DK.input.calibrate(); DK.input.vibrate(15); });
    $('startBtn').onclick = () => G.start();
    $('musicBtn').onclick = () => G.toggleMusic();
    for (const id of ['musicVolume', 'pauseVolume']) $(id).oninput = e => G.setSetting('musicVol', +e.target.value);
    for (const id of ['sfxVolume', 'pauseSfx']) $(id).oninput = e => G.setSetting('sfxVol', +e.target.value);
    $('resetKeys').onclick = () => { DK.input.resetBindings(); G.saveBindings(); UI.renderMenu(); };
    $('resetBtn').onclick = () => {
      if (!UI.resetArmed) { UI.resetArmed = true; $('resetBtn').textContent = 'Tap again to erase amber, unlocks and records'; return; }
      UI.resetArmed = false; G.resetProgress();
    };
    $('resumeBtn').onclick = () => G.pause();
    $('restartBtn').onclick = () => G.restart();
    $('quitBtn').onclick = () => G.quit();
    $('againBtn').onclick = () => G.again();
    $('resMenu').onclick = () => G.quit();
    $('pauseBtn').onclick = () => G.pause();
    $('soundBtn').onclick = () => G.toggleSound();
  };

  UI.show = which => {
    $('menu').classList.toggle('hidden', which !== 'menu');
    $('paused').classList.toggle('hidden', which !== 'paused');
    $('results').classList.toggle('hidden', which !== 'results');
    $('hud').classList.toggle('on', which === 'hud' || which === 'paused');
    UI.current = which;
  };
  UI.activeRoot = () => ({ menu: $('menu'), paused: $('paused'), results: $('results') }[UI.current] || null);

  function pips(n) { let s = '<div class="pips">'; for (let i = 1; i <= 5; i++) s += `<i class="${i <= n ? 'f' : ''}"></i>`; return s + '</div>'; }

  UI.renderMenu = () => {
    const G = UI.G, S = DK.save, d = S.data, st = d.settings;
    if (UI.resetArmed === false) $('resetBtn').textContent = 'Reset progress';
    $('amberPill').textContent = `◆ ${d.amber} amber`;
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === UI.tab));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.id === 'tab-' + UI.tab));
    $('modePick').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === st.mode));
    $('modeNote').textContent = MODE_NOTES[st.mode];
    $('trackLabel').textContent = st.mode === 'gp' ? 'THE FOSSIL CUP' : 'TRACK';
    const key = t => t.id + (st.mirror ? '-mirror' : '');
    $('trackPick').innerHTML = DK.TRACKS.map((t, i) => {
      const owned = S.owns('tracks', t.id), b = S.best(key(t)), on = st.mode !== 'gp' && st.track === t.id;
      const best = b.lap ? `Best lap ${timeText(b.lap)}${b.race ? ' · Race ' + timeText(b.race) : ''}` : 'No record yet';
      const lock = owned || st.mode === 'gp' ? '' : `<span class="lock">${on ? (d.amber >= t.price ? `Tap again to unlock · ◆ ${t.price}` : `◆ ${t.price} · ${t.price - d.amber} more amber needed`) : `◆ ${t.price} to unlock`}</span>`;
      return `<button class="card ${on ? 'on' : ''} ${owned || st.mode === 'gp' ? '' : 'locked'}" data-track="${t.id}">${st.mode === 'gp' ? `<small>Race ${i + 1}</small>` : ''}<b>${esc(t.name)}</b><small>${esc(t.blurb)}</small><div class="best">${best}</div>${lock}</button>`;
    }).join('');
    $('trackPick').querySelectorAll('[data-track]').forEach(b => b.onclick = () => { if (st.mode !== 'gp') G.pickTrack(b.dataset.track); });
    $('difficulty').value = st.difficulty; $('combatMode').value = st.combat ? 'on' : 'off'; $('mirror').value = st.mirror ? '1' : '0';
    $('difficulty').disabled = $('combatMode').disabled = st.mode === 'tt';
    const trackOwned = st.mode === 'gp' || S.owns('tracks', st.track);
    const racerOwned = S.owns('racers', st.racer);
    $('startBtn').disabled = !trackOwned || !racerOwned;
    $('startBtn').textContent = !trackOwned ? 'UNLOCK THIS TRACK FIRST' : !racerOwned ? 'PICK A RACER YOU OWN' : { race: 'START RACE ▸', gp: 'START GRAND PRIX ▸', tt: 'START TIME TRIAL ▸' }[st.mode];
    const I = DK.input;
    $('controlsHint').innerHTML = [['gas', 'Accelerate'], ['left', 'Steer left'], ['right', 'Steer right'], ['brake', 'Brake'], ['drift', 'Drift / air trick'], ['nitro', 'Nitro'], ['item', 'Power-up'], ['pause', 'Pause']]
      .map(([a, l]) => `<span><kbd>${esc(I.keyLabel(a))}</kbd> ${l}</span>`).join('') + '<span>Tip: press <b>accelerate</b> just after <b>1</b> for a rocket start.</span>';
    // Racers.
    if (!UI.viewRacer) UI.viewRacer = st.racer;
    $('racerPick').innerHTML = DK.ROSTER.map(r => {
      const owned = S.owns('racers', r.id), c = DK.colorsFor(r, d.paint[r.id] || 0);
      return `<button class="racer ${UI.viewRacer === r.id ? 'on' : ''}" data-racer="${r.id}"><i class="swatch" style="background:${c.skin}"></i>${esc(r.name)}<small>${esc(r.species.replace('Tyrannosaurus', 'T.'))}</small>${owned ? (st.racer === r.id ? '<span class="lock" style="color:var(--aqua)">RACING</span>' : '') : `<span class="lock">◆ ${r.price}</span>`}</button>`;
    }).join('');
    $('racerPick').querySelectorAll('[data-racer]').forEach(b => b.onclick = () => G.pickRacer(b.dataset.racer));
    const r = DK.ROSTER.find(x => x.id === UI.viewRacer), owned = S.owns('racers', r.id);
    $('racerDetail').innerHTML = `<div class="cls">${esc(r.cls)}</div><h3>${esc(r.name)} <span style="font-size:14px;color:#b8cbc7;font-style:normal">${esc(r.species)}</span></h3>
      <div class="stats"><span>SPEED</span>${pips(r.spd)}<span>ACCEL</span>${pips(r.acc)}<span>WEIGHT</span>${pips(r.wgt)}</div>
      <div class="trait"><b>${esc(r.traitName)}:</b> ${esc(r.traitText)}</div>
      ${owned ? '' : `<button class="buyBtn" id="buyRacer" ${d.amber < r.price ? 'disabled' : ''}>Unlock ${esc(r.name)} for ◆ ${r.price}</button>${d.amber < r.price ? ` <span class="small">${r.price - d.amber} more amber needed</span>` : ''}`}`;
    if ($('buyRacer')) $('buyRacer').onclick = () => G.buyRacer(r.id);
    $('paintPick').innerHTML = DK.PAINTS.map((p, i) => {
      const c = DK.colorsFor(r, i), have = S.ownsPaint(r.id, i), on = (d.paint[r.id] || 0) === i;
      return `<button class="paint ${on ? 'on' : ''}" data-paint="${i}" ${!owned ? 'disabled' : ''}><i class="swatch" style="background:${c.kart};margin:0"></i><i class="swatch" style="background:${c.accent};margin:0"></i>${esc(p.name)}${have ? '' : ` <span class="lock">◆ ${p.price}</span>`}</button>`;
    }).join('');
    $('paintPick').querySelectorAll('[data-paint]').forEach(b => b.onclick = () => G.pickPaint(r.id, +b.dataset.paint));
    // Options.
    $('menuTrack').value = st.menuMusic; $('raceTrack').value = st.raceMusic;
    $('musicVolume').value = $('pauseVolume').value = st.musicVol; $('sfxVolume').value = $('pauseSfx').value = st.sfxVol;
    $('autoGas').value = st.autoGas ? '1' : '0'; $('touchSteer').value = st.touchSteer; $('touchDrift').value = st.touchDrift; $('haptics').value = st.haptics ? '1' : '0';
    const framed = window.self !== window.top, T = DK.input.tilt;
    $('tiltNote').textContent = st.touchSteer !== 'tilt' ? '' : framed ? 'Tilt uses the motion sensor, which this preview window may block. It works when the game is opened on its own page.' :
      T.allowed === false ? 'Motion access was refused. Allow motion and orientation access for this site in your browser settings, or pick another steering option.' :
      'Hold the phone the way you\u2019ll race and turn it like a steering wheel. Steering re-centres at GO; tap Re-centre on screen any time.';
    $('musicBtn').textContent = DK.audio.musicOn ? '♪ Music on' : '♪ Enable music';
    $('keyList').innerHTML = DK.input.ACTIONS.map(([a, l]) => `<span>${l}</span><button class="mini" data-key="${a}">${DK.input.listening === a ? 'Press a key…' : esc(I.keyLabel(a))}</button>`).join('');
    $('keyList').querySelectorAll('[data-key]').forEach(b => b.onclick = () => { DK.input.remap(b.dataset.key); UI.renderMenu(); });
    UI.padStatus();
  };
  UI.padStatus = () => { const p = DK.input.pad; $('padStatus').textContent = p ? p.id.slice(0, 40) : 'None connected'; };

  // Phone controls: which steering mode is shown, the drag knob, and the tilt meter.
  UI.applyTouch = st => {
    const t = $('touch');
    t.classList.toggle('steerButtons', st.touchSteer === 'buttons'); t.classList.toggle('steerTilt', st.touchSteer === 'tilt'); t.classList.toggle('manualGas', !st.autoGas);
  };
  UI.dragVisual = (on, x, y, f) => {
    const base = $('steerBase'), zone = $('steerZone');
    if (!on) { base.classList.remove('on'); zone.classList.remove('held'); return; }
    const r = zone.getBoundingClientRect();
    base.style.left = (x - r.left) + 'px'; base.style.top = (y - r.top) + 'px';
    base.classList.add('on'); zone.classList.add('held');
    $('steerKnob').style.transform = `translateX(${clamp(f, -1, 1) * 63}px)`;
  };
  UI.tiltMeter = v => { $('tiltDot').style.left = (50 + clamp(v, -1, 1) * 45) + '%'; };
  UI.setCounting = on => $('hud').classList.toggle('counting', on);
  UI.announce = (t, s = 1.6) => { $('notice').textContent = t; $('notice').classList.add('show'); UI.noticeTime = s; };
  UI.tick = dt => { if (UI.noticeTime > 0) { UI.noticeTime -= dt; if (UI.noticeTime <= 0) $('notice').classList.remove('show'); } };
  UI.clearNotice = () => { UI.noticeTime = 0; $('notice').classList.remove('show'); };

  UI.setupHud = (race, trk, info) => {
    $('mapLabel').textContent = trk.def.label + (trk.mirror ? ' · MIRROR' : '');
    $('pos').parentElement.style.display = race.opts.mode === 'tt' ? 'none' : '';
    const I = DK.input;
    // Phones show on-screen buttons, so the HUD leaves out keyboard keys there.
    $('itemLabel').textContent = I.touchDevice ? 'POWER-UP' : 'POWER-UP · ' + I.keyLabel('item').split(' / ')[0];
    $('nitroLabel').textContent = I.touchDevice ? 'NITRO' : 'NITRO · ' + I.keyLabel('nitro').split(' / ')[0].toUpperCase();
    $('help').textContent = `${I.keyLabel('gas').split(' / ')[0]}/${I.keyLabel('left').split(' / ')[0]}/${I.keyLabel('right').split(' / ')[0]} DRIVE • ${I.keyLabel('drift').split(' / ')[0].toUpperCase()} DRIFT • ${I.keyLabel('nitro').split(' / ')[0].toUpperCase()} NITRO • ${I.keyLabel('item').split(' / ')[0]} ITEM • ${I.keyLabel('pause').split(' / ')[0]} PAUSE`;
    $('infoLine').classList.toggle('on', !!info);
    UI.setupMap(trk);
  };
  let mapState = null;
  UI.setupMap = trk => {
    const b = trk.bounds, sc = Math.min(270 / (b.maxX - b.minX), 235 / (b.maxZ - b.minZ));
    mapState = { trk, X: x => 155 - (x - (b.minX + b.maxX) / 2) * sc, Y: z => 140 - (z - (b.minZ + b.maxZ) / 2) * sc };
  };
  UI.drawMap = (racers, player, ghost) => {
    if (!mapState) return;
    const mc = $('map').getContext('2d'), { trk, X, Y } = mapState;
    mc.clearRect(0, 0, 310, 280); mc.beginPath();
    trk.pts.forEach((p, i) => i ? mc.lineTo(X(p.x), Y(p.z)) : mc.moveTo(X(p.x), Y(p.z)));
    mc.closePath(); mc.lineJoin = 'round'; mc.lineWidth = 13; mc.strokeStyle = '#0d2028'; mc.stroke(); mc.lineWidth = 7; mc.strokeStyle = '#9eb8ae'; mc.stroke();
    const a = trk.at(0); mc.fillStyle = '#ffce64'; mc.fillRect(X(a.x) - 4, Y(a.z) - 4, 8, 8);
    if (ghost) { mc.beginPath(); mc.arc(X(ghost.x), Y(ghost.z), 5, 0, TAU); mc.fillStyle = '#d9f4ff88'; mc.fill(); }
    for (const r of [...racers.filter(x => x !== player), player]) {
      mc.beginPath(); mc.arc(X(r.wx), Y(r.wz), r === player ? 6 : 4, 0, TAU);
      mc.fillStyle = r === player ? '#ffdb65' : r.colors.skin; mc.fill();
      if (r === player) { mc.strokeStyle = '#fff'; mc.lineWidth = 2; mc.stroke(); }
    }
  };

  UI.hud = h => {
    $('pos').innerHTML = h.pos + '<em>/' + h.of + '</em>';
    $('lap').innerHTML = h.lap + '<em>/' + h.laps + '</em>';
    $('clock').textContent = timeText(h.time);
    $('speed').textContent = h.kmh;
    $('speedFill').style.width = clamp(h.speedFrac * 100, 0, 100) + '%';
    $('boostFill').style.width = h.boost + '%';
    $('item').textContent = h.item; $('item').classList.toggle('rolling', h.rolling);
    $('itemDesc').textContent = h.itemDesc; $('statusLine').textContent = h.status; $('driftStatus').textContent = h.drift;
    $('sector').textContent = h.sector; $('musicNow').textContent = h.music ? '♪ ' + h.music : '';
    if (h.info !== undefined) $('infoLine').innerHTML = h.info;
  };

  UI.showResults = o => {
    $('resEyebrow').textContent = o.eyebrow; $('resTitle').textContent = o.title;
    $('resTags').innerHTML = o.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('');
    $('resTime').textContent = o.time; $('resLap').textContent = o.lap; $('resAmber').textContent = '+' + o.amber;
    $('resRows').innerHTML = (o.heading ? `<div class="label" style="text-align:left;margin:4px 0">${esc(o.heading)}</div>` : '') + o.rows.map(r =>
      `<div class="resultrow ${r.you ? 'you' : ''}"><strong>${r.pos}</strong><i class="swatch" style="background:${r.color}"></i><span>${esc(r.name)}${r.you ? ' (YOU)' : ''}</span>${r.pts !== undefined ? `<span class="pts">${r.pts}</span>` : ''}<span>${esc(r.right)}</span></div>`).join('');
    $('againBtn').textContent = o.again;
    UI.show('results');
    setTimeout(() => $('againBtn').focus(), 50);
  };

  DK.ui = UI;
})(window.DK = window.DK || {});
