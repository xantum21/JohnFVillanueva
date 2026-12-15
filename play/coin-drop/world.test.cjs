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
for (const name of ["destinations","passport","world","game"]) {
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
assert.throws(()=>browser.worldDeck(stops.find(d=>d.id==="IR"),"quiz"),/Reference-only/);

let count=0;
for (const d of playable) {
  const c=currencies[d.currency];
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
    if(!c.coins.length) assert(!q.visual.includes("cash-coin"));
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
console.log("Passed",count,"questions and passport checks for",playable.length,"destinations.");
