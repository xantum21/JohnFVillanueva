
"use strict";
/* =========================================================
   DATA: edit here to add or change coins, bills and facts
   ========================================================= */

// metal: copper | silver | gold    edge: plain | reeded | lettered
// side: front | back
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

const BILLS = [
  {v:1,   who:"George Washington", back:"The Great Seal and the word ONE",
   security:"No watermark, no security thread, no color-shifting ink.",
   fact:"The most common bill. George Washington is also on the quarter."},
  {v:2,   who:"Thomas Jefferson", back:"The signing of the Declaration of Independence",
   security:"No watermark, no security thread, no color-shifting ink.",
   fact:"The $2 bill is real and still printed, just rarely seen. Its face value is $2. Jefferson is also on the nickel."},
  {v:5,   who:"Abraham Lincoln", back:"The Lincoln Memorial",
   security:"Watermarks: a large 5 and three small 5s. Security thread glows BLUE under UV light. No color-shifting ink.",
   fact:"Light purple color and a big purple 5 on the back. Lincoln is also on the penny."},
  {v:10,  who:"Alexander Hamilton", back:"The U.S. Treasury Building", shift:true,
   security:"Color-shifting 10 (copper to green), red Statue of Liberty torch, thread glows ORANGE under UV.",
   fact:"Orange, yellow and red tones. Hamilton was the first Secretary of the Treasury, not a president."},
  {v:20,  who:"Andrew Jackson", back:"The White House", shift:true,
   security:"Color-shifting 20 (copper to green), blue eagle, thread glows GREEN under UV.",
   fact:"Green and peach tones. The $20 is the bill ATMs give out most."},
  {v:50,  who:"Ulysses S. Grant", back:"The U.S. Capitol", shift:true,
   security:"Color-shifting 50 (copper to green), blue and red flag, thread glows YELLOW under UV.",
   fact:"Blue and red tones with a waving flag. Ulysses S. Grant was a Civil War general and president."},
  {v:100, who:"Benjamin Franklin", back:"Independence Hall", shift:true,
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
const SCALE = 4.4; // pixels per millimeter for every coin, so sizes compare correctly

/* =========================================================
   U.S. Mint photos and public-domain banknote scans
   ========================================================= */
const PHOTO = {
  cent:"penny-front", cent_b:"penny-back", nickel:"nickel-front", nickel_b:"nickel-back", dime:"dime-front", dime_b:"dime-back",
  quarter:"quarter-front", quarter_b:"quarter-back", half:"half-front", half_b:"half-back", dollar:"dollar-front", dollar_b:"dollar-back",
  wheat:"wheat", bison:"bison", q_ca:"q-ca", q_tx:"q-tx", q_ny:"q-ny", q_pr:"q-pr", q_park:"q-park", q_women:"q-women", q_drum:"q-drum",
  q_2026:"q-2026", q_rev:"q-rev", q_decl:"q-decl", q_const:"q-const", q_gett:"q-gett", dime_2026:"dime-2026", half_2026:"half-2026", nickel_2026:"nickel-2026", memorial:"memorial",
  half_bi:"half-bi", sba:"sba", ike:"ike-front", ike_b:"ike-back", pres:"pres", native:"native", innov:"innov"
};
// Screen-reader text: what a sighted player can see (color, size, edge, printed words), never the answer itself.
const EDGE_SAY = {plain:"smooth edge", reeded:"ridged edge", lettered:"lettered edge"};
function coinLabel11y(c){
  const words = c.side==="back" ? c.bottom : "";
  return `${c.metal}-colored coin, ${c.side==="front"?"heads":"tails"}, ${c.mm} mm across, ${EDGE_SAY[c.edge]}${c.eleven?", 11-sided border inside the rim":""}${words?`, reads ${words}`:""}`;
}
function coinImage(c,scale=SCALE){
  const size=Math.round(c.mm*scale);
  return `<img class="photo-coin" width="${size}" height="${size}" src="images/${PHOTO[c.id]}.webp" alt="${coinLabel11y(c)}">`;
}

// Center a square on the portrait, leaving the corner numbers out of the clue.
const portraitPosition={1:50,2:50,5:38,10:35,20:33,50:38,100:29};
function billImage(b,{portrait=false,w=420,identify=true}={}){
  const src=`images/bill-${b.v}.webp`;
  if(portrait) return `<img class="bill-portrait" style="object-position:${portraitPosition[b.v]}% center" src="${src}" alt="${identify?"Portrait of "+b.who:"Banknote portrait"}">`;
  return `<img class="photo-bill" width="${w}" src="${src}" alt="$${b.v} banknote showing ${b.who}">`;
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
    `${coinImage(c)}<span class="note">${c.tier==="rare"?c.name+" · ":""}shown at relative scale</span>`,
    coinLabel(c.v), wrong.map(coinLabel), c.fact, c.hint);
}
function genTap(){
  const targetV = rand([1,5,10,10,25,25,50,100]);
  const target = BASIC_FRONT.find(c=>c.v===targetV);
  const others = sample(BASIC_FRONT.filter(c=>c.v!==targetV),3);
  if(targetV===10 && !others.some(c=>c.v===1||c.v===5)) others[0] = BASIC_FRONT.find(c=>c.v===5); // dime vs nickel is the classic mix-up
  const set = shuffle([target, ...others]);
  const byName = Math.random()<.6;
  const prompt = byName ? `Tap the ${COIN_NAME[targetV].toUpperCase()}` : `Tap the coin worth ${fmt(targetV)}`;
  const tips = {1:"The penny is the only copper (brown-orange) coin.",5:"The nickel is silver with a smooth edge, bigger than the penny.",10:"The dime is the smallest coin of all.",25:"The quarter is silver with a ridged edge, bigger than the nickel.",50:"The half dollar is the big silver one.",100:"The dollar coin is golden."};
  return {key:"tap:"+targetV, kind:"pick", prompt, visual:`<span class="note">Coins are shown to scale. Size matters!</span>`,
    options:set.map(c=>coinImage(c)), answer:set.indexOf(target),
    explain:`${COIN_NAME[targetV][0].toUpperCase()+COIN_NAME[targetV].slice(1)} = ${fmt(targetV)}. ${tips[targetV]}`,
    hint:tips[targetV], answerText:`the ${COIN_NAME[targetV]}`};
}
function genCoinPortrait(){
  const c = rand(BASIC_FRONT);
  const whos = Object.values(COIN_WHO);
  if(Math.random()<.5){
    return choiceQ("cp:"+c.v, `Whose portrait is on the ${COIN_NAME[c.v].toUpperCase()}?`, coinImage(c),
      COIN_WHO[c.v], sample(whos.filter(w=>w!==COIN_WHO[c.v]),3), `${COIN_WHO[c.v]} is on the ${COIN_NAME[c.v]} (${fmt(c.v)}).`, c.hint);
  }
  return choiceQ("cp2:"+c.v, `${COIN_WHO[c.v].toUpperCase()} is on which coin?`, coinImage(c),
    coinLabel(c.v), distractValues(COIN_VALUES,c.v,3).map(coinLabel), `${COIN_WHO[c.v]} is on the ${COIN_NAME[c.v]} (${fmt(c.v)}).`, `It is worth ${c.v>=25?"25¢ or more":"less than 25¢"}.`);
}
function genBillValue(b){
  if (Math.random() < .5) {
    return choiceQ("photo:"+b.v,"How much is this bill worth?",billImage(b),billLabel(b.v),
      distractValues(BILLS.map(note=>note.v),b.v,3).map(billLabel),
      `The corner number is ${b.v}. ${b.who} appears on the $${b.v} bill.`,"Look at a corner of the note.");
  }
  return choiceQ("portrait:"+b.v,"Which bill shows this portrait?",
    billImage(b,{portrait:true}),billLabel(b.v),
    distractValues(BILLS.map(x=>x.v),b.v,3).map(billLabel),
    `The $${b.v} bill shows ${b.who}. Its back shows ${b.back}. ${b.fact}`,
    `This is ${b.who}.`);
}
function genBillPortrait(){
  const b = rand(BILLS), whos = BILLS.map(x=>x.who), r = Math.random();
  if(r<.4) return choiceQ("bp:"+b.v, `Whose portrait is on the $${b.v} bill?`, billImage(b,{portrait:true,identify:false}),
      b.who, sample(whos.filter(w=>w!==b.who),3), `${b.who} is on the $${b.v}. ${b.fact}`, `Back of the $${b.v}: ${b.back}`);
  if(r<.75) return choiceQ("bp2:"+b.v, `${b.who.toUpperCase()} is on which bill?`, billImage(b,{portrait:true}),
      billLabel(b.v), distractValues(BILLS.map(x=>x.v), b.v, 3).map(billLabel), `${b.who} is on the $${b.v}. ${b.fact}`, `Back: ${b.back}`);
  return choiceQ("bb:"+b.v, `What is on the BACK of the $${b.v} bill?`, billImage(b),
      b.back, sample(BILLS.filter(x=>x.v!==b.v).map(x=>x.back),3), `$${b.v} back: ${b.back}.`, `Front: ${b.who}`);
}
function genBillPick(){
  const target = rand(BILLS);
  const set = shuffle([target, ...sample(BILLS.filter(b=>b!==target),3)]);
  return {key:"bpick:"+target.v, kind:"pick", bills:true, prompt:`Tap the $${target.v} BILL`, visual:`<span class="note">Use the portrait to identify the bill.</span>`,
    options:set.map(b=>billImage(b,{portrait:true})), answer:set.indexOf(target),
    explain:`The $${target.v} shows ${target.who}. ${target.fact}`, hint:`Look for ${target.who}.`, answerText:`the $${target.v} (${target.who})`};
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
    `<div class="cluster">${bills.map(b=>billImage(b,{w:150})).join("")}${coins.map(c=>coinImage(c,3.4)).join("")}</div>`,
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
    return choiceQ("first:"+target.id,value ? "How much is this coin worth?" : "What is this coin called?",coinImage(target,6),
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
const DENOM_ART = {1000:()=>billImage(BILLS.find(b=>b.v===10),{w:96}),500:()=>billImage(BILLS.find(b=>b.v===5),{w:96}),100:()=>billImage(BILLS.find(b=>b.v===1),{w:96}),
  25:()=>coinImage(byId("quarter"),2.2),10:()=>coinImage(byId("dime"),2.2),5:()=>coinImage(byId("nickel"),2.2),1:()=>coinImage(byId("cent"),2.2)};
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
  $("#stage").classList.toggle("slim", !!q.optionPhotos || q.kind==="build" || !/<(?:svg|img|div)/.test(q.visual));
  const ch = $("#choices");
  ch.className = "choices" + (q.kind==="pick" ? " pick"+(q.bills?" bills":"") : q.kind==="build" ? " build" : "");
  ch.innerHTML = q.kind==="build" ? buildUI(q) : q.options.map((o,i)=>`<button class="choice" data-i="${i}"><span class="k">${i+1}</span>${q.optionPhotos?.[i]||""}${o}</button>`).join("");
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
  const lineup = `<p>One dollar has 100 cents.</p><div class="lineup">${fronts.map(c=>`<figure>${coinImage(c,3.2)}<figcaption><b>${COIN_NAME[c.v]}</b>${fmt(c.v)} · ${c.mm} mm</figcaption></figure>`).join("")}</div>
  <p class="foot-note" style="margin:0 0 12px">From smallest to largest. The dime is the smallest coin but worth more than the penny and nickel.</p>`;
  const cards = [1,5,10,25,50,100].map(v=>{
    const f = BASIC.find(c=>c.v===v && c.side==="front"), b = BASIC.find(c=>c.v===v && c.side==="back");
    return `<div class="gcard"><div class="art"><button class="flip-coin" data-flip="${f.id}" aria-label="Flip ${f.name}">${coinImage(f)}<span>Heads · flip ↻</span></button></div>
    <h3><span class="val">${fmt(v)}</span>${f.name}</h3>
    <div class="tagline">Says "${b.bottom}" on the back</div>
    <dl><dt>Value</dt><dd>${v}¢ = $${(v/100).toFixed(2)}</dd><dt>Front</dt><dd>${f.who}</dd><dt>Size</dt><dd>${f.mm} mm across</dd><dt>Color</dt><dd>${METAL_TXT[f.metal]}</dd><dt>Edge</dt><dd>${EDGE_TXT[f.edge]}</dd><dt>Roll</dt><dd>${{1:"50 coins = 50¢",5:"40 coins = $2",10:"50 coins = $5",25:"40 coins = $10",50:"20 coins = $10",100:"25 coins = $25"}[v]}</dd></dl>
    <p>${f.fact}</p></div>`;}).join("");
  return lineup + cards;
}
function guideRare(){
  return RARE.map(c=>`<div class="gcard"><div class="art">${coinImage(c)}</div>
    <h3><span class="val">${fmt(c.v)}</span>${c.name}</h3>
    <div class="tagline">${c.years||""}</div>
    <dl><dt>Size</dt><dd>${c.mm} mm</dd><dt>Color</dt><dd>${METAL_TXT[c.metal]}</dd><dt>Edge</dt><dd>${EDGE_TXT[c.edge]}</dd></dl>
    <p>${c.fact}</p></div>`).join("");
}
function guideBills(){
  return BILLS.map(b=>`<div class="gcard"><div class="art">${billImage(b)}</div>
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
    s.innerHTML = coinImage(rand(list), 1.6+Math.random()*1.4);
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
    t.innerHTML=coinImage(back ? byId(front.id+"_b") : front) + (back?"<span>Tails · flip ↻</span>":"<span>Heads · flip ↻</span>");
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
    return `<div>${coinImage(c,2.4)}<b>${c.name}</b><span>${c.v}¢ · $${(c.v/100).toFixed(2)}</span></div>`;
  }).join("");
  setupAtlas(); initMusic(); syncToggles(); coinRain();
  $("#titleCoins").innerHTML = [["USD",25],["JPY",5],["EUR",200]]
    .map(([code,v])=>cashPhoto(currencies[code],{v,note:false})).join("");
  const count=new Set(playable.map(d=>d.currency)).size;
  $("#titleStats").textContent=`${playable.length} destinations · ${count} currencies`;
});
