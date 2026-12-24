# Chasing Tomorrow album page

A static page at `/play/chasing-tomorrow/`. No build step. Serve the repository root with `python3 -m http.server 8000` and open http://localhost:8000/play/chasing-tomorrow/. That simple server cannot jump to the middle of a song, but the live site can.

## Add or replace a song

1. Put the MP3 in `audio/`. The current files are 160 kbps, about 4 MB each, so phones start quickly.
2. In `songs.json`, set the song's `file` to that name and `seconds` to its length. Songs play in the order listed.
3. `lyrics` is a list of verses, and each verse is a list of `[seconds, "line"]` pairs. The seconds say when the line starts. If a new recording has different timing, update them.
4. Run `python3 check-site.py`. It checks that every MP3 exists and the lyric times run in order.

## Artwork

`art/cover.webp` is the album cover. `dusk`, `night` and `dawn` are one matching coastline at three times of day, and each part of the album picks one with `scene`. The `-phone` files are crops for narrow screens, where the scenery shows above the cover and at the start of each part.
