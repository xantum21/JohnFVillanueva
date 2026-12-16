"use strict";
// Indexed by destination ID, never currency. The classic US score stays separate.
const regions={"N. America":[24,26],"S. America":[33,72],Europe:[50,13],Africa:[54,59],Asia:[76,32],Oceania:[82,84]};
const stops=Object.values(destinations);
const playable=stops;
// flags.webp keeps its original row order even when a country leaves the menu.
const flagRows=51;
const levelNames=["New","Explorer","Traveler","Master"];
let passport, region="All", lastStop, canSave=true;

function setupAtlas(){
  passport=store.get("passport.v1",{})||{};
  lastStop=destinations[store.get("lastStop",null)]?.id||null;
  $("#findTrip").addEventListener("input",()=>{region="All"; listTrips();});
  $("#findTrip").addEventListener("keydown",e=>{
    if(e.key==="Enter") $("#worldList [data-trip]")?.click();
  });
  $("#worldList").addEventListener("focusin",previewStop);
  $("#worldList").addEventListener("pointerover",previewStop);
}

function previewStop(e){
  const d=destinations[e.target.closest("[data-trip]")?.dataset.trip];
  if(!d) return;
  const marker=$("#pin");
  marker.style.left=d.x+"%";
  marker.style.top=d.y+"%";
  marker.hidden=false;
}

