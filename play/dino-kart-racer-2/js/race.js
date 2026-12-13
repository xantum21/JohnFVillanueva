// Dino-Kart Racer 2: the race simulation (v2 "Primal Rush"). Karts are free-moving arcade cars in world space:
// you steer, slide, reverse and turn around; the track is only used to measure progress and find the ground.
// No drawing or page code lives here, so dev/check.html can run whole races without a screen.
(function (DK) {
  'use strict';
  const { PI, clamp, mix, mod, wrap, sign, makeRng } = DK.util;

  const TOP = 55.5;          // cruise speed, m/s (200 km/h)
  const BOOST_TOP = 70;
  const MAX_SPEED = 80;
  const GRAV = 30;           // arcade gravity
  const KART_R = 1.35;       // collision radius
  const HOP_V = 6.4, HOP_G = 2.1; // Drift button hop: quick (a fifth of a second); main.js draws it much higher
  const TURBO = [0.55, 0.8, 1.1], TURBO_POW = [1, 1.05, 1.1], GAUGE_LO = 0.7, GAUGE_HI = 1.0, GAUGE_MAX = 1.2;
  // Rival skill per difficulty. top/corner scale their pace; drift/turbo/nitro are how often they use those skills;
  // rbBehind/rbAhead scale rubber-banding (catching up when behind you, easing off when far ahead).
  const LEVELS = [
    { name: 'Classic', top: 0.93, corner: 0.9, drift: 0.25, turbo: 0.15, nitro: 0.5, think: 0.45, noise: 0.08, launch: [0.25, 0.6], rbBehind: 0.7, rbAhead: 1.6, primal: 0.4 },
    { name: 'Expert', top: 1.0, corner: 0.97, drift: 0.8, turbo: 0.55, nitro: 0.85, think: 0.25, noise: 0.03, launch: [0.06, 0.3], rbBehind: 1.1, rbAhead: 0.7, primal: 0.8 },
    { name: 'Extinction', top: 1.035, corner: 1.0, drift: 1, turbo: 0.9, nitro: 1, think: 0.15, noise: 0.01, launch: [0, 0.15], rbBehind: 1.4, rbAhead: 0.35, primal: 1 }
  ];
  const ITEMS = {
    boost: ['METEOR BOOST', 'Extra speed + nitro refill'],
    trilobite: ['HOMING TRILOBITE', 'Chases the nearest rival ahead'],
    tar: ['TAR TRAP', 'Drops a slowing trap behind you'],
    shield: ['AMBER SHIELD', 'Blocks one attack for 9 seconds'],
    shock: ['FOSSIL SHOCKWAVE', 'Disrupts nearby rivals'],
    meteor: ['EXTINCTION METEOR', 'Falls on whoever is in first place']
  };

  class Race {
    // opts: { mode: 'race' | 'tt' | 'gp', difficulty, combat, laps, field: [roster indices, player first], seed }
    constructor(trk, opts) {
      this.trk = trk; this.opts = opts; this.L = trk.L; this.W = trk.W; this.WB = trk.BARRIER;
      this.rng = makeRng(opts.seed != null ? opts.seed : (Math.random() * 1e9) | 0);
      this.difficulty = opts.difficulty == null ? 1 : opts.difficulty;
      const hub = opts.mode === 'hub', solo = opts.mode === 'tt' || hub;
      this.combat = !solo && opts.combat !== false;
      this.laps = hub ? 1e9 : opts.laps || 3;
      this.phase = 'countdown'; this.countdown = 3.5; this.elapsed = 0; this.events = [];
      this.shots = []; this.traps = []; this.meteors = [];
      // Track hazards: a herd crossing, tar geysers, rolling snowballs or lava bombs. hz is what gets drawn; dangers is what rivals steer around.
      this.hazards = (hub ? [] : trk.def.hazards || []).map(h => ({ ...h, bombT: 1, bombs: [] })); this.hz = []; this.dangers = [];
      this.pickups = trk.pickups.map(p => { const w = trk.road(p.s, p.o, 1.5); return { ...p, cool: 0, x: w[0], y: w[1], z: w[2] }; });
      this.letters = solo ? [] : trk.letters.map(l => { const w = trk.road(l.s, l.o, l.h); return { ...l, got: false, x: w[0], y: l.cutY !== undefined ? l.cutY + l.h : w[1], z: w[2] }; });
      this.gasAt = null; this.bestLap = Infinity; this.ghost = []; this.ghostClock = 0;
      const field = solo ? [opts.field[0]] : opts.field, slots = opts.boss ? [1, 0] : [2, 0, 1, 3, 4, 5, 6, 7];
      this.racers = field.map((idx, i) => {
        const k = solo ? 0 : slots[i];
        return this.makeRacer(idx, -7 - Math.floor(k / 2) * 6, k % 2 ? 4.3 : -4.3, i !== 0);
      });
      this.player = this.racers[0];
      this.player.launchDelay = 0; this.player.turboAssist = !!opts.turboAssist;
      // Adventure: the island hub has no countdown; Crate Trials have crates that freeze the clock; boss races
      // pit you against one giant rival who drops tar behind it.
      if (hub) { this.phase = 'race'; this.countdown = 0; }
      this.bonus = 0;
      this.crates = (opts.crates || []).map(c => { const w = trk.road(c.s, c.o, 0); return { ...c, x: c.x ?? w[0], y: c.y ?? trk.surfaceAt(c.s, c.o), z: c.z ?? w[2], got: false }; });
      if (opts.boss && this.racers[1]) { const b = this.racers[1]; b.boss = opts.boss; b.rad = KART_R * 1.7; b.dropT = 4; b.fx = { ...b.fx, top: b.fx.top * (opts.boss.top || 1.03), weight: 6 }; }
      for (const r of this.racers) { r.wx = r.x; r.wz = r.z; }
    }
    makeRacer(idx, s, o, ai) {
      const def = DK.ROSTER[idx], cfg = LEVELS[this.difficulty], { range } = this.rng, trk = this.trk, p = trk.at(s), pr = trk.project(p.x + p.rx * o, p.z + p.rz * o, 0);
      return { idx, def, fx: DK.statEffects(def), trait: def.trait, ai,
        x: p.x + p.rx * o, z: p.z + p.rz * o, y: trk.surfaceAt(s, o), vx: 0, vz: 0, vy: 0, yaw: p.yaw, speed: 0, latV: 0, seg: pr.i, s, o,
        air: false, hop: false, hopDir: 0, hopGrace: 0, hopBuf: 0, turboBuf: 0, prevDrift: false, cut: null, airTime: 0, steerS: 0, heading: 0, wx: 0, wz: 0,
        lane: o, change: range(0.05, 0.4), launchDelay: range(cfg.launch[0], cfg.launch[1]), aiNitro: 0, aiDrift: 0, noiseT: range(0, 9),
        boost: 65, boosting: 0, boostPow: 1, drifting: false, driftDir: 0, driftT: 0, gauge: 0, chain: 0, fizzle: 0, trick: false, drift: 0,
        item: null, roulette: 0, itemWait: 0, padCD: 0, hit: 0, stun: 0, spin: 0, stall: 0, shield: 0, platesUsed: false, slip: false,
        primal: 0, primalT: 0, rescue: 0, lastGoodS: s, wrongT: 0, wrongWay: false, stuckT: 0, progressAt: s, progressClock: 0,
        finished: false, time: 0, lap: 1, lapTimes: [], lapStart: 0, prevNitro: false };
    }
    emit(type, data) { this.events.push(Object.assign({ type }, data)); }
    aheadDist(a, b) { return mod(b.s - a.s, this.L); }
    gap(a, b) { return b.s - a.s; } // unwrapped: positive if b is ahead of a
    nearestAhead(r, max = Infinity) {
      let t = null, d = max;
      for (const x of this.racers) { if (x === r || x.finished) continue; const ds = x.s - r.s; if (ds > 1 && ds < d) { d = ds; t = x; } }
      return t;
    }
    rank() { return [...this.racers].sort((a, b) => a.finished && b.finished ? a.time - b.time : a.finished ? -1 : b.finished ? 1 : b.s - a.s); }
    positionOf(r) { return this.rank().indexOf(r) + 1; }
    invulnerable(r) { return r.primalT > 0 && ['horns', 'armour', 'plates'].includes(r.trait); }

    // ---------- Shared physics for every kart ----------
    project(r) {
      const pr = this.trk.project(r.x, r.z, r.seg);
      r.seg = pr.i;
      r.s += mod(pr.s - mod(r.s, this.L) + this.L / 2, this.L) - this.L / 2;
      r.o = pr.o;
    }
    tickTimers(r, dt) {
      r.stun = Math.max(0, r.stun - dt); r.shield = Math.max(0, r.shield - dt); r.spin = Math.max(0, r.spin - dt);
      r.stall = Math.max(0, r.stall - dt); r.hit = Math.max(0, r.hit - dt); r.padCD = Math.max(0, r.padCD - dt);
      r.roulette = Math.max(0, r.roulette - dt); r.boosting = Math.max(0, r.boosting - dt); r.fizzle = Math.max(0, r.fizzle - dt);
      r.primalT = Math.max(0, r.primalT - dt); r.itemWait -= dt;
      if (r.boosting <= 0) r.boostPow = 1;
    }
    startRescue(r) {
      if (r.rescue > 0) return;
      r.rescue = 1.5; r.vx = r.vz = r.vy = 0; r.drifting = false; r.boosting = 0; r.air = false;
      this.emit('rescue', { r });
    }
    placeOnTrack(r) {
      const s = r.lastGoodS, o = clamp(r.o, -this.W + 3, this.W - 3), p = this.trk.at(s);
      r.x = p.x + p.rx * o; r.z = p.z + p.rz * o; r.yaw = p.yaw; r.vx = r.vz = r.vy = 0; r.air = false;
      r.s = s; r.o = o; r.seg = this.trk.project(r.x, r.z, r.seg).i; r.y = this.trk.surfaceAt(s, o); r.hit = 0.6; r.stuckT = 0; r.aiReverse = 0; r.progressAt = s; r.progressClock = 0;
    }
    vertical(r, dt) {
      const ground = r.cut ? r.cut.y : Math.abs(r.o) <= this.WB + 0.5 ? this.trk.surfaceAt(r.s, r.o) : this.trk.heightAt(r.s) - 0.05;
      if (r.air) {
        // Ramps launch a proper jump; hill crests only give a short hop, pulled back down hard.
        r.airTime += dt; r.vy -= GRAV * (r.hop ? HOP_G : r.rampJump ? 1 : 2.6) * dt; r.y += r.vy * dt;
        if (r.y <= ground) {
          r.air = false; r.y = ground; const impact = -r.vy; r.vy = 0;
          if (r.hop) { r.hop = false; r.hopGrace = 1e9; this.emit('hopLand', { r }); return; }
          if (r.trick) { r.boosting = Math.max(r.boosting, 0.75); r.boost = Math.min(100, r.boost + 8); r.primal = Math.min(100, r.primal + 10); }
          this.emit('land', { r, trick: r.trick, impact }); r.trick = false;
        }
        return;
      }
      const follow = (ground - r.y) / dt, sp = Math.hypot(r.vx, r.vz);
      // Only ramps (or a really sharp crest) throw a kart into the air; ordinary hills keep it planted.
      const ramp = this.trk.rampHeight(r.s - 1.5, r.o) > 0.05;
      if (follow < r.vy - GRAV * (ramp ? 1 : 2.6) * dt - (ramp ? 0.5 : 1.5) && sp > 15) {
        r.air = true; r.hop = false; r.airTime = 0; r.trick = false; r.vy -= GRAV * dt; r.y += r.vy * dt;
        r.rampJump = ramp;
        if (r.vy > 3) this.emit('jump', { r });
      } else { r.vy = follow; r.y = ground; }
    }
    // inp: { gas, brake, steer (-1..1, + is right), drift, driftEdge, nitro, nitroEdge, item, primal }
    drive(r, dt, inp) {
      const trk = this.trk, W = this.W, fx = r.fx;
      this.tickTimers(r, dt);
      if (r.rescue > 0) { r.rescue -= dt; if (r.rescue <= 0) this.placeOnTrack(r); return; }
      const zone = r.air ? null : trk.zoneAt(r.s, r.o), immune = this.invulnerable(r);
      if (zone === 'lava') { this.startRescue(r); return; }
      const offRoad = !r.air && Math.abs(r.o) > W + 0.4, ice = zone === 'ice';
      const tar = zone === 'tar' && r.trait !== 'armour' && !immune, stunned = r.stun > 0;
      const steerIn = stunned || r.stall > 0 ? 0 : clamp(inp.steer || 0, -1, 1);
      // While drifting, steering eases in more gently so keyboard taps adjust the slide instead of snapping it.
      r.steerS = mix(r.steerS, steerIn, 1 - Math.exp(-dt * (r.drifting ? 7 : 20)));
      const nitroEdge = inp.nitroEdge !== undefined ? inp.nitroEdge : (inp.nitro && !r.prevNitro); r.prevNitro = !!inp.nitro;
      let fwdX = Math.sin(r.yaw), fwdZ = Math.cos(r.yaw);
      let vF = r.vx * fwdX + r.vz * fwdZ;

      // Bunny hop, as in Mario Kart: pressing Drift on the ground always hops. Keep holding it and point a
      // direction as you land (or just after) and the hop becomes a drift; land straight and it was only a hop.
      // While sliding, a turbo gauge fills; tap Nitro when it glows gold for a turbo (up to three in a row).
      const driftEdge = !!inp.drift && !r.prevDrift; r.prevDrift = !!inp.drift;
      // Forgiving input: Drift pressed just before landing from a jump still hops on touchdown.
      if (r.hopBuf > 0) r.hopBuf -= dt;
      if (driftEdge && r.air && !r.hop) r.hopBuf = 0.2;
      if ((driftEdge || (r.hopBuf > 0 && inp.drift)) && !r.air && !r.drifting && !stunned && r.stall <= 0 && Math.abs(vF) > 3) {
        r.hopBuf = 0; r.air = true; r.hop = true; r.rampJump = false; r.vy = HOP_V; r.airTime = 0; r.hopDir = 0; r.hopGrace = 0;
        this.emit('hop', { r });
      }
      if (r.hop && Math.abs(steerIn) > 0.25) r.hopDir = sign(steerIn);
      if (r.hopGrace > 0) {
        r.hopGrace -= dt;
        const dir = Math.abs(steerIn) > 0.25 ? sign(steerIn) : r.hopDir;
        // After a hop, keep holding Drift and steer whenever you're ready: the slide starts then.
        if (inp.drift && dir && vF > 11 && !r.air && !stunned) {
          r.drifting = true; r.driftDir = dir; r.driftT = 0; r.gauge = 0; r.chain = 0; r.hopGrace = 0;
          this.emit('driftStart', { r });
        } else if (!inp.drift) r.hopGrace = 0;
      }
      if (r.air && !r.hop && driftEdge && !r.trick && r.airTime > 0.04) { r.trick = true; this.emit('trick', { r }); }
      if (r.drifting) {
        const ended = !inp.drift || vF < 9 || stunned || (r.air && !r.hop);
        if (ended) {
          if (!stunned && r.chain === 0 && r.driftT >= 0.9) { r.boosting = Math.max(r.boosting, r.driftT >= 1.8 ? 0.8 : 0.45); r.primal = Math.min(100, r.primal + 4); this.emit('driftBoost', { r, tier: r.driftT >= 1.8 ? 2 : 1 }); }
          r.drifting = false; r.gauge = 0; r.drift = 0;
        } else {
          r.driftT += dt; r.drift = r.driftT;
          if (r.chain < 3) {
            r.gauge += dt * (r.trait === 'feet' ? 1.3 : 1) * 1.05;
            if (r.gauge > GAUGE_MAX) { r.gauge = 0; this.emit('gaugeMiss', { r }); }
            const fire = () => {
              const lv = r.chain; r.chain++; r.gauge = 0; r.turboBuf = 0;
              r.boosting = Math.max(r.boosting, TURBO[lv]); r.boostPow = Math.max(r.boostPow, TURBO_POW[lv]);
              r.primal = Math.min(100, r.primal + 6 * r.chain);
              this.emit('turbo', { r, level: r.chain });
            };
            const gold = r.gauge >= GAUGE_LO && r.gauge <= GAUGE_HI + 0.04;
            if (r.turboBuf > 0) r.turboBuf -= dt;
            if (nitroEdge) {
              if (gold) fire();
              // Forgiving input: a tap a moment before the gold zone is held and fires as the gauge gets there.
              else if (r.gauge >= GAUGE_LO - 0.14 && r.gauge < GAUGE_LO) r.turboBuf = 0.16;
              else { r.fizzle = 0.4; r.gauge = 0; this.emit('fizzle', { r }); }
            } else if (gold && (r.turboBuf > 0 || (r.turboAssist && r.gauge >= GAUGE_LO + 0.08))) fire();
          }
        }
      }
      // Nitro bar (outside drifts).
      const nitro = !r.drifting && inp.nitro && r.boost > 0.5 && inp.gas && vF > 6 && (!offRoad || r.cut) && !r.air && r.stall <= 0;
      if (nitro) { r.boost = Math.max(0, r.boost - 32 * dt); r.boosting = Math.max(r.boosting, 0.13); }
      else r.boost = Math.min(100, r.boost + 2.7 * dt * (r.trait === 'echo' ? 1.25 : 1));
      if (inp.primal && r.primal >= 100 && !r.finished) this.usePrimal(r);

      // Steering. Positive steer turns right, which lowers yaw in this coordinate system.
      const spd = Math.abs(vF);
      if (!stunned) {
        let rate;
        // Drift: no input holds a medium arc, steering in tightens it, steering out straightens it.
        if (r.drifting) rate = (r.driftDir * 0.9 + r.steerS * 0.7) * Math.min(1, spd / 12);
        else rate = r.steerS * mix(2.6, 1.78, clamp(spd / TOP, 0, 1)) * Math.min(1, spd / 4) * (vF < 0 ? -1 : 1);
        if (r.air) rate *= r.hop ? 0.9 : 0.25;
        if (ice) rate *= 0.85;
        r.yaw -= rate * dt;
      }
      fwdX = Math.sin(r.yaw); fwdZ = Math.cos(r.yaw);
      const rgtX = -fwdZ, rgtZ = fwdX;
      vF = r.vx * fwdX + r.vz * fwdZ;
      let vR = r.vx * rgtX + r.vz * rgtZ;

      // Speed.
      r.slip = this.slipstream(r);
      let top = TOP * fx.top * (r.ai ? this.aiPace(r) : 1) * (r.slip ? (r.trait === 'sail' ? 1.1 : 1.04) : 1);
      if (r.boosting > 0) top = Math.max(top, BOOST_TOP * r.boostPow * (1 + (fx.top - 1) * 0.5));
      if (r.primalT > 0 && (r.trait === 'sail' || r.trait === 'horns' || r.trait === 'headbutt')) top = Math.max(top, BOOST_TOP * (r.trait === 'sail' ? 1.18 : 1.08));
      // Shortcut dirt is rough (40 m/s) unless a boost carries you through it.
      if (stunned) top = 24; else if (r.cut && !r.air && !tar) { if (!(r.boosting > 0 || r.primalT > 0)) top = Math.min(top, 40); } else if (offRoad || tar) top = Math.min(top, 32);
      if (!r.air) {
        const slope = trk.at(r.s).slope || 0;
        if (inp.gas && r.stall <= 0 && !stunned) {
          if (vF < -0.5) vF += 38 * dt;
          else if (vF < top) vF = Math.min(top, vF + dt * (24 * fx.accel * (r.slip ? 1.12 : 1) * (1 - 0.55 * Math.max(0, vF) / top) + (r.boosting > 0 || r.primalT > 0 ? 30 : 0)));
        }
        if (inp.brake && !stunned) { if (vF > 1) vF -= 42 * dt; else vF = Math.max(-14, vF - 16 * dt); }
        if (!inp.gas && !inp.brake) vF *= Math.exp(-dt * (offRoad ? 1.6 : 0.7));
        if (r.drifting) vF -= 2.2 * dt;
        if ((offRoad || tar) && vF > top + 0.5) vF -= 34 * dt;
        vF -= GRAV * 0.5 * slope * dt;
      }
      if (vF > top) vF = mix(vF, top, Math.min(1, dt * 2.2));
      vF = clamp(vF, -14, MAX_SPEED);
      // Grip pulls sideways velocity back in line with the kart; drifting and ice let it slide.
      const grip = r.air ? (r.hop ? 3 : 0.3) : r.drifting ? 5.5 : ice ? 1.5 : stunned ? 1.2 : offRoad ? 6 : 10;
      if (r.drifting && !r.air && vF > 0) {
        // A drift carries its momentum: the slide swings the velocity round to the nose without scrubbing speed.
        const sp0 = Math.hypot(vF, vR);
        vR *= Math.exp(-grip * dt);
        vF = Math.sqrt(Math.max(0, sp0 * sp0 - vR * vR));
      } else vR *= Math.exp(-grip * dt);
      r.vx = fwdX * vF + rgtX * vR; r.vz = fwdZ * vF + rgtZ * vR;
      r.speed = vF; r.latV = vR;
      r.x += r.vx * dt; r.z += r.vz * dt;
      this.project(r);
      const prevCut = r.cut; r.cut = trk.cuts.length && Math.abs(r.o) > W - 0.5 ? trk.cutAt(r.x, r.z) : null;
      if (!r.cut && prevCut && Math.abs(r.o) > this.WB) {
        // Sliding out of the side of a shortcut: its rock edges bounce you back in.
        const q = trk.cutLocal(prevCut.c, r.x, r.z), c = prevCut.c, n = sign(q.d), nx = q.nx * n, nz = q.nz * n, over = Math.abs(q.d) - (c.hw - 0.05);
        r.x -= nx * over; r.z -= nz * over; this.project(r); r.cut = trk.cutAt(r.x, r.z) || prevCut;
        const vn = r.vx * nx + r.vz * nz;
        if (vn > 0) { r.vx -= 1.4 * vn * nx; r.vz -= 1.4 * vn * nz; r.vx *= 0.86; r.vz *= 0.86; if (vn > 4 && r.hit <= 0) { r.hit = 0.3; this.emit('wall', { r, power: vn }); } }
      }
      // Walls just outside the run-off: bounce off with a speed penalty (except through a shortcut's gap).
      if (Math.abs(r.o) > this.WB && !r.cut) {
        const p = trk.at(r.s), n = sign(r.o), nx = p.rx * n, nz = p.rz * n, over = Math.abs(r.o) - this.WB;
        r.x -= nx * over; r.z -= nz * over; r.o = n * this.WB;
        const vn = r.vx * nx + r.vz * nz;
        if (vn > 0) {
          r.vx -= 1.4 * vn * nx; r.vz -= 1.4 * vn * nz; r.vx *= 0.86; r.vz *= 0.86;
          if (vn > 4 && r.hit <= 0) { r.hit = 0.3; r.drifting = false; this.emit('wall', { r, power: vn }); }
        }
      }
      this.vertical(r, dt);
      if (!r.air && Math.abs(r.o) < W - 1) r.lastGoodS = r.s;
      // Wrong way: moving against the track for more than a moment.
      const tp = trk.at(r.s), along = r.vx * tp.tx + r.vz * tp.tz;
      r.wrongT = along < -5 && !r.cut ? r.wrongT + dt : Math.max(0, r.wrongT - dt * 2);
      r.wrongWay = r.wrongT > 1.2;
      r.heading = wrap(tp.yaw - r.yaw);
      r.wx = r.x; r.wz = r.z;
    }
    slipstream(r) {
      for (const x of this.racers) {
        if (x === r || x.air) continue;
        const d = x.s - r.s; if (d < 4 || d > 22) continue;
        if (Math.abs(x.o - r.o) < 2.6 && Math.hypot(x.vx, x.vz) > 25) { r.primal = Math.min(100, r.primal + 0.06); return true; }
      }
      return false;
    }

    // ---------- Rival driving: the same physics, steered by a pursuit controller ----------
    aiPace(r) {
      const cfg = LEVELS[this.difficulty], p = this.player;
      let m = cfg.top;
      if (p && p !== r && !p.finished && this.opts.mode !== 'tt') {
        const d = p.s - r.s;
        if (d > 0) m *= 1 + Math.min(0.08, d * 0.00045) * cfg.rbBehind;
        else m *= 1 - Math.min(0.07, -d * 0.0003) * cfg.rbAhead;
      }
      return m;
    }
    aiInput(r, dt, skill) {
      const trk = this.trk, cfg = skill || LEVELS[this.difficulty], W = this.W, sc = W / 12.8, L = this.L, rnd = this.rng.rnd;
      const v = r.speed, inp = { gas: true, brake: false, steer: 0, drift: false, nitro: false, nitroEdge: false, item: false, primal: false };
      r.change -= dt; r.noiseT += dt;
      if (r.launchDelay > 0) { r.launchDelay -= dt; return { gas: false }; }
      if (r.rescue > 0) return inp;
      const p = trk.at(r.s), look = Math.max(20, Math.abs(v) * 0.65), curve = wrap(trk.at(r.s + look).yaw - p.yaw);
      // Lane choice: racing line, overtaking room, boxes, pads, traps and hazards.
      if (r.change <= 0 && !r.finished) {
        r.change = cfg.think + this.rng.range(0, 0.09);
        const line = clamp(-curve * 17, -8, 8) * sc, lanes = [-8, -6, -3, 0, 3, 6, 8].map(x => x * sc).concat([clamp(r.o, -W + 2, W - 2), line]);
        let best = -Infinity;
        for (const lane of lanes) {
          let score = -Math.abs(lane - line) * 0.38 - Math.abs(lane - r.o) * 0.12;
          for (const x of this.racers) {
            if (x === r || x.finished) continue;
            const d = x.s - r.s;
            if (d > 0 && d < 30 && Math.abs(lane - x.o) < 3.2) score -= (1 - d / 30) * (x.speed < v + 3 ? 12 : 5);
          }
          for (const pad of trk.pads) { const d = mod(pad.s - r.s, L); if (d < 65 && d > 3 && Math.abs(lane - pad.o) < 4.5) score += 5 * (1 - d / 80); }
          if (this.combat && !r.item) for (const box of this.pickups) { const d = mod(box.s - r.s, L); if (box.cool <= d / Math.max(v, 20) && d < 72 && d > 3 && Math.abs(lane - box.o) < 2) score += 7 * (1 - d / 100); }
          if (this.combat) for (const t of this.traps) { const d = mod(t.s - r.s, L); if (d < 48 && Math.abs(lane - t.o) < 3 && t.owner !== r) score -= 20 * (1 - d / 60); }
          for (const z of trk.zones) {
            if (z.type === 'tar' && r.trait === 'armour') continue;
            const d = mod(z.s0 - r.s, L), inside = mod(r.s, L) >= z.s0 && mod(r.s, L) <= z.s1;
            if ((d < 60 || inside) && lane >= z.o0 - 1.5 && lane <= z.o1 + 1.5) score -= z.type === 'tar' ? 14 : z.type === 'lava' ? 40 : 6;
          }
          for (const dg of this.dangers) { const d = mod(dg.s - r.s, L); if (d < 60 && d > 2 && Math.abs(lane - dg.o) < dg.r + 1.6) score -= 18 * (1 - d / 75); }
          score += this.rng.range(0, 0.26);
          if (score > best) { best = score; r.lane = lane; }
        }
        // Items and Primal moves.
        if (this.combat && r.item && r.itemWait <= 0 && r.roulette <= 0) {
          const target = this.nearestAhead(r, 200), behind = this.racers.some(x => x !== r && !x.finished && r.s - x.s > 0 && r.s - x.s < 25 && Math.abs(x.o - r.o) < 5), threat = this.shots.some(b => b.target === r) || this.meteors.some(m => m.target === r);
          const it = r.item;
          if ((it === 'boost' && Math.abs(curve) < 0.3) || (it === 'trilobite' && target) || it === 'meteor' || (it === 'tar' && (behind || r.itemWait < -7)) ||
              (it === 'shield' && (threat || r === this.rank()[0] || r.itemWait < -8)) || (it === 'shock' && this.racers.some(x => x !== r && !x.finished && Math.abs(x.s - r.s) < 16 && Math.abs(x.o - r.o) < 9)))
            inp.item = true;
        }
        if (r.primal >= 100 && rnd() < cfg.primal) {
          const near = this.racers.filter(x => x !== r && !x.finished && Math.abs(x.s - r.s) < 30).length, ahead = this.racers.filter(x => x !== r && x.s - r.s > 0 && x.s - r.s < 55).length;
          if ((r.trait === 'roar' && near >= 2) || (r.trait === 'echo' && ahead >= 1) || (['sail', 'horns', 'headbutt', 'feet'].includes(r.trait) && Math.abs(curve) < 0.25) || ['plates', 'armour'].includes(r.trait)) inp.primal = true;
        }
      }
      // Pursuit steering towards a point ahead on the chosen lane.
      const facing = wrap(p.yaw - r.yaw);
      const lookP = Math.max(9, Math.abs(v) * 0.42 + 5), tgt = trk.road(r.s + lookP, r.lane, 0);
      // In a slide the kart travels where its velocity points, not where its nose points.
      const sp = Math.hypot(r.vx, r.vz), travel = r.drifting && sp > 5 ? Math.atan2(r.vx, r.vz) : r.yaw;
      const err = wrap(Math.atan2(tgt[0] - r.x, tgt[2] - r.z) - travel);
      let steer = clamp(-err * 2.8 + Math.sin(r.noiseT * 1.7 + r.idx) * cfg.noise, -1, 1);
      if (Math.abs(facing) > 1.9) { steer = facing > 0 ? -1 : 1; } // turned round: swing back
      inp.steer = steer;
      // Corner speed: how fast this kart can take the tightest bend in the next couple of seconds.
      let kMax = 0;
      for (let d = 4; d < Math.max(30, Math.abs(v) * 1.8); d += 5) kMax = Math.max(kMax, Math.abs(trk.curvAt(r.s + d)));
      const canDrift = cfg.drift > 0.5 || (r.aiDrift > 0);
      const limit = (canDrift ? 1.55 : 1.4) / Math.max(kMax, 0.001) * cfg.corner;
      const target = Math.min(TOP * 1.2, limit);
      if (v > target + 3) { inp.gas = false; if (v > target + 7) inp.brake = true; }
      // Drifting through sharp bends, with turbo taps at the right moment.
      const kNear = trk.curvAt(r.s + 14);
      // Near lava, rivals keep it tidy: no drifting and a little extra margin in the bends.
      const lavaNear = trk.zones.some(z => z.type === 'lava' && (mod(z.s0 - r.s, L) < 70 || (mod(r.s, L) >= z.s0 && mod(r.s, L) <= z.s1)));
      if (lavaNear) { r.aiDrift = -1; r.lane = clamp(r.lane, -W + 4, W - 4); if (v > target * 0.93 + 2) inp.gas = false; }
      const kEntry = trk.curvAt(r.s + 22);
      if (!r.drifting && Math.max(Math.abs(kNear), Math.abs(kEntry)) > 0.019 && v > 28 && r.aiDrift === 0 && Math.abs(facing) < 0.45 && Math.abs(r.latV) < 6) r.aiDrift = rnd() < cfg.drift ? 1 : -1;
      if (r.drifting) {
        // Hold the slide while the bend continues, and a little longer if a turbo is about to be ready.
        const k = trk.curvAt(r.s + 10), same = sign(k) === -r.driftDir;
        const room = Math.abs(r.o) < W - 2.5 || sign(r.o) === r.driftDir * -1;
        const keep = room && ((same && Math.abs(k) > 0.0095) || (same && r.chain < 3 && r.gauge > 0.45 && r.gauge < GAUGE_HI && Math.abs(k) > 0.006));
        if (!keep) r.aiDrift = 0;
      } else if (Math.abs(kNear) < 0.01 && Math.abs(kEntry) < 0.01) r.aiDrift = 0;
      if (r.aiDrift === 1 && v < 20 && !r.drifting) r.aiDrift = 0;
      if (r.aiDrift === 1) {
        inp.drift = true;
        if (!r.drifting) {
          // Hop, aim into the bend while airborne, and land steering that way so the slide catches.
          const kD = Math.abs(kNear) > Math.abs(kEntry) ? kNear : kEntry, want = kD > 0 ? -1 : 1;
          if (r.hop) inp.steer = want * Math.max(0.3, sign(inp.steer) === want ? Math.abs(inp.steer) : 0);
          else if (r.hopGrace > 0) inp.steer = want;
          // Drift already held but no hop under way (after a rescue, or a hop that didn't catch): let go so
          // the next frame is a fresh press.
          else if (r.prevDrift) inp.drift = false;
        }
        if (r.drifting && r.gauge >= GAUGE_LO + 0.05 && r.gauge <= GAUGE_HI - 0.02 && rnd() < cfg.turbo * dt * 10) inp.nitroEdge = true;
      }
      // Nitro on straights.
      if (!r.drifting && kMax < 0.006 && r.boost > 45 && v > 30) { if (r.aiNitro <= 0 && rnd() < cfg.nitro * dt) r.aiNitro = 1.6; }
      r.aiNitro -= dt; if (r.aiNitro > 0) inp.nitro = true;
      // Wedged against a wall or a rival: back off and turn, like a person would.
      if (r.aiReverse > 0) {
        r.aiReverse -= dt; inp.gas = false; inp.brake = true; inp.drift = false; inp.nitro = false; inp.steer = facing > 0 ? 1 : -1;
      } else if (Math.abs(v) < 4 && this.phase === 'race' && !r.air && r.stun <= 0 && !r.finished) {
        r.stuckT += dt;
        if (r.stuckT > 0.6) { r.aiReverse = 0.9; r.stuckT = 0; }
      } else r.stuckT = Math.max(0, r.stuckT - dt);
      // Still stuck after that: a pterodactyl helps.
      r.progressClock += dt;
      if (r.progressClock > 2.5) { if (r.s - r.progressAt < 4 && !r.finished && this.phase === 'race') this.startRescue(r); r.progressAt = r.s; r.progressClock = 0; }
      if (r.finished) { inp.gas = v < 30; inp.item = false; inp.primal = false; }
      return inp;
    }

    // ---------- Items and Primal moves ----------
    award(r) {
      const rank = this.rank().indexOf(r);
      const bag = rank < 2 ? ['tar', 'tar', 'shield', 'shield', 'boost', 'shock', 'trilobite'] : rank < 4 ? ['trilobite', 'trilobite', 'boost', 'boost', 'shield', 'tar', 'shock'] : ['boost', 'boost', 'trilobite', 'trilobite', 'shock', 'shield', 'meteor'];
      let it = this.rng.pick(bag);
      if (it === 'meteor' && (this.meteors.length || this.racers.some(x => x.item === 'meteor'))) it = 'boost';
      r.item = it; r.itemWait = this.rng.range(0.5, 1.15);
      if (!r.ai) r.roulette = 0.8;
      this.emit('pickup', { r });
    }
    useItem(r) {
      if (!this.combat || !r.item || r.finished || r.roulette > 0) return false;
      const type = r.item, target = type === 'trilobite' ? this.nearestAhead(r, 320) : null;
      if (type === 'trilobite' && !target) { this.emit('noTarget', { r }); return false; }
      r.item = null;
      if (type === 'boost') { r.boosting = Math.max(r.boosting, 2.3); r.boost = Math.min(100, r.boost + 35); }
      else if (type === 'trilobite') this.shots.push({ s: r.s + 3, o: r.o, owner: r, target, life: 7.5, speed: Math.max(74, r.speed + 22) });
      else if (type === 'tar') { const back = this.trk.road(r.s - 5, r.o, 0); this.traps.push({ s: r.s - 5, o: r.o, x: back[0], z: back[2], owner: r, life: 18, arm: 0.45 }); }
      else if (type === 'shield') r.shield = 9;
      else if (type === 'shock') {
        const reach = r.trait === 'roar' ? 1.5 : 1;
        r.boosting = Math.max(r.boosting, 0.9);
        for (const x of this.racers) if (x !== r && !x.finished && Math.hypot(x.x - r.x, x.z - r.z) < 20 * reach) this.strike(x, r, 0.8, 'shock');
      } else if (type === 'meteor') {
        const lead = this.rank().find(x => !x.finished && x !== r);
        if (lead) { this.meteors.push({ target: lead, owner: r, t: 2.4 }); this.emit('meteorCall', { r, target: lead }); }
      }
      this.emit('useItem', { r, item: type });
      return true;
    }
    usePrimal(r) {
      r.primal = 0; r.primalT = 0;
      const t = r.trait, others = this.racers.filter(x => x !== r && !x.finished);
      if (t === 'roar') { r.boosting = Math.max(r.boosting, 0.9); for (const x of others) if (Math.hypot(x.x - r.x, x.z - r.z) < 35) this.strike(x, r, 0.75, 'primal'); }
      else if (t === 'echo') { for (const x of others) { const d = x.s - r.s; if (d > 0 && d < 60 && Math.abs(x.o - r.o) < 11) this.strike(x, r, 0.8, 'primal'); } }
      else if (t === 'feet') { if (!r.air) { r.air = true; r.hop = false; r.rampJump = true; r.airTime = 0; r.vy = 10; } r.boosting = Math.max(r.boosting, 1.4); r.boostPow = 1.1; }
      else r.primalT = { horns: 2.5, plates: 6, sail: 3, armour: 6, headbutt: 2 }[t] || 2;
      r.primalHit = false;
      this.emit('primal', { r, kind: t });
    }
    strike(r, owner, strength, kind) {
      if (r.finished || r.stun > 0.1 || r.rescue > 0) return false;
      if (this.invulnerable(r)) { this.emit('block', { r, by: 'primal' }); return false; }
      if (r.shield > 0) { r.shield = 0; this.emit('block', { r, by: 'shield' }); return false; }
      if (kind === 'trilobite' && r.trait === 'plates' && !r.platesUsed) { r.platesUsed = true; this.emit('block', { r, by: 'plates' }); return false; }
      if ((kind === 'tar' || kind === 'geyser') && r.trait === 'armour') { this.emit('block', { r, by: 'armour' }); return false; }
      r.stun = 1.3 * strength * r.fx.recover * (r.trait === 'armour' ? 0.6 : 1);
      r.spin = 0.9; r.vx *= 0.42; r.vz *= 0.42; r.boosting = 0; r.drifting = false; r.drift = 0; r.gauge = 0; r.hit = 0.4;
      r.primal = Math.min(100, r.primal + 8);
      if (owner && owner !== r) owner.primal = Math.min(100, owner.primal + 10);
      this.emit('hit', { r, owner, kind });
      return true;
    }
    tickHazards(dt) {
      const trk = this.trk, WB = this.WB, t = this.elapsed, hz = this.hz, dangers = this.dangers;
      hz.length = 0; dangers.length = 0;
      if (this.phase !== 'race' && this.phase !== 'done') return;
      const hit = (x, z, y, rad, kind, strength) => {
        for (const r of this.racers) if (!r.air && r.rescue <= 0 && Math.hypot(r.x - x, r.z - z) < rad && Math.abs(r.y - y) < 3) this.strike(r, null, strength, kind);
      };
      for (const h of this.hazards) {
        const s0 = h.at * trk.L;
        if (h.type === 'herd' || h.type === 'snowball') {
          // Something crosses the road every period, alternating direction.
          const cyc = Math.floor((t + (h.offset || 0)) / h.period), ph = mod(t + (h.offset || 0), h.period);
          if (ph > h.dur) continue;
          const dir = cyc % 2 ? 1 : -1, f = ph / h.dur, span = WB + 6;
          const pieces = h.type === 'herd' ? [[0, 0], [-3.2, -2.6], [3.4, -4.4], [-1.2, -7.2], [2, -9.6]] : [[0, 0]];
          for (const [ds, lag] of pieces) {
            const o = dir * mix(-span, span, f) - dir * lag * 0.35 * (span / 10), s = s0 + ds, p = trk.road(s, o, 0), a = trk.at(s);
            if (Math.abs(o) > WB + 5) continue;
            const yaw = a.yaw + (dir > 0 ? -Math.PI / 2 : Math.PI / 2), y = trk.surfaceAt(s, clamp(o, -WB, WB));
            hz.push({ k: h.type, x: p[0], y, z: p[2], yaw, f, i: ds });
            dangers.push({ s, o, r: h.type === 'herd' ? 2 : 3.2 });
            hit(p[0], p[2], y, h.type === 'herd' ? 2.1 : 3.1, h.type, h.type === 'herd' ? 0.7 : 1);
          }
        } else if (h.type === 'geyser') {
          // Tar spouts: bubble as a warning, then erupt for a moment.
          h.spots.forEach((sp, k) => {
            const s = sp.at * trk.L, o = sp.o * (trk.mirror ? -1 : 1), p = trk.road(s, o, 0), y = trk.surfaceAt(s, o), ph = mod(t + k * 1.9, h.period);
            const state = ph > h.period - 1.3 ? 'erupt' : ph > h.period - 2.3 ? 'warn' : 'idle';
            hz.push({ k: 'geyser', x: p[0], y, z: p[2], state, f: state === 'erupt' ? (ph - (h.period - 1.3)) / 1.3 : 0 });
            if (state !== 'idle') dangers.push({ s, o, r: 3 });
            if (state === 'erupt') hit(p[0], p[2], y, 3.2, 'geyser', 0.6);
          });
        } else if (h.type === 'bombs') {
          // Lava bombs land on warning rings across one stretch of the track.
          h.bombT -= dt;
          if (h.bombT <= 0) {
            h.bombT = h.every * this.rng.range(0.7, 1.3);
            const s = this.rng.range(h.from, h.to) * trk.L, o = this.rng.range(-this.W + 2, this.W - 2), p = trk.road(s, o, 0);
            h.bombs.push({ s, o, x: p[0], z: p[2], y: trk.surfaceAt(s, o), t: 1.6 });
          }
          for (const b of h.bombs) {
            b.t -= dt;
            if (b.t <= 0) { hit(b.x, b.z, b.y, 4.6, 'bomb', 1); this.emit('bomb', { x: b.x, y: b.y, z: b.z }); }
            else { hz.push({ k: 'bomb', x: b.x, y: b.y, z: b.z, f: b.t / 1.6 }); dangers.push({ s: b.s, o: b.o, r: 4.2 }); }
          }
          h.bombs = h.bombs.filter(b => b.t > 0);
        }
      }
    }
    tickWeapons(dt) {
      const trk = this.trk;
      for (const b of this.shots) {
        b.life -= dt;
        if (b.target.finished || b.target.rescue > 0) { b.life = 0; continue; }
        const d = b.target.s - b.s;
        b.o = mix(b.o, b.target.o, 1 - Math.exp(-dt * 3.7));
        if (d < Math.max(4, b.speed * dt + 2) && Math.abs(b.o - b.target.o) < 3) { this.strike(b.target, b.owner, 1, 'trilobite'); b.life = 0; continue; }
        b.s += Math.min(b.speed, Math.max(0, d - 1) / dt) * dt;
      }
      this.shots = this.shots.filter(b => b.life > 0);
      for (const t of this.traps) {
        t.life -= dt; t.arm -= dt;
        if (t.arm > 0) continue;
        for (const r of this.racers) {
          if (r === t.owner || r.finished || r.air) continue;
          if (Math.hypot(r.x - t.x, r.z - t.z) < 2.7) { this.strike(r, t.owner, 0.85, 'tar'); t.life = 0; break; }
        }
      }
      this.traps = this.traps.filter(t => t.life > 0);
      for (const m of this.meteors) {
        m.t -= dt;
        if (m.t <= 0) {
          const tg = m.target;
          this.strike(tg, m.owner, 1.3, 'meteor');
          for (const x of this.racers) if (x !== tg && Math.hypot(x.x - tg.x, x.z - tg.z) < 9) this.strike(x, m.owner, 0.7, 'meteor');
          this.emit('meteorHit', { r: tg, x: tg.x, y: tg.y, z: tg.z });
        }
      }
      this.meteors = this.meteors.filter(m => m.t > 0);
    }

    // ---------- Pads, pickups, letters and kart-to-kart bumps ----------
    interactions(dt) {
      const trk = this.trk;
      if (this.combat) {
        for (const p of this.pickups) {
          p.cool = Math.max(0, p.cool - dt);
          if (p.cool > 0) continue;
          for (const r of this.racers) { if (r.finished || r.item || r.rescue > 0) continue; if (Math.hypot(r.x - p.x, r.z - p.z) < 2.9 && Math.abs(r.y + 1 - p.y) < 3) { p.cool = 4.5; this.award(r); break; } }
        }
        this.tickWeapons(dt);
      }
      this.tickHazards(dt);
      const pl = this.player;
      for (const c of this.crates) {
        if (!c.got && !pl.finished && Math.hypot(pl.x - c.x, pl.z - c.z) < 2.7 && Math.abs(pl.y - c.y) < 2.5) { c.got = true; this.bonus += 1; this.emit('crate', { r: pl, x: c.x, y: c.y, z: c.z, count: this.crates.filter(x => x.got).length }); }
      }
      for (const b of this.racers) {
        if (!b.boss || b.finished || b.rescue > 0) continue;
        b.dropT -= dt;
        const gap = b.s - pl.s;
        if (b.dropT <= 0 && gap > 4 && gap < 120) { b.dropT = b.boss.every || 3.4; b.item = 'tar'; this.useItem(b); this.emit('bossDrop', { r: b }); }
      }
      for (const l of this.letters) {
        if (!l.got && !pl.finished && Math.hypot(pl.x - l.x, pl.z - l.z) < 3 && Math.abs(pl.y + 1 - l.y) < 2.4) { l.got = true; this.emit('letter', { r: pl, ch: l.ch, count: this.letters.filter(x => x.got).length }); }
      }
      for (const r of this.racers) {
        if (r.finished || r.air || r.rescue > 0) continue;
        if (r.padCD <= 0 && trk.pads.some(p => trk.circ(r.s, p.s) < 3.2 && Math.abs(r.o - p.o) < 5)) {
          r.padCD = 2; r.boosting = Math.max(r.boosting, 1.35); r.boost = Math.min(100, r.boost + 15); r.primal = Math.min(100, r.primal + 4); this.emit('pad', { r });
        }
        r.primal = Math.min(100, r.primal + dt * 1.1);
      }
      const rs = this.racers;
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j];
        if (a.finished || b.finished || a.rescue > 0 || b.rescue > 0 || Math.abs(a.y - b.y) > 1.5) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
        const reach = (a.rad || KART_R) + (b.rad || KART_R);
        if (d > reach || d < 1e-4) continue;
        const nx = dx / d, nz = dz / d, wa = 0.6 + a.fx.weight * 0.2, wb = 0.6 + b.fx.weight * 0.2;
        let ma = wa * (this.invulnerable(a) || (a.primalT > 0 && a.trait === 'headbutt') ? 4 : 1) * (a.trait === 'horns' ? 1.5 : 1);
        let mb = wb * (this.invulnerable(b) || (b.primalT > 0 && b.trait === 'headbutt') ? 4 : 1) * (b.trait === 'horns' ? 1.5 : 1);
        const over = reach - d, ta = mb / (ma + mb), tb = ma / (ma + mb);
        a.x -= nx * over * ta; a.z -= nz * over * ta; b.x += nx * over * tb; b.z += nz * over * tb;
        const rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
        if (rel < 0) {
          const jImp = -(1.5) * rel / (1 / ma + 1 / mb);
          a.vx -= jImp / ma * nx; a.vz -= jImp / ma * nz; b.vx += jImp / mb * nx; b.vz += jImp / mb * nz;
        }
        if (a.hit <= 0 && b.hit <= 0) {
          a.hit = b.hit = 0.25;
          const aBehind = b.s > a.s;
          if (a.trait === 'headbutt' && aBehind) { const st = Math.min(15, b.boost); b.boost -= st; a.boost = Math.min(100, a.boost + st); }
          if (b.trait === 'headbutt' && !aBehind) { const st = Math.min(15, a.boost); a.boost -= st; b.boost = Math.min(100, b.boost + st); }
          for (const [x, y] of [[a, b], [b, a]]) {
            if (x.primalT > 0 && ['horns', 'plates', 'armour'].includes(x.trait)) this.strike(y, x, 0.7, 'primal');
            if (x.primalT > 0 && x.trait === 'headbutt' && !x.primalHit) { x.primalHit = true; if (this.strike(y, x, 1, 'primal')) y.item = null; }
          }
          this.emit('bump', { a, b, power: Math.abs(rel) });
        }
      }
    }

    finishRacer(r) {
      r.finished = true; r.time = this.elapsed; r.drifting = false;
      this.emit('finish', { r });
    }

    // ---------- One fixed step of the whole race ----------
    step(dt, inp) {
      inp = inp || {};
      if (this.phase === 'countdown') {
        const before = Math.ceil(this.countdown - 0.5);
        this.countdown -= dt;
        // Rocket start: only a real press counts (auto-accelerate on touch screens never stalls you).
        const gas = inp.manualGas !== undefined ? inp.manualGas : inp.gas;
        if (gas) { if (this.gasAt === null) this.gasAt = this.countdown; } else this.gasAt = null;
        const n = Math.ceil(this.countdown - 0.5);
        if (n !== before && n > 0) this.emit('count', { n });
        for (const r of this.racers) r.wx = r.x, r.wz = r.z;
        if (this.countdown <= 0.5) {
          this.phase = 'race'; this.elapsed = 0;
          const p = this.player;
          if (this.gasAt !== null && this.gasAt <= 1.2) { p.boosting = 0.6; this.emit('rocket', { r: p }); }
          else if (this.gasAt !== null && this.gasAt > 1.7) { p.stall = 0.8; this.emit('stall', { r: p }); }
          this.emit('go', {});
        }
        return;
      }
      if (this.phase !== 'race') return;
      this.elapsed += dt;
      const p = this.player, oldS = p.s;
      for (const r of this.racers) {
        const input = (r === p && !p.finished && !this.autoPlayer) ? inp : this.aiInput(r, dt);
        this.drive(r, dt, input);
        if (input.item) this.useItem(r);
      }
      this.interactions(dt);
      const hubMode = this.opts.mode === 'hub';
      if (oldS < 0 && p.s >= 0 && p.lap === 1 && !p.lapTimes.length) p.lapStart = this.elapsed;
      for (const r of this.racers) {
        if (r.finished) continue;
        const lap = Math.floor(Math.max(0, r.s) / this.L) + 1;
        if (lap > r.lap) {
          const t = this.elapsed - r.lapStart;
          r.lapTimes.push(t); r.lapStart = this.elapsed; r.lap = lap; r.platesUsed = false;
          if (r === p) { this.bestLap = Math.min(this.bestLap, t); if (lap <= this.laps && !hubMode) this.emit('lap', { r, lap }); }
        }
        if (r.s >= this.L * this.laps) this.finishRacer(r);
      }
      if (this.opts.mode === 'tt' && !p.finished) {
        this.ghostClock += dt;
        if (this.ghostClock >= 0.1) { this.ghostClock -= 0.1; this.ghost.push([+p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(3), +p.y.toFixed(2), +p.s.toFixed(1)]); }
      }
    }
    // After the player finishes, run the rest of the field to the line so results show real times.
    fastForward(maxSeconds = 240) {
      const dt = 1 / 60;
      for (let t = 0; t < maxSeconds && this.racers.some(r => !r.finished); t += dt) {
        this.elapsed += dt;
        for (const r of this.racers) {
          if (r.finished) continue;
          this.drive(r, dt, this.aiInput(r, dt));
          if (r.s >= this.L * this.laps) this.finishRacer(r);
        }
      }
      this.events = this.events.filter(e => e.type !== 'finish');
    }
  }

  DK.Race = Race;
  DK.race = { TOP, BOOST_TOP, LEVELS, ITEMS, GAUGE_LO, GAUGE_HI, GAUGE_MAX };
})(window.DK = window.DK || {});
