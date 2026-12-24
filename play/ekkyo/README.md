# EKKYO album page

A static page at `/play/ekkyo/`. No build step. The player (`album.js`) and layout (`album.css`) are shared with `../chasing-tomorrow/`, so a change there shows up here too. `ekkyo.css` holds this album's colours and type.

## Add or replace a song

Follow the steps in `../chasing-tomorrow/README.md`. This album's `songs.json` has a few extra parts:

- `en` is the English title, and `blend` is the short line under it.
- Each lyric is `[seconds, "Japanese line", "English translation"]`. Leave the third part out when the line is already in English.

The two lyric fonts in `fonts/` only contain the characters used on this page. New lyrics with other kanji still show, in the reader's own system font.

## Artwork

`art/cover.webp` is the album cover. `gate`, `crossing` and `after` are the scenery for the three parts of the album, picked with `scene`. The `-phone` files are crops for narrow screens.
