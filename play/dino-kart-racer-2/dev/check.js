// Dino-Kart Racer 2 balance check. Runs whole races with the autopilot (no graphics) and prints a table.
// Open dev/check.html after changing speeds, tracks or stats, and compare with the previous numbers.
// Targets for 2.0: Classic is winnable without drifting; Expert needs drift turbos to win; Extinction rarely loses its podium.
(function (DK) {
  'use strict';
  const STYLES = [
    ['Grip only (no drifts, nitro or items)', { digital: true }],
    ['Drifts, half the turbo taps hit', { nitro: true, drift: true, turbo: 0.55, digital: true }],
    ['Drifts, nearly every turbo tap hits', { nitro: true, drift: true, turbo: 0.9, digital: true }]
  ];
  const out = document.getElementById('out'), status = document.getElementById('status');
  function run(trackId, difficulty, opts, racerIdx, seed, combat) {
    const trk = DK.buildTrack(DK.trackById(trackId), false);
    const field = [racerIdx, ...DK.ROSTER.map((_, i) => i).filter(i => i !== racerIdx)];
    const race = new DK.Race(trk, { mode: 'race', difficulty, combat: !!combat, laps: 3, field, seed });
    for (let i = 0; i < 90 * 400 && !race.player.finished; i++) { race.step(1 / 90, race.phase === 'race' ? DK.autopilot(race, opts, 1 / 90) : {}); race.events.length = 0; }
    race.fastForward();
    const rank = race.rank(), pos = rank.indexOf(race.player) + 1;
    return { pos, time: race.player.time, gap: pos === 1 ? rank[1].time - race.player.time : race.player.time - rank[0].time };
  }
  const jobs = [];
  for (const t of DK.TRACKS) for (let d = 0; d < 3; d++) for (const [label, opts] of STYLES) jobs.push({ kind: 'level', t, d, label, opts });
  DK.ROSTER.forEach((r, i) => jobs.push({ kind: 'racer', r, i }));
  const rows = [], racerRows = [];
  function next() {
    const job = jobs.shift();
    if (!job) { status.textContent = 'Done.'; return; }
    status.textContent = `Running… ${jobs.length} left`;
    if (job.kind === 'level') {
      const rs = [1, 2].map(s => run(job.t.id, job.d, job.opts, 0, s * 7919));
      rows.push(`<tr><td>${job.t.name}</td><td>${DK.race.LEVELS[job.d].name}</td><td>${job.label}</td><td>${rs.map(r => r.pos).join(', ')}</td><td>${rs.map(r => (r.pos === 1 ? 'won by ' : 'behind by ') + r.gap.toFixed(1) + ' s').join(', ')}</td></tr>`);
    } else {
      const a = run('island', 1, STYLES[2][1], job.i, 7919), b = run('island', 1, { ...STYLES[2][1], items: true }, job.i, 7919, true);
      racerRows.push(`<tr><td>${job.r.name}</td><td>${job.r.species}</td><td>${job.r.spd} / ${job.r.acc} / ${job.r.wgt}</td><td>${DK.util.timeText(a.time)}</td><td>${DK.util.timeText(b.time)}</td></tr>`);
    }
    out.innerHTML = `<h2>Finishing positions by difficulty (player: Rex, power-ups off, two seeds)</h2><table><tr><th>Track</th><th>Rivals</th><th>Autopilot style</th><th>Position</th><th>Gap</th></tr>${rows.join('')}</table>
      <h2>Each racer on Island Circuit, Expert, drifts with turbo taps</h2><table><tr><th>Racer</th><th>Species</th><th>Speed / Accel / Weight</th><th>Pure racing</th><th>With power-ups</th></tr>${racerRows.join('')}</table>`;
    setTimeout(next, 0);
  }
  document.getElementById('go').onclick = () => { document.getElementById('go').disabled = true; next(); };
})(window.DK = window.DK || {});
