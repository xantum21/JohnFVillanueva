/* Pixel-art atlas. A logical pixel is approximately two screen pixels.
   The body is articulated on an integer grid, with separate outfit layers. */
function createPixelMap(canvas, project) {
  const ctx=canvas.getContext('2d');
  const sprite=document.createElement('canvas');
  sprite.width=64;sprite.height=50;
  const terrain=document.createElement('canvas');
  const land=Array.from(document.querySelectorAll('.land path'),p=>new Path2D(p.getAttribute('d')));
  const ink='#152039', white='#fff3d4', skin='#efaa71', gold='#ffcd57', coral='#fc5938';
  let cached='', c=ctx;
  function box(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function line(x,y,u,v,width,color) {
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
    for(let i=0;i<=n;i++) box(x+(u-x)*i/n-(width>>1),y+(v-y)*i/n-(width>>1),width,width,color);
  }
  function background(w,h,k,dx,dy) {
    terrain.width=w; terrain.height=h;
    c=terrain.getContext('2d');
    box(0,0,w,h,'#18547a');
    let seed=17;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<w*h/265;i++){
      const x=rand()*w,y=rand()*h;
      box(x,y,5,1,'#24668b');box(x+2,y-1,2,1,'#317a97');
    }
    // Multiple shoreline bands give the islands depth. Ignore political
    // boundaries by filling every land polygon after drawing all coasts.
    c.setTransform(k,0,0,k,dx,dy);
    c.lineJoin='round';
    for(const [width,color] of [[8,'#267c97'],[5,'#55b7b3'],[3,'#f3d795']]){
      c.lineWidth=width/k;c.strokeStyle=color;
      for(const p of land)c.stroke(p);
    }
    c.fillStyle='#63a568';
    for(const p of land)c.fill(p,'evenodd');
    c.resetTransform();
    const pixels=c.getImageData(0,0,w,h).data;
    for(let i=0;i<w*h/75;i++){
      const x=Math.floor(rand()*w),y=Math.floor(rand()*h);
      if(pixels[(y*w+x)*4]!==99)continue;
      if(rand()<.19){
        box(x,y,1,3,'#326557');box(x-2,y-1,5,2,'#30735b');
        box(x-1,y-3,3,3,'#41855f');box(x,y-4,1,2,'#a7cc70');
      }else{
        box(x,y,3,1,'#529360');box(x+1,y-1,2,1,'#91bf72');
      }
    }
    c=ctx;
  }
  // Shared portrait. Rows include the hair highlights, frames and smile.
  const face=[
    '.....########....',
    '...##hhhhhhhh##..',
    '..#hhllllhhhhhh#.',
    '.#hhllhhhhhhhhhh#',
    '.#hhhhhhhhhhhhh##',
    '#hhhhhhhhhsshhhs#',
    '#hhhhhhsssssisss#',
    '#hhhhhssiiiiisiii',
    '#hhhhhiiswwsiiws#',
    '.#hhssiiswisiisis',
    '.#hhssiissssiiss#',
    '..#hbbssiiiisssi#',
    '...#bbsssssssss#.',
    '....#bbsssiiiis#.',
    '.....#bbbsssss#..',
    '......########...'
  ];
  const colors={'#':ink,i:'#101629',h:'#332539',l:'#614058',s:skin,b:'#bf6b50',w:white};
  function avatar(id,time,moving,dir,x,y,scale){
    const board=id==='board',fly=id==='flight'&&moving,dash=id==='dash'&&moving;
    const campus=id==='campus',city=id==='city';
    const coat={board:'#ffa735',flight:'#8251cb',dash:'#d93d31',campus:'#335fc0',city:'#234867'}[id];
    const trim=board?'#37e2d2':id==='flight'?'#70ffdf':campus?'#59ebd5':gold;
    const frame=Math.floor(time*(city?12:campus?17:15))%8;
    const wave=Math.sin(frame*Math.PI/4),lift=moving?Math.abs(wave)*2:0;
    c=sprite.getContext('2d');
    c.clearRect(0,0,64,50);
    c.save();c.translate(32,44);c.scale(dir,1);
    box(-7,0,15,2,'#09223a88');box(-5,-1,11,2,'#09223a88');
    const hover=board?4+Math.round(wave):0;
    if(board){
      box(-12,-hover,24,3,ink);box(-10,1-hover,20,1,trim);
      for(const i of [-8,6])box(i,3-hover,3,1,white);
    }
    const Y=fly?-14+wave:board?-hover-9:-10-lift;
    const lean=fly?10:dash?6:moving&&!board?2:0;
    const X=fly?-6:-2;
    const shoulder=X+lean, top=Y-(fly?1:dash?6:9);
    const hx=shoulder+(fly?6:dash?4:2),hy=top-(fly?15:17);
    function limb(a,b,d,e,f,g,color){
      for(const [width,col] of [[5,ink],[3,color]]){
        line(a,b,d,e,width,col);line(d,e,f,g,width,col);
      }
    }
    function leg(side){
      const phase=(frame+(side===1?4:0))%8;
      const stride=[[-6,0],[-9,-3],[-9,-7],[-5,-8],[1,-6],[6,-4],[7,-1],[1,0]][phase];
      const fx=fly?-17+side*2:board?side*5:moving?stride[0]*(city ? .78 : 1):side*3;
      const fy=fly?Y-side*2:board?-hover-2:moving?stride[1]-2:-2;
      const knee=fly?-12:((X+fx)/2+(moving?3:1));
      limb(X,Y,knee,(Y+fy)/2+(fly?1:-1),fx,fy,side===1?'#34466b':'#27324e');
      box(fx-2,fy-1,7,4,ink);box(fx-1,fy,5,1,coral);box(fx-1,fy+1,6,1,white);
    }
    function arm(side){
      const swing=side*wave;
      const reach=fly?shoulder+21:dash?shoulder-11:board&&moving?side*10:shoulder+(moving?5+swing*6:side*3);
      const handY=fly?top+side*2+2:dash?top-2:board&&moving?top+2:top+(moving?4-swing*4:8);
      const elbow=fly?shoulder+8:dash?shoulder-6:board&&moving?side*5:shoulder+(moving?swing*5-2:side*3);
      limb(shoulder,top+1,elbow,fly?top+3:dash?top:top+5,reach,handY,campus?white:coat);
      box(reach-1,handY-1,3,3,skin);
    }
    leg(-1);arm(-1);
    if(campus||city){
      box(shoulder-9,top,7,10,ink);box(shoulder-8,top+1,5,8,'#c87735');
      box(shoulder-8,top+2,5,2,gold);
    }
    line(X,Y,shoulder,top,10,ink);line(X,Y,shoulder,top,8,coat);

    if(dash||fly){
      line(shoulder,top-1,shoulder-10,top-3+wave,3,trim);
      line(shoulder-10,top-3+wave,shoulder-16,top-2-wave,2,trim);
    }
    leg(1);
    face.forEach((row,j)=>[...row].forEach((key,i)=>{
      if(colors[key])box(hx+i-8,hy+j,1,1,colors[key]);
    }));
    if(board){
      box(hx-8,hy+2,17,4,ink);box(hx-6,hy,13,5,'#119b9e');
      box(hx-3,hy,3,5,trim);box(hx-7,hy+4,16,1,gold);
    }
    if(campus){
      box(hx-6,hy,2,9,ink);box(hx-8,hy+6,6,7,ink);
      box(hx-7,hy+7,4,5,trim);box(hx-6,hy+8,2,3,ink);
    }
    arm(1);
    if(city){
      box(shoulder+2,top,2,4,white);
      box(shoulder+2,top+1,1,4,coral);
    }
    c.restore();
    c=ctx;
    c.imageSmoothingEnabled=false;
    const width=Math.round(32*scale)*2;
    c.drawImage(sprite,Math.round(x)-width/2,Math.round(y-44*width/64),width,Math.round(50*width/64));
  }
  return function draw(view,points,t,here,era,time,running,dir) {
    const w=Math.round(canvas.clientWidth/2),h=Math.round(canvas.clientHeight/2);
    if(!w||!h)return;
    const k=Math.min(w/view[2],h/view[3]);
    const size=Math.min(1.85,w/149,h/117)*era.size;
    const dx=(w-view[2]*k)/2-view[0]*k;
    const centerY=(h-view[3]*k)/2-view[1]*k;
    // Reserve headroom for the entire arc so the camera doesn't jump
    // when the sprite reaches the northernmost point.
    const north=Math.min(...points.map(p=>p[1]));
    const dy=Math.max(centerY,40*size-north*k);
    const key=[w,h,dy,...view].join();
    if(cached!==key){
      cached=key;
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      background(w,h,k,dx,dy);
    }
    ctx.drawImage(terrain,0,0);
    const screen=([x,y])=>[x*k+dx,y*k+dy];
    const [x,y]=screen(project(here));
    for(const place of itinerary.places){
      const [u,v]=screen(project(place));
      box(u-1,v-1,3,3,'#1f485d');box(u,v,1,1,white);
    }
    const route=points.map(screen);
    for(const width of [3,1]) for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1],[u,v]=route[i];
      if(Math.abs(a-u)>600*k)continue;
      if(i<=t*96){line(a,b,u,v,width,width===3?'#923c33':gold)}
      else if(width===3 && i%4===0){box(u-1,v-1,3,3,ink);box(u,v,1,1,white)}
    }
    const [u,v]=route.at(-1);
    if(Math.hypot(x-u,y-v)>14){
      box(u-1,v-17,3,18,ink);box(u,v-16,1,16,white);
      box(u+1,v-17,12,8,ink);box(u+2,v-16,10,6,coral);box(u+2,v-16,10,1,gold);
    }
    avatar(era.id,time,running,dir,x,y,size);
  };
}
