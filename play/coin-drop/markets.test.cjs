// node play/coin-drop/markets.test.cjs
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const assert=require("node:assert/strict");
const noop=()=>{};
const ctx=vm.createContext({document:{addEventListener:noop},window:{addEventListener:noop},Audio:class {}});
for(const file of ["destinations","photos","cash","world","markets","game"]){
  vm.runInContext(fs.readFileSync(path.join(__dirname,file+".js"),"utf8"),ctx);
}
const {destinations,currencies,shopModes,markets}=vm.runInContext(`
  let seed=15129;
  Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  ({destinations,currencies,shopModes,markets})
`,ctx);
const {newMarket,marketOrder,checkOrder,shopSolution,walletTotal,addPiece}=ctx;
// Greedy fails here. A bounded solver must find 3+3 instead of 4+1+1.
const tricky=[{v:1,qty:2},{v:3,qty:2},{v:4,qty:1}];
assert.equal(shopSolution(tricky,6,4).length,2);
assert.equal(shopSolution(tricky,6,1),null);
assert.equal(shopSolution(tricky,14,5),null);
// A correct but longer payment is valid except at Expert difficulty.
for(const difficulty of [0,1,2]){
  const run=newMarket(destinations.US,"day",difficulty);
  run.stock=tricky.map(p=>({...p}));
  run.order={target:6,solution:shopSolution(run.stock,6,4),lines:[["Test",6]],
    selected:[2,0,0],tries:0,helped:difficulty===1};
  if(difficulty===2){
    assert.equal(checkOrder(run),"fewer");
    assert.equal(walletTotal(run.stock),12);
    assert.equal(run.receipts.length,0);
    run.order.selected=[1,1];
  }
  assert.equal(checkOrder(run),"correct");
  assert.equal(walletTotal(run.stock),6);
  assert.equal(run.receipts[0].star,difficulty===0);
}
assert.throws(()=>newMarket(destinations.IR,"pay",0));
assert.equal(Object.keys(markets).length,32);
let checks=0;
for(const d of Object.values(destinations).filter(d=>d.example)){
  const c=currencies[d.currency];
  for(const mode of Object.keys(shopModes)) for(let diff=0;diff<=2;diff++) for(let test=0;test<12;test++){
    const run=newMarket(d,mode,diff);
    let balance=null;
    for(run.step=0;run.step<5;run.step++){
      marketOrder(run);
      const {stock,order:o}=run;
      if(mode==="day" && balance!==null)assert.equal(walletTotal(stock),balance);
      assert(stock.length>=3 && stock.length<=6);
      for(const p of stock){
        assert.match(ctx.cashPhoto(c,p),/<img /);
        assert((p.note?c.notes:c.coins).includes(p.v));
        assert(p.qty>=0);
      }
      assert(o.price>0 && o.target>0);
      assert.equal(o.lines.reduce((s,l)=>s+l[1],0),o.price);
      if(mode==="till"){
        assert((c.notes.length?c.notes:c.coins).includes(o.paid));
        assert.match(ctx.cashPhoto(c,{v:o.paid,note:c.notes.length>0}),/<img /);
      }
      assert.equal(o.target,mode==="till"?o.paid-o.price:o.price);
      const before=walletTotal(stock);
      assert.equal(checkOrder(run),"short");
      assert.equal(walletTotal(stock),before);
      for(let i=0;i<10;i++)addPiece(run,0);
      assert.equal(o.selected.length,stock[0].qty);
      o.selected=[];
      // Independent enumeration of reachable sums by number of pieces.
      const reachable=[new Set([0])];
      for(const p of stock)for(let j=0;j<p.qty;j++){
        for(let n=Math.min(reachable.length,o.solution.length);n>0;n--){
          reachable[n]??=new Set();
          for(const s of reachable[n-1])if(s+p.v<=o.target)reachable[n].add(s+p.v);
        }
      }
      assert.equal(reachable.findIndex(set=>set.has(o.target)),o.solution.length);
      for(const i of o.solution)addPiece(run,i);
      assert.equal(checkOrder(run),"correct");
      assert.equal(run.receipts.at(-1).star,false);
      balance=before-o.target;
      assert.equal(walletTotal(stock),balance);
      checkOrder(run);
      assert.equal(run.receipts.length,run.step+1);
      assert.equal(walletTotal(stock),balance);
      checks++;
    }
  }
}
console.log(checks,"orders passed for all 32 destinations, 3 missions and 3 difficulties.");
