"use strict";

// Bundled files have data URLs in the standalone edition. Issuer galleries stay online.
function cashFile(path){
  return typeof offlineCash==="undefined" ? path : offlineCash[path];
}
const yenSheet={
  1:[94,89,142],5:[295,89,154],10:[94,289,166],
  50:[296,290,146],100:[94,493,157],500:[295,492,185]
};
const bahtDiameter={25:16,50:18,100:20,200:21.75,500:24,1000:26};
// Each PBC plate shows two sides. Frame only the value side when counting.
const yuanSheet={10:[213,170,174],50:[207,170,196],100:[200,170,219]};
const usFaces={1:"penny",5:"nickel",10:"dime",25:"quarter",50:"half",100:"dollar"};
const codeByCash=new Map(Object.entries(currencies).map(([code,c])=>[c,code]));

function photoRecord(c,{v,note}){
  return cashPhotos[codeByCash.get(c)]?.[(note?"n":"c")+v];
}

function canTurn(c,p){
  if(p.note && c===currencies.EUR || !p.note && c===currencies.USD) return true;
  const asset=photoRecord(c,p);
  return !!(asset?.pair||asset?.reverse);
}

// Only request an external gallery after the player chooses that country.
const readyPhotos=new Map();
async function loadCashPreview(url){
  if(readyPhotos.has(url)) return;
  // Keep a decoded image in memory across rounds and repeat visits.
  const img=new Image();
  img.referrerPolicy="no-referrer";
  img.src=url;
  await img.decode();
  readyPhotos.set(url,img);
}

async function prepareCash(d){
  const status=$("#cashStatus");
  const urls=Object.values(cashPhotos[d.currency]||{}).map(p=>p.url).filter(Boolean);
  if(!urls.length) return;
  const actions=$$("#trip [data-play],#trip [data-shop],#trip [data-gallery]");
  const ready=()=>{
    actions.forEach(b=>b.disabled=false);
    status.hidden=true;
    status.textContent="";
  };
  if(urls.every(url=>readyPhotos.has(url))) return ready();
  actions.forEach(b=>b.disabled=true);
  status.hidden=false;
  status.textContent="Loading "+d.currency+" photos from the central bank…";
  let timer;
  try{
    await Promise.race([
      Promise.all(urls.map(async url=>{
        try{await loadCashPreview(url);}
        catch{
          if(!navigator.onLine) throw new Error("Offline");
          await new Promise(resolve=>setTimeout(resolve,900));
          await loadCashPreview(url);
        }
      })),
      new Promise((_,reject)=>{timer=setTimeout(reject,18000);})
    ]);
    if(status.isConnected) ready();
  }catch{
    if(!status.isConnected) return;
    status.innerHTML=`Some ${d.currency} photos could not load. Check your connection.
      <button class="back-btn" data-reload-cash="${d.id}">Retry photos</button>`;
  }finally{
    clearTimeout(timer);
  }
}

function cashPhoto(c,{v,note},back=false){
  const label=money(c,v)+(note?" note":" coin");
  let path,vertical=c===currencies.CHF;
  if(c===currencies.USD){
    path=note ? "images/bill-"+v/100+".webp" : "images/"+usFaces[v]+(back?"-back":"-front")+".webp";
  }else if(c===currencies.EUR){
    path="cash/eur-"+(note?"note-"+v/100+(back?"-back":""):"coin-"+v)+".jpg";
  }else if((c===currencies.JPY || photoRecord(c,{v,note})?.url && c===currencies.CNY) && !note){
    const yen=c===currencies.JPY;
    const [x,y,size]=(yen?yenSheet:yuanSheet)[v], pct=n=>100*n/size+"%";
    const url=yen?cashFile("cash/yen.png"):photoRecord(c,{v,note}).url;
    return `<span class="real-coin sheet-photo"><img alt="${label}" referrerpolicy="no-referrer" src="${url}" style="width:${pct(yen?400:720)};left:${pct(size/2-x)};top:${pct(size/2-y)}"></span>`;
  }else{
    const asset=photoRecord(c,{v,note});
    if(!asset) throw new Error("Missing cash image for "+codeByCash.get(c)+" "+label);
    vertical ||= asset.vertical;
    path=asset.url || "cash/"+(back && asset.reverse ? asset.reverse : asset.file);
    // Some archival images contain two faces of the same coin. Show only
    // one at a time so counting questions always have one visible piece.
    if(asset.pair){
      const right=(asset.pair==="right")!==back;
      return `<span class="real-coin paired-coin${right?" other-face":""}"><img alt="${label}" src="${cashFile(path)}"></span>`;
    }
  }
  const cls=note?"real-note"+(vertical?" vertical-note":""):"real-coin";
  const size=c===currencies.THB?` style="--coin-scale:${bahtDiameter[v]/26}"`:"";
  const url=path.startsWith("https://")?path:cashFile(path);
  return `<img class="${cls}"${size} referrerpolicy="no-referrer" src="${url}" alt="${label}">`;
}

