
"use strict";
/* =========================================================
   DATA: edit here to add or change coins, bills and facts
   ========================================================= */

// metal: copper | silver | gold    edge: plain | reeded | lettered
// side: front | back    bust: portrait style    icon: back-design drawing
// tier: basic (everyday) | rare (special / older / commemorative)
const COINS = [
  // ---- everyday coins ----
  {id:"cent",  tier:"basic", v:1,  name:"Penny", metal:"copper", mm:19.05, edge:"plain", side:"front", bust:"lincoln", face:"R",
   top:"IN GOD WE TRUST", bottom:"LIBERTY · 2019", who:"Abraham Lincoln",
   hint:"Copper color · front: Abraham Lincoln",
   fact:"The penny (1¢) is the only copper-colored coin. It's bigger than a dime but worth less. The U.S. stopped making pennies for circulation in November 2025, but they are still legal tender."},
  {id:"cent_b", tier:"basic", v:1, name:"Penny (back)", metal:"copper", mm:19.05, edge:"plain", side:"back", icon:"shield",
   top:"UNITED STATES OF AMERICA", bottom:"ONE CENT",
   hint:"Says ONE CENT · Union Shield back (2010–2025)",
   fact:"\"ONE CENT\" = 1¢, a penny. The shield back was used from 2010 until circulating penny production ended in 2025."},
  {id:"nickel", tier:"basic", v:5, name:"Nickel", metal:"silver", mm:21.21, edge:"plain", side:"front", bust:"queue", face:"R",
   top:"IN GOD WE TRUST", bottom:"LIBERTY · 2018", who:"Thomas Jefferson",
   hint:"Smooth edge, thick, silver color · front: Thomas Jefferson",
   fact:"The nickel (5¢) is bigger than a dime and a penny but worth only 5 cents. It has a SMOOTH edge with no ridges."},
  {id:"nickel_b", tier:"basic", v:5, name:"Nickel (back)", metal:"silver", mm:21.21, edge:"plain", side:"back", icon:"dome",
   top:"MONTICELLO", bottom:"FIVE CENTS",
   hint:"Says FIVE CENTS · Jefferson's house, Monticello",
   fact:"\"FIVE CENTS\" = a nickel. The back shows Monticello, Thomas Jefferson's home."},
  {id:"dime", tier:"basic", v:10, name:"Dime", metal:"silver", mm:17.91, edge:"reeded", side:"front", bust:"plain", face:"L",
   top:"LIBERTY", bottom:"IN GOD WE TRUST · 2020", who:"Franklin D. Roosevelt",
   hint:"The SMALLEST coin, ridged edge · front: Franklin D. Roosevelt",
   fact:"The dime (10¢) is the SMALLEST U.S. coin but it's worth more than a penny or nickel. On the Roosevelt design, look for ONE DIME on the back."},
  {id:"dime_b", tier:"basic", v:10, name:"Dime (back)", metal:"silver", mm:17.91, edge:"reeded", side:"back", icon:"torch",
   top:"UNITED STATES OF AMERICA", bottom:"ONE DIME",
   hint:"Says ONE DIME · torch with olive and oak branches",
   fact:"\"ONE DIME\" = 10¢. The torch, olive branch and oak branch stand for liberty, peace and strength."},
  {id:"quarter", tier:"basic", v:25, name:"Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"front", bust:"queue", face:"L",
   top:"LIBERTY", bottom:"IN GOD WE TRUST · 2021", who:"George Washington",
   hint:"Ridged edge, bigger than a nickel · front: George Washington",
   fact:"The quarter (25¢) is a quarter of a dollar: 4 quarters = $1. It's the coin you'll handle most at a teller window."},
  {id:"quarter_b", tier:"basic", v:25, name:"Quarter (back)", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"eagle",
   top:"UNITED STATES OF AMERICA", bottom:"25¢",
   hint:"Look for Ida B. Wells and 25¢",
   fact:"\"QUARTER DOLLAR\" = 25¢. Many different backs exist (states, parks, famous women), but the value is always 25¢."},
  {id:"half", tier:"basic", v:50, name:"Half Dollar", metal:"silver", mm:30.61, edge:"reeded", side:"front", bust:"tuft", face:"L",
   top:"LIBERTY", bottom:"IN GOD WE TRUST · 2013", who:"John F. Kennedy",
   hint:"Big silver coin · front: John F. Kennedy",
   fact:"The half dollar (50¢) is big and rarely seen in stores, but it's real money and banks can order it."},
  {id:"half_b", tier:"basic", v:50, name:"Half Dollar (back)", metal:"silver", mm:30.61, edge:"reeded", side:"back", icon:"seal",
   top:"UNITED STATES OF AMERICA", bottom:"HALF DOLLAR",
   hint:"Says HALF DOLLAR · Presidential Seal",
   fact:"\"HALF DOLLAR\" = 50¢. The back shows the Presidential Seal."},
  {id:"dollar", tier:"basic", v:100, name:"Sacagawea Dollar", metal:"gold", mm:26.5, edge:"plain", side:"front", bust:"baby", face:"R",
   top:"LIBERTY", bottom:"IN GOD WE TRUST", who:"Sacagawea",
   hint:"Golden color · front: Sacagawea carrying her baby",
   fact:"Golden dollar coins are worth $1, the same as a $1 bill. Sacagawea guided the Lewis and Clark expedition."},
  {id:"dollar_b", tier:"basic", v:100, name:"Sacagawea Dollar (back)", metal:"gold", mm:26.5, edge:"plain", side:"back", icon:"eagle",
   top:"UNITED STATES OF AMERICA", bottom:"ONE DOLLAR",
   hint:"Golden · says ONE DOLLAR · soaring eagle",
   fact:"\"ONE DOLLAR\" on a golden coin = $1."},

  // ---- rare & special ----
  {id:"wheat", tier:"rare", v:1, name:"Wheat Penny", metal:"copper", mm:19.05, edge:"plain", side:"back", icon:"wheat",
   top:"E PLURIBUS UNUM", bottom:"ONE CENT", years:"1909–1958",
   hint:"Copper · two stalks of wheat · ONE CENT",
   fact:"Wheat pennies (1909–1958) have two wheat stalks on the back. They're still 1¢ at the bank, but collectors like them."},
  {id:"memorial", tier:"rare", v:1, name:"Lincoln Memorial Penny", metal:"copper", mm:19.05, edge:"plain", side:"back", icon:"columns",
   top:"UNITED STATES OF AMERICA", bottom:"ONE CENT", years:"1959–2008",
   hint:"Copper · a building with columns · ONE CENT",
   fact:"From 1959 to 2008 the penny's back showed the Lincoln Memorial. Very common in old coin jars. Still 1¢."},
  {id:"bison", tier:"rare", v:5, name:"Westward Journey Nickel", metal:"silver", mm:21.21, edge:"plain", side:"back", icon:"bison",
   top:"UNITED STATES OF AMERICA", bottom:"FIVE CENTS", years:"2004–2005",
   hint:"Smooth edge · a bison · FIVE CENTS",
   fact:"Westward Journey nickels (2004–2005) honored Lewis and Clark. One shows an American bison. Still 5¢."},
  {id:"q_ca", tier:"rare", v:25, name:"California State Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"mountain",
   top:"CALIFORNIA", bottom:"2005 · E PLURIBUS UNUM", years:"1999–2008 series",
   hint:"Ridged edge · state name on the back · John Muir and Half Dome",
   fact:"50 State Quarters (1999–2008): every state got its own back design. California's shows John Muir and Yosemite's Half Dome. Every one is 25¢."},
  {id:"q_tx", tier:"rare", v:25, name:"Texas State Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"star",
   top:"TEXAS", bottom:"2004 · E PLURIBUS UNUM", years:"1999–2008 series",
   hint:"Ridged edge · state name on the back · a big star",
   fact:"The Texas State Quarter shows the state outline and the Lone Star. A state quarter is always worth 25¢."},
  {id:"q_ny", tier:"rare", v:25, name:"New York State Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"torch",
   top:"NEW YORK", bottom:"2001 · E PLURIBUS UNUM", years:"1999–2008 series",
   hint:"Ridged edge · state name on the back · Statue of Liberty",
   fact:"New York's State Quarter shows the Statue of Liberty. Don't let the state name confuse you: it's 25¢."},
  {id:"q_pr", tier:"rare", v:25, name:"Puerto Rico Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"tower",
   top:"PUERTO RICO", bottom:"2009 · E PLURIBUS UNUM", years:"2009",
   hint:"Ridged edge · a territory name · a sentry tower",
   fact:"In 2009 the Mint made quarters for Washington D.C. and five territories: Puerto Rico, Guam, American Samoa, the U.S. Virgin Islands and the Northern Mariana Islands. All 25¢."},
  {id:"q_park", tier:"rare", v:25, name:"America the Beautiful Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"geyser",
   top:"YELLOWSTONE", bottom:"WYOMING · 2010", years:"2010–2021",
   hint:"Ridged edge · a national park on the back",
   fact:"America the Beautiful quarters (2010–2021) show national parks and historic sites: 56 designs, all 25¢."},
  {id:"q_women", tier:"rare", v:25, name:"American Women Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"sun",
   top:"JULIETTE GORDON LOW", bottom:"QUARTER DOLLAR", years:"2022–2025",
   hint:"Ridged edge · a famous woman's name · QUARTER DOLLAR",
   fact:"American Women Quarters (2022–2025) honor notable women. This 2025 one shows Juliette Gordon Low, founder of the Girl Scouts. The first, in 2022, was poet Maya Angelou. All 25¢."},
  {id:"q_drum", tier:"rare", v:25, name:"Bicentennial Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"drum",
   top:"UNITED STATES OF AMERICA", bottom:"QUARTER DOLLAR", years:"dated 1776–1976",
   hint:"Ridged edge · a colonial drummer · QUARTER DOLLAR",
   fact:"Bicentennial quarters show a colonial drummer and the double date 1776–1976 for America's 200th birthday. Common in tills, still 25¢."},
  {id:"q_2026", tier:"rare", v:25, name:"2026 Mayflower Compact Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"ship",
   top:"MAYFLOWER COMPACT", bottom:"LIBERTY · 25¢", years:"2026 (1st of 5)",
   hint:"Ridged edge · a sailing ship · MAYFLOWER COMPACT · 25¢",
   fact:"For America's 250th birthday, 2026 coins have one-year designs and the double date 1776 ~ 2026 on the front. The Mayflower Compact quarter was the first of five 2026 quarters: the Mayflower on the back, two Pilgrims on the front. Still 25¢."},
  {id:"q_rev", tier:"rare", v:25, name:"2026 Revolutionary War Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"soldier",
   top:"REVOLUTIONARY WAR", bottom:"25¢", years:"2026 (2nd of 5)",
   hint:"Ridged edge · a Continental soldier · REVOLUTIONARY WAR",
   fact:"The second 2026 quarter shows a Continental Army soldier at Valley Forge on the back and George Washington on the front. Still 25¢."},
  {id:"q_decl", tier:"rare", v:25, name:"2026 Declaration of Independence Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"bell",
   top:"DECLARATION", bottom:"25¢", years:"2026 (3rd of 5)",
   hint:"Ridged edge · the Liberty Bell · DECLARATION",
   fact:"The third 2026 quarter shows the Liberty Bell on the back and Thomas Jefferson on the front. Still 25¢."},
  {id:"q_const", tier:"rare", v:25, name:"2026 U.S. Constitution Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"hall",
   top:"WE THE PEOPLE", bottom:"25¢", years:"2026 (4th of 5)",
   hint:"Ridged edge · Independence Hall · WE THE PEOPLE",
   fact:"The fourth 2026 quarter shows Independence Hall and the words WE THE PEOPLE on the back, and James Madison on the front. Still 25¢."},
  {id:"q_gett", tier:"rare", v:25, name:"2026 Gettysburg Address Quarter", metal:"silver", mm:24.26, edge:"reeded", side:"back", icon:"hands",
   top:"GETTYSBURG ADDRESS", bottom:"25¢", years:"2026 (5th of 5)",
   hint:"Ridged edge · two clasped hands · GETTYSBURG ADDRESS",
   fact:"The last of the five 2026 quarters shows two clasped hands on the back and Abraham Lincoln on the front. Still 25¢."},
  {id:"dime_2026", tier:"rare", v:10, name:"2026 Emerging Liberty Dime", metal:"silver", mm:17.91, edge:"reeded", side:"front", bust:"liberty", face:"R",
   top:"LIBERTY", bottom:"1776 ~ 2026", years:"2026",
   hint:"The SMALLEST coin, ridged edge · dated 1776 ~ 2026",
   fact:"The 2026 Emerging Liberty dime is a one-year design, the first change to the dime in about 80 years. The back shows an eagle carrying arrows and the motto LIBERTY OVER TYRANNY. Small coin, still 10¢."},
  {id:"nickel_2026", tier:"rare", v:5, name:"2026 Nickel", metal:"silver", mm:21.21, edge:"plain", side:"front", bust:"queue", face:"R",
   top:"IN GOD WE TRUST", bottom:"1776 ~ 2026 · LIBERTY", who:"Thomas Jefferson", years:"2026",
   hint:"Smooth edge · Thomas Jefferson · dated 1776 ~ 2026",
   fact:"The 2026 nickel keeps the same Thomas Jefferson portrait and Monticello back, but for one year it carries the double date 1776 ~ 2026. Still 5¢."},
  {id:"half_2026", tier:"rare", v:50, name:"2026 Enduring Liberty Half Dollar", metal:"silver", mm:30.61, edge:"reeded", side:"front", bust:"liberty", face:"R",
   top:"UNITED STATES OF AMERICA", bottom:"1776 ~ 2026", years:"2026",
   hint:"Big, ridged edge · the Statue of Liberty · 1776 ~ 2026",
   fact:"The 2026 Enduring Liberty half dollar shows a close-up of the Statue of Liberty on the front and says HALF DOLLAR on the back. Worth 50¢."},
  {id:"half_bi", tier:"rare", v:50, name:"Bicentennial Half Dollar", metal:"silver", mm:30.61, edge:"reeded", side:"back", icon:"hall",
   top:"UNITED STATES OF AMERICA", bottom:"HALF DOLLAR", years:"dated 1776–1976",
   hint:"Big, ridged edge · Independence Hall · HALF DOLLAR",
   fact:"The Bicentennial half dollar shows Independence Hall and the date 1776–1976. Worth 50¢."},
  {id:"sba", tier:"rare", v:100, name:"Susan B. Anthony Dollar", metal:"silver", mm:26.5, edge:"reeded", side:"front", bust:"bun", face:"R", eleven:true, trap:25,
   top:"LIBERTY", bottom:"IN GOD WE TRUST · 1979", who:"Susan B. Anthony", years:"1979–1981, 1999",
   hint:"Silver color, about quarter size, but with an 11-sided border inside the rim",
   fact:"TRAP COIN! The Susan B. Anthony dollar is silver-colored and close to a quarter's size, so people mistake it for 25¢. It's worth $1. Look for the 11-sided border inside the rim."},
  {id:"ike", tier:"rare", v:100, name:"Eisenhower Dollar", metal:"silver", mm:38.1, edge:"reeded", side:"front", bust:"bald", face:"L",
   top:"LIBERTY", bottom:"IN GOD WE TRUST · 1972", who:"Dwight D. Eisenhower", years:"1971–1978",
   hint:"The BIGGEST coin · front: Dwight D. Eisenhower",
   fact:"The Eisenhower dollar (1971–1978) is the giant one at about 38 mm. It's worth $1."},
  {id:"ike_b", tier:"rare", v:100, name:"Eisenhower Dollar (back)", metal:"silver", mm:38.1, edge:"reeded", side:"back", icon:"moon",
   top:"UNITED STATES OF AMERICA", bottom:"ONE DOLLAR", years:"1971–1978",
   hint:"The BIGGEST coin · an eagle landing on the Moon",
   fact:"Many Eisenhower dollars show an eagle landing on the Moon, for Apollo 11. Worth $1."},
  {id:"pres", tier:"rare", v:100, name:"Presidential Dollar", metal:"gold", mm:26.5, edge:"lettered", side:"front", bust:"queue", face:"R",
   top:"GEORGE WASHINGTON", bottom:"1ST PRESIDENT 1789–1797", who:"a U.S. president (here, Washington)", years:"2007–2016, 2020",
   hint:"Golden · a president's name around the top · words on the edge",
   fact:"Presidential $1 coins (2007–2016, plus 2020) show a different president each. Golden color, with the date and motto on the EDGE. Worth $1."},
  {id:"native", tier:"rare", v:100, name:"Native American Dollar", metal:"gold", mm:26.5, edge:"lettered", side:"back", icon:"corn",
   top:"UNITED STATES OF AMERICA", bottom:"$1", years:"2009–now",
   hint:"Golden · says $1 · new back design each year",
   fact:"Native American $1 coins (2009–now) keep Sacagawea on the front and get a new back design every year. Worth $1."},
  {id:"innov", tier:"rare", v:100, name:"American Innovation Dollar", metal:"gold", mm:26.5, edge:"lettered", side:"front", bust:"liberty", face:"R",
   top:"IN GOD WE TRUST", bottom:"", who:"the Statue of Liberty", years:"2018–2032",
   hint:"Golden · the Statue of Liberty",
   fact:"American Innovation $1 coins (2018–2032) show the Statue of Liberty on the front and an invention from each state on the back. Worth $1."}
];

