"use strict";
// The website shows these three currencies with photos on the central banks' own sites.
// The app has to work with no connection, so it uses the drawings in this folder instead.
for(const [code,source] of Object.entries({
  MXN:"https://www.banxico.org.mx/banknotes-and-coins/currently-banknotes-and-coins.html",
  CNY:"https://www.pbc.gov.cn/rmyh/2019rmb/index.html",
  TWD:"https://museum.cbc.gov.tw/web/en-us/circulation/banknote"
})){
  for(const [id,{vertical}] of Object.entries(cashPhotos[code])){
    cashPhotos[code][id]={file:`${code.toLowerCase()}-${id}.svg`,vertical,drawn:true,source,
      author:"See the real design",license:"Drawing made for this app"};
  }
}
currencies.CNY.history="Look for the purple 5 yuan note and the green 50 yuan note.";
currencies.TWD.history="The 1 dollar coin is copper-coloured and the 50 dollar coin is gold-coloured.";
currencies.TWD.tip="Two NT$50 coins make NT$100. The NT$1,000 note is blue.";
