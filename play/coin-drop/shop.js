"use strict";
let marketRun=null;
let shopDifficulty=0;

const goodsArt={
  bread:["...aaa....aaa...","..ayyyassayyya..",".ayywwyssywwyya.","ayyywyyaayyywyya","ayyoyyaaaayyooya","ayooaa....aaooya",".aoa........aoa."],
  coffee:["...w...w..w.....","....w.w....w....","...w...w..w.....",".wwwwwwwwwww....",".wbbbbbbbbbwsss.",".wwwwwwwwwww..s.",".swwwwwwwwws..s.","..swwwwwwwssss..","...sssssss......","wwwwwwwwwwwwww.."],
  rice:["......www.......",".....wwwww......","....wwwwwww.....","...wwwwwwwww....","..wwwwwwwwwww...",".wwwwwwwwwwwww..",".wwwgggggggwww..","swwwgggggggwwws.","sswwgGgggGgwwss.",".sssgggggggsss.."],
  fruit:[".......g.gg.....","....gggGGgg.....",".....ggbg.......","...rrrrbrrr.....","..rwwrrrrrrr....",".rwwrrrrrrroo...",".rwrrrrrrrroo...",".rrrrrrrrrooo...","..rrrrrrrooo....","...orrorroo....."],
  drink:[".........yy.....","........y.......",".......y........","..wwwwwwwwww....",".ssssssssssss...","..wrrrrrrrrw....","..wyrrrrrryw....","..sryyyyyyrs....","...wryyyyrw.....","...wbbbrbbw.....","...swwwwwws....."],
  book:["..rrrrrrrrrrr...","..ryyyyyyyyrr...","..ryrrrrrryrr...","..ryrwwwrryrr...","..ryrrrrrryrr...","..ryyyyyyyyrr...","..orrorroorrr...","..wwwwwwwwwww...","..sssssssssss...","..ooooooooooo..."],
  gift:["....rr...rr.....","...r..r.r..r....","....rrrrrrr.....",".yyyyyyrryyyyyy.",".yyyyyyrryyyyyy.","..ooooorrooooo..","..yyyyyrryyyyy..","..yyyyyrryyyyy..","..yyyyyrryyyyy..","..ooooorrooooo.."],
  bowl:["...w...w...w....","..w...w...w.....","....ggrryygg....","..yyygwywgyyy...","wwwwwwwwwwwwwwww",".rrrrrrrrrrrrrr.",".swwwwwwwwwwwws.","..sswwwwwwwwss..","....ssssssss....",".....wwwwww....."],
  flower:[".....rrrrr......","....rrryrrr.....","...rrryyyrrr....","....rryyyrr.....",".....rrrrr......",".......g.....gg.","..GG...g..gggg..","...GGG.g.gg.....","......ggg.......",".......g........"],
  ticket:[".yyyyyyyyyyyyyy.",".yooooooooywwyy.",".yyyyyyyyyywwyy.","..yyrrryyyywwy..",".yyyyyyyyyywwyy.",".yooooooooywwyy.",".yyyyyyyyyyyyyy."],
  ice:["......rrr.......","....rrrwwrr.....","...rrrrrrrrr....","...wwwwwwwww....","..wwwwwsswwww...","..wwwwwwwwwww...","...yyyyyyyyy....","....oyooyoy.....",".....oyyyo......","......oyo.......",".......o........"]
};
function productIcon(name){
  const colors={r:"#ff5482",o:"#db7335",y:"#ffcc59",a:"#ff992e",g:"#27875c",G:"#84ed7d",b:"#71362d",w:"#fff6d5",s:"#bba4ce"};
  const rows=goodsArt[name];
  const pixels=rows.map((row,y)=>Array.from(row,(key,x)=>key==="."?"":`<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[key]}"/>`).join("")).join("");
  return `<svg aria-hidden="true" class="product" viewBox="0 0 16 ${rows.length}" shape-rendering="crispEdges">${pixels}</svg>`;
}

