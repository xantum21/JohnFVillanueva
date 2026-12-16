/* Both views sample the same great circle. Longitude wraps at the Atlantic
   edge of the original Pacific-centered map, never in the middle of a route. */
function createAtlas(onChange) {
  const $ = s => document.querySelector(s);
  const r = Math.PI / 180;
  const vec = p => [Math.cos(p.lat*r)*Math.sin(p.lon*r),Math.sin(p.lat*r),Math.cos(p.lat*r)*Math.cos(p.lon*r)];
  const project = p => [((p.lon + 330) % 360) * 1200/360, (83-p.lat)*4];
  const map = $('#map'), holder = $('#atlas'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let drawMap, priorEra;
  let era, leg, angle, sample, points, flat, globe, view, startView, targetView, direction;
  function mode(useMap) {
    flat = useMap || !globe;
    startView = null;
    holder.classList.toggle('flat',flat);
    $('#globeMode').setAttribute('aria-pressed',!flat);
    $('#mapMode').setAttribute('aria-pressed',flat);
    if (leg) {updateLabel();resize();}
  }
  function fallback(error) {
    console.warn('Using the regional map', error);
    globe = null;
    $('#globeMode').disabled = true;
    $('#globeMode').title = '3D requires WebGL';
    mode(true);
  }
  try { globe = makeGlobe(THREE, $('#earth'), vec); }
  catch (error) { fallback(error); }
  $('#earth').addEventListener('webglcontextlost',fallback);
  $('#mapMode').onclick = () => mode(true);
  $('#globeMode').onclick = () => mode(false);
  mode(new URLSearchParams(location.search).get('view') === 'map');

  function resize() {
    if (!leg) return;
    if (flat) {
      const aspect = holder.clientWidth / holder.clientHeight;
      const [x,y] = project(leg.from), [u,v] = project(leg.to);
      const w = Math.min(1200, Math.max(leg.stationary ? 70 : 16, Math.abs(u-x)*1.6, Math.abs(v-y)*aspect*2.15, angle/r*5.8));
      const h = Math.min(580,w/aspect);
      targetView = [Math.max(0,Math.min(1200-w,(x+u-w)/2)), Math.max(0,Math.min(580-h,(y+v-h)/2)), w, h];
    } else {
      globe.resize(holder.clientWidth,holder.clientHeight);
    }
    onChange();
  }
  function updateLabel() {
    const style=flat ? mapEra(leg.stop.year) : era;
    $('#chapter').textContent=leg.type==='origin'?'Origins':style.label;
    map.dataset.era=mapEra(leg.stop.year).id;
  }
  function setLeg(next) {
    startView = flat && leg && itinerary.same(leg.to,next.from) ? view : null;
    const previous=leg && mapEra(leg.stop.year);
    const incoming=mapEra(next.stop.year);
    priorEra=previous && mapEras.indexOf(incoming)===mapEras.indexOf(previous)+1 &&
      next.index===leg.index+1 ? previous : null;
    leg = next;
    era = travelEra(leg.stop.year);
    updateLabel();
    globe?.dress(era);
    const a = vec(leg.from), b = vec(leg.to);
    angle = leg.stationary ? 0 : Math.acos(Math.max(-1,Math.min(1,a.reduce((n,x,i)=>n+x*b[i],0))));
    sample = t => {
      if (t<=0 || !angle) return leg.from;
      if (t>=1) return leg.to;
      const left = Math.sin(angle*(1-t)), right = Math.sin(angle*t);
      const [x,y,z] = a.map((v,i)=>v*left+b[i]*right);
      return {lat:Math.atan2(y,Math.hypot(x,z))/r,lon:Math.atan2(x,z)/r};
    };
    direction = ((leg.to.lon-leg.from.lon+540)%360-180)<0 ? -1 : 1;
    const route = Array.from({length:97},(_,i)=>sample(i/96));
    points = route.map(project);
    const inferred = leg.type==='link' && !leg.reviewed;
    holder.classList.toggle('inferred',inferred);
    globe?.setRoute(route,inferred);
    resize();
    return angle;
  }
  function draw(t, time, running, elapsed=Infinity) {
    const here = sample(t);
    const sprint = running && !reduced.matches;
    if (flat) {
      const zoom = Math.min(1,t*4);
      view = startView && zoom<1
        ? startView.map((v,i)=>v+(targetView[i]-v)*zoom*(2-zoom))
        : targetView;
      drawMap ??= createPixelMap(map,project);
      drawMap(view,points,t,here,mapEra(leg.stop.year),time,sprint,direction,priorEra,reduced.matches ? 1 : elapsed/900);
    } else {
      // Ease the camera ahead at departure and behind at arrival. It comes
      // to rest centered on each stop so adjacent legs meet at exactly t=1.
      const focus = sample(t + Math.sin(t*2*Math.PI)*Math.min(.13,.29/angle));
      globe.draw(here,focus,t,time,sprint,direction,priorEra,reduced.matches ? 1 : elapsed/900);
    }
    const coords = Math.abs(here.lat).toFixed(2)+'° '+(here.lat<0?'S':'N')+'\n'+
      Math.abs(here.lon).toFixed(2)+'° '+(here.lon<0?'W':'E');
    if ($('#coordinates').textContent !== coords) $('#coordinates').textContent = coords;
  }
  new ResizeObserver(resize).observe(holder);
  return {setLeg,draw};
}

// Paint the site's Natural Earth SVG paths onto an equirectangular canvas.
// Source x=0 is 30°E and y=0 is 83°N, with four vertical units per degree.
function earthTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 3072; canvas.height = 1536;
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width/1200,canvas.height/720);
  ctx.translate(0,28);
  const sea = ctx.createLinearGradient(0,-28,0,692);
  for (const [pos,color] of [[0,'#548e9e'],[.27,'#24577a'],[.54,'#123e65'],[.77,'#1f5871'],[1,'#548e9e']]) sea.addColorStop(pos,color);
  ctx.fillStyle=sea;
  ctx.fillRect(0,-28,1200,720);
  const land = ctx.createLinearGradient(0,-28,0,692);
  for (const [pos,color] of [[0,'#e1e7d7'],[.26,'#7ab49e'],[.42,'#abc49a'],[.53,'#58a790'],[.69,'#d4bd88'],[.8,'#82b598'],[1,'#d7e1d8']]) land.addColorStop(pos,color);
  const outlines = [...document.querySelectorAll('.land path')].map(p=>new Path2D(p.getAttribute('d')));
  ctx.lineJoin='round';
  ctx.strokeStyle='#69d4c538';
  ctx.lineWidth=2.8;
  outlines.forEach(p=>ctx.stroke(p));
  ctx.fillStyle=land;
  ctx.lineWidth=.45;
  ctx.strokeStyle='#e4ffe276';
  for (const p of outlines) { ctx.fill(p,'evenodd'); ctx.stroke(p); }
  ctx.beginPath();
  for (let x=0;x<1200;x+=50) {ctx.moveTo(x,-28);ctx.lineTo(x,692);}
  for (let y=32;y<692;y+=60) {ctx.moveTo(0,y);ctx.lineTo(1200,y);}
  ctx.lineWidth=.45;
  ctx.strokeStyle='#dcf8eb42';
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function makeGlobe(T,canvas,vec) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2,2,1,-1,.1,20);
  camera.position.z=6;
  const globe = new T.Group();
  scene.add(globe);
  const shell = new T.SphereGeometry(1,128,96);
  const earth = new T.Mesh(shell,new T.MeshPhongMaterial({
    map:earthTexture(T),shininess:14,specular:0x0c1b28
  }));
  earth.rotation.y=2*Math.PI/3;
  globe.add(earth);
  scene.add(new T.HemisphereLight(0xfff6e6,0xc8d7ee,1.6));
  const sun = new T.DirectionalLight(0xfff4d9,2.15);
  sun.position.set(-3,5,4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x88eaff,2.8);
  rim.position.set(2.7,1,-3);
  scene.add(rim);
  // Fresnel light along the curved horizon.
  const glow = new T.Mesh(shell,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float edge;
      void main(){edge=1.0-max(0.0,normalize(normalMatrix*normal).z);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying float edge;
      void main(){gl_FragColor=vec4(.42,.88,1.,.75*pow(edge,3.2));}`
  }));
  glow.scale.setScalar(1.004);
  scene.add(glow);
  function fade(stops) {
    const c = document.createElement('canvas');
    c.width=c.height=256;
    const ctx=c.getContext('2d'), gradient=ctx.createRadialGradient(128,128,0,128,128,128);
    for (const [t,color] of stops) gradient.addColorStop(t,color);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
    return new T.CanvasTexture(c);
  }
  function sprite(parent,texture,width,height,z) {
    const item = new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
    item.scale.set(width,height,1);
    item.position.z=z;
    parent.add(item);
    return item;
  }
  sprite(scene,fade([[0,'#45a5d0'],[.73,'#57e8fd80'],[.77,'#31bbf33d'],[1,'#177dc000']]),2.7,2.7,-1.1);
  let seed=37;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for (let layer=0;layer<3;layer++) {
    const pts = Array.from({length:[680,170,42][layer]},()=>new T.Vector3(rand()*5.4-2.7, rand()*3-1.5,-2));
    scene.add(new T.Points(new T.BufferGeometry().setFromPoints(pts),new T.PointsMaterial({
      color:[0xc5f2ff,0xf1faf9,0xffddae][layer],size:[1,1.4,2][layer],transparent:true,opacity:.38+layer*.19
    })));
  }
  const dot = new T.SphereGeometry(.011,8,6);
  const pins = new T.InstancedMesh(dot,new T.MeshBasicMaterial({color:0xffd7a6}),itinerary.places.length);
  const point = (p,radius=1) => new T.Vector3(...vec(p)).multiplyScalar(radius);
  itinerary.places.forEach((p,i)=>pins.setMatrixAt(i,new T.Matrix4().setPosition(point(p,1.004))));
  globe.add(pins);
  const ring = new T.Mesh(new T.RingGeometry(.045,.052,40),new T.MeshBasicMaterial({color:0xffd29a}));
  globe.add(ring);
  const marker = new T.Mesh(new T.SphereGeometry(.023,16,10),new T.MeshBasicMaterial({color:0xff713f}));
  globe.add(marker);
  const path = new T.Group(); globe.add(path);
  const guide = new T.MeshBasicMaterial({color:0xffedc6,transparent:true,opacity:.78});
  const bright = new T.MeshBasicMaterial({color:0xff853c});
  function setRoute(route,inferred) {
    for (const obj of path.children) obj.geometry.dispose();
    path.clear();
    const last = point(route.at(-1),1.015);
    ring.position.copy(last);
    ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),last.clone().normalize());
    marker.position.copy(last);
    if (last.distanceTo(point(route[0],1.015))<.00001) return;
    const curve = new T.CatmullRomCurve3(route.map((p,i)=>point(p,1.013+.038*Math.sin(i/96*Math.PI))));
    const tube = new T.TubeGeometry(curve,96,.0075,6,false);
    const dotted = tube.clone();
    const indices = [];
    // Gaps in the index buffer scale with the angular length of the trip.
    const stride = Math.max(2,Math.min(12,Math.round(5/curve.getLength())));
    for (let i=0;i<96;i++) {
      if (i%(stride*2)<stride) indices.push(...tube.index.array.slice(i*36,(i+1)*36));
    }
    dotted.setIndex(indices);
    const remaining = new T.Mesh(dotted,guide);
    const complete = new T.Mesh(tube,bright);
    if (inferred) tube.setIndex(indices);
    path.add(remaining,complete);
  }
  let john, visible;
  const wardrobe = new Map();
  function dress(era) {
    if (!wardrobe.has(era.id)) wardrobe.set(era.id, createRunner(T,era));
    john=wardrobe.get(era.id);

  }
  const shadow=sprite(scene,fade([[0,'#061225cf'],[.45,'#081a2c76'],[1,'#08142600']]),.52,.115,1.075);
  function resize(w,h) {
    if (!w || !h) return;
    const radius=Math.min(h*.424,w*.392);
    camera.right=w/(radius*2);camera.left=-camera.right;
    camera.top=h/(radius*2);camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
    renderer.setSize(w,h,false);
  }
  const flash=sprite(scene,fade([[0,'#ffffff'],[.35,'#fffaffdc'],[1,'#ffffff00']]),1.36,1.36,2.8);
  const pulse=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
  scene.add(pulse);
  function draw(here,focus,t,time,running,direction,priorEra,progress) {
    const rad=Math.PI/180;
    globe.rotation.set(focus.lat*rad+.19,-focus.lon*rad,0);
    const position=point(here).applyQuaternion(globe.quaternion);
    if (path.children.length) {
      const [remaining,complete]=path.children;
      const count=Math.floor(remaining.geometry.index.count*t/36)*36;
      remaining.geometry.setDrawRange(count,Infinity);
      complete.geometry.setDrawRange(0,Math.round(complete.geometry.index.count*t/36)*36);
    }
    shadow.position.set(position.x,position.y,1.07);
    const changing=priorEra && progress<1;
    const actor=changing && progress<.45 ? wardrobe.get(priorEra.id) || john : john;
    if (actor!==visible) {
      if (visible) scene.remove(visible.root);
      scene.add(actor.root);
      visible=actor;
    }
    const deploy=changing ? Math.min(1,Math.abs(progress-.45)*2.6) : 1;
    flash.visible=pulse.visible=!!changing;
    if (changing) {
      pulse.position.set(position.x,position.y+.36,2.7);
      flash.position.copy(pulse.position);
      pulse.scale.setScalar(.12+.67*progress);
      pulse.material.color.set(john.era.color);
      pulse.material.opacity=Math.sin(progress*Math.PI);
      flash.material.opacity=(1-deploy)**2;
      flash.material.color.set(john.era.color).lerp(new T.Color(0xffffff),.6);
    }
    const scale=.376*actor.era.size;
    actor.root.position.set(position.x,position.y+.012+scale*.3*(1-deploy),1.9);
    actor.root.scale.setScalar(scale*(.7+.3*deploy));
    const ease = running ? Math.min(1,Math.sqrt(Math.min(t,1-t))*5) : 0;
    const pace = ease*ease*(3-2*ease);
    actor.root.rotation.y=T.MathUtils.lerp(-.77, direction===1 ? -.51 : .51-Math.PI, pace);
    actor.pose(time,pace,deploy);
    renderer.render(scene,camera);
  }
  return {resize,setRoute,draw,dress};
}