// colors: paper, ink (main), accent.   feat: special front feature drawn on the note
const BILLS = [
  {v:1,   who:"George Washington", short:"WASHINGTON", bust:"queue", back:"The Great Seal and the word ONE", backIcon:"pyramid", backCap:"THE GREAT SEAL",
   paper:"#e3e8d9", ink:"#2c5137", accent:"#8aa07a", feat:"seal",
   security:"No watermark, no security thread, no color-shifting ink.",
   fact:"The most common bill. George Washington is also on the quarter."},
  {v:2,   who:"Thomas Jefferson", short:"JEFFERSON", bust:"queue", back:"The signing of the Declaration of Independence", backIcon:"signing", backCap:"DECLARATION OF INDEPENDENCE",
   paper:"#e1e9da", ink:"#2b5a3c", accent:"#7f9d76", feat:"seal",
   security:"No watermark, no security thread, no color-shifting ink.",
   fact:"The $2 bill is real and still printed, just rarely seen. Its face value is $2. Jefferson is also on the nickel."},
  {v:5,   who:"Abraham Lincoln", short:"LINCOLN", bust:"lincoln", back:"The Lincoln Memorial", backIcon:"columns", backCap:"LINCOLN MEMORIAL",
   paper:"#ebe4ef", ink:"#4a3a6b", accent:"#a68cc9", feat:"bigfive",
   security:"Watermarks: a large 5 and three small 5s. Security thread glows BLUE under UV light. No color-shifting ink.",
   fact:"Light purple color and a big purple 5 on the back. Lincoln is also on the penny."},
  {v:10,  who:"Alexander Hamilton", short:"HAMILTON", bust:"queue", back:"The U.S. Treasury Building", backIcon:"treasury", backCap:"U.S. TREASURY",
   paper:"#f2e6d4", ink:"#6a4220", accent:"#e39a43", feat:"torch", shift:true,
   security:"Color-shifting 10 (copper to green), red Statue of Liberty torch, thread glows ORANGE under UV.",
   fact:"Orange, yellow and red tones. Hamilton was the first Secretary of the Treasury, not a president."},
  {v:20,  who:"Andrew Jackson", short:"JACKSON", bust:"bighair", back:"The White House", backIcon:"whitehouse", backCap:"THE WHITE HOUSE",
   paper:"#e5ecd8", ink:"#2d4f33", accent:"#e6b38f", feat:"eagle", shift:true,
   security:"Color-shifting 20 (copper to green), blue eagle, thread glows GREEN under UV.",
   fact:"Green and peach tones. The $20 is the bill ATMs give out most."},
  {v:50,  who:"Ulysses S. Grant", short:"GRANT", bust:"lincoln", back:"The U.S. Capitol", backIcon:"capitol", backCap:"UNITED STATES CAPITOL",
   paper:"#e9e2e8", ink:"#2f3e6b", accent:"#d0607a", feat:"flag", shift:true,
   security:"Color-shifting 50 (copper to green), blue and red flag, thread glows YELLOW under UV.",
   fact:"Blue and red tones with a waving flag. Ulysses S. Grant was a Civil War general and president."},
  {v:100, who:"Benjamin Franklin", short:"FRANKLIN", bust:"bighair", back:"Independence Hall", backIcon:"hall", backCap:"INDEPENDENCE HALL",
   paper:"#e4ecea", ink:"#24474f", accent:"#d9a464", feat:"ribbon", shift:true,
   security:"Blue 3-D security ribbon (bells change to 100s), copper Liberty Bell in an inkwell that shifts to green, thread glows PINK under UV.",
   fact:"Look for the blue ribbon woven into the paper. Benjamin Franklin was a Founding Father, never a president."}
];

// Teller Desk questions: a = right answer, w = wrong answers, ex = explanation
const TELLER = [
  {q:"A full roll of QUARTERS is worth…", a:"$10", w:["$5","$20","$25"], ex:"A quarter roll holds 40 quarters = $10."},
  {q:"How many quarters are in a standard roll?", a:"40", w:["20","25","50"], ex:"40 quarters × 25¢ = $10."},
  {q:"A full roll of DIMES is worth…", a:"$5", w:["$1","$2","$10"], ex:"A dime roll holds 50 dimes = $5."},
  {q:"A full roll of NICKELS is worth…", a:"$2", w:["$1","$4","$5"], ex:"A nickel roll holds 40 nickels = $2."},
  {q:"A full roll of PENNIES is worth…", a:"50¢", w:["$1","25¢","$5"], ex:"A penny roll holds 50 pennies = 50¢."},
  {q:"A full roll of HALF DOLLARS is worth…", a:"$10", w:["$5","$20","$25"], ex:"A half-dollar roll holds 20 coins = $10."},
  {q:"A full roll of DOLLAR COINS is worth…", a:"$25", w:["$10","$20","$50"], ex:"A dollar-coin roll holds 25 coins = $25."},
  {q:"Quarter coin wrappers are usually what color?", a:"Orange", w:["Red","Blue","Green"], ex:"Standard wrapper colors: pennies red, nickels blue, dimes green, quarters orange."},
  {q:"Dime coin wrappers are usually what color?", a:"Green", w:["Orange","Blue","Red"], ex:"Pennies red, nickels blue, dimes green, quarters orange."},
  {q:"Penny coin wrappers are usually what color?", a:"Red", w:["Green","Orange","Blue"], ex:"Pennies red, nickels blue, dimes green, quarters orange."},
  {q:"How many bills are in one currency strap?", a:"100", w:["50","25","1,000"], ex:"A strap always holds 100 notes of one kind."},
  {q:"A full strap of $20 bills is worth…", a:"$2,000", w:["$200","$1,000","$20,000"], ex:"100 × $20 = $2,000."},
  {q:"A full strap of $100 bills is worth…", a:"$10,000", w:["$1,000","$5,000","$100,000"], ex:"100 × $100 = $10,000."},
  {q:"A full strap of $5 bills is worth…", a:"$500", w:["$50","$100","$5,000"], ex:"100 × $5 = $500."},
  {q:"What color is the strap for $1 bills?", a:"Blue", w:["Red","Yellow","Violet"], ex:"Standard strap colors: $1 blue, $2 green, $5 red, $10 yellow, $20 violet, $50 brown, $100 mustard."},
  {q:"What color is the strap for $20 bills?", a:"Violet", w:["Blue","Brown","Yellow"], ex:"$20 straps are violet ($2,000 per strap)."},
  {q:"What color is the strap for $10 bills?", a:"Yellow", w:["Red","Violet","Mustard"], ex:"$10 straps are yellow ($1,000 per strap)."},
  {q:"What color is the strap for $5 bills?", a:"Red", w:["Blue","Green","Brown"], ex:"$5 straps are red ($500 per strap)."},
  {q:"What color is the strap for $100 bills?", a:"Mustard", w:["Brown","Violet","Blue"], ex:"$100 straps are mustard ($10,000 per strap)."},
  {q:"What color is the strap for $50 bills?", a:"Brown", w:["Mustard","Red","Green"], ex:"$50 straps are brown ($5,000 per strap)."},
  {q:"10 straps of the same bill make one…", a:"Bundle", w:["Roll","Brick","Box"], ex:"10 straps = 1 bundle = 1,000 notes."},
  {q:"Under UV light, the $20 security thread glows…", a:"Green", w:["Pink","Blue","Orange"], ex:"UV thread colors: $5 blue, $10 orange, $20 green, $50 yellow, $100 pink."},
  {q:"Under UV light, the $100 security thread glows…", a:"Pink", w:["Green","Yellow","Blue"], ex:"$5 blue, $10 orange, $20 green, $50 yellow, $100 pink."},
  {q:"Under UV light, the $5 security thread glows…", a:"Blue", w:["Pink","Green","Orange"], ex:"$5 blue, $10 orange, $20 green, $50 yellow, $100 pink."},
  {q:"Under UV light, the $10 security thread glows…", a:"Orange", w:["Yellow","Pink","Green"], ex:"$5 blue, $10 orange, $20 green, $50 yellow, $100 pink."},
  {q:"Under UV light, the $50 security thread glows…", a:"Yellow", w:["Orange","Blue","Pink"], ex:"$5 blue, $10 orange, $20 green, $50 yellow, $100 pink."},
  {q:"Which bill has a blue 3-D security ribbon?", a:"$100", w:["$50","$20","$10"], ex:"Only the $100 has the blue 3-D ribbon with bells that change to 100s."},
  {q:"Which bill does NOT have color-shifting ink?", a:"$5", w:["$10","$20","$50"], ex:"The $10, $20, $50 and $100 have color-shifting ink. The $5 does not."},
  {q:"Which bills have NO watermark and NO security thread?", a:"$1 and $2", w:["$5 and $10","$20 and $50","$50 and $100"], ex:"The $1 and $2 have no watermark or security thread. Current designs from $5 through $100 have both."},
  {q:"Hold a $20 up to the light. The watermark should show…", a:"Andrew Jackson", w:["Benjamin Franklin","The number 5","Nothing"], ex:"On the $10, $20, $50 and $100 the watermark matches the portrait. (The $5 shows 5s.)"},
  {q:"Are pennies still legal tender?", a:"Yes", w:["No, they were recalled","Only before 2000","Only in rolls"], ex:"The U.S. stopped making pennies for circulation in November 2025, but existing pennies are still legal tender."},
  {q:"A customer pays by CARD. The total is $10.47. They're charged…", a:"$10.47", w:["$10.45","$10.50","$10.40"], ex:"Nickel rounding is only for cash. Card and other electronic payments are charged to the exact cent."},
  {q:"Under the 2026 Common Cents Act, a store with no pennies may round CASH totals to…", a:"The nearest 5¢", w:["The nearest 10¢","Always up to the next 5¢","The nearest dollar"], ex:"Cash totals may be rounded to the nearest nickel when exact change isn't available: 1, 2, 6, 7 round down; 3, 4, 8, 9 round up."},
  {q:"How many quarters make $1?", a:"4", w:["5","10","25"], ex:"4 × 25¢ = $1."},
  {q:"How many dimes make $1?", a:"10", w:["5","20","4"], ex:"10 × 10¢ = $1."},
  {q:"How many nickels make $1?", a:"20", w:["10","5","25"], ex:"20 × 5¢ = $1."},
  {q:"Which is worth the MOST?", a:"1 dime", w:["1 nickel","3 pennies","1 nickel + 1 penny"], ex:"A dime is 10¢. Nickel 5¢, 3 pennies 3¢, nickel + penny 6¢. Small coin, big value!"},
  {q:"A customer hands you a $2 bill. It is…", a:"Real and accepted", w:["Fake","Only for collectors","Worth $1"], ex:"$2 bills are real, still printed, and worth $2."}
];