function marketFront(d,art,name,subtitle){
  const hue=(d.flag*47+332)%360;
  return `<div class="store-front" style="--hue:${hue}">
    <div class="store-sign"><small>${subtitle}</small><h1 class="shop-title" tabindex="-1">${name}</h1></div>
    ${productIcon(art)}</div>`;
}
function shopHeader(d,playing=false){
  return `<div class="top-bar"><button class="back-btn" ${playing?'data-shop-leave':'data-trip="'+d.id+'"'}>◀ ${playing?"Missions":"Destination"}</button>
    <span class="shop-country">${tripLabel(d)}</span></div>`;
}
function marketStars(d){
  const scores=progress(d).markets||{};
  return Object.values(scores).reduce((sum,n)=>sum+n,0);
}
function shopMenu(d){
  marketRun=null;
  const scores=progress(d).markets||{};
  $("#market").dataset.stop=d.id;
  $("#market").innerHTML=shopHeader(d)+marketFront(d,markets[d.id][0],d.place,"Market missions")+`
    <p class="small-print">Five orders per mission. Earn a star for each first try without a hint. Prices are for practice.</p>
    <div class="shop-levels" role="group" aria-label="Difficulty">${shopLevels.map(([name],i)=>
      `<button data-difficulty="${i}" aria-pressed="${i===shopDifficulty}">${name}</button>`).join("")}</div>
    <p id="shopRule">${shopLevels[shopDifficulty][1]}</p>
    ${Object.entries(shopModes).map(([mode,[name,detail]])=>
      `<button class="trip-action" data-mission="${mode}"><span>${name}<small>${detail}</small></span>
      <strong>★ ${scores[mode+shopDifficulty]||0}/5 ›</strong></button>`).join("")}
    <button class="classic-link" data-gallery="${d.id}">Inspect local cash →</button>
    <p class="small-print">Best scores are separate for each difficulty. ${storageNote()}</p>`;
  navigate("market");
}
function startMarket(d,mode){
  marketRun=newMarket(d,mode,shopDifficulty);
  playTrack("game",true);
  sfx.start();
  nextOrder();
}
function nextOrder(){
  const run=marketRun, {d,mode,difficulty}=run;
  marketOrder(run);
  const o=run.order, c=currencies[d.currency], cashier=mode==="till";
  const fmt=v=>money(c,v);
  const details=o.lines.map(([item,cost])=>`<div><span>${item}</span><b>${fmt(cost)}</b></div>`).join("");
  const total=o.lines.length>1 && difficulty===0?`<div><span>Total</span><b>${fmt(o.price)}</b></div>`:"";
  const paid=cashier?`<div class="paid"><span>Customer paid</span>${cashPhoto(c,{v:o.paid,note:c.notes.length>0})}<b>${fmt(o.paid)}</b></div>`:"";
  const title=cashier?"Give exact change":"Pay the exact price";
  const goal=difficulty===2?" · Fewest pieces":"";
  const tiles=run.stock.map((p,i)=>`
    <button class="slot" data-slot="${i}" aria-label="${fmt(p.v)} ${p.note?"note":"coin"}">
      <span class="slot-art">${cashPhoto(c,p)}</span>
      <span class="slot-label"><span>${difficulty===2?(p.note?"Note":"Coin"):fmt(p.v)}</span><b></b></span>
    </button>`).join("");
  $("#market").innerHTML=shopHeader(d,true)+`
    <div class="trip-steps" aria-label="Order ${run.step+1} of 5">${Array.from({length:5},(_,i)=>
      `<span class="${i<run.step?"past":i===run.step?"here":""}">${i<run.step?(run.receipts[i].star?"★":"✓"):i+1}</span>`).join("")}</div>
    ${marketFront(d,o.art,o.place,shopModes[mode][0]+" · "+shopLevels[difficulty][0])}
    <div class="bill-slip">${details}${total}${paid}</div>
    <div class="counter">
      <div class="counter-head"><strong>${title}${goal}</strong><button class="tool" data-shop-hint>Hint</button></div>
      <div id="tray"></div>
      <div id="shopFeedback" role="status"></div>
      <div class="stock-head"><b>${cashier?"Cash drawer":"Your wallet"}</b>
        <span id="walletBalance"></span><button data-clear-tray>Clear</button></div>
      <div class="shop-stock">${tiles}</div>
      <div class="payment-actions"><button class="tool" data-undo>↶ Undo</button>
        <button class="next-btn" id="checkOrder">${cashier?"Give change":"Pay now"}</button></div>
      <div class="shop-info"><span>${cashCaption(d)}</span>
      <button class="tog" data-tog="music" aria-label="Toggle music">♪ Music</button><button class="tog" data-tog="sfx" aria-label="Toggle sound effects">SFX</button></div>
    </div>`;
  syncToggles();
  refreshCounter();
  navigate("market");
}
function refreshCounter(message=""){
  const run=marketRun, o=run.order, c=currencies[run.d.currency];
  const fmt=v=>money(c,v);
  const sum=traySum(run);
  const guided=run.difficulty===0;
  const pieces=o.selected.map((index,j)=>
    `<button class="tray-item" data-take="${j}" aria-label="Remove ${fmt(run.stock[index].v)}">${fmt(run.stock[index].v)} ×</button>`);
  $("#tray").innerHTML=pieces.join("")||'<span>Tap cash below to add it here.</span>';
  const guide=o.target>=sum ? fmt(o.target-sum)+" left" : fmt(sum-o.target)+" over";
  $("#shopFeedback").textContent=message || (guided?`${fmt(sum)} selected · ${guide}`:
    `${o.selected.length} selected · Tap a piece above to remove it.`);
  $("#shopFeedback").className=message?"notice":"";
  $$(".slot").forEach((button,i)=>{
    const qty=leftInSlot(run,i);
    button.disabled=qty===0;
    button.querySelector(".slot-label b").textContent="×"+qty;
    button.setAttribute("aria-label",`${fmt(run.stock[i].v)} ${run.stock[i].note?"note":"coin"}, ${qty} left`);
  });
  $("#walletBalance").textContent=run.mode==="day"?fmt(walletTotal(run.stock)-sum)+" left":"";
  $("#checkOrder").disabled=$("[data-undo]").disabled=$("[data-clear-tray]").disabled=!pieces.length;
}
function shopHint(run){
  const o=run.order,c=currencies[run.d.currency];
  o.helped=true;
  const fmt=v=>money(c,v);
  const math=o.paid?`${fmt(o.paid)} − ${fmt(o.price)} = `:"";
  const way=o.solution.map(i=>fmt(run.stock[i].v)).join(" + ");
  refreshCounter(`${math}${fmt(o.target)}. Try ${way}.`);
}
function submitOrder(){
  const run=marketRun,o=run.order;
  const result=checkOrder(run);
  if(result!=="correct"){
    sfx.wrong();
    const diff=Math.abs(traySum(run)-o.target);
    const delta=run.difficulty===0?" by "+money(currencies[run.d.currency],diff):"";
    refreshCounter(result==="fewer"?"Exact amount! Can you use fewer pieces?":
      (result==="short"?"You are short":"You are over")+delta+". Adjust the tray and try again.");
    return;
  }
  sfx.right();
  const c=currencies[run.d.currency], fmt=v=>money(c,v);
  const r=run.receipts.at(-1);
  const parts=o.selected.map(i=>fmt(run.stock[i].v)).join(" + ");
  const math=o.paid?`${fmt(o.paid)} − ${fmt(o.price)} = ${fmt(o.target)} change`:
    `${fmt(o.price)} paid in full`;
  const fewest=r.pieces===r.minimum?"Fewest possible pieces!":`A shorter way is ${o.solution.map(i=>fmt(run.stock[i].v)).join(" + ")}.`;
  if(run.step===4) saveMarket(run);
  $(".counter").innerHTML=`<div class="sale-ok" role="status"><h2>${r.star?"★ First try!":"✓ Exact amount!"}</h2>
    <p>${parts} = ${fmt(o.target)}</p><b>${math}</b>
    <p>${fewest}</p>${run.mode==="day"?`<p>Wallet balance · ${fmt(walletTotal(run.stock))}</p>`:""}
    <button class="next-btn" data-next-order>${run.step===4?"See results":"Next stop ▶"}</button></div>`;
  $("[data-next-order]").focus({preventScroll:true});
  window.scrollTo(0,0);
}
function saveMarket(run){
  const record={...progress(run.d)}, name=run.mode+run.difficulty;
  run.score=run.receipts.filter(r=>r.star).length;
  const best=Math.max(record.markets?.[name]||0,run.score);
  record.markets={...record.markets,[name]:best};
  record.rounds++;
  saveProgress(run.d,record);
}
function marketResults(run){
  const d=run.d,c=currencies[d.currency];
  const best=progress(d).markets[run.mode+run.difficulty];
  $("#market").innerHTML=shopHeader(d)+marketFront(d,markets[d.id][0],"Mission complete",shopModes[run.mode][0]+" · "+shopLevels[run.difficulty][0])+`
    <div class="market-results">
      <div class="sale-stars">${"★".repeat(run.score)}${"☆".repeat(5-run.score)}</div>
      <p>${run.score} / 5 first tries · Best ${best} / 5</p>
      <div class="bill-slip">${run.receipts.map(r=>
        `<div><span>${r.star?"★":"✓"} ${r.item}</span><b>${money(c,r.target)}</b></div>`).join("")}
        <div class="paid"><span>${run.mode==="till"?"Change returned":"Total spent"}</span>
        <b>${money(c,run.receipts.reduce((sum,r)=>sum+r.target,0))}</b></div></div>
      <p>${d.destination} · ${marketStars(d)} / 45 market stars</p>
      <p class="small-print">${storageNote()}</p>
      <button class="next-btn" data-mission="${run.mode}">Play again</button>
      <button class="classic-link" data-shop="${d.id}">Choose a mission →</button>
    </div>`;
  playTrack("menu");
  navigate("market");
}

