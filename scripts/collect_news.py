"""Collect possible Australian cyber incident stories from news RSS feeds.

Writes data/candidates.json for a person to review. It only READS
public/data/incidents_<year>.json (to skip stories already in the map) and never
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
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INCIDENT_FILES = sorted((ROOT / "public" / "data").glob("incidents_*.json"))  # every year; read-only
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
# First match wins: a rough sector and sub-sector guess for the reviewer to check.
# Use the same names as public/data/incidents_<year>.json (see the README's sub-sector table).
SECTOR_HINTS = [
    (r"health (fund|insur)", "Healthcare", "Health insurance"),
    (r"hospital", "Healthcare", "Hospitals"),
    (r"aged care|nursing home|retirement village", "Healthcare", "Aged care"),
    (r"pharmac|chemist", "Healthcare", "Pharmacy"),
    (r"\bgp\b|clinic|medical cent|dental|dentist|telehealth", "Healthcare", "Clinics & GPs"),
    (r"\bbank", "Finance", "Banking"),
    (r"insur", "Finance", "Insurance"),
    (r"lender|\bloans?\b|mortgage|credit provider", "Finance", "Lending"),
    (r"broker|share trading|trading platform|\binvestment|\binvestor|super(annuation)? fund", "Finance", "Investing & trading"),
    (r"payment|remittance|foreign exchange|\bfx\b", "Finance", "Payments & FX"),
    (r"electricity|power (company|network|retailer)", "Energy & utilities", "Electricity"),
    (r"\bgas (company|network|retailer|supplier)", "Energy & utilities", "Gas"),
    (r"water (authority|utility|corporation)", "Energy & utilities", "Water"),
    (r"hosting|data cent|cloud provider", "Technology", "Hosting & cloud"),
    (r"managed service|\bit (provider|services)\b", "Technology", "IT services"),
    (r"software|saas|\bapp\b|platform", "Technology", "Software & SaaS"),
    (r"universit", "Education", "Universities"),
    (r"\btafe\b|college", "Education", "Colleges & TAFE"),
    (r"school", "Education", "Schools"),
    (r"council", "Government", "Local councils"),
    (r"\bcourts?\b|justice", "Government", "Courts & justice"),
    (r"hotel|resort", "Travel & hospitality", "Hotels & resorts"),
    (r"airline|airport|aviation", "Transport & logistics", "Aviation"),
    (r"supermarket", "Retail", "Supermarkets & liquor"),
]
SECTOR_HINTS = [(re.compile(p, re.I), s, sub) for p, s, sub in SECTOR_HINTS]
# First match wins: a rough "how they got in" guess (entry_method) for the reviewer to check.
ENTRY_HINTS = [
    (r"third[- ]party|supplier|vendor|supply chain|service provider", "Vendor breach"),
    (r"credential|stolen (login|password)|log-?in details|account takeover", "Stolen logins"),
    (r"misconfigur|exposed (database|server|bucket)|publicly accessible|unsecured", "Misconfiguration"),
    (r"vulnerab|unpatched|zero-day|exploit|\bflaw\b", "Software flaw"),
    (r"phish|social engineer|impersonat", "Phishing"),
    (r"insider|former (staff|employee)|rogue (staff|employee)", "Insider"),
]
ENTRY_HINTS = [(re.compile(p, re.I), m) for p, m in ENTRY_HINTS]
# Words that point to a step on the incident timeline. The reviewer still takes the date from the source.
STATUS_HINTS = [
    (re.compile(r"leak site|listed|claim(s|ed)? (to have|responsibility)|threat actor claims", re.I), "claimed_date"),
    (re.compile(r"\bconfirm(s|ed)\b", re.I), "confirmed_date"),
    (re.compile(r"notif(y|ies|ied|ying)|(told|contact(ed|ing)|emailed|warn(ed|ing)) (customers|patients|members|students|staff|users)", re.I), "notified_date"),
]
DATE_FIELDS = ("claimed_date", "confirmed_date", "notified_date")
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
            **dict(zip(("suggested_sector", "suggested_sub_sector"), suggest_sector(text))),
            "suggested_entry_method": suggest_entry(text),
            "status_hints": status_hints(text),
        })
    return found


def suggest_sector(text: str) -> tuple[str, str]:
    """Guess (sector, sub_sector) from a story's words; ("", "General") when nothing fits."""
    for pat, sector, sub in SECTOR_HINTS:
        if pat.search(text):
            return sector, sub
    return "", "General"


def suggest_entry(text: str) -> str:
    """Guess entry_method from a story's words; "" when nothing fits."""
    return next((m for pat, m in ENTRY_HINTS if pat.search(text)), "")