const RARE_FACTS = [
  {q:"A quarter with a STATE on the back is worth…", a:"25¢", w:["50¢","$1","10¢"], ex:"State, park, territory and Women quarters are all regular 25¢ quarters."},
  {q:"Bicentennial coins show which date?", a:"1776–1976", w:["1976 only","1776 only","2000–2026"], ex:"Bicentennial quarters, halves and dollars carry the double date 1776–1976."},
  {q:"2026 America-250 coins show which date?", a:"1776 ~ 2026", w:["2026 only","1776–1976","1926 ~ 2026"], ex:"The 2026 coins celebrate 250 years and carry the double date 1776 ~ 2026."},
  {q:"Which dollar coin is often mistaken for a quarter?", a:"Susan B. Anthony", w:["Sacagawea","Eisenhower","Presidential"], ex:"The Susan B. Anthony dollar is silver-colored and quarter-sized. Look for its 11-sided inner border."},
  {q:"The BIGGEST coin you might see at the bank is the…", a:"Eisenhower dollar", w:["Half dollar","Sacagawea dollar","Quarter"], ex:"The Eisenhower dollar is about 38 mm across, even bigger than a half dollar."},
  {q:"A golden coin showing a woman carrying a baby is the…", a:"Sacagawea dollar ($1)", w:["Golden quarter (25¢)","Half dollar (50¢)","Gold penny (1¢)"], ex:"The golden Sacagawea dollar is worth $1. U.S. quarters and pennies are never golden."},
  {q:"A coin with words printed on its EDGE is probably a…", a:"Dollar coin", w:["Dime","Penny","Nickel"], ex:"Presidential, Native American and Innovation dollars have the date and motto on the edge."},
  {q:"Old pennies with two wheat stalks on the back are worth (at the bank)…", a:"1¢", w:["10¢","$1","5¢"], ex:"Wheat pennies (1909–1958) are still 1¢ at face value, though collectors may pay more."},
  {q:"The American Women Quarters were made in…", a:"2022–2025", w:["1999–2008","2010–2021","1976"], ex:"The 50 State Quarters ran 1999–2008, America the Beautiful 2010–2021, and American Women 2022–2025."},
  {q:"How many different quarter designs did the Mint make for 2026?", a:"5", w:["1","3","50"], ex:"Five: Mayflower Compact, Revolutionary War, Declaration of Independence, U.S. Constitution and Gettysburg Address. All 25¢."},
  {q:"Which 2026 quarter shows the Liberty Bell?", a:"Declaration of Independence", w:["Mayflower Compact","Gettysburg Address","Revolutionary War"], ex:"The Declaration of Independence quarter has the Liberty Bell on the back and Thomas Jefferson on the front."}
];

/* =========================================================
   HELPERS
   ========================================================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rand = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const sample = (a,n) => shuffle(a).slice(0,n);
const fmt = c => c>=100 ? "$"+(c/100).toLocaleString("en-US",{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2}) : c+"¢";
const COIN_VALUES = [1,5,10,25,50,100];
const COIN_NAME = {1:"penny",5:"nickel",10:"dime",25:"quarter",50:"half dollar",100:"dollar coin"};
const COIN_WHO = {1:"Abraham Lincoln",5:"Thomas Jefferson",10:"Franklin D. Roosevelt",25:"George Washington",50:"John F. Kennedy",100:"Sacagawea"};
const BASIC = COINS.filter(c=>c.tier==="basic");
const BASIC_FRONT = BASIC.filter(c=>c.side==="front");
const RARE = COINS.filter(c=>c.tier==="rare");
const byId = id => COINS.find(c=>c.id===id);
const coinLabel = v => `${fmt(v)}<small>${COIN_NAME[v]}</small>`;
const billLabel = v => `$${v}<small>${v===1?"one":v===2?"two":v===5?"five":v===10?"ten":v===20?"twenty":v===50?"fifty":"hundred"}</small>`;
let UID = 0;
const SCALE = 4.4; // pixels per millimeter for every coin, so sizes compare correctly

/* =========================================================
   ART: coins and bills drawn as SVG
   ========================================================= */
