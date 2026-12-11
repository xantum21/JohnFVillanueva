/* =====================================================================
   TRIP DATA: edit this block to change the destinations.
   - Each chapter is one stop on the running-route strip (usually one year).
   - Stops play in order. lat / lon are decimal degrees (west / south negative).
   - Every chapter's first stop starts from HOME unless the chapter sets `from`.
   - Add `from: HOME` (or another place) to a later stop to start a separate trip.
   - short: optional short label. when: month / date shown on the card.
   - nav: optional quick-jump button. note: optional caveat under the card.
   ===================================================================== */
const HOME={place:'San Francisco Bay Area',short:'Bay Area',lat:37.77,lon:-122.42};
const SFO={place:'San Francisco (SFO)',short:'SFO',lat:37.62,lon:-122.38};
const MELBOURNE={place:'Melbourne',lat:-37.81,lon:144.96};
const HOUSTON={place:'Houston',lat:29.76,lon:-95.37};

const chapters=[
 {year:'Origins',label:'Bay Area',nav:'Origins',stops:[
  {place:'San Francisco Bay Area',short:'Bay Area',region:'California · United States',lat:37.77,lon:-122.42,desc:'Home base in Northern California, where the story starts.'}]},

 {year:'1999',label:'Melbourne',nav:'Australia',stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'Autumn 1999',lat:-37.81,lon:144.96,desc:'The first big crossing of the Pacific, and the start of a childhood in Australia.'}]},

 {year:'2000',label:'Queensland',from:SFO,stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'October 2000',lat:-37.81,lon:144.96,desc:'Back across the Pacific, SFO to Melbourne.'},
  {place:'Brisbane',region:'Queensland · Australia',when:'October 2000',lat:-27.47,lon:153.03,desc:'North to Queensland’s capital.'},
  {place:'Gold Coast',region:'Queensland · Australia',when:'October 2000',lat:-28.02,lon:153.40,desc:'Sun and surf on the Gold Coast.'}]},

 {year:'2001',label:'Sydney',from:MELBOURNE,stops:[
  {place:'Sydney',region:'New South Wales · Australia',when:'July 2001',lat:-33.87,lon:151.21,desc:'Melbourne to Sydney, Australia’s harbour city.'}]},

 {year:'2002',label:'Phillip Island',from:MELBOURNE,stops:[
  {place:'Phillip Island',region:'Victoria · Australia',when:'December 2002',lat:-38.49,lon:145.23,desc:'A summer trip from Melbourne down to Phillip Island.'}]},

 {year:'2003',label:'Auckland & Vegas',nav:'Back to the U.S.',from:MELBOURNE,stops:[
  {place:'Auckland',region:'New Zealand',when:'January 1, 2003',lat:-36.85,lon:174.76,desc:'Melbourne to Auckland on New Year’s Day.'},
  {place:'San Francisco (SFO)',short:'SFO',region:'California · United States',when:'January 2, 2003',lat:37.62,lon:-122.38,desc:'Auckland to SFO, back across the Pacific to California.'},
  {place:'Las Vegas',region:'Nevada · United States',when:'January 3, 2003',lat:36.17,lon:-115.14,desc:'Straight on to Las Vegas.'}]},

 {year:'2004',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'April 2004',lat:28.38,lon:-81.56,desc:'A spring trip to Walt Disney World in Orlando.'}]},

 {year:'2005',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'April 2005',lat:28.38,lon:-81.56,desc:'Back to Walt Disney World the following April.'}]},

 {year:'2006',label:'Virginia & DC',stops:[
  {place:'Virginia Beach',region:'Virginia · United States',when:'June 2006',lat:36.85,lon:-75.98,desc:'The Atlantic coast at Virginia Beach.'},
  {place:'Busch Gardens Williamsburg',short:'Williamsburg',region:'Virginia · United States',when:'June 2006',lat:37.23,lon:-76.65,desc:'Busch Gardens in historic Williamsburg.'},
  {place:'Washington, DC',short:'Washington, DC',region:'United States',when:'June 2006',lat:38.91,lon:-77.04,desc:'The nation’s capital.'}]},

 {year:'2008',label:'Niagara & Toronto',stops:[
  {place:'Niagara Falls',region:'Canada / United States',when:'July 2008',lat:43.08,lon:-79.07,desc:'The falls on the U.S.–Canada border.'},
  {place:'Toronto',region:'Ontario · Canada',when:'July 2008',lat:43.65,lon:-79.38,desc:'Across into Canada’s largest city.'}]},

 {year:'2009',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'December 2009',lat:28.38,lon:-81.56,desc:'Walt Disney World in December.'}]},

 {year:'2010',label:'Oregon road trip',stops:[
  {place:'Crescent City',region:'California · United States',when:'July 2010',lat:41.76,lon:-124.20,desc:'Up the coast to Crescent City, near the Oregon line.'},
  {place:'Crater Lake',region:'Oregon · United States',when:'July 2010',lat:42.94,lon:-122.10,desc:'The deep blue of Crater Lake National Park.'},
  {place:'Medford',region:'Oregon · United States',when:'July 2010',lat:42.33,lon:-122.87,desc:'Medford, in Southern Oregon.'}]},

 {year:'2011',label:'DC & Virginia',stops:[
  {place:'Washington, DC',region:'United States',when:'July 2011',lat:38.91,lon:-77.04,desc:'Back to the nation’s capital.'},
  {place:'Virginia Beach',region:'Virginia · United States',when:'July 2011',lat:36.85,lon:-75.98,desc:'And back to the beach.'}]},

 {year:'2012',label:'Singapore & AU',stops:[
  {place:'Los Angeles',region:'California · United States',when:'June 2012',lat:34.05,lon:-118.24,desc:'A June trip down to Los Angeles.'},
  {place:'Singapore',region:'Southeast Asia',when:'August 2012',lat:1.35,lon:103.82,desc:'First stop of an August trip: Singapore.',from:HOME},
  {place:'Gold Coast',region:'Queensland · Australia',when:'August 2012',lat:-28.02,lon:153.40,desc:'Back to the Gold Coast.'},
  {place:'Brisbane',region:'Queensland · Australia',when:'August 2012',lat:-27.47,lon:153.03,desc:'Up the road to Brisbane.'},
  {place:'Melbourne',region:'Victoria · Australia',when:'August 2012',lat:-37.81,lon:144.96,desc:'And back to Melbourne.'}]},

 {year:'2014',label:'Yosemite',stops:[
  {place:'Yosemite National Park',short:'Yosemite',region:'California · United States',when:'August 2014',lat:37.87,lon:-119.54,desc:'Granite walls and waterfalls in Yosemite.'}]},

 {year:'2015',label:'Canyon country',stops:[
  {place:'Las Vegas',region:'Nevada · United States',when:'September 2015',lat:36.17,lon:-115.14,desc:'Starting point for a canyon road trip.'},
  {place:'Grand Canyon',region:'Arizona · United States',when:'September 2015',lat:36.06,lon:-112.14,desc:'The Grand Canyon.'},
  {place:'Zion National Park',short:'Zion',region:'Utah · United States',when:'September 2015',lat:37.30,lon:-113.03,desc:'Red cliffs of Zion National Park.'},
  {place:'Las Vegas',region:'Nevada · United States',when:'September 2015',lat:36.17,lon:-115.14,desc:'Back to Las Vegas to close the loop.'}]},

 {year:'2016',label:'Arizona & CA',stops:[
  {place:'Arizona',region:'United States',when:'May 2016',lat:34.3,lon:-111.7,desc:'A May trip to Arizona. The marker represents the state, not a specific city.'},
  {place:'Monterey',region:'California · United States',when:'June 2016',lat:36.60,lon:-121.89,desc:'Down the coast to Monterey.',from:HOME},
  {place:'Disneyland',region:'Anaheim, California · United States',when:'June 2016',lat:33.81,lon:-117.92,desc:'A June visit to Disneyland.',from:HOME},
  {place:'Disneyland',region:'Anaheim, California · United States',when:'December 2016',lat:33.81,lon:-117.92,desc:'Back to Disneyland in December.',from:HOME}]},

 {year:'2017',label:'Bahamas',nav:'Islands & beyond',stops:[
  {place:'The Bahamas',region:'Caribbean',when:'July 2017',lat:24.25,lon:-76.5,desc:'A Caribbean summer. The marker represents the country, not a specific island.'}]},

 {year:'2018',label:'Seattle',stops:[
  {place:'Seattle',region:'Washington · United States',when:'August 2018',lat:47.61,lon:-122.33,desc:'Up the coast to Seattle.'}]},

 {year:'2019',label:'Australia & Fiji',stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'April 2019',lat:-37.81,lon:144.96,desc:'Back to Melbourne to start a big April trip.'},
  {place:'Gold Coast',region:'Queensland · Australia',when:'April 2019',lat:-28.02,lon:153.40,desc:'North to the Gold Coast.'},
  {place:'Sunshine Coast',region:'Queensland · Australia',when:'April 2019',lat:-26.65,lon:153.07,desc:'Further up to the Sunshine Coast.'},
  {place:'Kuranda',region:'Far North Queensland · Australia',when:'April 2019',lat:-16.82,lon:145.64,desc:'Up into the rainforest village of Kuranda.'},
  {place:'Brisbane',region:'Queensland · Australia',when:'April 2019',lat:-27.47,lon:153.03,desc:'Back down to Brisbane.'},
  {place:'Fiji',region:'South Pacific',when:'April 2019',lat:-17.8,lon:178,desc:'Out to Fiji in the South Pacific.'},
  {place:'Hong Kong',region:'East Asia',when:'April 2019',lat:22.32,lon:114.17,desc:'Last stop of the trip: Hong Kong.'},
  {place:'Las Vegas',region:'Nevada · United States',when:'2019',lat:36.17,lon:-115.14,desc:'A separate trip to Las Vegas.',from:HOME}]},

 {year:'2021',label:'Disneyland & Vegas',stops:[
  {place:'Disneyland',region:'Anaheim, California · United States',when:'June 2021',lat:33.81,lon:-117.92,desc:'Disneyland in June.'},
  {place:'Las Vegas',region:'Nevada · United States',when:'July 2021',lat:36.17,lon:-115.14,desc:'Las Vegas in July.',from:HOME}]},

 {year:'2022',label:'Move to Houston',nav:'Houston years',stops:[
  {place:'Houston',region:'Texas · United States',when:'July 2022',lat:29.76,lon:-95.37,desc:'A July trip to Houston.'},
  {place:'Sedona',region:'Arizona · United States',when:'August 2022',lat:34.87,lon:-111.76,desc:'Day one of the drive east: Sedona’s red rocks.',from:HOME},
  {place:'Albuquerque',region:'New Mexico · United States',when:'August 2022',lat:35.08,lon:-106.65,desc:'On through Albuquerque.'},
  {place:'Austin',region:'Texas · United States',when:'August 2022',lat:30.27,lon:-97.74,desc:'Into Texas, by way of Austin.'},
  {place:'Houston',region:'Texas · United States',when:'August 2022',lat:29.76,lon:-95.37,desc:'Arrived in Houston, home base for the next year.'},
  {place:'Pittsburgh',region:'Pennsylvania · United States',when:'August 2022',lat:40.44,lon:-79.99,desc:'A trip up to Pittsburgh, Pennsylvania.'},
  {place:'Houston',region:'Texas · United States',when:'August 2022',lat:29.76,lon:-95.37,desc:'Back to Houston.'},
  {place:'Cleveland',region:'Ohio · United States',when:'November 2022',lat:41.50,lon:-81.69,desc:'A November trip to Cleveland, Ohio.',from:HOUSTON},
  {place:'San Francisco (SFO)',short:'SFO',region:'California · United States',when:'December 2022',lat:37.62,lon:-122.38,desc:'IAH to SFO in December.',from:HOUSTON}]},

 {year:'2023',label:'Drive back west',from:HOUSTON,stops:[
  {place:'Meteor Crater',region:'Arizona · United States',when:'September 2023',lat:35.03,lon:-111.02,desc:'Leaving Houston and heading west: Meteor Crater.'},
  {place:'Petrified Forest National Park',short:'Petrified Forest',region:'Arizona · United States',when:'September 2023',lat:34.91,lon:-109.81,desc:'The painted desert of Petrified Forest National Park.'},
  {place:'Flagstaff',region:'Arizona · United States',when:'September 2023',lat:35.20,lon:-111.65,desc:'Up into the pines at Flagstaff.'},
  {place:'Palm Springs & Indio',short:'Palm Springs',region:'California · United States',when:'September 2023',lat:33.78,lon:-116.39,desc:'Back into California through the Coachella Valley.'},
  {place:'Home to the Bay Area',short:'Bay Area',region:'California · United States',when:'September 2023',lat:37.77,lon:-122.42,desc:'Home again in Northern California.'},
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'December 2023',lat:28.38,lon:-81.56,desc:'Walt Disney World in December.',from:HOME}]},

 {year:'2024',label:'Japan',nav:'Japan',stops:[
  {place:'Funabashi',region:'Chiba · Japan',when:'March 2024',lat:35.69,lon:139.98,desc:'Landing in Japan and starting out in Funabashi.'},
  {place:'Tokyo DisneySea',short:'DisneySea',region:'Chiba · Japan',when:'March 2024',lat:35.63,lon:139.89,desc:'A day at Tokyo DisneySea.'},
  {place:'Chichibu',region:'Saitama · Japan',when:'March 2024',lat:35.99,lon:139.09,desc:'Into the mountains at Chichibu.'},
  {place:'Tokyo',region:'Japan',when:'March 2024',lat:35.68,lon:139.69,desc:'The capital.'},
  {place:'Yokohama',region:'Kanagawa · Japan',when:'March 2024',lat:35.44,lon:139.64,desc:'Down to the port city of Yokohama.'},
  {place:'Hakone',region:'Kanagawa · Japan',when:'March 2024',lat:35.23,lon:139.11,desc:'Hot springs and Mt. Fuji views in Hakone.'},
  {place:'Aichi',region:'Japan',when:'March 2024',lat:35.18,lon:136.91,desc:'West to Aichi Prefecture.'},
  {place:'Osaka',region:'Japan',when:'March 2024',lat:34.69,lon:135.50,desc:'Osaka, Japan’s kitchen.'},
  {place:'Kyoto',region:'Japan',when:'March 2024',lat:35.01,lon:135.77,desc:'Temples and old streets in Kyoto.'},
  {place:'Fukuoka',region:'Kyushu · Japan',when:'March 2024',lat:33.59,lon:130.40,desc:'All the way to Fukuoka on Kyushu.'},
  {place:'Tokyo',region:'Japan',when:'April 2024',lat:35.68,lon:139.69,desc:'Back to Tokyo in April.',from:HOME},
  {place:'Honolulu',region:'Hawaiʻi · United States',when:'November 2024',lat:21.31,lon:-157.86,desc:'Out to Honolulu in November.',from:HOME}]},

 {year:'2025',label:'Colorado & Midwest',stops:[
  {place:'Colorado Springs',region:'Colorado · United States',when:'April 2025',lat:38.83,lon:-104.82,desc:'Colorado Springs, at the foot of Pikes Peak.'},
  {place:'Denver',region:'Colorado · United States',when:'June 2025',lat:39.74,lon:-104.99,desc:'Back to Colorado for Denver in June.',from:HOME},
  {place:'Detroit',region:'Michigan · United States',when:'December 2025',lat:42.33,lon:-83.05,desc:'A December trip to Detroit.',from:HOME},
  {place:'Toledo',region:'Ohio · United States',when:'December 2025',lat:41.65,lon:-83.54,desc:'Just down the road to Toledo, Ohio.'}]},

 {year:'2026',label:'Florida to Iowa',stops:[
  {place:'Sarasota',region:'Florida · United States',when:'April 2026',lat:27.34,lon:-82.53,desc:'Florida’s Gulf Coast in Sarasota.'},
  {place:'Woodstock',region:'Virginia · United States',when:'June 2026',lat:38.88,lon:-78.51,desc:'Woodstock, in Virginia’s Shenandoah Valley.',from:HOME},
  {place:'Creston',region:'Iowa · United States',when:'October 2026',lat:41.06,lon:-94.36,desc:'Creston, in southwest Iowa.',from:HOME}]}
];
/* ========================= end of trip data ========================= */