def status_hints(text: str) -> list[str]:
    """Timeline fields (claimed_date, confirmed_date, notified_date) the story may give a date for."""
    return [field for pat, field in STATUS_HINTS if pat.search(text)]


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def load_incidents() -> list[dict]:
    out = []
    for path in INCIDENT_FILES:
        with path.open(encoding="utf-8") as f:  # read-only on purpose
            out += json.load(f)["incidents"]
    return out


def org_patterns(incidents: list[dict]) -> list[tuple[str, re.Pattern]]:
    """One whole-word pattern per incident, from its organisation name (bracketed notes dropped) and aliases."""
    out = []
    for r in incidents:
        base = re.sub(r"\s*\(.*?\)", "", r["organisation"])
        names = re.split(r"\s*/\s*", base) + (r.get("aliases") or [])
        names += [re.sub(r"\s+(Group|Limited|Ltd|Holdings)$", "", n) for n in names]  # "Woolworths Group" -> "Woolworths"
        names = sorted({n for n in names if len(n) >= 3})
        if names:
            alts = "|".join(re.escape(n).replace("'", "['’]") for n in names)  # straight or curly apostrophe
            out.append((f"{r['id']} {r['organisation']}", re.compile(rf"(?<!\w)(?:{alts})(?!\w)", re.I)))
    return out


def on_site(c: dict, patterns: list[tuple[str, re.Pattern]]) -> list[str]:
    """Site incidents whose organisation the story names: likely a follow-up, not a new incident."""
    text = f"{c['title']} {c['summary']}"
    return [label for label, pat in patterns if pat.search(text)]


def actor_patterns(incidents: list[dict]) -> list[tuple[str, re.Pattern]]:
    """Known group names from the data ("Qilin (claimed)" -> "Qilin"), matched as whole words, case-sensitive."""
    names = {re.sub(r"\s*\(claimed\)$", "", r.get("threat_actor") or "", flags=re.I).strip() for r in incidents}
    names = sorted(n for n in names if len(n) >= 3 and not n.isdigit())  # bare numbers like "2019" match too much
    return [(n, re.compile(rf"(?<!\w){re.escape(n)}(?!\w)")) for n in names]


def actor_hints(c: dict, patterns: list[tuple[str, re.Pattern]]) -> list[str]:
    """Known threat actors the story names. A hint for threat_actor only: check the story."""
    text = f"{c['title']} {c['summary']}"
    return [name for name, pat in patterns if pat.search(text)]


def url_key(url: str) -> str:
    """The same story under another address counts once: no http/https, www., tracking tags (utm_*), #part or end slash."""
    p = urllib.parse.urlsplit(url.strip())
    query = urllib.parse.urlencode([(k, v) for k, v in urllib.parse.parse_qsl(p.query) if not k.lower().startswith("utm_")])
    host = p.netloc.lower().removeprefix("www.")
    return f"{host}{p.path.rstrip('/')}" + (f"?{query}" if query else "")


def merge(old: list[dict], new: list[dict], skip: set[str]) -> list[dict]:
    """Keep earlier candidates (a reviewer may be part-way through), add new ones, drop ones already mapped.
    Addresses are compared by url_key(), so one story reached by two links stays one candidate."""
    by_url = {}
    for c in old + new:
        by_url.setdefault(url_key(c["url"]), c)
    skip = {url_key(u) for u in skip}
    return sorted((c for k, c in by_url.items() if k not in skip), key=lambda c: c["published"], reverse=True)


