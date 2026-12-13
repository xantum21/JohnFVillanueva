// Dino-Kart Racer 2: the eight racers, their stats (1-5, each totals 10), signature traits and paint jobs.
(function (DK) {
  'use strict';
  DK.ROSTER = [
    { id: 'rex', name: 'Rex', species: 'Tyrannosaurus rex', cls: 'All-rounder', spd: 3, acc: 3, wgt: 4, trait: 'roar', traitName: 'Roar', traitText: 'Fossil Shockwave reaches 50% farther.', skin: '#57c66f', kart: '#f0af46', accent: '#ffe8a0', primalName: 'Primal Roar', primalText: 'Stuns every rival within 35 m and gives Rex a burst of speed.', price: 0 },
    { id: 'frost', name: 'Frost', species: 'Triceratops', cls: 'Heavyweight', spd: 4, acc: 1, wgt: 5, trait: 'horns', traitName: 'Horn charge', traitText: 'Bumps push rivals twice as far, and cost Frost no speed.', skin: '#79baf2', kart: '#326a9f', accent: '#b8f5fc', primalName: 'Stampede', primalText: 'A 2.5-second unstoppable charge that knocks rivals spinning.', price: 0 },
    { id: 'spike', name: 'Spike', species: 'Stegosaurus', cls: 'Defender', spd: 2, acc: 4, wgt: 4, trait: 'plates', traitName: 'Back plates', traitText: 'Blocks the first trilobite that reaches Spike each lap.', skin: '#a48bde', kart: '#7849aa', accent: '#f3b7f7', primalName: 'Thagomizer', primalText: 'Six seconds of spikes: rivals who touch Spike spin out, and items bounce off.', price: 0 },
    { id: 'ember', name: 'Ember', species: 'Spinosaurus', cls: 'Speedster', spd: 5, acc: 2, wgt: 3, trait: 'sail', traitName: 'Sail draft', traitText: 'Extra speed while tailing close behind a rival.', skin: '#ef7947', kart: '#b94038', accent: '#ffb347', primalName: 'Sail Surge', primalText: 'A three-second surge at 25% extra speed.', price: 0 },
    { id: 'tango', name: 'Tango', species: 'Velociraptor', cls: 'Lightweight', spd: 4, acc: 5, wgt: 1, trait: 'feet', traitName: 'Quick feet', traitText: 'Drifts charge 30% faster.', skin: '#f1ba61', kart: '#cb6b39', accent: '#f9e5b1', primalName: 'Pounce', primalText: 'A huge leap forward with a speed burst, clearing traps and hazards.', price: 150 },
    { id: 'moss', name: 'Moss', species: 'Ankylosaurus', cls: 'Tank', spd: 2, acc: 3, wgt: 5, trait: 'armour', traitName: 'Armour', traitText: 'Recovers from hits 40% faster, and tar can’t slow it.', skin: '#96ac54', kart: '#407b58', accent: '#d5ed7e', primalName: 'Fortress', primalText: 'Six seconds of armour: immune to items and hazards, and bumps send rivals flying.', price: 150 },
    { id: 'echo', name: 'Echo', species: 'Parasaurolophus', cls: 'Technician', spd: 3, acc: 5, wgt: 2, trait: 'echo', traitName: 'Echo call', traitText: 'Nitro refills 25% faster.', skin: '#43c9be', kart: '#24777d', accent: '#a8ffec', primalName: 'Echo Blast', primalText: 'A sonic blast that stuns every rival in the 60 m ahead.', price: 150 },
    { id: 'pebble', name: 'Pebble', species: 'Pachycephalosaurus', cls: 'Bruiser', spd: 3, acc: 4, wgt: 3, trait: 'headbutt', traitName: 'Headbutt', traitText: 'Bumping a rival from behind steals some of their nitro.', skin: '#bd9a83', kart: '#765a54', accent: '#f0cbac', primalName: 'Skull Rush', primalText: 'A two-second dash; the first rival hit spins out and drops their item.', price: 150 }
  ];

  // Paint 0 is each racer's own colours and is always owned. The rest cost amber.
  DK.PAINTS = [
    { name: 'Classic', price: 0 },
    { name: 'Midnight', price: 40, kart: '#22303c', accent: '#7fe3ff' },
    { name: 'Sunburst', price: 40, kart: '#ffb627', accent: '#ff5e3a' },
    { name: 'Fossil', price: 40, kart: '#e6d9bb', accent: '#8a6a4a', skin: '#d8c9a4' }
  ];

  DK.colorsFor = (racer, paintIndex) => {
    const p = DK.PAINTS[paintIndex] || DK.PAINTS[0];
    return { skin: p.skin || racer.skin, kart: p.kart || racer.kart, accent: p.accent || racer.accent };
  };

  // Stats change things by small amounts so driving skill still decides races.
  DK.statEffects = r => ({
    top: 1 + (r.spd - 3) * 0.011,
    accel: 1 + (r.acc - 3) * 0.08,
    recover: 1 - (r.acc - 3) * 0.05,
    weight: r.wgt
  });
})(window.DK = window.DK || {});