const METAL = {
  copper:{hi:"#ffd2ad",mid:"#c97a48",lo:"#6d3517",ink:"#5a2a10"},
  silver:{hi:"#ffffff",mid:"#b8c0c8",lo:"#5f6870",ink:"#3f474e"},
  gold:  {hi:"#fff2b8",mid:"#d4ad4c",lo:"#7a5a17",ink:"#5c420c"}
};
function bustArt(kind){
  const head = `<path d="M30 96 C32 82 40 75 47 73 L47 64 C37 60 31 52 31 42 C31 26 43 18 55 18 C67 18 73 26 73 34 L78 45 L73 47 L74 51 L72 53 L73 57 C71 61 65 62 61 62 L61 70 C71 72 83 80 87 96 Z"/>`;
  const hair = `<path d="M31 43 C30 25 44 15 57 17 C66 18 72 24 73 31 C63 26 51 28 45 36 C41 42 39 50 37 55 C33 51 31 47 31 43 Z" class="dk"/>`;
  const extras = {
    lincoln:`${hair}<path d="M47 50 C49 60 56 67 64 65 C70 64 73 59 73 56 L68 55 C64 58 58 57 54 52 Z" class="dk"/>`,
    queue:`${hair}<path d="M33 50 C28 56 27 64 30 72" fill="none" stroke-width="5" class="dks"/><circle cx="33" cy="52" r="4" class="dk"/>`,
    plain:`${hair}`,
    tuft:`${hair}<path d="M45 21 C52 14 64 14 70 22 C62 20 54 22 48 27 Z" class="dk"/>`,
    baby:`${hair}<path d="M37 50 C32 62 30 74 31 84" fill="none" stroke-width="6" class="dks"/><circle cx="28" cy="70" r="9"/><circle cx="28" cy="70" r="9" class="dk" opacity=".35"/>`,
    liberty:`${hair}<g class="dks" stroke-width="3">${[...Array(7)].map((_,i)=>{const a=(-150+i*20)*Math.PI/180;return `<line x1="${52+16*Math.cos(a)}" y1="${30+16*Math.sin(a)}" x2="${52+30*Math.cos(a)}" y2="${30+30*Math.sin(a)}"/>`}).join("")}</g>`,
    bun:`${hair}<circle cx="31" cy="38" r="8" class="dk"/>`,
    bald:`<path d="M31 46 C30 38 33 32 37 30 C38 38 38 48 37 56 C33 53 31 50 31 46 Z" class="dk"/>`,
    bighair:`<path d="M29 48 C24 30 38 14 56 16 C68 17 74 25 74 32 C64 27 50 30 46 38 C44 46 44 58 40 66 C33 62 30 55 29 48 Z" class="dk"/>`
  };
  return head + (extras[kind]||hair);
}
function iconArt(k){
  const I = {
    shield:`<path d="M28 22 H72 V54 C72 70 62 80 50 85 C38 80 28 70 28 54 Z"/><path d="M28 22 H72 V34 H28 Z" class="dk"/>${[36,44,52,60,68].map(x=>`<line x1="${x-2}" y1="36" x2="${x-2}" y2="${x<50?78:78}" class="dks" stroke-width="3"/>`).join("")}`,
    columns:`<path d="M16 34 L50 18 L84 34 Z"/><rect x="18" y="36" width="64" height="6"/>${[22,31,40,49,58,67,76].map(x=>`<rect x="${x-2}" y="44" width="5" height="30"/>`).join("")}<rect x="12" y="76" width="76" height="8"/>`,
    wheat:`<path d="M30 88 C34 60 30 40 26 18" fill="none" stroke-width="3" class="dks"/><path d="M70 88 C66 60 70 40 74 18" fill="none" stroke-width="3" class="dks"/>${[22,32,42,52].map(y=>`<ellipse cx="${28+(y-22)/10}" cy="${y}" rx="4" ry="7" transform="rotate(-20 ${28+(y-22)/10} ${y})"/><ellipse cx="${72-(y-22)/10}" cy="${y}" rx="4" ry="7" transform="rotate(20 ${72-(y-22)/10} ${y})"/>`).join("")}`,
    dome:`<path d="M34 46 A16 16 0 0 1 66 46 Z"/><rect x="48" y="24" width="4" height="8"/><rect x="18" y="46" width="64" height="6"/>${[24,34,44,56,66,76].map(x=>`<rect x="${x-2}" y="54" width="4" height="20"/>`).join("")}<rect x="12" y="74" width="76" height="8"/><path d="M38 52 L50 40 L62 52 Z" class="dk"/>`,
    torch:`<rect x="46" y="38" width="8" height="48"/><path d="M42 34 H58 L55 40 H45 Z"/><path d="M50 10 C58 20 58 28 50 33 C42 28 42 20 50 10 Z" class="dk"/>${[44,54,64,74].map(y=>`<ellipse cx="${30-(y-44)/6}" cy="${y}" rx="7" ry="3.5" transform="rotate(-35 ${30-(y-44)/6} ${y})"/><ellipse cx="${70+(y-44)/6}" cy="${y}" rx="7" ry="3.5" transform="rotate(35 ${70+(y-44)/6} ${y})"/>`).join("")}`,
    eagle:`<path d="M50 44 L14 26 L24 44 L8 48 L28 56 L16 64 L40 60 L50 72 L60 60 L84 64 L72 56 L92 48 L76 44 L86 26 Z"/><circle cx="50" cy="38" r="7" class="dk"/><path d="M50 72 L44 86 H56 Z"/>`,
    seal:`<circle cx="50" cy="50" r="38" fill="none" stroke-width="3" class="dks"/>${[...Array(13)].map((_,i)=>{const a=i/13*Math.PI*2;return `<circle cx="${50+31*Math.cos(a)}" cy="${50+31*Math.sin(a)}" r="2.5"/>`}).join("")}<path d="M50 40 L26 30 L32 44 L22 48 L36 54 L50 64 L64 54 L78 48 L68 44 L74 30 Z"/><path d="M42 46 H58 V56 C58 62 50 66 50 66 C50 66 42 62 42 56 Z" class="dk"/>`,
    star:`<path d="M50 12 L60 38 L88 38 L65 55 L74 82 L50 66 L26 82 L35 55 L12 38 L40 38 Z"/><path d="M50 26 L55 40 L70 40 L58 49 L62 64 L50 55 L38 64 L42 49 L30 40 L45 40 Z" class="dk"/>`,
    mountain:`<path d="M6 82 L36 30 L52 54 L64 38 L94 82 Z"/><path d="M36 30 L44 44 L36 42 L30 46 Z" class="dk"/><path d="M70 46 C72 40 76 40 78 46 C82 44 84 50 80 52 L68 52 C64 50 66 44 70 46 Z" class="dk"/><rect x="20" y="62" width="3" height="18" class="dk"/><path d="M14 66 L21.5 50 L29 66 Z" class="dk"/>`,
    geyser:`<path d="M6 84 L94 84 L82 72 L64 74 L50 68 L36 74 L18 72 Z"/><path d="M50 68 C42 52 44 34 50 16 C56 34 58 52 50 68 Z" class="dk"/><circle cx="40" cy="30" r="5" class="dk"/><circle cx="62" cy="26" r="6" class="dk"/><circle cx="56" cy="14" r="4" class="dk"/>`,
    tower:`<rect x="34" y="44" width="32" height="40"/><path d="M30 44 L50 22 L70 44 Z" class="dk"/><circle cx="50" cy="18" r="4"/><rect x="45" y="56" width="10" height="16" class="dk"/><rect x="10" y="78" width="80" height="6"/>`,
    sun:`<path d="M14 72 A36 36 0 0 1 86 72 Z"/>${[...Array(9)].map((_,i)=>{const a=Math.PI+i/8*Math.PI;return `<line x1="${50+40*Math.cos(a)}" y1="${72+40*Math.sin(a)}" x2="${50+48*Math.cos(a)}" y2="${72+48*Math.sin(a)}" stroke-width="3" class="dks"/>`}).join("")}<path d="M30 44 L42 38 L50 44 L58 34 L70 30 L62 42 L50 50 Z" class="dk"/><rect x="10" y="74" width="80" height="6"/>`,
    drum:`<ellipse cx="54" cy="66" rx="18" ry="8"/><rect x="36" y="56" width="36" height="12"/><ellipse cx="54" cy="56" rx="18" ry="7" class="dk"/><circle cx="34" cy="22" r="7"/><path d="M28 30 H40 L44 56 H24 Z"/><line x1="40" y1="36" x2="58" y2="50" stroke-width="3" class="dks"/><line x1="28" y1="36" x2="48" y2="52" stroke-width="3" class="dks"/><path d="M70 20 L86 18 L84 30 Z" class="dk"/>`,
    ship:`<path d="M12 64 H88 L78 80 H22 Z"/><rect x="48" y="16" width="3" height="48" class="dk"/><path d="M53 20 C68 26 70 44 53 52 Z"/><path d="M47 24 C34 30 32 46 47 54 Z"/><rect x="28" y="34" width="2" height="30" class="dk"/><path d="M31 38 C40 42 40 54 31 58 Z"/><path d="M8 86 C20 82 30 90 42 86 C54 82 64 90 76 86 C84 84 90 86 92 86" fill="none" stroke-width="3" class="dks"/>`,
    soldier:`<circle cx="50" cy="24" r="8"/><path d="M38 20 L50 10 L62 20 Z" class="dk"/><path d="M38 34 H62 L66 66 H34 Z"/><path d="M40 66 H48 L47 88 H40 Z"/><path d="M52 66 H60 L60 88 H53 Z"/><line x1="70" y1="10" x2="66" y2="86" stroke-width="3" class="dks"/><path d="M6 88 C24 82 40 92 56 86 C70 82 84 90 94 86" fill="none" stroke-width="3" class="dks"/>`,
    bell:`<rect x="30" y="12" width="40" height="6" class="dk"/><rect x="46" y="18" width="8" height="8"/><path d="M50 24 C34 24 30 38 30 54 C30 64 24 70 20 74 H80 C76 70 70 64 70 54 C70 38 66 24 50 24 Z"/><rect x="18" y="74" width="64" height="7"/><path d="M52 34 L48 46 L53 54 L49 70" fill="none" stroke-width="2.5" class="dks"/><circle cx="50" cy="86" r="4" class="dk"/>`,
    hands:`<path d="M8 58 C16 50 26 46 38 46 L54 46 C60 46 62 52 56 54 L44 56 L60 56 C66 56 68 62 62 64 L40 66 C28 68 18 66 8 66 Z"/><path d="M92 42 C84 50 74 54 62 54 L48 54 C42 54 40 48 46 46 L58 44 L42 44 C36 44 34 38 40 36 L62 34 C74 32 84 34 92 34 Z" class="dk"/>`,
    hall:`<rect x="14" y="52" width="72" height="28"/><rect x="40" y="34" width="20" height="18"/><rect x="44" y="20" width="12" height="14"/><path d="M42 20 L50 6 L58 20 Z" class="dk"/><circle cx="50" cy="42" r="4" class="dk"/>${[20,28,66,74].map(x=>`<rect x="${x}" y="58" width="5" height="9" class="dk"/>`).join("")}<rect x="46" y="66" width="8" height="14" class="dk"/><rect x="8" y="80" width="84" height="5"/>`,
    bison:`<path d="M18 70 C14 52 24 38 44 38 C56 38 64 42 70 46 C80 44 88 52 86 62 C84 70 78 72 74 70 L72 82 H66 L64 70 H36 L34 82 H28 L26 70 C22 72 20 72 18 70 Z"/><path d="M70 46 C76 34 86 38 88 48 C86 44 80 44 76 48 Z" class="dk"/><path d="M84 48 C90 44 92 40 90 36" fill="none" stroke-width="2.5" class="dks"/>`,
    moon:`<circle cx="50" cy="82" r="30"/><circle cx="40" cy="74" r="4" class="dk"/><circle cx="60" cy="80" r="3" class="dk"/><path d="M50 44 L24 30 L32 44 L20 48 L36 54 L50 62 L64 54 L80 48 L68 44 L76 30 Z" class="dk"/><circle cx="50" cy="38" r="5" class="dk"/><circle cx="80" cy="18" r="8"/>`,
    corn:`<path d="M50 88 V18" fill="none" stroke-width="4" class="dks"/><ellipse cx="50" cy="30" rx="8" ry="14"/><path d="M50 50 C36 46 26 54 20 66 C32 60 42 58 50 62 Z" class="dk"/><path d="M50 58 C64 54 74 62 80 74 C68 68 58 66 50 70 Z" class="dk"/><circle cx="28" cy="80" r="7"/><circle cx="72" cy="84" r="5"/>`,
    pyramid:`<path d="M14 84 L50 26 L86 84 Z"/>${[40,52,64,76].map(y=>`<line x1="${50-(y-26)*0.62}" y1="${y}" x2="${50+(y-26)*0.62}" y2="${y}" stroke-width="2" class="dks"/>`).join("")}<path d="M38 26 L50 8 L62 26 Z" class="dk"/><circle cx="50" cy="19" r="3"/>`,
    signing:`<rect x="10" y="62" width="80" height="6" class="dk"/>${[16,30,44,58,72,86].map((x,i)=>`<circle cx="${x}" cy="${36+(i%2)*4}" r="6"/><rect x="${x-6}" y="${43+(i%2)*4}" width="12" height="${19-(i%2)*4}"/>`).join("")}<rect x="38" y="68" width="24" height="16"/>`,
    treasury:`<path d="M8 40 L92 40 L86 32 H14 Z"/>${[14,24,34,44,56,66,76,86].map(x=>`<rect x="${x-2.5}" y="42" width="5" height="32"/>`).join("")}<rect x="6" y="74" width="88" height="8"/>`,
    whitehouse:`<rect x="10" y="44" width="80" height="34"/><path d="M34 44 L50 30 L66 44 Z" class="dk"/>${[36,44,56,64].map(x=>`<rect x="${x-2}" y="46" width="4" height="26" class="dk"/>`).join("")}${[16,24,74,82].map(x=>`<rect x="${x-2}" y="52" width="5" height="8" class="dk"/>`).join("")}<rect x="4" y="78" width="92" height="6"/>`,
    capitol:`<path d="M34 46 A16 20 0 0 1 66 46 Z"/><rect x="47" y="14" width="6" height="14"/><circle cx="50" cy="12" r="3"/><rect x="40" y="46" width="20" height="8"/><rect x="8" y="54" width="84" height="24"/>${[16,26,36,44,56,64,74,84].map(x=>`<rect x="${x-2}" y="58" width="4" height="16" class="dk"/>`).join("")}<rect x="4" y="78" width="92" height="6"/>`
  };
  return I[k]||I.star;
}
// Real photos (U.S. Mint and public-domain Wikimedia Commons scans). A coin missing here falls back to a drawing.
const PHOTO = {
  cent:"penny-front", cent_b:"penny-back", nickel:"nickel-front", nickel_b:"nickel-back", dime:"dime-front", dime_b:"dime-back",
  quarter:"quarter-front", quarter_b:"quarter-back", half:"half-front", half_b:"half-back", dollar:"dollar-front", dollar_b:"dollar-back",
  wheat:"wheat", bison:"bison", q_ca:"q-ca", q_tx:"q-tx", q_ny:"q-ny", q_pr:"q-pr", q_park:"q-park", q_women:"q-women", q_drum:"q-drum",
  q_2026:"q-2026", q_rev:"q-rev", q_decl:"q-decl", q_const:"q-const", q_gett:"q-gett", dime_2026:"dime-2026", half_2026:"half-2026", nickel_2026:"nickel-2026", memorial:"memorial",
  half_bi:"half-bi", sba:"sba", ike:"ike-front", ike_b:"ike-back", pres:"pres", native:"native", innov:"innov"
};
const photoCoins = PHOTO;
// Screen-reader text: what a sighted player can see (color, size, edge, printed words), never the answer itself.
const EDGE_SAY = {plain:"smooth edge", reeded:"ridged edge", lettered:"lettered edge"};
function coinLabel11y(c, photo){
  const words = photo ? (c.side==="back" ? c.bottom : "") : [c.top, c.bottom].filter(Boolean).join(" / ");
  return `${c.metal}-colored coin, ${c.side==="front"?"heads":"tails"}, ${c.mm} mm across, ${EDGE_SAY[c.edge]}${c.eleven?", 11-sided border inside the rim":""}${words?`, reads ${words}`:""}`;
}
function coinSVG(c, scale=SCALE, {drawn=false}={}){
  if (PHOTO[c.id] && !drawn) {
    const size = Math.round(c.mm * scale);
    return `<img class="photo-coin" width="${size}" height="${size}" src="images/${PHOTO[c.id]}.webp" alt="${coinLabel11y(c,true)}">`;
  }
  const m = METAL[c.metal], d = Math.round(c.mm*scale), id = "c"+(UID++);
  let edge = "";
  if(c.edge==="reeded"){ for(let i=0;i<120;i++){const a=i/120*Math.PI*2; edge+=`<line x1="${100+95*Math.cos(a)}" y1="${100+95*Math.sin(a)}" x2="${100+100*Math.cos(a)}" y2="${100+100*Math.sin(a)}"/>`;} edge=`<g stroke="${m.lo}" stroke-width="1.6">${edge}</g>`; }
  const eleven = c.eleven ? `<polygon points="${[...Array(11)].map((_,i)=>{const a=-Math.PI/2+i/11*Math.PI*2;return (100+84*Math.cos(a)).toFixed(1)+","+(100+84*Math.sin(a)).toFixed(1)}).join(" ")}" fill="none" stroke="${m.lo}" stroke-width="2.5" opacity=".7"/>` : "";
  const art = c.side==="front" ? bustArt(c.bust) : iconArt(c.icon);
  const flip = c.side==="front" && c.face==="L" ? "translate(100 0) scale(-1 1)" : "";
  const fs = (s)=> s.length>22 ? 12 : s.length>16 ? 14 : 16;
  return `<svg class="coin" width="${d}" height="${d}" viewBox="0 0 200 200" role="img" aria-label="${coinLabel11y(c,false)}">
  <defs><radialGradient id="${id}g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${m.hi}"/><stop offset=".55" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.lo}"/></radialGradient>
  <path id="${id}t" d="M 30 100 A 70 70 0 0 1 170 100"/><path id="${id}b" d="M 20 100 A 80 80 0 0 0 180 100"/></defs>
  <circle cx="100" cy="100" r="100" fill="${m.lo}"/><circle cx="100" cy="100" r="95" fill="url(#${id}g)"/>${edge}
  <circle cx="100" cy="100" r="88" fill="none" stroke="${m.lo}" stroke-width="2" opacity=".45"/>${eleven}
  <g font-family="Georgia,serif" font-weight="700" fill="${m.ink}" opacity=".8" letter-spacing="1.5">
   <text font-size="${fs(c.top)}" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">${c.top}</textPath></text>
   <text font-size="${fs(c.bottom||"")}" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">${c.bottom||""}</textPath></text></g>
  <g transform="translate(43 38) scale(1.14)"><g transform="${flip}">
   <g transform="translate(1.5 1.5)" fill="${m.hi}" stroke="${m.hi}" opacity=".55">${art.replace(/class="dks"/g,'').replace(/class="dk"/g,'')}</g>
   <g fill="${m.lo}" stroke="${m.lo}" opacity=".62" class="artg">${art}</g></g></g>
  </svg>`;
}
function billSVG(b, {side="front", mask=false, w=null}={}){
  if (side === "front" && !mask) {
    return `<img class="photo-bill" width="${Number(w)||420}" src="images/bill-${b.v}.webp" alt="$${b.v} banknote showing ${b.who}">`;
  }
  const id="b"+(UID++), num = mask ? "?" : String(b.v);
  const ink=b.ink, acc=b.accent;
  const corner = (x,y,anchor,size=28,shift=false)=> mask
    ? `<g><circle cx="${x+(anchor==="end"?-16:16)}" cy="${y-10}" r="15" fill="${ink}" opacity=".85"/><text x="${x+(anchor==="end"?-16:16)}" y="${y-3}" font-size="20" text-anchor="middle" fill="#fff" font-family="Georgia,serif" font-weight="700">?</text></g>`
    : `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${shift?`url(#${id}s)`:ink}" font-family="Georgia,serif" font-weight="700">${num}</text>`;
  let body="";
  if(side==="front"){
    const px = b.v===1||b.v===2 ? 235 : 205;
    const feats = {
      seal:`<circle cx="95" cy="104" r="26" fill="none" stroke="${acc}" stroke-width="3"/><circle cx="375" cy="104" r="26" fill="none" stroke="${ink}" stroke-width="3" opacity=".6"/><text x="375" y="110" font-size="13" text-anchor="middle" fill="${ink}" opacity=".7" font-family="Georgia,serif">SEAL</text>`,
      bigfive:`<rect x="330" y="60" width="74" height="86" rx="8" fill="${acc}" opacity=".35"/>${mask?"":`<text x="367" y="138" font-size="80" text-anchor="middle" fill="${acc}" font-family="Georgia,serif" font-weight="700" opacity=".9">5</text>`}<circle cx="95" cy="104" r="22" fill="none" stroke="${acc}" stroke-width="3"/>`,
      torch:`<g transform="translate(330 60)"><rect x="16" y="30" width="10" height="50" fill="#c0392b" opacity=".75"/><path d="M21 4 C32 16 32 26 21 30 C10 26 10 16 21 4 Z" fill="#e05a2b" opacity=".8"/></g><circle cx="95" cy="104" r="22" fill="none" stroke="${acc}" stroke-width="3"/>`,
      eagle:`<g transform="translate(318 66) scale(.8)" fill="#5f86c4" opacity=".55">${iconArt("eagle")}</g><circle cx="95" cy="104" r="22" fill="none" stroke="${acc}" stroke-width="3"/>`,
      flag:`<g transform="translate(320 64)" opacity=".7"><path d="M0 10 C20 0 40 20 70 8 V48 C40 60 20 40 0 50 Z" fill="#c9455f"/><path d="M0 10 C10 6 20 8 28 12 V30 C20 26 10 26 0 30 Z" fill="#3f5aa6"/><line x1="0" y1="10" x2="0" y2="80" stroke="${ink}" stroke-width="3"/></g><circle cx="95" cy="104" r="22" fill="none" stroke="${acc}" stroke-width="3"/>`,
      ribbon:`<rect x="292" y="10" width="14" height="180" fill="#2f6fe0" opacity=".85"/>${[30,62,94,126,158].map(y=>`<path d="M299 ${y} c-5 0 -6 8 -6 12 h12 c0 -4 -1 -12 -6 -12 z" fill="#f2d17a"/>`).join("")}<g transform="translate(336 70)"><path d="M10 30 H50 V60 H10 Z" fill="${ink}" opacity=".25"/><path d="M30 6 C40 6 44 14 44 28 H16 C16 14 20 6 30 6 Z" fill="url(#${id}s)"/></g>`
    };
    body = `
    <text x="235" y="30" font-size="15" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-weight="700" letter-spacing="1">THE UNITED STATES OF AMERICA</text>
    <text x="235" y="46" font-size="9" text-anchor="middle" fill="${ink}" opacity=".7" font-family="Georgia,serif" letter-spacing="2">FEDERAL RESERVE NOTE · GAME ART</text>
    ${feats[b.feat]||""}
    ${b.v>=5 && b.feat!=="ribbon" ? `<line x1="${b.v===5?150:b.v===10?160:b.v===20?140:b.v===50?150:0}" y1="12" x2="${b.v===5?150:b.v===10?160:b.v===20?140:b.v===50?150:0}" y2="188" stroke="${ink}" stroke-width="2" opacity=".35" stroke-dasharray="3 3"/>`:""}
    <ellipse cx="${px}" cy="108" rx="54" ry="64" fill="${b.paper}" stroke="${ink}" stroke-width="3"/>
    <clipPath id="${id}c"><ellipse cx="${px}" cy="108" rx="51" ry="61"/></clipPath>
    <g clip-path="url(#${id}c)"><g transform="translate(${px-50} 62) scale(1.05)" fill="${ink}" opacity=".85">${bustArt(b.bust).replace(/class="dks"/g,`stroke="${ink}" opacity=".9"`).replace(/class="dk"/g,'opacity=".55" fill="#000"')}</g></g>
    <rect x="${px-46}" y="160" width="92" height="18" rx="3" fill="${b.paper}" stroke="${ink}" stroke-width="1"/>
    <text x="${px}" y="173" font-size="11" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-weight="700" letter-spacing="1">${b.short}</text>
    ${corner(24,48,"start")} ${corner(446,48,"end")} ${corner(24,182,"start")} ${corner(446,182,"end",30,b.shift)}`;
  } else {
    body = `
    <text x="235" y="30" font-size="15" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-weight="700" letter-spacing="1">THE UNITED STATES OF AMERICA</text>
    <text x="235" y="48" font-size="10" text-anchor="middle" fill="${ink}" opacity=".8" font-family="Georgia,serif" letter-spacing="2">IN GOD WE TRUST</text>
    <rect x="150" y="56" width="170" height="104" rx="8" fill="${b.paper}" stroke="${ink}" stroke-width="2"/>
    <g transform="translate(185 58) scale(1)" fill="${ink}" stroke="${ink}" opacity=".85">${iconArt(b.backIcon).replace(/class="dks"/g,'').replace(/class="dk"/g,'opacity=".6"')}</g>
    <text x="235" y="176" font-size="11" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-weight="700" letter-spacing="1">${b.backCap}</text>
    ${b.v===5 ? (mask?"":`<text x="400" y="150" font-size="96" text-anchor="middle" fill="${acc}" font-family="Georgia,serif" font-weight="700" opacity=".85">5</text>`) : (mask ? `<g><circle cx="395" cy="110" r="28" fill="${ink}" opacity=".85"/><text x="395" y="122" font-size="34" text-anchor="middle" fill="#fff" font-family="Georgia,serif" font-weight="700">?</text></g>` : `<text x="395" y="134" font-size="${b.v>=100?52:64}" text-anchor="middle" fill="${acc}" font-family="Georgia,serif" font-weight="700" stroke="${ink}" stroke-width="1">${b.v}</text>`)}
    ${corner(24,48,"start")} ${corner(446,48,"end")} ${corner(24,182,"start")} ${b.v===5?"":corner(446,182,"end")}`;
  }
  return `<svg class="bill" viewBox="0 0 470 200" ${w?`width="${w}"`:""} role="img" aria-label="${mask ? `Banknote, ${side}, numbers hidden${side==="front"?`, portrait labeled ${b.short}`:`, captioned ${b.backCap}`}` : `$${b.v} banknote, ${side}`}">
  <defs><linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b8743a"/><stop offset="1" stop-color="#2f8f4a"/></linearGradient>
  <pattern id="${id}p" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 Q3.5 0 7 7 T14 7" fill="none" stroke="${acc}" stroke-width=".8" opacity=".5"/></pattern></defs>
  <rect x="1" y="1" width="468" height="198" rx="8" fill="${b.paper}" stroke="${ink}" stroke-width="2"/>
  <rect x="1" y="1" width="468" height="198" rx="8" fill="url(#${id}p)"/>
  <rect x="9" y="9" width="452" height="182" rx="5" fill="none" stroke="${ink}" stroke-width="2.5" opacity=".7"/>
  ${body}</svg>`;
}

/* =========================================================
   SETTINGS, STORAGE, AUDIO
   ========================================================= */
const store = {
  get(k,d){ try{ const v=localStorage.getItem("coindrop."+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem("coindrop."+k, JSON.stringify(v)); }catch(e){} }
};
const settings = Object.assign({music:true,sfx:true}, store.get("settings",{}));
const tracks = {menu:new Audio(), game:new Audio()};
let current = null;
function initMusic(){
  for (const track of Object.values(tracks)) track.preload = "none";
  tracks.menu.src = "menu.mp3";
  tracks.game.src = "game.mp3";
  for(const t of Object.values(tracks)){ t.loop=true; t.volume=.45; t.preload="none"; }
}
function playTrack(name, restart=false){
  current = name;
  for(const [k,t] of Object.entries(tracks)){ if(k!==name) t.pause(); }
  if(!settings.music){ tracks[name].pause(); return; }
  if(restart) tracks[name].currentTime = 0;
  tracks[name].play().catch(()=>{});
}
let actx = null;
function beep(freq, dur=.08, type="square", vol=.08, slide=0, when=0){
  if(!settings.sfx) return;
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const t0 = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,t0); if(slide) o.frequency.exponentialRampToValueAtTime(freq*slide,t0+dur);
    g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
    o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0+dur+.02);
  }catch(e){}
}
const sfx = {
  tap(){ beep(660,.04,"square",.05); },
  right(){ beep(988,.07); beep(1319,.12,"square",.08,0,.07); beep(1760,.1,"triangle",.06,0,.16); },
  wrong(){ beep(196,.25,"sawtooth",.07,.6); },
  tick(){ beep(1200,.03,"square",.03); },
  over(){ [523,392,330,262].forEach((f,i)=>beep(f,.18,"square",.07,0,i*.16)); },
  start(){ [523,659,784,1047].forEach((f,i)=>beep(f,.09,"square",.07,0,i*.07)); }
};
function syncToggles(){
  $$("[data-tog]").forEach(b=>{ b.classList.toggle("off", !settings[b.dataset.tog]); b.setAttribute("aria-pressed",String(settings[b.dataset.tog])); });
}