def main() -> int:
    assert all(OUT.resolve() != p.resolve() for p in INCIDENT_FILES)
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
    incidents = load_incidents()
    candidates = merge(old, new, {r["source_url"] for r in incidents})
    patterns, actors = org_patterns(incidents), actor_patterns(incidents)
    for c in candidates:
        c["already_on_site"] = on_site(c, patterns)
        c["threat_actor_hints"] = actor_hints(c, actors)
        if "suggested_sub_sector" not in c:  # candidates saved before sub-sectors existed
            c["suggested_sector"], c["suggested_sub_sector"] = suggest_sector(f"{c['title']} {c['summary']}")
        if "suggested_entry_method" not in c:  # candidates saved before entry_method existed
            c["suggested_entry_method"] = suggest_entry(f"{c['title']} {c['summary']}")
        if "status_hints" not in c:  # candidates saved before the status timeline existed
            c["status_hints"] = status_hints(f"{c['title']} {c['summary']}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "note": "Possible incidents for review. Not shown on the site. Copy checked ones into public/data/incidents_<year>.json by hand, "
                "with a sector and sub_sector (suggested_sector and suggested_sub_sector are only guesses). "
                "already_on_site lists site incidents the story names: usually a follow-up to update, not a new incident. "
                "suggested_entry_method is a guess: set entry_method only if the story says how the attackers got in. "
                "threat_actor_hints lists known groups the story names: set threat_actor only if the story says that group did it. "
                "status_hints names the timeline dates (claimed_date, confirmed_date, notified_date) the story may support: "
                "fill one only with a date the source states.",
        "updated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "feed_errors": errors,
        "candidates": candidates,
    }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    fresh = sum(not c["already_on_site"] for c in candidates)
    print(f"Wrote {len(candidates)} candidates ({fresh} not matching a site organisation) to {OUT.relative_to(ROOT)}")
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
    assert (abc[0]["suggested_sector"], abc[0]["suggested_sub_sector"]) == ("Healthcare", "Hospitals"), abc[0]
    assert suggest_sector("Regional bank hit by DDoS") == ("Finance", "Banking")
    assert suggest_sector("Private health insurer confirms breach") == ("Healthcare", "Health insurance")
    assert suggest_sector("Mosman Council investigates breach") == ("Government", "Local councils")
    assert suggest_sector("Footy club hacked") == ("", "General")
    assert all(r.get("sub_sector") for r in load_incidents()), "every incident needs a sub_sector"
    assert suggest_entry("Hackers used stolen credentials to log in") == "Stolen logins"
    assert suggest_entry("Breach at a third-party supplier exposed data") == "Vendor breach"
    assert suggest_entry("Misconfigured server left records open") == "Misconfiguration"
    assert suggest_entry("Attackers exploited an unpatched server") == "Software flaw"
    assert suggest_entry("Council hit by ransomware") == ""
    methods = {"Vendor breach", "Stolen logins", "Misconfiguration", "Software flaw", "Phishing", "Insider"}
    assert all(r.get("entry_method", "") in methods | {""} for r in load_incidents()), "unknown entry_method"
    assert status_hints("Qilin listed the company on its leak site") == ["claimed_date"]
    assert status_hints("Insurer confirms breach and has notified customers") == ["confirmed_date", "notified_date"]
    assert status_hints("Council investigates outage") == []
    for r in load_incidents():  # optional timeline dates must be real YYYY-MM-DD dates in 2026
        for f in DATE_FIELDS:
            if r.get(f):
                assert datetime.strptime(r[f], "%Y-%m-%d").year == 2026, (r["id"], f, r[f])
    assert "<" not in abc[0]["summary"] and "&amp;" not in abc[0]["summary"], abc[0]["summary"]
    it = parse_feed(sample, {"name": "iTnews", "needs_au": False})
    assert [c["url"] for c in it] == ["https://example.com/a", "https://example.com/b"], it
    assert not it[1]["mentions_australia"]
    merged = merge([dict(abc[0], title="kept")], it, skip={"https://example.com/b"})
    assert [c["title"] for c in merged] == ["kept"], merged
    pats = org_patterns([
        {"id": "AU26-001", "organisation": "Woolworths Group (Everyday Rewards)", "aliases": ["Woolies"]},
        {"id": "AU26-002", "organisation": "Canva"},
        {"id": "AU26-003", "organisation": "Dan Murphy's (My Dan's)"},
        {"id": "AU26-004", "organisation": "Australian Clinical Labs / SunDoctors"},
    ])
    hits = lambda t: [label.split()[0] for label in on_site({"title": t, "summary": ""}, pats)]
    assert hits("Fruit piles up as Woolworths hack bites") == ["AU26-001"]
    assert hits("WOOLIES customers warned") == ["AU26-001"]
    assert hits("Canvas outage hits universities") == [], "whole words only"
    assert hits("Dan Murphy’s members told to reset passwords") == ["AU26-003"], "curly apostrophe"
    assert hits("SunDoctors patients notified") == ["AU26-004"]
    assert hits("New council breach") == []
    assert load_incidents(), "incidents file should be readable"
    acts = actor_patterns([{"threat_actor": "Qilin (claimed)"}, {"threat_actor": "2019"}, {"threat_actor": ""}, {"threat_actor": "Play"}])
    assert [n for n, _ in acts] == ["Play", "Qilin"], acts
    hint = lambda t: actor_hints({"title": t, "summary": ""}, acts)
    assert hint("Qilin claims attack on clinic") == ["Qilin"]
    assert hint("Kids at play after the 2019 floods") == [], "case-sensitive, no bare numbers"
    assert url_key("https://www.ABC.net.au/news/x/?utm_source=rss&id=2#top") == url_key("http://abc.net.au/news/x?id=2")
    assert url_key("https://a.com/x?id=1") != url_key("https://a.com/x?id=2"), "real query parts still count"
    c = lambda u, d="2026-12-01": {"url": u, "published": d}
    got = merge([c("https://a.com/story")], [c("https://www.a.com/story/?utm_medium=feed"), c("https://b.com/s")], {"http://b.com/s/"})
    assert [x["url"] for x in got] == ["https://a.com/story"], got
    print("self-test passed")


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        self_test()
    else:
        sys.exit(main())
