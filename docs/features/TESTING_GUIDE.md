# Testing guide: 10 new features

There is no preview deploy for pull requests: `deploy.yml` only publishes `main`. So test each branch on your PC before merging, and check the live site after merging.

## How to run one branch

```
git fetch origin
git checkout <branch>
npm ci
npm test              # all tests should pass
npm run dev           # open http://localhost:5173/breachmap-au/
```

Some features only exist after a build (marked **build** below). For those use:

```
npm run build
npm run preview       # open http://localhost:4173/breachmap-au/
```

Each feature also has a report in `docs/features/` on its own branch, with files changed, test results and limits.

**Merge order:** all branches start from `main`. PRs #13 and #15 both add CSV columns (and so does PR #8), and most PRs add a menu link in `src/App.tsx`. After merging one, the next may need a rebase. Keep both sides of each conflict.

---

## 1. Timeline player
Branch `feature/timeline-player` · PR https://github.com/AceAsif/breachmap-au/pull/9 · `npm run dev`

1. Under the filters, find the **Play 2026** button and a slider that reads "All of 2026".
2. Click **Play 2026**. Every 1.2 seconds the label moves Jan, Feb, Mar… and the map, the count ("x of 243 incidents") and the Month drop-down follow.
3. Click **Pause**. It stops.
4. Drag the slider to March. The count shows 1 incident.
5. Drag it all the way left. The count shows all incidents again.

## 2. Stats page
Branch `feature/stats-page` · PR https://github.com/AceAsif/breachmap-au/pull/10 · `npm run dev`

1. Click **Stats** in the top menu. The address ends in `#/stats`.
2. See three cards: Confirmed or only claimed (with percentages), By sector, By state.
3. Below, a table with 12 months. Each row's Confirmed + Claimed + Attempted equals its Incidents number.
4. Click **Back to the map**. The map page returns.

## 3. Am I affected?
Branch `feature/am-i-affected` · PR https://github.com/AceAsif/breachmap-au/pull/11 · `npm run dev`

1. Click **Am I affected?** in the menu.
2. Type `nab` in the search box. National Australia Bank appears. Tick it.
3. Search `woolworths` and tick it. The right side says "2 incidents at 2 of your organisations" and shows both, newest first, with source links.
4. Reload the page. The ticks are still there.
5. Click **Clear my list**. The right side says "Nothing ticked yet".
6. Optional: in a private window, the page still works (the list just is not kept).

## 4. Weekly digest (RSS)
Branch `feature/rss-digest` · PR https://github.com/AceAsif/breachmap-au/pull/12 · **build**

1. Run `npm run build`, then `npm run preview`.
2. In the footer, click **Weekly digest (RSS)**. The browser shows XML.
3. Check it has up to 12 `<item>` entries, newest week first, titled like "Week of 7 Dec 2026: 35 new incidents".
4. Optional: paste `http://localhost:4173/breachmap-au/feed.xml` into a feed reader or an online RSS validator. After merging, use `https://aceasif.github.io/breachmap-au/feed.xml`.

## 5. Incident status timeline
Branch `feature/incident-status` · PR https://github.com/AceAsif/breachmap-au/pull/13 · `npm run dev`

1. Search `Shine Aviation` and click its row in the table.
2. In the side panel, under **Timeline**: "4 Apr 2026 Claimed by attackers", then "4 Apr 2026 First reported".
3. Search `University of Canberra`: the timeline shows "Confirmed by the organisation" on 6 May 2026.
4. Search `Woolworths`: only "First reported" (no other dates are known).
5. Run `python scripts/collect_news.py --self-test`. It prints "self-test passed".
6. Open `data/incidents_2026.csv`: the last three columns are `claimed_date,confirmed_date,notified_date`, mostly empty.

## 6. Hacker group pages
Branch `feature/threat-actor-pages` · PR https://github.com/AceAsif/breachmap-au/pull/14 · `npm run dev`

1. Click **Hacker groups** in the menu.
2. The top line says how many named groups there are and how many incidents have no group.
3. The first card is **Qilin** with the most incidents. Click it to open the list.
4. Go back to the map, search `Shine Aviation`, open it, and click the group name **Anubis (claimed)** in the panel. The Hacker groups page opens with Anubis expanded.
5. Run `python scripts/collect_news.py --self-test`. It prints "self-test passed".

## 7. Attack type filter (How they got in)
Branch `feature/attack-type-filter` · PR https://github.com/AceAsif/breachmap-au/pull/15 · `npm run dev`

1. In the filter bar, find **How they got in** next to Attack type.
2. Open it: Any or unknown, Insider, Phishing, Software flaw, Stolen logins, Vendor breach.
3. Pick **Software flaw**. The count shows 2 incidents. Click one: the panel shows a "How they got in" line.
4. Pick **Vendor breach**. The count shows 40.
5. Click **Clear filters**. It goes back to "Any or unknown" and all incidents.
6. The existing **Attack type** filter (Ransomware etc.) still works as before.

## 8. What to do now
Branch `feature/what-to-do-now` · PR https://github.com/AceAsif/breachmap-au/pull/16 · `npm run dev`

1. Click **What to do now** in the menu. Five sections appear (passwords, ID documents, bank or card, health, contact details).
2. Hover each link: they go only to idcare.org, oaic.gov.au or servicesaustralia.gov.au.
3. **Open the OAIC link by hand once.** It could not be checked automatically (the OAIC site blocks scripts).
4. Back on the map, search `Woolworths` and open it. The panel has a **What to do now** box listing "Names, emails, phone numbers, addresses or birth dates". Click it: the help page opens at that section.
5. Search `National Australia Bank` (no data taken): no box appears.

## 9. Share links
Branch `feature/share-links` · PR https://github.com/AceAsif/breachmap-au/pull/17 · **build**

1. Run `npm run build`, then `npm run preview`.
2. Open `http://localhost:4173/breachmap-au/i/AU26-144.html`. It jumps to the map with National Australia Bank open in the panel.
3. In the panel, click **Copy link** and paste somewhere: `https://aceasif.github.io/breachmap-au/i/AU26-144.html`.
4. View the page source of `http://localhost:4173/breachmap-au/i/AU26-144.html`: it has `og:title`, `og:description` and `twitter:card` tags.
5. After merging and deploying, paste a share link into a chat app or a social post box to see the text preview (no image).
6. Quick check with `npm run dev`: open `http://localhost:5173/breachmap-au/#incident=AU26-144`.

## 10. Open data downloads
Branch `feature/open-data-download` · PR https://github.com/AceAsif/breachmap-au/pull/18 · **build** (for the CSV)

1. Run `npm run build`, then `npm run preview`.
2. Above the **All incidents** table, find "Open data, all 243 incidents" with **Download CSV** and **Download JSON**.
3. Click **Download CSV**: `incidents_2026.csv` downloads and opens in a spreadsheet with a header row.
4. Click **Download JSON**: `incidents_2026.json` downloads.
5. Under `npm run dev` only the JSON button works; the CSV is copied in at build time.

---

## After merging everything
1. Wait for the **Deploy to GitHub Pages** action to finish.
2. Open https://aceasif.github.io/breachmap-au/ and repeat a short check of each feature above.
3. Check `https://aceasif.github.io/breachmap-au/feed.xml` and one share link such as `https://aceasif.github.io/breachmap-au/i/AU26-144.html`.
