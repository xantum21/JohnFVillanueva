"use strict";

// The standalone edition supplies this same set of files as data URLs.
function cashFile(path){
  return typeof offlineCash==="undefined" ? path : offlineCash[path];
}
const yenSheet={
  1:[94,89,142],5:[295,89,154],10:[94,289,166],
  50:[296,290,146],100:[94,493,157],500:[295,492,185]
};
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

function cashPhoto(c,{v,note},back=false){
  const label=money(c,v)+(note?" note":" coin");
  let path;
  if(c===currencies.USD){
    path=note ? "images/bill-"+v/100+".webp" : "images/"+usFaces[v]+(back?"-back":"-front")+".webp";
  }else if(c===currencies.EUR){
    path="cash/eur-"+(note?"note-"+v/100+(back?"-back":""):"coin-"+v)+".jpg";
  }else if(c===currencies.JPY && !note){
    const [x,y,size]=yenSheet[v], pct=n=>100*n/size+"%";
    return `<span class="real-coin yen-photo"><img alt="${label}" src="${cashFile("cash/yen.png")}" style="width:${pct(400)};left:${pct(size/2-x)};top:${pct(size/2-y)}"></span>`;
  }else{
    const asset=photoRecord(c,{v,note});
    if(!asset) return "";
    path="cash/"+(back && asset.reverse ? asset.reverse : asset.file);
    // Some archival images contain two faces of the same coin. Show only
    // one at a time so counting questions always have one visible piece.
    if(asset.pair){
      const right=(asset.pair==="right")!==back;
      return `<span class="real-coin paired-coin${right?" other-face":""}"><img alt="${label}" src="${cashFile(path)}"></span>`;
    }
  }
  const cls=note?"real-note"+(c===currencies.CHF?" vertical-note":""):"real-coin";
  return `<img class="${cls}" src="${cashFile(path)}" alt="${label}">`;
}

