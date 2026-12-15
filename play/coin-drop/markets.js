"use strict";

// One counter per destination. Prices are made up for play, in local cash units.
const markets = {
  FR:["bread","Butter croissant","Baguette","Madeleine"],
  ES:["fruit","Valencia oranges","Olives","Fresh figs"],
  US:["coffee","Drip coffee","Blueberry muffin","Maple latte"],
  TR:["ticket","Ferry ticket","Simit","Return fare"],
  IT:["book","Morning paper","Street map","Postcard set"],
  MX:["drink","Agua de jamaica","Mango juice","Lime agua fresca"],
  GB:["coffee","Tea and scone","Flat white","Lemon cake"],
  DE:["bread","Salted pretzel","Cheese pretzel","Bread roll"],
  JP:["rice","Salmon onigiri","Green tea","Melon pan"],
  CN:["bowl","Scallion noodles","Soup dumplings","Iced tea"],
  GR:["bread","Spinach pie","Sesame ring","Honey pastry"],
  TH:["fruit","Sliced mango","Pineapple cup","Dragon fruit"],
  AT:["coffee","Viennese coffee","Apple strudel","Chocolate cake"],
  AE:["fruit","Dates","Pistachios","Fresh mint"],
  SA:["bread","Sesame bread","Date cookies","Cheese pastry"],
  PT:["bread","Custard tart","Almond cake","Coffee"],
  MY:["bowl","Char kway teow","Prawn noodles","Iced lime tea"],
  HK:["drink","Milk tea","Egg waffle","Pineapple bun"],
  NL:["flower","Tulip bunch","Daffodils","Flower bulbs"],
  IN:["gift","Block-print scarf","Painted bowl","Bangle set"],
  CA:["bread","Grilled cheese","Soup","Butter tart"],
  PL:["coffee","Coffee","Cheesecake","Poppy seed roll"],
  DK:["bread","Cinnamon swirl","Rye loaf","Cardamom bun"],
  VN:["bowl","Phở","Bánh mì","Iced coffee"],
  MA:["drink","Orange juice","Mint lemonade","Date smoothie"],
  HR:["ice","Lemon sorbet","Pistachio scoop","Berry cone"],
  KR:["bowl","Tteokbokki","Gimbap","Fish cake soup"],
  RU:["bread","Echpochmak","Chak-chak","Tea"],
  MO:["bread","Egg tart","Almond cookies","Pork chop bun"],
  EG:["fruit","Guavas","Mangoes","Pomegranates"],
  CZ:["book","Pocket guide","Notebook","Art postcard"],
  ID:["bowl","Nasi goreng","Satay","Coconut water"],
  HU:["bread","Lángos","Chimney cake","Poppy seed pastry"],
  SG:["bowl","Chicken rice","Laksa","Kaya toast"],
  CH:["bread","Swiss roll","Bürli bread","Chocolate pastry"],
  AL:["coffee","Espresso","Trileçe","Mountain tea"],
  KZ:["bread","Baursak","Flatbread","Apple pie"],
  TN:["coffee","Mint tea","Makroudh","Coffee"],
  UZ:["bread","Samarkand bread","Samsa","Dried apricots"],
  BE:["bread","Sugar waffle","Chocolate waffle","Berry waffle"],
  KG:["drink","Cold ayran","Boorsok","Fruit juice"],
  ZA:["bread","Gatsby sandwich","Samosa","Rooibos tea"],
  SE:["coffee","Coffee","Cinnamon bun","Oat biscuit"],
  BG:["bread","Banitsa","Yogurt drink","Sesame roll"],
  DO:["fruit","Plantains","Papaya","Pineapple"],
  AU:["coffee","Flat white","Toastie","Lamington"],
  TW:["drink","Bubble tea","Pepper bun","Sweet potato balls"],
  CO:["coffee","Tinto","Arepa","Cheese bread"],
  BR:["drink","Passion fruit juice","Açaí bowl","Coconut water"],
  PH:["bread","Pandesal","Ensaymada","Cebu torta"]
};

const shopModes = {
  pay:["Shopper","Pay exact prices with a fresh wallet for each order."],
  till:["Cashier","Read each sale and return the customer’s change."],
  day:["Day trip","Visit five stops with one wallet. Spent cash stays spent."]
};
const shopLevels = [
  ["Guided","See your total and how much is left."],
  ["Solo","Do the math yourself. Check when ready."],
  ["Expert","Find the fewest pieces that work, without a running total."]
];

// Find a shortest exact payment with finite stock. Search by piece count,
// not by money amount, so a 500,000 đồng note costs no extra memory.
function shopSolution(stock,target,limit){
  if(target===0) return [];
  const seen=new Set();
  function search(i,remaining,slots){
    if(!remaining) return [];
    if(!slots || i<0 || remaining>stock[i].v*slots) return null;
    const key=i+"/"+remaining+"/"+slots;
    if(seen.has(key)) return null;
    const p=stock[i], max=Math.min(p.qty,slots,Math.floor(remaining/p.v));
    for(let n=max;n>=0;n--){
      const tail=search(i-1,remaining-p.v*n,slots-n);
      if(tail) return Array(n).fill(i).concat(tail);
    }
    seen.add(key);
    return null;
  }
  for(let size=1;size<=limit;size++){
    const solution=search(stock.length-1,target,size);
    if(solution) return solution;
  }
  return null;
}

