// Dino-Kart Racer 2: track definitions. Fractions (at, from, to, pads, items, ramps) are shares of one lap.
// Music indices point at the soundtrack list in audio.js; add a new song there and list it here.
(function (DK) {
  'use strict';
  DK.TRACKS = [
    {
      id: 'island', hazards: [{ type: 'herd', at: 0.62, period: 9, dur: 3.4 }], cuts: [{ at: 360 / 2009, len: 210, side: -1, letter: 2 }], name: 'Island Circuit', label: 'ISLAND CIRCUIT', theme: 'island', seed: 927154, price: 0,
      blurb: 'Jungle bends, fossil cliffs and a smoking volcano.',
      anchors: [[0, -238], [-5, -125], [-78, -42], [-172, -12], [-237, 62], [-208, 158], [-104, 213], [-12, 174], [58, 96], [137, 120], [232, 204], [335, 181], [370, 83], [301, 8], [213, -34], [174, -116], [228, -207], [155, -299], [65, -315]],
      hills: [{ at: 0.23, h: 3.5, w: 60 }, { at: 0.46, h: 8, w: 95 }, { at: 0.68, h: 6, w: 70 }, { at: 0.83, h: 2.5, w: 45 }],
      ramps: [0.87],
      letters: [{ at: 0.2, o: -10 }, { at: 0.45, o: 10.5 }, { at: 0.66, o: -10.5 }, { at: 0.885, o: 0, h: 5.5 }],
      sectors: [{ until: 0.18, name: 'Fossil Coast' }, { until: 0.38, name: 'Raptor Jungle' }, { until: 0.58, name: 'Sunstone Ridge' }, { until: 0.78, name: 'Amber Highlands' }, { until: 1, name: 'Caldera Run' }],
      fog: '#9dcac5', water: '#428fa1', music: [2, 3]
    },
    {
      id: 'tar', hazards: [{ type: 'geyser', period: 6, spots: [{ at: 0.3, o: -5.5 }, { at: 0.315, o: 4.5 }, { at: 0.64, o: 0 }, { at: 0.66, o: -6.5 }] }], cuts: [{ at: 155 / 1917, len: 210, side: 1, letter: 2 }], name: 'Tar Pits', label: 'TAR PITS', theme: 'tar', seed: 51123, price: 0,
      blurb: 'Bubbling tar, old bones and sticky puddles on the racing line.',
      anchors: [[0, -200], [0, -90], [-50, -10], [-150, 0], [-230, -60], [-310, -10], [-300, 100], [-210, 160], [-110, 130], [-30, 190], [70, 240], [180, 220], [230, 130], [170, 60], [200, -30], [260, -110], [210, -210], [110, -250]],
      hills: [{ at: 0.3, h: 3, w: 60 }, { at: 0.62, h: 4.5, w: 80 }],
      ramps: [0.48],
      letters: [{ at: 0.15, o: 10 }, { at: 0.415, o: -10 }, { at: 0.49, o: 0, h: 5.5 }, { at: 0.8, o: -10.5 }],
      zones: [{ from: 0.2, to: 0.23, o0: -13, o1: -3, type: 'tar' }, { from: 0.4, to: 0.43, o0: 3, o1: 13, type: 'tar' }, { from: 0.74, to: 0.765, o0: -6, o1: 6, type: 'tar' }],
      sectors: [{ until: 0.25, name: 'Bone Yard' }, { until: 0.5, name: 'Bubbling Bend' }, { until: 0.75, name: 'Mammoth Ridge' }, { until: 1, name: 'Sinkhole Straight' }],
      fog: '#c9a77e', water: '#2c2228', music: [3, 2]
    },
    {
      id: 'glacier', hazards: [{ type: 'snowball', at: 0.52, period: 8, dur: 2.8 }], cuts: [{ at: 685 / 2375, len: 210, side: 1, letter: 2 }], name: 'Glacier Pass', label: 'GLACIER PASS', theme: 'ice', seed: 3317, price: 120,
      blurb: 'Fast sweepers over snow, with slick ice patches in the bends.',
      anchors: [[-60, -320], [60, -320], [170, -290], [260, -210], [320, -100], [330, 20], [270, 110], [170, 130], [100, 60], [60, -40], [-10, -100], [-80, -60], [-110, 40], [-60, 140], [-120, 230], [-230, 240], [-310, 160], [-320, 40], [-290, -80], [-250, -200], [-170, -290]],
      hills: [{ at: 0.2, h: 5, w: 80 }, { at: 0.47, h: 10, w: 120 }, { at: 0.78, h: 4, w: 60 }],
      ramps: [0.12, 0.83],
      letters: [{ at: 0.135, o: 0, h: 5.5 }, { at: 0.4, o: 10.5 }, { at: 0.575, o: 9 }, { at: 0.9, o: -10.5 }],
      zones: [{ from: 0.17, to: 0.21, o0: -13, o1: 2, type: 'ice' }, { from: 0.55, to: 0.6, o0: -2, o1: 13, type: 'ice' }, { from: 0.69, to: 0.72, o0: -13, o1: 13, type: 'ice' }],
      sectors: [{ until: 0.22, name: 'Frostbite Esses' }, { until: 0.5, name: 'Mammoth Pass' }, { until: 0.75, name: 'Icefall Ridge' }, { until: 1, name: 'Snowdrift Run' }],
      fog: '#cfe3ee', water: '#8fb9cf', music: [2, 3]
    },
    {
      id: 'volcano', hazards: [{ type: 'bombs', from: 0.37, to: 0.46, every: 1.4 }], cuts: [{ at: 125 / 2051, len: 210, side: -1, letter: 2 }], name: 'Volcano Core', label: 'VOLCANO CORE', theme: 'lava', seed: 77001, price: 200,
      blurb: 'Tight hairpins and big jumps inside the caldera.',
      anchors: [[-200, -120], [-200, -10], [-170, 80], [-90, 120], [-20, 70], [-40, -20], [20, -90], [100, -60], [130, 30], [90, 110], [150, 170], [240, 140], [270, 40], [250, -60], [200, -150], [230, -240], [150, -300], [40, -280], [-40, -220], [-110, -260], [-190, -230]],
      hills: [{ at: 0.18, h: 4, w: 50 }, { at: 0.5, h: 6, w: 70 }, { at: 0.8, h: 3, w: 40 }],
      ramps: [0.55, 0.75],
      letters: [{ at: 0.2, o: 10 }, { at: 0.41, o: -10.5 }, { at: 0.565, o: 0, h: 5.5 }, { at: 0.84, o: 10.5 }],
      // Lava beyond the road edge: run wide here and a pterodactyl has to fish you out.
      zones: [{ from: 0.36, to: 0.47, o0: -19.2, o1: -14.4, type: 'lava' }, { from: 0.36, to: 0.47, o0: 14.4, o1: 19.2, type: 'lava' }, { from: 0.68, to: 0.78, o0: -19.2, o1: -14.4, type: 'lava' }, { from: 0.68, to: 0.78, o0: 14.4, o1: 19.2, type: 'lava' }],
      sectors: [{ until: 0.3, name: 'Magma Chamber' }, { until: 0.6, name: 'Obsidian Hairpins' }, { until: 1, name: 'Eruption Alley' }],
      fog: '#5e3b37', water: '#ff7a2a', music: [3, 2]
    }
  ];
  // Adventure Island: the hub loop for adventure mode, with a portal to each world (see adventure.js).
  DK.HUB = {
    id: 'hub', name: 'Adventure Island', label: 'ADVENTURE ISLAND', theme: 'island', seed: 51177, price: 0, blurb: 'The adventure hub.',
    anchors: [[0, -150], [95, -128], [150, -55], [158, 40], [112, 120], [20, 150], [-80, 140], [-150, 70], [-162, -30], [-110, -118]],
    hills: [{ at: 0.3, h: 3, w: 50 }, { at: 0.72, h: 4, w: 60 }], ramps: [0.5], items: [], pads: [0.18, 0.68], letters: [],
    sectors: [{ until: 1, name: 'Adventure Island' }], fog: '#a6d3cc', water: '#3f8fa3', music: [0, 1],
    portals: [0.1, 0.35, 0.6, 0.85], volcano: [0, 0]
  };
  DK.trackById = id => DK.TRACKS.find(t => t.id === id) || (id === 'hub' ? DK.HUB : DK.TRACKS[0]);
})(window.DK = window.DK || {});
