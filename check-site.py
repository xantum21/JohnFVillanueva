#!/usr/bin/env python3
"""Pre-deploy checks for johnfvillanueva.com (2027 design).

Run from the repo root before every push:  python3 check-site.py
Checks: every internal link and asset resolves; public pages have a title,
description and canonical URL and are indexable; the sitemap matches real
pages; and the December 2026 privacy decisions stay in place (no employer
name, no dating page, no internal notes, no private playlist lyrics).
"""
import glob, json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
SITE = "https://johnfvillanueva.com"
SKIP_DIRS = ("./.git", "./play/Battle of Manila", "./node_modules")
problems, notes = [], []

def html_files():
    for path in sorted(glob.glob("**/*.html", recursive=True)):
        if not ("./" + path).startswith(SKIP_DIRS):
            yield path

class Refs(HTMLParser):
    def __init__(self):
        super().__init__(); self.refs = []; self.meta = {}; self.title = ""; self._t = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ("href", "src"):
            if a.get(k):
                self.refs.append(a[k])
        if tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content", "")
        if tag == "link" and a.get("rel") == "canonical":
            self.meta["canonical"] = a.get("href", "")
        self._t = tag == "title"
    def handle_data(self, d):
        if self._t: self.title += d
    def handle_endtag(self, tag):
        if tag == "title": self._t = False

def exists(ref, page):
    ref = ref.split("#")[0].split("?")[0]
    if not ref:
        return True
    target = ref.lstrip("/") if ref.startswith("/") else os.path.normpath(os.path.join(os.path.dirname(page), ref))
    if target in ("", "."):
        target = "index.html"
    if os.path.isdir(target):
        target = os.path.join(target, "index.html")
    return os.path.exists(target)

NEW_DESIGN = {"index.html", "work.html", "life.html", "timeline.html", "contact.html", "about.html", "projects.html",
              "resume.html", "stanford-certificate.html", "berkeley-certificate.html", "play/index.html",
              "play/chasing-tomorrow/index.html", "play/ekkyo/index.html", "play/john-cade/index.html", "play/study-hall/index.html", "dino-racers/index.html"}
pages = list(html_files())
for page in pages:
    text = open(page, encoding="utf-8", errors="ignore").read()
    p = Refs(); p.feed(text)
    for ref in p.refs:
        if re.match(r"^(https?:|mailto:|tel:|data:|#|javascript:)", ref):
            continue
        if not exists(ref, page):
            problems.append(f"{page}: broken link or asset -> {ref}")
    if page in NEW_DESIGN:
        if not p.title.strip(): problems.append(f"{page}: missing <title>")
        if not p.meta.get("description"): problems.append(f"{page}: missing meta description")
        if not p.meta.get("canonical", "").startswith(SITE): problems.append(f"{page}: missing canonical URL")
        if "noindex" in p.meta.get("robots", ""): problems.append(f"{page}: public page is set to noindex")

# sitemap
sitemap = open("sitemap.xml", encoding="utf-8").read()
for url in re.findall(r"<loc>([^<]+)</loc>", sitemap):
    rel = url.replace(SITE, "").lstrip("/")
    if not exists("/" + rel, "index.html"):
        problems.append(f"sitemap.xml lists a missing page: {url}")
for page in NEW_DESIGN - {"404.html"}:
    url = SITE + "/" + (page[:-10] if page.endswith("index.html") else page)
    if url not in sitemap:
        problems.append(f"sitemap.xml is missing {url}")

# Every song on an album page needs its MP3 and lyric times that only go forward.
def check_album(room):
    with open(room + "songs.json", encoding="utf-8") as f:
        album = json.load(f)
    for chapter in album["chapters"]:
        for song in chapter["songs"]:
            if not os.path.isfile(room + "audio/" + song["file"]):
                problems.append(f"{room}: missing MP3 {song['file']}")
            times = [line[0] for verse in song["lyrics"] for line in verse]
            if times != sorted(times) or (times and times[-1] >= song["seconds"]):
                problems.append(f"{room}: lyric times out of order in {song['title']}")

check_album("play/chasing-tomorrow/")
check_album("play/ekkyo/")

# December 2026 decisions
for path in glob.glob("**/*", recursive=True):
    if not os.path.isfile(path) or ("./" + path).startswith(SKIP_DIRS) or path == "check-site.py":
        continue
    if not path.endswith((".html", ".js", ".txt", ".xml", ".md", ".json", ".css")):
        continue
    t = open(path, encoding="utf-8", errors="ignore").read()
    if re.search(r"\b(JPMorgan|JPMC|J\.P\. Morgan|Chase\s+(?:Bank|branch|Business))", t):
        problems.append(f"{path}: names the current employer; keep the site employer-neutral")
for gone in ["dating.html", "assets/dating.css", "NEXT-STEPS.md", "AUDIT-2026-08-10.md", "README.txt"] + glob.glob("RELEASE-NOTES-*.md"):
    if os.path.exists(gone):
        problems.append(f"{gone} should not be published")
lyrics = "our-playlist/lyrics-data.js"
if os.path.exists(lyrics) and len(open(lyrics, encoding="utf-8").read()) > 2000:
    problems.append(f"{lyrics} contains song lyrics again")

print(f"Checked {len(pages)} HTML files.\n")
if problems:
    print("NEEDS ATTENTION")
    for item in problems:
        print("  -", item)
    sys.exit(1)
print("All checks passed. Safe to deploy.")
