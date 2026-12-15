// Integer amounts in the smallest unit used by each quiz.
const currencies = {
  JPY: {place:"Japan", name:"Japanese yen", symbol:"¥", coins:[1,5,10,50,100,500], notes:[1000,2000,5000,10000]},
  PHP: {place:"Philippines", name:"Philippine peso", symbol:"₱", minor:"sentimo", coins:[1,5,25,100,500,1000,2000], notes:[5000,10000,20000,50000,100000]},
  AUD: {place:"Australia", name:"Australian dollar", symbol:"A$", minor:"cents", coins:[5,10,20,50,100,200], notes:[500,1000,2000,5000,10000]},
  EUR: {place:"Euro area", name:"Euro", symbol:"€", minor:"cents", coins:[1,2,5,10,20,50,100,200], notes:[500,1000,2000,5000,10000,20000]},
  RUB: {place:"Russia", name:"Russian ruble", symbol:"₽", minor:"kopeks", coins:[1,5,10,50,100,200,500,1000], notes:[5000,10000,20000,50000,100000,200000,500000]},
  INR: {place:"India", name:"Indian rupee", symbol:"₹", minor:"paise", coins:[50,100,200,500,1000,2000], notes:[1000,2000,5000,10000,20000,50000]},
  VND: {place:"Vietnam", name:"Vietnamese đồng", symbol:"₫", coins:[], notes:[1000,2000,5000,10000,20000,50000,100000,200000,500000]}
};

function worldAmount(c, v){
  const amount = c.minor ? v/100 : v;
  const digits = amount.toLocaleString("en-US", {minimumFractionDigits:amount%1 ? 2 : 0});
  return c === currencies.VND ? digits + c.symbol : c.symbol + digits;
}

function worldPiece(c, v, note){
  const small = c.minor && v < 100;
  const unit = small ? ({cents:"¢", sentimo:"sentimo", kopeks:"коп.", paise:"paise"})[c.minor] : c.symbol;
  const digits = (small || !c.minor ? v : v/100).toLocaleString("en-US");
  return `<div class="cash-${note?"note":"coin"}"><b>${digits}</b><span>${unit}</span></div>`;
}

function worldDeck(code){
  const c = currencies[code], fmt = v => worldAmount(c,v);
  const unit = c.minor ? `100 ${c.minor} = ${fmt(100)}.` : `Count in whole ${code} units.`;
  const deck = [
    choiceQ(code+"-name", `Which currency is used in ${c.place==="Euro area"?"the euro area":c.place}?`,
      `<div class="cash-sign">${c.symbol}</div>`, c.name,
      sample(Object.values(currencies).filter(x=>x!==c),3).map(x=>x.name),
      `${c.name} uses the code ${code} and the symbol ${c.symbol}. ${unit}`, `The currency code is ${code}.`)
  ];
  // Separate pools allow a value to appear as both a coin and a note.
  const coins = shuffle(c.coins), notes = shuffle(c.notes);
  if(c.minor) coins.push(coins.splice(coins.findIndex(v=>v<100),1)[0]);
  const values = [...new Set([...coins,...notes])];
  for(let i=0;i<4;i++){
    const note = !coins.length || i%2===1;
    const v = (note ? notes : coins).pop();
    deck.push(choiceQ(code+"-read-"+i, `What is this ${note?"note":"coin"} worth?`,
      worldPiece(c,v,note), fmt(v), distractValues(values,v).map(fmt),
      `This ${note?"note":"coin"} is worth ${fmt(v)}. ${unit}`, unit));
  }
  const piece = note => ({note, v:rand(note ? c.notes : c.coins)});
  for(let i=0;i<5;i++){
    const pieces = [piece(i>0 || !c.coins.length), piece(!c.coins.length)];
    if(i>=2) pieces.push(piece(i===4 || !c.coins.length));
    const total = pieces.reduce((sum,p)=>sum+p.v,0);
    const change = i>=3;
    const price = change ? rand(values.filter(v=>v<total)) : 0;
    const answer = total-price;
    const step = Math.min(...pieces.map(p=>p.v));
    const wrong = [...new Set([answer-step,answer+step,answer+2*step,answer+3*step,total])]
      .filter(v=>v>0 && v!==answer);
    const sum = pieces.map(p=>fmt(p.v)).join(" + ")+" = "+fmt(total);
    deck.push(choiceQ(code+"-count-"+i, change ? `You pay with this cash. The price is ${fmt(price)}. How much change?` : "How much is shown?",
      `<div class="cash-row">${pieces.map(p=>worldPiece(c,p.v,p.note)).join("")}</div>`,
      fmt(answer), sample(wrong,3).map(fmt), sum + (change ? `. ${fmt(total)} − ${fmt(price)} = ${fmt(answer)}.` : "."),
      change ? "Add the cash first, then subtract the price." : "Start with the largest value. "+unit));
  }
  return deck;
}

function buildWorldMenu(){
  $("#worldList").innerHTML = Object.entries(currencies).map(([code,c])=>{
    const list = vs => vs.map(v=>worldAmount(c,v)).join(" · ");
    return `<div><button class="big-btn" data-world="${code}"><div class="ic">${c.symbol}</div>
      <div><b>${c.place}</b><span>${c.name} · ${code}</span></div></button>
      <details class="cash-reference"><summary>Practice values</summary>
      ${c.coins.length ? `<p>Coins · ${list(c.coins)}</p>` : ""}
      <p>Notes · ${list(c.notes)}</p></details></div>`;
  }).join("");
}
