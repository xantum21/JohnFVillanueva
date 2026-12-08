
'use strict';
const titles = {"home": "John F. Villanueva | Associate Banker in the East Bay", "work": "Work — John F. Villanueva, Associate Banker", "play": "Projects & Play — John-cade and Study Hall | John F. Villanueva", "life": "Life beyond work · John F. Villanueva", "timeline": "Career and credential timeline · John F. Villanueva", "contact": "Contact John F. Villanueva", "about": "About John F. Villanueva", "projects": "Project archive · John F. Villanueva", "john-cade": "John-cade · Browser games by John Villanueva", "study-hall": "Study Hall · Practice with John Villanueva", "dino-racers": "Dino Kart Racer · John-cade", "page-missing": "Page not found · John F. Villanueva", "resume": "John F. Villanueva’s résumé | John F. Villanueva", "stanford-certificate": "Stanford honors certificate | John F. Villanueva", "berkeley-certificate": "Berkeley honors certificate | John F. Villanueva"};
const proofImages = {"assets/stanford-honors-certificate.webp": "/assets/v27/img/69dfd7aa06.webp", "assets/berkeley-honors-certificate.webp": "/assets/v27/img/53a874c210.webp", "assets/photos/john-graduation-2022.webp": "/assets/v27/img/7373f9e731.webp"};
/* JFV site behavior — menu sheet, scroll reveals, footer year, kana drill.
   No dependencies. Every feature checks for its markup first, so this file is
   safe to load on any page. */
