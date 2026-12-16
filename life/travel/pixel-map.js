/* Pixel-art atlas. A logical pixel is approximately two screen pixels.
   The body is articulated on an integer grid, with separate outfit layers. */
function createPixelMap(canvas, project) {
  const ctx=canvas.getContext('2d');
  const renderSprite=createTravelSprite();
  const terrain=document.createElement('canvas');
  const land=Array.from(document.querySelectorAll('.land path'),p=>new Path2D(p.getAttribute('d')));
  const ink='#152039', white='#fff3d4', gold='#ffcd57', coral='#fc5938';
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
  return function draw(view,points,t,here,era,time,running,dir,from,progress) {
    const w=Math.round(canvas.clientWidth/2),h=Math.round(canvas.clientHeight/2);
    if(!w||!h)return;

    const size=Math.min(1.42,w/180,h/144);
    const margin=72*size;
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const k=Math.min(w/view[2], h/view[3],
      (w-2*margin)/Math.max(.01,Math.max(...xs)-Math.min(...xs)),
      (h-54*size-32)/Math.max(.01,Math.max(...ys)-Math.min(...ys)));
    const left=Math.min(...points.map(p=>p[0]))*k;
    const right=Math.max(...points.map(p=>p[0]))*k;
    const dx=Math.max(margin-left,Math.min(w-margin-right,(w-view[2]*k)/2-view[0]*k));
    const centerY=(h-view[3]*k)/2-view[1]*k;
    // Reserve headroom for the entire arc so the camera doesn't jump
    // when the sprite reaches the northernmost point.
    const north=Math.min(...points.map(p=>p[1]));
    const dy=Math.max(54*size-north*k,Math.min(centerY,h-32-Math.max(...ys)*k));
    const key=[w,h,dx,dy,...view].join();
    if(cached!==key){
      cached=key;
      if(canvas.width!==2*w || canvas.height!==2*h){canvas.width=2*w;canvas.height=2*h;}
      background(w,h,k,dx,dy);
    }
    ctx.setTransform(2,0,0,2,0,0);
    ctx.imageSmoothingEnabled=false;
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
    ctx.resetTransform();
    const sprite=renderSprite(era,time,running,dir,from,progress);
    ctx.drawImage(sprite,Math.round(x*2-80*size),Math.round(y*2-106*size),Math.round(160*size),Math.round(120*size));
  };
}