/* =========================================================
   QUESTION GENERATORS
   ========================================================= */
function choiceQ(key, prompt, visual, correctLabel, wrongLabels, explain, hint){
  const opts = shuffle([correctLabel, ...wrongLabels]);
  return {key, kind:"choice", prompt, visual, options:opts, answer:opts.indexOf(correctLabel), explain, hint,
          answerText:correctLabel.replace(/<small>(.*?)<\/small>/," ($1)").replace(/<[^>]+>/g,"")};
}
function distractValues(pool, correct, n=3, must=[]){
  const rest = pool.filter(v=>v!==correct && !must.includes(v));
  return [...must.filter(v=>v!==correct), ...sample(rest, n)].slice(0,n);
}
function genCoinValue(c){
  const wrong = distractValues(COIN_VALUES, c.v, 3, c.trap?[c.trap]:[]);
  return choiceQ("cv:"+c.id, c.side==="back" ? "What is this coin worth? (back side)" : "What is this coin worth?",
    `${coinSVG(c)}<span class="note">${c.tier==="rare"?c.name+" · ":""}shown at relative scale</span>`,
    coinLabel(c.v), wrong.map(coinLabel), c.fact, c.hint);
}
function genTap(){
  const targetV = rand([1,5,10,10,25,25,50,100]);
  const target = BASIC_FRONT.find(c=>c.v===targetV);
  // Only the penny, nickel, dime and quarter have photos. Photo targets get the other three photo coins;
  // half-dollar and dollar targets get an all-drawn set. Either way, the odd one out is never a giveaway.
  const drawn = !photoCoins[target.id];
  let others = sample(BASIC_FRONT.filter(c=>c.v!==targetV && (drawn || photoCoins[c.id])), 3);
  if(targetV===10 && !others.some(c=>c.v===1||c.v===5)) others[0] = BASIC_FRONT.find(c=>c.v===5); // dime vs nickel is the classic mix-up
  const set = shuffle([target, ...others]);
  const byName = Math.random()<.6;
  const prompt = byName ? `Tap the ${COIN_NAME[targetV].toUpperCase()}` : `Tap the coin worth ${fmt(targetV)}`;
  const tips = {1:"The penny is the only copper (brown-orange) coin.",5:"The nickel is silver with a smooth edge, bigger than the penny.",10:"The dime is the smallest coin of all.",25:"The quarter is silver with a ridged edge, bigger than the nickel.",50:"The half dollar is the big silver one.",100:"The dollar coin is golden."};
  return {key:"tap:"+targetV, kind:"pick", prompt, visual:`<span class="note">Coins are shown to scale. Size matters!</span>`,
    options:set.map(c=>coinSVG(c,SCALE,{drawn})), answer:set.indexOf(target),
    explain:`${COIN_NAME[targetV][0].toUpperCase()+COIN_NAME[targetV].slice(1)} = ${fmt(targetV)}. ${tips[targetV]}`,
    hint:tips[targetV], answerText:`the ${COIN_NAME[targetV]}`};
}
function genCoinPortrait(){
  const c = rand(BASIC_FRONT);
  const whos = Object.values(COIN_WHO);
  if(Math.random()<.5){
    return choiceQ("cp:"+c.v, `Whose portrait is on the ${COIN_NAME[c.v].toUpperCase()}?`, coinSVG(c),
      COIN_WHO[c.v], sample(whos.filter(w=>w!==COIN_WHO[c.v]),3), `${COIN_WHO[c.v]} is on the ${COIN_NAME[c.v]} (${fmt(c.v)}).`, c.hint);
  }
  return choiceQ("cp2:"+c.v, `${COIN_WHO[c.v].toUpperCase()} is on which coin?`, `<span class="note">Think: whose face is on each coin?</span>`,
    coinLabel(c.v), distractValues(COIN_VALUES,c.v,3).map(coinLabel), `${COIN_WHO[c.v]} is on the ${COIN_NAME[c.v]} (${fmt(c.v)}).`, `It is worth ${c.v>=25?"25¢ or more":"less than 25¢"}.`);
}
function genBillValue(b, side){
  if (!side && Math.random() < .5) {
    return choiceQ("photo:"+b.v,"How much is this bill worth?",billSVG(b),billLabel(b.v),
      distractValues(BILLS.map(note=>note.v),b.v,3).map(billLabel),
      `The corner number is ${b.v}. ${b.who} appears on the $${b.v} bill.`,"Look at a corner of the note.");
  }
  side = side || (Math.random()<.65?"front":"back");
  return choiceQ("bv:"+b.v+side, side==="front" ? "Which bill is this? (numbers hidden)" : "Which bill is this? (back side, numbers hidden)",
    billSVG(b,{side,mask:true,w:"100%"}), billLabel(b.v),
    distractValues(BILLS.map(x=>x.v), b.v, 3).map(billLabel),
    `$${b.v}: ${b.who} on the front, ${b.back} on the back. ${b.fact}`,
    side==="front" ? `Portrait: ${b.who}` : `Back: ${b.back}`);
}
function genBillPortrait(){
  const b = rand(BILLS), whos = BILLS.map(x=>x.who), r = Math.random();
  if(r<.4) return choiceQ("bp:"+b.v, `Whose portrait is on the $${b.v} bill?`, `<span class="note">💵 $${b.v}</span>`,
      b.who, sample(whos.filter(w=>w!==b.who),3), `${b.who} is on the $${b.v}. ${b.fact}`, `Back of the $${b.v}: ${b.back}`);
  if(r<.75) return choiceQ("bp2:"+b.v, `${b.who.toUpperCase()} is on which bill?`, `<span class="note">Match the face to the value</span>`,
      billLabel(b.v), distractValues(BILLS.map(x=>x.v), b.v, 3).map(billLabel), `${b.who} is on the $${b.v}. ${b.fact}`, `Back: ${b.back}`);
  return choiceQ("bb:"+b.v, `What is on the BACK of the $${b.v} bill?`, `<span class="note">Front: ${b.who}</span>`,
      b.back, sample(BILLS.filter(x=>x.v!==b.v).map(x=>x.back),3), `$${b.v} back: ${b.back}.`, `Front: ${b.who}`);
}
function genBillPick(){
  const target = rand(BILLS);
  const set = shuffle([target, ...sample(BILLS.filter(b=>b!==target),3)]);
  return {key:"bpick:"+target.v, kind:"pick", bills:true, prompt:`Tap the $${target.v} BILL`, visual:`<span class="note">Numbers are hidden. Use the portrait name and colors.</span>`,
    options:set.map(b=>billSVG(b,{mask:true})), answer:set.indexOf(target),
    explain:`The $${target.v} shows ${target.who}. ${target.fact}`, hint:`Look for ${target.short}`, answerText:`the $${target.v} (${target.who})`};
}
function genCount(withBills){
  const coinPool = ["cent","cent_b","nickel","nickel_b","dime","dime_b","quarter","quarter_b"].map(byId);
  const n = 2 + Math.floor(Math.random()*4);
  const coins = Array.from({length:n},()=>rand(coinPool)).sort((a,b)=>b.v-a.v);
  const bills = withBills ? sample(BILLS.filter(b=>[1,5,10,20].includes(b.v)), Math.random()<.5?1:2) : [];
  const total = coins.reduce((s,c)=>s+c.v,0) + bills.reduce((s,b)=>s+b.v*100,0);
  // tempting wrong answers: mixing up the dime and nickel, or one coin off
  const swap = coins.reduce((s,c)=>s+(c.v===10?5:c.v===5?10:c.v),0) + bills.reduce((s,b)=>s+b.v*100,0);
  const cands = [...new Set([swap, total+5, total-5, total+10, total-10, total+25, total-1, total+1])].filter(v=>v>0 && v!==total);
  const wrong = sample(cands,3);
  const counts = {}; coins.forEach(c=>counts[c.v]=(counts[c.v]||0)+1);
  const PL = {1:["penny","pennies"],5:["nickel","nickels"],10:["dime","dimes"],25:["quarter","quarters"]};
  const parts = [...bills.map(b=>`$${b.v} bill`), ...Object.entries(counts).sort((a,b)=>b[0]-a[0]).map(([v,k])=>`${k} ${PL[v][k>1?1:0]} (${fmt(v*k)})`)];
  return choiceQ("cnt:"+total, "COUNT IT: how much money is this?",
    `<div class="cluster">${bills.map(b=>billSVG(b,{w:150})).join("")}${coins.map(c=>coinSVG(c,3.4)).join("")}</div>`,
    `<b>${fmt(total)}</b>`, wrong.map(v=>`<b>${fmt(v)}</b>`),
    parts.join(" + ") + ` = ${fmt(total)}.`, "Start with the biggest money first, then add the small coins.");
}
function genFact(list, tag){
  const f = rand(list);
  const q = choiceQ(tag+":"+f.q, f.q, `<span class="note">${tag==="tel"?"🏦 Teller Desk":"⭐ Rare & Special"}</span>`, f.a, f.w, f.ex, "Two wrong answers removed.");
  q.fifty = true; return q;
}
const BILL_FACTS = TELLER.filter(t=>/UV|ribbon|color-shifting|watermark|\$2 bill/i.test(t.q));
function beginnerDeck(){
  const coins = ["cent","nickel","dime","quarter"].map(byId);
  const names = coins.map(coin=>coin.name);
  const cues = {1:"Look for the copper color.",5:"A nickel is larger than a dime. Two nickels equal one dime.",10:"A dime is smaller than a nickel and worth twice as much.",25:"Four quarters make one dollar."};
  const build = (coin, value) => {
    const target = value ? byId(coin.id+"_b") : coin;
    const correct = value ? fmt(coin.v) : coin.name;
    const choices = value ? coins.map(c=>fmt(c.v)) : names;
    return choiceQ("first:"+target.id,value ? "How much is this coin worth?" : "What is this coin called?",coinSVG(target,6),
      correct,choices.filter(x=>x!==correct),`${coin.name} = ${coin.v}¢ = $${(coin.v/100).toFixed(2)}. ${cues[coin.v]}`,cues[coin.v]);
  };
  return [...shuffle(coins).map(c=>build(c,false)),...shuffle(coins).map(c=>build(c,true))];
}
const cash = cents=>"$"+(cents/100).toFixed(2);
// A realistic sale: someone paying with a $20 bought at least $5 of stuff, and so on.
function changeCase(){
  const paid = rand([100,500,1000,2000]);
  const minDue = {100:1,500:101,1000:301,2000:501}[paid];
  const due = minDue + Math.floor(Math.random()*(paid-minDue));
  return {paid, due, change:paid-due};
}
function genChange(){
  const {paid, due, change} = changeCase();
  const wrong = sample([-25,-10,-5,-1,1,5,10,25,100].map(offset=>change+offset).filter(c=>c>0),3);
  return choiceQ("change:"+paid+":"+due,"How much change does the customer get?",
    `<div class="receipt">Total due: <b>${cash(due)}</b><br>Cash paid: <b>${cash(paid)}</b></div>`,cash(change),wrong.map(cash),
    `${cash(paid)} − ${cash(due)} = ${cash(change)}. Count up from the total due to the cash paid.`,"Subtract the total due from the cash paid.");
}