// Shop controls share the game's delegated click listener. Replacing the
// counter removes the old controls before another payment can be submitted.
function handleMarketButton(t){
  const a=t.dataset;
  if(a.shop){shopMenu(destinations[a.shop]);return true;}
  if(a.gallery){openCashGuide(destinations[a.gallery]);return true;}
  if(!t.closest("#market")) return false;
  const d=destinations[$("#market").dataset.stop];
  const run=marketRun;
  if(a.studyPiece) inspectPiece(a.studyPiece,a.reverse==="true");
  else if(a.difficulty!==undefined){
    shopDifficulty=Number(a.difficulty);
    shopMenu(d);
    $(`[data-difficulty="${shopDifficulty}"]`).focus({preventScroll:true});
  }
  else if(a.mission) startMarket(d,a.mission);
  else if(a.shopLeave!==undefined){shopMenu(d); playTrack("menu");}
  else if(a.nextOrder!==undefined){
    if(run.step===4) marketResults(run);
    else {run.step++; nextOrder();}
  }
  else if(a.shopHint!==undefined) shopHint(run);
  else if(t.id==="checkOrder") submitOrder();
  else {
    if(a.slot!==undefined) addPiece(run,Number(a.slot));
    else if(a.take!==undefined) run.order.selected.splice(Number(a.take),1);
    else if(a.undo!==undefined) run.order.selected.pop();
    else if(a.clearTray!==undefined) run.order.selected=[];
    else return false;
    sfx.tap();
    refreshCounter();
  }
  return true;
}
