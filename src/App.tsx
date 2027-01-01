import type { FeatureCollection } from 'geojson'
import { useEffect, useMemo, useState } from 'react'
import Charts from './components/Charts'
import DetailPanel from './components/DetailPanel'
import Filters from './components/Filters'
import IncidentTable from './components/IncidentTable'
import MapView, { groupPins, makeProjection, NAT, placeKey } from './components/Map'
import StatsPage from './components/StatsPage'
import AffectedCheck from './components/AffectedCheck'
import GroupsPage from './components/GroupsPage'
import HelpPage from './components/HelpPage'
import GlossaryPage from './components/GlossaryPage'
import StyleSwitch from './components/StyleSwitch'
import { incidentFromHash } from './lib/share'
import TimelinePlayer from './components/TimelinePlayer'
import { affectedLabel, bySize, countBy, type Dataset, type Filters as F, filterIncidents, fmtDate, type Incident, loadAllIncidents,emptyYearFallback, loadIncidents, loadJSON, MONTHS, NO_FILTERS, updateFilters, YEAR, YEARS } from './lib/data'

const EMBED = new URLSearchParams(location.search).has('embed')

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function Stats({ all }: { all: Incident[] }) {
  const [worst, worstN] = countBy(all, 'month')[0] ?? ['', 0]
  const biggest = bySize(all)[0]
  const big = biggest && affectedLabel(biggest)
  const figs: [string, string, boolean][] = [
    [String(all.length), 'incidents reported since 1 January', false],
    [String(worstN), `in ${worst ? MONTHS[+worst.slice(5) - 1] : '-'}, the worst month`, true],
    ...(biggest ? [[big[0].toUpperCase() + big.slice(1), `${biggest.organisation.split(' (')[0]}, the biggest breach`, false] as [string, string, boolean]] : []),
    [String(all.filter(r => r.status === 'Confirmed').length), 'confirmed by the organisation', false],
    [String(all.filter(r => r.attack_type === 'Ransomware').length), 'ransomware attacks or claims', false],
  ]
  return (
    <section className="hero"><div className="wrap">
      <h1>Australia logged {all.length} cyber incidents in {YEAR}{worst && `, and ${MONTH_NAMES[+worst.slice(5) - 1]} was the worst month`}</h1>
      <p className="lede">Every reported cyber attack, data breach and ransomware claim against an Australian organisation since 1 January {YEAR}, on one map. Click a pin to read what happened and open the source.</p>
      <p className="years">
        Year: {YEARS.map(y => y === YEAR
          ? <b key={y} aria-current="page">{y}</b>
          : <a key={y} href={`?year=${y}`}>{y}</a>)}
        {!all.length && <span>No incidents logged for {YEAR} yet. See <a href={`?year=${YEAR - 1}`}>{YEAR - 1}</a>.</span>}
      </p>
      <div className="figs">{figs.map(([b, s, hot]) => <div key={s} className={`fig${hot ? ' hot' : ''}`}><b>{b}</b><span>{s}</span></div>)}</div>
    </div></section>
  )
}

/** The page hash, e.g. "#/stats". Plain anchors like "#trends" stay on the map page. */
function useHash() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => setHash(location.hash)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return hash
}

