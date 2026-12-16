"use strict";
// All generators receive ONE destination. Cash is integer-valued through scoring.
function money(c,v){
  const digits = (v/c.scale).toLocaleString("en-US",{
    minimumFractionDigits:v%c.scale ? (c.scale===1000 ? 3 : 2) : 0,
    maximumFractionDigits:3
  });
  if(["₫","kr","kr.","Kč","zł","Ft","soʻm","сом","₽","DH","DT"].includes(c.symbol)) return digits+" "+c.symbol;
  return c.symbol+(/^[A-Z]+$/.test(c.symbol)?" ":"")+digits;
}

function pieceLabel(c,v){
  if(v>=c.scale) return [(v/c.scale).toLocaleString("en-US"), c.symbol];
  if(c===currencies.CNY) return [v/10,"jiao"];
  const unit=c.units.split(" ")[1];
  return [v, v===1 && unit.endsWith("s") ? unit.slice(0,-1) : unit];
}

// Use a coin for fares and payments when only coins are available.
function tenderValues(c){
  return c.notes.length ? c.notes : c.coins;
}

function unitHint(d,c){
  return c.units.startsWith("whole") ? `Count in ${c.units}.` : `${c.units} = ${money(c,c.scale)} (${d.currency}).`;
}

function valueQuestion(d,kind,force){
  const c=currencies[d.currency], fmt=v=>money(c,v);
  const values=[...new Set([...c.coins,...c.notes])];
  const unit=unitHint(d,c);
  const tender=tenderValues(c), tenderNote=c.notes.length>0;
  const piece=(note=false)=> {
    note=tenderNote && (note||!c.coins.length);
    return {note,v:rand(note?c.notes:c.coins)};
  };
  const visual=parts=>`<div class="cash-row">${parts.map(p=>cashPhoto(c,p)).join("")}</div>`;
  const question=(prompt,parts,result,wrong,why,hint)=>{
    const key=[d.id,kind,...parts.map(p=>p.v),result].join("-");
    return choiceQ(key,prompt,visual(parts),fmt(result),sample(wrong,3).map(fmt),why,hint);
  };
  const nearby=(result,step)=>[-2,-1,1,2,3,4].map(k=>result+k*step).filter(v=>v>0);
  if(kind==="read"){
    const p=force||piece(Math.random()<.5);
    const form=p.note?"note":"coin";
    return question(`What is this ${form} worth?`,[p],p.v,values.filter(v=>v!==p.v),
      `${cashReading(c,p)}. ${unit}`, unit);
  }
  if(kind==="fare"){
    const offers=sample(tender,4).sort((a,b)=>a-b);
    const index=rand([0,1,2,3]), answer=offers[index], lower=offers[index-1]||0;
    const step=Math.min(...values);
    const price=answer-Math.floor((answer-lower)/(2*step))*step;
    const form=tenderNote?"note":"coin";
    const q=choiceQ(d.id+"-fare-"+price,`Which of these ${form}s is the smallest that covers your fare?`,
      `<div class="receipt">${d.destination} · Transit<br>Ticket · ${fmt(price)}</div>`,
      fmt(answer),offers.filter(v=>v!==answer).map(fmt),
      `${fmt(answer)} covers the ticket. You get ${fmt(answer-price)} back.`,
      `Start with the smallest ${form} and move up until you can pay the full fare.`);
    const photos=new Map(offers.map(v=>[fmt(v),cashPhoto(c,{v,note:tenderNote})]));
    q.optionPhotos=q.options.map(label=>photos.get(label));
    return q;
  }
  if(kind==="change"||kind==="local"){
    // Build backwards from actual pieces, so exact change always exists.
    const step=Math.min(...values);
    const paid=kind==="local"?d.example[0]:rand(tender.filter(v=>v>=5*step));
    const smaller=values.filter(v=>v<paid/2);
    const change=kind==="local"?paid-d.example[1]:rand(smaller)+rand(smaller);
    const price=paid-change;
    // Thirds leave room for at least three alternatives even at half the tender.
    const gap=Math.max(step, Math.floor(Math.min(price,change)/(3*step))*step);
    const options=[-4,-3,-2,-1,1,2,3,4].map(k=>change+k*gap).filter(v=>v>0&&v<paid);
    return question(`${d.place} · Price ${fmt(price)}. How much change do you get?`,
      [{note:tenderNote,v:paid}],change,options,`${fmt(paid)} − ${fmt(price)} = ${fmt(change)}.`,
      "Count up from the price to the amount paid.");
  }
  const parts=[piece(kind!=="coins"),piece()];
  if(kind==="count"||kind==="budget") parts.push(piece(true));
  const total=parts.reduce((sum,p)=>sum+p.v,0);
  const sum=parts.map(p=>fmt(p.v)).join(" + ")+" = "+fmt(total)+".";
  if(kind==="extra"){
    const missing=rand(values);
    return question(`${d.place} · The total is ${fmt(total+missing)}. How much more do you need?`,
      parts,missing,values.filter(v=>v!==missing),sum+` ${fmt(total+missing)} − ${fmt(total)} = ${fmt(missing)}.`,
      "Add your cash, then subtract it from the total.");
  }
  const prompt=kind==="budget" ? `You are at the ${d.place}. How much can you spend?` : "How much cash is shown?";
  return question(prompt,parts,total,nearby(total,Math.min(...parts.map(p=>p.v))),sum,
    "Start with the largest value, then add the smaller pieces. "+unit);
}

function worldDeck(d,activity){
  if(!d?.example) throw new Error("Unavailable destination");
  const c=currencies[d.currency];
  if(activity==="travel") return ["budget","fare","extra","change","local"].map(k=>valueQuestion(d,k));
  const coins=shuffle(c.coins), notes=shuffle(c.notes);
  const minor=coins.findIndex(v=>v<c.scale);
  if(minor>=0) coins.push(coins.splice(minor,1)[0]);
  const deck=[];
  for(let i=0;i<4;i++){
    const note=!coins.length || (notes.length>0 && i%2===1);
    deck.push(valueQuestion(d,"read",{note,v:(note?notes:coins).pop()}));
  }
  return deck.concat(["coins","pair","count","extra","change","change"].map(k=>valueQuestion(d,k)));
}

function arcadeQuestion(d,n,recent){
  const kinds=n<3 ? ["read"] : n<7 ? ["coins","pair","read"] : ["count","extra","change","pair"];
  let q;
  for(let i=0;i<12;i++){
    q=valueQuestion(d,rand(kinds));
    if(!recent.includes(q.key)) break;
  }
  return q;
}
