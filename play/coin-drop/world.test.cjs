// Run with node play/coin-drop/world.test.cjs. No browser or npm install needed.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const elements = new Map();
const noop = () => {};
const document = {
  addEventListener: noop,
  querySelector(id) {
    if(!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  }
};
const browser = vm.createContext({document, window:{addEventListener:noop}, Audio:class {}});
for (const name of ["destinations","photos","cash","markets","shop","passport","world","game"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,name+".js"),"utf8"),browser,{filename:name+".js"});
}
const {stops,playable,currencies}=vm.runInContext(`
  let seed=12345;
  Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  passport={};
  ({stops,playable,currencies})
`,browser);
assert.equal(stops.length,51);
assert.equal(playable.length,50);
assert.equal(Object.keys(currencies).length,41);
assert.equal(new Set(stops.map(d=>d.flag)).size,stops.length);
for(const [query,code] of Object.entries({yen:"JPY",PHP:"PHP",AUD:"AUD",euros:"EUR",rubles:"RUB",roubles:"RUB",rupees:"INR",dong:"VND",USD:"USD","Philippine pesos":"PHP"})){
  const matches=browser.searchStops(query,"All");
  assert.deepEqual(Array.from(matches,d=>d.id),Array.from(playable.filter(d=>d.currency===code),d=>d.id),query);
}
assert.equal(browser.searchStops("yen","Europe").length,0);
assert.equal(browser.searchStops(" US ","All")[0].id,"US");
assert.throws(()=>browser.worldDeck(stops.find(d=>d.id==="IR"),"quiz"),/Reference-only/);

const catalog=vm.runInContext("cashPhotos",browser);
const credits=fs.readFileSync(path.join(__dirname,"cash/credits.txt"),"utf8");
const pictures=new Set();
for(const [code,assets] of Object.entries(catalog)){
  const c=currencies[code];
  for(const [id,asset] of Object.entries(assets)){
    const v=Number(id.slice(1)),note=id.startsWith("n");
    assert((note?c.notes:c.coins).includes(v),code+id);
    assert.equal(browser.photoRecord(c,{v,note}),asset);
    for(const file of [asset.file,asset.reverse].filter(Boolean)){
      assert(file.startsWith(code.toLowerCase()+"-"+id+".")||file.startsWith(code.toLowerCase()+"-"+id+"-reverse."));
      assert(!pictures.has(file),file);
      pictures.add(file);
      assert(credits.includes(file));
    }
    assert(asset.author && asset.license && asset.source.startsWith("https://"));
    assert(!asset.pair || !note && ["left","right"].includes(asset.pair));
  }
}
let count=0;
for (const d of playable) {
  const c=currencies[d.currency];
  assert(vm.runInContext(`cashSources.${d.currency}.length`,browser)>0);
  for(const note of [false,true]) for(const v of (note?c.notes:c.coins)){
    const piece={v,note};
    const photo=browser.cashPhoto(c,piece);
    const real=["USD","EUR","JPY","RUB","INR","AUD","VND","CZK"].includes(d.currency)
      || !note&&d.currency==="PHP" || !!catalog[d.currency]?.[(note?"n":"c")+v];
    assert.equal(Boolean(photo),real);
    assert(browser.cashReading(c,piece).includes(browser.money(c,v)));
    const flip=browser.canTurn(c,piece);
    if(flip)assert.notEqual(photo,browser.cashPhoto(c,piece,true));
    if(!real)assert(browser.worldPiece(c,piece).includes("cash-value"));
    for(const img of (flip?[photo,browser.cashPhoto(c,piece,true)]:[photo])){
      if(real)assert(fs.existsSync(path.join(__dirname,img.match(/src="([^"]+)"/)[1])));
    }
  }
  const [paid,price]=d.example;
  assert(c.notes.includes(paid) && paid>price && price>0);
  const otherCodes=Object.keys(currencies).filter(k=>k!==d.currency);
  const foreign=new RegExp("\\b("+otherCodes.join("|")+")\\b");
  function check(q) {
    assert(q.key.startsWith(d.id+"-"));
    assert.equal(q.options.length,4,q.key);
    assert.equal(new Set(q.options).size,4,q.key);
    assert.equal(q.options[q.answer],q.answerText);
    assert(q.options.every(x=>x.includes(c.symbol)));
    assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|Infinity/);
    assert.doesNotMatch(JSON.stringify(q),foreign);
    if(!c.coins.length) assert(!q.visual.includes("real-coin")&&!q.visual.includes(">coin<"));
    count++;
  }
  for(let i=0;i<20;i++) {
    const quiz=browser.worldDeck(d,"quiz"), travel=browser.worldDeck(d,"travel");
    assert.equal(quiz.length,10);
    assert.equal(travel.length,5);
    assert.equal(travel[4].answerText,browser.money(c,paid-price));
    quiz.forEach(check);
    travel.forEach(check);
    check(browser.arcadeQuestion(d,i,[]));
  }

  // A shared currency must never carry a stamp into the next country.
  assert.equal(browser.level(d),0);
  function finish(activity,correct,reviewing=false) {
    browser.finishTrip({trip:d,activity,correct,reviewing,mode:"study"});
  }
  finish("travel",3);
  finish("quiz",7);
  assert.equal(browser.level(d),0);
  finish("quiz",8);
  assert.equal(browser.level(d),1);
  finish("travel",4);
  assert.equal(browser.level(d),2);
  finish("travel",5);
  finish("quiz",10,true);
  assert.equal(browser.level(d),2);
  finish("quiz",10);
  finish("quiz",3);
  assert.equal(browser.level(d),3);
}
assert.equal(browser.stamped().length,playable.length);

// Illustrated cash and the remaining quantity both use bold text.
// Tapping a piece must only change the quantity.
const face={textContent:"50"}, remaining={};
const slot={setAttribute:noop, querySelector:s=>s===".slot-label b"?remaining:face};
document.querySelectorAll=s=>s===".slot"?[slot]:[];
vm.runInContext(`
  marketRun=newMarket(destinations.PH,"pay",0);
  marketRun.stock=[{v:5000,note:true,qty:2}];
  marketRun.order={selected:[],target:10000};
  addPiece(marketRun,0);
  refreshCounter();
`,browser);
assert.equal(face.textContent,"50");
assert.equal(remaining.textContent,"×1");
assert.equal(slot.disabled,false);
vm.runInContext("addPiece(marketRun,0); refreshCounter()",browser);
assert.equal(remaining.textContent,"×0");
assert.equal(slot.disabled,true);

// New shop results coexist with older stamps, including in the euro area.
const france=playable.find(d=>d.id==="FR");
const spain=playable.find(d=>d.id==="ES");
const run=browser.newMarket(france,"day",2);
run.receipts=Array.from({length:5},(_,i)=>({star:i<4}));
browser.saveMarket(run);
run.receipts[0].star=false;
browser.saveMarket(run);
assert.equal(browser.marketStars(france),4);
assert.equal(browser.marketStars(spain),0);
assert.equal(browser.level(france),3);
browser.finishTrip({trip:france,activity:"quiz",mode:"study",correct:9});
assert.equal(browser.marketStars(france),4);
console.log("Passed",count,"questions and passport checks for",playable.length,"destinations.");
