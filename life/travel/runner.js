/* John faces +X. Keep the outer group free for the globe's position and heading. */
// Use the same chapter boundaries and titles as the sprite map.
const globeLooks = {
  // scale, head proportion, jacket
  board:[.81,1.14,0xffb718], dragon:[.82,1.12,0x854125],
  gold:[.89,1.08,0x393398], ninja:[.91,1.04,0x252739],
  cycle:[.94,1,0x153458], mecha:[.96,.96,0x183063],
  car:[.98,.92,0x722e79], ship:[1,.89,0x173b53]
};
function travelEra(year) {
  const era=mapEra(year);
  const [size,head,coat]=globeLooks[era.id];
  return {...era,size,head,coat};
}

function createRunner(THREE,era) {
  const board=era.id==='board', flight=era.id==='gold', city=era.id==='ship';
  const dash=era.id==='ninja';
  const root = new THREE.Group();
  const { PI, sin, cos, abs, sign, acos, atan2 } = Math;
  const tau = 2 * PI;
  const ink = 0x171827, hair = flight ? 0xffb600 : 0x211e26, shine = flight ? 0xfff08c : 0x39323a;
  const skin = 0xd7986b, cheek = 0xce7953, cream = 0xfff6df;
  const pine = 0x075354, teal = era.coat, mint = 0x62e1bd;
  const orange = city ? 0x96342e : 0xff682a, gold = city ? cream : 0xffbe50;
  const navy = 0x233554, denim = 0x354b6d;

  // Combine all the pieces on each joint into one vertex-colored mesh.
  const parts = new Map();
  function joint(parent, x = 0, y = 0, z = 0) {
    const group = new THREE.Group();
    parent.add(group);
    group.position.set(x, y, z);
    parts.set(group, { xyz: [], normals: [], colors: [], indices: [] });
    return group;
  }
  function add(group, tint, geometry) {
    const { xyz, normals, colors, indices } = parts.get(group);
    const color = new THREE.Color(tint);
    const offset = xyz.length / 3;
    const { position, normal } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      xyz.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      colors.push(color.r, color.g, color.b);
    }
    for (const index of geometry.index.array) indices.push(offset + index);
    geometry.dispose();
  }

  // A signed power below one gives the ellipsoids softly squared edges.
  const pow = (x, p) => sign(x) * abs(x) ** p;
  function solid(group, color, center, radii, power = 1, rotation = [], segments = 12) {
    const g = new THREE.SphereGeometry(1, segments, Math.ceil(segments * .65));
    if (power !== 1) {
      const { position, normal } = g.attributes;
      for (let i = 0; i < position.array.length; i++) {
        const x = position.array[i];
        position.array[i] = pow(x, power);
        normal.array[i] = pow(x, 2 - power);
      }
    }
    g.scale(...radii);
    if (rotation[0]) g.rotateX(rotation[0]);
    if (rotation[1]) g.rotateY(rotation[1]);
    if (rotation[2]) g.rotateZ(rotation[2]);
    g.translate(...center);
    add(group, color, g);
  }
  function line(group, color, width, points, closed = false) {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed);
    add(group, color, new THREE.TubeGeometry(path, points.length * 3, width, 7, closed));
  }

  const hips = joint(root);
  const jacket = joint(hips);
  const neck = joint(jacket, 0, .555);
  const head = joint(neck);
  const eyes = joint(head);
  head.scale.setScalar(era.head);
  if (city) {
    solid(jacket,cream,[.148,.407,0],[.019,.115,.104],.62);
    solid(jacket,0xb8393b,[.17,.373,0],[.018,.121,.035],.62);
    for(const side of [-1,1]) line(jacket,denim,.028,[[.097,.506,side*.143],[.163,.395,side*.082],[.159,.25,0]]);
    line(jacket,0x7e4227,.032,[[-.19,.21,.22],[0,.51,.17],[.18,.32,0],[.12,.12,-.17]]);
  }
  const deck=joint(root);
  if(board) {
    solid(deck,0x242853,[0,-.055,0],[.605,.063,.243],.52);
    solid(deck,0x50fff3,[0,-.062,0],[.619,.024,.251],.56);
    for(const side of [-1,1]){
      solid(deck,0x203359,[side*.36,-.116,0],[.146,.05,.161]);
      solid(deck,0x64fffd,[side*.36,-.149,0],[.131,.025,.141]);
    }
  }
  const scarf=joint(jacket,-.16,.494);
  if(flight || dash){
    const accent=flight ? gold : 0xef142a;
    solid(jacket,accent,[0,.5,0],[.2,.076,.236],.7);
    for(const side of [-1,1]) line(scarf,accent,.048,[[0,0,side*.09],[-.23,.037,side*.135],[-.46,-.024,side*.12],[-.69,side*.08,side*.18]]);
  }
  solid(hips, navy, [0, .015, 0], [.143, .107, .193], .77);
  solid(jacket, teal, [0, .27, 0], [.158, .278, .212], .69, [], 20);
  solid(jacket, pine, [0, .055, 0], [.141, .048, .193], .66);
  solid(jacket, skin, [0, .555, 0], [.099, .106, .108]);
  solid(jacket, orange, [0, .506, 0], [.167, .069, .204], .82);
  solid(jacket, gold, [-.024, .537, 0], [.158, .044, .203]);
  line(jacket, pine, .012, [[.132,.056,0],[.158,.24,0],[.15,.401,0],[.126,.46,0]]);
  solid(jacket, gold, [.169, .382, 0], [.019, .041, .016], .54);

  // Side part, swept forelock, and the short hair around the ears.
  solid(head, skin, [0,0,0], [.36,.394,.39], .84, [], 32);
  solid(head, hair, [-.138,.084,0], [.289,.34,.4], .87, [], 24);
  solid(head, hair, [-.038,.263,0], [.391,.2,.399], .89, [0,0,.052], 24);
  solid(head, hair, [.119,.329,.046], [.274,.15,.341], .86, [-.152,0,.098], 24);
  solid(head, hair, [.274,.311,.108], [.116,.11,.266], 1, [-.258,.30,.10], 20);
  for (const i of [0, 1, 2]) {
    line(head, shine, .008, [
      [.354,.321+i*.016,-.1], [.382,.347+i*.017,.035],
      [.309,.31+i*.025,.245], [.177,.183+i*.026,.35]
    ]);
  }
  const faceX = (y,z) => .36 * (1 - abs(y/.394)**(2/.84) - abs(z/.39)**(2/.84))**.42;
  const sides = [-1,1];
  for (const s of sides) {
    solid(head, hair, [.054,.139,s*.352], [.09,.174,.044], 1, [0,0,-.265]);
    solid(head, skin, [-.008,-.048,s*.392], [.078,.101,.054]);
    solid(head, cheek, [0,-.05,s*.436], [.037,.052,.012]);
    solid(head, 0xe58262, [.277,-.095,s*.255], [.011,.027,.048], 1, [0,-s*.55]);
    solid(eyes, 0x281a1e, [.35,.014,s*.146], [.026,.052,.036], .85);
    solid(eyes, cream, [.374,.035,s*.146+.009], [.008,.012,.011]);
    line(head, ink, .018, [[.072,.148],[.125,.165],[.192,.171],[.24,.144]]
      .map(([z,y]) => [faceX(y,z),y,s*z]));

    // Rounded rectangular frames wrap around the face at the temples.
    const lens = [[.031,.061],[.079,.101],[.251,.101],[.299,.072],
      [.284,-.036],[.24,-.064],[.091,-.064],[.046,-.039]];
    line(head, ink, .016, lens.map(([z,y]) => [.408-z*z,y,s*z]), true);
    line(head, ink, .016, [[.327,.059,s*.302],[.179,.037,s*.378],[0,.034,s*.402]]);
    solid(head, cream, [.331,.061,s*.311], [.011,.01,.011], 1, [], 8);
  }
  line(head, ink, .016, [[.405,.052,-.042],[.409,.067,0],[.405,.052,.042]]);
  solid(head, skin, [.356,-.064,0], [.054,.048,.057]);
  const smile = [-.129,-.078,0,.078,.129].map(z => {
    const y = -.187 + 2.25*z*z;
    return [faceX(y,z), y, z];
  });
  line(head, 0x6d312a, .024, smile);
  line(head, cream, .012, smile.map(([x,y,z]) => [x+.018,y+.007,z*.91]));

  const length = .315;
  const limbs = sides.map(s => {
    const arm = joint(jacket, 0, .414, s*.218);
    const forearm = joint(arm, 0, -.265);
    const thigh = joint(hips, 0, 0, s*.102);
    const shin = joint(thigh, 0, -length);
    const shoe = joint(shin, 0, -length);

    solid(arm, teal, [0,-.102,0], [.094,.193,.091], .81);
    solid(arm, city ? navy : mint, [0,-.103,0], [.096,.022,.094], .76);
    solid(forearm, teal, [0,-.09,0], [.08,.158,.08], .83);
    solid(forearm, pine, [0,-.198,0], [.081,.042,.079], .62);
    solid(forearm, gold, [0,-.221,0], [.077,.017,.077], .6);
    solid(forearm, skin, [0,-.29,0], [.066,.093,.057], .82);
    solid(forearm, skin, [.046,-.276,s*.021], [.039,.053,.037]);

    solid(thigh, navy, [0,-.146,0], [.108,.224,.1], .81);
    solid(shin, navy, [0,-.116,0], [.084,.199,.081], .75);
    solid(shin, denim, [0,-.247,0], [.079,.04,.078], .59);
    solid(shin, cream, [0,-.296,0], [.063,.055,.065]);
    solid(shoe, orange, [.041,-.055,0], [.147,.07,.084], .75);
    solid(shoe, cream, [.041,-.106,0], [.155,.031,.091], .55);
    solid(shoe, gold, [.096,-.049,0], [.069,.043,.085], .8, [0,0,-.244]);
    line(shoe, cream, .012, [[-.061,-.047,s*.074],[-.007,-.064,s*.083],[.072,-.034,s*.081]]);
    return { s, arm, forearm, thigh, shin, shoe };
  });
  const animateMount=buildMount(THREE,era,{root,hips,jacket,neck,head,limbs,deck,joint,solid,line,add});
  const surface = new THREE.MeshPhongMaterial({vertexColors:true, shininess:22, specular:0x161616});
  for (const [bone, buffers] of parts) {
    if (!buffers.xyz.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(buffers.xyz, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(buffers.normals, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(buffers.colors, 3));
    g.setIndex(buffers.indices);
    bone.add(new THREE.Mesh(g, surface));
  }
  parts.clear();

  // One foot's cycle at uniform time intervals. Each sample is ankle X/Y
  // and shoe pitch. The first four samples sweep back at ground speed.
  const stride = [
    [.23,.142,.055],[.068,.137,0],[-.094,.137,0],[-.256,.185,-.29],
    [-.41,.301,-.90],[-.476,.424,-1.38],[-.442,.548,-1.84],[-.375,.603,-2.12],
    [-.31,.606,-2.12],[-.222,.575,-1.9],[-.105,.545,-1.55],[.059,.483,-1.06],
    [.264,.42,-.62],[.431,.346,-.187],[.43,.255,.076],[.38,.18,.175]
  ];
  function step(phase, channel) {
    const x = phase * stride.length, i = Math.floor(x), t = x - i;
    const at = k => stride[(i + k + stride.length) % stride.length][channel];
    const a = at(-1), b = at(0), c = at(1), d = at(2);
    return b + .5*t*(c-a + t*(2*a-5*b+4*c-d + t*(3*(b-c)+d-a)));
  }

  // Blend from a planted stance into the stride and back at each stop.
  function pose(seconds, pace, deploy=1) {
    const mix = (rest, run) => rest + pace * (run - rest);
    const phase = (seconds * 1.64) % 1;
    const swing = sin(tau * phase);
    const rise = -cos(2*tau * (phase - .105));
    const breathe = sin(seconds * 2.5);
    const height = mix(.756 + .006*breathe, .674 + .049*rise);
    const lean=board ? -.24 : flight ? -1.45 : -.866;
    deck.position.y=.19+pace*(.084+.04*breathe);
    deck.rotation.z=pace*.07*swing;
    hips.position.y = board ? deck.position.y+mix(.71,.605+.032*rise) :
      flight ? mix(.756,.92+.076*breathe) : height;
    scarf.rotation.z=mix(1.28,-lean+.12*swing);
    jacket.rotation.z = mix(-.015 + .013*breathe, lean + .03*rise);
    jacket.rotation.y = .082*swing*pace;
    neck.rotation.z = -jacket.rotation.z + mix(.038*breathe, -.113 + .023*rise);
    head.position.set(mix(.023,flight ? .25 : .092), .35*era.head, 0);
    head.rotation.y = mix(.135*sin(seconds*1.34), -.05*swing);
    eyes.scale.y = Math.min(1, .08 + abs((seconds+.53) % 3.83 - 1.96) * 14);

    for (const {s, arm, forearm, thigh, shin, shoe} of limbs) {
      arm.rotation.z = mix(-.15, -1.73 + s*.101*swing + .03*rise) - jacket.rotation.z;
      arm.rotation.x = -s*mix(.064,.25);
      forearm.rotation.z = mix(.29, .095 + s*.062*swing);
      if(board || flight) {

        arm.rotation.z=mix(-.13,flight ? (s===1 ? 1.62 : 1.57) : s*1.13+.17*swing)-jacket.rotation.z;
        arm.rotation.x=s*mix(-.09,flight ? .38 : -.85);
        forearm.rotation.z=mix(.25,flight ? .08 : .29);
        if(flight){
          arm.scale.y=1+pace*.74;
          thigh.rotation.z=mix(.13,-1.31+s*.18+.075*swing);
          shin.rotation.z=mix(-.26,s===1?-.15:-.51);
          shoe.rotation.z=mix(.13,-.73);
          continue;
        }
      } else if(!dash) continue;
      const cycle = (phase + (s === 1 ? 0 : .5)) % 1;
      const x = board ? s*.195 : mix(s*.057, step(cycle, 0));
      const y = board ? hips.position.y-deck.position.y-.15-x*deck.rotation.z : height - mix(.137, .137+(step(cycle,1)-.137));
      const pitch = board ? deck.rotation.z : pace * step(cycle, 2);
      // Equal length upper and lower legs give a direct two-bone solve.
      const bend = acos(Math.min(1, Math.hypot(x,y)/(2*length)));
      thigh.rotation.z = atan2(x,y) + bend;
      shin.rotation.z = -2*bend;
      shoe.rotation.z = pitch - thigh.rotation.z - shin.rotation.z;
    }
    animateMount(seconds,pace,deploy);
  }
  pose(0, 0);
  return { root, pose, era };
}
