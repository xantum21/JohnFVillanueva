// Mounts share John's skeleton and the per-joint geometry batcher.
function buildMount(T,{id},{root,hips,jacket,neck,head,limbs,deck,joint,solid,line,add}) {
  const {sin,cos,PI}=Math;
  const white=0xf5f9ff, navy=0x182849, black=0x101429, blue=0x254bb0;
  const cyan=0x2affff, gold=0xffb221, mint=0x12ffa6, red=0xf02b31;
  const rig=joint(root), sides=[-1,1], jets=[], wheels=[], wings=[];
  rig.add(hips,deck);
  const box=(g,c,p,r,a=0)=>solid(g,c,p,r,.34,[0,0,a]);
  function ring(g,c,x,y,z,r,w) {
    add(g,c,new T.TorusGeometry(r,w,8,36).translate(x,y,z));
  }
  function fin(g,c,xy,z=0,d=.06) {
    const shape=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(0,0,z-d/2);
    geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
    add(g,c,geo);
  }
  function jet(g,x,y,z,color=cyan) {
    const flame=joint(g,x,y,z);
    solid(flame,color,[-.33,0,0],[.44,.063,.063]);
    solid(flame,white,[-.14,0,0],[.22,.071,.071]);
    jets.push(flame);
  }
  function wheel(x,y,z,r,c) {
    const hub=joint(rig,x,y,z);
    wheels.push(hub);
    ring(hub,black,0,0,0,r*.77,r*.25);
    for(const s of sides) {
      ring(hub,c,0,0,s*r*.22,r*.7,r*.07);
      for(let i=0;i<3;i++) box(hub,navy,[0,0,s*r*.15],[r*.66,.024,.035],i*PI/3);
      solid(hub,c,[0,0,s*r*.22],[r*.21,r*.21,.04]);
    }
  }
  let tail;
  if(id==='board') {
    box(deck,0x009caa,[0,-.055,0],[.79,.047,.24]);
    for(const s of sides) {
      box(deck,cyan,[0,-.05,s*.24],[.75,.023,.023]);
      jet(deck,-.66,-.06,s*.16);
    }
  }
  if(id==='gold') {
    for(let i=-2;i<=2;i++) {
      const x=-.09*Math.abs(i);
      fin(head,i%2?gold:0xffdf3b,[[x+.31,.22],[x-.19,.11],[x-.48,.81-.06*Math.abs(i)]],i*.14,.14);
      const streak=joint(hips,.22,.21+i*.165,i*.11);
      fin(streak,i%2?0xffc428:0xffea64,[[0,.039],[-1.59+.14*Math.abs(i),0],[0,-.039]],0,.028);
      jets.push(streak);
    }
  }
  if(id==='dragon') {
    solid(head,red,[.006,.337,0],[.481,.268,.493],.69);
    box(head,red,[-.44,.25,0],[.25,.037,.36]);
    solid(head,white,[.481,.357,0],[.018,.08,.08]);
    const orange=0xff7014, green=0x008f73, ivory=0xffdf90;
    solid(rig,orange,[0,.66,0],[.84,.41,.38]);
    solid(rig,ivory,[.14,.51,0],[.68,.29,.36]);
    line(rig,orange,.24,[[.33,.66,0],[.71,.78,0],[.99,1.12,0]]);
    solid(rig,orange,[1.12,1.15,0],[.42,.365,.37],.83);
    solid(rig,ivory,[1.4,.98,0],[.36,.18,.315],.74);
    solid(rig,orange,[1.42,1.06,0],[.35,.136,.326],.79);
    tail=joint(rig,-.58,.64);
    line(tail,orange,.115,[[0,0,0],[-.39,-.19,0],[-.8,-.14,0],[-1,.17,0]]);
    for(let i=-1;i<=1;i++) solid(tail,green,[-1.08,.24+i*.13,i*.07],[.26,.074,.088],1,[0,0,-.6-i*.47]);
    for(const s of sides) {
      solid(rig,black,[1.61,1.155,s*.19],[.04,.026,.03]);
      solid(rig,black,[1.31,1.255,s*.308],[.078,.104,.046]);
      solid(rig,white,[1.34,1.298,s*.343],[.03,.031,.016]);
      line(rig,gold,.066,[[1,1.39,s*.2],[.8,1.52,s*.32],[.74,1.32,s*.38],[.87,1.32,s*.39]]);
      for(const x of [-.45,.4]) {
        solid(rig,orange,[x,.38,s*.22],[.155,.225,.135],1,[0,0,-.5]);
        solid(rig,ivory,[x-.05,.224,s*.22],[.14,.073,.13]);
      }
      const wing=joint(rig,-.48,.8,s*.25);
      wings.push(wing);
      for(let i=0;i<4;i++) {
        const y=1.04-i*.253;
        fin(wing,i%2?green:0x22c48a,[[0,0],[-1.11,y],[-.79,y-.34],[-.46,-.09]],s*i*.046,.072);
      }
      line(wing,gold,.036,[[0,0,0],[-.38,.65,0],[-1.11,1.04,0]]);
      line(rig,0x632c24,.02,[[.22,1.31,s*.18],[.61,1.05,s*.27],[1.03,.96,s*.35]]);
    }
  }
  if(id==='cycle') {
    for(const s of sides) {
      wheel(s*.94,.46,0,.445,cyan);
      box(rig,navy,[0,.564,s*.15],[.98,.102,.082]);
      box(rig,cyan,[0,.55,s*.23],[.97,.024,.019]);
      jet(rig,-.91,.73,s*.19);
    }
    solid(rig,black,[-.32,.8,0],[.76,.132,.244],.55,[0,0,-.18]);
    solid(rig,blue,[.432,.831,0],[.493,.254,.244],.71);
    fin(rig,0x14cedb,[[.51,1],[.42,1.32],[.99,.86]],0,.31);
    box(rig,white,[.89,.89,0],[.089,.063,.19]);
    box(rig,black,[.44,1.03,0],[.062,.04,.39]);
  }
  if(id==='mecha') {
    box(jacket,blue,[0,.328,0],[.245,.235,.322]);
    solid(jacket,navy,[.224,.325,0],[.087,.192,.19]);
    solid(jacket,mint,[.293,.325,0],[.043,.128,.125]);
    solid(jacket,white,[.332,.33,0],[.018,.059,.058]);
    for(const {s,arm,forearm,shin,shoe,thigh} of limbs) {
      arm.position.z=s*.364;
      thigh.position.z=s*.178;
      box(jacket,white,[.221,.443,s*.213],[.068,.069,.145],.22);
      box(arm,white,[0,0,0],[.212,.156,.175],-.24);
      box(arm,gold,[.036,.03,s*.167],[.12,.034,.014],-.24);
      box(forearm,blue,[0,-.11,0],[.134,.172,.137]);
      box(forearm,white,[.042,-.102,s*.088],[.123,.142,.076]);
      box(forearm,navy,[.01,-.304,0],[.101,.093,.11]);
      box(thigh,white,[0,-.123,0],[.134,.18,.137]);
      box(shin,blue,[0,-.137,0],[.162,.195,.15]);
      box(shin,white,[.076,-.105,0],[.12,.213,.155],-.15);
      box(shoe,navy,[.067,-.063,0],[.222,.096,.158]);
      const wing=joint(jacket,-.208,.28,s*.246);
      wings.push(wing);
      fin(wing,blue,[[0,.16],[-1.02,1.16],[-.76,.23],[-.28,-.17],[0,-.16]],0,.134);
      fin(wing,white,[[0,.13],[-1.04,1.18],[-.7,.53],[-.17,.04]],s*.075);
      fin(wing,gold,[[-.18,.08],[-.87,.795],[-.58,.327]],s*.11);
      box(wing,navy,[-.39,.02,0],[.347,.123,.137],.21);
      jet(wing,-.69,-.047,0);
    }
  }
  if(id==='car') {
    const violet=0xd44aff;
    box(rig,navy,[0,.38,0],[1.35,.139,.542]);
    box(rig,white,[0,.573,0],[1.36,.192,.539]);
    box(rig,black,[-.142,.755,0],[.626,.048,.415]);
    box(rig,white,[-1.21,.979,0],[.145,.037,.649]);
    box(rig,violet,[0,.287,0],[1.36,.032,.55]);
    for(const s of sides) {
      for(const x of [-.862,.862]) wheel(x,.321,s*.542,.319,violet);
      box(rig,navy,[-1.2,.85,s*.367],[.044,.121,.026]);
      box(rig,white,[1.076,.784,s*.354],[.119,.11,.121],-.29);
      box(rig,0xffed82,[1.19,.807,s*.354],[.024,.068,.114]);
      box(rig,red,[-1.365,.6,s*.359],[.027,.057,.139]);
      box(rig,0x44bbee,[.463,.863,s*.396],[.023,.189,.028],.57);
      box(rig,violet,[.02,.5,s*.542],[.539,.033,.01],-.14);
      jet(rig,-1.34,.392,s*.31,violet);
    }
    box(rig,black,[1.36,.463,0],[.02,.077,.244]);
    box(rig,cyan,[.36,1.019,0],[.028,.024,.406]);
  }
  if(id==='ship') {
    solid(rig,navy,[.028,.59,0],[1.376,.356,.49],.72);
    solid(rig,gold,[.18,.605,0],[1.384,.065,.502]);
    solid(rig,blue,[.2,.674,0],[1.294,.156,.48]);
    const canopy=new T.Mesh(new T.SphereGeometry(1,32,24),new T.MeshPhongMaterial({
      color:0x6fddff,transparent:true,opacity:.16,depthWrite:false,shininess:80
    }));
    canopy.scale.set(.72,.77,.535);
    canopy.position.set(0,1.061,0);
    rig.add(canopy);
    for(const s of sides) {
      const wing=joint(rig,-.21,.66,s*.362);
      wings.push(wing);
      fin(wing,navy,[[.82,0],[-1.115,1.06],[-.893,.015],[-1.18,-.31]],0,.18);
      fin(wing,gold,[[.49,.101],[-1.11,1.065],[-.93,.814]],s*.094);
      solid(wing,blue,[-.65,0,0],[.633,.147,.153],.45);
      box(wing,cyan,[-1.23,0,0],[.063,.136,.161]);
      jet(wing,-1.29,0,0);
      for(let i=0;i<3;i++) box(rig,cyan,[.281+i*.142,.46,s*.456],[.038,.066,.023],-.31);
    }
  }
  const seated=['ship','car','dragon','cycle'].includes(id);
  const enclosed=id==='ship'||id==='car';
  if(seated) {
    hips.scale.setScalar(enclosed ? .817:.88);
    for(const {s,thigh,shin,shoe} of limbs) {
      thigh.visible=!enclosed;
      thigh.rotation.set(-s*.94,0,1.07);
      shin.rotation.set(s*.91,0,-1.49);
      shoe.rotation.z=.42;
    }
    if(enclosed) add(rig,black,new T.TorusGeometry(.162,.024,8,24).rotateY(1.2).translate(.314,.981,0));
  }
  let lastTime=0, spin=0;
  return (time,pace,deploy)=>{
    const wave=sin(time*4);
    const air=id==='ship'||id==='dragon'||id==='mecha';
    rig.position.y=air ? .119+.068*wave : 0;
    rig.rotation.z=air ? .038*cos(time*4)*pace : 0;
    if(tail) tail.rotation.z=.23*sin(time*4-.7);
    // Keep the last wheel orientation while stopped or revisiting an era.
    spin-=Math.min(.1,Math.max(0,time-lastTime))*11*pace;
    lastTime=time;
    wheels.forEach(w=>w.rotation.z=spin);
    jets.forEach((jet,i)=>jet.scale.x=deploy*(.22+.75*pace+.14*sin(23*time+i)));
    wings.forEach((wing,i)=>{
      const spread=id==='dragon' ? .46+.57*sin(time*6) : id==='ship' ?  .71 : .43;
      wing.rotation.x=sides[i]*(spread+.63*(1-deploy));
      wing.scale.setScalar(.24+.76*deploy);
    });
    if(!seated && id!=='mecha') return;
    const lean=id==='cycle' ? .53 : id==='mecha' ? .23*pace : .14;
    hips.position.set(id==='cycle'?-.26:enclosed?-.081:-.111,
      id==='dragon'?1.056:enclosed ? .703:.89,0);
    jacket.rotation.set(0,0,-lean);
    neck.rotation.z=lean;
    for(const {s,arm,forearm,thigh,shin,shoe} of limbs) {
      if(seated) {
        arm.rotation.set(-s*.12,0,lean+(id==='cycle'?1.23:.94));
        forearm.rotation.z=id==='cycle' ? .46:.71;
      } else {
        arm.rotation.set(-s*.32,0,.16+pace*(s*.81-.13));
        forearm.rotation.z=.4+.16*wave;
        thigh.rotation.z=pace*(s*.49-.24);
        shin.rotation.z=-.24-pace*.5;
        shoe.rotation.z=.19;
      }
    }
  };
}
