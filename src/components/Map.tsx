import { geoGraticule, geoMercator, geoPath, type GeoProjection } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { useMemo, type KeyboardEvent } from 'react'
import { hasPlace, type Incident, YEAR } from '../lib/data'

export const W = 1000, H = 900
export const NAT = '__nat'

export function makeProjection(geo: FeatureCollection): GeoProjection {
  // Leave the bottom-left corner free for the "Nationwide" box.
  return geoMercator().fitExtent([[40, 20], [960, 850]], geo)
}

export interface PinGroup { key: string; x: number; y: number; names: string[]; items: Incident[] }

export const placeKey = (r: Incident) => (hasPlace(r) ? `${r.place}|${r.state}` : NAT)

/** Groups incidents by place, then merges places whose pins would overlap (closer than 16 map units). */
export function groupPins(list: Incident[], proj: GeoProjection) {
  const byPlace = new Map<string, Incident[]>()
  for (const r of list.filter(hasPlace)) {
    const k = placeKey(r)
    byPlace.set(k, [...(byPlace.get(k) ?? []), r])
  }
  const groups: PinGroup[] = []
  const clusterOf = new Map<string, string>([[NAT, NAT]])
  for (const [k, items] of [...byPlace].sort((a, b) => b[1].length - a[1].length)) {
    const [x, y] = proj([items[0].lon!, items[0].lat!])!
    const near = groups.find(g => Math.hypot(g.x - x, g.y - y) < 16)
    if (near) {
      near.items.push(...items)
      near.names.push(items[0].place)
      clusterOf.set(k, near.key)
    } else {
      groups.push({ key: k, x, y, names: [items[0].place], items: [...items] })
      clusterOf.set(k, k)
    }
  }
  return { groups, clusterOf }
}

// Label positions (lon, lat) for each state; ACT sits offshore so it does not cover NSW.
const SLAB: Record<string, [number, number]> = { WA: [121, -25.5], NT: [133.5, -20], SA: [134.5, -29], QLD: [144.5, -22.5], NSW: [146, -32], VIC: [143.5, -37.1], TAS: [146.3, -42.2], ACT: [151.2, -35.6] }

interface Props {
  geo: FeatureCollection
  proj: GeoProjection
  groups: PinGroup[]
  list: Incident[]
  selected: string | null
  onPick: (key: string) => void
}

export default function MapView({ geo, proj, groups, list, selected, onPick }: Props) {
  const path = useMemo(() => geoPath(proj), [proj])
  const land = useMemo(() => path(geo) ?? '', [path, geo])
  const grat = useMemo(() => path(geoGraticule().extent([[100, -50], [170, 0]]).step([5, 5])()) ?? '', [path])
  const byState = useMemo(() => {
    const c: Record<string, number> = {}
    for (const r of list) c[r.state] = (c[r.state] ?? 0) + 1
    return c
  }, [list])
  const nat = list.filter(r => !hasPlace(r)).length
  const keys = (k: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(k) }
  }

  return (
    <div className="mapbox">
      <svg id="map" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Map of Australia with a pin for each place that had incidents. Tab to a pin and press Enter to list its incidents.">
        <defs>
          <radialGradient id="gOcean" cx=".5" cy=".46" r=".78"><stop offset="0" stopColor="#3283b4" /><stop offset=".6" stopColor="#1b5b87" /><stop offset="1" stopColor="#0c3453" /></radialGradient>
          <linearGradient id="gEast" x1="0" x2="1"><stop offset=".68" stopColor="#3d7838" stopOpacity="0" /><stop offset=".93" stopColor="#3d7838" stopOpacity=".85" /></linearGradient>
          <linearGradient id="gNorth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3d7838" stopOpacity=".8" /><stop offset=".26" stopColor="#3d7838" stopOpacity="0" /></linearGradient>
          <pattern id="pGrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#0f3a4e" strokeWidth=".8" /></pattern>
          <filter id="fBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="fPin" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="fRelief" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves={4} seed={7} result="n" /><feDiffuseLighting in="n" surfaceScale={3} lightingColor="#fff" result="l"><feDistantLight azimuth={225} elevation={42} /></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" /></filter>
        </defs>
        <rect className="ocean" width={W} height={H} />
        <rect className="grid" width={W} height={H} />
        <path className="grat" d={grat} />
        <g className="rings">
          {[140, 280, 420, 560].map(r => <circle key={r} cx="500" cy="430" r={r} />)}
          <path d="M500,0V900M0,430H1000" />
        </g>
        <path className="shelf s1" d={land} />
        <path className="shelf s2" d={land} />
        <path className="land" d={land} />
        <path className="landtop" d={land} />
        <path className="veg ve" d={land} />
        <path className="veg vn" d={land} />
        <path className="relief" d={land} />
        {geo.features.map((f, i) => <path key={i} className="border" d={path(f) ?? ''} />)}
        <g className="hud">
          <text x="24" y="34">BREACHMAP // AU-OCE SECTOR</text>
          <text x="976" y="34" textAnchor="end">LIVE FEED // {YEAR}</text>
          <text x="976" y="56" textAnchor="end">SCAN ACTIVE</text>
        </g>
        <g className="compass" transform="translate(940,90)"><path d="M0,-26L8,4L0,-3L-8,4Z" /><text y="24" textAnchor="middle">N</text></g>
        {Object.entries(SLAB).map(([s, ll]) => {
          const [x, y] = proj(ll)!
          return (
            <g key={s} aria-hidden="true">
              <text className="slab" x={x} y={y} textAnchor="middle">{s}</text>
              <text className="scount" x={x} y={y + 17} textAnchor="middle">{byState[s] ?? 0}</text>
            </g>
          )
        })}
        {groups.map(g => {
          const n = g.items.length
          const r = Math.max(7, Math.sqrt(n) * 6.5)
          const unconfirmed = g.items.every(i => i.status !== 'Confirmed')
          const label = `${g.names.join(', ')}: ${n} incident${n > 1 ? 's' : ''}`
          return (
            <g key={g.key}>
              {n >= 3 && <circle className="ring" cx={g.x} cy={g.y} r={r} />}
              <circle className={`pin${unconfirmed ? ' claim' : ''}${selected === g.key ? ' sel' : ''}`} cx={g.x} cy={g.y} r={r}
                tabIndex={0} role="button" aria-label={label} aria-pressed={selected === g.key}
                onClick={() => onPick(g.key)} onKeyDown={keys(g.key)}>
                <title>{label}</title>
              </circle>
              {n > 2 && <text className="plab" x={g.x} y={g.y + 4} textAnchor="middle">{n}</text>}
            </g>
          )
        })}
        <g>
          <rect className="natbox" x="40" y="745" width="250" height="64" rx="10" tabIndex={0} role="button"
            aria-label={`${nat} incidents that are nationwide or have no known place`} aria-pressed={selected === NAT}
            onClick={() => onPick(NAT)} onKeyDown={keys(NAT)} />
          <text className="nattext" x="56" y="771">Nationwide or no place found</text>
          <text className="nattext n" x="56" y="795">{nat} incidents</text>
        </g>
      </svg>
      <div className="sweep" aria-hidden="true" />
      <div className="legend"><span><i />Confirmed by the organisation</span><span><i className="c" />Only claimed or attempted</span></div>
    </div>
  )
}