function cashCaption(d){
  if(d.currency==="EUR") return "Common coin faces and Europa series specimen notes © European Central Bank. Coin designs © European Union.";
  if(d.currency==="USD") return "U.S. Mint coin images and U.S. banknote scans from US Classic.";
  if(d.currency==="JPY") return "Coin photos by Tokyoship and Misogi. The ¥500 photo shows an earlier design. The gallery includes the 2024 notes.";
  if(Object.values(cashPhotos[d.currency]||{}).some(p=>p.drawn)) return "Drawings with the real values and colours. Real designs have more detail.";
  const issuer=Object.values(cashPhotos[d.currency]||{}).find(p=>p.url);
  if(issuer) return `Images from ${issuer.author} · Internet connection required.`;
  const source=d.currency==="CAD"?"Photos from the Bank of Canada. ":"";
  return source+"Real currency images. Designs can vary by year.";
}

function cashForms(c){
  return c.coins.length ? (c.notes.length ? "coins &amp; notes" : "coins") : "banknotes";
}

function designLinks(d){
  return cashSources[d.currency].map(([label,url])=>
    `<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`).join(" · ");
}

function imageCredit(asset,back){
  if(!asset) return "";
  const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const link=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`;
  const url=back && asset.reverseSource ? asset.reverseSource : asset.source;
  const credit=link(url,asset.author);
  const license=asset.terms ? link(asset.terms,asset.license) : esc(asset.license);
  return `<p class="small-print image-credit">${credit} · ${license}</p>`;
}

function cashReading(c,{v,note}){
  if(c===currencies.USD && !note){
    const coin=COINS.find(p=>p.tier==="basic" && p.v===v && p.side==="front");
    return `${coin.name} · ${coin.who} on the front · ${money(c,v)}`;
  }
  if(c===currencies.THB && v<100) return (v===25?"๒๕":"๕๐")+" · "+v+" satang = "+money(c,v);
  if(c===currencies.JPY && !note && (v===5||v===50)){
    return (v===5?"Brass colour":"Silver colour")+" with a hole in the centre = "+money(c,v);
  }
  return pieceLabel(c,v).join(" ")+" = "+money(c,v);
}

function openCashGuide(d){
  const c=currencies[d.currency];
  function row(values,note){
    if(!values.length) return "";
    return `<h2>${note?"Banknotes":"Coins"}</h2><div class="cash-shelf">${values.map(v=>{
      const code=(note?"n":"c")+v;
      const photo=cashPhoto(c,{v,note});
      return `<button data-study-piece="${code}" aria-label="Study ${money(c,v)} ${note?"note":"coin"}">${photo}<b>${money(c,v)}</b></button>`;
    }).join("")}</div>`;
  }
  $("#market").innerHTML=`
    <div class="top-bar"><button class="back-btn" data-trip="${d.id}">◀ Destination</button>${flag(d)}</div>
    <h1 class="shop-title" tabindex="-1">${d.destination} · ${d.currency}</h1>
    <p>${unitHint(d,c)} Tap a piece to inspect it.</p>
    <p class="small-print">${cashCaption(d)}</p>
    <details class="design-links">
      <summary>View real designs and sources</summary><p>${designLinks(d)}</p>
    </details>
    ${row(c.coins,false)}${row(c.notes,true)}
    <div class="field-guide"><h2>Designs to remember</h2>
      ${d.currency==="EUR"?"<p>The gallery shows the shared value side. Turn a coin over in person to find its national design.</p>":""}
      <p>${d.local||c.recognition}</p><p>${c.history}</p><p>${c.tip}</p>
    </div>
    <dialog id="cashDetail" aria-labelledby="detailTitle"><form method="dialog"><button class="back-btn">Close ✕</button></form><div id="cashSide"></div></dialog>`;
  $("#market").dataset.stop=d.id;
  navigate("market");
}

function inspectPiece(code,back=false){
  const d=destinations[$("#market").dataset.stop], c=currencies[d.currency];
  const note=code[0]==="n", v=Number(code.slice(1));
  const flip=canTurn(c,{v,note});
  const image=cashPhoto(c,{v,note},back);
  $("#cashSide").innerHTML=`
    <h2 id="detailTitle">${money(c,v)} · ${note?"Banknote":"Coin"}</h2>
    <div class="inspect-cash">${image}</div>
    ${flip?`<button class="tool" data-study-piece="${code}" data-reverse="${!back}">Show ${back?"front":"reverse"} ↻</button>`:""}
    <p>${cashReading(c,{v,note})}</p>
    ${imageCredit(photoRecord(c,{v,note}),back)||`<p class="small-print">${cashCaption(d)}</p>`}
    <p class="small-print">Images are for recognition. Sizes vary on screen.</p>`;
  const dialog=$("#cashDetail");
  if(!dialog.open) dialog.showModal();
  else $("#cashSide button")?.focus();
}

const cashSources={
  MXN: [["Banco de México gallery","https://www.banxico.org.mx/banknotes-and-coins/currently-banknotes-and-coins.html"]],
  TWD: [["Central bank notes","https://museum.cbc.gov.tw/web/en-us/circulation/banknote"],["Central bank coins","https://museum.cbc.gov.tw/web/en-us/circulation/currency"]],
  CNY: [["2019 edition","https://www.pbc.gov.cn/rmyh/2019rmb/index.html"],["5 yuan","https://www.pbc.gov.cn/rmyh/2020rmb/index.html"],["100 yuan","https://www.pbc.gov.cn/rmyh/xbrmb/index_english.html"]],
  MYR: [["Bank Negara notes","https://www.bnm.gov.my/our-roles/currency/current-banknote-series-2012-present/"],["Bank Negara coins","https://www.bnm.gov.my/en/our-roles/currency/current-coin-series-2012-present/"]],
  THB: [["Royal Thai Mint coins","https://www.royalthaimint.net/ewtadmin/ewt/mint_en/mobile_detail.php?cid=21&nid=302"],["Thai currency","https://en.wikipedia.org/wiki/Thai_baht#Coins"]],
  EUR: [["ECB notes","https://www.ecb.europa.eu/euro/banknotes/current/html/index.en.html"],["ECB coins","https://www.ecb.europa.eu/euro/coins/html/index.en.html"],["ECB specimens","https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html"]],
  USD: [["US notes","https://www.uscurrency.gov/denominations"],["US Mint coins","https://www.usmint.gov/learn/coins-and-medals/circulating-coins"]],
  TRY: [["Central bank notes","https://tcmb.gov.tr/wps/wcm/connect/EN/TCMB%2BEN/Main%2BMenu/Banknotes/Banknotes%2Bin%2BCirculation%2Band%2BTheir%2BSecurity%2BFeatures/"]],
  GBP: [["Bank of England notes","https://www.bankofengland.co.uk/banknotes/current-banknotes"]],
  JPY: [["Bank of Japan cash","https://www.boj.or.jp/en/note_tfjgs/note/valid/"],["Series changes","https://www.boj.or.jp/en/note_tfjgs/note/n_note/index.htm"],["Wikimedia Commons","https://commons.wikimedia.org/wiki/File:JPY_coins.png"]],
  INR: [["RBI currency guide","https://rbi.org.in/commonman/Upload/English/FAQs/PDFs/INDIANCURRENCY15042025.pdf#page=1"],["₹500 design","https://paisaboltahai.rbi.org.in/rupees-five-hundred.aspx"]],
  CAD: [["Bank of Canada notes","https://www.bankofcanada.ca/banknotes/"]],
  VND: [["State Bank of Vietnam","https://sbv.gov.vn/vi/dong-tien-viet-nam"],["Vietnam Tourism","https://vietnam.travel/things-to-do/currency-and-payments-vietnam/"],["Numista polymer","https://en.numista.com/205915"],["Numista paper","https://en.numista.com/202330"]],
  KRW: [["Bank of Korea notes","https://www.bok.or.kr/eng/main/contents.do?menuNo=400112"],["Bank of Korea coins","https://www.bok.or.kr/eng/main/contents.do?menuNo=400113"]],
  RUB: [["Bank of Russia cash","https://www.cbr.ru/cash_circulation/"]],
  EGP: [["Central bank · access varies","https://www.cbe.org.eg/en/banknote/printing-house/current-denominations"],["Numista note","https://en.numista.com/332536"],["Numista coin","https://en.numista.com/26558"]],
  CZK: [["Central bank cash","https://www.cnb.cz/en/banknotes-and-coins/currency-circulation/structure-of-currency/index.html"],["100 Kč note","https://www.cnb.cz/en/banknotes-and-coins/banknotes/100-czk/index.html"]],
  IDR: [["Bank Indonesia gallery","https://www.bi.go.id/en/rupiah/gambar-uang/Default.aspx"]],
  HUF: [["MNB notes","https://www.mnb.hu/en/banknotes-and-coins/news/detailed-summary-of-circulating-forint-banknotes"],["MNB coins","https://www.mnb.hu/en/banknotes-and-coins/coins"]],
  CHF: [["Swiss National Bank notes","https://www.snb.ch/en/the-snb/mandates-goals/cash/series-9"],["Swissmint coins","https://www.swissmint.ch/en/circulation-coins"]],
  ALL: [["Bank of Albania notes","https://www.bankofalbania.org/Currency/Banknotes_in_circulation/"],["Bank of Albania coins","https://www.bankofalbania.org/Currency/Coins_in_circulation/"]],
  KZT: [["National Bank notes","https://nationalbank.kz/en/page/money-guide"],["National Bank coins","https://nationalbank.kz/ru/news/informacionnye-soobshcheniya/15411"]],
  UZS: [["Central bank notes","https://cbu.uz/en/banknotes-coins/banknotes/"],["Central bank coins","https://cbu.uz/en/banknotes-coins/coins/"]],
  KGS: [["National Bank notes","https://www.nbkr.kg/index1.jsp?item=144&lang=ENG"],["National Bank coins","https://www.nbkr.kg/index1.jsp?item=1625&lang=ENG"]],
  AUD: [["Reserve Bank notes","https://www.banknotes.rba.gov.au/banknote-features/explore/"],["Royal Australian Mint","https://www.ramint.gov.au/collect/national-coin-collection/circulating-coins"]],
  BRL: [["Central bank cash","https://www.bcb.gov.br/cedulasemoedas"],["Note designs","https://www.bcb.gov.br/cedulasemoedas/cedulasemitidas?modalAberto=EfigiedaRepublicaR200_2_familia"],["Coin designs","https://www.bcb.gov.br/cedulasemoedas/moedasemitidas"]],
  PHP: [["BSP coins","https://www.bsp.gov.ph/Pages/CoinsAndNotes/Coins/NewGenerationCurrencyCoinSeries.aspx"]]
};