function flag(d){
  return `<i class="flag" aria-hidden="true" style="background-position:0 ${d.flag*100/(flagRows-1)}%"></i>`;
}
function tripLabel(d){
  return `${flag(d)} <strong>${d.destination}</strong> <span>${d.currency}</span>`;
}
function progress(d){
  return passport[d.id] || {quiz:0, travel:0, arcade:0, rounds:0};
}
function level(d){
  const {quiz,travel}=progress(d);
  if(quiz===10 && travel===5) return 3;
  if(quiz>=8 && travel>=4) return 2;
  return quiz>=8 || travel>=4 ? 1 : 0;
}
function stars(n){
  return `<span class="trip-stars" aria-label="${n} of 3 stars">${"★".repeat(n)}<i>${"☆".repeat(3-n)}</i></span>`;
}
function stamped(){
  return playable.filter(d=>level(d)>0);
}
function storageNote(){
  return canSave ? "Progress stays in this browser." : "Storage unavailable. Stamps will last for this session only.";
}
function setupStop(id){
  lastStop=id;
  store.set("lastStop",id);
}
function navigate(id){
  show(id);
  $("#"+id+" h1")?.focus({preventScroll:true});
}
function openAtlas(reset=false){
  if(reset){region="All"; $("#findTrip").value="";}
  const earned=stamped();
  $("#stampCount").textContent=earned.length+" / "+playable.length;
  $("#atlas").innerHTML=`
    <svg viewBox="0 0 960 388" preserveAspectRatio="none" aria-hidden="true" class="flight">
      <path d="M155 96 Q310 270 475 94 T820 130" stroke="#f8ebbc" stroke-width="3" stroke-dasharray="7 9" fill="none" opacity=".65"/>
      <g transform="translate(346 175) rotate(-22)" fill="#fff3bc" stroke="#161438" stroke-width="3">
        <path d="M-22 -3H-7L-17 -25H-8L10 -4H23L30 0L23 5H10L-8 26H-17L-7 5H-22L-30 13H-34L-31 0L-34 -11H-30Z"/>
      </g>
    </svg>
    ${earned.map(d=>`<i aria-hidden="true" class="earned-dot" style="left:${d.x}%;top:${d.y}%">★</i>`).join("")}
    ${Object.entries(regions).map(([name,[x,y]])=>
      `<button data-region="${name}" style="left:${x}%;top:${y}%">${name}</button>`).join("")}
    <i id="pin" hidden></i>`;
  const d=destinations[lastStop];
  $("#resumeTrip").innerHTML=d?`<button class="resume-trip" data-trip="${d.id}">
    ${flag(d)}<span><small>Last stop</small>${d.destination} · ${d.currency}</span><b>→</b></button>`:
    '<p class="map-tip">Earn your first stamp with 8/10 in a quiz or 4/5 in a travel challenge.</p>';
  listTrips();
  navigate("world");
}
function searchStops(input,area){
  const clean=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/ł/g,"l");
  const q=clean(input.trim());
  const aliases={GB:"UK Britain England Scotland",US:"USA America",TR:"Turkey",CN:"RMB",CZ:"Czech Republic",PH:"piso",RU:"roubles"};
  const names=stops.filter(d=>area==="All"||area===d.region);
  const codes=names.filter(d=>d.currency===q.toUpperCase()||d.id===q.toUpperCase());
  if(codes.length) return codes;
  return names.filter(d=>clean([d.destination,d.name+"s",d.currency,d.id,d.place,aliases[d.id]].join(" ")).includes(q));
}
function listTrips(){
  const matches=searchStops($("#findTrip").value,region);
  $$("#world [data-region]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.region===region)));
  $("#pin").hidden=true;
  $("#regionName").textContent=region==="All"?"All destinations":region;
  $("#matches").textContent=matches.length+" / "+stops.length;
  const list=$("#worldList");
  list.innerHTML=matches.map(d=>`
    <button class="stop-row" data-trip="${d.id}">
      ${flag(d)}<span>${d.destination}<small>${d.currency} · ${d.name}</small></span>
      ${level(d)?stars(level(d)):'<b>›</b>'}
    </button>`).join("") || '<p>No matches. Try the country name or its three-letter code.</p><button class="back-btn" data-region="All">Clear search</button>';
  list.scrollTop=0;
}
function passportNav(){
  return `<div class="top-bar"><button class="back-btn" data-go="world">◀ Map</button>
    <button class="passport-link" data-passport>My passport <b>${stamped().length} / ${playable.length}</b></button></div>`;
}
function stamp(d){
  const n=level(d);
  return `<div class="stamp level-${n}">${flag(d)}<strong>${d.id} · ${d.currency}</strong>${stars(n)}<small>${levelNames[n]}</small></div>`;
}
function nextGoal(d){
  const p=progress(d);
  if(level(d)===3) return "Master stamp earned! Both rounds are perfect.";
  if(level(d)===2) return "For Master, score 10/10 and 5/5.";
  if(level(d)===1) return "For Traveler, "+(p.quiz<8?"score 8/10 in the cash quiz.":"score 4/5 in the travel challenge.");
  return "For an Explorer stamp, score 8/10 in the quiz or 4/5 in the travel challenge.";
}
function openTrip(id){
  if(!destinations[id]) return openAtlas(true);
  const d=destinations[id], c=currencies[d.currency], p=progress(d);
  setupStop(id);
  const list=vs=>vs.map(v=>money(c,v)).join(" · ");
  const action=(activity,title,sub,best)=>`
    <button class="trip-action" data-play="${activity}" data-stop="${id}">
      <span>${title}<small>${sub}</small></span><strong>${best} ›</strong>
    </button>`;
  $("#trip").innerHTML=passportNav()+`
    <div class="arrival">
      <div>${flag(d)}<h1 tabindex="-1">${d.destination}</h1><p>${d.currency} · ${d.name}</p></div>
      ${stamp(d)}
    </div>
      <p class="goal">${nextGoal(d)}</p>
      <p id="cashStatus" class="small-print" role="status" hidden></p>
      <button class="trip-action visit-market" data-shop="${id}">
        ${productIcon(markets[id][0])}<span>Market missions<small>Shop, give change or take a day trip</small></span>
        <strong>★ ${marketStars(d)}/45 ›</strong>
      </button>
      ${action("quiz","Cash quiz","10 questions · untimed",p.quiz+"/10")}
      ${action("travel","Travel challenge",d.place+" · 5 tasks",p.travel+"/5")}
      ${action("arcade","Arcade run","Timed · 3 lives","Best "+p.arcade.toLocaleString())}
      <p class="small-print">Best scores · ${p.rounds} completed rounds. ${storageNote()}</p>
    <div class="field-guide">
      <h2>Cash guide</h2><p>${d.local||c.recognition}</p>
      <button class="classic-link" data-gallery="${id}">Inspect ${cashForms(c)} →</button>
      <details><summary>Values &amp; travel tips</summary>
      ${c.coins.length?`<p><b>Coins</b> · ${list(c.coins)}</p>`:""}
      ${c.notes.length?`<p><b>Notes</b> · ${list(c.notes)}</p>`:""}
      <p>${c.tip}</p><p>${c.history}</p>
      <p class="small-print">${cashCaption(d)} Prices are for practice.</p>
      </details>
    </div>
    ${id==="US"?'<button data-classic class="classic-link">US Classic · Photo quizzes &amp; arcade →</button>':""}`;
  navigate("trip");
  prepareCash(d);
}
function openPassport(){
  const earned=stamped();
  const masters=earned.filter(d=>level(d)===3).length;
  const visited=new Set(earned.map(d=>d.region)).size;
  $("#passport").innerHTML=`
    <div class="top-bar"><button class="back-btn" data-go="world">◀ Map</button>
    ${lastStop?`<button class="back-btn" data-trip="${lastStop}">Last stop →</button>`:""}</div>
    <h1 tabindex="-1" class="atlas-title">MY PASSPORT</h1>
    <p class="small-print">${storageNote()} Reviews do not change your best scores.</p>
    <div class="stats"><div><b>${earned.length}/${playable.length}</b>stamps</div><div><b>${visited}/6</b>regions</div><div><b>${masters}</b>mastered</div></div>
    <div class="goals"><span>★ Explorer · 8/10 quiz or 4/5 travel</span><span>★★ Traveler · both targets</span><span>★★★ Master · both perfect</span></div>
    <div class="stamp-book">${[...earned,...playable.filter(d=>!level(d))].map(d=>`
      <button data-trip="${d.id}">${stamp(d)}${d.destination}
        ${marketStars(d)?`<small class="market-total">★ ${marketStars(d)}/45 market</small>`:""}</button>`).join("")}</div>`;
  navigate("passport");
}
function saveProgress(d,record){
  passport[d.id]=record;
  store.set("passport.v1",passport);
  canSave=store.get("passport.v1",{})?.[d.id]?.rounds===record.rounds;
}
function finishTrip(s){
  const d=s.trip, before=level(d);
  if(!s.reviewing){
    const record={...progress(d)};
    record.rounds++;
    const key=s.mode==="arcade"?"arcade":s.activity;
    record[key]=Math.max(record[key],key==="arcade"?s.score:s.correct);
    saveProgress(d,record);
  }
  const n=level(d);
  $("#tripResult").innerHTML=`
    ${passportNav()}<div class="trip-summary">${stamp(d)}
    <div><strong>${d.destination} · ${d.currency}</strong>
    ${n>before?`<b>New stamp · ${levelNames[n]}!</b>`:""}
    <p>${s.reviewing?"Review only. Your best scores are unchanged.":nextGoal(d)}</p>
    ${!canSave?storageNote():""}</div></div>`;
}
function tripStats(s,acc){
  const p=progress(s.trip);
  return `<div><b>${acc}%</b>accuracy</div><div><b>${s.bestStreak}</b>best streak</div><div><b>${p.arcade.toLocaleString()}</b>local arcade best</div>`;
}

function handleTravelButton(t){
  const a=t.dataset;
  if(t.id==="resultBack" && S?.trip) openTrip(S.topic);
  else if(t.hasAttribute("data-classic")) show("menu");
  else if(a.go==="world") openAtlas(t.closest("#menu")!==null);
  else if(a.region){
    region=a.region;
    $("#findTrip").value="";
    listTrips();
    if(window.matchMedia("(max-width:780px)").matches) $(".trip-picker").scrollIntoView({block:"nearest"});
  }
  else if(t.hasAttribute("data-passport")) openPassport();
  else if(a.trip) openTrip(a.trip);
  else if(a.reloadCash) prepareCash(destinations[a.reloadCash]);
  else if(a.play && destinations[a.stop]?.example){
    startGame(a.play==="arcade"?"arcade":"study",a.stop,null,a.play);
    return true;
  }
  else return false;
  sfx.tap();
  playTrack("menu");
  return true;
}
