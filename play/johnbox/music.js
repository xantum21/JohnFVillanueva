// JohnBox uses Suno's own transport. The selection below describes the loaded
// recording, never a guessed play/pause state inside a cross-origin player.
(async () => {
  'use strict';
  const byId = id => document.getElementById(id);
  const collection = byId('collection');
  const list = byId('jb-list');
  const player = byId('johnbox--player');
  const frameHost = byId('jb-embed');
  const previous = byId('johnbox--prev');
  const next = byId('johnbox--next');
  const now = byId('johnbox--now');
  const listen = byId('jb-listen');
  const status = byId('jb-status');
  const dialog = byId('jb-dialog');
  const pad = n => String(n).padStart(2, '0');
  const time = seconds => Math.floor(seconds / 60) + ':' + pad(Math.floor(seconds % 60));
  const uuid = id => typeof id === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id);
  const available = (release, track) => release.public === true && uuid(track?.suno);
  const hash = (release, i) => '#' + release.slug + (i == null ? '' : '/' + (i + 1));
  const create = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('jb-icon');
    use.setAttribute('href', '#ic-' + name);
    svg.append(use);
    return svg;
  }

  function label(node, title) {
    node.replaceChildren();
    for (const part of title.split(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+)/u)) {
      if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(part)) {
        const ja = create('span', '', part);
        ja.lang = 'ja';
        node.append(ja);
      } else node.append(part);
    }
  }

  function safeAsset(value) {
    if (!value || typeof value !== 'string') return null;
    try {
      const url = new URL(value, location.href);
      if (url.origin === location.origin || url.protocol === 'https:') return url.href;
    } catch { /* Use the title tile instead. */ }
    return null;
  }

  function cover(img, album) {
    const url = safeAsset(album.cover);
    img.hidden = !url;
    img.onerror = () => { img.hidden = true; };
    if (url) img.src = url;
    else img.removeAttribute('src');
  }

  let catalog, releases, featured, album, selected;
  status.querySelector('p').textContent = 'Opening the record shelf…';
  const showError = () => {
    status.hidden = false;
    status.querySelector('p').textContent = 'The record shelf couldn’t load. Try refreshing, or listen directly on Suno.';
  };
  try {
    const response = await fetch('./catalog.json?v=3');
    if (!response.ok) throw new Error('Catalog unavailable');
    catalog = await response.json();
    releases = catalog.releases.filter(a => a.title && /^[a-z0-9-]+$/.test(a.slug) && a.tracks?.length);
    featured = releases.find(a => a.slug === catalog.featured) || releases[0];
    if (!featured) throw new Error('Empty catalog');
  } catch {
    showError();
    return;
  }

  // Verified, public, recording-specific text only. No inferred translations,
  // generated transcriptions, markup or fetched account data.
  let songbook;
  const story = byId('jb-story');
  function openDialog(type, title, ...content) {
    dialog.querySelector('.jb-overline').textContent = type;
    label(byId('jb-dialog-title'), title);
    story.replaceChildren(...content);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  async function openLyrics(track) {
    const reader = create('div', 'jb-lyrics', 'Loading lyrics…');
    openDialog('Lyrics', track.title, reader);
    try {
      songbook ??= fetch('./lyrics.json?v=2').then(response => {
        if (!response.ok) throw new Error('Lyrics unavailable');
        return response.json();
      });
      const text = (await songbook)[track.suno];
      const variants = [
        ['en', 'English', 'en'], ['ja', '日本語', 'ja'],
        ['romaji', 'Romaji', 'ja-Latn'], ['translation', 'English translation', 'en']
      ].filter(([key]) => typeof text?.[key] === 'string' && text[key].trim());
      if (!variants.length) throw new Error('No verified text');
      const choice = create('select');
      choice.setAttribute('aria-label', 'Lyrics language');
      const lines = create('p');
      for (const [key, title, lang] of variants) {
        const option = new Option(title, key);
        option.lang = lang;
        choice.add(option);
      }
      const read = () => {
        lines.lang = choice.selectedOptions[0].lang;
        lines.textContent = text[choice.value];
      };
      choice.addEventListener('change', read);
      choice.hidden = variants.length < 2;
      const source = create('p', 'jb-credit', 'Lyrics from the selected recording on Suno.');
      reader.replaceChildren(choice, lines, source);
      read();
    } catch {
      songbook = undefined;
      reader.textContent = 'Lyrics couldn’t load. Close this window and try again.';
    }
  }

  function showNotes(row, open) {
    row.querySelector('.jb-notes').hidden = !open;
    row.querySelectorAll('[aria-expanded]').forEach(el => el.setAttribute('aria-expanded', String(open)));
  }

  function rowFor(release, track, i) {
    const row = create('li');
    const canListen = available(release, track);
    const button = create('button', 'jb-track');
    const number = create('span', 'jb-index', pad(i + 1));
    const title = create('span', 'jb-song');
    label(title, track.title);
    button.append(number, title, create('span', 'jb-time', time(track.seconds)));
    const toggle = create('button', 'jb-toggle');
    toggle.setAttribute('aria-label', 'Production notes for ' + track.title);
    toggle.append(icon('down'));
    const panel = create('div', 'jb-notes');
    panel.id = 'jb-notes-' + i;
    panel.hidden = true;
    panel.append(create('h3', 'jb-overline', 'Production idea'), create('p', '', track.note));
    row.append(button);
    if (canListen && track.lyrics) {
      const read = create('button', 'jb-read');
      read.setAttribute('aria-label', 'Read lyrics for ' + track.title);
      read.setAttribute('aria-haspopup', 'dialog');
      read.title = 'Read lyrics';
      read.append(icon('book'));
      read.addEventListener('click', () => openLyrics(track));
      row.append(read);
    }
    const disclosure = canListen ? toggle : button;
    disclosure.setAttribute('aria-controls', panel.id);
    disclosure.setAttribute('aria-expanded', 'false');
    disclosure.addEventListener('click', () => {
      showNotes(row, panel.hidden);
      if (!canListen) updateLocation(hash(release, panel.hidden ? null : i));
    });
    if (canListen) {
      button.setAttribute('aria-label', 'Select track ' + pad(i + 1) + ', ' + track.title + ', ' + time(track.seconds));
      button.setAttribute('aria-controls', player.id);
      button.addEventListener('click', () => select(release, i));
    } else {
      button.append(icon('down'));
      button.classList.add('jb-notes-only');
    }
    if (canListen) {
      toggle.title = 'Production notes';
      row.append(toggle);
    }
    row.append(panel);
    return row;
  }

  function markSelection() {
    [...list.children].forEach((row, i) => {
      const current = selected?.release === album && selected.i === i;
      const btn = row.querySelector('.jb-track');
      if (current) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
      row.classList.toggle('is-selected', current);
      row.querySelector('.jb-index').replaceChildren(current ? icon('wave') : pad(i + 1));
    });
  }

  function updateLocation(fragment) {
    if (location.hash !== fragment) history.replaceState(null, '', fragment);
    markNavigation();
  }

  function markNavigation() {
    const active = ['#sound-lab', '#soundtracks'].includes(location.hash) ? location.hash : '#collection';
    document.querySelectorAll('.jb-bar a').forEach(a => {
      if (a.hash === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function adjacent(direction) {
    if (!selected) return -1;
    const { release, i } = selected;
    for (let j = i + direction; j >= 0 && j < release.tracks.length; j += direction) {
      if (available(release, release.tracks[j])) return j;
    }
    return -1;
  }

  function revealPlayer() {
    now.focus({ preventScroll: true });
    const rect = player.getBoundingClientRect();
    if (rect.top < 70 || rect.bottom > innerHeight) player.scrollIntoView({ block: 'start' });
  }

  function select(release, i, reveal = true) {
    const track = release.tracks[i];
    if (!available(release, track)) return;
    if (album !== release) showAlbum(release);
    updateLocation(hash(release, i));
    if (selected?.release !== release || selected.i !== i) {
      selected = { release, i };
      // Tear down the old browsing context before adding the next one.
      frameHost.replaceChildren();
      player.hidden = false;
      byId('jb-number').textContent = release.title + ' · ' + pad(i + 1) + ' / ' + pad(release.tracks.length);
      label(now, track.title);
      cover(player.querySelector('img'), release);
      byId('jb-fallback').href = 'https://suno.com/song/' + track.suno;
      previous.disabled = adjacent(-1) < 0;
      next.disabled = adjacent(1) < 0;
      markSelection();
      const frame = document.createElement('iframe');
      frame.title = 'Suno player for ' + track.title;
      frame.loading = 'lazy';
      frame.allow = 'encrypted-media; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.height = '176';
      frame.src = 'https://suno.com/embed/' + track.suno;
      frameHost.append(frame);
    }
    if (reveal) revealPlayer();
  }

  for (const [button, step] of [[previous, -1], [next, 1]]) {
    button.addEventListener('click', () => {
      const i = adjacent(step);
      if (i < 0) return;
      select(selected.release, i, false);
      if (button.disabled) (step < 0 ? next : previous).focus({ preventScroll: true });
    });
  }
  byId('jb-close').addEventListener('click', () => {
    const target = list.querySelector('[aria-current]') || byId('jb-title');
    frameHost.replaceChildren();
    player.hidden = true;
    selected = null;
    markSelection();
    updateLocation(hash(album));
    target.focus();
  });
  listen.addEventListener('click', () => {
    const i = selected?.release === album ? selected.i : album.tracks.findIndex(track => available(album, track));
    select(album, i);
  });

  function serviceLinks() {
    const links = byId('jb-services');
    links.replaceChildren();
    if (!album.public) return;
    const services = { ...album.services };
    if (uuid(album.sunoAlbum)) services.Suno = 'https://suno.com/album/' + album.sunoAlbum;
    for (const [name, url] of Object.entries(services)) {
      if (!safeAsset(url)?.startsWith('https://')) continue;
      const a = create('a', '', 'View on ' + name);
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.append(icon('external'));
      links.append(a);
    }
  }

  function showAlbum(release) {
    album = release;
    document.title = album.title + ' — JohnBox | John F. Villanueva';
    collection.dataset.theme = album.theme || 'sunset';
    const art = document.querySelector('.jb-cover');
    cover(art.querySelector('img'), album);
    label(art.querySelector('span'), album.title);
    const hero = document.querySelector('.jb-hero');
    const imageURL = safeAsset(album.cover);
    hero.style.setProperty('--art', imageURL ? 'url("' + imageURL + '")' : 'none');
    label(byId('jb-title'), album.title);
    byId('jb-edition').textContent = album === featured ? 'Featured release' : album.public ? 'In the collection' : 'Unreleased';
    byId('jb-type').textContent = album.format;
    const duration = Math.floor(album.tracks.reduce((s, t) => s + Math.round(t.seconds * 1000), 0) / 1000);
    byId('jb-facts').textContent = [album.year, album.tracks.length + (album.tracks.length === 1 ? ' track' : ' tracks'),
      Math.floor(duration / 60) + ' min ' + pad(duration % 60) + ' sec'].join('   ·   ');
    byId('jb-summary').textContent = album.summary;
    const page = byId('jb-page');
    page.hidden = !album.page;
    if (album.page) page.href = album.page;
    listen.hidden = !album.tracks.some(t => available(album, t));
    byId('jb-unreleased').hidden = !listen.hidden;
    byId('jb-message').textContent = '';
    serviceLinks();
    list.replaceChildren(...album.tracks.map((t, i) => rowFor(album, t, i)));
    document.querySelectorAll('.jb-tile').forEach(a => {
      if (a.hash === hash(album)) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    markSelection();
  }

  function renderShelf() {
    byId('jb-count').textContent = releases.length + (releases.length === 1 ? ' release' : ' releases');
    for (const release of releases) {
      const a = create('a', 'jb-tile');
      a.href = hash(release);
      const jacket = create('div', 'jb-jacket');
      const img = new Image(360, 360);
      img.loading = 'lazy';
      img.alt = '';
      cover(img, release);
      jacket.append(icon('disc'), img, icon('check'));
      const title = create('strong');
      label(title, release.title);
      a.append(jacket, title, create('span', '', release.format + ' · ' + (release.public ? release.year : 'Unreleased')));
      byId('jb-covers').append(a);
      if (['lab', 'soundtracks'].includes(release.section)) {
        const link = create('a');
        link.href = a.href;
        label(link, release.title);
        link.append(icon('arrow'));
        byId(release.section === 'lab' ? 'jb-experiments' : 'jb-games').append(link);
      }
    }
    for (const game of catalog.soundtracks || []) {
      const a = create('a', '', game.title);
      const href = safeAsset(game.href);
      if (!href || new URL(href).origin !== location.origin) continue;
      a.href = href;
      a.append(icon('external'));
      byId('jb-games').append(a);
    }
  }

  byId('jb-about').addEventListener('click', () => {
    openDialog('Album notes', album.title,
      create('p', 'jb-genres', (album.genres || []).join('  ·  ')),
      ...(album.description || [album.summary]).map(text => create('p', '', text))
    );
  });
  let feedback;
  byId('jb-share').addEventListener('click', async () => {
    const url = new URL(hash(album), location.href).href;
    const message = byId('jb-message');
    try {
      await navigator.clipboard.writeText(url);
      message.textContent = 'Album link copied';
      clearTimeout(feedback);
      feedback = setTimeout(() => { message.textContent = ''; }, 3000);
    } catch {
      window.prompt('Copy this album link', url);
    }
  });

  function navigate(initial = false) {
    markNavigation();
    const [slug, number, view] = location.hash.slice(1).split('/');
    const release = releases.find(a => a.slug === slug);
    if (!album || (release && album !== release)) showAlbum(release || featured);
    if (!release) {
      if (initial && ['sound-lab', 'soundtracks'].includes(slug)) byId(slug).scrollIntoView();
      return;
    }
    const i = Number(number) - 1;
    if (Number.isInteger(i) && album.tracks[i]) {
      if (view !== 'notes' && available(album, album.tracks[i])) {
        select(album, i);
      } else {
        const row = list.children[i];
        showNotes(row, true);
        row.querySelector('[aria-expanded]').focus({ preventScroll: true });
        row.scrollIntoView({ block: 'center' });
      }
    } else if (!initial) {
      byId('jb-title').focus({ preventScroll: true });
      byId('johnbox--main').scrollIntoView();
    }
  }

  try {
    renderShelf();
    status.hidden = true;
    collection.hidden = false;
    navigate(true);
    window.addEventListener('hashchange', () => navigate());
    // Re-activating the same release link does not emit hashchange.
    document.querySelectorAll('#jb-covers, .jb-extra').forEach(section => {
      section.addEventListener('click', e => {
        const link = e.target.closest('a[href^="#"]');
        if (link && link.hash === location.hash) navigate();
      });
    });
  } catch {
    collection.hidden = true;
    showError();
  }
})();
