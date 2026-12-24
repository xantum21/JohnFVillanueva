// Album player, shared by /play/chasing-tomorrow/ and /play/ekkyo/. Plays the MP3s in the
// page's own audio/ folder and follows the lyric times in its songs.json. A song can carry an
// English title in "en", and a lyric line an English translation after its text.
(async () => {
  'use strict';
  const $ = id => document.getElementById(id);
  const audio = $('audio');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 760px)');
  const SAVED = document.body.dataset.album || 'chasingTomorrow';
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const markJapanese = node => {
    if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(node.textContent)) node.lang = 'ja';
    return node;
  };
  const fullTitle = song => (song.en ? `${song.title} (${song.en})` : song.title);
  // A title, with its English name beneath when there is one.
  const titleNodes = song => [markJapanese(el('span', 'title-main', song.title)), ...(song.en ? [el('span', 'title-en', song.en)] : [])];
  const icon = name => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  };
  const setIcon = (button, name) => button.querySelector('use').setAttribute('href', '#i-' + name);

  let album;
  try {
    const response = await fetch('songs.json');
    if (!response.ok) throw new Error(response.status);
    album = await response.json();
  } catch {
    $('notice').textContent = 'The songs couldn’t load. Refresh the page, or use the Suno link below.';
    $('play-album').disabled = true;
    return;
  }

  const songs = album.chapters.flatMap(chapter => chapter.songs.map(song => ({ ...song, chapter })));
  const rows = [];
  let current = -1;      // song in the player
  let shown = -1;        // song in the lyrics view
  let lineNodes = [];
  let activeLine = -1;
  let following = true;  // lyrics scroll with the song until the reader scrolls away
  let seeking = false;

  /* ---------- scenery ---------- */
  function loadScene(name) {
    const picture = document.querySelector(`.scenes picture[data-scene="${name}"]`);
    if (!picture || picture.querySelector('img')) return;
    const source = el('source');
    source.media = '(max-width: 760px)';
    source.srcset = `art/${name}-phone.webp`;
    const img = new Image();
    img.alt = '';
    img.onload = () => picture.classList.add('ready');
    picture.append(source, img);
    img.src = `art/${name}.webp`;
  }
  function setScene(name) {
    loadScene(name);
    document.body.dataset.scene = name;
  }
  // Petals stay in the outer margins, where the scenery shows.
  for (let i = 0; i < 14; i++) {
    const petal = el('i');
    const side = Math.random() * 20;
    petal.style.cssText = `--x:${i % 2 ? side : 78 + side}%;--s:${9 + Math.random() * 9}px;--d:${15 + Math.random() * 14}s;--w:${-Math.random() * 28}s`;
    document.querySelector('.petals').append(petal);
  }

  /* ---------- page ---------- */
  const total = songs.reduce((sum, song) => sum + song.seconds, 0);
  $('facts').textContent = `${songs.length} songs, ${Math.round(total / 60)} minutes`;
  for (const chapter of album.chapters) {
    const link = el('a');
    link.append(...titleNodes(chapter));
    link.href = '#' + chapter.id;
    $('chapters-nav').append(link);

    const section = el('section', 'chapter');
    section.id = chapter.id;
    const heading = el('h2');
    heading.append(...titleNodes(chapter));
    heading.id = chapter.id + '-title';
    section.setAttribute('aria-labelledby', heading.id);
    const list = el('ol', 'songs');
    for (const song of chapter.songs) {
      const i = rows.length;
      const row = el('li', 'song');
      const play = el('button', 'song-play');
      play.type = 'button';
      const mark = el('span', 'song-mark');
      mark.append(el('span', '', i + 1), icon('play'));
      const title = el('span', 'song-title');
      title.append(...titleNodes(song));
      if (song.blend) title.append(el('span', 'song-blend', song.blend));
      play.append(mark, title, el('span', 'song-time', clock(song.seconds)));
      play.addEventListener('click', () => (i === current ? togglePlay() : playSong(i)));
      const read = el('button', 'song-lyrics', 'Lyrics');
      read.type = 'button';
      read.setAttribute('aria-label', 'Lyrics for ' + fullTitle(song));
      read.addEventListener('click', () => openLyrics(i));
      row.append(play, read);
      list.append(row);
      rows.push(row);
    }
    section.append(heading, el('p', '', chapter.line), list);
    $('chapters').append(section);
  }
  $('notice').hidden = true;

  // The part being read sets the time of day in the scenery.
  let inView = '';
  function onScroll() {
    let chapter = album.chapters[0];
    for (const c of album.chapters) {
      if ($(c.id).getBoundingClientRect().top < innerHeight * .45) chapter = c;
    }
    if (chapter.id === inView) return;
    inView = chapter.id;
    for (const link of $('chapters-nav').children) {
      if (link.hash === '#' + chapter.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (!$('lyrics').open) setScene(chapter.scene);
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  addEventListener('load', () => album.chapters.forEach(c => loadScene(c.scene)), { once: true });
  if (document.readyState === 'complete') album.chapters.forEach(c => loadScene(c.scene));

  /* ---------- playing ---------- */
  function save() {
    if (current < 0) return;
    try { localStorage.setItem(SAVED, JSON.stringify({ file: songs[current].file, at: Math.floor(audio.currentTime) })); } catch { /* storage is off */ }
  }

  function start() {
    audio.play().catch(error => {
      if (error.name !== 'AbortError') paint();
    });
  }

  function playSong(i, at = 0) {
    const followLyrics = $('lyrics').open && shown === current;
    current = i;
    const song = songs[i];
    audio.src = 'audio/' + song.file;
    if (at) audio.addEventListener('loadedmetadata', () => { audio.currentTime = at; }, { once: true });
    $('player').hidden = false;
    $('lyrics').classList.remove('no-player');
    $('resume').hidden = true;
    $('now-title').textContent = fullTitle(song);
    $('now-line').textContent = album.artist;
    $('prev').disabled = i === 0;
    $('next').disabled = i === songs.length - 1;
    rows.forEach((row, n) => {
      row.classList.toggle('current', n === i);
      if (n === i) row.firstChild.setAttribute('aria-current', 'true');
      else row.firstChild.removeAttribute('aria-current');
    });
    labelSong();
    if (followLyrics) showLyrics(i);
    setScene(song.chapter.scene);
    if ('mediaSession' in navigator && 'MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: fullTitle(song), artist: album.artist, album: album.title,
        artwork: [{ src: new URL('art/cover-512.jpg', location.href).href, sizes: '512x512', type: 'image/jpeg' }]
      });
    }
    activeLine = -1;
    start();
    paint();
    tick();
  }

  function togglePlay() {
    if (current < 0) playSong(0);
    else if (audio.paused) start();
    else audio.pause();
  }

  function paint() {
    const playing = current >= 0 && !audio.paused;
    setIcon($('toggle'), playing ? 'pause' : 'play');
    $('toggle').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    setIcon($('play-album'), playing ? 'pause' : 'play');
    $('play-album').querySelector('span').textContent = playing ? 'Pause' : current >= 0 ? 'Keep playing' : 'Play the album';
    rows.forEach((row, i) => {
      const button = row.firstChild;
      const on = playing && i === current;
      setIcon(button, on ? 'pause' : 'play');
      button.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${fullTitle(songs[i])}, ${clock(songs[i].seconds)}`);
    });
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : current < 0 ? 'none' : 'paused';
    paintLyricsButtons();
  }

  function tick() {
    if (current < 0) return;
    const song = songs[current];
    const length = Number.isFinite(audio.duration) ? audio.duration : song.seconds;
    const at = seeking ? Number($('seek').value) : audio.currentTime;
    $('seek').max = length;
    if (!seeking) $('seek').value = at;
    $('seek').style.setProperty('--p', at / length * 100 + '%');
    $('seek').setAttribute('aria-valuetext', `${clock(at)} of ${clock(length)}`);
    $('time').textContent = `${clock(at)} / ${clock(length)}`;

    const lines = song.lyrics.flat();
    let n = lines.length - 1;
    while (n >= 0 && lines[n][0] > at) n--;
    if (n === activeLine) return;
    activeLine = n;
    $('now-line').textContent = n >= 0 ? lines[n][1] : album.artist;
    markLine();
  }

  audio.addEventListener('timeupdate', tick);
  audio.addEventListener('seeked', tick);
  audio.addEventListener('loadedmetadata', tick);
  audio.addEventListener('play', paint);
  audio.addEventListener('pause', () => { paint(); save(); });
  audio.addEventListener('ended', () => {
    if (current < songs.length - 1) playSong(current + 1);
  });
  audio.addEventListener('error', () => {
    if (current >= 0) $('now-line').textContent = 'This song couldn’t load. Try it again.';
  });
  // timeupdate fires about four times a second; this keeps lyric changes tight.
  setInterval(() => { if (!audio.paused && !document.hidden) tick(); }, 100);
  setInterval(() => { if (!audio.paused) save(); }, 5000);
  addEventListener('pagehide', save);

  $('seek').addEventListener('input', () => { seeking = true; tick(); });
  $('seek').addEventListener('change', () => { audio.currentTime = Number($('seek').value); seeking = false; following = true; tick(); });
  $('toggle').addEventListener('click', togglePlay);
  $('play-album').addEventListener('click', togglePlay);
  const back = () => {
    if (audio.currentTime > 4 || current === 0) audio.currentTime = 0;
    else playSong(current - 1);
  };
  const forward = () => { if (current < songs.length - 1) playSong(current + 1); };
  $('prev').addEventListener('click', back);
  $('next').addEventListener('click', forward);
  // On a phone the song in the bar opens its lyrics; on wider screens, where the bar has a
  // Lyrics button, it finds the song in the list.
  function labelSong() {
    if (current < 0) return;
    const title = fullTitle(songs[current]);
    $('player-song').setAttribute('aria-label', phone.matches ? `${title}, show lyrics` : `${title}, show in the track list`);
  }
  phone.addEventListener('change', labelSong);
  $('player-song').addEventListener('click', () => {
    if (phone.matches) { openLyrics(current); return; }
    closeLyrics();
    rows[current].scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  if ('mediaSession' in navigator) {
    const actions = { play: start, pause: () => audio.pause(), previoustrack: back, nexttrack: forward,
      seekto: d => { audio.currentTime = d.seekTime; } };
    for (const [name, run] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(name, run); } catch { /* not supported here */ }
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(SAVED));
    const i = songs.findIndex(song => song.file === saved?.file);
    if (i >= 0 && (i > 0 || saved.at > 5)) {
      $('resume').textContent = `Continue ${songs[i].en || songs[i].title}`;
      $('resume').hidden = false;
      $('resume').addEventListener('click', () => playSong(i, saved.at));
    }
  } catch { /* nothing saved */ }

  /* ---------- lyrics ---------- */
  function showLyrics(i) {
    shown = i;
    following = true;
    const song = songs[i];
    $('lyrics-title').replaceChildren(...titleNodes(song));
    lineNodes = [];
    $('lyrics-scroll').replaceChildren(...song.lyrics.map(verse => {
      const block = el('div', 'verse');
      for (const [at, text, english] of verse) {
        const line = el('button', 'lyric');
        line.type = 'button';
        line.append(markJapanese(el('span', '', text)));
        if (english) line.append(el('span', 'lyric-en', english));
        line.title = 'Play from here';
        line.addEventListener('click', () => {
          following = true;
          if (current === i) { audio.currentTime = at; start(); tick(); }
          else playSong(i, at);
        });
        lineNodes.push(line);
        block.append(line);
      }
      return block;
    }));
    $('lyrics-scroll').scrollTop = 0;
    setScene(song.chapter.scene);
    markLine(true);
    paintLyricsButtons();
  }

  function markLine(jump = false) {
    if (!$('lyrics').open) return;
    const live = shown === current && current >= 0;
    $('lyrics-scroll').classList.toggle('live', live);
    lineNodes.forEach((node, n) => {
      node.classList.toggle('sung', live && n < activeLine);
      node.classList.toggle('now', live && n === activeLine);
      if (live && n === activeLine) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    });
    $('follow').hidden = !live || following;
    const node = live && following && lineNodes[activeLine];
    if (node) {
      const box = $('lyrics-scroll');
      const top = node.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      box.scrollTo({ top: top - box.clientHeight * .36, behavior: jump || calm.matches ? 'auto' : 'smooth' });
    }
  }

  function paintLyricsButtons() {
    const open = $('lyrics').open;
    $('player-lyrics').setAttribute('aria-pressed', String(open && shown === current));
    $('player').classList.toggle('reading', open && shown === current);
    if (shown < 0) return;
    $('lyrics-play').hidden = shown === current;
    $('lyrics-play').textContent = 'Play ' + (songs[shown].en || songs[shown].title);
  }

  // Pages with translated lyrics have a button to hide the English.
  const english = $('english');
  if (english) {
    const show = on => {
      english.setAttribute('aria-pressed', String(on));
      $('lyrics').classList.toggle('no-english', !on);
    };
    let on = true;
    try { on = localStorage.getItem(SAVED + 'English') !== 'off'; } catch { /* storage is off */ }
    english.hidden = false;
    show(on);
    english.addEventListener('click', () => {
      on = !on;
      show(on);
      try { localStorage.setItem(SAVED + 'English', on ? 'on' : 'off'); } catch { /* storage is off */ }
      markLine(true);
    });
  }

  let opener = null;
  function openLyrics(i) {
    if (!$('lyrics').open) {
      opener = document.activeElement;
      $('lyrics').show();
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.classList.add('reading-lyrics');
      document.querySelector('.page').inert = true;
    }
    $('lyrics').classList.toggle('no-player', $('player').hidden);
    showLyrics(i);
    $('lyrics-close').focus({ preventScroll: true });
  }
  function closeLyrics() {
    if (!$('lyrics').open) return;
    $('lyrics').close();
    document.documentElement.style.overflow = '';
    document.documentElement.classList.remove('reading-lyrics');
    document.querySelector('.page').inert = false;
    paintLyricsButtons();
    opener?.focus({ preventScroll: true });
  }
  $('lyrics-close').addEventListener('click', closeLyrics);
  $('lyrics-play').addEventListener('click', () => { const i = shown; playSong(i); showLyrics(i); });
  $('player-lyrics').addEventListener('click', () => {
    if ($('lyrics').open && shown === current) closeLyrics();
    else openLyrics(current);
  });
  const letGo = () => { following = false; $('follow').hidden = shown !== current || current < 0; };
  $('lyrics-scroll').addEventListener('wheel', letGo, { passive: true });
  $('lyrics-scroll').addEventListener('touchmove', letGo, { passive: true });
  $('follow').addEventListener('click', () => { following = true; markLine(); });
  addEventListener('keydown', event => {
    if (event.key === 'Escape') closeLyrics();
    if (event.key === ' ' && current >= 0 && !event.target.closest('button, a, input')) {
      event.preventDefault();
      togglePlay();
    }
  });

  paint();
})();
