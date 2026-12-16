// Map costumes follow chapter years, including the return leg of each visit.
const mapEras = [
  {end:2000,id:'board',label:'Hoverboard',color:'#41ffec'},
  {end:2002,id:'dragon',label:'Emberwing',color:'#ff9831'},
  {end:2005,id:'gold',label:'Golden flight',color:'#ffd135'},
  {end:2009,id:'ninja',label:'Ninja sprint',color:'#ff473c'},
  {end:2012,id:'cycle',label:'Cybercycle',color:'#28faff'},
  {end:2017,id:'mecha',label:'JFV-01 Exosuit',color:'#13f49b'},
  {end:2021,id:'car',label:'Neon drift',color:'#ff86da'},
  {end:Infinity,id:'ship',label:'JFV Command',color:'#54c8ff'}
];
function mapEra(year) {
  return mapEras.find(e=>Number(year)<=e.end) || mapEras[0];
}

function createTravelSprite() {
  const sheet=document.createElement('canvas');
  sheet.width=160; sheet.height=120;
  const c=sheet.getContext('2d',{willReadFrequently:true});
  const ink='#100f26', navy='#26284a', steel='#525783', light='#96a6cf', cream='#fff6d5',
    white='#fffdfa', cyan='#29edff', ice='#bfffff', blue='#2272d7', purple='#8c51e5',
    red='#e32439', wine='#821437', gold='#ffb421', lemon='#fff576', rust='#bc4c1d',
    orange='#ff8026', skin='#ffb671', tan='#cb704b', hair='#322036', lilac='#c5bee6';
  const {sin,cos,PI,round}=Math, tau=2*PI;
  let t,phase,wave,active,kind,blink;
  // Local coordinates are relative to the point on the route. Snap joints
  // to the same grid as the small facial features and highlights.
  function at(x,y,angle,draw,scale=1) {
    c.save();c.translate(round(x),round(y));c.rotate(angle);c.scale(scale,scale);draw();c.restore();
  }
  function rect(x,y,w,h,fill) {
    c.fillStyle=fill;c.fillRect(round(x),round(y),w,h);
  }
  function paint(fill,outline=ink,weight=2) {
    if(outline){c.strokeStyle=outline;c.lineWidth=weight;c.stroke()}
    if(fill){c.fillStyle=fill;c.fill()}
  }
  function oval(x,y,w,h,fill,outline=ink,weight=2) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(fill,outline,weight);
  }
  function poly(fill,p,outline=ink,weight=2) {
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();paint(fill,outline,weight);
  }
  function stroke(col,w,p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function tube(p,w,base,shine){
    stroke(ink,w+3,p);stroke(base,w,p);
    if(shine)stroke(shine,Math.max(1,w*.38),p.map((v,i)=>i%2?v-w*.22:v));
  }
  function sparkle(x,y,size,color){
    rect(x-size,y,2*size+1,1,color);rect(x,y-size,1,size*2+1,color);
    rect(x,y,1,1,white);
  }
  function jet(x,y,len,height,col=cyan){
    const end=Math.max(-71,x-len*(.84+.15*sin(t*31+y)));
    poly(col,[x,y-height,end+6,y-height*.5,end+12,y-1,end,y+1,end+10,y+2,end+5,y+height*.7,x,y+height],null);
    poly(white,[x,y-height*.55,end+7,y,x,y+height*.55],null);
    for(let i=1;i<4;i++)rect(end-i*2,y+sin(i*7+t*19)*height,3,1,col);
  }

  function portrait(x,y,size,tilt=0) {
    at(x,y,tilt,()=>{
      const charged=kind==='gold';
      oval(0,0,16,16,ink);
      poly(tan,[-14,-6,6,-12,16,-5,16,6,18,8,15,10,13,15,7,17,-4,15,-12,9]);
      poly(skin,[-7,2,-2,-9,11,-10,15,-5,15,6,17,8,14,9,13,13,7,15,-3,12,-7,8],null);
      oval(-10,6,4,5,skin);rect(-12,5,3,2,tan);
      const dark=charged?rust:ink,base=charged?gold:hair;
      poly(base,[-12,5,-18,0,-16,-6,-21,-12,-14,-11,-17,-18,-5,-16,2,-20,10,-18,15,-15,19,-10,16,-5,13,-8,5,-7,-2,-4,-6,-4,-8,4],dark,3);
      if(charged){
        poly(gold,[-13,-4,-27,-14,-16,-13,-24,-23,-8,-18,-10,-28,1,-20,9,-27,11,-18,16,-22,16,-11,8,-8],rust);
        stroke(lemon,3,[-19,-20,-2,-13,7,-15,10,-20]);
      }
      poly(charged?lemon:'#654059',[-16,-15,-4,-14,5,-18,12,-14,5,-15,-5,-10],null);
      stroke(charged?cream:'#9d6870',1,[-11,-14,-6,-13,1,-16]);
      stroke(dark,2,[-11,-9,-4,-8,4,-12,11,-11]);
      // Double rectangular glasses with white catchlights, temples and bridge.
      stroke(ink,2,[-10,2,-4,3,15,2]);
      for(const [a,w] of [[-5,12],[9,8]]){
        rect(a,0,w,9,ink);rect(a+2,2,w-4,5,cream);
        rect(a+w-5,blink?5:2,3,blink?1:5,ink);
        if(!blink)rect(a+w-5,2,1,1,white);
        stroke(ink,1,[a+1,-3,a+w-2,-2]);
      }
      rect(-4,9,4,2,'#ed895e');
      poly(ink,[4,10,13,10,10,14,7,14],null);
      rect(6,10,6,1,white);rect(8,13,2,1,red);
      if(kind==='dragon'){
        poly(red,[-15,-5,-16,-13,-10,-20,3,-21,12,-18,16,-10,7,-12,0,-10,-7,-7,-17,-4,-27,-6,-26,-9]);
        stroke('#ff7156',2,[-13,-15,-7,-19,1,-20]);rect(6,-15,6,3,ink);
      }

    },size);
  }
  function boot(x,y,base) {
    at(x,y,0,()=>{
      poly(base,[-6,-6,2,-6,5,-3,10,-2,11,2,-6,2]);
      rect(-5,0,15,2,cream);rect(0,-4,4,1,cream);
    });
  }
  function rider(x,y,coat,scale=1,lean=0) {
    at(x,y,lean,()=>{
      const sleeve=coat;
      tube([3,-12,15,-5,21,-9],6,coat);
      poly(coat,[-9,0,-10,-14,-6,-21,6,-21,11,-9,9,2,-6,3]);
      rect(-7,-2,14,2,navy);stroke(kind==='cycle'?cyan:gold,1,[3,-17,6,-7,6,-3]);
      if(kind==='ship'){poly(white,[-4,-18,6,-18,4,-4],null);stroke(red,2,[2,-16,4,-7])}
      if(kind==='dragon'){
        poly('#8a432b',[-9,-17,-16,-15,-16,-2,-9,0,-7,-12]);
        rect(-15,-12,6,3,'#dfa44e');rect(-13,-10,2,2,gold);
      }
      portrait(3,-31,.88,kind==='cycle'?-.28:0);
      tube([-5,-14,2,-6,14,-6],7,sleeve,kind==='cycle'?cyan:null);
      oval(15,-6,4,3,kind==='cycle'?ink:skin);
    },scale);
  }

  function hoverboard(){
    const bounce=sin(t*4);
    at(0,-11+3*bounce,.046*wave,()=>{
      jet(-33,0,30,5);
      poly(navy,[-39,-6,-27,-4,26,-4,44,-10,39,-1,24,4,-33,5]);
      poly(cyan,[-35,1,23,0,40,-6,28,1,-31,4],null);
      poly(gold,[-33,-4,-42,-12,-28,-10,-17,-4]);
      rect(-16,-3,33,2,steel);
      tube([-9,-18,-22,-13,-19,-7],9,navy,steel);boot(-19,-7,orange);
      tube([0,-33,14,-27,25,-18],8,orange,gold);oval(27,-17,4,4,skin);
      poly(gold,[-19,-18,-18,-30,-23,-37,-10,-40,5,-39,10,-31,7,-20,-2,-15]);
      poly(orange,[-18,-31,-14,-21,6,-23,3,-16,-15,-17],null);
      tube([-7,-19,8,-22,16,-8],9,navy,steel);boot(17,-7,orange);
      portrait(6,-50,1.07,.06);
      tube([-8,-32,-19,-30,-32,-37+2*wave],9,orange,gold);oval(-34,-38+2*wave,4,4,skin);
      stroke(cream,1,[2,-33,3,-26]);
    });
  }
  function wing(x,y,angle,back) {
    at(x,y,angle,()=>{
      const base=back?'#156657':'#209755';
      poly(base,[0,0,-12,-34,-47,-46,-36,-33,-51,-34,-40,-21,-47,-20,-29,-7,-31,-4,-15,2]);
      for(let i=0;i<4;i++){
        const X=-46+i*4,Y=-44+i*11;
        poly(back?'#217860':'#54c64b',[-4,-7,X,Y,X+14,Y+5,-10,-18],ink,1);
        stroke(back?'#72b668':'#c6f353',1,[X+4,Y+2,X+15,Y+6,-11,-15]);
      }
      stroke('#a1de4a',2,[0,-2,-12,-31,-34,-40]);
    });
  }
  function dragon(){
    at(0,-27+3*wave,0,()=>{
      wing(10,-8,.35+.52*wave,true);
      for(let j=0;j<2;j++)tube([-16+j*37,3,-19+j*37,12,-25+j*37,15],7,rust);
      const tail=-1+6*sin(phase+.4);
      tube([-15,2,-33,9,-46,10,-57,4,-62,tail-7],7,orange,gold);
      poly('#65c853',[-61,tail-4,-72,tail-12,-68,tail-13,-71,tail-23,-62,tail-18,-58,tail-21,-57,tail-12]);
      oval(-1,0,29,14,orange);
      oval(2,4,21,9,'#ffcf75',null);
      for(let j=-10;j<=10;j+=5)stroke(orange,1,[j,0,j-2,8,j,11]);
      tube([14,1,23,-6,31,-18],19,orange,gold);
      poly('#713839',[-18,-10,-15,-17,-4,-15,9,-17,15,-10,6,-4,-10,-4]);
      stroke('#804328',4,[-6,-10,-4,12]);rect(-6,3,6,4,gold);
      wing(-16,-8,.04+.66*wave,false);
      stroke(gold,2,[-23,0,-17,-4,-11,-3]);
      for(const j of [-1,1]){
        tube([j*15,4,j*15+3,12,j*15-3,19+wave*2],8,orange,gold);
        for(let k=0;k<3;k++)rect(j*15-8+k*3,20+wave*2,2,3,cream);
      }
      rider(-6,-15,rust,.85,.16);
      tube([-6,-14,5,-11,2,0],7,'#775533','#c99554');boot(3,0,rust);
      at(36,-19,.08*wave,()=>{
        poly(orange,[-16,0,-20,-12,-9,-9,-5,-15,9,-12,14,-5,24,-3,26,3,20,9,7,12,-8,8]);
        poly(wine,[4,3,25,2,20,9,10,10],null);
        poly(white,[8,3,12,3,10,7],null);rect(20,-2,3,2,ink);
        oval(7,-5,4,5,cream);rect(7,-8,3,6,'#12604a');rect(8,-7,1,2,white);
        tube([-4,-8,-8,-15,-17,-17,-22,-12,-22,-6,-17,-4,-14,-8],5,'#b86820',gold);
        stroke(lemon,1,[-19,-15,-17,-11]);stroke(lemon,1,[-12,-16,-13,-12]);
      });
    });
  }

  function golden(){
    at(0,-34+3*wave,-.18,()=>{
      for(let i=0;i<16;i++){
        const y=sin(i*7)*25, extent=42+sin(phase+i*5)*18;
        poly(i%2?gold:lemon,[18,y,-extent,y+7,3,y-6],null);
        sparkle(-extent+2,y,1+i%3,cream);
      }
      oval(0,0,38,21,lemon,null);oval(0,0,32,17,cream,null);
      tube([-9,4,-24,9,-41,9+4*wave],10,navy,blue);
      tube([-8,5,-24,14,-36,19],10,navy,steel);
      tube([-37,19,-46,22],9,ink,gold);
      tube([-10,5,9,-1],19,'#343980',blue);
      tube([4,-2,23,4,42,2],9,navy,blue);
      oval(47,2,6,6,skin);rect(39,-3,3,10,gold);
      portrait(17,-15,1,.09);
      tube([5,-3,-6,-10,-21,-9],9,navy,steel);oval(-24,-10,4,4,skin);
      stroke(gold,3,[2,-11,10,2,8,7]);stroke(white,5,[-12,-3,-9,12]);
      stroke(cream,3,[-10,6,-27,3,-41,6*wave]);
    });
  }
  function ninja(){
    const y=-24-(active?Math.abs(wave)*5:0),x=active?17:3;
    function leg(s){
      const a=phase+(s<0?PI:0);
      const knee=active?sin(a)*15+6:s*6;
      const foot=active?sin(a-.75)*23:s*9;
      const level=active?-4-Math.max(0,-cos(a-.75))*17:-4;
      tube([-4,y,knee,y+10,foot,level],9,s>0?'#35314a':navy,steel);
      boot(foot,level,red);
    }
    leg(-1);
    tube([-4,y,x,y-(active?12:20)],18,navy,'#454059');
    leg(1);
    stroke(red,2,[-8,y-4,2,y-2]);
    const top=y-(active?12:20);
    portrait(x+7,top-14,1,.1);
    for(let i=0;i<2;i++){
      const f=sin(phase+i)*5;
      stroke(wine,7,[x,top,-6,top-5,-24,top-6+f,-45,top-14-f-i*5]);
      stroke(red,4,[x,top-2,-6,top-7,-24,top-8+f,-45,top-16-f-i*5]);
    }
    tube([x-3,top+3,x-18,top+2,x-35,top-3+2*wave],9,navy,red);
    oval(x-38,top-4+2*wave,4,4,skin);
    for(let i=0;i<3;i++)rect(x-44,top-7+i*3+2*wave,5,1,skin);
    if(active)for(let i=0;i<6;i++)rect(-42-i*4,-4-(i*7+t*24)%14,9-i,2,cream);
  }
  // JFV-01. The wheel hubs lock into the shoulder pivots during deployment.
  function mecha(deploy=1){
    const lift=active?3*wave:sin(t*3);
    const emerald='#13f49b', frost='#dceaff';
    at(0,-42+lift+11*(1-deploy),0,()=>{
      function foil(x,y,angle,length){
        at(x,y,angle,()=>{
          poly(navy,[0,-5,-length+14,-10,-length,-5,-length+15,4,-7,6]);
          poly(frost,[-5,-4,-length+14,-9,-length+2,-5,-length+19,0,-12,1],null);
          stroke(gold,2,[-length+3,-5,-length+15,-8,-length+25,-7]);
          stroke(cyan,2,[-length+16,2,-14,3]);
          poly(steel,[-9,-3,-20,-5,-15,0,-7,3],null);
        });
      }
      const spread=deploy*(active?1:.7);
      foil(-12,-12,.94+spread*.15,48);
      foil(-12,-7,.12+spread*.62+.05*wave,58);
      foil(-14,-6,-.05+spread*.34+.04*wave,53);
      foil(-14,-4,-.22+spread*.12,45);
      for(const z of [-6,5]){
        const y=z+4;
        jet(-31,y,active?34:17,5);
        poly(navy,[-34,y-6,-15,y-7,-10,y+5,-34,y+6]);
        rect(-33,y-5,3,10,cyan);rect(-28,y-5,3,10,gold);
        rect(-23,y-4,10,2,light);
      }
      // Independent hip, knee and ankle poses for cruise and hover.
      for(const side of [1,-1]){
        const x=side*12+(active?4:0),y=17+side*wave*2;
        const ankle=x-(active?13+wave*3:2),foot=y+(active?10:14);
        tube([side*5,8,x,y,ankle,foot],10,navy,steel);
        poly(side===1?light:frost,[x-7,y-4,x+3,y-6,x+6,y+1,ankle+5,foot,ankle-6,foot-2]);
        stroke(blue,3,[x-4,y+1,ankle-3,foot-3]);
        oval(x,y,4,4,navy);rect(x-2,y-1,4,2,gold);
        at(ankle,foot,active ? .38 : 0,()=>{
          poly(navy,[-7,-3,3,-4,6,-1,12,1,12,5,-7,5]);
          rect(-7,2,4,3,cyan);rect(1,1,9,2,white);
          if(active)jet(-7,2,12,2);
        });
      }
      tube([11,-10,23,0,36,-8],10,navy,light);
      poly(frost,[21,-5,31,-12,37,-6,26,4,21,2]);
      oval(38,-10,5,5,steel);rect(35,-13,6,2,gold);
      poly(navy,[-20,-16,-7,-23,14,-21,22,-10,14,6,5,13,-10,10,-17,0]);
      poly(frost,[-18,-14,-3,-17,5,-9,15,-17,21,-10,9,3,-6,0]);
      poly(steel,[-9,1,4,5,13,3,10,9,-7,8]);
      stroke(gold,2,[-13,-10,4,-2,18,-11]);
      portrait(5,-30,.92,.035*wave);
      oval(5,-5,8,8,ink,gold,2);
      oval(5,-5,5+sin(t*7)*.7,5,emerald,null);
      sparkle(5,-5,3,white);
      at(-15,-10,.1*wave,()=>{
        tube([0,0,-7,13,0,20],11,navy,steel);
        poly(white,[-9,6,-2,6,6,14,1,20,-12,14]);
        stroke(blue,2,[-10,10,0,15]);
        oval(3,21,5,5,navy);rect(0,18,7,2,gold);
        poly(frost,[-15,-5,-9,-13,4,-12,10,-5,7,2,-9,4,-16,1]);
        stroke(white,2,[-13,-6,-8,-11,3,-10]);
        stroke(gold,2,[-14,0,-7,2,7,0]);
        at(-3,-5,0,()=>{
          if(facing<0)c.scale(-1,1);
          ['111010','101110','101010','101010','111111'].forEach((row,j)=>{
            [...row].forEach((v,i)=>{if(v==='1')rect(i-3,j-3,1,1,ink)});
          });
        });
      });
    });
  }
  function wheel(x,y,r,color){
    at(x,y,0,()=>{
      oval(0,0,r,r,ink);oval(0,0,r-3,r-3,navy,steel);
      oval(0,0,r-5,r-5,ink,color,3);
      for(let i=0;i<6;i++){
        const a=i*PI/3+(active?t*10:0);
        stroke(steel,2,[0,0,cos(a)*(r-7),sin(a)*(r-7)]);
      }
      oval(0,0,4,4,color);rect(-1,-2,3,3,white);
    });
  }
  function bike(){
    wheel(-31,-18,17,cyan);wheel(34,-18,17,cyan);
    if(active)jet(-42,-24,28,3);
    tube([-32,-18,2,-19,18,-38,35,-18],6,navy,steel);
    poly(navy,[-47,-36,-35,-43,-7,-36,17,-48,31,-44,46,-31,25,-32,12,-10,-6,-10,-24,-30]);
    stroke(cyan,3,[-46,-36,-25,-32,-8,-13,9,-13,17,-23]);
    poly(blue,[11,-45,25,-56,35,-46,39,-39,25,-42]);stroke(ice,2,[20,-49,26,-54,34,-46]);
    poly(light,[12,-38,31,-41,43,-32,25,-35],null);
    rider(-10,-37,navy,1,.38+.02*wave);
    tube([-12,-34,6,-33,-6,-16],9,navy,steel);
    stroke(cyan,2,[-15,-37,3,-33,-8,-19]);boot(-6,-16,ink);
    if(active)for(let i=0;i<5;i++)rect(-72+sin(phase+i)*5,-36-i*6,10+i*3,1,i%2?ice:cyan);
  }
  function car(){
    if(active)for(let i=0;i<9;i++){
      const u=(i/9+t*1.5)%1;
      oval(-42-u*25,-7-u*15,3+7*u,3+6*u,lilac,null);
    }
    stroke('#fc48fd',4,[-47,-4,38,-4,55,-7]);stroke(cyan,2,[13,-3,49,-5]);
    at(0,active?wave:0,0,()=>{
      poly(lilac,[-54,-18,-50,-32,-34,-34,-16,-49,15,-48,33,-31,55,-26,60,-12,51,-7,-51,-8]);
      poly(navy,[-30,-31,-14,-46,12,-46,30,-30]);stroke(light,2,[15,-44,27,-31]);
      tube([-48,-31,-52,-43],4,navy,steel);poly(white,[-60,-46,-37,-46,-40,-41,-59,-41]);
      rider(-6,-29,navy,.83,.08);
      poly(white,[-53,-28,-19,-32,34,-30,56,-25,51,-20,-53,-19]);
      poly('#a59ae4',[-49,-17,52,-19,58,-12,-48,-9],null);
      stroke('#ff98ee',2,[-50,-14,20,-16]);stroke(ice,2,[-21,-26,37,-28]);
      rect(37,-19,20,7,ink);rect(42,-17,11,2,steel);
      for(const x of [25,46]){
        poly(navy,[x-4,-26,x-1,-34,x+8,-34,x+10,-25]);
        rect(x,-32,8,5,gold);rect(x+1,-31,6,3,cream);
      }
      stroke(purple,1,[-23,-18,-17,-11,10,-11,15,-25]);
      rect(-53,-26,8,4,red);rect(-14,-27,7,2,navy);
    });
    wheel(-31,-13,13,purple);wheel(28,-13,13,purple);
  }
  function ship(){
    at(0,-12+3*wave,0,()=>{
      for(let i=0;i<2;i++){
        const y=-41+i*23;
        jet(-44,y,active?29:14,6,cyan);
        oval(-37,y,11,11,steel);oval(-42,y,6,10,cyan);
        poly(navy,[-41,y-10,-21,y-11,-18,y+10,-41,y+10]);
        rect(-37,y-9,3,18,gold);rect(-30,y-7,2,14,light);
      }
      poly(navy,[-34,-47,-56,-71,-33,-69,-5,-46]);stroke(gold,4,[-54,-69,-33,-67,-11,-49]);
      oval(6,-34,41,33,'#164467',gold,3);
      oval(8,-34,37,31,'#102946',cyan,1);
      stroke(ice,2,[2,-64,17,-63,31,-56,40,-45]);
      rider(-2,-28,navy,.86,.05);
      stroke(cyan,1,[-25,-49,-18,-49,-18,-43,-25,-43,-25,-49]);
      rect(-22,-47,2,2,ice);
      oval(28,-40,6,6,null,cyan,1);rect(21,-40,14,1,cyan);rect(28,-46,1,13,cyan);
      poly(navy,[-39,-38,-9,-37,8,-30,41,-31,60,-17,46,-6,-17,-5,-40,-15]);
      stroke(gold,3,[-34,-36,-10,-35,8,-28,42,-29,57,-18]);
      poly(steel,[6,-24,40,-25,50,-19,24,-20],null);rect(26,-16,18,3,cyan);
      poly(navy,[-12,-21,15,-16,-22,4,-56,6,-30,-7]);
      stroke(gold,3,[-53,5,-22,2,8,-13]);stroke(light,2,[-44,0,-15,-14]);
      stroke(steel,2,[-34,-33,-16,-32,-9,-29]);rect(1,-22,6,2,gold);
      stroke(light,2,[16,-11,36,-11,40,-13]);
      // Hull lettering stays readable even on westbound flights.
      at(-20,-27,0,()=>{
        if(facing<0)c.scale(-1,1);
        ['11101110101','01001000101','01001110101','01001000101','11001000010'].forEach((row,j)=>{
          [...row].forEach((bit,i)=>{if(bit==='1')rect(i-6,j-3,1,1,white)});
        });
      });
    });
  }
  const poses={board:hoverboard,dragon,gold:golden,ninja,cycle:bike,mecha,car,ship};
  // Draw the two sides of an era change around a shared point on the
  // route. No extra route segments or playback timers are introduced.
  function handoff(from,to,u) {
    const amount=sin(PI*u), outgoing=u<.44;
    const current=outgoing?from:to;
    kind=current.id;
    const q=outgoing?u/.44:(1-u)/.56;
    const hue=to.color;
    const shift=to.id==='dragon'? (outgoing?-6:9) :
      to.id==='gold'?(outgoing?6:-7):to.id==='ninja'?(outgoing?-6:5):0;
    at(0,shift*q,0,()=>kind==='mecha'?mecha(1-q):poses[kind]());
    // Each cue describes the incoming mount even at low animation rates.
    c.save();
    c.globalAlpha=Math.min(1,amount*2);
    for(let i=0;i<20;i++){
      const a=tau*(i/20+u*.37), radius=(13+(i%3)*6)+u*43;
      const x=cos(a)*radius,y=-39+sin(a)*radius*.64;
      if(to.id==='dragon'){
        at(x,y,a,()=>poly(i%2?'#6dc839':gold,[0,0,6,-3,10,-1,3,1],null));
      } else if(to.id==='gold'){
        stroke(i%2?lemon:gold,2,[x,y,x-5,y+7,x-1,y+6,x-9,y+14]);
      } else if(to.id==='ninja'){
        oval(x,-5-Math.abs(sin(a))*u*21,2+4*amount,2+2*amount,i%3?cream:gold,null);
      } else if(to.id==='cycle'){
        rect(x,y,2,2,ice);
      } else if(to.id==='mecha'||to.id==='car'){
        const metal=to.id==='mecha'?gold:purple;
        at(x,y,a,()=>poly(i%2?metal:ice,[-4,0,0,-2,6,-2,1,0],null));
      } else {
        stroke(i%2?ice:cyan,2,[x,y,x-8*amount,y]);
      }
    }
    if(to.id==='cycle'||to.id==='mecha'||to.id==='car'){
      // Slide both light rims between the road and the shoulder sockets.
      const road=to.id==='mecha'?1-u:u;
      const radius=to.id==='cycle'?Math.min(17,38*u):6+road*(to.id==='car'?7:11);
      for(const side of [-1,1]){
        const x=side*(15+16*road);
        const y=-52+road*(to.id==='car'?39:34);
        oval(x,y,radius,radius,null,to.id==='car'?purple:cyan,2);
        stroke(ice,1,[x-radius,y,x,y-radius,x+radius,y]);
      }
    }
    if(to.id==='ship'){
      at(-22,-24,-u*1.1,()=>poly(navy,[0,0,-36,-6,-43,-17,-8,-10],gold));
      oval(0,-38,71*amount,46*amount,null,ice,2);
    }
    c.restore();
    // A small, brief sparkle masks the costume swap.
    if(Math.abs(u-.44)<.14)sparkle(0,-36,round(22*(1-Math.abs(u-.44)/.14)),hue);
  }

  let facing;
  return function render(era,time,moving,dir,from=null,progress=1){
    active=moving;kind=era.id;facing=dir;
    t=Math.floor(time*24)/24;
    phase=t*tau*(moving?(kind==='ninja'?1.65:1.18):.55);
    wave=sin(phase);blink=t%3.7>3.56;
    c.clearRect(0,0,160,120);
    c.save();c.translate(80,106);c.scale(dir,1);
    c.lineCap='round';c.lineJoin='round';
    oval(0,0,moving?24:20,3,'#10143177',null);
    if(from && moving && progress<1)handoff(from,era,progress);
    else poses[kind]();
    c.restore();
    // Hard alpha edges preserve a clean pixel silhouette over land and sea.
    const frame=c.getImageData(0,0,160,120);
    for(let i=3;i<frame.data.length;i+=4)frame.data[i]=frame.data[i]<85?0:255;
    c.putImageData(frame,0,0);
    return sheet;
  };
}
