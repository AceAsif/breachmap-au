import { fmtDate, type Incident } from './data.ts'

export const SITE = 'https://aceasif.github.io/breachmap-au/'

/** The public link for one incident: a small page with preview tags that opens the map on it. */
export const shareUrl = (id: string, site = SITE) => `${site}i/${id}.html`

/** The incident id in a "#incident=AU26-001" hash, or null. */
export const incidentFromHash = (hash: string) => /^#incident=([A-Za-z0-9-]+)$/.exec(hash)?.[1] ?? null

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** HTML for dist/i/<id>.html: Open Graph and Twitter tags for link previews, then a redirect to the map. */
export function sharePage(r: Incident, site = SITE): string {
  const title = esc(`${r.organisation}: ${r.status.toLowerCase()} cyber incident, ${fmtDate(r.date_reported)}`)
  const desc = esc(r.summary)
  const url = esc(shareUrl(r.id, site))
  const target = `../?year=${r.date_reported.slice(0, 4)}#incident=${encodeURIComponent(r.id)}`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | BreachMap AU</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="BreachMap AU">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta http-equiv="refresh" content="0; url=${target}">
<style>body{font:16px/1.5 system-ui,sans-serif;margin:40px;background:#fff;color:#111}</style>
</head>
<body>
<p>Opening <a href="${target}">${esc(r.organisation)} on BreachMap AU</a>…</p>
<script>location.replace(${JSON.stringify(target)})</script>
</body>
</html>
`
}

/** sitemap.xml: the map, then every incident's share page, so search engines find each incident. */
export function sitemap(incidents: Incident[], site = SITE): string {
  // No <lastmod>: the report date is not when the page last changed, and a wrong one is worse than none.
  const url = (loc: string) => `<url><loc>${esc(loc)}</loc></url>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[url(site), ...incidents.map(r => url(shareUrl(r.id, site)))].join('\n')}
</urlset>
`
}