export default function App() {
  const [data, setData] = useState<Dataset | null>(null)
  const [geo, setGeo] = useState<FeatureCollection | null>(null)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState<F>(NO_FILTERS)
  const [place, setPlace] = useState<string | null>(null) // place key ("Perth|WA" or NAT)
  const [selId, setSelId] = useState<string | null>(null)
  const hash = useHash()
  const [everyYear, setEveryYear] = useState<Incident[] | null>(null) // for "Am I affected?": all years, loaded when opened

  useEffect(() => {
    if (hash !== '#/check' || everyYear) return
    loadAllIncidents().then(setEveryYear).catch(e => setError(String(e.message ?? e)))
  }, [hash, everyYear])

  useEffect(() => {
    Promise.all([loadIncidents(), loadJSON<FeatureCollection>('au-states.geojson')])
      .then(([d, g]) => {
        const y = emptyYearFallback(location.search, d.incidents.length)
        if (y) {   // a new year with no incidents yet: show the last full one (keeping ?embed)
          const q = new URLSearchParams(location.search); q.set('year', String(y))
          return location.replace(`?${q}${location.hash}`)
        }
        setData(d); setGeo(g)
      })
      .catch(e => setError(String(e.message ?? e)))
  }, [])

  // Shared links (#incident=AU26-001) open that incident on the map.
  useEffect(() => {
    const open = () => {
      const r = data?.incidents.find(x => x.id === incidentFromHash(location.hash))
      if (!r) return
      setSelId(r.id); setPlace(placeKey(r))
      requestAnimationFrame(() => document.getElementById('map-view')?.scrollIntoView())
    }
    open()
    addEventListener('hashchange', open)
    return () => removeEventListener('hashchange', open)
  }, [data])

  const all = useMemo(() => data?.incidents ?? [], [data])
  const list = useMemo(() => filterIncidents(all, filters), [all, filters])
  const monthBase = useMemo(() => filterIncidents(all, { ...filters, month: '' }), [all, filters])
  const proj = useMemo(() => (geo ? makeProjection(geo) : null), [geo])
  const { groups, clusterOf } = useMemo(() => (proj ? groupPins(list, proj) : { groups: [], clusterOf: new Map<string, string>() }), [list, proj])

  // A place key may have been merged into a nearby pin, or filtered away.
  const cluster = place ? clusterOf.get(place) ?? null : null
  const placeView = cluster === NAT
    ? { name: 'Nationwide or no place found', items: list.filter(r => placeKey(r) === NAT) }
    : cluster ? (g => g && { name: g.names.join(', '), items: g.items })(groups.find(g => g.key === cluster)) ?? null : null
  const selected = all.find(r => r.id === selId) ?? null

  const change = (patch: Partial<F>) => { setFilters(f => updateFilters(f, patch)); setPlace(null); setSelId(null) }
  const toggle = (k: 'month' | 'type' | 'sector', v: string) => change({ [k]: filters[k] === v ? '' : v })
  const pickIncident = (r: Incident) => { setSelId(r.id); setPlace(placeKey(r)) }

  if (error) return <p className="loading" role="alert">Could not load the data: {error}</p>
  if (!data || !geo || !proj) return <p className="loading">Loading incidents…</p>

  // ?embed: the map and its panel only, for an <iframe> on another site (README: Embed the map).
  if (EMBED) return (
    <main className="embed">
      <p className="when"><a href={`${import.meta.env.BASE_URL}?year=${YEAR}`} target="_blank" rel="noopener">BreachMap AU</a>: {all.length} cyber incidents reported in Australia in {YEAR}</p>
      <div className="main">
        <MapView geo={geo} proj={proj} groups={groups} list={list} selected={cluster} onPick={k => { setPlace(k); setSelId(null) }} />
        <DetailPanel list={list} place={placeView} selected={selected} onSelect={id => { setSelId(id); if (!place) pickIncident(all.find(r => r.id === id)!) }} />
      </div>
    </main>
  )

  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href="#map-view"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="14" cy="14" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="14" cy="14" r="2.5" style={{ fill: 'var(--pin)' }} /></svg>BreachMap AU</a>
        <nav aria-label="Main"><a href="#map-view">Map</a><a href="#trends">Trends</a><a href="#list">All incidents</a><a href="#/stats">Stats</a><a href="#/check">Am I affected?</a><a href="#/groups">Hacker groups</a><a href="#/help">What to do now</a><a href="#/glossary">Glossary</a><a href="#about">About the data</a></nav>
        <StyleSwitch />
      </div></header>
      {hash.startsWith('#/help') ? <main><HelpPage focus={hash.slice(7)} /></main>
        : hash.startsWith('#/groups') ? <main><GroupsPage all={all} focus={hash.slice(9)} /></main>
        : hash === '#/check' ? <main>{everyYear ? <AffectedCheck all={everyYear} /> : <p className="wrap">Loading every year…</p>}</main>
        : hash === '#/stats' ? <main><StatsPage all={all} /></main>
        : hash === '#/glossary' ? <main><GlossaryPage /></main> : <main>
        <Stats all={all} />
        <Filters all={all} filters={filters} shown={list.length} onChange={change} onReset={() => change(NO_FILTERS)} />
        <TimelinePlayer month={filters.month} onMonth={month => change({ month })} />
        <div className="wrap main">
          <MapView geo={geo} proj={proj} groups={groups} list={list} selected={cluster} onPick={k => { setPlace(k); setSelId(null) }} />
          <DetailPanel list={list} place={placeView} selected={selected} onSelect={id => { setSelId(id); if (!place) pickIncident(all.find(r => r.id === id)!) }} />
        </div>
        <Charts list={list} monthBase={monthBase} filters={filters} onToggle={toggle} />
        <IncidentTable list={list} total={all.length} selectedId={selId} onSelect={r => {
          pickIncident(r)
          document.getElementById('map-view')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
        }} />
      </main>}
      <footer id="about"><div className="wrap">
        <div><h4>About the data</h4><p>Compiled on {fmtDate(data.compiled)} from public trackers (Ironsights, Assured, Man of Many, CyberSecurity Hunter) and news reports from ABC, SBS, iTnews and Cyber Daily. Each incident links to its source. <a href={`${import.meta.env.BASE_URL}feed.xml`}>Weekly digest (RSS)</a></p></div>
        <div><h4>How to read it</h4><p>Dates are when the incident was reported. Pins sit at the place named in the news, or the organisation's head office when no place was given. "Claimed" means only the attackers say it happened.</p></div>
        <div><h4>Map</h4><p>State boundaries from <a href="https://www.naturalearthdata.com/">Natural Earth</a> (public domain). Covers {data.coverage}.</p></div>
      </div></footer>
    </>
  )
}