/* ---- CASH ROUNDING (Common Cents Act, signed Nov. 20, 2026) ----
   When exact change isn't available, a cash total may be rounded to the nearest 5¢:
   totals ending in 1, 2, 6, 7 round down; 3, 4, 8, 9 round up. Cards are never rounded. */
const roundCash = c => { const r=c%5; return r===0 ? c : r<=2 ? c-r : c+(5-r); };
function genRound(){
  let total; do { total = 101 + Math.floor(Math.random()*4898); } while(total%5===0);
  const right = roundCash(total), last = total%10;
  const wrong = [...new Set([right+5, right-5, total, Math.ceil(total/10)*10, Math.floor(total/10)*10].filter(v=>v!==right && v>0))];
  return choiceQ("round:"+total, "No pennies in the drawer. This CASH total rounds to…",
    `<div class="receipt">Cash total: <b>${cash(total)}</b></div>`, cash(right), sample(wrong,3).map(cash),
    `Ends in ${last}¢, so it rounds ${right<total?"down":"up"} to the nearest nickel: ${cash(right)}. Under the 2026 Common Cents Act, cash totals ending in 1, 2, 6 or 7 round down and 3, 4, 8 or 9 round up, only when exact change isn't available. Card payments are never rounded.`,
    "1, 2, 6, 7 round down. 3, 4, 8, 9 round up.");
}

/* ---- BUILD THE CHANGE: tap real coins and bills into the drawer, then count it back ---- */
const DENOMS = [1000,500,100,25,10,5,1];
const DENOM_ART = {1000:()=>billSVG(BILLS.find(b=>b.v===10),{w:96}),500:()=>billSVG(BILLS.find(b=>b.v===5),{w:96}),100:()=>billSVG(BILLS.find(b=>b.v===1),{w:96}),
  25:()=>coinSVG(byId("quarter"),2.2),10:()=>coinSVG(byId("dime"),2.2),5:()=>coinSVG(byId("nickel"),2.2),1:()=>coinSVG(byId("cent"),2.2)};
