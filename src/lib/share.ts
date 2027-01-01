import { fmtDate, type Incident, safeUrl } from './data.ts'

export const SITE = 'https://aceasif.github.io/breachmap-au/'

/** The public link for one incident: a small page with preview tags that opens the map on it. */
export const shareUrl = (id: string, site = SITE) => `${site}i/${id}.html`

/** The incident id in a "#incident=AU26-001" hash, or null. */
export const incidentFromHash = (hash: string) => /^#incident=([A-Za-z0-9-]+)$/.exec(hash)?.[1] ?? null

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** schema.org data for a share page: an Article about the organisation, based on the news source.
 *  Every "<" is written as < so text from the data cannot close the script tag. */
export function jsonLd(r: Incident, site = SITE): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${r.organisation}: ${r.status.toLowerCase()} cyber incident, ${fmtDate(r.date_reported)}`,
    description: r.summary,
    url: shareUrl(r.id, site),
    about: { '@type': 'Organization', name: r.organisation },
    isBasedOn: safeUrl(r.source_url)?.href,
    publisher: { '@type': 'Organization', name: 'BreachMap AU', url: site },
  }).replace(/</g, '\\u003c')
}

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
<script type="application/ld+json">${jsonLd(r, site)}</script>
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
