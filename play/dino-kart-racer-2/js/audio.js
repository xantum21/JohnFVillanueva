// Dino-Kart Racer 2: music (John's soundtrack files) and synthesised sound effects.
// To add a song: put the mp3 in audio/, add it to SONGS, then list its index in a track's `music` in tracks.js.
(function (DK) {
  'use strict';
  const { clamp } = DK.util;
  const SONGS = [
    { name: 'Fossil Rush v1', src: 'audio/fossil-rush-v1.mp3' },
    { name: 'Fossil Rush v2', src: 'audio/fossil-rush-v2.mp3' },
    { name: 'Jurassic Junction v1', src: 'audio/jurassic-junction-v1.mp3' },
    { name: 'Jurassic Junction v2', src: 'audio/jurassic-junction-v2.mp3' }
  ];
  const MENU_SONGS = [0, 1], RACE_SONGS = [2, 3];

  const VOICES = {
    roar: { f: 105, style: 'growl' }, horns: { f: 82, style: 'growl' }, plates: { f: 95, style: 'growl' }, sail: { f: 128, style: 'growl' },
    feet: { f: 420, style: 'screech' }, armour: { f: 70, style: 'growl' }, echo: { f: 175, style: 'honk' }, headbutt: { f: 150, style: 'growl' }
  };
  const A = {
    SONGS, MENU_SONGS, RACE_SONGS, music: new Audio(), musicOn: false, songId: -1, musicVol: 0.65, sfxVol: 0.8, muted: false, ctx: null,
    init() {
      if (A.ctx) { A.ctx.resume().catch(() => {}); return; }
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)(), master = ctx.createGain();
        master.gain.value = A.muted ? 0 : A.sfxVol * 0.3; master.connect(ctx.destination);
        const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const engine = (type, cut) => {
          const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
          o.type = type; o.frequency.value = 45; f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = 0;
          o.connect(f); f.connect(g); g.connect(master); o.start(); return { o, f, g };
        };
        const drift = (() => {
          const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
          src.buffer = noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 6; f.frequency.value = 1800; g.gain.value = 0;
          src.connect(f); f.connect(g); g.connect(master); src.start(); return { f, g };
        })();
        A.ctx = ctx; A.master = master; A.noise = noise;
        A.engines = [engine('triangle', 190), engine('sawtooth', 260), engine('sawtooth', 260)];
        A.drift = drift;
        ctx.resume().catch(() => {});
      } catch (e) { A.ctx = null; }
    },
    setSfxVolume(v) { A.sfxVol = v; if (A.master) A.master.gain.setTargetAtTime(A.muted ? 0 : v * 0.3, A.ctx.currentTime, 0.05); },
    setMusicVolume(v) { A.musicVol = v; A.music.volume = A.muted ? 0 : v; },
    setMuted(m) { A.muted = m; A.setSfxVolume(A.sfxVol); A.setMusicVolume(A.musicVol); },
    // Final lap: the song speeds up (and rises in pitch, Mario Kart style).
    setTempo(rate) { try { A.music.preservesPitch = false; A.music.mozPreservesPitch = false; A.music.webkitPreservesPitch = false; A.music.playbackRate = rate; } catch (e) { /* older browsers */ } },
    // Dinosaur voices, synthesised per species: a call when their Primal move fires, a yelp when hit, a cheer on the podium.
    voice(kind, trait, vol = 1) {
      if (!A.ctx || A.muted || vol <= 0.02) return;
      const T = A.tone, H = A.hiss, v = VOICES[trait] || VOICES.roar, f = v.f;
      if (kind === 'primal') {
        if (v.style === 'honk') { T(f, 0.55, 'square', 0.22 * vol, 1.02); T(f * 1.5, 0.5, 'triangle', 0.14 * vol, 1.01); }
        else if (v.style === 'screech') { T(f, 0.4, 'sawtooth', 0.2 * vol, 1.6); H(0.35, f * 4, 0.18 * vol, 6, 'bandpass'); }
        else { T(f, 0.75, 'sawtooth', 0.28 * vol, 0.55); T(f * 1.48, 0.6, 'square', 0.1 * vol, 0.6); H(0.6, f * 5, 0.22 * vol, 1.5, 'bandpass'); }
      } else if (kind === 'hit') { T(f * 2.6, 0.18, v.style === 'honk' ? 'square' : 'triangle', 0.24 * vol, 0.55); H(0.12, f * 8, 0.08 * vol, 3, 'bandpass'); }
      else if (kind === 'cheer') { [0, 0.16, 0.32].forEach((d, i) => T(f * (2 + i * 0.35), 0.14, v.style === 'growl' ? 'sawtooth' : 'triangle', 0.2 * vol, 1.25, d)); }
    },
    playSong(id) {
      A.setTempo(1);
      if (id !== A.songId) { A.music.pause(); A.music.src = SONGS[id].src; A.music.loop = true; A.songId = id; A.music.load(); }
      A.music.volume = A.muted ? 0 : A.musicVol;
      if (A.musicOn && !A.muted && A.music.paused) A.music.play().catch(() => {});
    },
    pauseMusic() { A.music.pause(); },
    resumeMusic() { if (A.musicOn && !A.muted && A.songId >= 0 && A.music.paused) A.music.play().catch(() => {}); },
    songName: () => (A.songId >= 0 ? SONGS[A.songId].name : ''),

    tone(freq, dur = 0.15, type = 'sine', vol = 0.5, slide = 0.8, when = 0) {
      if (!A.ctx || A.muted) return;
      const { ctx, master } = A, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
    },
    hiss(dur = 0.3, freq = 1200, vol = 0.5, sweep = 1, type = 'bandpass', when = 0) {
      if (!A.ctx || A.muted) return;
      const { ctx, master } = A, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + when;
      s.buffer = A.noise; f.type = type; f.Q.value = 1.2; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * sweep), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
    },
    sfx(name, arg) {
      if (!A.ctx || A.muted) return;
      const T = A.tone, H = A.hiss;
      switch (name) {
        case 'count': T(320 + (arg || 0) * 40, 0.14, 'square', 0.25); break;
        case 'go': T(880, 0.35, 'triangle', 0.5, 1); T(1320, 0.3, 'triangle', 0.25, 1, 0.05); break;
        case 'pickup': [660, 880, 1100].forEach((f, i) => T(f, 0.09, 'sine', 0.35, 1, i * 0.05)); break;
        case 'tick': T(1400, 0.03, 'square', 0.08, 1); break;
        case 'item': T(520, 0.25, 'sawtooth', 0.18, 1.8); H(0.25, 800, 0.25, 3); break;
        case 'boost': T(220, 0.5, 'sawtooth', 0.22, 3.2); H(0.5, 500, 0.35, 5, 'lowpass'); break;
        case 'pad': T(540, 0.2, 'sine', 0.35, 1.6); H(0.3, 900, 0.25, 3); break;
        case 'drift': T([800, 1000, 1250][(arg || 1) - 1], 0.18, 'triangle', 0.35, 1.2); H(0.35, 600, 0.3, 4, 'lowpass'); break;
        case 'hit': H(0.35, 900, 0.6, 0.2, 'lowpass'); T(150, 0.3, 'sawtooth', 0.35, 0.5); break;
        case 'block': T(1050, 0.2, 'square', 0.25, 1); T(1400, 0.25, 'triangle', 0.25, 1, 0.04); break;
        case 'bump': T(95, 0.12, 'triangle', 0.4, 0.7); H(0.08, 300, 0.25, 0.5, 'lowpass'); break;
        case 'wall': { const k = arg || 0.4; T(110, 0.14, 'triangle', 0.25 + k * 0.35, 0.6); H(0.12 + k * 0.1, 500, 0.15 + k * 0.4, 0.4, 'lowpass'); break; }
        case 'hop': T(220, 0.13, 'square', 0.1, 2.4); T(330, 0.1, 'triangle', 0.22, 1.9); break;
        case 'crate': H(0.16, 900, 0.32, 0.5, 'lowpass'); T(520, 0.08, 'square', 0.12, 0.7); T(1240, 0.12, 'triangle', 0.22, 1.2, 0.04); break;
        case 'hopLand': T(120, 0.07, 'triangle', 0.28, 0.6); H(0.06, 900, 0.12, 0.6, 'lowpass'); break;
        case 'skid': H(0.28, 2600, 0.2, 2, 'bandpass'); T(170, 0.1, 'sawtooth', 0.08, 0.85); break;
        case 'turbo': { const lv = arg || 1; T(300 + lv * 120, 0.35, 'sawtooth', 0.2, 2.6); T([900, 1150, 1450][lv - 1], 0.16, 'triangle', 0.3, 1.25, 0.02); H(0.4, 700, 0.3, 5, 'lowpass'); break; }
        case 'fizzle': H(0.25, 3000, 0.25, 0.3); T(200, 0.15, 'square', 0.12, 0.6); break;
        case 'primal': { const k = arg || 1; T(90, 0.7, 'sawtooth', 0.35 * k, 2.2); T(140, 0.6, 'square', 0.18 * k, 1.8, 0.05); H(0.7, 300, 0.45 * k, 4, 'lowpass'); break; }
        case 'meteor': for (let i = 0; i < 3; i++) T(1100, 0.1, 'square', 0.18, 0.9, i * 0.16); H(1.2, 4000, 0.15, 0.1, 'bandpass', 0.2); break;
        case 'boom': { const k = arg || 1; T(55, 0.9, 'sine', 0.7 * k, 0.4); H(0.9, 600, 0.7 * k, 0.15, 'lowpass'); break; }
        case 'letter': T([660, 780, 880, 1320][(arg || 1) - 1], 0.14, 'sine', 0.35, 1.1); if (arg === 4) [1320, 1660, 1980].forEach((f, i) => T(f, 0.18, 'triangle', 0.3, 1, 0.12 + i * 0.09)); break;
        case 'rescue': [520, 690, 520, 690].forEach((f, i) => T(f, 0.09, 'triangle', 0.25, 1.05, i * 0.1)); H(0.6, 300, 0.2, 3, 'lowpass'); break;
        case 'jump': H(0.4, 400, 0.3, 4, 'lowpass'); break;
        case 'land': T(80, 0.18, 'sine', 0.55, 0.6); H(0.15, 250, 0.35, 0.5, 'lowpass'); break;
        case 'trick': T(1200, 0.12, 'triangle', 0.3, 1.3); T(1600, 0.12, 'triangle', 0.25, 1.2, 0.08); break;
        case 'lap': T(680, 0.2, 'triangle', 0.4, 1); T(820, 0.25, 'triangle', 0.35, 1, 0.12); break;
        case 'final': [680, 820, 1020].forEach((f, i) => T(f, 0.22, 'triangle', 0.4, 1, i * 0.11)); break;
        case 'finish': [880, 1100, 1320, 1760].forEach((f, i) => T(f, 0.3, 'triangle', 0.4, 1, i * 0.12)); break;
        case 'rocket': T(300, 0.6, 'sawtooth', 0.25, 3.5); H(0.6, 400, 0.4, 6, 'lowpass'); break;
        case 'stall': for (let i = 0; i < 4; i++) T(70, 0.08, 'square', 0.25, 0.9, i * 0.12); break;
        case 'error': T(150, 0.12, 'square', 0.2, 0.9); break;
        case 'buy': T(1320, 0.12, 'sine', 0.35, 1); T(1760, 0.2, 'sine', 0.3, 1, 0.08); break;
        case 'click': T(620, 0.05, 'triangle', 0.18, 1); break;
        case 'shock': H(0.5, 2000, 0.45, 0.15); T(200, 0.4, 'sawtooth', 0.25, 0.4); break;
        default: break;
      }
    },
    // Engine notes: the player's kart plus the two nearest rivals, quieter with distance.
    engineUpdate(active, player, rivals = []) {
      if (!A.ctx) return;
      const t = A.ctx.currentTime, [p, r1, r2] = A.engines, sp = player ? Math.abs(player.speed) : 0;
      p.g.gain.setTargetAtTime(active ? 0.15 + sp / 370 : 0, t, 0.07);
      p.o.frequency.setTargetAtTime(active ? 39 + sp * 2.5 + (player && player.boosting > 0 ? 25 : 0) : 40, t, 0.05);
      p.f.frequency.setTargetAtTime(active ? 180 + sp * 9 : 170, t, 0.08);
      [r1, r2].forEach((e, i) => {
        const r = rivals[i], near = active && r ? clamp(1 - r.dist / 45, 0, 1) : 0;
        e.g.gain.setTargetAtTime(near * 0.07, t, 0.1);
        if (r) e.o.frequency.setTargetAtTime(45 + Math.abs(r.speed) * 2.2 + i * 7, t, 0.1);
      });
    },
    driftUpdate(tier, on) {
      if (!A.ctx) return;
      const t = A.ctx.currentTime;
      A.drift.g.gain.setTargetAtTime(on ? 0.05 + tier * 0.035 : 0, t, 0.05);
      A.drift.f.frequency.setTargetAtTime([1400, 2000, 2700, 3400][tier] || 1400, t, 0.05);
    }
  };
  A.music.preload = 'none'; A.music.loop = true;
  DK.audio = A;
})(window.DK = window.DK || {});
