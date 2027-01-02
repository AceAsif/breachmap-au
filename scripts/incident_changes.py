"""Writes public/data/incident_changes.json: for each incident id, the merged changes to it, from git history.

Usage: python scripts/incident_changes.py   (run on main after a data PR is merged, then commit the file)
Each change is {"date", "pr", "fields"}: the commit date, the PR number from the commit title (or null),
and the fields whose value changed. The first version of an incident is not a change.
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data" / "incident_changes.json"


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True, encoding="utf-8", check=True).stdout


def versions(rev: str) -> dict:
    """Every incident in every year file at one commit, by id."""
    out = {}
    for path in git("ls-tree", "--name-only", rev, "public/data/").split():
        if re.fullmatch(r"public/data/incidents_\d{4}\.json", path):
            out.update({r["id"]: r for r in json.loads(git("show", f"{rev}:{path}"))["incidents"]})
    return out


def changes(history: list[tuple[str, str, dict]]) -> dict:
    """history: (date, commit title, incidents by id), oldest first -> {id: [change, ...]} newest first."""
    log, prev = {}, {}
    for date, title, cur in history:
        pr = re.search(r"\(#(\d+)\)\s*$", title)
        for i, r in cur.items():
            if i in prev and r != prev[i]:
                fields = sorted(k for k in set(r) | set(prev[i]) if r.get(k) != prev[i].get(k))
                log.setdefault(i, []).insert(0, {"date": date, "pr": int(pr[1]) if pr else None, "fields": fields})
        prev = cur
    return dict(sorted(log.items()))


def main() -> None:
    lines = git("log", "--first-parent", "--reverse", "--format=%H|%ad|%s", "--date=short", "--", "public/data/").splitlines()
    history = [(d, t, versions(h)) for h, d, t in (l.split("|", 2) for l in lines)]
    OUT.write_text(json.dumps(changes(history), indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {OUT.relative_to(ROOT)}")


def self_test() -> None:
    a = {"X": {"id": "X", "summary": "a"}}
    b = {"X": {"id": "X", "summary": "b", "aliases": ["x"]}, "Y": {"id": "Y"}}
    got = changes([("2026-01-01", "First", a), ("2026-01-02", "Fix (#3)", b), ("2026-01-03", "Same", b)])
    assert got == {"X": [{"date": "2026-01-02", "pr": 3, "fields": ["aliases", "summary"]}]}, got
    print("self-test passed")


if __name__ == "__main__":
    import sys
    self_test() if "--self-test" in sys.argv else main()