const pieceName = v => v>=100 ? `$${v/100} bill` : COIN_NAME[v];
// Fewest pieces (greedy is exact for U.S. denominations)
function fewest(cents){ const out=[]; for(const d of DENOMS){ while(cents>=d){ out.push(d); cents-=d; } } return out; }
// How a teller counts back: the fewest pieces, smallest first, from the total due up to the cash paid
function countBack(due, paid){
  let at=due; return fewest(paid-due).reverse().map(d=>[d, at+=d]);
}
function genBuild(){
  const {paid, due, change} = changeCase();
  const best = fewest(change);
  const steps = countBack(due, paid);
  const said = steps.map(([d,at])=>`${pieceName(d)} → ${cash(at)}`).join(", ");
  return {key:"build:"+paid+":"+due, kind:"build", prompt:"BUILD THE CHANGE: hand back the right money",
    visual:`<div class="receipt">Total due: <b>${cash(due)}</b><br>Cash paid: <b>${cash(paid)}</b></div>`,
    options:[], answer:1, target:change, best:best.length, paid, due,
    explain:`Change is ${cash(change)}. Count it back from ${cash(due)}: ${said}. Fewest pieces: ${best.length}.`,
    hint:`Change due: ${cash(change)}. Start with pennies until you reach a nickel, dime or quarter amount.`, answerText:cash(change)};
}
function buildUI(q){
  q.given = [];
  return `<div class="drawer" aria-live="polite"><div class="drawer-head"><span>Your hand</span><b id="givenTotal">$0.00</b></div><div class="given" id="given"><span class="empty">Tap money below to add it. Tap it here to take it back.</span></div></div>
  <div class="denoms">${DENOMS.map(v=>`<button class="denom${v>=100?" bill":""}" data-denom="${v}" aria-label="Add a ${pieceName(v)}">${DENOM_ART[v]()}<span>${v>=100?"$"+v/100:v+"¢"}</span></button>`).join("")}</div>
  <div class="build-actions"><button class="tool" id="clearBtn">Clear</button><button class="next-btn give" id="giveBtn">GIVE CHANGE ▶</button></div>`;
}
function renderGiven(){
  const q=S.q, total=q.given.reduce((a,b)=>a+b,0);
  $("#givenTotal").textContent = cash(total);
  $("#given").innerHTML = q.given.length ? q.given.map((v,i)=>`<button class="piece" data-piece="${i}" aria-label="Take back a ${pieceName(v)}">${v>=100?"$"+v/100:v+"¢"}</button>`).join("") : `<span class="empty">Tap money below to add it. Tap it here to take it back.</span>`;
}
function giveChange(){
  const q=S.q; if(q.done) return;
  const total=q.given.reduce((a,b)=>a+b,0);
  const right = total===q.target;
  q.result = right
    ? (q.given.length<=q.best ? `Fewest pieces possible (${q.best}). ` : `Right amount, but you used ${q.given.length} pieces. ${q.best} is the fewest. `)
    : `You handed back ${cash(total)}${total>q.target?", too much":", not enough"}. `;
  answer(right?1:0);
}
const GEN = {
  change:genChange,
  build:genBuild,
  round:genRound,
  tap:genTap,
  coinBasic:()=>genCoinValue(rand(BASIC)),
  coinRare:()=>genCoinValue(rand(RARE)),
  coinPortrait:genCoinPortrait,
  countCoins:()=>genCount(false),
  countCash:()=>genCount(true),
  billValue:()=>genBillValue(rand(BILLS)),
  billPortrait:genBillPortrait,
  billPick:genBillPick,
  billFact:()=>genFact(BILL_FACTS,"tel"),
  teller:()=>genFact(TELLER,"tel"),
  rareFact:()=>genFact(RARE_FACTS,"rare")
};
const TOPICS = {
  first:{icon:"¢",name:"FIRST SHIFT",desc:"Learn four everyday coins by name and value using real photos."},
  counter:{icon:"±",name:"CASH COUNTER",desc:"Count a customer’s cash, then build and count back exact change.",mix:[["build",2],["change",1],["countCash",1],["round",1]]},
  coins:{icon:"🪙",name:"EVERYDAY COINS",desc:"Penny, nickel, dime, quarter, half dollar and dollar coin: size, color and faces.",
    mix:[["tap",3],["coinBasic",3],["coinPortrait",1],["countCoins",2]]},
  bills:{icon:"💵",name:"BILLS",desc:"$1 to $100: portraits, back designs, colors and security features.",
    mix:[["billValue",3],["billPortrait",2],["billPick",2],["billFact",1]]},
  rare:{icon:"⭐",name:"RARE & SPECIAL",desc:"State quarters, Bicentennial and 2026 coins, Susan B. Anthony, Eisenhower and golden dollars.",
    mix:[["coinRare",4],["rareFact",2]]},
  teller:{icon:"🏦",name:"TELLER DESK",desc:"Coin rolls, bill straps, UV threads and counting a customer's cash.",
    mix:[["teller",4],["countCash",2],["change",1],["build",2],["round",1]]},
  mix:{icon:"🎲",name:"EVERYTHING MIX",desc:"A little bit of every topic.",
    mix:[["tap",2],["coinBasic",2],["coinRare",2],["billValue",2],["billPortrait",1],["billPick",1],["countCash",1],["teller",2],["rareFact",1],["coinPortrait",1]]}
};
function arcadeMix(level){
  const m = [["tap",3],["coinBasic",3]];
  if(level>=1) m.push(["billValue",3],["billPortrait",2],["coinPortrait",1]);
  if(level>=2) m.push(["change",1],["build",2],["round",1],["countCoins",2],["billPick",2],["teller",2]);
  if(level>=3) m.push(["coinRare",4],["rareFact",2],["countCash",2],["billFact",1]);
  return m;
}
function pickWeighted(mix){
  const tot = mix.reduce((s,[,w])=>s+w,0); let r = Math.random()*tot;
  for(const [k,w] of mix){ if((r-=w)<0) return k; } return mix[0][0];
}

/* =========================================================
   GAME LOOP
   ========================================================= */
let S = null, timerId = null, advanceId = null;
function show(id){
  $(".app").classList.toggle("wide", id==="world" || id==="passport");
  $$(".screen").forEach(s=>s.classList.toggle("on", s.id===id));
  $("#rain").classList.toggle("off", !(id==="title"||id==="menu"));
  window.scrollTo(0,0);
  if(id==="menu"){ $("#bestMenu").textContent = store.get("best",0).toLocaleString(); }
}
function startGame(mode, topic="mix", review=null, activity="quiz"){
  const trip = destinations[topic];
  $("#game").classList.toggle("world-round", !!trip);
  $("#tripHud").hidden = !trip;
  $("#quitBtn").setAttribute("aria-label", trip ? "Return to destination" : "Quit to menu");
  if(trip) $("#tripHud").innerHTML = tripLabel(trip);
  const deck = review || (trip && mode==="study" ? worldDeck(trip,activity) : topic === "first" ? beginnerDeck() : null);
  S = {mode, topic, trip, activity, reviewing:!!review, n:0, deck, total: deck ? deck.length : mode==="study"?10:Infinity, score:0, lives:3, streak:0, bestStreak:0, correct:0, answered:0, missed:[], recent:[]};
  $("#timer").classList.toggle("hide", mode!=="arcade");
  $("#hudLives").style.visibility = mode==="arcade" ? "visible" : "hidden";
  $("#hudSub").textContent = mode==="arcade" ? "SCORE" : trip ? (review ? "REVIEW" : activity==="travel" ? "TRAVEL" : "QUIZ") : TOPICS[topic].name;
  $("#quick-guide").hidden = mode === "arcade" || !!trip;
  $("#quick-guide").open = false;
  show("game"); sfx.start(); playTrack("game", true);
  nextQ();
}
function nextQ(){
  clearTimeout(advanceId); clearInterval(timerId);
  if(S.mode==="study" && S.n>=S.total) return endGame();
  if(S.mode==="arcade" && S.lives<=0) return endGame();
  const level = Math.floor(S.n/5);
  const mix = S.mode==="arcade" ? arcadeMix(level) : TOPICS[S.topic]?.mix;
  let q, tries = 0;
  if (S.deck) q = {...S.deck[S.n]};
  else if(S.trip) q = arcadeQuestion(S.trip, S.n, S.recent);
  else do { q = GEN[pickWeighted(mix)](); } while(S.recent.includes(q.key) && ++tries<15);
  S.recent.push(q.key); if(S.recent.length>6) S.recent.shift();
  S.q = q; S.n++; q.hinted = false; q.done = false; q.result = "";
  $("#prompt").textContent = q.prompt;
  $("#stage").innerHTML = q.visual;
  $("#stage").classList.toggle("slim", q.kind==="build" || !/<(?:svg|img|div)/.test(q.visual));
  const ch = $("#choices");
  ch.className = "choices" + (q.kind==="pick" ? " pick"+(q.bills?" bills":"") : q.kind==="build" ? " build" : "");
  ch.innerHTML = q.kind==="build" ? buildUI(q) : q.options.map((o,i)=>`<button class="choice" data-i="${i}"><span class="k">${i+1}</span>${o}</button>`).join("");
  $("#hintBtn").disabled = false;
  $("#feedback").className = "feedback";
  renderHud();
  window.scrollTo(0,0);
  $("#prompt").focus({preventScroll:true});
  if(S.mode==="arcade") startTimer(q.kind==="build" ? Math.max(18, 30-level) : Math.max(8, 15-level));
  else $("#combo").textContent = `QUESTION ${S.n} OF ${S.total}`;
}
function startTimer(sec, fullSec=sec){
  // sec = time left; fullSec = the question's full length, so the bar resumes where it was after a tab switch
  const fill = $("#timerFill"), bar = $("#timer"), total = fullSec*1000;
  S.timeLeft = sec; S.timeFull = fullSec; bar.classList.remove("low"); fill.style.transform = `scaleX(${sec/fullSec})`;
  let lastSec = Math.ceil(sec), elapsed = (fullSec-sec)*1000, previous = performance.now();
  timerId = setInterval(()=>{
    const now = performance.now();
    if (!document.hidden) elapsed += now-previous;
    previous = now;
    const left = Math.max(0,total-elapsed);
    S.timeLeft = left/1000; fill.style.transform = `scaleX(${left/total})`;
    bar.classList.toggle("low", left<3000);
    const s = Math.ceil(left/1000); if(s!==lastSec && s<=3 && s>0) sfx.tick(); lastSec = s;
    if(left<=0){ clearInterval(timerId); answer(-1); }
  }, 50);
}
function renderHud(){
  $("#hudScore").firstChild.nodeValue = S.mode==="arcade" ? S.score.toLocaleString() : `${S.correct}/${S.answered}`;
  $("#hudLives").textContent = "❤".repeat(Math.max(0,S.lives)) + "♡".repeat(Math.max(0,3-S.lives));
  if(S.mode==="arcade"){ const m = mult(); $("#combo").textContent = S.streak>=2 ? `STREAK ${S.streak}${m>1?` · x${m} COMBO`:""}` : ""; }
}
const mult = () => Math.min(4, 1+Math.floor(S.streak/3));
function answer(i){
  const q = S.q; if(q.done) return; q.done = true;
  clearInterval(timerId);
  const right = i===q.answer;
  S.answered++;
  $$("#choices .choice").forEach((b,k)=>{ b.disabled = true; if(k===q.answer) b.classList.add("right"); else if(k===i) b.classList.add("wrong"); });
  $$("#choices .denom, #choices .piece, #clearBtn, #giveBtn").forEach(b=>b.disabled = true);
  $("#hintBtn").disabled = true;
  const fb = $("#feedback");
  if(right){
    S.correct++; S.streak++; S.bestStreak = Math.max(S.bestStreak,S.streak);
    let pts = 0;
    if(S.mode==="arcade"){ pts = Math.round((100 + Math.ceil(S.timeLeft)*10) * mult() * (q.hinted?.5:1) * (q.kind==="build" && q.given.length<=q.best ? 1.5 : 1)); S.score += pts; floatText("+"+pts); }
    sfx.right();
    $("#fbTitle").textContent = rand(["CORRECT!","NICE!","CHA-CHING!","YOU GOT IT!","PERFECT!"]) + (S.mode==="arcade" && mult()>1 ? ` x${mult()}` : "");
    fb.className = "feedback on good";
  } else {
    S.streak = 0; if(S.mode==="arcade") S.lives--;
    sfx.wrong(); $("#game").classList.remove("shake"); void $("#game").offsetWidth; $("#game").classList.add("shake");
    $("#fbTitle").textContent = (i===-1 ? "TIME'S UP! " : "NOT QUITE. ") + "Answer: " + q.answerText;
    fb.className = "feedback on bad";
    S.missed.push(q);
  }
  $("#fbText").textContent = (q.result||"") + q.explain;
  $("#nextBtn").textContent = (S.mode==="arcade" && S.lives<=0) || (S.mode==="study" && S.n>=S.total) ? "SEE RESULTS ▶" : "NEXT ▶";
  renderHud();
  // Players advance after reading the explanation, including during an arcade run.
  $("#nextBtn").focus({preventScroll:true});
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  fb.scrollIntoView({behavior:motion?"instant":"smooth",block:"nearest"});
}
function floatText(t){
  const el = document.createElement("div"); el.className="float"; el.textContent=t; document.body.appendChild(el);
  setTimeout(()=>el.remove(), 1000);
}
function useHint(){
  const q = S.q; if(q.done || q.hinted) return;
  q.hinted = true; sfx.tap();
  if(q.fifty){ const btns = $$("#choices .choice"); sample(btns.filter((b,k)=>k!==q.answer),2).forEach(b=>{b.disabled=true;b.style.opacity=".25";}); }
  $("#stage").insertAdjacentHTML("beforeend", `<div class="hint-box" tabindex="-1">💡 ${q.hint}${S.mode==="arcade"?" <small>(half points)</small>":""}</div>`);
  $("#hintBtn").disabled = true;
  $(".hint-box").focus();
}
function endGame(){
  clearInterval(timerId); clearTimeout(advanceId);
  const arcade = S.mode==="arcade";
  let newBest = false;
  $("#tripResult").hidden = !S.trip;
  $("#resultBack").textContent = S.trip ? "BACK TO TRIP" : "MENU";
  if(S.trip){
    finishTrip(S);
    if(arcade) sfx.over(); else sfx.start();
  }
  else if(arcade){ const best = store.get("best",0); if(S.score>best){ store.set("best",S.score); newBest = S.score>0; } sfx.over(); }
  else sfx.start();
  $("#resTitle").textContent = arcade ? "GAME OVER" : S.trip ? (S.reviewing ? "REVIEW COMPLETE" : "TRIP COMPLETE") : "STUDY COMPLETE";
  $("#resBest").textContent = newBest ? "★ NEW HIGH SCORE ★" : "";
  $("#resScore").textContent = arcade ? S.score.toLocaleString() : `${S.correct} / ${S.answered}`;
  const acc = S.answered ? Math.round(S.correct/S.answered*100) : 0;
  $("#resStats").innerHTML = S.trip ? tripStats(S,acc) : arcade
    ? `<div><b>${S.correct}</b>correct</div><div><b>${acc}%</b>accuracy</div><div><b>${S.bestStreak}</b>best streak</div>`
    : `<div><b>${acc}%</b>accuracy</div><div><b>${S.bestStreak}</b>best streak</div><div><b>${store.get("best",0).toLocaleString()}</b>arcade best</div>`;
  $("#resMissed").innerHTML = S.missed.length
    ? `<h3>REVIEW WHAT YOU MISSED</h3><ul>${S.missed.map(m=>`<li>${m.prompt}<br><b>${m.answerText}</b> · ${m.explain}</li>`).join("")}</ul>`
    : `<h3>PERFECT RUN!</h3><p style="margin:0">No misses. You recognized every answer in this round.</p>`;
  $("#retryBtn").hidden = !S.missed.length;
  show("result"); playTrack("menu");
  $("#resTitle").focus({preventScroll:true});
}

