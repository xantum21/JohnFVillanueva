# JohnBox — The Music Room

The static page at `/play/johnbox/` uses the portfolio’s v27 header, footer, fonts and navigation. No dependencies, API keys or build step are required. Serve the repository root with `python3 -m http.server 8000`, then open [JohnBox](http://localhost:8000/play/johnbox/). Opening the HTML directly from disk can block the JSON requests.

## Catalog edits

1. Add a release to the `releases` array in [catalog.json](catalog.json). Copy the structure of an existing release. Use a unique, stable lowercase slug with hyphens. The names `collection`, `sound-lab` and `soundtracks` are reserved.
2. Set `title`, `year`, `format` (Single, EP, LP, Deluxe or OST), `genres`, a short `summary` and a `description` array of paragraphs. Save as UTF-8. Use `sunset` or `crimson` for the theme. Place a rights-cleared, compressed square cover here and give its relative filename in `cover`.
3. Use `section` of `albums`, `lab` or `soundtracks`. Each entry appears on the shelf. Lab and soundtrack entries are also linked from their own sections. The top-level `soundtracks` list holds game links independently of soundtrack releases. Set `featured` to the slug to open on the first visit.
4. Enter tracks in release order, with `title`, actual recording length in decimal `seconds` and a `note` about the intended arrangement. The display truncates to whole seconds like Suno, after summing the unrounded times for an album. The array position is the track number. Reordering a release changes its numbered links.
5. For approved, publicly listed songs only, set the release’s `public` field to true and add each approved track’s `suno` UUID. A missing ID leaves a notes-only row. The optional `sunoAlbum` UUID and `services` object (platform name to HTTPS album URL) add streaming links. Confirm visibility in Suno and check the embed in a signed-out browser first.
   An optional `page` holds the site path of an album’s own page, such as `/play/chasing-tomorrow/`, and adds a “Full album page” button.
6. For a verified public lyric sheet, put `"lyrics": true` on the track. Add an entry in [lyrics.json](lyrics.json) keyed by the same recording UUID. Supported fields are `en`, `ja`, `romaji` and `translation`. Use plain text with newline escapes. Omit any unavailable versions. The reader loads this file on demand. The English and Japanese sheets use Suno’s aligned words for the selected public recordings, checked against the matching lyric text, without production directions.

## Before sharing

Everything in this repository is public, including history. A hidden button cannot protect a link-only recording. For a forthcoming album, use `"public": false` and include only approved display text, durations and cover art. Omit song IDs, album IDs, external links, lyrics and alternate takes entirely. Never add account data, raw prompts, private URLs or audio binaries. This site has no live account connection. Recheck public status if a recording changes.

The supplied cover art is stored locally at Suno’s 360-pixel size. The Chasing Tomorrow sleeve artwork retains its original lettering. Its catalog sequence is the complete fifteen-track LP.

## Playback and review

- Try `#chasing-tomorrow`, `#chasing-tomorrow/7`, `#ekkyo` and `#ekkyo/4`. The last opens the Seventh Window player. Append `/notes` to a numbered track link to read production notes without replacing the current song. Direct album links load no iframe. Public song links load one paused Suno embed.
- Open player or select a song, then press play inside the iframe. Check pause, seeking and the direct Suno link while signed out. Confirm the previous and next buttons select a track, stop at the ends and skip unlisted recordings. They do not start playback.
- Check the seek bar on phones and desktops. The player spans both columns. Below 504 CSS pixels of available space, the iframe stays below Suno’s 320-pixel artwork breakpoint to keep the timeline usable.
- Switching a shelf entry, reading lyrics or opening notes preserves the current embed. The player identifies its own release independently of the shelf. Selecting a new public song removes the previous iframe first. Closing the player removes it entirely.
- No supported parent-page playback API was verified. The app does not infer playback, control volume or seeking, or automatically advance. A cross-origin iframe can report a load even when the service fails. The direct link remains available.
- Test keyboard focus, Escape in dialogs, Japanese titles, reduced motion, light and dark themes, a phone viewport and blocked media. Check the Games and Study Hall links from Projects & Play.
- Run `python3 check-site.py` and `node --check play/johnbox/music.js` from the repository root before review. The site check validates metadata and links, flags identifiers in draft entries, and checks that every published lyric sheet belongs to a listed public selection. It cannot inspect live Suno visibility.