function cashCaption(d){
  if(d.currency==="EUR") return "Common coin faces and Europa series specimen notes © European Central Bank. Coin designs © European Union.";
  if(d.currency==="USD") return "U.S. Mint coin images and U.S. banknote scans from US Classic.";
  if(d.currency==="JPY") return "Coin photos by Tokyoship and Misogi. The ¥500 photo shows an earlier design. The gallery includes the 2024 notes.";
  const c=currencies[d.currency], total=c.notes.length+c.coins.length;
  const n=Object.keys(cashPhotos[d.currency]||{}).length;
  if(!n) return "Value practice. See the sources in the cash guide for real designs.";
  const source=d.currency==="CAD"?"Photos from the Bank of Canada. ":"";
  return source+(n===total?"Real currency images. Designs can vary by year.":
    `Real images for ${n} of ${total} pieces. The others show the value and type.`);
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
      const caption=photo?`<b>${money(c,v)}</b>`:'<small class="see-design">See sources ›</small>';
      return `<button data-study-piece="${code}" aria-label="Study ${money(c,v)} ${note?"note":"coin"}${photo?"":", open sources"}">${photo||worldPiece(c,{v,note})}${caption}</button>`;
    }).join("")}</div>`;
  }
  $("#market").innerHTML=`
    <div class="top-bar"><button class="back-btn" data-trip="${d.id}">◀ Destination</button>${flag(d)}</div>
    <h1 class="shop-title" tabindex="-1">${d.destination} · ${d.currency}</h1>
    <p>${unitHint(d,c)} Tap a piece to inspect it.</p>
    <p class="small-print">${cashCaption(d)}</p>
    <details class="design-links" ${cashPhotos[d.currency]||c===currencies.USD||c===currencies.EUR?"":"open"}>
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
    <div class="inspect-cash">${image||worldPiece(c,{v,note})}</div>
    ${flip?`<button class="tool" data-study-piece="${code}" data-reverse="${!back}">Show ${back?"front":"reverse"} ↻</button>`:""}
    <p>${cashReading(c,{v,note})}</p>
    ${image?imageCredit(photoRecord(c,{v,note}),back)||`<p class="small-print">${cashCaption(d)}</p>`:
      `<p>See real designs</p><div class="design-links">${designLinks(d)}</div>`}
    <p class="small-print">${image?"Images are for recognition. Sizes vary on screen.":"Value practice · No image for this piece."}</p>`;
  const dialog=$("#cashDetail");
  if(!dialog.open) dialog.showModal();
  else $("#cashSide button")?.focus();
}

const cashSources={
  EUR: [["ECB notes","https://www.ecb.europa.eu/euro/banknotes/current/html/index.en.html"],["ECB coins","https://www.ecb.europa.eu/euro/coins/html/index.en.html"],["ECB specimens","https://www.ecb.europa.eu/euro/banknotes/images/html/index.en.html"]],
  USD: [["US notes","https://www.uscurrency.gov/denominations"],["US Mint coins","https://www.usmint.gov/learn/coins-and-medals/circulating-coins"]],
  TRY: [["Central bank notes","https://tcmb.gov.tr/wps/wcm/connect/EN/TCMB%2BEN/Main%2BMenu/Banknotes/Banknotes%2Bin%2BCirculation%2Band%2BTheir%2BSecurity%2BFeatures/"],["Mint coins","https://darphane.gov.tr/turk-lirasi-ve-kurus"]],
  MXN: [["Bank of Mexico cash","https://www.banxico.org.mx/banknotes-and-coins/currently-banknotes-and-coins.html"],["50 peso design","https://www.banxico.org.mx/billetes-y-monedas/billete-50-pesos-familia-g.html"]],
  GBP: [["Bank of England notes","https://www.bankofengland.co.uk/banknotes/current-banknotes"],["Royal Mint coins","https://www.royalmint.com/globalassets/consumer/_campaigns/2023/definitives/mintlings/definitives-mintlings-booklet.pdf#page=2"]],
  JPY: [["Bank of Japan cash","https://www.boj.or.jp/en/note_tfjgs/note/valid/"],["Series changes","https://www.boj.or.jp/en/note_tfjgs/note/n_note/index.htm"],["Wikimedia Commons","https://commons.wikimedia.org/wiki/File:JPY_coins.png"]],
  CNY: [["People’s Bank issue","https://www.pbc.gov.cn/rmyh/2019rmb/RMB2019.pdf#page=1"],["Shanghai payment guide","https://english.shanghai.gov.cn/en-BankingServices/20231215/fd27b10493ae4a94b781fb734e2d4d55.html"]],
  THB: [["Bank of Thailand notes","https://www.bot.or.th/en/our-roles/banknotes/History-and-Series-of-Banknote-And-Commemorative/banknotes-series/banknote-series17.html"],["Numista coin set","https://en.numista.com/S8490"]],
  AED: [["Central bank cash","https://centralbank.ae/en/our-operations/currency-and-coins/circulated-currency"],["Central bank museum","https://centralbank.ae/en/museum/"]],
  SAR: [["Central bank cash","https://www.sama.gov.sa/en-US/Currency/Pages/sixthIssue.aspx"]],
  MYR: [["Bank Negara notes","https://www.bnm.gov.my/en/our-roles/currency/current-banknote-series-2012-present/"],["Bank Negara coins","https://www.bnm.gov.my/our-roles/currency/current-coin-series-2012-present/"]],
  HKD: [["HKMA notes","https://www.hkma.gov.hk/eng/key-functions/money/hong-kong-currency/notes/"],["HKMA coins","https://www.hkma.gov.hk/eng/key-functions/money/hong-kong-currency/coins/"]],
  INR: [["RBI currency guide","https://rbi.org.in/commonman/Upload/English/FAQs/PDFs/INDIANCURRENCY15042025.pdf#page=1"],["₹500 design","https://paisaboltahai.rbi.org.in/rupees-five-hundred.aspx"]],
  CAD: [["Bank of Canada notes","https://www.bankofcanada.ca/banknotes/"],["Royal Canadian Mint","https://www.mint.ca/en/discover/canadian-circulation"]],
  PLN: [["NBP banknotes","https://static.nbp.pl/strony/bezpiecznepieniadze/index.html"],["Numista 2 zł","https://en.numista.com/518"],["Numista 5 zł","https://en.numista.com/519"]],
  DKK: [["Nationalbank notes","https://www.nationalbanken.dk/en/what-we-do/notes-and-coins/danish-banknotes-today"],["Nationalbank coins","https://www.nationalbanken.dk/en/what-we-do/notes-and-coins/danish-coins-today"]],
  VND: [["State Bank of Vietnam","https://sbv.gov.vn/vi/dong-tien-viet-nam"],["Vietnam Tourism","https://vietnam.travel/things-to-do/currency-and-payments-vietnam/"],["Numista polymer","https://en.numista.com/205915"],["Numista paper","https://en.numista.com/202330"]],
  MAD: [["Official bulletin","https://documentationjuridiquemarocaine.gov.ma/ar/bo-en-ligne/view/37263#page=7"],["Numista note","https://en.numista.com/394923"],["Numista coin","https://en.numista.com/388121"]],
  KRW: [["Bank of Korea notes","https://www.bok.or.kr/eng/main/contents.do?menuNo=400112"],["Bank of Korea coins","https://www.bok.or.kr/eng/main/contents.do?menuNo=400113"]],
  RUB: [["Bank of Russia cash","https://www.cbr.ru/cash_circulation/"]],
  MOP: [["Monetary authority notes","https://www.amcm.gov.mo/zh-hant/currency/currency-in-circulation-in-macao/banknotes/new-series"],["Government cash guide","https://www.macaotourism.gov.mo/en/travelessential/before-you-travel/practical-info"]],
  EGP: [["Central bank · access varies","https://www.cbe.org.eg/en/banknote/printing-house/current-denominations"],["Numista note","https://en.numista.com/332536"],["Numista coin","https://en.numista.com/26558"]],
  CZK: [["Central bank cash","https://www.cnb.cz/en/banknotes-and-coins/currency-circulation/structure-of-currency/index.html"],["100 Kč note","https://www.cnb.cz/en/banknotes-and-coins/banknotes/100-czk/index.html"]],
  IDR: [["Bank Indonesia gallery","https://www.bi.go.id/en/rupiah/gambar-uang/Default.aspx"]],
  HUF: [["MNB notes","https://www.mnb.hu/en/banknotes-and-coins/news/detailed-summary-of-circulating-forint-banknotes"],["MNB coins","https://www.mnb.hu/en/banknotes-and-coins/coins"]],
  SGD: [["MAS notes","https://www.mas.gov.sg/currency/circulation-currency/circulation-currency-notes"],["MAS coins","https://www.mas.gov.sg/currency/circulation-currency/circulation-currency-coins"]],
  CHF: [["Swiss National Bank notes","https://www.snb.ch/en/the-snb/mandates-goals/cash/series-9"],["Swissmint coins","https://www.swissmint.ch/en/circulation-coins"]],
  ALL: [["Bank of Albania notes","https://www.bankofalbania.org/Currency/Banknotes_in_circulation/"],["Bank of Albania coins","https://www.bankofalbania.org/Currency/Coins_in_circulation/"]],
  KZT: [["National Bank notes","https://nationalbank.kz/en/page/money-guide"],["National Bank coins","https://nationalbank.kz/ru/news/informacionnye-soobshcheniya/15411"]],
  TND: [["Central bank report","https://www.bct.gov.tn/bct/siteprod/documents/RA_2025_en.pdf#page=162"],["uCoin catalog","https://en.ucoin.net/catalog/?country=tunisia"],["Numista note","https://en.numista.com/208875"]],
  UZS: [["Central bank notes","https://cbu.uz/en/banknotes-coins/banknotes/"],["Central bank coins","https://cbu.uz/en/banknotes-coins/coins/"]],
  KGS: [["National Bank notes","https://www.nbkr.kg/index1.jsp?item=144&lang=ENG"],["National Bank coins","https://www.nbkr.kg/index1.jsp?item=1625&lang=ENG"]],
  ZAR: [["Reserve Bank cash","https://www.resbank.co.za/en/home/what-we-do/banknotes-and-coin"]],
  SEK: [["Riksbank notes","https://www.riksbank.se/en-gb/payments--cash/notes--coins/notes/valid-banknotes/"],["Riksbank coins","https://www.riksbank.se/en-gb/payments--cash/notes--coins/coins/valid-coins/"]],
  DOP: [["Central bank notes","https://www.bancentral.gov.do/a/CustomView/6064-billetes-en-circulacion"],["Central bank coins","https://bancentral.gov.do/a/CustomView/6063-monedas"]],
  AUD: [["Reserve Bank notes","https://www.banknotes.rba.gov.au/banknote-features/explore/"],["Royal Australian Mint","https://www.ramint.gov.au/collect/national-coin-collection/circulating-coins"]],
  TWD: [["Central bank notes","https://museum.cbc.gov.tw/web/en-us/circulation/banknote"],["Central bank coins","https://museum.cbc.gov.tw/web/en-us/circulation/currency"]],
  COP: [["Central bank notes","https://banrep.gov.co/en/banknotes-coins/circulating-banknotes"],["Central bank coins","https://www.banrep.gov.co/en/banknotes-coins/circulating-coins"]],
  BRL: [["Central bank cash","https://www.bcb.gov.br/cedulasemoedas"],["Note designs","https://www.bcb.gov.br/cedulasemoedas/cedulasemitidas?modalAberto=EfigiedaRepublicaR200_2_familia"],["Coin designs","https://www.bcb.gov.br/cedulasemoedas/moedasemitidas"]],
  PHP: [["BSP polymer notes","https://www.bsp.gov.ph/SitePages/CoinsAndNotes/PolymerBanknote.aspx"],["BSP coins","https://www.bsp.gov.ph/Pages/CoinsAndNotes/Coins/NewGenerationCurrencyCoinSeries.aspx"]]
};
