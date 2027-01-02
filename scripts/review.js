// Logic for scripts/review.html (kept apart so tests/review.test.ts can check it).

/** The candidate list from a candidates.json text; throws when it is not one. */
export function parseCandidates(text) {
  const d = JSON.parse(text)
  if (!Array.isArray(d?.candidates)) throw new Error('no "candidates" list')
  return d.candidates.filter(c => c && typeof c.id === 'string' && typeof c.url === 'string')
}

/** Incident drafts for the kept stories: only what the story gives for sure, the rest blank to fill in by hand.
 *  The sector is the collector's guess; check it. `id` is left blank: pick the next free one. */
export function drafts(kept) {
  return kept.map(c => ({
    id: '',
    date_reported: c.published,
    month: String(c.published).slice(0, 7),
    organisation: '',
    sector: c.suggested_sector || '',
    sub_sector: c.suggested_sub_sector || 'General',
    attack_type: '',
    status: '',
    state: '',
    place: '',
    location_basis: '',
    lat: null,
    lon: null,
    affected_count: null,
    affected_text: '',
    threat_actor: '',
    summary: '',
    source_url: c.url,
  }))
}