/* =========================================================
   STUDY PICK + MONEY GUIDE
   ========================================================= */
function buildTopics(){
  $("#topicList").innerHTML = Object.entries(TOPICS).map(([k,t])=>
    `<button class="big-btn" data-topic="${k}"><div class="ic">${t.icon}</div><div><b>${t.name}</b><span>${t.desc}</span></div></button>`).join("");
}
const EDGE_TXT = {plain:"Smooth edge", reeded:"Ridged (reeded) edge", lettered:"Words on the edge"};
const METAL_TXT = {copper:"Copper / brown-orange", silver:"Silver-colored", gold:"Golden"};
const GUIDE_TABS = {
  coins:"🪙 Coins", rare:"⭐ Rare", bills:"💵 Bills", teller:"🏦 Teller Desk"
};
function guideCoins(){
  const fronts = [...BASIC_FRONT].sort((a,b)=>a.mm-b.mm);
  const lineup = `<p>One dollar has 100 cents.</p><div class="lineup">${fronts.map(c=>`<figure>${coinSVG(c,3.2)}<figcaption><b>${COIN_NAME[c.v]}</b>${fmt(c.v)} · ${c.mm} mm</figcaption></figure>`).join("")}</div>
  <p class="foot-note" style="margin:0 0 12px">From smallest to largest. The dime is the smallest coin but worth more than the penny and nickel.</p>`;
  const cards = [1,5,10,25,50,100].map(v=>{
    const f = BASIC.find(c=>c.v===v && c.side==="front"), b = BASIC.find(c=>c.v===v && c.side==="back");
    return `<div class="gcard"><div class="art"><button class="flip-coin" data-flip="${f.id}" aria-label="Flip ${f.name}">${coinSVG(f)}<span>Heads · flip ↻</span></button></div>
    <h3><span class="val">${fmt(v)}</span>${f.name}</h3>
    <div class="tagline">Says "${b.bottom}" on the back</div>
    <dl><dt>Value</dt><dd>${v}¢ = $${(v/100).toFixed(2)}</dd><dt>Front</dt><dd>${f.who}</dd><dt>Size</dt><dd>${f.mm} mm across</dd><dt>Color</dt><dd>${METAL_TXT[f.metal]}</dd><dt>Edge</dt><dd>${EDGE_TXT[f.edge]}</dd><dt>Roll</dt><dd>${{1:"50 coins = 50¢",5:"40 coins = $2",10:"50 coins = $5",25:"40 coins = $10",50:"20 coins = $10",100:"25 coins = $25"}[v]}</dd></dl>
    <p>${f.fact}</p></div>`;}).join("");
  return lineup + cards;
}
function guideRare(){
  return RARE.map(c=>`<div class="gcard"><div class="art">${coinSVG(c)}</div>
    <h3><span class="val">${fmt(c.v)}</span>${c.name}</h3>
    <div class="tagline">${c.years||""}</div>
    <dl><dt>Size</dt><dd>${c.mm} mm</dd><dt>Color</dt><dd>${METAL_TXT[c.metal]}</dd><dt>Edge</dt><dd>${EDGE_TXT[c.edge]}</dd></dl>
    <p>${c.fact}</p></div>`).join("");
}
function guideBills(){
  return BILLS.map(b=>`<div class="gcard"><div class="art">${billSVG(b,{side:"front"})}${billSVG(b,{side:"back"})}</div>
    <h3><span class="val">$${b.v}</span>${b.who}</h3>
    <dl><dt>Back</dt><dd>${b.back}</dd><dt>Security</dt><dd>${b.security}</dd></dl><p>${b.fact}</p></div>`).join("");
}
function guideTeller(){
  const rolls = [["Pennies",50,"50¢","#d64545","Red"],["Nickels",40,"$2","#3f6fd1","Blue"],["Dimes",50,"$5","#3aa35a","Green"],["Quarters",40,"$10","#ef8a2e","Orange"],["Half dollars",20,"$10","#d8b56a","Tan"],["Dollar coins",25,"$25","#9aa0a6","Gray"]];
  const straps = [[1,"$100","#3f6fd1","Blue"],[2,"$200","#3aa35a","Green"],[5,"$500","#d64545","Red"],[10,"$1,000","#e8c93a","Yellow"],[20,"$2,000","#8b5cc7","Violet"],[50,"$5,000","#8a5a35","Brown"],[100,"$10,000","#c9a227","Mustard"]];
  const uv = {5:["Blue","#4f8cff"],10:["Orange","#ff9a3c"],20:["Green","#46d66a"],50:["Yellow","#ffe14a"],100:["Pink","#ff7ac8"]};
  return `<div class="gcard"><h3>Coin rolls</h3><table class="tt"><tr><th>Coin</th><th>Per roll</th><th>Roll value</th><th>Wrapper</th></tr>
    ${rolls.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td><td><span class="sw" style="background:${r[3]}"></span>${r[4]}</td></tr>`).join("")}</table>
    <p style="margin-top:8px;color:var(--muted)">Wrapper colors are the common standard. Some wrappers vary, so always check the printed value.</p></div>
  <div class="gcard"><h3>Currency straps (100 bills each)</h3><table class="tt"><tr><th>Bill</th><th>Strap value</th><th>Band color</th></tr>
    ${straps.map(s=>`<tr><td>$${s[0]}</td><td><b>${s[1]}</b></td><td><span class="sw" style="background:${s[2]}"></span>${s[3]}</td></tr>`).join("")}</table>
    <p style="margin-top:8px;color:var(--muted)">10 straps = 1 bundle (1,000 notes).</p></div>
  <div class="gcard"><h3>Security features on current bill designs</h3><table class="tt"><tr><th>Bill</th><th>UV thread</th><th>Color-shift</th><th>Watermark</th></tr>
    ${BILLS.map(b=>`<tr><td>$${b.v}</td><td>${uv[b.v]?`<span class="sw" style="background:${uv[b.v][1]}"></span>${uv[b.v][0]}`:"None"}</td><td>${b.shift?"Yes":"No"}</td><td>${b.v<5?"None":b.v===5?"5s":"Portrait"}</td></tr>`).join("")}</table>
    <p style="margin-top:8px">Only the <b>$100</b> has the blue 3-D ribbon. The <b>$1</b> and <b>$2</b> have no thread, watermark or color-shifting ink, and older series may differ from the designs shown here.</p></div>
  <div class="gcard"><h3>Quick reminders</h3><p>• Pennies stopped being made for circulation in November 2025, but they are still legal tender.<br>• No pennies on hand? Under the 2026 Common Cents Act, CASH totals may be rounded to the nearest 5¢ (1, 2, 6, 7 down; 3, 4, 8, 9 up). Card payments are never rounded.<br>• $2 bills and half dollars are real money, just rare.<br>• A silver coin a bit bigger than a quarter with an 11-sided inner border is a <b>Susan B. Anthony dollar ($1)</b>, not a quarter.<br>• On a Roosevelt dime, look for “ONE DIME”.</p></div>`;
}
function openGuide(tab="coins"){
  $("#guideTabs").innerHTML = Object.entries(GUIDE_TABS).map(([k,t])=>`<button class="tab${k===tab?" on":""}" data-tab="${k}">${t}</button>`).join("");
  $("#guideBody").innerHTML = {coins:guideCoins,rare:guideRare,bills:guideBills,teller:guideTeller}[tab]();
}

/* =========================================================
   WIRING
   ========================================================= */
function coinRain(){
  const rain = $("#rain"), list = [...BASIC_FRONT, ...RARE.filter(c=>c.side==="front")];
  for(let i=0;i<12;i++){
    const s = document.createElement("span");
    s.innerHTML = coinSVG(rand(list), 1.6+Math.random()*1.4);
    s.style.left = (Math.random()*100)+"%"; s.style.animationDuration = (7+Math.random()*8)+"s"; s.style.animationDelay = (-Math.random()*12)+"s";
    rain.appendChild(s);
  }
}
document.addEventListener("click", e=>{
  const t = e.target.closest("button"); if(!t) return;
  if (t.dataset.flip) {
    const front=byId(t.dataset.flip);
    const back=t.dataset.side!=="back";
    t.dataset.side=back?"back":"front";
    t.innerHTML=coinSVG(back ? byId(front.id+"_b") : front) + (back?"<span>Tails · flip ↻</span>":"<span>Heads · flip ↻</span>");
    t.setAttribute("aria-label",(back?"Tails":"Heads")+" of "+front.name+". Flip coin.");
    return;
  }
  if(t.id==="startBtn"){ sfx.start(); playTrack("menu", true); openAtlas(true); return; }
  if(handleMarketButton(t) || handleTravelButton(t)) return;
  if(t.dataset.tog){ settings[t.dataset.tog] = !settings[t.dataset.tog]; store.set("settings",settings); syncToggles();
    if(t.dataset.tog==="music"){ settings.music ? playTrack(current||"menu") : Object.values(tracks).forEach(a=>a.pause()); } sfx.tap(); return; }
  if(t.dataset.go==="arcade"){ startGame("arcade"); return; }
  if(t.dataset.go==="study"){ sfx.tap(); buildTopics(); show("studyPick"); return; }
  if(t.dataset.go==="guide"){ sfx.tap(); openGuide(); show("guide"); return; }
  if(t.dataset.topic){ startGame("study", t.dataset.topic); return; }
  if(t.dataset.back){ sfx.tap(); show(t.dataset.back); return; }
  if(t.dataset.tab){ sfx.tap(); openGuide(t.dataset.tab); return; }
  if(t.classList.contains("choice")){ answer(+t.dataset.i); return; }
  if(t.dataset.denom && !S.q.done){ sfx.tap(); S.q.given.push(+t.dataset.denom); renderGiven(); return; }
  if(t.dataset.piece && !S.q.done){ sfx.tap(); S.q.given.splice(+t.dataset.piece,1); renderGiven(); return; }
  if(t.id==="clearBtn" && !S.q.done){ sfx.tap(); S.q.given = []; renderGiven(); return; }
  if(t.id==="giveBtn"){ giveChange(); return; }
  if(t.id==="hintBtn"){ useHint(); return; }
  if(t.id==="nextBtn"){ sfx.tap(); nextQ(); return; }
  if(t.id==="quitBtn"){ clearInterval(timerId); clearTimeout(advanceId); if(S.trip) openTrip(S.topic); else show("menu"); playTrack("menu"); return; }
  if(t.id==="retryBtn"){ startGame("study",S.topic,shuffle(S.missed),S.activity); return; }
  if(t.id==="againBtn"){ startGame(S.activity==="arcade" ? "arcade" : S.mode, S.topic, null, S.activity); return; }
});
document.addEventListener("keydown", e=>{
  if(e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if($("#title").classList.contains("on") && (document.activeElement===document.body || document.activeElement===$("#startBtn")) && (e.key==="Enter"||e.key===" ")){ $("#startBtn").click(); e.preventDefault(); return; }
  if(!$("#game").classList.contains("on") || !S) return;
  if(/^[1-4]$/.test(e.key) && !S.q.done && S.q.kind!=="build"){ const b = $$("#choices .choice")[+e.key-1]; if(b && !b.disabled) answer(+e.key-1); }
  else if((e.key==="Enter"||e.key===" ") && S.q.done && !e.target.closest("button,a,summary")){ e.preventDefault(); nextQ(); }
  else if(e.key==="h" || e.key==="H"){ useHint(); }
  else if(e.key==="Escape"){ $("#quitBtn").click(); }
});
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) {
  Object.values(tracks).forEach(a=>a.pause());
  clearInterval(timerId);
} else {
  if(current && !$("#title").classList.contains("on")) playTrack(current);
  if($("#game").classList.contains("on") && S?.mode==="arcade" && !S.q.done) startTimer(S.timeLeft, S.timeFull);
} });
window.addEventListener("DOMContentLoaded", ()=>{
  $("#quick-coins").innerHTML = ["cent","nickel","dime","quarter"].map(id=>{
    const c=byId(id);
    return `<div>${coinSVG(c,2.4)}<b>${c.name}</b><span>${c.v}¢ · $${(c.v/100).toFixed(2)}</span></div>`;
  }).join("");
  setupAtlas(); initMusic(); syncToggles(); coinRain();
  $("#titleCoins").innerHTML = [["USD",25],["JPY",5],["EUR",200]]
    .map(([code,v])=>worldPiece(currencies[code],{v,note:false})).join("");
  const count=new Set(playable.map(d=>d.currency)).size;
  $("#titleStats").textContent=`${playable.length} destinations · ${count} currencies`;
});
