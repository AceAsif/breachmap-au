import { useEffect } from 'react'
import { ADVICE } from '../lib/advice'

/** "What to do now" (#/help): steps by kind of leaked data, with official help links. `focus` opens one section. */
export default function HelpPage({ focus }: { focus: string }) {
  useEffect(() => {
    if (focus) document.getElementById(`help-${focus}`)?.scrollIntoView()
  }, [focus])

  return (
    <section className="wrap help">
      <h1>What to do now</h1>
      <p className="lede">
        If your details were in a breach, start with the kind of data that was taken. This is general information, not legal advice.
        All links go to official Australian help. <a href="#">Back to the map</a>
      </p>
      {ADVICE.map(a => (
        <article key={a.key} id={`help-${a.key}`} className={`card${a.key === focus ? ' on' : ''}`}>
          <h2>{a.label}</h2>
          <ol>{a.steps.map(s => <li key={s}>{s}</li>)}</ol>
          <ul className="links">
            {a.links.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.text}</a></li>)}
          </ul>
        </article>
      ))}
    </section>
  )
}
