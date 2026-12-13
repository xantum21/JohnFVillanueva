/* =====================================================================
   TRIP DATA: edit this block to change the destinations.
   - A chapter is one year on the timeline. Keep existing visits in order
     because saved reviews use year and sequence number to identify them.
   - Stops play in order. lat / lon are decimal degrees (west / south negative).
   - The first stop defaults to HOME. Chapter/stop `from` hints and
     finally the local flight log override this in order of precedence.
   - Add `from: HOME` (or another place) to a later stop to start a separate trip.
   - returnTo: confirmed intermediate return, null to continue, omitted if unreviewed.
   - short: optional short label. when: month / date shown on the card.
   ===================================================================== */
const HOME={place:'San Francisco Bay Area',short:'Bay Area',lat:37.77,lon:-122.42};
const SFO={place:'San Francisco (SFO)',short:'SFO',lat:37.62,lon:-122.38};
const MELBOURNE={place:'Melbourne',lat:-37.81,lon:144.96};
const HOUSTON={place:'Houston',lat:29.76,lon:-95.37};

const chapters=[
 {year:'Origins',label:'Bay Area',nav:'Origins',stops:[
  {place:'San Francisco Bay Area',short:'Bay Area',region:'California · United States',lat:37.77,lon:-122.42,desc:'Home base in Northern California, where the story starts.'}]},

 {year:'1999',label:'Melbourne',nav:'Australia',stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'Autumn 1999',lat:-37.81,lon:144.96,desc:'The first big crossing of the Pacific, and the start of a childhood in Australia.',returnTo:SFO}]},

 {year:'2000',label:'Queensland',from:SFO,stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'October 2000',lat:-37.81,lon:144.96,desc:'Back across the Pacific, SFO to Melbourne.',returnTo:null},
  {place:'Brisbane',region:'Queensland · Australia',when:'October 2000',lat:-27.47,lon:153.03,desc:'North to Queensland’s capital.',returnTo:null},
  {place:'Gold Coast',region:'Queensland · Australia',when:'October 2000',lat:-28.02,lon:153.40,desc:'Sun and surf on the Gold Coast.',returnTo:MELBOURNE}]},

 {year:'2001',label:'Sydney',from:MELBOURNE,stops:[
  {place:'Sydney',region:'New South Wales · Australia',when:'July 2001',lat:-33.87,lon:151.21,desc:'Melbourne to Sydney, Australia’s harbour city.',returnTo:MELBOURNE}]},

 {year:'2002',label:'Phillip Island',from:MELBOURNE,stops:[
  {place:'Phillip Island',region:'Victoria · Australia',when:'December 2002',lat:-38.49,lon:145.23,desc:'A summer trip from Melbourne down to Phillip Island.',returnTo:MELBOURNE}]},

 {year:'2003',label:'Auckland & Vegas',nav:'Back to the U.S.',from:MELBOURNE,stops:[
  {place:'Auckland',region:'New Zealand',when:'January 1, 2003',lat:-36.85,lon:174.76,desc:'Melbourne to Auckland on New Year’s Day.',returnTo:null},
  {place:'San Francisco (SFO)',short:'SFO',region:'California · United States',when:'January 2, 2003',lat:37.62,lon:-122.38,desc:'Auckland to SFO, back across the Pacific to California.',returnTo:null},
  {place:'Las Vegas',region:'Nevada · United States',when:'January 3, 2003',lat:36.17,lon:-115.14,desc:'Straight on to Las Vegas.',returnTo:HOME}]},

 {year:'2004',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'April 2004',lat:28.38,lon:-81.56,desc:'A spring trip to Walt Disney World in Orlando.',returnTo:HOME}]},

 {year:'2005',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'April 2005',lat:28.38,lon:-81.56,desc:'Back to Walt Disney World the following April.',returnTo:HOME}]},

 {year:'2006',label:'Virginia & DC',stops:[
  {place:'Virginia Beach',region:'Virginia · United States',when:'June 2006',lat:36.85,lon:-75.98,desc:'The Atlantic coast at Virginia Beach.',returnTo:null},
  {place:'Busch Gardens Williamsburg',short:'Williamsburg',region:'Virginia · United States',when:'June 2006',lat:37.23,lon:-76.65,desc:'Busch Gardens in historic Williamsburg.',returnTo:null},
  {place:'Washington, DC',short:'Washington, DC',region:'United States',when:'June 2006',lat:38.91,lon:-77.04,desc:'The nation’s capital.',returnTo:HOME}]},

 {year:'2008',label:'Niagara & Toronto',stops:[
  {place:'Niagara Falls',region:'Canada / United States',when:'July 2008',lat:43.08,lon:-79.07,desc:'The falls on the U.S.–Canada border.',returnTo:null},
  {place:'Toronto',region:'Ontario · Canada',when:'July 2008',lat:43.65,lon:-79.38,desc:'Across into Canada’s largest city.',returnTo:HOME}]},

 {year:'2009',label:'Disney World',stops:[
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'December 2009',lat:28.38,lon:-81.56,desc:'Walt Disney World in December.',returnTo:HOME}]},

 {year:'2010',label:'Oregon road trip',stops:[
  {place:'Crescent City',region:'California · United States',when:'July 2010',lat:41.76,lon:-124.20,desc:'Up the coast to Crescent City, near the Oregon line.',returnTo:null},
  {place:'Crater Lake',region:'Oregon · United States',when:'July 2010',lat:42.94,lon:-122.10,desc:'The deep blue of Crater Lake National Park.',returnTo:null},
  {place:'Medford',region:'Oregon · United States',when:'July 2010',lat:42.33,lon:-122.87,desc:'Medford, in Southern Oregon.',returnTo:HOME}]},

 {year:'2011',label:'DC & Virginia',stops:[
  {place:'Washington, DC',region:'United States',when:'July 2011',lat:38.91,lon:-77.04,desc:'Back to the nation’s capital.',returnTo:null},
  {place:'Virginia Beach',region:'Virginia · United States',when:'July 2011',lat:36.85,lon:-75.98,desc:'And back to the beach.',returnTo:HOME}]},

 {year:'2012',label:'Singapore & AU',stops:[
  {place:'Los Angeles',region:'California · United States',when:'June 2012',lat:34.05,lon:-118.24,desc:'A June trip down to Los Angeles.',returnTo:HOME},
  {place:'Singapore',region:'Southeast Asia',when:'August 2012',lat:1.35,lon:103.82,desc:'First stop of an August trip: Singapore.',from:HOME,returnTo:null},
  {place:'Gold Coast',region:'Queensland · Australia',when:'August 2012',lat:-28.02,lon:153.40,desc:'Back to the Gold Coast.',returnTo:null},
  {place:'Brisbane',region:'Queensland · Australia',when:'August 2012',lat:-27.47,lon:153.03,desc:'Up the road to Brisbane.',returnTo:null},
  {place:'Melbourne',region:'Victoria · Australia',when:'August 2012',lat:-37.81,lon:144.96,desc:'And back to Melbourne.',returnTo:HOME}]},

 {year:'2014',label:'Yosemite',stops:[
  {place:'Yosemite National Park',short:'Yosemite',region:'California · United States',when:'August 2014',lat:37.87,lon:-119.54,desc:'Granite walls and waterfalls in Yosemite.',returnTo:HOME}]},

 {year:'2015',label:'Canyon country',stops:[
  {place:'Las Vegas',region:'Nevada · United States',when:'September 2015',lat:36.17,lon:-115.14,desc:'Starting point for a canyon road trip.',returnTo:null},
  {place:'Grand Canyon',region:'Arizona · United States',when:'September 2015',lat:36.06,lon:-112.14,desc:'The Grand Canyon.',returnTo:null},
  {place:'Zion National Park',short:'Zion',region:'Utah · United States',when:'September 2015',lat:37.30,lon:-113.03,desc:'Red cliffs of Zion National Park.',returnTo:null},
  {place:'Las Vegas',region:'Nevada · United States',when:'September 2015',lat:36.17,lon:-115.14,desc:'Back to Las Vegas to close the loop.',returnTo:HOME}]},

 {year:'2016',label:'Arizona & CA',stops:[
  {place:'Arizona',region:'United States',when:'May 2016',lat:34.3,lon:-111.7,desc:'A May trip to Arizona. The marker represents the state, not a specific city.',returnTo:HOME},
  {place:'Monterey',region:'California · United States',when:'June 2016',lat:36.60,lon:-121.89,desc:'Down the coast to Monterey.',from:HOME,returnTo:HOME},
  {place:'Disneyland',region:'Anaheim, California · United States',when:'June 2016',lat:33.81,lon:-117.92,desc:'A June visit to Disneyland.',from:HOME,returnTo:HOME},
  {place:'Disneyland',region:'Anaheim, California · United States',when:'December 2016',lat:33.81,lon:-117.92,desc:'Back to Disneyland in December.',from:HOME,returnTo:HOME}]},

 {year:'2017',label:'Bahamas',nav:'Islands & beyond',stops:[
  {place:'The Bahamas',region:'Caribbean',when:'July 2017',lat:24.25,lon:-76.5,desc:'A Caribbean summer. The marker represents the country, not a specific island.',returnTo:HOME}]},

 {year:'2018',label:'Seattle',stops:[
  {place:'Seattle',region:'Washington · United States',when:'August 2018',lat:47.61,lon:-122.33,desc:'Up the coast to Seattle.',returnTo:HOME}]},

 {year:'2019',label:'Australia & Fiji',stops:[
  {place:'Melbourne',region:'Victoria · Australia',when:'April 2019',lat:-37.81,lon:144.96,desc:'Back to Melbourne to start a big April trip.',returnTo:null},
  {place:'Gold Coast',region:'Queensland · Australia',when:'April 2019',lat:-28.02,lon:153.40,desc:'North to the Gold Coast.',returnTo:null},
  {place:'Sunshine Coast',region:'Queensland · Australia',when:'April 2019',lat:-26.65,lon:153.07,desc:'Further up to the Sunshine Coast.',returnTo:null},
  {place:'Kuranda',region:'Far North Queensland · Australia',when:'April 2019',lat:-16.82,lon:145.64,desc:'Up into the rainforest village of Kuranda.',returnTo:null},
  {place:'Brisbane',region:'Queensland · Australia',when:'April 2019',lat:-27.47,lon:153.03,desc:'Back down to Brisbane.',returnTo:null},
  {place:'Fiji',region:'South Pacific',when:'April 2019',lat:-17.8,lon:178,desc:'Out to Fiji in the South Pacific.',returnTo:SFO},
  {place:'Hong Kong',region:'East Asia',when:'April 2019',lat:22.32,lon:114.17,desc:'On to Hong Kong after returning to San Francisco.',returnTo:HOME},
  {place:'Las Vegas',region:'Nevada · United States',when:'2019',lat:36.17,lon:-115.14,desc:'A separate trip to Las Vegas.',from:HOME,returnTo:HOME}]},

 {year:'2021',label:'Disneyland & Vegas',stops:[
  {place:'Disneyland',region:'Anaheim, California · United States',when:'June 2021',lat:33.81,lon:-117.92,desc:'Disneyland in June.',returnTo:HOME},
  {place:'Las Vegas',region:'Nevada · United States',when:'July 2021',lat:36.17,lon:-115.14,desc:'Las Vegas in July.',from:HOME,returnTo:HOME}]},

 {year:'2022',label:'Move to Houston',nav:'Houston years',stops:[
  {place:'Houston',region:'Texas · United States',when:'July 2022',lat:29.76,lon:-95.37,desc:'A July trip to Houston.',returnTo:HOME},
  {place:'Sedona',region:'Arizona · United States',when:'August 2022',lat:34.87,lon:-111.76,desc:'Day one of the drive east: Sedona’s red rocks.',from:HOME,returnTo:null},
  {place:'Albuquerque',region:'New Mexico · United States',when:'August 2022',lat:35.08,lon:-106.65,desc:'On through Albuquerque.',returnTo:null},
  {place:'Austin',region:'Texas · United States',when:'August 2022',lat:30.27,lon:-97.74,desc:'Into Texas, by way of Austin.',returnTo:null},
  {place:'Houston',region:'Texas · United States',when:'August 2022',lat:29.76,lon:-95.37,desc:'Arrived in Houston, home base for the next year.',returnTo:null},
  {place:'Pittsburgh',region:'Pennsylvania · United States',when:'August 2022',lat:40.44,lon:-79.99,desc:'A trip up to Pittsburgh, Pennsylvania.',returnTo:null},
  {place:'Houston',region:'Texas · United States',when:'August 2022',lat:29.76,lon:-95.37,desc:'Back to Houston.',returnTo:null},
  {place:'Cleveland',region:'Ohio · United States',when:'November 2022',lat:41.50,lon:-81.69,desc:'A November trip to Cleveland, Ohio.',from:HOUSTON,returnTo:HOUSTON},
  {place:'San Francisco (SFO)',short:'SFO',region:'California · United States',when:'December 2022',lat:37.62,lon:-122.38,desc:'IAH to SFO in December.',from:HOUSTON,returnTo:HOUSTON}]},

 {year:'2023',label:'Drive back west',from:HOUSTON,stops:[
  {place:'Meteor Crater',region:'Arizona · United States',when:'September 2023',lat:35.03,lon:-111.02,desc:'Leaving Houston and heading west: Meteor Crater.',returnTo:null},
  {place:'Petrified Forest National Park',short:'Petrified Forest',region:'Arizona · United States',when:'September 2023',lat:34.91,lon:-109.81,desc:'The painted desert of Petrified Forest National Park.',returnTo:null},
  {place:'Flagstaff',region:'Arizona · United States',when:'September 2023',lat:35.20,lon:-111.65,desc:'Up into the pines at Flagstaff.',returnTo:null},
  {place:'Palm Springs & Indio',short:'Palm Springs',region:'California · United States',when:'September 2023',lat:33.78,lon:-116.39,desc:'Back into California through the Coachella Valley.',returnTo:null},
  {place:'Home to the Bay Area',short:'Bay Area',region:'California · United States',when:'September 2023',lat:37.77,lon:-122.42,desc:'Home again in Northern California.',returnTo:null},
  {place:'Walt Disney World',short:'Disney World',region:'Orlando, Florida · United States',when:'December 2023',lat:28.38,lon:-81.56,desc:'Walt Disney World in December.',from:HOME,returnTo:HOME}]},

 {year:'2024',label:'Japan',nav:'Japan',stops:[
  {place:'Funabashi',region:'Chiba · Japan',when:'March 2024',lat:35.69,lon:139.98,desc:'Landing in Japan and starting out in Funabashi.',returnTo:null},
  {place:'Tokyo DisneySea',short:'DisneySea',region:'Chiba · Japan',when:'March 2024',lat:35.63,lon:139.89,desc:'A day at Tokyo DisneySea.',returnTo:null},
  {place:'Chichibu',region:'Saitama · Japan',when:'March 2024',lat:35.99,lon:139.09,desc:'Into the mountains at Chichibu.',returnTo:null},
  {place:'Tokyo',region:'Japan',when:'March 2024',lat:35.68,lon:139.69,desc:'The capital.',returnTo:null},
  {place:'Yokohama',region:'Kanagawa · Japan',when:'March 2024',lat:35.44,lon:139.64,desc:'Down to the port city of Yokohama.',returnTo:null},
  {place:'Hakone',region:'Kanagawa · Japan',when:'March 2024',lat:35.23,lon:139.11,desc:'Hot springs and Mt. Fuji views in Hakone.',returnTo:null},
  {place:'Aichi',region:'Japan',when:'March 2024',lat:35.18,lon:136.91,desc:'West to Aichi Prefecture.',returnTo:null},
  {place:'Osaka',region:'Japan',when:'March 2024',lat:34.69,lon:135.50,desc:'Osaka, Japan’s kitchen.',returnTo:null},
  {place:'Kyoto',region:'Japan',when:'March 2024',lat:35.01,lon:135.77,desc:'Temples and old streets in Kyoto.',returnTo:null},
  {place:'Fukuoka',region:'Kyushu · Japan',when:'March 2024',lat:33.59,lon:130.40,desc:'All the way to Fukuoka on Kyushu.',returnTo:null},
  {place:'Tokyo',region:'Japan',when:'April 2024',lat:35.68,lon:139.69,desc:'Back to Tokyo in April.',from:HOME,returnTo:HOME},
  {place:'Honolulu',region:'Hawaiʻi · United States',when:'November 2024',lat:21.31,lon:-157.86,desc:'Out to Honolulu in November.',from:HOME,returnTo:HOME}]},

 {year:'2025',label:'Colorado & Midwest',stops:[
  {place:'Colorado Springs',region:'Colorado · United States',when:'April 2025',lat:38.83,lon:-104.82,desc:'Colorado Springs, at the foot of Pikes Peak.',returnTo:HOME},
  {place:'Denver',region:'Colorado · United States',when:'June 2025',lat:39.74,lon:-104.99,desc:'Back to Colorado for Denver in June.',from:HOME,returnTo:HOME},
  {place:'Detroit',region:'Michigan · United States',when:'December 2025',lat:42.33,lon:-83.05,desc:'A December trip to Detroit.',from:HOME,returnTo:null},
  {place:'Toledo',region:'Ohio · United States',when:'December 2025',lat:41.65,lon:-83.54,desc:'Just down the road to Toledo, Ohio.',returnTo:HOME}]},

 {year:'2026',label:'Florida to Iowa',stops:[
  {place:'Sarasota',region:'Florida · United States',when:'April 2026',lat:27.34,lon:-82.53,desc:'Florida’s Gulf Coast in Sarasota.',returnTo:HOME},
  {place:'Woodstock',region:'Virginia · United States',when:'June 2026',lat:38.88,lon:-78.51,desc:'Woodstock, in Virginia’s Shenandoah Valley.',from:HOME,returnTo:HOME},
  {place:'Creston',region:'Iowa · United States',when:'October 2026',lat:41.06,lon:-94.36,desc:'Creston, in southwest Iowa.',from:HOME,returnTo:SFO}]}
];
/* ========================= end of trip data ========================= */