function marketStock(d,mode){
  const c=currencies[d.currency], ceiling=d.example[0];
  const coins=c.coins.map(v=>({v,note:false}));
  const notes=c.notes.map(v=>({v,note:true}));
  // Alternate physical forms when a note and a coin share a value.
  const items=shuffle([...coins,...notes]);
  const distinct=items.filter((p,i)=>items.findIndex(o=>o.v===p.v)===i).sort((a,b)=>a.v-b.v);
  const pos=distinct.findIndex(p=>p.v===ceiling);
  const end=Math.min(distinct.length,Math.max(6,pos+1+rand(mode==="till"?[-1,0]:[0,1])));
  const stock=distinct.slice(end-6,end).map(p=>({...p,qty:mode==="day"?5:rand([2,3,4])}));
  if(mode==="till"){
    // Prefer small change but always allow an exact payout in the drawer.
    const top=c.notes[c.notes.length-1];
    return stock.filter(p=>p.v<top);
  }
  return stock;
}

function walletTotal(stock){
  return stock.reduce((sum,p)=>sum+p.v*p.qty,0);
}

function newMarket(d,mode,difficulty){
  if(!d?.example || !markets[d.id] || !Object.hasOwn(shopModes,mode) || !shopLevels[difficulty])
    throw new Error("Unavailable market");
  return {d,mode,difficulty,step:0,receipts:[],stock:null};
}

function marketOrder(run){
  const {d,mode,difficulty,step}=run;
  const c=currencies[d.currency], cashier=mode==="till", day=mode==="day";
  if(!day || !run.stock) run.stock=marketStock(d,mode);
  const stock=run.stock;
  const pieces=stock.flatMap((p,i)=>Array(p.qty).fill(i));
  // Leave enough value for one piece at every later stop, even if
  // the player pays with a different combination than the one drawn.
  const available=day ? pieces.slice(0,pieces.length-(4-step)) : pieces;
  const maxNote=c.notes[c.notes.length-1];
  const count=2+difficulty+(step===4?1:0);
  // Prefer prices in the same range as the destination's sample purchase.
  // Keep a solvable fallback for a nearly empty day-trip wallet.
  const typical=d.example[1], low=typical/3, high=typical*(day?2.25:1.6);
  let target=0,solution=null,paid=null,best=-Infinity;
  for(let attempt=0;attempt<24;attempt++){
    let sum=0;
    for(const i of sample(available,count)){
      if(!cashier || sum+stock[i].v<maxNote) sum+=stock[i].v;
    }
    if(!sum) continue;
    const path=shopSolution(stock,sum,count);
    const tender=cashier ? c.notes.find(v=>v-sum>=low) || c.notes.find(v=>v>sum) : null;
    const cost=cashier ? tender-sum : sum;
    const distance=Math.max(1,low/cost,cost/high);
    const score=path.length-3*Math.log2(distance);
    if(score>best){ target=sum; solution=path; paid=tender; best=score; }
    if(distance===1 && path.length>=Math.min(available.length,2+difficulty)) break;
  }
  if(!solution) throw new Error("No playable order for "+d.id);
  const price=cashier ? paid-target : target;
  const [icon,...goods]=markets[d.id];
  const tour=[
    ["ticket","Transit kiosk","Day ticket"],
    [icon,d.place,goods[0]],
    ["book","Museum desk","Gallery entry"],
    [icon,d.place,goods[1]],
    ["gift","Souvenir stand","Local keepsake"]
  ];
  const [art,place,item]=day?tour[step]:[icon,d.place,goods[step%3]];
  const lines=[[item,price]];
  // Later orders have two line items. Both prices respect the local cash unit.
  const increment=Math.min(...c.coins,...c.notes);
  if(!day && step>=3 && price>=increment*2){
    const add=Math.floor(price/increment/2)*increment;
    lines[0][1]-=add;
    lines.push([goods[(step+1)%3],add]);
  }
  run.order={art,place,lines,price,paid,target,solution,selected:[],helped:false,tries:0,done:false};
}

function traySum(run){
  return run.order.selected.reduce((s,i)=>s+run.stock[i].v,0);
}
function leftInSlot(run,i){
  return run.stock[i].qty-run.order.selected.filter(x=>x===i).length;
}
function addPiece(run,i){
  if(!run.order.done && run.stock[i] && leftInSlot(run,i)>0) run.order.selected.push(i);
}
function checkOrder(run){
  const o=run.order;
  if(o.done) return;
  o.tries++;
  const diff=traySum(run)-o.target;
  if(diff) return diff>0?"over":"short";
  if(run.difficulty===2 && o.selected.length!==o.solution.length) return "fewer";
  o.done=true;
  for(const i of o.selected) run.stock[i].qty--;
  run.receipts.push({place:o.place,item:o.lines.map(l=>l[0]).join(" + "),price:o.price,paid:o.paid,
    target:o.target,pieces:o.selected.length,minimum:o.solution.length,star:o.tries===1&&!o.helped});
  return "correct";
}
