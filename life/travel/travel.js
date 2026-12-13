const $=s=>document.querySelector(s);
const { title }=itinerary;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const atlas=createAtlas(()=>{ dirty=true; });
let {legs, groups}=itinerary.build(itinerary.draft);
let active, current, elapsed=0, duration=0, running=false, paused=false, limit=0, dirty=true;
let frameTime=0, lastPaint=0, clock=0;

function selectYear(i) {
  active=i;
  const group=groups[i];
  $('#prev').disabled=i===0;
  $('#next').disabled=i===groups.length-1;
  $('#yearRange').value=i;
  $('#yearRange').setAttribute('aria-valuetext',group.year+', '+group.label);
  $('#selectedYear').textContent=group.year;
  const buttons=$('#years').children;
  Array.from(buttons).forEach((b,j)=>j===i ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current'));
  const b=buttons[i];
  const offset=Math.floor(($('#years').clientWidth / b.offsetWidth - 1)/2);
  $('#years').scrollTo({left:b.offsetLeft-$('#years').offsetLeft-offset*b.offsetWidth,
    behavior:motion.matches?'instant':'smooth'});
  $('#originArt').hidden=i!==0;
  $('#itinerary').hidden=i===0;
  $('#stops').replaceChildren(...group.ids.map((id,k)=>{
    const leg=legs[id], li=document.createElement('li'), button=document.createElement('button');
    button.innerHTML='<span>'+String(k+1).padStart(2,'0')+'</span>';
    if (leg.type==='link') button.append('↩ ');
    button.append(title(leg.to));
    if (leg.type==='link') {
      const label=document.createElement('small');
      label.textContent=leg.reviewed?'Return':'Suggested';
      button.append(label);
    }
    button.onclick=()=>start(id,id);
    li.append(button);
    return li;
  }));
}
function show(leg) {
  if (active!==leg.stop.group) selectYear(leg.stop.group);
  const {stop,from,to,type,reviewed}=leg;
  const link=type==='link', origin=type==='origin';
  const ids=groups[active].ids, index=ids.indexOf(leg.index);
  $('#chapter').textContent=origin?'Chapter 01':'Chapter '+String(active+1).padStart(2,'0');
  $('#date').textContent=link ? 'After '+(stop.when || stop.year) : stop.when || 'Origins';
  $('#place').textContent=to.place;
  $('#region').textContent=link ? (reviewed?'Return from ':'Suggested connection from ')+title(from) : stop.region;
  $('#desc').textContent=link ? (reviewed ? 'This return is marked in the flight log.' :
    'The next trip starts here. This connection is a suggestion until I confirm it in the flight log.') : stop.desc;
  $('#step').textContent=(index+1)+' / '+ids.length;
  const list=$('#stops');
  Array.from(list.children).forEach((li,k)=>k===index ? li.firstChild.setAttribute('aria-current','true') : li.firstChild.removeAttribute('aria-current'));
  const item=list.children[index];
  if (item) {
    const offset=item.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if (offset<0 || offset+item.offsetHeight>list.clientHeight) list.scrollTop+=offset-list.clientHeight/2+item.offsetHeight/2;
  }
  $('#route').textContent=leg.stationary?title(to):title(from)+' → '+title(to);
  $('#announce').textContent=($('#date').textContent+' · '+$('#route').textContent);
}
function controls() {
  $('#atlas').classList.toggle('paused',paused);
  $('#play').classList.toggle('pause',running);
  $('#play span').textContent=running?'Pause':paused?'Resume':current.index===legs.length-1?'Run again':'Run timeline';
  $('#status').textContent=current.type==='origin'?'Starting point':
    current.type==='link' ? (current.reviewed?'Return':'Suggested return') :
    paused?'Paused':running && elapsed<duration?'On the run':'Arrived';
}
function load(index) {
  current=legs[index];
  elapsed=0;
  show(current);
  const radians=atlas.setLeg(current);
  duration=current.stationary || motion.matches ? 0 : 1600+Math.min(3400,radians*1400);
  dirty=true;
  controls();
}
function start(first,last) {
  limit=last;
  running=true;paused=false;
  load(first);
}
function chapter(i) {
  if (i===0) {
    running=false;paused=false;
    load(0);
  } else start(groups[i].ids[0],groups[i].ids.at(-1));
}
function pause() {
  if (!running) return;
  running=false;paused=true;
  controls();
}
function tick(now) {
  const dt=frameTime? Math.min(now-frameTime,100):0;
  frameTime=now;
  const visible=!document.hidden && !$('#flightLog').open;
  if (running && visible) {
    elapsed+=dt*Number($('#rate').value);
    if (elapsed>=duration+(motion.matches?1450:950)) {
      if (current.index===limit) {
        running=false;controls();dirty=true;
      } else load(current.index+1);
    }
  }
  const moving=elapsed<duration;
  if (visible && !paused && !motion.matches) clock+=dt/1000;
  const interval=moving?1000/60:1000/24;
  if (visible && (dirty || (!paused && !motion.matches && now-lastPaint>=interval-1))) {
    const t=duration?Math.min(1,elapsed/duration):1;
    const eased=t*t*(3-2*t);
    atlas.draw(eased,clock,moving);
    dirty=false;lastPaint=now;
    if (t===1 && running && $('#status').textContent==='On the run') controls();
  }
  requestAnimationFrame(tick);
}
$('#years').replaceChildren(...groups.map((g,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<strong>'+g.year+'</strong>';
  b.append(g.label);
  b.onclick=()=>chapter(i);
  return b;
}));
const yearBar=$('#years');
yearBar.addEventListener('keydown',event=>{
  const index=Array.from(yearBar.children).indexOf(event.target);
  const choices={Home:0,End:groups.length-1,ArrowLeft:index-1,ArrowRight:index+1};
  if (!Object.hasOwn(choices,event.key)) return;
  event.preventDefault();
  const next=Math.min(groups.length-1,Math.max(0,choices[event.key]));
  chapter(next);
  yearBar.children[next].focus({preventScroll:true});
});
function syncArrows() {
  $('#earlier').disabled=yearBar.scrollLeft<1;
  $('#later').disabled=yearBar.scrollLeft+yearBar.clientWidth>=yearBar.scrollWidth-1;
}
yearBar.onscroll=syncArrows;
new ResizeObserver(()=>{
  const slots=Math.max(2,Math.round(yearBar.clientWidth/143));
  yearBar.style.setProperty('--slot',100 / slots+'%');
  if (active!=null) yearBar.scrollLeft=Math.max(0,active-Math.floor((slots-1)/2))*yearBar.clientWidth/slots;
  syncArrows();
}).observe(yearBar);
for (const [element,sign] of [['#earlier',-1],['#later',1]]) {
  $(element).onclick=()=>yearBar.scrollBy({left:sign*yearBar.clientWidth,behavior:motion.matches?'instant':'smooth'});
}
$('#lastYear').textContent=groups.at(-1).year;
$('#yearRange').max=groups.length-1;
$('#yearRange').oninput=e=>chapter(Number(e.target.value));
$('#prev').onclick=()=>chapter(active-1);
$('#next').onclick=()=>chapter(active+1);
$('#replay').onclick=()=>chapter(active||1);
$('#play').onclick=()=>{
  if (running) return pause();
  if (paused) {
    running=true;paused=false;controls();
  } else start(current.index===legs.length-1?1:current.index+1,legs.length-1);
  if (!musicOn && !userMuted) musicPlay();
};
motion.onchange=()=>{if (motion.matches) duration=0;dirty=true;};
document.addEventListener('visibilitychange',()=>{frameTime=0;});
chapter(0);
setupFlightLog({
  onOpen:pause,
  onClose(){
    const prior=current;
    ({legs,groups}=itinerary.build(itinerary.draft));
    active=undefined;running=paused=false;
    const match=legs.find(l=>l.stop.id===prior.stop.id && l.type===prior.type && itinerary.same(l.to,prior.to));
    load((match || legs.find(l=>l.stop.id===prior.stop.id)).index);
    elapsed=duration;controls();
  },
  preview(id){
    const index=legs.findIndex(l=>l.stop.id===id);
    const first=Math.min(index+1,legs.length-1);
    const last=legs[first].type==='link' ? Math.min(first+1,legs.length-1) : first;
    start(first,last);
    $('#atlas').scrollIntoView({block:'nearest'});
  }
});
requestAnimationFrame(tick);

/* ===================== BACKGROUND MUSIC =====================
   Tracks play in order and loop. Paths are relative to this page,
   so keep the audio folder next to the HTML file. */
const TRACKS=[
 {title:'Horizon Run',src:'audio/horizon-run-1.mp3'},
 {title:'Horizon Run II',src:'audio/horizon-run-2.mp3'}
];
const MUSIC_VOLUME=.5;
const bgm=$('#bgm'),musicBox=$('#music'),musicToggle=$('#musicToggle'),musicNext=$('#musicNext'),musicLabel=$('#musicLabel');
let tIdx=0,musicOn=false,userMuted=false,fadeRaf=0,resumeOnShow=false;
try{userMuted=localStorage.getItem('jfvTravelMusic')==='off'}catch(e){}
function musicUI(state){musicBox.dataset.state=state;musicToggle.setAttribute('aria-pressed',state==='on');musicNext.hidden=state!=='on'||TRACKS.length<2;musicLabel.innerHTML=state==='on'?`♪ ${TRACKS[tIdx].title}<span class="mcount"> · ${tIdx+1}/${TRACKS.length}</span>`:state==='error'?'♪ Music unavailable':'♪ Music off';musicToggle.setAttribute('aria-label',state==='on'?'Pause background music':'Play background music')}
function loadTrack(i){tIdx=(i+TRACKS.length)%TRACKS.length;bgm.src=TRACKS[tIdx].src;if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:TRACKS[tIdx].title,artist:'John F. Villanueva',album:'My journey · Travel timeline'})}
function fadeTo(v,ms,then){cancelAnimationFrame(fadeRaf);let from=bgm.volume,t0=performance.now();(function step(now){let t=ms?Math.min(1,(now-t0)/ms):1;try{bgm.volume=from+(v-from)*t}catch(e){}if(t<1)fadeRaf=requestAnimationFrame(step);else then?.()})(t0)}
function musicPlay(){if(!bgm.getAttribute('src'))loadTrack(tIdx);try{bgm.volume=0}catch(e){}let pr=bgm.play();musicOn=true;musicUI('on');if(pr&&pr.then)pr.then(()=>fadeTo(MUSIC_VOLUME,1200)).catch(err=>{musicOn=false;musicUI(err&&err.name==='NotAllowedError'?'off':'error')});else fadeTo(MUSIC_VOLUME,1200)}
function musicPause(){musicOn=false;musicUI('off');fadeTo(0,450,()=>{if(!musicOn)bgm.pause()})}
function remember(v){try{localStorage.setItem('jfvTravelMusic',v)}catch(e){}}
musicToggle.onclick=()=>{if(musicOn){userMuted=true;remember('off');musicPause()}else{userMuted=false;remember('on');musicPlay()}};
musicNext.onclick=()=>{loadTrack(tIdx+1);if(musicOn)musicPlay()};
bgm.addEventListener('ended',()=>{loadTrack(tIdx+1);if(musicOn)musicPlay()});
bgm.addEventListener('error',()=>{if(musicOn){musicOn=false;musicUI('error')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(musicOn){resumeOnShow=true;bgm.pause()}}else if(resumeOnShow){resumeOnShow=false;if(musicOn)bgm.play().catch(()=>{musicOn=false;musicUI('off')})}});
musicUI("off");
