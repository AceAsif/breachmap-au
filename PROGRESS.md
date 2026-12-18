# Progress - 10 site features (one branch and PR each)
Branch: docs/feature-testing-guide
Last updated: 2026-12-18

## Done
- Feature 1: feature/timeline-player - PR https://github.com/AceAsif/breachmap-au/pull/9
- Feature 2: feature/stats-page - PR https://github.com/AceAsif/breachmap-au/pull/10
- Feature 3: feature/am-i-affected - PR https://github.com/AceAsif/breachmap-au/pull/11
- Feature 4: feature/rss-digest - PR https://github.com/AceAsif/breachmap-au/pull/12
- Feature 5: feature/incident-status - PR https://github.com/AceAsif/breachmap-au/pull/13
- Feature 6: feature/threat-actor-pages - PR https://github.com/AceAsif/breachmap-au/pull/14
- Feature 7: feature/attack-type-filter - PR https://github.com/AceAsif/breachmap-au/pull/15
- Feature 8: feature/what-to-do-now - PR https://github.com/AceAsif/breachmap-au/pull/16
- Feature 9: feature/share-links - PR https://github.com/AceAsif/breachmap-au/pull/17
- Feature 10: feature/open-data-download - PR https://github.com/AceAsif/breachmap-au/pull/18
- Testing guide: docs/feature-testing-guide (this branch)

## Next step
- Review and merge the PRs (nothing merged). Rebase where PRs touch the same lines.

## Decisions
- Every branch starts from main; PRs touching the same lines (App.tsx menu, CSV header, vite.config.ts, tsconfig.json, PROGRESS.md) need a small rebase when merged one after another.
- New data fields stay empty unless a source supports them. See each docs/features report.

## Problems / questions for the user
- OAIC link in feature 8 could not be checked automatically (site blocks scripts); open it once by hand.
- See the "Limits" part of each docs/features report.
