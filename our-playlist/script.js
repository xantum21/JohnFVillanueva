(() => {
  const page = window.VALENTINE_PAGE;
  const chapters = window.VALENTINE_CHAPTERS;
  const allTracks = chapters.flatMap((chapter) => chapter.tracks.map((track) => ({ ...track, chapter })));

  let spotifyController = null;
  let currentTrackIndex = 0;
  let activeLyricsTrack = null;
  let activeLyricsLanguage = 'original';
  let activeMeaningTrack = null;
  let playerIsPaused = true;
  let playerHasStarted = false;
  let spotifyReady = false;
  let spotifyDrawerOpen = false;
  let savedTrackIndex = null;
  const LAST_TRACK_KEY = 'ourPlaylistLastTrack';
  const personalNotes = window.VALENTINE_PERSONAL_NOTES || {};

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  function fillPageCopy() {
    $('#eyebrow').textContent = page.eyebrow;
    $('#page-title').textContent = page.recipient ? `${page.title}, ${page.recipient}` : page.title;
    $('#subtitle').textContent = page.subtitle;
    $('#note').textContent = page.note;
    $('#signoff').textContent = page.signoff;
    $('#final-title').textContent = page.finalTitle || 'End of playlist.';
    $('#final-note').textContent = page.finalNote || 'Hopefully not the end of the story. ♡';
    $('#final-aside').textContent = page.finalAside || '';
    document.title = `${page.title} ♡`;
  }

  function renderNav() {
    const nav = $('#chapter-nav-inner');
    chapters.forEach((chapter) => {
      const a = document.createElement('a');
      a.className = 'chapter-pill';
      a.dataset.part = chapter.part.toLowerCase();
      a.href = `#chapter-${chapter.part.toLowerCase()}`;
      a.textContent = `${chapter.part} · ${chapter.title}`;
      nav.appendChild(a);
    });
  }

  function renderChapters() {
    const root = $('#chapters');
    chapters.forEach((chapter, chapterIndex) => {
      const section = document.createElement('section');
      section.className = 'chapter';
      section.id = `chapter-${chapter.part.toLowerCase()}`;
      section.dataset.part = chapter.part.toLowerCase();

      const heading = document.createElement('div');
      heading.className = 'chapter-heading';
      const descriptionHtml = chapter.description
        ? `<p class="chapter-description">${escapeHtml(chapter.description)}</p>`
        : '';
      heading.innerHTML = `
        <div class="part-badge" aria-hidden="true">${chapter.icon}</div>
        <div>
          <p class="chapter-kicker">Part ${chapter.part} · ${escapeHtml(chapter.kicker)}</p>
          <h2>${escapeHtml(chapter.title)}</h2>
          ${descriptionHtml}
        </div>`;
      section.appendChild(heading);

      const list = document.createElement('div');
      list.className = 'track-list';
      chapter.tracks.forEach((track) => {
        const index = allTracks.findIndex((item) => item.uri === track.uri);
        list.appendChild(trackRow(track, index));
      });
      section.appendChild(list);

      const closing = document.createElement('p');
      closing.className = 'chapter-closing';
      closing.textContent = '♡';
      closing.setAttribute('aria-hidden', 'true');
      section.appendChild(closing);
      root.appendChild(section);

      if (chapterIndex < chapters.length - 1 && chapter.transition) {
        const next = chapters[chapterIndex + 1];
        const bridge = document.createElement('aside');
        bridge.className = 'story-transition';
        bridge.setAttribute('aria-label', `Transition from Part ${chapter.part} to Part ${next.part}`);
        bridge.innerHTML = `
          <span class="transition-line" aria-hidden="true"></span>
          <div class="transition-copy">
            <p class="transition-kicker">and then…</p>
            <p>${escapeHtml(chapter.transition)}</p>
          </div>
          <span class="transition-heart" aria-hidden="true">♡</span>`;
        root.appendChild(bridge);
      }
    });
  }

  let chapterInView = null;

  function setChapterInView(part) {
    if (!part || part === chapterInView) return;
    chapterInView = part;

    document.body.dataset.chapter = part;
    const nav = $('#chapter-nav-inner');
    if (nav) nav.dataset.activePart = part;

    $$('.chapter-pill').forEach((pill) => {
      const current = pill.dataset.part === part;
      pill.classList.toggle('is-current', current);

      if (current) {
        pill.setAttribute('aria-current', 'location');

        // IMPORTANT: never use pill.scrollIntoView() here.
        // On mobile browsers, scrollIntoView on a child of a sticky horizontal
        // scroller can also move the *page vertically*, which caused the
        // "boomerang" scroll behavior when the active chapter changed.
        if (nav) {
          const left = pill.offsetLeft - (nav.clientWidth - pill.offsetWidth) / 2;
          const maxLeft = Math.max(0, nav.scrollWidth - nav.clientWidth);
          nav.scrollLeft = Math.max(0, Math.min(maxLeft, left));
        }
      } else {
        pill.removeAttribute('aria-current');
      }
    });
  }

  function initChapterPaletteObserver() {
    const sections = $$('.chapter');
    if (!sections.length) return;
    setChapterInView(sections[0].dataset.part);

    if (!('IntersectionObserver' in window)) return;

    const visibility = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visibility.set(entry.target, entry.intersectionRatio));

      let best = null;
      let bestRatio = 0;
      sections.forEach((section) => {
        const ratio = visibility.get(section) || 0;
        if (ratio > bestRatio) {
          best = section;
          bestRatio = ratio;
        }
      });

      if (best && bestRatio > 0.08) setChapterInView(best.dataset.part);
    }, {
      root: null,
      threshold: [0.08,0.18,0.32,0.5,0.7],
      rootMargin: '-16% 0px -48% 0px'
    });

    sections.forEach((section) => observer.observe(section));
  }

  function trackRow(track, index) {
    const row = document.createElement('article');
    row.className = `track${index === 0 ? ' is-active' : ''}`;
    row.dataset.uri = track.uri;
    row.dataset.index = String(index);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'track-main';
    button.setAttribute('aria-label', `Play ${track.title} by ${track.artist}`);
    button.innerHTML = `
      <span class="track-number">${String(track.number).padStart(2,'0')}</span>
      <span class="track-copy">
        <span class="track-title">${escapeHtml(track.title)}</span>
        <span class="track-artist">${escapeHtml(track.artist)}</span>
      </span>
      <span class="now-playing-chip" aria-hidden="true"><span class="now-playing-heart">♡</span><span>now playing</span></span>`;
    button.addEventListener('click', () => setActiveTrack(index, { play: true }));

    const actions = document.createElement('div');
    actions.className = 'track-actions';

    const lyricsButton = document.createElement('button');
    lyricsButton.type = 'button';
    const lyricInfo = lyricsConfig(track);
    const hasLyrics = lyricInfo.views.some((view) => String(view.text || '').trim());
    const isInstrumental = track.uri === 'spotify:track:6m9mdoawCitwN8XKjpsBKb';
    lyricsButton.className = `stream-link lyrics-link${isInstrumental ? ' is-instrumental' : (hasLyrics ? ' is-ready' : ' is-pending')}`;
    lyricsButton.textContent = isInstrumental ? 'Instrumental ♫' : (hasLyrics ? 'Lyrics ♡' : 'Lyrics in Spotify');
    lyricsButton.setAttribute('aria-label', isInstrumental ? `${track.title} is an instrumental track` : `View lyrics for ${track.title}`);
    if (isInstrumental) {
      lyricsButton.disabled = true;
      lyricsButton.title = 'Instrumental track — no lyrics';
    } else {
      lyricsButton.addEventListener('click', () => openLyrics(track));
    }

    const whyText = String(track.why || '').trim();
    let whyButton = null;
    if (whyText) {
      whyButton = document.createElement('button');
      whyButton.type = 'button';
      whyButton.className = 'stream-link why-link';
      whyButton.textContent = 'Why this song ♡';
      whyButton.setAttribute('aria-label', `Read why ${track.title} is on this map`);
      whyButton.addEventListener('click', () => openMeaning(allTracks[index]));
    }

    actions.innerHTML = `
      <a class="stream-link" href="${track.spotifyUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(track.title)} in Spotify">Spotify ↗</a>
      <a class="stream-link" href="${track.youtubeMusicUrl}" target="_blank" rel="noopener noreferrer" aria-label="Search ${escapeHtml(track.title)} in YouTube Music">YT Music ↗</a>`;
    if (whyButton) actions.prepend(whyButton);
    actions.prepend(lyricsButton);

    row.append(button, actions);
    row.setAttribute('aria-current', index === currentTrackIndex ? 'true' : 'false');
    row.addEventListener('click', (event) => {
      if (event.target.closest('a,button')) return;
      setActiveTrack(index, { play: true });
    });
    return row;
  }

  function markActiveTrack(index) {
    $$('.track').forEach((row) => {
      const active = Number(row.dataset.index) === index;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  function rememberTrack(index) {
    try { localStorage.setItem(LAST_TRACK_KEY, String(index)); } catch (_) {}
  }

  function loadSavedTrack() {
    try {
      const raw = localStorage.getItem(LAST_TRACK_KEY);
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < allTracks.length) savedTrackIndex = parsed;
    } catch (_) {}
  }

  function renderContinueStory() {
    const button = $('#continue-story');
    const title = $('#continue-story-title');
    if (!button || savedTrackIndex == null) return;
    const track = allTracks[savedTrackIndex];
    title.textContent = `#${track.number} · ${track.title}`;
    button.hidden = false;
  }

  function setActiveTrack(index, options = {}) {
    const { play = false, reveal = false } = options;
    if (index < 0 || index >= allTracks.length) return;

    currentTrackIndex = index;
    const track = allTracks[index];

    markActiveTrack(index);
    rememberTrack(index);
    updatePlayerTrackCopy(track);
    updateNavigationButtons();
    resetProgress();

    if (spotifyController) {
      try {
        spotifyController.loadEntity(track.uri);
        playerHasStarted = false;
        playerIsPaused = true;
        if (play) {
          // This call comes directly from a user action (row/next/previous button).
          // Browser autoplay rules may still require a tap on Play in some cases.
          try { spotifyController.play(); } catch (_) {}
          playerIsPaused = false;
          playerHasStarted = true;
        }
      } catch (_) {
        setPlayerStatus('Spotify could not load this preview. Try the Spotify link on the song.');
      }
    } else if (play) {
      setPlayerStatus('Spotify is still loading — tap Play again in a moment.');
    }

    updatePlayButton();

    if (reveal) {
      const row = document.querySelector(`.track[data-index="${index}"]`);
      if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function updatePlayerTrackCopy(track) {
    $('#now-title').textContent = track.title;
    $('#now-artist').textContent = track.artist;
    $('#player-track-number').textContent = `${String(track.number).padStart(2,'0')} / ${allTracks.length}`;
    $('#player-chapter').textContent = `${track.chapter.part} · ${track.chapter.title}`;
    $('#sticky-player').dataset.part = track.chapter.part.toLowerCase();
    const lyricInfo = lyricsConfig(track);
    const hasLyrics = lyricInfo.views.some((view) => String(view.text || '').trim());
    const isInstrumental = track.uri === 'spotify:track:6m9mdoawCitwN8XKjpsBKb';
    const playerLyricsButton = $('#player-lyrics');
    playerLyricsButton.setAttribute('aria-label', isInstrumental ? `${track.title} is an instrumental track` : `View lyrics for ${track.title}`);
    playerLyricsButton.textContent = isInstrumental ? 'Instrumental ♫' : (hasLyrics ? 'Lyrics ♡' : 'Lyrics in Spotify');
    playerLyricsButton.classList.toggle('is-ready', hasLyrics && !isInstrumental);
    playerLyricsButton.classList.toggle('is-instrumental', isInstrumental);
    playerLyricsButton.disabled = isInstrumental;
    playerLyricsButton.title = isInstrumental ? 'Instrumental track — no lyrics' : '';

    const whyButton = $('#player-why');
    const hasWhy = Boolean(String(track.why || '').trim());
    if (whyButton) {
      whyButton.hidden = !hasWhy;
      whyButton.setAttribute('aria-label', `Read why ${track.title} is on this map`);
    }
  }


  function revealCurrentWhy() {
    openMeaning(allTracks[currentTrackIndex]);
  }

  function applyMeaningTheme(track) {
    const theme = lyricsTheme(track);
    const panel = $('#meaning-panel');
    if (!panel) return;
    panel.style.setProperty('--meaning-paper', theme.paper || '#fffaf8');
    panel.style.setProperty('--meaning-ink', theme.ink || '#3d2430');
    panel.style.setProperty('--meaning-accent', theme.accent || '#d94f70');
    panel.style.setProperty('--meaning-accent-2', theme.accent2 || '#f5b6c6');
    panel.dataset.texture = theme.texture || 'soft';
    $('#meaning-theme-label').textContent = theme.name || 'Map note';
    $('#meaning-motif').textContent = theme.motif || '♡';
  }

  function renderMeaningBody(track) {
    const body = $('#meaning-body');
    const text = String(track?.why || '').trim();
    body.innerHTML = '';
    const paragraphs = text ? text.split(/\n\s*\n/g) : [];
    if (!paragraphs.length) paragraphs.push('A little note is still coming for this one. ♡');

    paragraphs.forEach((paragraph) => {
      const p = document.createElement('p');
      p.textContent = paragraph.trim();
      body.appendChild(p);
    });
  }

  function renderMeaningHighlight(track) {
    const toggle = $('#meaning-highlight-toggle');
    const card = $('#meaning-highlight-card');
    const textWrap = $('#meaning-highlight-text');
    const raw = String(track?.highlight || '').trim();
    textWrap.innerHTML = '';
    card.hidden = true;
    card.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');

    if (!raw) {
      toggle.textContent = 'Unfurl the feeling ♡';
      const empty = document.createElement('p');
      empty.className = 'meaning-highlight-empty';
      empty.textContent = 'Instrumental interlude ♡ Sometimes the feeling is the lyric.';
      textWrap.appendChild(empty);
      return;
    }

    toggle.textContent = 'Unfurl highlighted lyric ♡';
    parseLyricsLines(raw).forEach((item) => {
      if (item.type === 'gap') return;
      const line = document.createElement('div');
      line.className = item.type === 'section' ? 'meaning-highlight-section' : 'meaning-highlight-line';
      line.textContent = item.text;
      textWrap.appendChild(line);
    });
  }

  function toggleMeaningHighlight() {
    const button = $('#meaning-highlight-toggle');
    const card = $('#meaning-highlight-card');
    const opening = card.hidden;
    card.hidden = !opening;
    card.classList.toggle('is-open', opening);
    button.setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (opening) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function attachMeaningPrompt() {
    const scroller = $('#meaning-scroll');
    const prompt = scroller?.querySelector('.meaning-scroll-prompt');
    if (!scroller || !prompt) return;
    prompt.classList.remove('is-hidden');
    scroller.onscroll = () => {
      prompt.classList.toggle('is-hidden', scroller.scrollTop > 22);
    };
  }

  function decorateMeaningMeta(track) {
    const part = track?.chapter?.part || 'I';
    const number = track?.number || allTracks.findIndex((item) => item.uri === track?.uri) + 1;
    const partChip = $('#meaning-part-chip');
    const numberChip = $('#meaning-number-chip');
    const signoff = $('#meaning-signoff');
    if (partChip) partChip.textContent = `Part ${part} · ${track?.chapter?.title || 'Map note'}`;
    if (numberChip) numberChip.textContent = `Track ${number}`;

    const signoffsByPart = {
      I: 'Pressed into the page like a first spark. ♡',
      II: 'A page from the part where feelings grow louder. ♡',
      III: 'A keepsake from the part where someone becomes your person. ♡',
      IV: 'A note from the stretch where love starts imagining a life together. ♡',
      V: 'A keepsake from the detours, distance, and roadbumps. ♡',
      VI: 'Filed under forever and kept close. ♡'
    };
    if (signoff) signoff.textContent = signoffsByPart[part] || 'A little keepsake note from the map. ♡';
  }

  function openMeaning(track) {
    if (!track) return;
    activeMeaningTrack = track;
    applyMeaningTheme(track);
    $('#meaning-title').textContent = track.title;
    $('#meaning-artist').textContent = track.artist;
    decorateMeaningMeta(track);
    renderMeaningBody(track);
    renderMeaningHighlight(track);
    const scroller = $('#meaning-scroll');
    if (scroller) scroller.scrollTop = 0;
    attachMeaningPrompt();

    const modal = $('#meaning-modal');
    modal.classList.add('is-visible');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('meaning-open');
    $('#meaning-close').focus();
  }

  function closeMeaning() {
    const modal = $('#meaning-modal');
    modal.classList.remove('is-visible');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('meaning-open');
    activeMeaningTrack = null;
  }

  function updateNavigationButtons() {
    $('#player-prev').disabled = currentTrackIndex === 0;
    $('#player-next').disabled = currentTrackIndex === allTracks.length - 1;
  }

  function updatePlayButton() {
    const button = $('#player-play');
    const icon = $('#player-play-icon');
    const playing = playerHasStarted && !playerIsPaused;
    icon.textContent = playing ? '❚❚' : '▶';
    button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    button.setAttribute('title', playing ? 'Pause' : 'Play');
    button.classList.toggle('is-playing', playing);
  }

  function setPlayerStatus(text) {
    $('#player-status').textContent = text;
  }

  function resetProgress() {
    $('#player-progress-fill').style.width = '0%';
    $('#player-time').textContent = '0:00 / --:--';
  }

  function syncPlaybackState(data) {
    if (!data) return;
    const { playingURI, isPaused, isBuffering, duration, position } = data;

    if (playingURI) {
      const index = allTracks.findIndex((track) => track.uri === playingURI);
      if (index >= 0 && index !== currentTrackIndex) {
        currentTrackIndex = index;
        markActiveTrack(index);
        rememberTrack(index);
        updatePlayerTrackCopy(allTracks[index]);
        updateNavigationButtons();
      }
    }

    playerIsPaused = Boolean(isPaused);
    if (position > 0 || !isPaused) playerHasStarted = true;
    updatePlayButton();

    if (duration > 0) {
      const pct = Math.max(0, Math.min(100, (position / duration) * 100));
      $('#player-progress-fill').style.width = `${pct}%`;
      $('#player-time').textContent = `${formatTime(position)} / ${formatTime(duration)}`;
    }

    setPlayerStatus(isBuffering ? 'Buffering Spotify preview…' : (playerIsPaused ? 'Paused' : 'Playing through Spotify embed'));
  }

  function formatTime(ms) {
    if (!Number.isFinite(ms) || ms < 0) return '--:--';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function showStickyPlayer() {
    const dock = $('#sticky-player');
    dock.classList.add('is-visible');
    dock.setAttribute('aria-hidden', 'false');
    document.body.classList.add('player-visible');
  }

  function revealCurrentTrack() {
    const row = document.querySelector(`.track[data-index="${currentTrackIndex}"]`);
    if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function toggleSpotifyDrawer() {
    spotifyDrawerOpen = !spotifyDrawerOpen;
    const drawer = $('#spotify-drawer');
    const button = $('#player-spotify-toggle');
    drawer.classList.toggle('is-open', spotifyDrawerOpen);
    drawer.setAttribute('aria-hidden', spotifyDrawerOpen ? 'false' : 'true');
    button.setAttribute('aria-expanded', spotifyDrawerOpen ? 'true' : 'false');
    button.textContent = spotifyDrawerOpen ? 'Spotify ▾' : 'Spotify ▴';
  }

  function openFullPlaylist() {
    const modal = $('#full-playlist-modal');
    const iframe = $('#full-playlist-embed');
    if (!modal || !iframe) return;

    if (!iframe.getAttribute('src')) {
      iframe.setAttribute('src', iframe.dataset.src);
    }

    if (spotifyController && playerHasStarted && !playerIsPaused) {
      try {
        spotifyController.pause();
        playerIsPaused = true;
        updatePlayButton();
      } catch (_) {}
    }

    modal.classList.add('is-visible');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('full-playlist-open');
    window.setTimeout(() => $('#full-playlist-close')?.focus(), 40);
  }

  function closeFullPlaylist() {
    const modal = $('#full-playlist-modal');
    if (!modal) return;
    modal.classList.remove('is-visible');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('full-playlist-open');
  }

  function lyricsConfig(track) {
    const configured = (window.VALENTINE_LYRICS || {})[track.uri] || {};
    const views = [
      {
        key: 'original',
        label: configured.originalLabel || 'Lyrics',
        language: configured.originalLanguage || 'English',
        text: configured.originalLyrics || ''
      }
    ];

    if (configured.secondaryLabel || configured.secondaryLyrics) {
      views.push({
        key: 'secondary',
        label: configured.secondaryLabel || 'Romaji',
        language: configured.secondaryLanguage || 'Romanized',
        text: configured.secondaryLyrics || ''
      });
    }

    if (configured.englishLabel || configured.englishLyrics) {
      views.push({
        key: 'english',
        label: configured.englishLabel || 'English',
        language: configured.englishLanguage || 'English translation',
        text: configured.englishLyrics || ''
      });
    }

    return {
      sourceLabel: configured.sourceLabel || '',
      views,
      hasTranslation: views.length > 1
    };
  }

  function currentLyricsView(config) {
    return config.views.find((view) => view.key === activeLyricsLanguage) || config.views[0];
  }

  function containsJapanese(text) {
    return /[぀-ヿ㐀-鿿]/.test(String(text || ''));
  }

  function lyricsTheme(track) {
    return (window.VALENTINE_LYRIC_THEMES || {})[track.uri] || {
      name: 'Love Letter', motif: '♡ ✦ ♡', texture: 'soft', paper: '#fffaf8', ink: '#3d2430', accent: '#d94f70', accent2: '#f5b6c6'
    };
  }

  function letterDetails(track) {
    const byUri = {
      'spotify:track:782sFc96ACqG89GlvPN9S2': { stamp: 'CRUSH FILE', seal: '?', notes: ['looked at you / looked away', 'heart acting ridiculous'] },
      'spotify:track:1I75ohulScHJpoMmE9Xbfl': { stamp: 'MAYBE?', seal: '☾', notes: ['does she know?', 'every heartbeat says ask'] },
      'spotify:track:5JJ8C9f06xhUrVRk44maoI': { stamp: 'YES / MAYBE', seal: '✓', notes: ['tiny checkbox energy', 'please say it back'] },
      'spotify:track:1gOLlylQkWzriT4HZUhVBK': { stamp: 'NOT SAYING IT', seal: '♡', notes: ['absolutely not in love. obviously.', 'the denial is doing a lot of work'] },
      'spotify:track:6BJHsLiE47Sk0wQkuppqhr': { stamp: 'FROM PAGE ONE', seal: '01', notes: ['confession draft', 'cupids involved apparently'] },
      'spotify:track:2AHZHeLTPuGILKyr4l8uTU': { stamp: 'HERO NOTE', seal: 'S', notes: ['trying to be brave', 'hope you like me as I am'] },
      'spotify:track:3Z1kZKYfRC8iRXnYeC5sCJ': { stamp: 'IT CHANGED', seal: '↺', notes: ['before / after', 'something shifted yesterday'] },
      'spotify:track:6J9tgHIE8qdy5ulg3c9SwG': { stamp: 'TRACK 01', seal: '♪', notes: ['our soundtrack starts here', 'concert for two'] },
      'spotify:track:1ZWFt1f25IDDHsyx2rlcSV': { stamp: 'MAKE YOU MINE', seal: '❀', notes: ['this is where the sparks get bold', 'future proposal energy'] },
      'spotify:track:5FNS5Vj69AhRGJWjhrAd01': { stamp: 'DANCE CARD', seal: '♫', notes: ['one chance', 'hold my hand already'] },
      'spotify:track:72R0X0h8YaxYNpegeoOl0M': { stamp: 'SLOWLY', seal: '❦', notes: ['do not run', 'stay with me tonight'] },
      'spotify:track:25cUhiAod71TIQSNicOaW3': { stamp: 'ADORN', seal: '✦', notes: ['put love on like jewelry', 'midnight satin mood'] },
      'spotify:track:3acMyDFxlQ2O5l3c9pJeQ4': { stamp: 'FOR LIFE', seal: '∞', notes: ['blurred every line', 'love meets lust'] },
      'spotify:track:0aVsVsOYDSEEigiwTrIab9': { stamp: 'AFTER DARK', seal: '☾', notes: ['intimate letter, softer ending', 'let me stay for the rest of ours'] },
      'spotify:track:0sYfwwEy0UyNizk6na4zGm': { stamp: 'CITRUS NOTE', seal: '○', notes: ['craving your presence', 'sun-warm skin and late-night thoughts'] },
      'spotify:track:2amIuarebiXTBtwMubGA3S': { stamp: 'WITH YOU', seal: '☀', notes: ['the whole world falls away', 'come-home kind of love'] },
      'spotify:track:4McP7SOTK2NWkydOcDCajC': { stamp: '恋文', seal: '愛', notes: ['three ways to read the same feeling', '日本語 · Romaji · English'] },
      'spotify:track:1dB1kzLOjTcmSHttRd8bnV': { stamp: 'OH.', seal: '…', notes: ['yep. definitely in love', 'worth the wait'] },
      'spotify:track:3J4eGb9Ufadl5eNUgktO9t': { stamp: 'FATED', seal: '✦', notes: ['dreamed you into life', 'best friend / home / forever'] },
      'spotify:track:018Idkvf82hi44UZmIXiGB': { stamp: 'ONE OF ONE', seal: '◇', notes: ['never seen anything quite like you', 'tonight is the line that matters'] },
      'spotify:track:1bQhZOoXYqjXs7u7rFXo0h': { stamp: 'YOU + ME', seal: '⇄', notes: ['two-sided note', 'steady little us'] },
      'spotify:track:416dC1qBvWJcbgub6zCnJI': { stamp: 'WISH', seal: '❀', notes: ['make a wish, keep it', 'soft hair / softer heart'] },
      'spotify:track:2iXdwVdzA0KrI2Q0iZNJbX': { stamp: 'BETTER TOGETHER', seal: '☀', notes: ['simple things / right person', 'kitchen-table forever'] },
      'spotify:track:6XPmY4NWIqq0CofdhhjyP4': { stamp: 'LUCKY ME', seal: '✦', notes: ['golden-ticket kind of gratitude', 'how did I get this lucky?'] },
      'spotify:track:1Xwh83YOFQARZ3QXscP123': { stamp: 'MADE FOR YOU', seal: '♡', notes: ['stitched together', 'soft certainty'] },
      'spotify:track:114xcQz8sZ6fxRBTZmgmNE': { stamp: 'BETTER HALF', seal: '½', notes: ['two halves / one page', 'balanced in the best way'] },
      'spotify:track:78zUxUPvONPgMIt46q5be6': { stamp: 'KEEP THIS', seal: '♡', notes: ['please keep loving me', 'fold and keep close'] },
      'spotify:track:3odrUVQ9tvRpkC9II2oWzx': { stamp: 'STILL FALLING', seal: '↓', notes: ['falling petals / falling harder', 'and somehow still more'] },
      'spotify:track:1p6rk9R8SCum97WnvGNt6O': { stamp: 'ALWAYS / FOREVER', seal: '∞', notes: ['infinity margins', 'the long answer is yes'] },
      'spotify:track:4WgViu9gw3qYOr3iF9OuLG': { stamp: 'PALAGI', seal: '✿', notes: ['kundiman letter', 'always, always, always'] },
      'spotify:track:03x2rVJRFUrvwlfxoHd9Mo': { stamp: 'POSTMARK: US', seal: '→', notes: ['road-trip postcard energy', 'just you and I is enough'] },
      'spotify:track:1xscBC6UV21t0sMCgu0mLi': { stamp: 'WE GROW', seal: '✿', notes: ['grow side by side', 'staying is part of the growth'] },
      'spotify:track:6CgNoAbFJ4Q4Id4EjtbXlC': { stamp: 'PHOTO BACK', seal: '▣', notes: ['write this on the back of the photo', 'save this memory'] },
      'spotify:track:1hzWoLgh1yQ4H9fqIvOFMP': { stamp: 'WHOLE LIVES', seal: '•', notes: ['timeline in ink', 'not just moments — whole lives'] },
      'spotify:track:2yCte16wVT6slIJ2Tqm9ML': { stamp: 'HOMEWARD', seal: '⌂', notes: ['carry you home', 'love with a front door'] },
      'spotify:track:4HcSK64Cy7JJ5gv1Txzhzo': { stamp: 'BOOKPLATE', seal: 'Vol.', notes: ['the book of love is dog-eared now', 'return to us, always'] },
      'spotify:track:2MWOqewf5j0qf2b6S5J6cS': { stamp: 'WILL YOU?', seal: '✧', notes: ['proposal note', 'this is the page with the question'] },
      'spotify:track:0tgVpDi06FyKpA1z0VMD4v': { stamp: 'FIRST DANCE', seal: '1·2·3', notes: ['vellum and candlelight', 'dancing barefoot in the margins'] },
      'spotify:track:4t6qMeHgbxWod2SLokiSQp': { stamp: 'VOW CARD', seal: '✉', notes: ['ordinary → extraordinary', 'quiet promise, huge meaning'] },
      'spotify:track:6lanRgr6wXibZr8KgzXxBl': { stamp: '1,000 YEARS', seal: '∞', notes: ['one step closer', 'and a thousand more'] },
      'spotify:track:5himtcBG5IetEOAYuB1Lu1': { stamp: 'NEVER STOP', seal: '∞', notes: ['wedding ribbon edition', 'keep choosing, keep going'] },
      'spotify:track:4mdOqt3AiUJbBXL02aa5iw': { stamp: '115,000,000 KM', seal: '▣', notes: ['our life as a film reel', 'leave scratches — keep the story'] },
      'spotify:track:3m9MKNTdPmsKJRqrhqQnhW': { stamp: 'IMAGINE US', seal: '∞', notes: ['life without you does not compute', 'quiet acoustic forever energy'] },
      'spotify:track:77enz5hl8RicxrbPB56VXQ': { stamp: 'WHOLE LIFE', seal: '✦', notes: ['constellation promise', 'for the long horizon'] },
      'spotify:track:6r9o3XGxSYFlX6ktsEqIbK': { stamp: 'UNTIL OUR HAIR TURNS WHITE', seal: '⌛', notes: ['aged paper / steady heart', 'the ending is still us'] }
    };

    const resolved = allTracks.find((item) => item.uri === track.uri);
    const part = resolved?.chapter?.part || 'III';
    let chapterForm = ({ I:'notebook', II:'folded', III:'romance', IV:'keepsake', V:'stationery', VI:'vow' })[part] || 'letter';
    if (track.uri === 'spotify:track:4mdOqt3AiUJbBXL02aa5iw' ||
        track.uri === 'spotify:track:77enz5hl8RicxrbPB56VXQ' ||
        track.uri === 'spotify:track:6r9o3XGxSYFlX6ktsEqIbK') chapterForm = 'aged';

    return {
      form: chapterForm,
      stamp: 'LOVE STORY',
      seal: '♡',
      notes: ['a little note in the margin'],
      ...(byUri[track.uri] || {})
    };
  }

  function applyLyricsTheme(track) {
    const theme = lyricsTheme(track);
    const detail = letterDetails(track);
    const sheet = $('#lyrics-sheet');
    sheet.dataset.texture = theme.texture || 'soft';
    sheet.dataset.form = detail.form || 'letter';
    sheet.style.setProperty('--letter-paper', theme.paper || '#fffaf8');
    sheet.style.setProperty('--letter-ink', theme.ink || '#3d2430');
    sheet.style.setProperty('--letter-accent', theme.accent || '#d94f70');
    sheet.style.setProperty('--letter-accent-2', theme.accent2 || '#f5b6c6');
    $('#lyrics-theme-label').textContent = theme.name || 'Love Letter';
    $('#lyrics-motif').textContent = theme.motif || '♡';
    renderLetterDecor(detail, theme);
  }

  function renderLetterDecor(detail, theme) {
    const left = $('#margin-notes-left');
    const right = $('#margin-notes-right');
    const notes = detail.notes || [];
    left.innerHTML = '';
    right.innerHTML = '';

    notes.forEach((note, idx) => {
      const el = document.createElement('div');
      el.className = 'margin-note';
      el.textContent = note;
      (idx % 2 === 0 ? left : right).appendChild(el);
    });

    if (!right.children.length && left.children.length) {
      const clone = document.createElement('div');
      clone.className = 'margin-note margin-note-ghost';
      clone.textContent = theme.motif || '♡';
      right.appendChild(clone);
    }

    $('#wax-seal').textContent = detail.seal || '♡';
    $('#stamp-icon').textContent = theme.motif || '♡';
    $('#stamp-text').textContent = detail.stamp || 'LOVE STORY';
  }

  function openLyrics(track) {
    activeLyricsTrack = track;
    activeLyricsLanguage = 'original';
    applyLyricsTheme(track);
    $('#lyrics-title').textContent = track.title;
    $('#lyrics-artist').textContent = track.artist;
    const personalNote = $('#lyrics-personal-note');
    const noteText = String(personalNotes[track.uri] || '').trim();
    if (personalNote) {
      personalNote.textContent = noteText;
      personalNote.hidden = !noteText;
    }
    renderLyricsTabs();
    renderLyricsBody();
    renderLanguageHeader();

    const modal = $('#lyrics-modal');
    const sheet = $('#lyrics-sheet');
    modal.classList.add('is-visible');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lyrics-open');
    sheet.classList.remove('is-opening');
    void sheet.offsetWidth;
    sheet.classList.add('is-opening');
    window.clearTimeout(window.__lyricsOpenTimer);
    window.__lyricsOpenTimer = window.setTimeout(() => sheet.classList.remove('is-opening'), 1200);
    $('#lyrics-close').focus();
  }

  function closeLyrics() {
    const modal = $('#lyrics-modal');
    modal.classList.remove('is-visible');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lyrics-open');
    activeLyricsTrack = null;
  }

  function renderLanguageHeader() {
    const config = lyricsConfig(activeLyricsTrack);
    const header = $('#lyrics-language-header');
    const sheet = $('#lyrics-sheet');
    const view = currentLyricsView(config);
    sheet.dataset.language = activeLyricsLanguage;
    sheet.dataset.tabCount = String(config.views.length);
    sheet.dataset.titleScript = containsJapanese(activeLyricsTrack.title) ? 'jp' : 'latin';
    sheet.dataset.viewScript = containsJapanese(view.text) || view.label === '日本語' ? 'jp' : 'latin';
    header.textContent = config.views.length > 1
      ? `${view.label} · ${view.language}`
      : `${view.language}`;
  }

  function renderLyricsTabs() {
    const tabs = $('#lyrics-tabs');
    tabs.innerHTML = '';
    const config = lyricsConfig(activeLyricsTrack);
    tabs.dataset.count = String(config.views.length);

    if (config.views.length <= 1) {
      tabs.hidden = true;
      return;
    }

    tabs.hidden = false;
    config.views.forEach((view) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `lyrics-tab${activeLyricsLanguage === view.key ? ' is-active' : ''}`;
      button.textContent = view.label;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', activeLyricsLanguage === view.key ? 'true' : 'false');
      button.addEventListener('click', () => {
        activeLyricsLanguage = view.key;
        renderLyricsTabs();
        renderLyricsBody();
        renderLanguageHeader();
      });
      tabs.appendChild(button);
    });
  }

  function renderLyricsBody() {
    const body = $('#lyrics-body');
    const note = $('#lyrics-note');
    const config = lyricsConfig(activeLyricsTrack);
    const view = currentLyricsView(config);
    const text = String(view.text || '');

    body.innerHTML = '';
    body.scrollTop = 0;

    if (text.trim()) {
      const prompt = document.createElement('div');
      prompt.className = 'lyrics-scroll-prompt';
      prompt.innerHTML = `<span aria-hidden="true">↡</span><strong>Keep scrolling</strong><span>There’s more below. ♡</span>`;
      body.appendChild(prompt);

      const lyrics = document.createElement('div');
      lyrics.className = 'lyrics-text';
      parseLyricsLines(text).forEach((item, idx) => {
        if (item.type === 'gap') {
          const spacer = document.createElement('div');
          spacer.className = 'lyric-gap';
          lyrics.appendChild(spacer);
          return;
        }

        const line = document.createElement('div');
        line.className = item.type === 'section' ? 'lyric-section' : 'lyric-line';
        line.textContent = item.text;
        if (idx < 4) line.classList.add('is-revealed');
        lyrics.appendChild(line);
      });
      body.appendChild(lyrics);
      attachLyricsReveal(body);

      note.textContent = '';
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'lyrics-placeholder';
      placeholder.innerHTML = `
        <div class="placeholder-heart" aria-hidden="true">♡</div>
        <strong>Still writing this one. ♡</strong>
        <p>Come back later.</p>`;
      body.appendChild(placeholder);
      note.textContent = config.views.length > 1
        ? `${view.label} is ready as a tab — this specific view is still waiting for text.`
        : 'This song will use one lyrics view once its text is added.';
    }
  }

  function parseLyricsLines(text) {
    return String(text).replace(/\r/g, '').split('\n').map((raw) => {
      const line = raw.replace(/\s+$/,'');
      const trimmed = line.trim();
      if (!trimmed) return { type: 'gap', text: '' };
      if (/^\[[^\]]+\]$/.test(trimmed)) return { type: 'section', text: trimmed };
      return { type: 'line', text: line };
    });
  }

  function attachLyricsReveal(scroller) {
    const revealables = [...scroller.querySelectorAll('.lyric-line, .lyric-section')];
    if (!revealables.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-revealed');
        });
      }, { root: scroller, threshold: 0.22, rootMargin: '0px 0px -8% 0px' });

      revealables.forEach((node) => observer.observe(node));
    } else {
      revealables.forEach((node) => node.classList.add('is-revealed'));
    }

    let promptHidden = false;
    const prompt = scroller.querySelector('.lyrics-scroll-prompt');
    const onScroll = () => {
      if (!prompt || promptHidden) return;
      if (scroller.scrollTop > 18) {
        prompt.classList.add('is-dismissed');
        promptHidden = true;
      }
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
  }

  function ambientHearts() {
    const root = document.querySelector('.ambient');
    const glyphs = ['♡','♥','✿'];
    for (let i = 0; i < 18; i++) {
      const span = document.createElement('span');
      span.className = 'floating-heart';
      span.textContent = glyphs[i % glyphs.length];
      span.style.left = `${(i * 31) % 100}%`;
      span.style.fontSize = `${12 + (i % 5) * 4}px`;
      span.style.animationDuration = `${16 + (i % 7) * 3}s`;
      span.style.animationDelay = `${-i * 2.3}s`;
      root.appendChild(span);
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  }

  function openPlaylistEnvelope() {
    const envelope = $('#envelope');
    if (envelope.classList.contains('is-opening') || envelope.classList.contains('is-open')) return;
    envelope.classList.add('is-opening');
    $('#open-envelope').disabled = true;

    // Phase 1: flap opens and the paper lifts out.
    window.setTimeout(() => envelope.classList.add('is-letter-lifted'), 520);
    // Phase 2: paper grows toward the viewport, then dissolves into the hero underneath.
    window.setTimeout(() => envelope.classList.add('is-transitioning'), 980);
    window.setTimeout(() => {
      envelope.classList.add('is-open');
      document.body.style.overflow = '';
      showStickyPlayer();
      window.scrollTo({ top: 0, behavior: 'instant' });
      renderContinueStory();
    }, 1540);
  }

  $('#open-envelope').addEventListener('click', openPlaylistEnvelope);

  $('#player-prev').addEventListener('click', () => setActiveTrack(currentTrackIndex - 1, { play: true }));
  $('#player-next').addEventListener('click', () => setActiveTrack(currentTrackIndex + 1, { play: true }));
  $('#player-restart').addEventListener('click', () => {
    if (!spotifyController) return;
    try { spotifyController.restart(); } catch (_) {}
  });
  $('#player-play').addEventListener('click', () => {
    if (!spotifyController) {
      setPlayerStatus('Loading Spotify…');
      return;
    }
    try {
      if (!playerHasStarted) {
        spotifyController.play();
        playerHasStarted = true;
        playerIsPaused = false;
      } else {
        spotifyController.togglePlay();
        playerIsPaused = !playerIsPaused;
      }
      updatePlayButton();
    } catch (_) {
      setPlayerStatus('Playback was blocked by the browser — open the Spotify drawer and tap its play button.');
    }
  });
  $('#player-lyrics').addEventListener('click', () => {
    const track = allTracks[currentTrackIndex];
    if (track?.uri === 'spotify:track:6m9mdoawCitwN8XKjpsBKb') return;
    openLyrics(track);
  });
  $('#player-why')?.addEventListener('click', revealCurrentWhy);
  $('#player-full-playlist')?.addEventListener('click', openFullPlaylist);
  $('#open-full-playlist')?.addEventListener('click', openFullPlaylist);
  $('#full-playlist-close')?.addEventListener('click', closeFullPlaylist);
  $$('[data-close-full-playlist]').forEach((el) => el.addEventListener('click', closeFullPlaylist));
  $('#player-spotify-toggle').addEventListener('click', toggleSpotifyDrawer);
  $('#player-track-button').addEventListener('click', revealCurrentTrack);

  $('#continue-story')?.addEventListener('click', () => {
    if (savedTrackIndex == null) return;
    setActiveTrack(savedTrackIndex, { play: false, reveal: true });
  });

  $('#replay-story').addEventListener('click', () => {
    setActiveTrack(0, { play: true, reveal: true });
    window.setTimeout(() => document.querySelector('.track[data-index="0"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  });

  $('#meaning-highlight-toggle')?.addEventListener('click', toggleMeaningHighlight);
  $('#meaning-close')?.addEventListener('click', closeMeaning);
  $$('[data-close-meaning]').forEach((el) => el.addEventListener('click', closeMeaning));
  $('#lyrics-close').addEventListener('click', closeLyrics);
  $$('[data-close-lyrics]').forEach((el) => el.addEventListener('click', closeLyrics));
  document.addEventListener('keydown', (event) => {
    const modalOpen = $('#lyrics-modal').classList.contains('is-visible');
    const meaningOpen = $('#meaning-modal')?.classList.contains('is-visible');
    const playerVisible = document.body.classList.contains('player-visible');
    const typingOrControl = /INPUT|TEXTAREA|BUTTON|A/.test(document.activeElement?.tagName || '');

    if (event.key === 'Escape' && $('#full-playlist-modal')?.classList.contains('is-visible')) {
      closeFullPlaylist();
      return;
    }
    if (event.key === 'Escape' && meaningOpen) {
      closeMeaning();
      return;
    }
    if (event.key === 'Escape' && modalOpen) closeLyrics();
    if (event.key === ' ' && playerVisible && !modalOpen && !meaningOpen && !typingOrControl) {
      event.preventDefault();
      $('#player-play').click();
    }
    if (event.key === 'ArrowRight' && playerVisible && !modalOpen && !meaningOpen && !typingOrControl && currentTrackIndex < allTracks.length - 1) {
      event.preventDefault();
      setActiveTrack(currentTrackIndex + 1, { play: true });
    }
    if (event.key === 'ArrowLeft' && playerVisible && !modalOpen && !meaningOpen && !typingOrControl && currentTrackIndex > 0) {
      event.preventDefault();
      setActiveTrack(currentTrackIndex - 1, { play: true });
    }
  });

  document.body.style.overflow = 'hidden';
  loadSavedTrack();
  fillPageCopy();
  renderNav();
  renderChapters();
  initChapterPaletteObserver();
  ambientHearts();
  updatePlayerTrackCopy(allTracks[0]);
  updateNavigationButtons();

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    const element = document.getElementById('embed-iframe');
    const first = allTracks[0];
    const options = { width: '100%', height: 152, uri: first.uri };
    IFrameAPI.createController(element, options, (controller) => {
      spotifyController = controller;
      spotifyReady = true;
      setPlayerStatus('Ready · Spotify embed');

      try {
        controller.addListener('ready', () => {
          spotifyReady = true;
          setPlayerStatus('Ready · Spotify embed');
        });
        controller.addListener('playback_started', (event) => {
          playerHasStarted = true;
          playerIsPaused = false;
          if (event?.data?.playingURI) {
            const index = allTracks.findIndex((track) => track.uri === event.data.playingURI);
            if (index >= 0) {
              currentTrackIndex = index;
              markActiveTrack(index);
              rememberTrack(index);
              updatePlayerTrackCopy(allTracks[index]);
              updateNavigationButtons();
            }
          }
          updatePlayButton();
        });
        controller.addListener('playback_update', (event) => syncPlaybackState(event?.data));
      } catch (_) {}

      // If someone clicked a different row before Spotify finished loading, keep the selected track.
      if (currentTrackIndex !== 0) {
        try { controller.loadEntity(allTracks[currentTrackIndex].uri); } catch (_) {}
      }
    });
  };
})();
