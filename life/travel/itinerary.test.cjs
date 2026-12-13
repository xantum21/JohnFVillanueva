// Run with node --test life/travel/itinerary.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = ['stops.js','itinerary.js'].map(name=>readFileSync(__dirname+'/'+name,'utf8')).join('\n');
const log = vm.runInNewContext(source+'\nitinerary',{localStorage:{getItem:()=>null}});
function route(draft={}) {
  const {legs, groups} = log.build(log.validate(draft));
  assert.equal(groups.flatMap(g=>g.ids).join(),legs.map(l=>l.index).join());
  assert.equal(legs.filter(l=>l.type==='visit').length,log.visits.length);
  for (const [i,leg] of legs.entries()) {
    if (i) assert.ok(log.same(leg.from,legs[i-1].to),'disconnected route at '+leg.stop.id);
  }
  return legs;
}
const goOn={action:'continue',note:''};
const via=place=>({action:'return',via:place,note:''});
const trip=(legs,year)=>legs.filter(l=>l.stop.year===year).map(l=>log.title(l.to)).join(' → ');

test('historical data has 82 visits, 38 departure gaps and no assumed final return',()=>{
  const legs=route();
  assert.equal(log.visits.length,82);
  assert.equal(legs.filter(l=>l.type==='link' && !l.reviewed).length,38);
  assert.equal(legs.at(-1).to.place,'Creston');
  assert.equal(trip(legs,'2000'),'Melbourne → Brisbane → Gold Coast → Melbourne');
  assert.equal(trip(legs,'2022'),'Houston → Bay Area → Sedona → Albuquerque → Austin → Houston → Pittsburgh → Houston → Cleveland → Houston → SFO → Houston');
  assert.equal(trip(legs,'2015'),'Las Vegas → Grand Canyon → Zion → Las Vegas → Bay Area');
});

test('after Brisbane a chosen return changes the next departure without changing later visits',()=>{
  const legs=route({'2000-02':via('Melbourne')});
  assert.equal(trip(legs,'2000'),'Melbourne → Brisbane → Melbourne → Gold Coast → Melbourne');
  assert.equal(legs.find(l=>l.stop.id==='2000-03').from.place,'Melbourne');
  assert.equal(legs.find(l=>l.stop.id==='2001-01').from.place,'Melbourne');
  assert.equal(trip(route(),'2000'),'Melbourne → Brisbane → Gold Coast → Melbourne');
});

test('continuing from Fukuoka to Tokyo removes only the return between them',()=>{
  const legs=route({'2024-10':goOn});
  assert.equal(legs.find(l=>l.stop.id==='2024-11').from.place,'Fukuoka');
  assert.equal(legs.filter(l=>l.type==='link').length,37);
  assert.equal(legs.find(l=>l.stop.id==='2024-12').from.place,'San Francisco Bay Area');
});

test('a return already listed is never duplicated, a final return can be added',()=>{
  const legs=route({'2022-06':via('Houston'),'2026-03':via('San Francisco Bay Area')});
  assert.equal(legs.filter(l=>l.stop.id==='2022-06').length,1);
  assert.equal(legs.at(-1).from.place,'Creston');
  assert.equal(legs.at(-1).to.place,'San Francisco Bay Area');
  assert.equal(legs.at(-1).reviewed,true);
});

test('direct choices across all years remain connected, including repeated destinations',()=>{
  const legs=route(Object.fromEntries(log.visits.map(v=>[v.stop.id,goOn])));
  assert.equal(legs.length,83);
  assert.ok(legs.find(l=>l.stop.id==='2005-01').stationary);
});

test('unknown destinations, invalid ids and returning to the current place are rejected',()=>{
  assert.throws(()=>route({'2019-05':via('Unknown')}));
  assert.throws(()=>route({'1998-01':goOn}));
  assert.throws(()=>route({'2019-05':via('Brisbane')}));
});

test('published route uses the completed log across all 82 visits',()=>{
  const legs=route(log.draft);
  assert.equal(legs.filter(l=>l.type==='link').length,39);
  assert.ok(legs.every(l=>l.reviewed));
  assert.match(trip(legs,'2019'),/Fiji → SFO → Hong Kong/);
  assert.match(trip(legs,'2024'),/Fukuoka → Tokyo/);
  assert.match(trip(legs,'2026'),/Creston → SFO$/);
});
