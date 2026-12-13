// Dino-Kart Racer 2 balance check: an autopilot that drives the player's kart with the rivals' own
// driving brain (pursuit steering, corner braking), at a chosen skill. It is a good but not perfect
// driver, so treat its results as comparisons between builds and difficulty levels, not human times.
(function (DK) {
  'use strict';
  DK.autopilot = function (race, opts, dt = 1 / 90) {
    const skill = { corner: opts.corner || 1, drift: opts.drift ? 1 : 0, turbo: opts.turbo != null ? opts.turbo : (opts.drift ? 0.7 : 0),
      nitro: opts.nitro ? 1 : 0, think: 0.25, noise: opts.noise || 0, primal: opts.items ? 1 : 0, top: 1 };
    const inp = race.aiInput(race.player, dt, skill);
    if (!opts.items) inp.item = false;
    if (opts.digital) inp.steer = Math.abs(inp.steer) > 0.25 ? Math.sign(inp.steer) : 0;
    return inp;
  };
})(window.DK = window.DK || {});
