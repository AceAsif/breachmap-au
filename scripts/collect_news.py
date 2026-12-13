"""Collect possible Australian cyber incident stories from news RSS feeds.

Writes data/candidates.json for a person to review. It only READS
public/data/incidents_2026.json (to skip stories already in the map) and never
writes to it: adding an incident is always a manual edit.

Usage:
    python scripts/collect_news.py             # fetch feeds, update data/candidates.json
    python scripts/collect_news.py --self-test # offline checks, no network
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INCIDENTS = ROOT / "public" / "data" / "incidents_2026.json"  # read-only
OUT = ROOT / "data" / "candidates.json"

# needs_au: the feed carries world news, so a story must also mention Australia.
FEEDS = [
    {"name": "ABC News", "url": "https://www.abc.net.au/news/feed/51120/rss.xml", "needs_au": True},
    {"name": "iTnews", "url": "https://www.itnews.com.au/RSS/rss.ashx", "needs_au": False},
    {"name": "Cyber Daily", "url": "https://www.cyberdaily.au/security?format=feed&type=rss", "needs_au": False},
]

INCIDENT_RE = re.compile(
    r"cyber[\s-]?(attack|incident|security incident)|data breach|ransomware|hack(ed|er|ers|ing)\b"
    r"|data (leak|theft)|leaked data|stolen data|extortion|malware|phishing|\bddos\b"
    r"|unauthori[sz]ed access|threat actor|dark web|leak site|credential stuffing",
    re.I,
)
AU_RE = re.compile(
    r"\baustralia(n|ns)?\b|\bnsw\b|new south wales|victoria(n)?\b|queensland|western australia|south australia"
    r"|tasmania|northern territory|\bact\b|canberra|sydney|melbourne|brisbane|perth|adelaide|hobart|darwin"
    r"|\basx\b|\boaic\b|\basd\b|\bacsc\b",
    re.I,
)
TAG_RE = re.compile(r"<[^>]+>")
USER_AGENT = "BreachMapAU-news-collector/1.0"


def clean(text: str | None) -> str:
    return re.sub(r"\s+", " ", html.unescape(TAG_RE.sub(" ", text or ""))).strip()


def parse_date(text: str | None) -> str:
    if not text:
        return ""
    try:
        return parsedate_to_datetime(text).astimezone(timezone.utc).date().isoformat()
    except (TypeError, ValueError):
        return text.strip()[:10]


def parse_feed(xml_bytes: bytes, feed: dict) -> list[dict]:
    """Parse RSS 2.0 items and keep those that look like Australian cyber incidents."""
    root = ET.fromstring(xml_bytes)
    found = []
    for item in root.iter("item"):
        title = clean(item.findtext("title"))
        link = (item.findtext("link") or "").strip()
        summary = clean(item.findtext("description"))[:500]
        text = f"{title} {summary}"
        hits = sorted({m.group(0).lower() for m in INCIDENT_RE.finditer(text)})
        au = bool(AU_RE.search(text))
        if not hits or not link.startswith(("https://", "http://")) or (feed["needs_au"] and not au):
            continue
        found.append({
            "id": hashlib.sha1(link.encode()).hexdigest()[:12],
            "title": title,
            "url": link,
            "published": parse_date(item.findtext("pubDate")),
            "feed": feed["name"],
            "summary": summary,
            "keywords": hits,
            "mentions_australia": au,
        })
    return found


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def known_urls() -> set[str]:
    with INCIDENTS.open(encoding="utf-8") as f:  # read-only on purpose
        return {r["source_url"] for r in json.load(f)["incidents"]}


def merge(old: list[dict], new: list[dict], skip: set[str]) -> list[dict]:
    """Keep earlier candidates (a reviewer may be part-way through), add new ones, drop ones already mapped."""
    by_url = {c["url"]: c for c in old}
    for c in new:
        by_url.setdefault(c["url"], c)
    return sorted((c for c in by_url.values() if c["url"] not in skip), key=lambda c: c["published"], reverse=True)


def main() -> int:
    assert OUT.resolve() != INCIDENTS.resolve()
    new, errors = [], []
    for feed in FEEDS:
        try:
            items = parse_feed(fetch(feed["url"]), feed)
            print(f"{feed['name']}: {len(items)} possible incident stories")
            new += items
        except Exception as e:  # one broken feed must not stop the others
            errors.append(f"{feed['name']}: {e}")
            print(f"{feed['name']}: FAILED {e}", file=sys.stderr)
    old = json.loads(OUT.read_text(encoding="utf-8"))["candidates"] if OUT.exists() else []
    candidates = merge(old, new, known_urls())
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "note": "Possible incidents for review. Not shown on the site. Copy checked ones into public/data/incidents_2026.json by hand.",
        "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "feed_errors": errors,
        "candidates": candidates,
    }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(candidates)} candidates to {OUT.relative_to(ROOT)}")
    return 1 if len(errors) == len(FEEDS) else 0


def self_test() -> None:
    sample = b"""<?xml version="1.0"?><rss><channel>
      <item><title>Sydney hospital hit by ransomware attack</title><link>https://example.com/a</link>
        <description>&lt;p&gt;Patient data &amp;amp; records stolen.&lt;/p&gt;</description>
        <pubDate>Mon, 07 Dec 2026 09:00:00 +1100</pubDate></item>
      <item><title>US retailer confirms data breach</title><link>https://example.com/b</link></item>
      <item><title>Footy finals preview</title><link>https://example.com/c</link></item>
      <item><title>Ransomware hits council</title><link>javascript:alert(1)</link></item>
    </channel></rss>"""
    abc = parse_feed(sample, {"name": "ABC", "needs_au": True})
    assert [c["url"] for c in abc] == ["https://example.com/a"], abc
    assert abc[0]["published"] == "2026-12-06" and "ransomware" in abc[0]["keywords"]
    assert "<" not in abc[0]["summary"] and "&amp;" not in abc[0]["summary"], abc[0]["summary"]
    it = parse_feed(sample, {"name": "iTnews", "needs_au": False})
    assert [c["url"] for c in it] == ["https://example.com/a", "https://example.com/b"], it
    assert not it[1]["mentions_australia"]
    merged = merge([dict(abc[0], title="kept")], it, skip={"https://example.com/b"})
    assert [c["title"] for c in merged] == ["kept"], merged
    assert known_urls(), "incidents file should be readable"
    print("self-test passed")


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        self_test()
    else:
        sys.exit(main())
