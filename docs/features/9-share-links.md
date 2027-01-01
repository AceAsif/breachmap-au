# 9. Share links

Branch: `feature/share-links`

## What it does
- Every incident has its own link: `https://aceasif.github.io/breachmap-au/i/<id>.html` (for example `.../i/AU26-144.html`).
- `npm run build` writes one small page per incident to `dist/i/`. Each has Open Graph and Twitter tags (title such as "National Australia Bank: confirmed cyber incident, 9 Dec 2026", the summary as description, canonical URL), so chat apps and social sites show a preview without running JavaScript.
- Each page also has schema.org data (JSON-LD): an `Article` about the organisation, with the news source as `isBasedOn` (http and https links only). Search engines can read it; it has no dates beyond the headline, because the data has no "published on this site" date.
- The page then forwards at once to the map at `#incident=<id>`, which opens that incident in the side panel and scrolls to the map. A plain link is shown if forwarding is blocked.
- The incident panel has a **Link to this incident** box with a **Copy link** button.
- The main page now has site-level Open Graph tags too.

## Files changed
- `src/lib/share.ts` (new): `shareUrl()`, `incidentFromHash()`, `sharePage()`.
- `vite.config.ts`: build plugin that writes `i/<id>.html` for every incident.
- `tsconfig.json`: `allowImportingTsExtensions` and `resolveJsonModule` (config and tests share `share.ts`).
- `src/App.tsx`: opens the incident named in `#incident=<id>` on load and on hash change.
- `src/components/DetailPanel.tsx`: share box and copy button.
- `index.html`: site-level preview tags.
- `src/index.css`: `.share` styles.
- `tests/share.test.ts` (new).

## Test results
- `npm test`: 14/14 pass (4 new: link and hash round-trip, bad hashes rejected; each page has the tags, canonical URL and redirect; data text is escaped; every id is safe as a file name).
- `npm run build`: passes and writes 243 pages to `dist/i/`.
- Browser check (`vite preview`, Chrome): `/breachmap-au/i/AU26-144.html` forwarded to `#incident=AU26-144` with National Australia Bank open; **Copy link** put `https://aceasif.github.io/breachmap-au/i/AU26-144.html` on the clipboard; the raw page's `og:title` is correct. No page errors.

## Limits
- No preview image (`og:image`): previews show text only. A picture would need an image file made for the site.
- Share pages exist only after a build and deploy; under `npm run dev` use `#incident=<id>` on the main page instead.
- The site address is fixed in `src/lib/share.ts` (`SITE`), as in the RSS PR.
- Previews come from the data at build time; a corrected summary shows after the next deploy, and social sites may keep an old preview cached.
