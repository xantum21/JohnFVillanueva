// Only render playback controls for recordings explicitly added to the catalog.
(async () => {
  const player = document.getElementById('johnbox--player');
  const audio = document.getElementById('johnbox--audio');
  const now = document.getElementById('johnbox--now');
  const prev = document.getElementById('johnbox--prev');
  const next = document.getElementById('johnbox--next');
  if (!player || !audio || !now || !prev || !next) return;
  let catalog;
  try {
    const response = await fetch('./catalog.json');
    if (!response.ok) return;
    catalog = await response.json();
  } catch { return; }
  if (!catalog || typeof catalog !== 'object') return;
  const queue = [];
  const safeAsset = value => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, location.href);
      return url.protocol === 'https:' || (url.origin === location.origin && url.protocol === 'http:') ? url.href : null;
    } catch { return null; }
  };
  for (const album of document.querySelectorAll('[data-album]')) {
    const entry = catalog[album.dataset.album];
    if (!entry || typeof entry !== 'object') continue;
    const cover = album.querySelector('[data-cover]');
    const coverURL = safeAsset(entry.cover);
    if (cover && coverURL) {
      const img = document.createElement('img');
      img.alt = album.querySelector('h2')?.textContent.trim() + ' album artwork';
      img.addEventListener('error', () => img.remove(), {once:true});
      img.src = coverURL;
      cover.append(img);
    }
    for (const slot of album.querySelectorAll('[data-track]')) {
      const src = safeAsset(entry.tracks?.[slot.dataset.track]);
      if (!src) continue;
      const title = slot.parentElement.querySelector('span').textContent;
      const index = queue.push({src,title}) - 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Play';
      btn.setAttribute('aria-label', 'Play ' + title);
      btn.addEventListener('click', () => play(index));
      slot.append(btn);
    }
  }
  let current = -1;
  function play(index) {
    if (index < 0 || index >= queue.length) return;
    current = index;
    player.hidden = false;
    now.textContent = queue[index].title;
    audio.src = queue[index].src;
    prev.disabled = index === 0;
    next.disabled = index === queue.length - 1;
    audio.play().catch(() => { now.textContent = queue[index].title + ' — press play to listen.'; });
  }
  prev.addEventListener('click', () => play(current - 1));
  next.addEventListener('click', () => play(current + 1));
  audio.addEventListener('ended', () => { if (current + 1 < queue.length) play(current + 1); });
  audio.addEventListener('error', () => { if(current >= 0) now.textContent = queue[current].title + ' — audio unavailable.'; });
})();