function mountPortfolioPage(page) {
  const root = document.documentElement;
  root.classList.add('js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ menu sheet
     Markup contract:
       <button class="menu-button" aria-controls="site-menu" aria-expanded="false">
       <div class="menu-sheet" id="site-menu"> <div class="nav-links">…</div> <div class="menu-extras">…</div> </div>
     Below 60rem the sheet is a full-height panel. Escape closes it and returns
     focus to the button; Tab is kept inside the open sheet. */
  const button = page.querySelector('.menu-button');
  const sheet = button && document.getElementById(button.getAttribute('aria-controls'));
  if (button && sheet) {
    const label = button.querySelector('.menu-label');
    const focusables = () => [button, ...sheet.querySelectorAll('a[href], button:not([disabled])')];
    const setOpen = (open, { restoreFocus = false } = {}) => {
      sheet.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (label) label.textContent = open ? 'Close' : 'Menu';
      document.body.classList.toggle('menu-open', open);
      for (const region of page.querySelectorAll('main, footer')) region.inert = open;
      if (open) {
        const first = sheet.querySelector('a[href]');
        if (first) first.focus({ preventScroll: true });
      } else if (restoreFocus) {
        button.focus();
      }
    };
    button.addEventListener('click', () => setOpen(!sheet.classList.contains('is-open')));
    sheet.addEventListener('click', (e) => { if (e.target.closest('a[href]')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (!page.classList.contains("is-current") || !sheet.classList.contains("is-open")) return;
      if (e.key === 'Escape') { setOpen(false, { restoreFocus: true }); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('pageshow', () => setOpen(false));
    window.matchMedia('(min-width: 60.01rem)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  /* ------------------------------------------------------------- reveals */
  const risers = page.querySelectorAll('.rise');
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    risers.forEach((el) => io.observe(el));
  } else {
    risers.forEach((el) => el.classList.add('is-in'));
  }

  page.querySelectorAll('[data-current-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------ kana drill
     Five hiragana, four romaji choices each. Click, tap, or press 1–4.
     Markup: <div class="drill" data-kana-drill> … see /play/index.html */
  const drill = page.querySelector('[data-kana-drill]');
  if (!drill) return;

  const KANA = [
    ['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],
    ['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],
    ['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],
    ['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],
    ['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],
    ['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],
    ['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],
    ['や','ya'],['ゆ','yu'],['よ','yo'],
    ['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],
    ['わ','wa'],['を','wo'],['ん','n'],
  ];
  const ROUND = 5;
  const $ = (sel) => drill.querySelector(sel);
  const kanaEl = $('[data-kana]');
  const optionsEl = $('[data-options]');
  const feedbackEl = $('[data-feedback]');
  const pipsEl = $('[data-pips]');
  const stepEl = $('[data-step]');
  const playEl = $('[data-play]');
  const doneEl = $('[data-done]');
  const scoreEl = $('[data-score]');
  const verdictEl = $('[data-verdict]');
  const againBtn = $('[data-again]');
  const nextBtn = $('[data-next]');
  const keyHint = $('[data-keys]');

  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  let questions = [];
  let index = 0;
  let score = 0;
  let locked = false;
  let results = [];

  const renderPips = () => {
    pipsEl.innerHTML = '';
    for (let i = 0; i < ROUND; i += 1) {
      const pip = document.createElement('i');
      if (results[i] === true) pip.className = 'ok';
      else if (results[i] === false) pip.className = 'miss';
      else if (i === index) pip.className = 'cur';
      pipsEl.appendChild(pip);
    }
  };

  const ask = () => {
    locked = false;
    nextBtn.hidden = true;
    keyHint.hidden = false;
    const [kana, romaji] = questions[index];
    const distractors = shuffle(KANA.filter(([, r]) => r !== romaji)).slice(0, 3).map(([, r]) => r);
    const choices = shuffle([romaji, ...distractors]);
    kanaEl.textContent = kana;
    stepEl.textContent = `${index + 1} / ${ROUND}`;
    feedbackEl.textContent = '';
    optionsEl.innerHTML = '';
    choices.forEach((choice, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.value = choice;
      b.innerHTML = `<kbd aria-hidden="true">${i + 1}</kbd><span>${choice}</span>`;
      b.addEventListener('click', () => answer(b));
      optionsEl.appendChild(b);
    });
    renderPips();
  };

  const answer = (btn) => {
    if (locked) return;
    locked = true;
    const [kana, romaji] = questions[index];
    const right = btn.dataset.value === romaji;
    results[index] = right;
    if (right) score += 1;
    optionsEl.querySelectorAll('button').forEach((b) => {
      b.disabled = true;
      if (b.dataset.value === romaji) b.classList.add('is-right');
    });
    if (!right) btn.classList.add('is-wrong');
    feedbackEl.textContent = right ? `Yes — ${kana} is “${romaji}.”` : `Close. ${kana} is “${romaji}.”`;
    renderPips();
    keyHint.hidden = true;
    nextBtn.textContent = index + 1 === ROUND ? 'See my score' : 'Next question';
    nextBtn.hidden = false;
    nextBtn.focus({ preventScroll: true });
  };

  const finish = () => {
    playEl.hidden = true;
    doneEl.hidden = false;
    scoreEl.textContent = `${score} / ${ROUND}`;
    verdictEl.textContent =
      score === ROUND ? 'Clean sweep. The full trainer adds katakana and typed answers.'
      : score >= 3 ? 'Solid. A few more rounds and these stick.'
      : 'That’s how it starts. Another round?';
    renderPips();
    againBtn.focus({ preventScroll: true });
  };

  const start = () => {
    questions = shuffle(KANA).slice(0, ROUND);
    index = 0; score = 0; results = [];
    playEl.hidden = false;
    doneEl.hidden = true;
    ask();
  };

  nextBtn.addEventListener('click', () => {
    index += 1;
    if (index === ROUND) {
      finish();
      return;
    }
    ask();
    optionsEl.querySelector('button').focus({ preventScroll: true });
  });
  againBtn.addEventListener('click', () => { start(); const first = optionsEl.querySelector('button'); if (first) first.focus({ preventScroll: true }); });
  drill.addEventListener('keydown', (e) => {
    if (playEl.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) {
      const b = optionsEl.querySelectorAll('button')[n - 1];
      if (b) { e.preventDefault(); answer(b); }
    }
  });
  start();
}
function mountArchive(page) {
  const lanes = {
  "all": {
    "label": "Everything",
    "color": "#102a34"
  },
  "work": {
    "label": "Work",
    "color": "#a43a42"
  },
  "education": {
    "label": "Education",
    "color": "#476d78"
  },
  "clinical": {
    "label": "Clinical",
    "color": "#2f6b5f"
  },
  "credentials": {
    "label": "Credentials",
    "color": "#8a5a24"
  },
  "business": {
    "label": "Business",
    "color": "#66538d"
  },
  "projects": {
    "label": "Projects",
    "color": "#28728a"
  },
  "leadership": {
    "label": "Leadership",
    "color": "#9b4a64"
  },
  "recognition": {
    "label": "Recognition",
    "color": "#9a6a17"
  },
  "culture": {
    "label": "Culture",
    "color": "#42705b"
  },
  "competition": {
    "label": "Competition",
    "color": "#7b475c"
  }
};
  const events = [
  {
    "year": 2010,
    "lane": "culture",
    "title": "National TV debut on MTV",
    "org": "MTV · If You Really Knew Me",
    "type": "Media",
    "date": "2010",
    "body": "Made my first appearance on national TV in Episode 1 of MTV’s reality series If You Really Knew Me.",
    "details": [],
    "skills": []
  },
  {
    "year": 2010,
    "lane": "culture",
    "title": "Member, ALOHA",
    "org": "Americans Learning the Heritage of Asians · Freedom High School",
    "type": "Student organization",
    "date": "2010",
    "body": "Joined ALOHA, Freedom High School’s Asian heritage club.",
    "details": [],
    "skills": []
  },
  {
    "year": 2010,
    "lane": "culture",
    "title": "Member, Anime Club",
    "org": "Freedom High School",
    "type": "Student organization",
    "date": "2010",
    "body": "Joined the Freedom High School Anime Club.",
    "details": [],
    "skills": []
  },
  {
    "year": 2011,
    "lane": "competition",
    "title": "StarCraft II — Gold",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "Season 1 · 2011",
    "body": "Reached Gold for the first time during StarCraft II’s first ranked season.",
    "details": [
      "This was the first step in a rank progression that eventually reached Masters."
    ],
    "skills": [
      "Strategy",
      "Adaptation",
      "Competitive Progression"
    ]
  },
  {
    "year": 2011,
    "lane": "recognition",
    "title": "Nominated for Homecoming King",
    "org": "Freedom High School",
    "type": "Recognition",
    "date": "2011",
    "body": "Nominated for Homecoming King.",
    "details": [],
    "skills": []
  },
  {
    "year": 2011,
    "lane": "culture",
    "title": "Homecoming rally performance",
    "org": "Freedom High School",
    "type": "Performance",
    "date": "2011",
    "body": "Performed at the Freedom High School homecoming rally.",
    "details": [],
    "skills": []
  },
  {
    "year": 2012,
    "lane": "education",
    "title": "Graduated high school",
    "org": "Freedom High School · Class of 2012",
    "type": "Education",
    "date": "2012",
    "body": "Graduated high school in 2012, before the college and work chapters that follow.",
    "details": [],
    "skills": [
      "Academic Foundation",
      "Transition"
    ]
  },
  {
    "year": 2012,
    "lane": "work",
    "title": "Sales Representative",
    "org": "Vector Marketing",
    "type": "Early Sales",
    "date": "2012",
    "body": "Sold Cutco through one-on-one demonstrations and learned how to start conversations, answer objections, and follow up.",
    "details": [
      "Marketed Cutco products through personalized demonstrations.",
      "Got more comfortable presenting and talking with potential customers.",
      "Developed presentation and negotiation fundamentals."
    ],
    "skills": [
      "Presentation",
      "Prospecting",
      "Direct Sales"
    ]
  },
  {
    "year": 2012,
    "lane": "recognition",
    "title": "Senior superlative: “Best at Being Himself”",
    "org": "Freedom High School",
    "type": "Recognition",
    "date": "2012",
    "body": "Voted “Best at Being Himself” by my senior class.",
    "details": [],
    "skills": []
  },
  {
    "year": 2012,
    "lane": "culture",
    "title": "Talent show performance",
    "org": "Freedom High School",
    "type": "Performance",
    "date": "2012",
    "body": "Performed in the Freedom High School talent show.",
    "details": [],
    "skills": []
  },
  {
    "year": 2012,
    "lane": "culture",
    "title": "Played Gus in “Snow Angel”",
    "org": "Freedom High School spring play",
    "type": "Theater",
    "date": "Spring 2012",
    "body": "Played Gus in the spring play, Snow Angel.",
    "details": [],
    "skills": []
  },
  {
    "year": 2013,
    "lane": "competition",
    "title": "StarCraft II — Platinum",
    "org": "Heart of the Swarm ranked ladder",
    "type": "Competitive gaming",
    "date": "Season 4 · 2013",
    "body": "Reached Platinum in Heart of the Swarm during the fourth ranked season of 2013.",
    "details": [
      "Continued moving up the ladder after first reaching Gold in 2011."
    ],
    "skills": [
      "Game Sense",
      "Practice",
      "Adaptation"
    ]
  },
  {
    "year": 2013,
    "lane": "leadership",
    "title": "Secretary, Anime Club",
    "org": "Los Medanos College",
    "type": "Student organization",
    "date": "2013",
    "body": "Served as secretary of the Los Medanos College Anime Club.",
    "details": [],
    "skills": []
  },
  {
    "year": 2013,
    "lane": "culture",
    "title": "Member, Anime Club",
    "org": "Los Medanos College",
    "type": "Student organization",
    "date": "2013",
    "body": "Joined the Los Medanos College Anime Club, where I later served as secretary.",
    "details": [],
    "skills": []
  },
  {
    "year": 2014,
    "lane": "competition",
    "title": "StarCraft II — Diamond",
    "org": "Heart of the Swarm ranked ladder",
    "type": "Competitive gaming",
    "date": "Season 2 · 2014",
    "body": "Reached Diamond in the second ranked season of 2014.",
    "details": [
      "The next step after reaching Platinum in 2013."
    ],
    "skills": [
      "Decision-Making",
      "Pattern Recognition",
      "Consistency"
    ]
  },
  {
    "year": 2014,
    "lane": "competition",
    "title": "Pokémon VGC tournament semifinalist",
    "org": "Fanime",
    "type": "Competition",
    "date": "2014",
    "body": "Reached the semifinals in a Pokémon Video Game Championship tournament at Fanime.",
    "details": [
      "Competitive team-building, matchup planning, and adaptation under pressure."
    ],
    "skills": [
      "Strategy",
      "Adaptation",
      "Competition"
    ]
  },
  {
    "year": 2014,
    "lane": "leadership",
    "title": "Historian, Honors Club",
    "org": "Los Medanos College",
    "type": "Student organization",
    "date": "2014",
    "body": "Elected historian of the Los Medanos College Honors Club.",
    "details": [],
    "skills": []
  },
  {
    "year": 2014,
    "lane": "recognition",
    "title": "Academic competition — 8th place",
    "org": "Los Medanos College",
    "type": "Recognition",
    "date": "2014",
    "body": "Placed eighth in an academic competition during the honors years.",
    "details": [],
    "skills": []
  },
  {
    "year": 2015,
    "lane": "competition",
    "title": "Naruto Ultimate Ninja Storm 4 tournament semifinalist",
    "org": "PlayStation Experience 2015",
    "type": "Competition",
    "date": "December 2015",
    "body": "Reached the semifinals in the Naruto Ultimate Ninja Storm 4 tournament at PlayStation Experience in San Francisco.",
    "details": [
      "PlayStation officially called the event PlayStation Experience, often shortened to PSX."
    ],
    "skills": [
      "Competition",
      "Composure",
      "Adaptation"
    ]
  },
  {
    "year": 2015,
    "lane": "recognition",
    "title": "Honors research presentation",
    "org": "Stanford University",
    "type": "Academic presentation",
    "date": "May 2015",
    "body": "Presented honors research at Stanford University through the Los Medanos College honors program.",
    "details": [
      "Presented through the Los Medanos College honors program."
    ],
    "skills": [
      "Research",
      "Public Speaking",
      "Academic Writing"
    ],
    "proof": "assets/stanford-honors-certificate.webp",
    "proofAlt": "Certificate documenting John Villanueva’s honors research presentation at Stanford University"
  },
  {
    "year": 2015,
    "lane": "leadership",
    "title": "Campus involvement",
    "org": "Los Medanos College",
    "type": "Campus involvement",
    "date": "2012–2015",
    "body": "Stayed involved beyond coursework at Los Medanos College, including helping host a Chinese New Year event.",
    "details": [],
    "skills": [
      "Organization",
      "Community",
      "Event Support"
    ]
  },
  {
    "year": 2015,
    "lane": "recognition",
    "title": "Academic competition placement",
    "org": "Los Medanos College",
    "type": "Recognition",
    "date": "2015",
    "body": "Placed fifth in an academic competition during the Los Medanos honors years.",
    "details": [],
    "skills": [
      "Academic Competition",
      "Preparation"
    ]
  },
  {
    "year": 2015,
    "lane": "education",
    "title": "Associate of Liberal Arts",
    "org": "Los Medanos College",
    "type": "Degree",
    "date": "2015",
    "body": "Completed concentrations in Math & Science, Behavioral Science, and Arts & Humanities with Honors Scholar recognition.",
    "details": [
      "Completed interdisciplinary study across science, behavioral science, and the humanities.",
      "Honors Scholar Award at the highest level of academic distinction.",
      "Built a broad base for later business and nursing education."
    ],
    "skills": [
      "Academic Foundation",
      "Interdisciplinary Thinking",
      "Communication"
    ]
  },
  {
    "year": 2015,
    "lane": "recognition",
    "title": "Honors Scholar Award",
    "org": "Los Medanos College",
    "type": "Award",
    "date": "2015",
    "body": "Received highest-level academic distinction at Los Medanos College.",
    "details": [
      "Recognized for academic achievement."
    ],
    "skills": [
      "Academic Recognition",
      "Discipline",
      "Scholarship"
    ]
  },
  {
    "year": 2015,
    "lane": "recognition",
    "title": "Intramural Speech Competition",
    "org": "Los Medanos College",
    "type": "Award",
    "date": "2015",
    "body": "Won 1st place in an intramural speech competition.",
    "details": [
      "Demonstrated early communication and presentation strength."
    ],
    "skills": [
      "Public Speaking",
      "Presentation",
      "Confidence"
    ]
  },
  {
    "year": 2015,
    "lane": "work",
    "title": "Dishwasher",
    "org": "Bob Sang Korean BBQ",
    "type": "Restaurant",
    "date": "2015–2016",
    "body": "Back-of-house restaurant role building speed, humility, cleanliness, and team reliability.",
    "details": [
      "Maintained restaurant cleanliness and efficiency.",
      "Supported the dining experience from behind the scenes.",
      "Built respect for operational work and team dependency."
    ],
    "skills": [
      "Grit",
      "Sanitation",
      "Team Support"
    ]
  },
  {
    "year": 2016,
    "lane": "clinical",
    "title": "Personal Care Assistant",
    "org": "Kindred at Home",
    "type": "Healthcare",
    "date": "2016",
    "body": "Early exposure to patient care standards, documentation, CPR/TB requirements, and home-care professionalism.",
    "details": [
      "Completed orientation on care standards and company procedures.",
      "Learned documentation and healthcare compliance basics.",
      "Built early exposure to professional care environments."
    ],
    "skills": [
      "Care Standards",
      "Compliance",
      "Patient Support"
    ]
  },
  {
    "year": 2016,
    "lane": "work",
    "title": "Retail Associate",
    "org": "Party City",
    "type": "Seasonal Retail",
    "date": "2016",
    "body": "High-demand Halloween retail role focused on customer service, fast adaptation, and seasonal operations.",
    "details": [
      "Supported customers during seasonal demand.",
      "Learned fast retail operations and customer flow.",
      "Built flexibility in short-term, high-volume work."
    ],
    "skills": [
      "Service Recovery",
      "Adaptability",
      "High-Volume Retail"
    ]
  },
  {
    "year": 2016,
    "lane": "culture",
    "title": "AMV competition entry — SacAnime",
    "org": "SacAnime",
    "type": "Creative competition",
    "date": "2016",
    "body": "Entered an anime music video in SacAnime’s AMV competition.",
    "details": [
      "One of three AMVs entered in convention competitions during 2016."
    ],
    "skills": [
      "Video Editing",
      "Music & Storytelling",
      "Creative Competition"
    ]
  },
  {
    "year": 2016,
    "lane": "culture",
    "title": "Two AMV competition entries — Fanime",
    "org": "Fanime",
    "type": "Creative competition",
    "date": "2016",
    "body": "Entered two anime music videos in Fanime’s AMV competition.",
    "details": [
      "Together with the SacAnime entry, this made three AMVs entered in convention competitions in 2016."
    ],
    "skills": [
      "Video Editing",
      "Creative Direction",
      "Anime Fandom"
    ]
  },
  {
    "year": 2016,
    "lane": "education",
    "title": "Spring semester",
    "org": "Sacramento State University",
    "type": "Education",
    "date": "Spring 2016",
    "body": "Spent the spring semester at Sacramento State.",
    "details": [],
    "skills": []
  },
  {
    "year": 2016,
    "lane": "business",
    "title": "Founder, The Poke-Stop",
    "org": "Antioch, California",
    "type": "Small business",
    "date": "Summer 2016",
    "body": "Started my first business, The Poke-Stop, in Antioch.",
    "details": [],
    "skills": []
  },
  {
    "year": 2016,
    "lane": "education",
    "title": "Fall semester",
    "org": "Chamberlain College",
    "type": "Education",
    "date": "Fall 2016",
    "body": "Spent the fall semester at Chamberlain College.",
    "details": [],
    "skills": []
  },
  {
    "year": 2016,
    "lane": "culture",
    "title": "Member, Anime Club",
    "org": "Sacramento State University",
    "type": "Student organization",
    "date": "2016",
    "body": "Joined the Sacramento State Anime Club.",
    "details": [],
    "skills": []
  },
  {
    "year": 2017,
    "lane": "education",
    "title": "Full year at Chamberlain",
    "org": "Chamberlain University",
    "type": "Education",
    "date": "2017",
    "body": "Spent the full year studying at Chamberlain University.",
    "details": [],
    "skills": []
  },
  {
    "year": 2018,
    "lane": "recognition",
    "title": "Honors Consortium presentation",
    "org": "University of California, Berkeley",
    "type": "Academic presentation",
    "date": "April 2018",
    "body": "Presented honors work at the UC Berkeley Honors Research Symposium.",
    "details": [
      "Continued honors research presentation work following the 2015 Stanford presentation."
    ],
    "skills": [
      "Research",
      "Presentation",
      "Communication"
    ],
    "proof": "assets/berkeley-honors-certificate.webp",
    "proofAlt": "Certificate documenting John Villanueva’s honors presentation at the University of California, Berkeley"
  },
  {
    "year": 2018,
    "lane": "work",
    "title": "TargetTech Specialist",
    "org": "MarketSource / Target",
    "type": "Tech Sales",
    "date": "2018",
    "body": "Electronics and cellular sales consultation role matching customer needs to practical technology choices.",
    "details": [
      "Provided electronics and phone sales consultations.",
      "Translated product details into customer-friendly recommendations.",
      "Learned to explain technology without burying customers in jargon."
    ],
    "skills": [
      "Tech Sales",
      "Needs Discovery",
      "Product Knowledge"
    ]
  },
  {
    "year": 2018,
    "lane": "leadership",
    "title": "Customer Service Supervisor III",
    "org": "Fry’s Electronics",
    "type": "Leadership",
    "date": "2018–2019",
    "body": "Promoted into supervision quickly, managing customer flow, team support, paperwork, and Black Friday pressure.",
    "details": [
      "Promoted to supervisor within three weeks.",
      "Acted as lead supervisor during high-traffic situations such as Black Friday.",
      "Managed customer relations, funds, paperwork, and team coordination."
    ],
    "skills": [
      "Leadership",
      "Customer Operations",
      "Pressure Management"
    ]
  },
  {
    "year": 2018,
    "lane": "education",
    "title": "Business studies",
    "org": "Los Medanos College",
    "type": "Education",
    "date": "2018–2019",
    "body": "Returned to Los Medanos College to focus on business.",
    "details": [],
    "skills": []
  },
  {
    "year": 2018,
    "lane": "business",
    "title": "Founder, Kanto Kawaii",
    "org": "eCommerce",
    "type": "eCommerce",
    "date": "2018–2019",
    "body": "Launched Kanto Kawaii, my first eCommerce business.",
    "details": [],
    "skills": []
  },
  {
    "year": 2019,
    "lane": "work",
    "title": "Sales Associate",
    "org": "Bay Area Premiere Marketing",
    "type": "Sales",
    "date": "2019",
    "body": "Worked in a customer-facing sales role during a year that also included insurance, retail leadership, and restaurant work.",
    "details": [
      "Built additional customer-facing sales experience during 2019."
    ],
    "skills": [
      "Sales",
      "Customer Service",
      "Adaptability"
    ]
  },
  {
    "year": 2019,
    "lane": "credentials",
    "title": "10 Facebook Marketing Strategies That Make Me 6-Figures",
    "org": "Udemy",
    "type": "Certificate",
    "date": "2019",
    "body": "Completed a Facebook marketing course dated February 20, 2019.",
    "details": [
      "Instructor: Nik Swami.",
      "Certificate image shows date: February 20, 2019.",
      "Length shown: 3 total hours."
    ],
    "skills": [
      "Facebook Marketing",
      "Social Ads",
      "Digital Marketing"
    ]
  },
  {
    "year": 2019,
    "lane": "credentials",
    "title": "10 Instagram Marketing Strategies That Make Me 6-Figures",
    "org": "Udemy",
    "type": "Certificate",
    "date": "2019",
    "body": "Completed an Instagram marketing strategy course dated February 25, 2019.",
    "details": [
      "Instructor: Nik Swami.",
      "Certificate image shows date: February 25, 2019.",
      "Length shown: 2.5 total hours."
    ],
    "skills": [
      "Instagram Marketing",
      "Social Media",
      "Digital Marketing"
    ]
  },
  {
    "year": 2019,
    "lane": "business",
    "title": "Life Insurance Agent",
    "org": "Primerica Financial Services",
    "type": "Insurance",
    "date": "2019",
    "body": "Insurance and financial guidance role focused on term life policies, client education, networking, and sales discipline.",
    "details": [
      "Educated clients on policy options and financial protection.",
      "Built early financial sales experience.",
      "Learned to ask what people needed before talking about a product."
    ],
    "skills": [
      "Insurance",
      "Financial Guidance",
      "Networking"
    ]
  },
  {
    "year": 2019,
    "lane": "leadership",
    "title": "Assistant Store Manager",
    "org": "Spirit Halloween",
    "type": "Retail Leadership",
    "date": "2019",
    "body": "Seasonal management experience supporting store operations, merchandising, inventory, layout, and team coordination.",
    "details": [
      "Supported daily store operations and seasonal setup/teardown.",
      "Assisted with staff, inventory, and merchandising.",
      "Built hands-on leadership in a seasonal retail environment."
    ],
    "skills": [
      "Store Operations",
      "Merchandising",
      "Team Coordination"
    ]
  },
  {
    "year": 2019,
    "lane": "work",
    "title": "Cashier / Environmental Support",
    "org": "Gott’s Roadside",
    "type": "Restaurant",
    "date": "2019–2020",
    "body": "Restaurant cashier and service support role with Toast POS, food handling, sanitation, and guest support.",
    "details": [
      "Provided cashier and environmental support.",
      "Built competence with Toast POS and food handling standards.",
      "Supported staff, guests, and clean service environments."
    ],
    "skills": [
      "POS",
      "Food Handling",
      "Guest Service"
    ]
  },
  {
    "year": 2020,
    "lane": "business",
    "title": "Marketing Intern",
    "org": "Brightsity",
    "type": "Marketing",
    "date": "2020",
    "body": "Supported growth and organization for an online education platform, developing digital marketing and teamwork habits.",
    "details": [
      "Assisted with an online education platform.",
      "Gained experience with marketing teamwork and organizational support.",
      "Connected education, content, and digital growth."
    ],
    "skills": [
      "Digital Marketing",
      "Teamwork",
      "Education Platform"
    ]
  },
  {
    "year": 2020,
    "lane": "education",
    "title": "Transferred to CSU East Bay",
    "org": "California State University, East Bay",
    "type": "Education",
    "date": "2020–2022",
    "body": "Started the business administration degree I finished in 2022.",
    "details": [],
    "skills": []
  },
  {
    "year": 2021,
    "lane": "competition",
    "title": "Tekken 7 — Vanquisher",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "2021",
    "body": "Reached Vanquisher in Tekken 7 ranked play.",
    "details": [
      "An early Tekken ladder milestone before returning to the series in Tekken 8."
    ],
    "skills": [
      "Matchup Learning",
      "Execution",
      "Competitive Progression"
    ]
  },
  {
    "year": 2021,
    "lane": "culture",
    "title": "Japanese Teacher Assistant & Tutor",
    "org": "CSU East Bay",
    "type": "Education",
    "date": "2021–2022",
    "body": "Tutored Elementary Japanese students, graded homework, and provided practice sessions for language learners.",
    "details": [
      "Tutored Elementary Japanese I and II students.",
      "Graded homework and supported practice sessions.",
      "Built teaching, patience, and explanation skills."
    ],
    "skills": [
      "Teaching",
      "Japanese",
      "Feedback"
    ]
  },
  {
    "year": 2021,
    "lane": "culture",
    "title": "Global Academy Speaking Volunteer",
    "org": "CSU East Bay",
    "type": "Volunteer",
    "date": "2021–2022",
    "body": "Supported language and cultural exchange with Japanese university students and American university students.",
    "details": [
      "Supported Japanese university students in conversation practice.",
      "Built confidence communicating across cultures.",
      "Connected language learning with service and international exchange."
    ],
    "skills": [
      "Cross-Cultural Communication",
      "Language Exchange",
      "Global Mindset"
    ]
  },
  {
    "year": 2021,
    "lane": "leadership",
    "title": "Marketing Director",
    "org": "COPMORE Partners",
    "type": "Marketing Leadership",
    "date": "2021",
    "body": "Built branding and marketing strategy for a startup consulting firm focused on value and underrepresented entrepreneurs.",
    "details": [
      "Helped establish brand growth and marketing strategy.",
      "Focused on underrepresented communities and entrepreneurs.",
      "Translated business goals into marketing direction."
    ],
    "skills": [
      "Brand Strategy",
      "Entrepreneurship",
      "Campaign Thinking"
    ]
  },
  {
    "year": 2021,
    "lane": "work",
    "title": "Cashier",
    "org": "See’s Candies",
    "type": "Retail",
    "date": "2021",
    "body": "Seasonal retail role supporting product selection, sales transactions, cash handling, restocking, and customer satisfaction.",
    "details": [
      "Assisted customers with product selection.",
      "Handled transactions and merchandise restocking.",
      "Supported a welcoming retail environment."
    ],
    "skills": [
      "Cash Handling",
      "Customer Service",
      "Retail Quality"
    ]
  },
  {
    "year": 2022,
    "lane": "competition",
    "title": "Pokémon Sword / Shield — Master Ball Tier",
    "org": "Ranked battles",
    "type": "Competitive gaming",
    "date": "2022",
    "body": "Reached Master Ball Tier in Pokémon Sword and Shield ranked battles.",
    "details": [
      "A ranked milestone built around team construction, prediction, and matchup planning."
    ],
    "skills": [
      "Team Building",
      "Prediction",
      "Competitive Strategy"
    ]
  },
  {
    "year": 2022,
    "lane": "work",
    "title": "Retail Sales Advisor",
    "org": "Best Buy, Pleasant Hill",
    "type": "Retail technology",
    "date": "2022",
    "body": "Supported customers across mobile, gaming, computers, point-of-sale, pickup, returns, and exchanges before moving into business banking.",
    "details": [
      "Returned to Best Buy in Antioch for a second seasonal period in 2023–2024."
    ],
    "skills": [
      "Technology Sales",
      "Service Recovery",
      "Teamwork"
    ]
  },
  {
    "year": 2022,
    "lane": "culture",
    "title": "Guest Services volunteer",
    "org": "Tokyo Night Festival",
    "type": "Community event",
    "date": "November 2022",
    "body": "Supported guest services at a Japanese cultural festival.",
    "details": [
      "A direct connection between Japanese-language study, community participation, and event service."
    ],
    "skills": [
      "Guest Services",
      "Japanese Culture",
      "Events"
    ]
  },
  {
    "year": 2022,
    "lane": "culture",
    "title": "Member",
    "org": "Filipino Young Professionals of Houston",
    "type": "Professional community",
    "date": "October 2022–October 2023",
    "body": "Participated in a Filipino professional community while working in business banking.",
    "details": [],
    "skills": [
      "Community",
      "Filipino Heritage",
      "Networking"
    ]
  },
  {
    "year": 2022,
    "lane": "culture",
    "title": "Member",
    "org": "Houston Japanese-language meetup (now Houston Nihongo Kai)",
    "type": "Community",
    "date": "August 2022–2023",
    "body": "Took part in Houston’s long-running meetup for Japanese residents and people learning Japanese, founded in 2002.",
    "details": [],
    "skills": [
      "Japanese",
      "Cross-cultural exchange"
    ]
  },
  {
    "year": 2022,
    "lane": "education",
    "title": "BS Business Administration",
    "org": "California State University, East Bay",
    "type": "Degree",
    "date": "2022",
    "body": "Completed a BS in Business Administration with a Marketing Management concentration, Japanese minor, 3.82 GPA, and AMA chapter presidency.",
    "details": [
      "Degree image shows conferral date: May 14, 2022.",
      "Concentration in Marketing Management and minor in Japanese Language & Culture.",
      "Served as President of the American Marketing Association chapter."
    ],
    "skills": [
      "Marketing Management",
      "Leadership",
      "Japanese Minor"
    ],
    "proof": "assets/photos/john-graduation-2022.webp",
    "proofAlt": "John Villanueva smiling in his cap and gown at his CSU East Bay graduation",
    "proofWidth": 900,
    "proofHeight": 1200,
    "proofCaption": "CSU East Bay graduation, 2022."
  },
  {
    "year": 2022,
    "lane": "leadership",
    "title": "American Marketing Association President",
    "org": "CSU East Bay",
    "type": "Leadership",
    "date": "January–May 2022",
    "body": "Served as chapter president of the American Marketing Association.",
    "details": [
      "Led the CSU East Bay chapter during the spring 2022 semester."
    ],
    "skills": [
      "Leadership",
      "Professional Organization",
      "Marketing Community"
    ]
  },
  {
    "year": 2022,
    "lane": "recognition",
    "title": "Smith Center Pitch Day Finalist",
    "org": "CSU East Bay",
    "type": "Award",
    "date": "2022",
    "body": "Reached the final round of Smith Center Pitch Day after presenting a business idea to judges.",
    "details": [
      "Finalist recognition through CSUEB Smith Center Pitch Day."
    ],
    "skills": [
      "Pitching",
      "Entrepreneurship",
      "Public Speaking"
    ]
  },
  {
    "year": 2022,
    "lane": "credentials",
    "title": "Leading with Finance",
    "org": "Harvard Business School Online",
    "type": "Certificate",
    "date": "2022",
    "body": "Completed Harvard Business School Online Leading with Finance, dated July 13, 2022.",
    "details": [
      "Certificate image shows date: July 13, 2022.",
      "Program provides an approach to principles and practice of finance."
    ],
    "skills": [
      "Finance",
      "Business Analysis",
      "Capital Thinking"
    ]
  },
  {
    "year": 2022,
    "lane": "credentials",
    "title": "Alternative Investments",
    "org": "Harvard Business School Online",
    "type": "Certificate",
    "date": "2022",
    "body": "Completed Harvard Business School Online Alternative Investments, dated July 13, 2022.",
    "details": [
      "Certificate image shows date: July 13, 2022.",
      "Focuses on assessing opportunities in alternative investments and portfolio diversification."
    ],
    "skills": [
      "Investments",
      "Portfolio Thinking",
      "Finance"
    ]
  },
  {
    "year": 2022,
    "lane": "credentials",
    "title": "Financial Accounting",
    "org": "Harvard Business School Online",
    "type": "Certificate",
    "date": "2022",
    "body": "Completed Harvard Business School Online Financial Accounting, dated July 20, 2022.",
    "details": [
      "Certificate image shows date: July 20, 2022.",
      "Focuses on building, interpreting, and analyzing financial statements."
    ],
    "skills": [
      "Accounting",
      "Financial Statements",
      "Analysis"
    ]
  },
  {
    "year": 2022,
    "lane": "credentials",
    "title": "Certificate of Specialization in Finance and Accounting",
    "org": "Harvard Business School Online",
    "type": "Specialization",
    "date": "2022",
    "body": "Earned Harvard Business School Online Certificate of Specialization in Finance and Accounting, dated August 1, 2022.",
    "details": [
      "Certificate image shows date: August 1, 2022.",
      "Awarded after successful completion of three courses in finance and accounting."
    ],
    "skills": [
      "Finance",
      "Accounting",
      "Specialization"
    ]
  },
  {
    "year": 2022,
    "lane": "business",
    "title": "Business Banking Development Associate",
    "org": "PNC Bank",
    "type": "Business Banking",
    "date": "August 2022–September 2023",
    "body": "Supported a team of business bankers in Texas, connected clients with banking specialists, and rotated through underwriting.",
    "details": [
      "The team served companies with $1 million to $5 million in annual revenue.",
      "Worked regularly with treasury management, merchant services and payments, healthcare banking, and commercial banking teams.",
      "Worked with Salesforce and coordinated lending, treasury and merchant-services referrals.",
      "Earned the PNC Certified Minority Business Advocate and Certified Women’s Business Advocate recognitions."
    ],
    "skills": [
      "Salesforce",
      "Credit & Lending",
      "Client Acquisition"
    ]
  },
  {
    "year": 2022,
    "lane": "recognition",
    "title": "PNC Certified Minority Business Advocate",
    "org": "PNC Bank",
    "type": "Recognition",
    "date": "November 2022",
    "body": "Earned PNC’s internal Minority Business Advocate recognition while working in business banking.",
    "details": [
      "Certification through PNC Bank.",
      "Studied some of the barriers and business needs that can affect minority-owned companies.",
      "Applied that context in conversations with business clients."
    ],
    "skills": [
      "Inclusive Banking",
      "Client Advocacy",
      "Community Business"
    ]
  },
  {
    "year": 2023,
    "lane": "competition",
    "title": "StarCraft II — Masters",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "Season 3 · 2023",
    "body": "Finally reached Masters in Season 3 after first making Gold back in 2011.",
    "details": [
      "The full progression was Gold in 2011, Platinum in 2013, Diamond in 2014, and Masters in 2023."
    ],
    "skills": [
      "Long-Term Progress",
      "Strategy",
      "Persistence"
    ]
  },
  {
    "year": 2023,
    "lane": "recognition",
    "title": "PNC Certified Women’s Business Advocate",
    "org": "PNC Bank",
    "type": "Recognition",
    "date": "February 2023",
    "body": "Earned PNC’s internal Women’s Business Advocate recognition while supporting business-banking clients.",
    "details": [
      "Recognition through PNC Bank.",
      "Studied business needs and barriers that can affect women-owned companies.",
      "Adds inclusive advocacy to business banking background."
    ],
    "skills": [
      "Business Advocacy",
      "Relationship Banking",
      "Inclusive Finance"
    ]
  },
  {
    "year": 2023,
    "lane": "projects",
    "title": "Founder",
    "org": "Assist GPT",
    "type": "AI / Startup",
    "date": "2023",
    "body": "Founded an innovation services firm helping small businesses use AI, automation systems, services, and custom chatbots.",
    "details": [
      "Built a founder identity around AI-enabled business support.",
      "Focus on automation systems and custom chatbot services.",
      "Pulled marketing, web, and small-business consulting into one experiment."
    ],
    "skills": [
      "AI Systems",
      "Chatbots",
      "Automation"
    ]
  },
  {
    "year": 2023,
    "lane": "projects",
    "title": "Lead Web Development Associate",
    "org": "3STEPS4WARD",
    "type": "Web / Marketing",
    "date": "2023",
    "body": "Applied web development and digital marketing across Google Ads, WordPress, GoDaddy, Webflow, Google Business tools, YouTube, BuzzSprout, Spotify, Monday.com, SEO, and more.",
    "details": [
      "Worked with a mission-driven marketing consulting group.",
      "Used WordPress, Webflow, Google Ads, Monday.com, and SEO tools.",
      "Worked directly with common web, advertising, and project-management tools."
    ],
    "skills": [
      "WordPress",
      "Webflow",
      "Google Ads",
      "SEO"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "ChatGPT Masterclass: A Complete ChatGPT Guide for Beginners",
    "org": "Udemy",
    "type": "AI Certificate",
    "date": "2023",
    "body": "Completed an introductory ChatGPT masterclass dated May 20, 2023.",
    "details": [
      "Instructor: Lance Junck.",
      "Certificate image shows date: May 20, 2023.",
      "Length shown: 8 total hours."
    ],
    "skills": [
      "ChatGPT",
      "Prompting",
      "AI Fundamentals"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "ChatGPT 101: Supercharge Your Work & Life",
    "org": "Udemy",
    "type": "AI Certificate",
    "date": "2023",
    "body": "Completed a practical ChatGPT productivity course dated May 21, 2023.",
    "details": [
      "Instructor: Sean Melis.",
      "Certificate image shows date: May 21, 2023.",
      "Length shown: 3 total hours."
    ],
    "skills": [
      "ChatGPT",
      "Productivity",
      "Prompting"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "ChatGPT Complete Guide: Learn Midjourney, ChatGPT 4 & More",
    "org": "Udemy",
    "type": "AI Certificate",
    "date": "2023",
    "body": "Completed a ChatGPT and Midjourney course dated May 23, 2023.",
    "details": [
      "Instructors shown: Julian Melanson, Benza Maman, Leap Year Learning.",
      "Certificate image shows date: May 23, 2023.",
      "Length shown: 11 total hours."
    ],
    "skills": [
      "Generative AI",
      "Midjourney",
      "ChatGPT 4"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "ChatGPT Marketing: Create Complete Campaigns with ChatGPT AI",
    "org": "Udemy",
    "type": "AI Marketing Certificate",
    "date": "2023",
    "body": "Completed a ChatGPT marketing campaign course dated June 22, 2023.",
    "details": [
      "Instructors shown: Diego Davila, 800,000+ Students, Backyard Courses.",
      "Certificate image shows date: June 22, 2023.",
      "Length shown: 5 total hours."
    ],
    "skills": [
      "AI Marketing",
      "Campaigns",
      "ChatGPT"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Facebook Ads & Facebook Marketing Mastery 2023",
    "org": "Udemy",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed Facebook Ads & Facebook Marketing Mastery, dated May 19, 2023.",
    "details": [
      "Instructor shown: Course Envy.",
      "Certificate image shows date: May 19, 2023.",
      "Length shown: 12.5 total hours."
    ],
    "skills": [
      "Facebook Ads",
      "Paid Social",
      "Marketing"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Learning to Write Marketing Copy",
    "org": "LinkedIn Learning",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed a marketing copywriting course dated May 19, 2023.",
    "details": [
      "Certificate image shows completion date/time: May 19, 2023 at 03:13PM UTC.",
      "Length shown: 1 hour 27 minutes."
    ],
    "skills": [
      "Copywriting",
      "Marketing",
      "Messaging"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Advance as a Digital Marketing Specialist",
    "org": "LinkedIn Learning",
    "type": "Marketing Learning Path",
    "date": "2023",
    "body": "Completed a LinkedIn Learning path for digital marketing specialist development, dated May 19, 2023.",
    "details": [
      "Certificate image shows completion date/time: May 19, 2023 at 01:02PM UTC.",
      "Top skill covered: Digital Marketing.",
      "Length shown: 9 hours 45 minutes."
    ],
    "skills": [
      "Digital Marketing",
      "Specialist Path",
      "Marketing"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Master Digital Marketing",
    "org": "LinkedIn Learning",
    "type": "Marketing Learning Path",
    "date": "2023",
    "body": "Completed the Master Digital Marketing learning path dated May 19, 2023.",
    "details": [
      "Certificate image shows completion date/time: May 19, 2023 at 04:08AM UTC.",
      "Top skills include Digital Marketing, Social Media Marketing, Social Media Advertising, SEO, and Content Marketing.",
      "Length shown: 9 hours 36 minutes."
    ],
    "skills": [
      "Digital Marketing",
      "SEO",
      "Content Marketing"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Finance Essentials for Small Business",
    "org": "LinkedIn Learning",
    "type": "Finance Certificate",
    "date": "2023",
    "body": "Completed a small-business finance course dated May 19, 2023.",
    "details": [
      "Certificate image shows completion date/time: May 19, 2023 at 01:26PM UTC.",
      "Length shown: 51 minutes."
    ],
    "skills": [
      "Small Business Finance",
      "Finance",
      "Business Literacy"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Digital Marketing Masterclass: Get Your First 1,000 Customers",
    "org": "Udemy",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed a customer acquisition marketing masterclass dated May 23, 2023.",
    "details": [
      "Instructor: Evan Kimbrell.",
      "Certificate image shows date: May 23, 2023.",
      "Length shown: 26 total hours."
    ],
    "skills": [
      "Customer Acquisition",
      "Marketing Strategy",
      "Digital Marketing"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "The Complete Digital Marketing Course - 12 Courses in 1",
    "org": "Udemy",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed a 12-in-1 digital marketing course dated May 26, 2023.",
    "details": [
      "Instructors include Rob Percival, Daragh Walsh, Codestars.",
      "Certificate image shows date: May 26, 2023.",
      "Length shown: 22.5 total hours."
    ],
    "skills": [
      "Digital Marketing",
      "Multi-Channel Marketing",
      "Marketing Stack"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Instagram Marketing 2023: Hashtags, Live, Stories, Ads & More",
    "org": "Udemy",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed an Instagram marketing course dated May 29, 2023.",
    "details": [
      "Instructor: Evan Kimbrell.",
      "Certificate image shows date: May 29, 2023.",
      "Length shown: 23 total hours."
    ],
    "skills": [
      "Instagram Marketing",
      "Social Media",
      "Ads"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Digital Marketing Masterclass - 23 Marketing Courses in 1",
    "org": "Udemy",
    "type": "Marketing Certificate",
    "date": "2023",
    "body": "Completed a 23-course digital marketing masterclass dated June 4, 2023.",
    "details": [
      "Instructors include Phil Ebiner, Diego Davila, Video School, Backyard Courses.",
      "Certificate image shows date: June 4, 2023.",
      "Length shown: 46.5 total hours."
    ],
    "skills": [
      "Digital Marketing",
      "Marketing Stack",
      "Campaigns"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Growing as a Marketing Manager",
    "org": "LinkedIn Learning",
    "type": "Marketing Learning Path",
    "date": "2023",
    "body": "Completed a marketing management learning path dated June 8, 2023.",
    "details": [
      "Certificate image shows completion date/time: June 8, 2023 at 05:00PM UTC.",
      "Top skills covered: Marketing Leadership and Marketing Management.",
      "Length shown: 4 hours 30 minutes."
    ],
    "skills": [
      "Marketing Leadership",
      "Marketing Management",
      "Leadership"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Essential New Skills in Marketing",
    "org": "LinkedIn Learning",
    "type": "Marketing Learning Path",
    "date": "2023",
    "body": "Completed a LinkedIn Learning path for new marketing skills dated June 9, 2023.",
    "details": [
      "Certificate image shows completion date/time: June 9, 2023 at 03:34PM UTC.",
      "Top skills include Marketing, Social Media Marketing, and Marketing Communications.",
      "Length shown: 3 hours 58 minutes."
    ],
    "skills": [
      "Marketing",
      "Social Media Marketing",
      "Marketing Communications"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Digital Marketing",
    "org": "Cornell University / eCornell",
    "type": "Certificate",
    "date": "2023",
    "body": "Completed Cornell University Digital Marketing certificate, dated August 22, 2023.",
    "details": [
      "Certificate image shows date: August 22, 2023.",
      "Issued through eCornell."
    ],
    "skills": [
      "Digital Marketing",
      "Cornell",
      "Marketing Strategy"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Leading Workplace Diversity",
    "org": "Rice University / RiceX",
    "type": "Leadership Certificate",
    "date": "2023",
    "body": "Completed RiceX Leading Workplace Diversity, issued October 2023.",
    "details": [
      "Certificate image shows issued date: October 2023.",
      "Professional Certificate through RiceX in collaboration with edX."
    ],
    "skills": [
      "Diversity",
      "Leadership",
      "Workplace Inclusion"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Storytelling for Aspiring Entrepreneurs",
    "org": "Davidson College / DavidsonX",
    "type": "Entrepreneurship Certificate",
    "date": "2023",
    "body": "Completed Storytelling for Aspiring Entrepreneurs, issued November 2023.",
    "details": [
      "Certificate image shows issued date: November 2023.",
      "Professional Certificate through DavidsonX in collaboration with edX."
    ],
    "skills": [
      "Storytelling",
      "Entrepreneurship",
      "Pitching"
    ]
  },
  {
    "year": 2023,
    "lane": "credentials",
    "title": "Innovation and Entrepreneurship",
    "org": "University System of Maryland / UMD & USMx",
    "type": "Entrepreneurship Certificate",
    "date": "2023",
    "body": "Completed Innovation and Entrepreneurship, issued November 2023.",
    "details": [
      "Certificate image shows issued date: November 2023.",
      "Professional Certificate through UMD and USMx in collaboration with edX."
    ],
    "skills": [
      "Innovation",
      "Entrepreneurship",
      "Venture Thinking"
    ]
  },
  {
    "year": 2023,
    "lane": "work",
    "title": "Retail Sales Advisor",
    "org": "Best Buy",
    "type": "Retail / Tech",
    "date": "2023–2024",
    "body": "Provided customer service, POS support, curbside pickup, returns/exchanges, and expertise in mobile, gaming, computers, and Alienware.",
    "details": [
      "Worked across Mobile, Gaming, Computers, and Alienware-related customer needs.",
      "Supported sales personnel and customer service workflows.",
      "Built more electronics and consumer tech fluency."
    ],
    "skills": [
      "Consumer Tech",
      "Customer Service",
      "POS"
    ]
  },
  {
    "year": 2024,
    "lane": "competition",
    "title": "Tekken 8 — Tenryu",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "2024",
    "body": "Reached Tenryu in Tekken 8 with Jack-8.",
    "details": [
      "The first major Tekken 8 ranked milestone before the later Season 3 Kunimitsu climb to Tekken King."
    ],
    "skills": [
      "Fundamentals",
      "Matchup Learning",
      "Competitive Progression"
    ]
  },
  {
    "year": 2024,
    "lane": "credentials",
    "title": "Leading in a Remote Environment",
    "org": "HarvardX",
    "type": "Leadership Certificate",
    "date": "2024",
    "body": "Completed Leading in a Remote Environment, issued January 2024.",
    "details": [
      "Certificate image shows issued date: January 2024.",
      "Professional Certificate through HarvardX in collaboration with edX."
    ],
    "skills": [
      "Remote Leadership",
      "Management",
      "Distributed Teams"
    ]
  },
  {
    "year": 2024,
    "lane": "work",
    "title": "Team Member",
    "org": "Kinder’s Meat & BBQ",
    "type": "Restaurant",
    "date": "2024",
    "body": "Prepared sandwiches and meal plates, bussed tables, prepped food, restocked supplies, and supported sanitation workflows.",
    "details": [
      "Supported restaurant operations and food service.",
      "Handled prepping, restocking, bussing, and cleaning duties.",
      "Reinforced service-work humility and operational stamina."
    ],
    "skills": [
      "Food Prep",
      "Restocking",
      "Sanitation"
    ]
  },
  {
    "year": 2024,
    "lane": "clinical",
    "title": "BSN Student",
    "org": "Nightingale College",
    "type": "Nursing Education",
    "date": "2024–present",
    "body": "Began Bachelor of Science in Nursing coursework at Nightingale College.",
    "details": [
      "GPA: 3.84."
    ],
    "skills": [
      "Clinical Judgment",
      "Patient-Centered Care",
      "SBAR"
    ]
  },
  {
    "year": 2024,
    "lane": "credentials",
    "title": "Fundamentals of Financial Analysis",
    "org": "Babson College / BabsonX",
    "type": "Finance Certificate",
    "date": "2024",
    "body": "Completed BabsonX Fundamentals of Financial Analysis, issued May 2024.",
    "details": [
      "Certificate image shows issued date: May 2024.",
      "Professional Certificate offered by BabsonX in collaboration with edX."
    ],
    "skills": [
      "Financial Analysis",
      "Finance",
      "Decision-Making"
    ]
  },
  {
    "year": 2024,
    "lane": "credentials",
    "title": "Leadership and Communication",
    "org": "HarvardX",
    "type": "Leadership Certificate",
    "date": "2024",
    "body": "Completed Leadership and Communication, issued May 2024.",
    "details": [
      "Certificate image shows issued date: May 2024.",
      "Professional Certificate through HarvardX in collaboration with edX."
    ],
    "skills": [
      "Leadership",
      "Communication",
      "Influence"
    ]
  },
  {
    "year": 2024,
    "lane": "credentials",
    "title": "Personal Finance",
    "org": "Indiana University / IUx",
    "type": "Finance Certificate",
    "date": "2024",
    "body": "Completed IUx Personal Finance, issued June 2024.",
    "details": [
      "Certificate image shows issued date: June 2024.",
      "Professional Certificate through IUx in collaboration with edX."
    ],
    "skills": [
      "Personal Finance",
      "Financial Literacy",
      "Money Management"
    ]
  },
  {
    "year": 2025,
    "lane": "competition",
    "title": "Marvel Rivals rank progression",
    "org": "Competitive ranked play",
    "type": "Competitive gaming",
    "date": "January–October 2025",
    "body": "Climbed from Gold in Season 1 to Platinum in Season 1.5, then reached Diamond in Season 4.5.",
    "details": [
      "Gold — Season 1, which began January 10, 2025.",
      "Platinum — Season 1.5, which began February 21, 2025.",
      "Diamond — Season 4.5, which began October 10, 2025."
    ],
    "skills": [
      "Team Play",
      "Adaptation",
      "Competitive Progression"
    ]
  },
  {
    "year": 2026,
    "lane": "work",
    "title": "Associate Banker",
    "org": "Retail banking · East Bay, California",
    "type": "Retail branch banking",
    "date": "November 2026–present",
    "body": "Helps customers with everyday banking at a retail branch and connects them with specialist colleagues.",
    "details": [
      "Interested in commercial credit for healthcare and tech companies, and in payments and fintech."
    ],
    "skills": [
      "Branch banking",
      "Client service"
    ]
  },
  {
    "year": 2026,
    "lane": "projects",
    "title": "Released Dino-Kart Racer 2: Fossil Rush",
    "org": "John-cade",
    "type": "Game development",
    "date": "December 2026",
    "body": "Published the public alpha 1.1 of my 3D sequel: eight racers, three laps around a prehistoric island, five power-ups, and an original soundtrack.",
    "details": [],
    "skills": []
  },
  {
    "year": 2026,
    "lane": "projects",
    "title": "Started The Siege of Manila: 1574",
    "org": "John-cade",
    "type": "Game development",
    "date": "November 2026",
    "body": "Began building The Siege of Manila: 1574, a browser survival game set during the 1574 siege of Manila.",
    "details": [],
    "skills": []
  },
  {
    "year": 2026,
    "lane": "competition",
    "title": "Tekken 8 — Tekken God",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "November 2026",
    "body": "Reached Tekken God in Season 3 with Kunimitsu, the next rank after Tekken King.",
    "details": [],
    "skills": [
      "Matchup Learning",
      "Execution",
      "Adaptation"
    ]
  },
  {
    "year": 2026,
    "lane": "competition",
    "title": "Pokémon Champions — Master Ball Tier",
    "org": "Ranked battles",
    "type": "Competitive gaming",
    "date": "November 2026",
    "body": "Reached Master Ball Tier in Pokémon Champions ranked battles.",
    "details": [],
    "skills": [
      "Team Building",
      "Prediction",
      "Adaptation"
    ]
  },
  {
    "year": 2026,
    "lane": "competition",
    "title": "Tekken 8 — Tekken King",
    "org": "Ranked ladder",
    "type": "Competitive gaming",
    "date": "September 2026",
    "body": "Reached Tekken King in Season 3 with Kunimitsu.",
    "details": [
      "The climb moved through the blue ranks before breaking into Tekken King.",
      "Kunimitsu is the primary character for the Season 3 run."
    ],
    "skills": [
      "Matchup Learning",
      "Execution",
      "Adaptation"
    ]
  },
  {
    "year": 2026,
    "lane": "competition",
    "title": "Marvel Rivals — Grandmaster",
    "org": "Competitive ranked play",
    "type": "Competitive gaming",
    "date": "August 2026",
    "body": "Reached Grandmaster after a sustained support climb, turning the earlier Gold-to-Diamond progression into a completed top-rank milestone.",
    "details": [
      "Reached Grandmaster in August 2026 after climbing through Diamond.",
      "Support remained the primary role, with Rocket Raccoon among the long-term mains."
    ],
    "skills": [
      "Team Play",
      "Adaptation",
      "Competitive Progression"
    ]
  },
  {
    "year": 2026,
    "lane": "projects",
    "title": "Browser project library reaches 23 experiences",
    "org": "johnfvillanueva.com/play",
    "type": "Project milestone",
    "date": "2026",
    "body": "Expanded the site to 23 playable browser experiences, including a kart racer, nursing pharmacology practice, math practice, and language quizzes.",
    "details": [
      "The pharmacology tools include multiple routes and answer rationales.",
      "Language practice includes Japanese, Spanish, and Filipino/Tagalog."
    ],
    "skills": [
      "JavaScript",
      "Learning Design",
      "Testing"
    ],
    "link": "#play",
    "linkLabel": "Open the Play Hub"
  },
  {
    "year": 2026,
    "lane": "work",
    "title": "Certified Nursing Assistant",
    "org": "Rosewood Post Acute · Pleasant Hill, California",
    "type": "Healthcare",
    "date": "February–September 2026",
    "body": "Worked as a certified nursing assistant in long-term and sub-acute care while in nursing school.",
    "details": [],
    "skills": []
  },
  {
    "year": 2026,
    "lane": "leadership",
    "title": "Sigma Theta Tau induction",
    "org": "Sigma Theta Tau International Honor Society of Nursing",
    "type": "Academic honor",
    "date": "August 2026",
    "body": "Inducted into the international nursing honor society while completing the BSN program.",
    "details": [],
    "skills": [
      "Nursing Scholarship",
      "Academic Achievement"
    ]
  },
  {
    "year": 2026,
    "lane": "credentials",
    "title": "California CNA certification",
    "org": "California Department of Public Health",
    "type": "Credential earned",
    "date": "January 2026",
    "body": "Earned California CNA certification after completing the required examinations.",
    "details": [],
    "skills": [
      "Patient Care",
      "Safety",
      "State Certification"
    ]
  },
  {
    "year": 2026,
    "lane": "credentials",
    "title": "AHA Basic Life Support Provider",
    "org": "American Heart Association",
    "type": "Training record",
    "date": "Renewed October 2026",
    "body": "Holds American Heart Association Basic Life Support provider status, renewed in October 2026.",
    "details": [],
    "skills": [
      "BLS",
      "CPR",
      "Emergency Response"
    ]
  },
  {
    "year": 2026,
    "lane": "credentials",
    "title": "ACLS and PALS certification; Basic EKG training",
    "org": "California BRN-approved continuing-education provider",
    "type": "Completed training",
    "date": "August 2026",
    "body": "Completed Basic EKG Interpretation and earned current ACLS and PALS provider status in August 2026.",
    "details": [
      "ACLS and PALS completed August 12, 2026."
    ],
    "skills": [
      "Advanced Life Support",
      "Pediatric Response",
      "Rhythm Interpretation"
    ]
  }
];
  /* ---------------------------------------------- "Ride the line" interactive timeline */
  const root = page.querySelector('[data-archive]');
  if (!root) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LINES = [
    { key: 'career', label: 'Career', color: '#e0654c',
      match: (e) => ['work', 'business'].includes(e.lane) || (e.lane === 'clinical' && e.title !== 'BSN Student') },
    { key: 'education', label: 'Education', color: '#4fb8cc', match: (e) => e.lane === 'education' || e.title === 'BSN Student' },
    { key: 'credentials', label: 'Certificates', color: '#e8a84c', match: (e) => e.lane === 'credentials' },
    { key: 'honors', label: 'Leadership & honors', color: '#d27fc0', match: (e) => ['leadership', 'recognition'].includes(e.lane) },
    { key: 'community', label: 'Community & culture', color: '#6cc68f', match: (e) => e.lane === 'culture' },
    { key: 'projects', label: 'Projects', color: '#6f9bff', match: (e) => e.lane === 'projects' },
    { key: 'gaming', label: 'Gaming', color: '#ad8cff', match: (e) => e.lane === 'competition' },
  ];
  const CHAPTERS = [
    [2010, 'High school'], [2015, 'Honors years'], [2016, 'First business'], [2020, 'CSU East Bay'],
    [2022, 'Banking in Houston'], [2024, 'Certificates'], [2026, 'Back to banking'],
  ];

  events.forEach((event) => {
    const line = LINES.find((l) => l.match(event)) || LINES[0];
    event.line = line.key;
  });
  const firstYear = Math.min(...events.map((e) => e.year));
  const lastYear = Math.max(...events.map((e) => e.year));
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const lineByKey = Object.fromEntries(LINES.map((l) => [l.key, l]));
  const on = new Set(LINES.map((l) => l.key));
  let year = lastYear;
  let picked = '';
  let rideTimer = null;

  const esc = (v = '') => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const NAMED = /harvard|cornell|babson|indiana|rice|\brit\b|davidson|maryland|wisconsin|stanford|berkeley|pnc|csu east bay|los medanos|nightingale/i;
  const stopsFor = (y, key) => events
    .filter((e) => e.year === y && e.line === key)
    .map((e, i) => ({ e, i, w: NAMED.test(`${e.org} ${e.title}`) ? 0 : 1 }))
    .sort((a, b) => a.w - b.w || a.i - b.i)
    .map((x) => x.e);
  const cssNum = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;

  const map = root.querySelector('[data-ll-map]');
  const scroller = root.querySelector('[data-ll-scroll]');
  const canvas = root.querySelector('[data-ll-canvas]');
  const legend = root.querySelector('[data-ll-legend]');
  const chapters = root.querySelector('[data-ll-chapters]');
  const groups = root.querySelector('[data-ll-groups]');
  const bigYear = root.querySelector('[data-ll-year]');
  const sub = root.querySelector('[data-ll-sub]');
  const status = root.querySelector('[data-ll-status]');
  const rideBtn = root.querySelector('[data-ll-ride]');

  /* legend chips double as line toggles */
  legend.innerHTML = LINES.map((l) => {
    const n = events.filter((e) => e.line === l.key).length;
    return `<button class="ll-chip" type="button" aria-pressed="true" data-line="${l.key}" style="--c:${l.color}">${esc(l.label)} <span class="n">${n}</span></button>`;
  }).join('');
  chapters.insertAdjacentHTML('beforeend', CHAPTERS
    .filter(([y]) => y >= firstYear && y <= lastYear)
    .map(([y, name]) => `<button type="button" data-chapter="${y}">${esc(name)} · ${y}</button>`).join(''));

  /* draw the map */
  let col = 0, row = 0;
  const LEFT = 170;
  const xOf = (y) => LEFT + (y - firstYear) * col + col / 2;
  const yOf = (i) => 64 + i * row;
  function draw() {
    col = cssNum('--ll-col'); row = cssNum('--ll-row');
    canvas.style.setProperty('--cols', years.length);
    canvas.style.setProperty('--rows', LINES.length);
    let html = `<div class="ll-labels">${LINES.map((l, i) => `<span class="ll-label" data-label="${l.key}" style="--c:${l.color};top:${yOf(i)}px">${esc(l.label)}</span>`).join('')}</div>`;
    html += `<div class="ll-band" data-ll-band style="left:${xOf(year) - col / 2}px"></div>`;
    html += `<div class="ll-train" data-ll-train style="left:${xOf(year) - col / 2}px"><span>${year}</span></div>`;
    LINES.forEach((l, i) => {
      const ys = [...new Set(events.filter((e) => e.line === l.key).map((e) => e.year))].sort((a, b) => a - b);
      if (!ys.length) return;
      const x1 = xOf(ys[0]) - 24, x2 = xOf(ys[ys.length - 1]) + 24;
      html += `<div class="ll-track" data-track="${l.key}" style="--c:${l.color};left:${x1}px;width:${x2 - x1}px;top:${yOf(i)}px;transition-delay:${i * 0.08}s;--bd:${(i * 0.9).toFixed(1)}s"></div>`;
      ys.forEach((y, k) => {
        const n = stopsFor(y, l.key).length;
        html += `<button class="ll-station${n > 1 ? ' is-multi' : ''}" type="button" data-station="${l.key}" data-year="${y}" style="--c:${l.color};left:${xOf(y)}px;top:${yOf(i)}px;--d:${(0.5 + i * 0.08 + k * 0.03).toFixed(2)}s" aria-label="${esc(l.label)}, ${y}: ${n} ${n === 1 ? 'stop' : 'stops'}">${n > 1 ? `<span class="ct">${n}</span>` : ''}</button>`;
      });
    });
    html += `<div class="ll-axis">${years.map((y) => {
      const n = events.filter((e) => e.year === y).length;
      return `<button class="ll-year" type="button" data-axis-year="${y}" aria-pressed="false" style="left:${xOf(y) - col / 2}px">${y}<small>${n ? `${n} stop${n === 1 ? '' : 's'}` : 'quiet'}</small></button>`;
    }).join('')}</div>`;
    html += `<span class="ll-hint" data-ll-hint>drag to explore →</span>`;
    canvas.innerHTML = html;
    applyToggles();
    paint(false);
  }

  function applyToggles() {
    LINES.forEach((l) => {
      const off = !on.has(l.key);
      canvas.querySelector(`[data-track="${l.key}"]`)?.classList.toggle('is-off', off);
      canvas.querySelector(`[data-label="${l.key}"]`)?.classList.toggle('is-off', off);
      canvas.querySelectorAll(`[data-station="${l.key}"]`).forEach((s) => s.classList.toggle('is-off', off));
      legend.querySelector(`[data-line="${l.key}"]`).setAttribute('aria-pressed', String(!off));
    });
  }

  function centerOn(y, smooth = true) {
    const target = xOf(y) - scroller.clientWidth / 2 + 60;
    scroller.scrollTo({ left: Math.max(0, target), behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
  }

  function paint(scroll = true) {
    const band = canvas.querySelector('[data-ll-band]');
    const train = canvas.querySelector('[data-ll-train]');
    if (band) band.style.left = `${xOf(year) - col / 2}px`;
    if (train) { train.style.left = `${xOf(year) - col / 2}px`; train.querySelector('span').textContent = year; }
    canvas.querySelectorAll('[data-axis-year]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.axisYear) === year)));
    canvas.querySelectorAll('[data-station]').forEach((s) => {
      const same = Number(s.dataset.year) === year;
      s.classList.toggle('is-year', same);
      s.classList.toggle('is-picked', same && s.dataset.station === picked);
    });
    chapters.querySelectorAll('[data-chapter]').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.chapter) === year)));
    renderPanel();
    if (scroll) centerOn(year);
  }

  function renderPanel() {
    const visible = LINES.filter((l) => on.has(l.key)).map((l) => ({ l, stops: stopsFor(year, l.key) })).filter((g) => g.stops.length);
    const total = visible.reduce((n, g) => n + g.stops.length, 0);
    bigYear.textContent = year;
    sub.textContent = total ? `${total} ${total === 1 ? 'stop' : 'stops'} on ${visible.length} ${visible.length === 1 ? 'line' : 'lines'}` : 'A quiet year on the lines you have switched on.';
    status.textContent = `${year}: ${sub.textContent}`;
    const NOTE = /image shows|length shown|instructor|top skills? |certificate image|degree image|shows conferral/i;
    const CAP = 5;
    let i = 0;
    const stopHtml = (e, hidden) => {
      const details = (e.details || []).filter((d) => !NOTE.test(d));
      return `
          <li class="ll-stop"${hidden ? ' hidden' : ''} style="--i:${Math.min(i++, 8)}">
            <time>${esc(e.date)}</time>
            <strong>${esc(e.title)}</strong>
            <span class="org">${esc(e.org)}</span>
            ${e.body ? `<p>${esc(e.body)}</p>` : ''}
            ${details.length ? `<ul>${details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          </li>`;
    };
    groups.innerHTML = visible.length ? visible.map(({ l, stops }) => `
      <section class="ll-group${l.key === picked ? ' is-picked' : ''}" style="--c:${l.color}" data-group="${l.key}">
        <h3>${esc(l.label)} <span class="ll-count">${stops.length}</span></h3>
        <ol class="ll-stops">${stops.map((e, k) => stopHtml(e, k >= CAP)).join('')}</ol>
        ${stops.length > CAP ? `<button class="ll-more" type="button" data-ll-more>Show all ${stops.length}</button>` : ''}
      </section>`).join('') : '<p class="ll-quiet">Nothing on the map this year. Try another station, or switch more lines back on.</p>';
  }

  function go(y, { line = '', scroll = true } = {}) {
    year = Math.min(lastYear, Math.max(firstYear, y));
    picked = line;
    paint(scroll);
  }
  const step = (d) => { stopRide(); go(year + d); };

  function stopRide() {
    if (rideTimer) clearInterval(rideTimer);
    rideTimer = null;
    rideBtn.setAttribute('aria-pressed', 'false');
    rideBtn.textContent = '▶ Ride the line';
  }
  function startRide() {
    if (year >= lastYear) go(firstYear);
    rideBtn.setAttribute('aria-pressed', 'true');
    rideBtn.textContent = '❚❚ Pause';
    rideTimer = setInterval(() => {
      if (year >= lastYear) { stopRide(); return; }
      go(year + 1);
    }, reducedMotion ? 2600 : 1900);
  }

  root.addEventListener('click', (event) => {
    const t = event.target.closest('button');
    if (!t || !root.contains(t)) return;
    if (t.matches('[data-ll-more]')) {
      t.closest('.ll-group').querySelectorAll('.ll-stop[hidden]').forEach((li) => { li.hidden = false; li.style.setProperty('--i', 0); });
      t.remove();
      return;
    }
    if (t.matches('[data-ll-ride]')) { rideTimer ? stopRide() : startRide(); return; }
    if (t.matches('[data-ll-prev]')) { step(-1); return; }
    if (t.matches('[data-ll-next]')) { step(1); return; }
    if (t.dataset.chapter) { stopRide(); go(Number(t.dataset.chapter)); return; }
    if (t.dataset.axisYear) { stopRide(); go(Number(t.dataset.axisYear)); return; }
    if (t.dataset.station) {
      stopRide();
      go(Number(t.dataset.year), { line: t.dataset.station });
      groups.querySelector(`[data-group="${t.dataset.station}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    if (t.dataset.line) {
      const key = t.dataset.line;
      if (on.has(key) && on.size > 1) on.delete(key); else on.add(key);
      applyToggles();
      renderPanel();
    }
  });
  scroller.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  });
  /* drag to pan */
  let drag = null;
  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    drag = { x: e.clientX, left: scroller.scrollLeft };
    scroller.setPointerCapture(e.pointerId);
    scroller.style.cursor = 'grabbing';
  });
  scroller.addEventListener('pointermove', (e) => { if (drag) scroller.scrollLeft = drag.left - (e.clientX - drag.x); });
  const endDrag = () => { drag = null; scroller.style.cursor = ''; };
  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('scroll', () => {
    const hint = canvas.querySelector('[data-ll-hint]');
    if (!hint) return;
    const atEnd = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 8;
    hint.textContent = atEnd ? '← drag to explore' : 'drag to explore →';
    hint.style.right = `${Math.max(14, scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft + 14)}px`;
  }, { passive: true });
  scroller.addEventListener('pointercancel', endDrag);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRide(); });
  window.addEventListener('previewroute', () => { if (!page.classList.contains('is-current')) stopRide(); });
  let lastCol = 0;
  window.addEventListener('resize', () => {
    if (cssNum('--ll-col') !== lastCol) { lastCol = cssNum('--ll-col'); draw(); map.classList.add('is-drawn'); centerOn(year, false); }
  });

  /* ---------------- the timestream: slow, glowing strands drifting through time behind the lines */
  const stream = root.querySelector('[data-ll-stream]');
  const sctx = stream && stream.getContext ? stream.getContext('2d') : null;
  const STRANDS = [
    [0.10, 14, 0.0042, 0.22, 0.0, 268], [0.20, 22, 0.0031, 0.17, 1.9, 22], [0.31, 12, 0.0055, 0.28, 3.1, 192],
    [0.42, 26, 0.0027, 0.14, 4.4, 300], [0.52, 16, 0.0047, 0.24, 5.2, 252], [0.63, 20, 0.0036, 0.19, 0.7, 335],
    [0.74, 13, 0.0051, 0.26, 2.6, 205], [0.84, 24, 0.0029, 0.16, 3.8, 280], [0.93, 15, 0.0044, 0.21, 6.0, 18],
  ].map(([y, amp, k, sp, ph, hue], i) => ({ y, amp, k, sp, ph, hue, w: 1 + (i % 3) * 0.55 }));
  const motes = Array.from({ length: 70 }, (_, i) => ({ s: i % STRANDS.length, x: (i * 137.5) % 1, v: 0.018 + ((i * 29) % 11) * 0.004, r: 0.8 + ((i * 7) % 5) * 0.35 }));
  let SW = 0, SH = 0, rafId = 0, lastT = 0, visible = true;
  const strandY = (st, x, time, off) =>
    SH * st.y + st.amp * Math.sin((x + off) * st.k + time * st.sp + st.ph) + st.amp * 0.45 * Math.sin((x + off) * st.k * 2.3 - time * st.sp * 0.7 + st.ph * 1.3);
  function sizeStream() {
    if (!sctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    SW = map.clientWidth; SH = map.clientHeight;
    stream.width = Math.round(SW * dpr); stream.height = Math.round(SH * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawStream(t) {
    if (!sctx || !SW) return;
    const time = t / 1000;
    const dt = lastT ? Math.min(0.05, time - lastT) : 0;
    lastT = time;
    const off = scroller.scrollLeft * 0.35;
    sctx.clearRect(0, 0, SW, SH);
    sctx.globalCompositeOperation = 'lighter';
    STRANDS.forEach((st, i) => {
      const breathe = 0.65 + 0.35 * Math.sin(time * 0.5 + st.ph);
      for (const [width, alpha] of [[st.w * 8, 0.04], [st.w * 1.2, 0.26]]) {
        sctx.beginPath();
        for (let x = -20; x <= SW + 20; x += 14) {
          const y = strandY(st, x, time, off);
          x === -20 ? sctx.moveTo(x, y) : sctx.lineTo(x, y);
        }
        sctx.strokeStyle = `hsla(${st.hue + Math.sin(time * 0.2 + i) * 12}, 85%, 66%, ${alpha * breathe})`;
        sctx.lineWidth = width;
        sctx.stroke();
      }
    });
    motes.forEach((m) => {
      m.x += m.v * dt;
      if (m.x > 1.05) m.x = -0.05;
      const st = STRANDS[m.s];
      const x = m.x * SW, y = strandY(st, x, time, off);
      const g = sctx.createRadialGradient(x, y, 0, x, y, m.r * 5);
      g.addColorStop(0, `hsla(${st.hue}, 95%, 80%, 0.55)`);
      g.addColorStop(1, `hsla(${st.hue}, 95%, 70%, 0)`);
      sctx.fillStyle = g;
      sctx.beginPath(); sctx.arc(x, y, m.r * 5, 0, Math.PI * 2); sctx.fill();
    });
    sctx.globalCompositeOperation = 'source-over';
  }
  function loop(t) {
    drawStream(t);
    rafId = visible && !document.hidden && page.classList.contains('is-current') ? requestAnimationFrame(loop) : 0;
  }
  function wake() { if (!rafId && !reducedMotion && sctx) { lastT = 0; rafId = requestAnimationFrame(loop); } }
  sizeStream();
  if (reducedMotion) drawStream(4000);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries.some((x) => x.isIntersecting); if (visible) wake(); }).observe(map);
  }
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('previewroute', wake);
  window.addEventListener('resize', () => { sizeStream(); if (reducedMotion) drawStream(4000); });
  scroller.addEventListener('scroll', () => { if (reducedMotion) drawStream(4000); }, { passive: true });
  wake();

  draw();
  sizeStream();
  lastCol = col;
  centerOn(year, false);
  const reveal = () => requestAnimationFrame(() => map.classList.add('is-drawn'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { reveal(); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(map);
  } else {
    reveal();
  }
}


/* ---------------------------------------------------- multi-page boot (replaces the preview's hash router) */
(() => {
  const page = document.querySelector('.preview-page');
  if (!page) return;
  page.classList.add('is-current');
  document.body.classList.add('preview-ready');
  mountPortfolioPage(page);
  if (page.id === 'timeline') mountArchive(page);
  window.dispatchEvent(new Event('previewroute'));
})();

/* ---------------------------------------------------- contact form (Formspree) */
(() => {
  const form = document.querySelector('form.contact-form');
  if (!form) return;
  const endpoint = form.getAttribute('action') || '';
  const status = form.querySelector('[data-form-status]');
  const button = form.querySelector('[data-form-submit]');
  const topic = form.querySelector('select[name="topic"]');
  const subject = form.querySelector('[data-form-subject]');
  const say = (text, state = '') => { if (status) { status.textContent = text; status.dataset.state = state; } };
  if (topic && subject) topic.addEventListener('change', () => { subject.value = `Website message — ${topic.value}`; });
  if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9_-]+$/.test(endpoint)) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (button) { button.disabled = true; button.dataset.label = button.textContent; button.textContent = 'Sending…'; }
    say('Sending your message…');
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('The message could not be sent. Please try again in a moment.');
      form.reset();
      say('Message sent. Thank you, and I’ll reply by email when I can.', 'success');
    } catch (error) {
      say(error.message || 'The message could not be sent. Please try again in a moment.', 'error');
    } finally {
      if (button) { button.disabled = false; button.textContent = button.dataset.label || 'Send message'; }
      status?.focus({ preventScroll: true });
    }
  });
})();
