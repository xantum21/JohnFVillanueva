// Dino-Kart Racer 2: the race simulation. No drawing or page code lives here, so the
// balance check page (dev/check.html) can run whole races without a screen.
(function (DK) {
  'use strict';
  const { PI, clamp, mix, mod, wrap, sign, makeRng } = DK.util;

  const TOP = 55.5;          // cruise speed, m/s (200 km/h); the limit is firm
  const BOOST_TOP = 70;      // while boosting
  const MAX_SPEED = 74;
  const GRAV = 30;           // arcade gravity for jumps
  const DRIFT_TIERS = [0.6, 1.25, 2.0], DRIFT_BOOST = [0.55, 0.95, 1.45];
  // Rival tuning per difficulty. base = cruise speed before corners and stats; launch = reaction time range at GO.
  const LEVELS = [
    { name: 'Classic', base: 47.5, spread: 4, turn: 9, think: 0.45, nitro: 2.1, launch: [0.15, 0.45] },
    { name: 'Expert', base: 54, spread: 3, turn: 7, think: 0.23, nitro: 2.7, launch: [0.05, 0.3] },
    { name: 'Extinction', base: 57, spread: 3, turn: 5, think: 0.15, nitro: 3.4, launch: [0, 0.18] }
  ];
  const ITEMS = {
    boost: ['METEOR BOOST', 'Extra speed + nitro refill'],
    trilobite: ['HOMING TRILOBITE', 'Chases the nearest rival ahead'],
    tar: ['TAR TRAP', 'Drops a slowing trap behind you'],
    shield: ['AMBER SHIELD', 'Blocks one attack for 9 seconds'],
    shock: ['FOSSIL SHOCKWAVE', 'Disrupts nearby rivals']
  };

  class Race {
    // opts: { mode: 'race' | 'tt' | 'gp', difficulty, combat, laps, field: [roster indices, player first], seed }
    constructor(trk, opts) {
      this.trk = trk; this.opts = opts; this.L = trk.L; this.W = trk.W;
      this.rng = makeRng(opts.seed != null ? opts.seed : (Math.random() * 1e9) | 0);
      this.difficulty = opts.difficulty == null ? 1 : opts.difficulty;
      this.combat = opts.mode !== 'tt' && opts.combat !== false;
      this.laps = opts.laps || 3;
      this.phase = 'countdown'; this.countdown = 3.5; this.elapsed = 0; this.events = [];
      this.shots = []; this.traps = []; this.pickups = trk.pickups.map(p => ({ ...p, cool: 0 }));
      this.gasAt = null; this.bestLap = Infinity; this.ghost = []; this.ghostClock = 0;
      const field = opts.mode === 'tt' ? [opts.field[0]] : opts.field, slots = [2, 0, 1, 3, 4, 5, 6, 7];
      this.racers = field.map((idx, i) => {
        const k = opts.mode === 'tt' ? 0 : slots[i];
        return this.makeRacer(idx, -7 - Math.floor(k / 2) * 6, k % 2 ? 4.3 : -4.3, i !== 0);
      });
      this.player = this.racers[0];
      this.racers.forEach(r => this.pose(r));
    }
    makeRacer(idx, s, o, ai) {
      const def = DK.ROSTER[idx], cfg = LEVELS[this.difficulty], fx = DK.statEffects(def), { range } = this.rng;
      return { idx, def, fx, trait: def.trait, s, o, y: this.trk.surfaceAt(s, o), vy: 0, air: false, airTime: 0, heading: 0, speed: 0, ai,
        base: cfg.base + range(-cfg.spread / 2, cfg.spread / 2), lane: o, change: range(0.05, 0.4), launchDelay: range(cfg.launch[0], cfg.launch[1]),
        boost: 65, boosting: 0, drifting: false, driftDir: 0, drift: 0, trick: false, item: null, roulette: 0, itemWait: 0, padCD: 0,
        hit: 0, stun: 0, spin: 0, stall: 0, shield: 0, platesUsed: false, slip: false,
        finished: false, time: 0, lap: 1, lapTimes: [], lapStart: 0, fx_: 0, wx: 0, wz: 0, yaw: 0 };
    }
    emit(type, data) { this.events.push(Object.assign({ type }, data)); }
    pose(r) { const p = this.trk.at(r.s); r.wx = p.x + p.rx * r.o; r.wz = p.z + p.rz * r.o; r.yaw = p.yaw - r.heading; return p; }
    aheadDist(a, b) { return mod(b.s - a.s, this.L); }
    nearestAhead(r, max = Infinity) {
      let t = null, d = max;
      for (const x of this.racers) { if (x === r || x.finished) continue; const ds = this.aheadDist(r, x); if (ds > 1 && ds < d && ds < this.L * 0.5) { d = ds; t = x; } }
      return t;
    }
    rank() { return [...this.racers].sort((a, b) => a.finished && b.finished ? a.time - b.time : a.finished ? -1 : b.finished ? 1 : b.s - a.s); }
    positionOf(r) { return this.rank().indexOf(r) + 1; }

    // ---------- Shared vertical motion: hills, ramps and jumps ----------
    vertical(r, dt) {
      const ground = this.trk.surfaceAt(r.s, r.o);
      if (r.air) {
        r.airTime += dt; r.vy -= GRAV * dt; r.y += r.vy * dt;
        if (r.y <= ground) {
          r.air = false; r.y = ground; r.vy = 0;
          if (r.trick) { r.boosting = Math.max(r.boosting, 0.75); r.boost = Math.min(100, r.boost + 8); }
          this.emit('land', { r, trick: r.trick, airTime: r.airTime }); r.trick = false;
        }
        return;
      }
      const follow = (ground - r.y) / dt;
      if (follow < r.vy - GRAV * dt - 0.5 && r.speed > 15) {
        r.air = true; r.airTime = 0; r.trick = false; r.vy -= GRAV * dt; r.y += r.vy * dt;
        if (r.vy > 3) this.emit('jump', { r });
      } else { r.vy = follow; r.y = ground; }
    }
    slipstream(r) {
      for (const x of this.racers) { if (x === r) continue; const d = this.aheadDist(r, x); if (d > 3 && d < 25 && Math.abs(x.o - r.o) < 3) return true; }
      return false;
    }
    tickTimers(r, dt) {
      r.stun = Math.max(0, r.stun - dt); r.shield = Math.max(0, r.shield - dt); r.spin = Math.max(0, r.spin - dt);
      r.stall = Math.max(0, r.stall - dt); r.hit = Math.max(0, r.hit - dt); r.padCD = Math.max(0, r.padCD - dt);
      r.roulette = Math.max(0, r.roulette - dt);
    }

    // ---------- Player driving ----------
    stepPlayer(r, dt, inp) {
      const trk = this.trk, W = this.W, fx = r.fx, p = trk.at(r.s), k = p.k;
      this.tickTimers(r, dt);
      const zone = r.air ? null : trk.zoneAt(r.s, r.o), off = !r.air && Math.abs(r.o) > W - 0.1;
      const tarSlow = zone === 'tar' && r.trait !== 'armour', ice = zone === 'ice';
      const steer = clamp(inp.steer || 0, -1, 1);
      const nitro = inp.nitro && r.boost > 0.5 && inp.gas && r.speed > 6 && !off && !r.air && r.stall <= 0;
      if (nitro) { r.boost = Math.max(0, r.boost - 32 * dt); r.boosting = Math.max(r.boosting, 0.13); }
      else r.boost = Math.min(100, r.boost + 2.7 * dt * (r.trait === 'echo' ? 1.25 : 1));
      // Drifting: hold Drift while steering. Charge builds a mini-turbo in three tiers; releasing pays it out.
      if (!r.drifting && inp.drift && Math.abs(steer) > 0.3 && r.speed > 19 && !r.air && r.stun <= 0 && !off) {
        r.drifting = true; r.driftDir = sign(steer); r.drift = 0; this.emit('driftStart', { r });
      }
      if (r.air && inp.driftEdge && !r.trick && r.airTime > 0.04) { r.trick = true; this.emit('trick', { r }); }
      if (r.drifting) {
        if (!inp.drift || r.speed < 15 || r.stun > 0 || off || r.air) {
          const tier = r.drift >= DRIFT_TIERS[2] ? 3 : r.drift >= DRIFT_TIERS[1] ? 2 : r.drift >= DRIFT_TIERS[0] ? 1 : 0;
          if (tier && !r.air && r.stun <= 0) { r.boosting = Math.max(r.boosting, DRIFT_BOOST[tier - 1]); r.boost = Math.min(100, r.boost + tier * 6); this.emit('driftBoost', { r, tier }); }
          r.drifting = false; r.drift = 0;
        } else r.drift += dt * (r.trait === 'feet' ? 1.3 : 1) * (sign(steer) === r.driftDir ? 1.15 : 0.8);
      }
      r.slip = r.trait === 'sail' && this.slipstream(r);
      // Speed. Acceleration stops at the limit; anything above it (boosts) eases back down.
      let top = TOP * fx.top * (r.slip ? 1.06 : 1);
      if (r.boosting > 0) top = BOOST_TOP * (1 + (fx.top - 1) * 0.5);
      if (r.stun > 0) top = 27; else if (off || tarSlow) top = Math.min(top, 30);
      if (!r.air) {
        if (inp.gas && r.stall <= 0) {
          if (r.speed < 0) r.speed += 30 * dt;
          else if (r.speed < top) r.speed = Math.min(top, r.speed + dt * (19 * fx.accel * (1 + (r.slip ? 0.15 : 0)) * (1 - 0.51 * r.speed / top) + (r.boosting > 0 ? 24 : 0)));
        }
        if (inp.brake) r.speed -= dt * (r.speed > 1 ? 37 : 12);
        if (!inp.gas && !inp.brake) r.speed *= Math.exp(-dt * 0.8);
        if (r.drifting) r.speed -= dt * 2.7;
        if ((off || tarSlow) && r.speed > 30) r.speed -= dt * 31;
        r.speed -= GRAV * 0.5 * p.slope * dt;
      }
      if (r.speed > top) r.speed = mix(r.speed, top, Math.min(1, dt * 2.4));
      r.speed = clamp(r.speed, -12, MAX_SPEED);
      // Steering is relative to the road. Corners push you outward harder the faster you go; a drift cancels most of that.
      const v = Math.abs(r.speed), grip = clamp(v / 13, 0.17, 1) * (ice ? 0.45 : 1);
      const pullK = (0.2 + 1.0 * (v / TOP) ** 2) * (ice ? 1.35 : 1);
      let target = r.heading, rate = 0, pull = 0;
      if (!r.air) {
        if (r.drifting) { target = r.driftDir * 0.1 + steer * 0.3; rate = 3.2 * (ice ? 0.6 : 1); pull = 0.12; }
        else { target = steer * 0.55 * (r.speed < 0 ? -1 : 1); rate = 4.7 * grip; pull = 1; }
      }
      r.heading = mix(r.heading, target, 1 - Math.exp(-dt * rate));
      const ds = Math.cos(r.heading) * r.speed * dt / clamp(1 + k * r.o, 0.85, 1.2);
      r.o += Math.sin(r.heading) * r.speed * dt;
      r.s += ds;
      r.heading = clamp(r.heading + k * ds * pullK * pull, -1.15, 1.15);
      if (Math.abs(r.o) > W + 6.2) {
        r.o = sign(r.o) * (W + 6.2); r.speed *= Math.exp(-dt * 4.3); r.heading *= 0.45;
        if (r.hit <= 0) { r.hit = 0.35; this.emit('wall', { r }); }
      }
      r.s = Math.max(-35, r.s);
      r.boosting = Math.max(0, r.boosting - dt);
      this.vertical(r, dt);
      this.pose(r);
    }

    // ---------- Rival driving ----------
    stepAI(r, dt) {
      const trk = this.trk, cfg = LEVELS[this.difficulty], W = this.W, sc = W / 12.8, fx = r.fx;
      this.tickTimers(r, dt);
      r.change -= dt; r.itemWait -= dt; r.boosting = Math.max(0, r.boosting - dt);
      if (r.launchDelay > 0 && !r.finished) { r.launchDelay -= dt; this.vertical(r, dt); this.pose(r); return; }
      const p = trk.at(r.s), look = Math.max(20, r.speed * 0.65), curve = wrap(trk.at(r.s + look).yaw - p.yaw);
      if (r.change <= 0 && !r.finished) {
        r.change = cfg.think + this.rng.range(0, 0.09);
        const line = clamp(-curve * 17, -8, 8) * sc, lanes = [-8, -7, -4, 0, 4, 7, 8].map(x => x * sc).concat([r.o, line]);
        let best = -Infinity;
        for (const lane of lanes) {
          let score = -Math.abs(lane - line) * 0.38 - Math.abs(lane - r.o) * 0.14;
          for (const x of this.racers) {
            if (x === r || x.finished) continue;
            const d = this.aheadDist(r, x);
            if (d < 35 && Math.abs(lane - x.o) < 3.5) score -= (1 - d / 35) * (x.speed < r.speed + 3 ? 13 : 6);
            if (d > this.L - 8 && Math.abs(lane - x.o) < 2.5) score -= 3;
          }
          for (const pad of trk.pads) { const d = mod(pad.s - r.s, this.L); if (d < 65 && d > 3 && Math.abs(lane - pad.o) < 4.5) score += 5 * (1 - d / 80); }
          if (this.combat && !r.item) for (const box of this.pickups) { const d = mod(box.s - r.s, this.L); if (box.cool <= d / Math.max(r.speed, 20) && d < 72 && d > 3 && Math.abs(lane - box.o) < 2) score += 8 * (1 - d / 100); }
          if (this.combat) for (const t of this.traps) { const d = mod(t.s - r.s, this.L); if (d < 48 && Math.abs(lane - t.o) < 3 && t.owner !== r) score -= 20 * (1 - d / 60); }
          for (const z of trk.zones) {
            if (z.type === 'tar' && r.trait === 'armour') continue;
            const d = mod(z.s0 - r.s, this.L);
            if ((d < 60 || (mod(r.s, this.L) >= z.s0 && mod(r.s, this.L) <= z.s1)) && lane >= z.o0 - 1.5 && lane <= z.o1 + 1.5) score -= z.type === 'tar' ? 14 : 6;
          }
          score += this.rng.range(0, 0.26);
          if (score > best) { best = score; r.lane = lane; }
        }
        if (this.combat && r.item && r.itemWait <= 0) {
          const target = this.nearestAhead(r, 210), behind = this.racers.some(x => x !== r && !x.finished && this.aheadDist(x, r) < 25 && Math.abs(x.o - r.o) < 5), threat = this.shots.some(b => b.target === r);
          if ((r.item === 'boost' && Math.abs(curve) < 0.32 && r.boosting <= 0) || (r.item === 'trilobite' && target) || (r.item === 'tar' && (behind || r.itemWait < -7)) ||
              (r.item === 'shield' && (threat || r === this.rank()[0] || r.itemWait < -8)) || (r.item === 'shock' && this.racers.some(x => x !== r && !x.finished && trk.circ(r.s, x.s) < 17 && Math.abs(x.o - r.o) < 9)))
            this.useItem(r);
        }
        if (r.boost > 55 && r.boosting <= 0 && Math.abs(curve) < 0.23 && r.speed > 30 && r.stun <= 0) { r.boost -= 45; r.boosting = cfg.nitro; }
      }
      r.boost = Math.min(100, r.boost + 2.5 * dt * (r.trait === 'echo' ? 1.25 : 1));
      r.slip = r.trait === 'sail' && this.slipstream(r);
      const zone = r.air ? null : trk.zoneAt(r.s, r.o);
      let target = r.base * fx.top + (r.boosting > 0 ? 12 : 0) + (r.slip ? 3 : 0) - Math.abs(curve) * cfg.turn;
      if (r.stun > 0) target = Math.min(target, 24);
      if (zone === 'tar' && r.trait !== 'armour') target = Math.min(target, 30);
      if (zone === 'ice') target *= 0.95;
      if (r.finished) target *= 0.68;
      if (!r.air) {
        if (r.speed < target && r.stun <= 0) r.speed = Math.min(target, r.speed + dt * (19 * fx.accel * (1 - 0.51 * clamp(r.speed / TOP, 0, 1)) + (r.boosting > 0 ? 24 : 0)));
        else r.speed = mix(r.speed, target, 1 - Math.exp(-dt * (r.stun > 0 ? 3 : 1.05)));
        r.speed -= GRAV * 0.5 * p.slope * dt;
      }
      const old = r.o;
      r.o = mix(r.o, r.lane, 1 - Math.exp(-dt * (this.difficulty === 0 ? 1.0 : 1.7) * (zone === 'ice' ? 0.6 : 1)));
      r.heading = clamp(Math.atan2((r.o - old) / Math.max(dt, 0.001), Math.max(r.speed, 1)), -0.43, 0.43);
      r.s += r.speed * dt * Math.cos(r.heading) / clamp(1 + p.k * r.o, 0.85, 1.2);
      this.vertical(r, dt);
      this.pose(r);
    }

    // ---------- Items ----------
    award(r) {
      const rank = this.rank().indexOf(r);
      const bag = rank < 2 ? ['tar', 'tar', 'shield', 'shield', 'boost', 'shock', 'trilobite'] : rank < 5 ? ['trilobite', 'trilobite', 'boost', 'boost', 'shield', 'tar', 'shock'] : ['boost', 'boost', 'boost', 'trilobite', 'trilobite', 'shock', 'shield'];
      r.item = this.rng.pick(bag); r.itemWait = this.rng.range(0.5, 1.15);
      if (!r.ai) r.roulette = 0.8;
      this.emit('pickup', { r });
    }
    useItem(r) {
      if (!this.combat || !r.item || r.finished || r.roulette > 0) return false;
      const type = r.item, target = type === 'trilobite' ? this.nearestAhead(r, 320) : null;
      if (type === 'trilobite' && !target) { this.emit('noTarget', { r }); return false; }
      r.item = null;
      if (type === 'boost') { r.boosting = Math.max(r.boosting, 2.3); r.boost = Math.min(100, r.boost + 35); }
      else if (type === 'trilobite') this.shots.push({ s: r.s + 3, o: r.o, owner: r, target, life: 7.5, speed: Math.max(71, r.speed + 22) });
      else if (type === 'tar') this.traps.push({ s: r.s - 5, o: r.o, owner: r, life: 18, arm: 0.45 });
      else if (type === 'shield') r.shield = 9;
      else if (type === 'shock') {
        const reach = r.trait === 'roar' ? 1.5 : 1;
        r.boosting = Math.max(r.boosting, 0.9);
        for (const x of this.racers) if (x !== r && !x.finished && this.trk.circ(r.s, x.s) < 20 * reach && Math.abs(r.o - x.o) < 10 * reach) this.strike(x, r, 0.8, 'shock');
      }
      this.emit('useItem', { r, item: type });
      return true;
    }
    strike(r, owner, strength, kind) {
      if (r.finished || r.stun > 0.1) return false;
      if (r.shield > 0) { r.shield = 0; this.emit('block', { r, by: 'shield' }); return false; }
      if (kind === 'trilobite' && r.trait === 'plates' && !r.platesUsed) { r.platesUsed = true; this.emit('block', { r, by: 'plates' }); return false; }
      if (kind === 'tar' && r.trait === 'armour') { this.emit('block', { r, by: 'armour' }); return false; }
      r.stun = 1.45 * strength * r.fx.recover * (r.trait === 'armour' ? 0.6 : 1);
      r.spin = 0.75; r.speed *= 0.49; r.boosting = 0; r.drifting = false; r.drift = 0; r.hit = 0.4;
      this.emit('hit', { r, owner, kind });
      return true;
    }
    tickWeapons(dt) {
      for (const b of this.shots) {
        b.life -= dt;
        if (b.target.finished) { b.life = 0; continue; }
        const d = this.aheadDist(b, b.target);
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
          if (this.trk.circ(r.s, t.s) < 2.8 && Math.abs(r.o - t.o) < 2.7) { this.strike(r, t.owner, 0.85, 'tar'); t.life = 0; break; }
        }
      }
      this.traps = this.traps.filter(t => t.life > 0);
    }

    // ---------- Pads, pickups and kart-to-kart bumps ----------
    interactions(dt) {
      const trk = this.trk;
      if (this.combat) {
        for (const p of this.pickups) {
          p.cool = Math.max(0, p.cool - dt);
          if (p.cool > 0) continue;
          for (const r of this.racers) { if (r.finished || r.item || r.air) continue; if (trk.circ(r.s, p.s) < 3.1 && Math.abs(r.o - p.o) < 2.7) { p.cool = 4.5; this.award(r); break; } }
        }
        this.tickWeapons(dt);
      }
      for (const r of this.racers) {
        if (r.finished || r.air) continue;
        if (r.padCD <= 0 && trk.pads.some(p => trk.circ(r.s, p.s) < 3.2 && Math.abs(r.o - p.o) < 5)) {
          r.padCD = 2; r.boosting = Math.max(r.boosting, 1.35); r.boost = Math.min(100, r.boost + 15); this.emit('pad', { r });
        }
      }
      const rs = this.racers;
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j];
        if (a.finished || b.finished || a.hit > 0 || b.hit > 0 || trk.circ(a.s, b.s) > 2.8 || Math.abs(a.o - b.o) > 2.5 || Math.abs(a.y - b.y) > 1.5) continue;
        const d = a.o >= b.o ? 1 : -1, wa = a.fx.weight, wb = b.fx.weight;
        let pa = 1.5 * wb / (wa + wb), pb = 1.5 * wa / (wa + wb);
        if (a.trait === 'horns') pb *= 2; if (b.trait === 'horns') pa *= 2;
        a.o = clamp(a.o + d * pa, -this.W - 5, this.W + 5); b.o = clamp(b.o - d * pb, -this.W - 5, this.W + 5);
        if (a.trait !== 'horns') a.speed *= 0.95; if (b.trait !== 'horns') b.speed *= 0.95;
        const aBehind = this.aheadDist(a, b) < this.L / 2;
        if (a.trait === 'headbutt' && aBehind) { const st = Math.min(15, b.boost); b.boost -= st; a.boost = Math.min(100, a.boost + st); }
        if (b.trait === 'headbutt' && !aBehind) { const st = Math.min(15, a.boost); a.boost -= st; b.boost = Math.min(100, b.boost + st); }
        a.hit = b.hit = 0.25; this.pose(a); this.pose(b);
        this.emit('bump', { a, b });
      }
    }

    finishRacer(r) {
      r.finished = true; r.time = this.elapsed; r.base = TOP * 0.85; r.lane = r.o; r.drifting = false;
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
        if (this.countdown <= 0.5) {
          this.phase = 'race'; this.elapsed = 0;
          const p = this.player;
          if (this.gasAt !== null && this.gasAt <= 1.2) { p.boosting = 0.45; p.speed = 10; this.emit('rocket', { r: p }); }
          else if (this.gasAt !== null && this.gasAt > 1.7) { p.stall = 0.8; this.emit('stall', { r: p }); }
          this.emit('go', {});
        }
        return;
      }
      if (this.phase !== 'race') return;
      this.elapsed += dt;
      const p = this.player, oldS = p.s;
      for (const r of this.racers) { if (r === p && !p.finished) this.stepPlayer(r, dt, inp); else this.stepAI(r, dt); }
      if (inp.item && !p.finished) this.useItem(p);
      this.interactions(dt);
      if (oldS < 0 && p.s >= 0 && p.lap === 1 && !p.lapTimes.length) p.lapStart = this.elapsed;
      for (const r of this.racers) {
        if (r.finished) continue;
        const lap = Math.floor(Math.max(0, r.s) / this.L) + 1;
        if (lap > r.lap) {
          const t = this.elapsed - r.lapStart;
          r.lapTimes.push(t); r.lapStart = this.elapsed; r.lap = lap; r.platesUsed = false;
          if (r === p) { this.bestLap = Math.min(this.bestLap, t); if (lap <= this.laps) this.emit('lap', { r, lap }); }
        }
        if (r.s >= this.L * this.laps) this.finishRacer(r);
      }
      if (this.opts.mode === 'tt' && !p.finished) {
        this.ghostClock += dt;
        if (this.ghostClock >= 0.1) { this.ghostClock -= 0.1; this.ghost.push([+p.s.toFixed(2), +p.o.toFixed(2), +p.heading.toFixed(3), +p.y.toFixed(2)]); }
      }
    }
    // After the player finishes, run the rest of the field to the line so results show real times.
    fastForward(maxSeconds = 240) {
      const dt = 1 / 60;
      for (let t = 0; t < maxSeconds && this.racers.some(r => !r.finished); t += dt) {
        this.elapsed += dt;
        for (const r of this.racers) {
          if (r.finished) continue;
          this.stepAI(r, dt);
          if (r.s >= this.L * this.laps) this.finishRacer(r);
        }
      }
      this.events = this.events.filter(e => e.type !== 'finish');
    }
  }

  DK.Race = Race;
  DK.race = { TOP, BOOST_TOP, LEVELS, ITEMS, DRIFT_TIERS };
})(window.DK = window.DK || {});