const stops=[],groups=[];
chapters.forEach(c=>{const ids=c.stops.map((s,k)=>{s.start=s.from||(k===0?(c.from||HOME):null);return stops.push(s)-1});groups.push({year:c.year,label:c.label,nav:c.nav,note:c.note,ids})});

/* John avatar: side view facing right, feet at (0,0). Arms-back sprint when .running */
const RUNNER=`<ellipse class="r-shadow" cx="2" cy="0.5" rx="13" ry="2.6"/>
<g class="r-speed"><path d="M-16 -36h-14"/><path d="M-20 -27h-17"/><path d="M-15 -18h-12"/></g>
<g class="r-bob"><g transform="translate(0 -20)">
 <g class="r-leg r-leg-b"><path class="r-pants-d" d="M0 0L1.5 9L0 17"/><path class="r-shoe-d" d="M-2.5 16.2h6.5q3 0 3 2.8h-10.5z"/></g>
 <g class="r-upper">
  <g transform="translate(1 -14)"><g class="r-arm r-arm-b"><path class="r-sleeve-d" d="M0 0L0 11"/><circle class="r-skin-d" cx="0" cy="12.6" r="2.5"/></g></g>
  <rect class="r-pack" x="-14.5" y="-17" width="9" height="14.5" rx="3.2"/>
  <rect class="r-top" x="-6.5" y="-18.5" width="13" height="19.5" rx="5.5"/>
  <path class="r-zip" d="M5.2 -17.5V-6"/>
  <path class="r-strap" d="M-5 -16.5L-4.6 -4"/>
  <g transform="translate(1 -17)"><g class="r-head">
   <path class="r-hair" d="M-6 -5C-12 -8 -13 -16 -8 -20C-4 -23.5 5 -24 10 -21C13.5 -19 14 -15 13 -12Z"/>
   <path class="r-hair r-tuft" d="M-7 -17L-17 -19.5L-10.5 -13.5L-18 -11L-9 -8.5L-14.5 -4.5L-6 -5Z"/>
   <circle class="r-skin" cx="2" cy="-10" r="10"/>
   <ellipse class="r-ear" cx="-3.2" cy="-9" rx="2" ry="2.6"/>
   <path class="r-hair" d="M-7.5 -9C-9 -18 -2 -22.5 5 -21.5C10.5 -21 13.6 -17.5 12.8 -13C11 -15.6 8 -16 5.5 -14.6C4.5 -16.6 1.5 -16.8 -0.8 -14.6C-3 -13.4 -4.8 -11.6 -5.6 -8.4Z"/>
   <circle class="r-eye" cx="7.2" cy="-10.3" r="1.15"/>
   <path class="r-nose" d="M11.8 -9.2q1.8 1.6 -0.3 2.4"/>
   <circle class="r-blush" cx="8.4" cy="-6.4" r="1.6"/>
   <path class="r-mouth" d="M7.2 -4.4Q9.4 -2.8 11 -4.9"/>
   <g class="r-glasses"><rect x="3.4" y="-13" width="6.6" height="5.2" rx="1.6"/><rect x="10.8" y="-12.6" width="2.4" height="4.6" rx="1"/><path d="M10 -10.6h0.8M3.4 -11L-2 -10"/></g>
  </g></g>
  <g transform="translate(1 -14)"><g class="r-arm r-arm-f"><path class="r-sleeve" d="M0 0L0 11"/><circle class="r-skin" cx="0" cy="12.6" r="2.5"/></g></g>
 </g>
 <g class="r-leg r-leg-f"><path class="r-pants" d="M0 0L1.5 9L0 17"/><path class="r-shoe" d="M-2.5 16.2h6.5q3 0 3 2.8h-10.5z"/></g>
</g></g>`;

const $=s=>document.querySelector(s),ns='http://www.w3.org/2000/svg',map=$('#map'),runner=$('#runner'),trail=$('#trail'),ghost=$('#ghost'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
runner.innerHTML=RUNNER;$('#heroRunner').innerHTML=RUNNER;
function setRun(el,on){el.classList.toggle('running',on);el.classList.toggle('arrived',!on)}
function project(lat,lon){return [(((lon-30)%360+360)%360)*1200/360,(83-lat)*4]}
function vec(s){let a=s.lat*Math.PI/180,b=s.lon*Math.PI/180;return [Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)]}
function pathPoints(a,b){let A=vec(a),B=vec(b),d=Math.acos(Math.max(-1,Math.min(1,A.reduce((z,x,i)=>z+x*B[i],0))));let pts=[];for(let i=0;i<=100;i++){let t=i/100,k=d<1e-7?0:Math.sin(t*d)/Math.sin(d),j=d<1e-7?1:Math.sin((1-t)*d)/Math.sin(d),v=A.map((x,n)=>x*j+B[n]*k);pts.push(project(Math.atan2(v[2],Math.hypot(v[0],v[1]))*180/Math.PI,Math.atan2(v[1],v[0])*180/Math.PI))}return pts}
function pathD(pts){return pts.map((p,i)=>(i===0||Math.abs(p[0]-pts[i-1][0])>600?'M':'L')+p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ')}
function create(tag,attrs,parent){let e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e}

/* chapter quick-jump buttons + year range, derived from data */
const chapNav=$('#chapters');groups.forEach((g,i)=>{if(!g.nav)return;let b=document.createElement('button');b.type='button';b.textContent=g.nav;b.onclick=()=>{stopPlay();choose(i)};chapNav.append(b)});
const yrs=groups.flatMap(g=>(g.year.match(/\d{4}/g)||[]).map(Number));if(yrs.length)$('#skyYears').textContent=`✧ Running route / ${Math.min(...yrs)}–${Math.max(...yrs)}`;

let active=-1,selected=0,raf=0,skyRaf=0,playTimer=0,playing=false,token=0,position=stops[0],currentView=[0,0,1200,580],regional=true,facing=1,skyX=0;const btns=[];
const sky=$('#skyArt'),track=$('#skyTrack'),scroller=$('#skyScroll'),H=232,yPattern=[124,102,120,98,122,104,118,100,124,102],xs=groups.map((g,i)=>90+i*148),ys=groups.map((g,i)=>yPattern[i%yPattern.length]),W=xs.at(-1)+90;
const range=$('#yearRange');range.max=groups.length-1;
track.style.width=W+'px';sky.setAttribute('viewBox',`0 0 ${W} ${H}`);sky.setAttribute('preserveAspectRatio','none');

/* scenery: sun, clouds, rolling hills, trees, dirt trail */
let defs=create('defs',{},sky),gg=create('linearGradient',{id:'groundGrad',x1:0,y1:0,x2:0,y2:1},defs);create('stop',{offset:0,'stop-color':'#3f6f5c'},gg);create('stop',{offset:1,'stop-color':'#1d3a31'},gg);
create('circle',{cx:xs[Math.min(1,xs.length-1)]+50,cy:40,r:20,fill:'#ffd59a',opacity:.9},sky);create('circle',{cx:xs[Math.min(1,xs.length-1)]+50,cy:40,r:30,fill:'#ffd59a',opacity:.18},sky);
for(let i=0;i<Math.ceil(W/84);i++){let x=30+i*84,y=16+(i*37)%58;create('path',{d:`M${x-34} ${y+12} Q${x-48} ${y-4} ${x-23} ${y-7} Q${x-18} ${y-29} ${x+4} ${y-17} Q${x+26} ${y-22} ${x+30} ${y-2} Q${x+58} ${y+5} ${x+44} ${y+12}Z`,class:i%2?'cloud':'cloud back'},sky)}
let hd=`M0 ${H}`;for(let x=0;x<=W;x+=20)hd+=` L${x} ${(84+Math.sin(x/95)*12+Math.sin(x/37)*5).toFixed(1)}`;hd+=` L${W} ${H}Z`;create('path',{d:hd,fill:'#6e9c92',opacity:.5},sky);
let curves='';for(let i=1;i<xs.length;i++){let mid=(xs[i-1]+xs[i])/2;curves+=` C${mid} ${ys[i-1]} ${mid} ${ys[i]} ${xs[i]} ${ys[i]}`}
create('path',{d:`M0 ${ys[0]+5} L${xs[0]} ${ys[0]}${curves} L${W} ${ys.at(-1)+5} L${W} ${H} L0 ${H}Z`,fill:'url(#groundGrad)'},sky);
for(let i=1;i<xs.length;i++){let mx=(xs[i-1]+xs[i])/2,my=(ys[i-1]+ys[i])/2+34;create('rect',{x:mx-1.2,y:my-2,width:2.4,height:6,fill:'#3b2a1e'},sky);create('path',{d:`M${mx} ${my-19} L${mx+7.5} ${my} L${mx-7.5} ${my}Z`,fill:'#173229'},sky)}
let skyD=`M${xs[0]} ${ys[0]}${curves}`;
create('path',{d:skyD,fill:'none',stroke:'#e9d6ae','stroke-width':7,'stroke-linecap':'round','stroke-opacity':.4},sky);
let skyPath=create('path',{d:skyD,fill:'none',stroke:'#fff','stroke-width':1.6,'stroke-dasharray':'5 8','stroke-linecap':'round','stroke-opacity':.7},sky);
let skyTrail=create('path',{d:skyD,fill:'none',stroke:'#ffd9a6','stroke-width':3.2,'stroke-linecap':'round','stroke-opacity':.95},sky);
let skyRunner=create('g',{class:'runner sky-runner'},sky);skyRunner.innerHTML=RUNNER;
let plen=skyPath.getTotalLength();let distances=xs.map((x,i)=>{if(i===0)return 0;if(i===xs.length-1)return plen;let l=0,r=plen;for(let j=0;j<22;j++){let m=(l+r)/2;if(skyPath.getPointAtLength(m).x<x)l=m;else r=m}return (l+r)/2});

let skyDirection=1;
function skyRatio(){let h=sky.getBoundingClientRect().height;return h?h/H:1}
function drawSky(d){if(Math.abs(d-skyX)>.02)skyDirection=d>skyX?1:-1;skyX=d;let p=skyPath.getPointAtLength(d),q=skyPath.getPointAtLength(Math.min(plen,d+1)),a=skyPath.getPointAtLength(Math.max(0,d-1));let slope=Math.max(-14,Math.min(14,Math.atan2(q.y-a.y,q.x-a.x)*180/Math.PI)),s=1.2;skyRunner.setAttribute('transform',`translate(${p.x.toFixed(2)} ${(p.y-9).toFixed(2)}) scale(${s*skyDirection} ${(s/skyRatio()).toFixed(3)}) rotate(${(slope*skyDirection).toFixed(2)})`);skyTrail.setAttribute('stroke-dasharray',`${Math.max(0,d)} ${plen+1}`)}
let skyAnimating=false;
function followSky(d){let p=skyPath.getPointAtLength(d);scroller.scrollLeft=Math.max(0,Math.min(scroller.scrollWidth-scroller.clientWidth,p.x-scroller.clientWidth*.5));}
function moveSky(i){cancelAnimationFrame(skyRaf);let from=skyX,to=distances[i],t0=performance.now(),duration=reduce?0:Math.min(3200,Math.max(650,Math.abs(to-from)*2.05));skyAnimating=true;if(Math.abs(to-from)>1)setRun(skyRunner,true);function frame(now){let t=duration?Math.max(0,Math.min(1,(now-t0)/duration)):1,d=from+(to-from)*(t*t*(3-2*t));drawSky(d);followSky(d);if(t<1)skyRaf=requestAnimationFrame(frame);else{skyAnimating=false;setRun(skyRunner,false)}}skyRaf=requestAnimationFrame(frame)}
groups.forEach((g,i)=>{let b=document.createElement('button');b.className='sky-btn';b.type='button';b.style.left=xs[i]+'px';b.style.top=(ys[i]/H*100)+'%';b.innerHTML=`<span class="dot"></span><span class="yearlabel">${g.year}</span><span class="destlabel">${g.label}</span>`;b.setAttribute('aria-label',g.year+', '+g.label);b.setAttribute('aria-pressed','false');b.onclick=()=>{stopPlay();choose(i)};track.append(b);btns.push(b)});drawSky(0);

function mark(s){let p=project(s.lat,s.lon);$('#activeMarker').setAttribute('transform',`translate(${p[0]} ${p[1]})`);$('#mapLabel').textContent=s.short||s.place;$('#mapLabel').setAttribute('text-anchor',p[0]>990?'end':'start');$('#mapLabel').dataset.side=p[0]>990?-1:1;}
function viewFor(a,b){if(!regional)return [0,0,1200,580];let p=project(a.lat,a.lon),q=project(b.lat,b.lon),dx=Math.abs(p[0]-q[0]),dy=Math.abs(p[1]-q[1]);if(dx>560||dy>250)return [0,0,1200,580];let w=Math.min(1200,Math.max(48,dx*1.7+36,(dy*1.7+26)*1200/580)),h=w*580/1200;return [Math.max(0,Math.min(1200-w,(p[0]+q[0])/2-w/2)),Math.max(0,Math.min(580-h,(p[1]+q[1])/2-h/2)),w,h]}
function small(){return map.clientWidth<500}
function applyView(v){currentView=v;map.setAttribute('viewBox',v.join(' '));let far=v[2]>700;map.querySelector('.ocean-label').style.opacity=far?'':'0';map.querySelector('rect[fill="url(#oceanGrid)"]').style.opacity=far?'':'0';let scale=v[2]/1200,ms=small()?1.5:1;$('#activeMarker').querySelectorAll('circle').forEach((el,i)=>el.setAttribute('r',(i===0?9:4)*scale*ms));let label=$('#mapLabel');label.style.fontSize=15*scale*ms+'px';label.style.strokeWidth=4*scale;label.setAttribute('x',Number(label.dataset.side||1)*24*scale*ms);label.setAttribute('y',-14*scale*ms);$('#markers').querySelectorAll('circle').forEach(el=>el.setAttribute('r',3*scale*ms))}
function placeRunner(p,f=facing){facing=f;let s=currentView[2]/1200*(small()?1.7:1);runner.setAttribute('transform',`translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${(s*facing).toFixed(3)} ${s.toFixed(3)})`)}
function unproject(p){return {lat:83-p[1]/4,lon:((p[0]/1200*360+30+180)%360)-180,short:'Current position'}}
function showStop(id){selected=id;let s=stops[id];$('#region').textContent=[s.region,s.when].filter(Boolean).join(' · ');$('#place').textContent=s.place;$('#desc').textContent=s.desc;$('#mapPlace').textContent=s.place;$('#stoplist').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.id)===id));mark(s)}
function renderHistory(gi){let hist=$('#history'),markers=$('#markers');hist.replaceChildren();markers.replaceChildren();let seen=new Set(),first=groups[gi].ids[0],last=groups[gi].ids.at(-1);const dot=s=>{let p=project(s.lat,s.lon),key=p.join(',');if(!seen.has(key)){create('circle',{cx:p[0],cy:p[1],r:3,class:'marker'},markers);seen.add(key)}};dot(HOME);for(let j=0;j<=last;j++){let s=stops[j];dot(s);if(j<first){let from=s.start||stops[j-1];if(from&&Math.abs(from.lat-s.lat)+Math.abs(from.lon-s.lon)>1e-4)create('path',{d:pathD(pathPoints(from,s)),class:'past-route'},hist)}}applyView(currentView)}
function flight(id,job,done){if(job!==token)return;cancelAnimationFrame(raf);let st=stops[id].start;if(st&&Math.abs(st.lat-position.lat)+Math.abs(st.lon-position.lon)>1e-4){position=st;placeRunner(project(st.lat,st.lon));runner.classList.remove('warp');void runner.getBBox();runner.classList.add('warp')}let a=position,b=stops[id],pts=pathPoints(a,b),startView=currentView.slice(),target=viewFor(a,b);showStop(id);ghost.setAttribute('d',pathD(pts));trail.setAttribute('d','');let same=Math.abs(a.lat-b.lat)+Math.abs(a.lon-b.lon)<.0001,duration=reduce||same?0:Math.min(2100,Math.max(1000,Math.hypot(pts.at(-1)[0]-pts[0][0],pts.at(-1)[1]-pts[0][1])*3.2));$('#flightBadge').textContent=same?'On the ground':'On the run';$('#routeStatus').textContent=(a.short||a.place||'Current position')+' → '+(b.short||b.place);if(!same)setRun(runner,true);let t0=performance.now();function frame(now){if(job!==token)return;let t=duration?Math.max(0,Math.min(1,(now-t0)/duration)):1,z=Math.min(1,t*2.5);z=z*z*(3-2*z);applyView(startView.map((v,k)=>v+(target[k]-v)*z));let f=t*(pts.length-1),n=Math.floor(f),p=pts[n],q=pts[Math.min(n+1,pts.length-1)],frac=f-n,at=[p[0]+(q[0]-p[0])*frac,p[1]+(q[1]-p[1])*frac];if(Math.abs(p[0]-q[0])>600)at=frac<.5?p:q;position=unproject(at);let ahead=n===pts.length-1&&n>0?[p[0]+p[0]-pts[n-1][0],p[1]+p[1]-pts[n-1][1]]:q;if(!same){let dx=ahead[0]-p[0];if(Math.abs(dx)>.05&&Math.abs(dx)<600)facing=dx>0?1:-1}placeRunner(at);trail.setAttribute('d',same?'':pathD([...pts.slice(0,n+1),at]));if(t<1)raf=requestAnimationFrame(frame);else{position=b;setRun(runner,false);$('#flightBadge').textContent='Arrived';$('#announce').textContent='Arrived in '+b.place;done?.()}}raf=requestAnimationFrame(frame)}
function flySequence(ids,job,k=0){if(job!==token)return;if(k===ids.length){if(playing){const advance=()=>{if(job!==token||!playing)return;if(skyAnimating){playTimer=setTimeout(advance,120);return}if(active===groups.length-1)stopPlay();else choose(active+1)};playTimer=setTimeout(advance,950);}return}flight(ids[k],job,()=>{if(k+1<ids.length)setTimeout(()=>flySequence(ids,job,k+1),reduce?100:420);else flySequence(ids,job,k+1)})}
function choose(i,force=false){if(i<0||i>=groups.length)return;if(i===active&&!force)return;clearTimeout(playTimer);let job=++token;cancelAnimationFrame(raf);active=i;let g=groups[i];range.value=i;range.setAttribute('aria-valuetext',g.year+', '+g.label);$('#rangeYear').textContent=g.year;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));moveSky(i);$('#year').textContent=g.year;$('#count').textContent=`Chapter ${String(i+1).padStart(2,'0')} / ${groups.length}`;$('#skyStatus').textContent=g.label;$('#prev').disabled=i===0;$('#next').disabled=i===groups.length-1;$('#chapterNote').textContent=g.note||(g.ids.length>1?'This chapter has more than one destination. Tap a stop to revisit it.':'');let list=$('#stoplist');list.replaceChildren();if(g.ids.length>1)g.ids.forEach((id,k)=>{let b=document.createElement('button');b.dataset.id=id;b.textContent=(k+1)+'. '+(stops[id].short||stops[id].place);b.onclick=()=>{stopPlay();let j=++token;flight(id,j)};list.append(b)});renderHistory(i);flySequence(g.ids,job)}
function stopPlay(){playing=false;clearTimeout(playTimer);$('#play').setAttribute('aria-pressed','false');$('#play').textContent='▶ Run the timeline'}
range.addEventListener('input',()=>{stopPlay();let i=Number(range.value);$('#rangeYear').textContent=groups[i].year;range.setAttribute('aria-valuetext',groups[i].year+', '+groups[i].label);moveSky(i)});
range.addEventListener('change',()=>{stopPlay();choose(Number(range.value),true)});
$('#replay').onclick=()=>{stopPlay();let i=active;position=stops[Math.max(0,groups[i].ids[0]-1)];placeRunner(project(position.lat,position.lon));if(i>0){drawSky(distances[i-1]);followSky(distances[i-1])}choose(i,true)};
$('#prev').onclick=()=>{stopPlay();choose(active-1)};$('#next').onclick=()=>{stopPlay();choose(active+1)};$('#play').onclick=()=>{if(playing){stopPlay();return}playing=true;$('#play').setAttribute('aria-pressed','true');$('#play').textContent='Ⅱ Stop the run';choose(active===groups.length-1?0:active+1,true)};scroller.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();stopPlay();choose(e.key==='Home'?0:e.key==='End'?groups.length-1:Math.min(groups.length-1,Math.max(0,active+(e.key==='ArrowRight'?1:-1))));btns[active].focus({preventScroll:true})}});$('#zoom').onclick=()=>{regional=!regional;$('#zoom').setAttribute('aria-pressed',regional);$('#zoom').textContent=regional?'World view':'Regional view';stopPlay();let j=++token;flight(selected,j)};
addEventListener('resize',()=>{drawSky(skyX);applyView(currentView);placeRunner(project(position.lat,position.lon))});
choose(0);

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
/* Starting a run kicks off the soundtrack (unless the visitor turned it off) */
$('#play').addEventListener('click',()=>{if(playing&&!musicOn&&!userMuted)musicPlay()});
musicUI('off');
